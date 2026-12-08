"""
FraudShield AI – Risk Evaluation Policy & Configurable Thresholds
Author: Sumedha Kulkarni (Backend Developer), Satvik Kulkarni (ML Developer & Coordinator)
Module: 02_Sumedha_Kulkarni_Backend/protection_engine/risk_policy.py

Purpose:
    Encapsulates risk evaluation logic and configurable thresholds.
    Translates raw, uncalibrated ML model inference outputs (Random Forest tree vote fraction,
    Logistic Regression baseline score, Isolation Forest anomaly score) into actionable,
    tiered protection decisions:
        - LEVEL 1: LOW RISK    -> ALLOW (APPROVED)
        - LEVEL 2: MEDIUM RISK -> REQUIRE_VERIFICATION (PENDING_VERIFICATION)
        - LEVEL 3: HIGH RISK   -> HOLD_AND_ALERT (HELD_FOR_REVIEW)

Academic & Methodological Note:
    The primary model's `fraud_score` is an uncalibrated ensemble tree-vote fraction,
    representing the proportion of 100 decision trees voting for the positive fraud class.
    It is not a calibrated Bayesian posterior probability. Thresholds are empirically grounded
    in the 56,962 holdout test set evaluation (Step 8/9), but marked as provisional pending
    future isotonic/Platt probability calibration.
"""

from enum import Enum
from typing import Any, Dict, List, Optional
from .transaction_status import TransactionStatus


class RiskLevel(str, Enum):
    """Protective risk tiers for evaluated transactions."""
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"

    def __str__(self) -> str:
        return self.value


class ProtectionAction(str, Enum):
    """Recommended operational responses for each risk level."""
    ALLOW = "ALLOW"
    REQUIRE_VERIFICATION = "REQUIRE_VERIFICATION"
    HOLD_AND_ALERT = "HOLD_AND_ALERT"

    def __str__(self) -> str:
        return self.value


class UserAction(str, Enum):
    """Actions the user or analyst can take in response to a verification challenge."""
    CONFIRM_AUTHORIZED = "CONFIRM_AUTHORIZED"
    REPORT_UNAUTHORIZED = "REPORT_UNAUTHORIZED"

    def __str__(self) -> str:
        return self.value


# Standardized user-facing messages per prompt requirements (Step 16.2 Audited Formulations)
LOW_RISK_MESSAGE: str = (
    "Low model-risk result. The transaction passed the current screening policy, "
    "but this does not guarantee that it is legitimate."
)
MEDIUM_RISK_MESSAGE: str = (
    "Unusual activity detected. Please verify whether you initiated this transaction."
)
HIGH_RISK_MESSAGE: str = (
    "High model-risk result. This transaction is on hold within the FraudShield AI simulation."
)
UNAUTHORIZED_REPORT_MESSAGE: str = (
    "Your report has been recorded. If this relates to a real payment, "
    "contact your bank immediately through its official channels."
)

# Empirically audited thresholds based on the 56,962 holdout test set (Step 16.1 Audit):
# - Below 0.35: 99.92% of legitimate test transactions clear. However, 11 out of 98 test frauds
#   (11.22%) also sit in this band; low risk does NOT guarantee absolute legitimacy.
# - 0.35 to 0.70: High ambiguity zone (25.58% fraud concentration); step-up verification needed.
# - 0.70 and above: High consensus (84.44% alert fidelity, FPR < 0.03%); triggers simulated protective hold.
DEFAULT_RISK_THRESHOLDS: Dict[str, float] = {
    "low_risk_max_score": 0.35,              # fraud_score < 0.35 -> LOW RISK
    "high_risk_min_score": 0.70,             # fraud_score >= 0.70 -> HIGH RISK
    "anomaly_escalation_threshold": 0.05,    # Isolation Forest anomaly >= 0.05 can escalate
    "baseline_corroboration_threshold": 0.85 # High Logistic Regression score corroboration
}


class RiskPolicy:
    """
    Configurable risk evaluation policy engine.
    Keeps threshold parameters in one centralized place, making adjustments easy.
    """

    def __init__(
        self,
        low_risk_max_score: float = 0.35,
        high_risk_min_score: float = 0.70,
        anomaly_escalation_threshold: float = 0.05,
        baseline_corroboration_threshold: float = 0.85,
        policy_version: str = "1.0.0-provisional",
    ) -> None:
        """
        Initializes the Risk Policy with explicit, validated thresholds.

        Args:
            low_risk_max_score: Upper bound for Low Risk (exclusive).
            high_risk_min_score: Lower bound for High Risk (inclusive).
            anomaly_escalation_threshold: Isolation Forest anomaly score cutoff for escalation.
            baseline_corroboration_threshold: Logistic Regression probability for secondary confirmation.
            policy_version: Policy tracking version.
        """
        if not (0.0 <= low_risk_max_score < high_risk_min_score <= 1.0):
            raise ValueError(
                f"Invalid threshold ordering: low_risk_max_score ({low_risk_max_score}) "
                f"must be strictly less than high_risk_min_score ({high_risk_min_score}) "
                f"and both must lie within [0.0, 1.0]."
            )

        self.low_risk_max_score = float(low_risk_max_score)
        self.high_risk_min_score = float(high_risk_min_score)
        self.anomaly_escalation_threshold = float(anomaly_escalation_threshold)
        self.baseline_corroboration_threshold = float(baseline_corroboration_threshold)
        self.policy_version = policy_version

    def evaluate_risk(self, ml_result: Dict[str, Any]) -> Dict[str, Any]:
        """
        Evaluates the ML detection output against the configured risk policy.

        Args:
            ml_result: Standardized prediction dictionary returned by fraud_detector_service.py.
                       Must contain at least 'fraud_score'.

        Returns:
            Dict[str, Any]: Structured protection decision with risk level, action, and rationale.

        Raises:
            ValueError: If ml_result is not a dictionary, missing fraud_score, or contains non-numeric scores.
        """
        if not isinstance(ml_result, dict):
            raise ValueError("ML detection result must be a dictionary.")

        if "fraud_score" not in ml_result:
            raise ValueError("ML detection result is missing the mandatory 'fraud_score' field.")

        try:
            raw_score = ml_result["fraud_score"]
            if isinstance(raw_score, bool) or raw_score is None:
                raise TypeError("fraud_score cannot be boolean or None.")
            fraud_score = float(raw_score)
        except (ValueError, TypeError) as err:
            raise ValueError(f"Invalid non-numeric 'fraud_score' received: {ml_result.get('fraud_score')}") from err

        if not (0.0 <= fraud_score <= 1.0):
            raise ValueError(f"'fraud_score' must be in the domain [0.0, 1.0], but received {fraud_score}")

        original_prediction = str(ml_result.get("prediction", "Unknown"))
        is_fraud = bool(ml_result.get("is_fraud", fraud_score >= 0.50))

        # Secondary model diagnostics
        anomaly_score: Optional[float] = None
        if "anomaly_score" in ml_result and ml_result["anomaly_score"] is not None:
            try:
                anomaly_score = float(ml_result["anomaly_score"])
            except (ValueError, TypeError):
                anomaly_score = None
        elif "isolation_forest_result" in ml_result and isinstance(ml_result["isolation_forest_result"], dict):
            try:
                anomaly_score = float(ml_result["isolation_forest_result"].get("anomaly_score", 0.0))
            except (ValueError, TypeError):
                anomaly_score = None

        lr_score: Optional[float] = None
        if "logistic_regression_result" in ml_result and isinstance(ml_result["logistic_regression_result"], dict):
            try:
                lr_score = float(ml_result["logistic_regression_result"].get("score", 0.0))
            except (ValueError, TypeError):
                lr_score = None

        # ----------------------------------------------------------------------
        # TIERED RISK EVALUATION LOGIC
        # ----------------------------------------------------------------------

        # CASE 1: LEVEL 3 – HIGH RISK (fraud_score >= high_risk_min_score)
        if fraud_score >= self.high_risk_min_score:
            risk_level = RiskLevel.HIGH.value
            recommended_action = ProtectionAction.HOLD_AND_ALERT.value
            transaction_status = TransactionStatus.HELD_FOR_REVIEW.value
            verification_required = True
            user_actions = [
                UserAction.CONFIRM_AUTHORIZED.value,
                UserAction.REPORT_UNAUTHORIZED.value,
            ]
            message = HIGH_RISK_MESSAGE
            reason = (
                f"Primary Random Forest model voted {fraud_score:.1%} fraud consensus "
                f"(>= {self.high_risk_min_score:.0%} high-risk threshold). "
                f"Transaction flagged as high-risk and held in FraudShield AI simulation."
            )

        # CASE 2: LEVEL 2 – MEDIUM RISK (low_risk_max_score <= fraud_score < high_risk_min_score)
        elif fraud_score >= self.low_risk_max_score:
            risk_level = RiskLevel.MEDIUM.value
            recommended_action = ProtectionAction.REQUIRE_VERIFICATION.value
            transaction_status = TransactionStatus.PENDING_VERIFICATION.value
            verification_required = True
            user_actions = [
                UserAction.CONFIRM_AUTHORIZED.value,
                UserAction.REPORT_UNAUTHORIZED.value,
            ]
            message = MEDIUM_RISK_MESSAGE
            reason = (
                f"Primary Random Forest tree-vote fraction of {fraud_score:.1%} lies within the "
                f"boundary risk corridor [{self.low_risk_max_score:.0%}, {self.high_risk_min_score:.0%}). "
                f"Requires step-up cardholder verification."
            )

        # CASE 3: LEVEL 1 – LOW RISK (fraud_score < low_risk_max_score)
        else:
            # Secondary check: Outlier or baseline escalation
            is_anomaly_escalated = (
                anomaly_score is not None
                and anomaly_score >= self.anomaly_escalation_threshold
                and fraud_score >= 0.15
            )
            is_baseline_escalated = (
                lr_score is not None
                and lr_score >= self.baseline_corroboration_threshold
                and fraud_score >= 0.20
            )

            if is_anomaly_escalated or is_baseline_escalated:
                # Escalated from Low to Medium based on secondary signals
                risk_level = RiskLevel.MEDIUM.value
                recommended_action = ProtectionAction.REQUIRE_VERIFICATION.value
                transaction_status = TransactionStatus.PENDING_VERIFICATION.value
                verification_required = True
                user_actions = [
                    UserAction.CONFIRM_AUTHORIZED.value,
                    UserAction.REPORT_UNAUTHORIZED.value,
                ]
                message = MEDIUM_RISK_MESSAGE
                escalation_source = (
                    f"Isolation Forest anomaly score ({anomaly_score:.4f})"
                    if is_anomaly_escalated
                    else f"Logistic Regression baseline score ({lr_score:.4f})"
                )
                reason = (
                    f"Primary tree-vote score is low ({fraud_score:.1%}), but secondary surveillance "
                    f"({escalation_source}) detected anomalous feature geometry. Verification required."
                )
            else:
                # Clear Low Risk
                risk_level = RiskLevel.LOW.value
                recommended_action = ProtectionAction.ALLOW.value
                transaction_status = TransactionStatus.APPROVED.value
                verification_required = False
                user_actions = []
                message = LOW_RISK_MESSAGE
                reason = (
                    f"Transaction passed screening with a low tree-vote score of {fraud_score:.1%} "
                    f"(< {self.low_risk_max_score:.0%} threshold). Approved under simulation."
                )

        return {
            "risk_level": risk_level,
            "recommended_action": recommended_action,
            "transaction_status": transaction_status,
            "verification_required": verification_required,
            "reason": reason,
            "message": message,
            "user_actions": user_actions,
            "original_ml_prediction": original_prediction,
            "original_ml_score": round(fraud_score, 4),
            "score_type": "uncalibrated_tree_vote_fraction",
            "policy_version": self.policy_version,
            "thresholds": {
                "low_risk_max_score": self.low_risk_max_score,
                "high_risk_min_score": self.high_risk_min_score,
                "anomaly_escalation_threshold": self.anomaly_escalation_threshold,
                "baseline_corroboration_threshold": self.baseline_corroboration_threshold,
            },
            "calibration_status": "Provisional (Isotonic/Platt calibration required for production)",
            "simulation": True,
        }

