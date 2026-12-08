"""
FraudShield AI – Fraud Protection & Response Engine Service
Author: Sumedha Kulkarni (Backend Developer), Satvik Kulkarni (ML Developer & Coordinator)
Module: 02_Sumedha_Kulkarni_Backend/protection_engine/protection_service.py

Purpose:
    Coordinates end-to-end protective decisioning alongside the existing ML detection engine.
    Receives detection outputs, applies the configured RiskPolicy, manages transaction status
    lifecycles via transaction_status FSM, and tracks security incidents.

Decoupling Principle:
    The ML detection engine remains strictly independent of the protection engine.
    The protection engine ingests ML predictions without modifying weights, models, or scores.
    Cardholder confirmations or dispute reports never alter original ML predictions or scores.

Academic Prototype Notice:
    FraudShield AI is an academic demonstration project. Actual bank or payment gateway
    integration is not present. All protective actions and holds operate strictly within
    the simulated FraudShield AI application environment.
"""

from datetime import datetime, timezone
import logging
import threading
from typing import Any, Dict, List, Optional
import uuid

from .transaction_status import (
    TransactionStatus,
    InvalidStatusTransitionError,
    validate_status_transition,
)
from .risk_policy import (
    RiskPolicy,
    RiskLevel,
    ProtectionAction,
    UserAction,
    UNAUTHORIZED_REPORT_MESSAGE,
    DEFAULT_RISK_THRESHOLDS,
)
from .incident_service import (
    IncidentService,
    IncidentType,
    get_incident_service,
)

logger = logging.getLogger("fraudshield_protection")


class ProtectionService:
    """
    Stateful Protection & Response Engine coordinating risk evaluation,
    transaction lifecycle FSM, and incident logging.
    """

    def __init__(
        self,
        risk_policy: Optional[RiskPolicy] = None,
        incident_service: Optional[IncidentService] = None,
    ) -> None:
        self.risk_policy = risk_policy or RiskPolicy()
        self.incident_service = incident_service or get_incident_service()
        self._transactions: Dict[str, Dict[str, Any]] = {}
        self._lock = threading.Lock()

    def evaluate_transaction(
        self,
        ml_result: Dict[str, Any],
        transaction_id: Optional[str] = None,
        user_id: Optional[str] = None,
        raw_features: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Receives an ML detection result, evaluates risk, determines protective response,
        and records the initial lifecycle status.

        Args:
            ml_result: The dictionary returned by the ML inference service.
            transaction_id: Optional identifier; generated if not provided.
            user_id: Optional authenticated user identifier.
            raw_features: Optional sanitized 30-feature vector for audit trail.

        Returns:
            Dict[str, Any]: Structured protection evaluation response conforming to Section 8.
        """
        if not isinstance(ml_result, dict):
            raise ValueError("ml_result must be a dictionary.")

        tx_id = str(transaction_id or ml_result.get("transaction_id") or f"TX-SIM-{uuid.uuid4().hex[:8].upper()}")
        now_iso = datetime.now(timezone.utc).isoformat()

        # Step 1: Initial Lifecycle State = RECEIVED -> ANALYZED
        validate_status_transition(TransactionStatus.RECEIVED.value, TransactionStatus.ANALYZED.value)

        # Step 2: Risk Policy Evaluation
        protection_decision = self.risk_policy.evaluate_risk(ml_result)
        target_status = protection_decision["transaction_status"]

        # Step 3: Validate FSM Transition from ANALYZED to target status
        validate_status_transition(TransactionStatus.ANALYZED.value, target_status)

        # Step 4: Extract detection summary cleanly
        detection_summary = {
            "prediction": protection_decision["original_ml_prediction"],
            "model": ml_result.get("model_name", "Random Forest Classifier"),
            "model_version": ml_result.get("model_version", "1.0.0 (Academic Prototype)"),
            "fraud_score": protection_decision["original_ml_score"],
            "score_type": protection_decision["score_type"],
            "is_fraud": ml_result.get("is_fraud", protection_decision["original_ml_score"] >= 0.5),
            "anomaly_score": ml_result.get("anomaly_score"),
        }

        # Step 5: Automatically record HIGH_RISK incident if level is HIGH
        incident_id: Optional[str] = None
        if protection_decision["risk_level"] == RiskLevel.HIGH.value:
            incident = self.incident_service.create_incident(
                transaction_id=tx_id,
                incident_type=IncidentType.HIGH_RISK_TRANSACTION.value,
                original_ml_prediction=detection_summary["prediction"],
                original_risk_score=detection_summary["fraud_score"],
                protection_action=protection_decision["recommended_action"],
                user_id=user_id,
                notes="Automated incident logged: Transaction triggered High-Risk Hold & Alert threshold.",
            )
            incident_id = incident["incident_id"]

        # Step 6: Register transaction record in memory registry
        record = {
            "transaction_id": tx_id,
            "user_id": user_id,
            "current_status": target_status,
            "detection": detection_summary,
            "protection": {
                "risk_level": protection_decision["risk_level"],
                "recommended_action": protection_decision["recommended_action"],
                "transaction_status": target_status,
                "verification_required": protection_decision["verification_required"],
                "reason": protection_decision["reason"],
                "message": protection_decision["message"],
                "incident_id": incident_id,
            },
            "user_actions": protection_decision["user_actions"],
            "raw_features": raw_features,
            "history": [
                {
                    "from_status": TransactionStatus.RECEIVED.value,
                    "to_status": TransactionStatus.ANALYZED.value,
                    "timestamp": now_iso,
                    "reason": "Transaction ingested and evaluated by ML engine.",
                },
                {
                    "from_status": TransactionStatus.ANALYZED.value,
                    "to_status": target_status,
                    "timestamp": now_iso,
                    "reason": protection_decision["reason"],
                },
            ],
            "created_at": now_iso,
            "updated_at": now_iso,
        }

        with self._lock:
            self._transactions[tx_id] = record

        # Step 7: Build consistent API response payload
        return {
            "success": True,
            "transaction_id": tx_id,
            "detection": detection_summary,
            "protection": record["protection"],
            "user_actions": record["user_actions"],
            "simulation": True,
            "timestamp": now_iso,
        }

    def confirm_transaction(
        self,
        transaction_id: str,
        user_id: Optional[str] = None,
        notes: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Records that the cardholder/user confirms they authorized the transaction.
        Enforces FSM transition and PRESERVES original ML prediction and risk assessment.

        Args:
            transaction_id: Target transaction identifier.
            user_id: Optional authenticated user identifier.
            notes: Optional user explanation.

        Returns:
            Dict[str, Any]: Confirmation response with updated status and preserved ML data.

        Raises:
            KeyError: If transaction_id is not found in registry.
            InvalidStatusTransitionError: If the transaction cannot be confirmed.
        """
        tx_id = str(transaction_id)
        now_iso = datetime.now(timezone.utc).isoformat()

        with self._lock:
            if tx_id not in self._transactions:
                raise KeyError(f"Transaction '{tx_id}' not found in active session registry.")
            record = self._transactions[tx_id]

            # Ownership enforcement: prevent BOLA/IDOR by returning 404 if caller does not own record
            if user_id is not None and record.get("user_id") and str(record.get("user_id")) != str(user_id):
                raise KeyError(f"Transaction '{tx_id}' not found in active session registry.")

        current_status = record["current_status"]
        target_status = TransactionStatus.USER_CONFIRMED.value

        # Idempotent response if user previously confirmed this transaction
        if current_status == target_status:
            return {
                "success": True,
                "transaction_id": tx_id,
                "transaction_status": target_status,
                "user_confirmed": True,
                "idempotent": True,
                "message": "Transaction authorization was already confirmed by user.",
                "policy_notice": (
                    "Original ML detection scores and risk assessment are permanently preserved for audit integrity."
                ),
                "original_detection": {
                    "prediction": record["detection"]["prediction"],
                    "fraud_score": record["detection"]["fraud_score"],
                    "risk_level": record["protection"]["risk_level"],
                },
                "timestamp": now_iso,
                "simulation": True,
            }

        # Enforce lifecycle transition rules
        validate_status_transition(current_status, target_status)

        # Policy rule for High-Risk transactions:
        # A user confirmation does NOT erase or change the ML risk score or prediction!
        original_prediction = record["detection"]["prediction"]
        original_score = record["detection"]["fraud_score"]
        was_high_risk = record["protection"]["risk_level"] == RiskLevel.HIGH.value

        confirmation_note = (
            "Cardholder confirmed transaction was authorized."
            if not was_high_risk
            else "Cardholder confirmed transaction was authorized; however, the original ML High-Risk "
                 "classification is permanently preserved for security review."
        )
        if notes:
            confirmation_note = f"{confirmation_note} Note: {notes}"

        # Update record
        with self._lock:
            record["current_status"] = target_status
            record["updated_at"] = now_iso
            record["user_actions"] = []  # No further verification actions required from user
            record["history"].append({
                "from_status": current_status,
                "to_status": target_status,
                "timestamp": now_iso,
                "reason": confirmation_note,
                "confirmed_by_user_id": user_id,
            })

        return {
            "success": True,
            "transaction_id": tx_id,
            "transaction_status": target_status,
            "user_confirmed": True,
            "message": "Transaction authorization confirmed by user.",
            "policy_notice": (
                "Original ML detection scores and risk assessment are permanently preserved for audit integrity."
            ),
            "original_detection": {
                "prediction": original_prediction,
                "fraud_score": original_score,
                "risk_level": record["protection"]["risk_level"],
            },
            "timestamp": now_iso,
            "simulation": True,
        }

    def report_unauthorized(
        self,
        transaction_id: str,
        reason: Optional[str] = None,
        user_id: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Records that the cardholder/user reports the transaction as unauthorized.
        Transitions status to REPORTED_UNAUTHORIZED and creates a SecurityIncident.

        Args:
            transaction_id: Target transaction identifier.
            reason: Optional user explanation or incident report.
            user_id: Optional authenticated user identifier.

        Returns:
            Dict[str, Any]: Unauthorized report response with incident docket and bank guidance.

        Raises:
            KeyError: If transaction_id is not found in registry.
            InvalidStatusTransitionError: If the transaction cannot be reported.
        """
        tx_id = str(transaction_id)
        now_iso = datetime.now(timezone.utc).isoformat()

        with self._lock:
            if tx_id not in self._transactions:
                raise KeyError(f"Transaction '{tx_id}' not found in active session registry.")
            record = self._transactions[tx_id]

            # Ownership enforcement: prevent BOLA/IDOR by returning 404 if caller does not own record
            if user_id is not None and record.get("user_id") and str(record.get("user_id")) != str(user_id):
                raise KeyError(f"Transaction '{tx_id}' not found in active session registry.")

        current_status = record["current_status"]
        target_status = TransactionStatus.REPORTED_UNAUTHORIZED.value

        # Idempotent response if user previously reported this transaction
        if current_status == target_status:
            existing_incidents = self.incident_service.list_incidents(transaction_id=tx_id, user_id=user_id)
            incident_data = existing_incidents[0] if existing_incidents else None
            return {
                "success": True,
                "transaction_id": tx_id,
                "transaction_status": target_status,
                "user_reported_unauthorized": True,
                "idempotent": True,
                "incident": incident_data,
                "message": UNAUTHORIZED_REPORT_MESSAGE,
                "advisory_instructions": [
                    "Contact your issuing bank immediately using the phone number printed on the back of your card.",
                    "Request an immediate temporary block on your card or payment credential.",
                    "Review recent statement activity for any other unfamiliar charges.",
                    "Keep this incident reference number for your formal bank inquiry.",
                ],
                "timestamp": now_iso,
                "simulation": True,
            }

        # Enforce lifecycle transition rules
        validate_status_transition(current_status, target_status)

        # Create security incident
        user_notes = reason or "User reported transaction as unauthorized/fraudulent."
        incident = self.incident_service.create_incident(
            transaction_id=tx_id,
            incident_type=IncidentType.UNAUTHORIZED_TRANSACTION.value,
            original_ml_prediction=record["detection"]["prediction"],
            original_risk_score=record["detection"]["fraud_score"],
            protection_action="DISPUTED_BY_USER",
            user_id=user_id,
            user_response=UserAction.REPORT_UNAUTHORIZED.value,
            notes=user_notes,
        )

        with self._lock:
            record["current_status"] = target_status
            record["updated_at"] = now_iso
            record["user_actions"] = []
            record["history"].append({
                "from_status": current_status,
                "to_status": target_status,
                "timestamp": now_iso,
                "reason": f"Cardholder reported unauthorized transaction: {user_notes}",
                "incident_id": incident["incident_id"],
            })

        return {
            "success": True,
            "transaction_id": tx_id,
            "transaction_status": target_status,
            "user_reported_unauthorized": True,
            "incident": incident,
            "message": UNAUTHORIZED_REPORT_MESSAGE,
            "advisory_instructions": [
                "Contact your issuing bank immediately using the phone number printed on the back of your card.",
                "Request an immediate temporary block on your card or payment credential.",
                "Review recent statement activity for any other unfamiliar charges.",
                "Keep this incident reference number for your formal bank inquiry.",
            ],
            "timestamp": now_iso,
            "simulation": True,
        }

    def get_transaction_status(
        self,
        transaction_id: str,
        user_id: Optional[str] = None,
    ) -> Optional[Dict[str, Any]]:
        """
        Retrieves the full lifecycle and evaluation state for a transaction.
        Enforces ownership: returns None (404) if the transaction belongs to another user.
        """
        with self._lock:
            record = self._transactions.get(str(transaction_id))
            if not record:
                return None

            # Ownership check: return None if record is owned by a different authenticated user
            if user_id is not None and record.get("user_id") and str(record.get("user_id")) != str(user_id):
                return None

            # Return deep copy of dictionary
            return {
                "transaction_id": record["transaction_id"],
                "current_status": record["current_status"],
                "detection": record["detection"],
                "protection": record["protection"],
                "user_actions": record["user_actions"],
                "history": list(record["history"]),
                "created_at": record["created_at"],
                "updated_at": record["updated_at"],
                "simulation": True,
            }

    def list_transactions(self, user_id: Optional[str] = None) -> List[Dict[str, Any]]:
        """Lists tracked transactions, optionally filtered by authenticated user."""
        with self._lock:
            records = list(self._transactions.values())

        if user_id is not None:
            records = [r for r in records if r.get("user_id") == str(user_id)]

        records.sort(key=lambda x: x["created_at"], reverse=True)
        return [
            {
                "transaction_id": r["transaction_id"],
                "current_status": r["current_status"],
                "risk_level": r["protection"]["risk_level"],
                "recommended_action": r["protection"]["recommended_action"],
                "fraud_score": r["detection"]["fraud_score"],
                "created_at": r["created_at"],
            }
            for r in records
        ]

    def clear(self) -> None:
        """Clears all in-memory transaction states (used for test isolation)."""
        with self._lock:
            self._transactions.clear()
        self.incident_service.clear()


# Global Singleton Instance
_protection_service_instance: Optional[ProtectionService] = None
_protection_service_lock = threading.Lock()


def get_protection_service(
    risk_policy: Optional[RiskPolicy] = None,
    incident_service: Optional[IncidentService] = None,
) -> ProtectionService:
    """Thread-safe factory retrieving the global ProtectionService singleton."""
    global _protection_service_instance
    if _protection_service_instance is None:
        with _protection_service_lock:
            if _protection_service_instance is None:
                _protection_service_instance = ProtectionService(
                    risk_policy=risk_policy,
                    incident_service=incident_service,
                )
    return _protection_service_instance

