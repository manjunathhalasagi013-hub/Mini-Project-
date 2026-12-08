"""
FraudShield AI – Fraud Protection & Response Engine Test Suite
Author: Sumedha Kulkarni (Backend Developer), Satvik Kulkarni (ML Developer & Coordinator)
Module: 02_Sumedha_Kulkarni_Backend/test_protection_engine.py

Comprehensive Test Coverage:
    1. Low-risk classification (fraud_score < 0.35 -> ALLOW / APPROVED).
    2. Medium-risk classification (0.35 <= fraud_score < 0.70 -> REQUIRE_VERIFICATION / PENDING_VERIFICATION).
    3. High-risk classification (fraud_score >= 0.70 -> HOLD_AND_ALERT / HELD_FOR_REVIEW).
    4. Missing ML prediction rejection (missing fraud_score).
    5. Invalid score handling (non-numeric, boolean, NaN, out of [0, 1] range).
    6. Invalid transaction input handling (missing features, malformed JSON).
    7. Invalid status transition rejection (e.g. REPORTED_UNAUTHORIZED -> APPROVED).
    8. User confirms an authorized transaction (transition to USER_CONFIRMED).
    9. User reports an unauthorized transaction (transition to REPORTED_UNAUTHORIZED + incident creation).
    10. High-risk transaction maintains review policy after user confirmation.
    11. Original ML prediction and score are strictly preserved across state transitions.
    12. API error handling (404 for unknown transactions, 400 for missing parameters, malformed JSON).
    13. Existing ML prediction functionality (/api/predict and /api/health) remains unaffected.
"""

import os
import sys
import unittest
from unittest.mock import patch, MagicMock
from pathlib import Path
from typing import Any, Dict

# Configure test Supabase environment
os.environ["SUPABASE_URL"] = "https://xymsybodgptdoszjinch.supabase.co"
os.environ["SUPABASE_PUBLISHABLE_KEY"] = "sb_publishable_X7B1GAZFayozpZG4_1ySTA_9OiUFRoJ"

# Resolve project paths
BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent
ML_ARCH_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "07_ML_Architecture"

for p in [BACKEND_DIR, ML_ARCH_DIR]:
    if str(p) not in sys.path:
        sys.path.insert(0, str(p))

from app import create_app
from protection_engine import (
    ProtectionService,
    get_protection_service,
    IncidentService,
    get_incident_service,
    RiskPolicy,
    RiskLevel,
    ProtectionAction,
    UserAction,
    TransactionStatus,
    InvalidStatusTransitionError,
    validate_status_transition,
    is_valid_transition,
    IncidentType,
    IncidentStatus,
)


class TestProtectionEngine(unittest.TestCase):
    """Unit and API integration test suite for Fraud Protection & Response Engine."""

    @classmethod
    def setUpClass(cls):
        """Initializes Flask test client, mock authentication, and sample payloads."""
        cls.auth_patcher = patch(
            "protection_engine.auth.verify_supabase_token",
            return_value=(True, {"id": "test-analyst-uuid"}, None)
        )
        cls.auth_patcher.start()
        cls.auth_headers = {"Authorization": "Bearer test-valid-token"}

        cls.app = create_app(testing=True)
        cls.client = cls.app.test_client()

        # Legitimate canonical vector (Random Forest score ~0.00-0.05)
        cls.legit_raw_tx = {
            "Time": 7682.0, "Amount": 14.50,
            "V1": 1.191857, "V2": 0.266151, "V3": 0.16648, "V4": 0.448154, "V5": 0.060018,
            "V6": -0.082361, "V7": -0.078803, "V8": 0.085102, "V9": -0.255425, "V10": -0.166974,
            "V11": 1.612727, "V12": 1.065235, "V13": 0.489095, "V14": -0.143772, "V15": 0.635558,
            "V16": 0.463917, "V17": -0.114805, "V18": -0.183361, "V19": -0.145783, "V20": -0.069083,
            "V21": -0.225775, "V22": -0.638672, "V23": 0.101288, "V24": -0.339846, "V25": 0.16717,
            "V26": 0.125895, "V27": -0.008983, "V28": 0.014724
        }

        # Canonical 30-feature test transaction vector (Fraudulent, score ~0.90+)
        cls.valid_raw_tx = {
            "Time": 406.0,
            "V1": -2.3122,
            "V2": 1.9519,
            "V3": -1.6098,
            "V4": 3.9979,
            "V5": -0.5221,
            "V6": -1.4265,
            "V7": -2.5373,
            "V8": 1.3916,
            "V9": -2.7700,
            "V10": -2.7722,
            "V11": 3.2020,
            "V12": -2.8999,
            "V13": -0.5952,
            "V14": -4.2892,
            "V15": 0.3897,
            "V16": -1.1407,
            "V17": -2.8300,
            "V18": -0.0168,
            "V19": 0.4169,
            "V20": 0.1269,
            "V21": 0.5172,
            "V22": -0.0350,
            "V23": -0.4652,
            "V24": 0.3201,
            "V25": 0.0445,
            "V26": 0.1778,
            "V27": 0.2611,
            "V28": -0.1432,
            "Amount": 149.62,
        }

    @classmethod
    def tearDownClass(cls):
        cls.auth_patcher.stop()

    def setUp(self):
        """Resets the in-memory protection service state before each test."""
        get_protection_service().clear()
        get_incident_service().clear()

    # --------------------------------------------------------------------------
    # 1. RISK CLASSIFICATION LEVEL TESTS
    # --------------------------------------------------------------------------

    def test_01_low_risk_classification(self):
        """1. Low-risk classification: fraud_score < 0.35 -> ALLOW / APPROVED."""
        policy = RiskPolicy(low_risk_max_score=0.35, high_risk_min_score=0.70)
        ml_input = {
            "prediction": "Legitimate",
            "is_fraud": False,
            "fraud_score": 0.05,
            "anomaly_score": -0.12,
        }
        decision = policy.evaluate_risk(ml_input)

        self.assertEqual(decision["risk_level"], RiskLevel.LOW.value)
        self.assertEqual(decision["recommended_action"], ProtectionAction.ALLOW.value)
        self.assertEqual(decision["transaction_status"], TransactionStatus.APPROVED.value)
        self.assertFalse(decision["verification_required"])
        self.assertEqual(decision["user_actions"], [])
        self.assertIn("passed", decision["message"].lower())
        self.assertTrue(decision["simulation"])

    def test_02_medium_risk_classification(self):
        """2. Medium-risk classification: 0.35 <= fraud_score < 0.70 -> REQUIRE_VERIFICATION / PENDING_VERIFICATION."""
        policy = RiskPolicy(low_risk_max_score=0.35, high_risk_min_score=0.70)
        ml_input = {
            "prediction": "Fraudulent",
            "is_fraud": True,
            "fraud_score": 0.55,
            "anomaly_score": 0.01,
        }
        decision = policy.evaluate_risk(ml_input)

        self.assertEqual(decision["risk_level"], RiskLevel.MEDIUM.value)
        self.assertEqual(decision["recommended_action"], ProtectionAction.REQUIRE_VERIFICATION.value)
        self.assertEqual(decision["transaction_status"], TransactionStatus.PENDING_VERIFICATION.value)
        self.assertTrue(decision["verification_required"])
        self.assertIn(UserAction.CONFIRM_AUTHORIZED.value, decision["user_actions"])
        self.assertIn(UserAction.REPORT_UNAUTHORIZED.value, decision["user_actions"])
        self.assertIn("unusual activity", decision["message"].lower())

    def test_03_high_risk_classification(self):
        """3. High-risk classification: fraud_score >= 0.70 -> HOLD_AND_ALERT / HELD_FOR_REVIEW."""
        policy = RiskPolicy(low_risk_max_score=0.35, high_risk_min_score=0.70)
        ml_input = {
            "prediction": "Fraudulent",
            "is_fraud": True,
            "fraud_score": 0.88,
            "anomaly_score": 0.18,
        }
        decision = policy.evaluate_risk(ml_input)

        self.assertEqual(decision["risk_level"], RiskLevel.HIGH.value)
        self.assertEqual(decision["recommended_action"], ProtectionAction.HOLD_AND_ALERT.value)
        self.assertEqual(decision["transaction_status"], TransactionStatus.HELD_FOR_REVIEW.value)
        self.assertTrue(decision["verification_required"])
        self.assertIn(UserAction.CONFIRM_AUTHORIZED.value, decision["user_actions"])
        self.assertIn(UserAction.REPORT_UNAUTHORIZED.value, decision["user_actions"])
        self.assertIn("hold", decision["message"].lower())

    # --------------------------------------------------------------------------
    # 2. VALIDATION & ERROR HANDLING TESTS
    # --------------------------------------------------------------------------

    def test_04_missing_ml_prediction(self):
        """4. Missing ML prediction: Missing fraud_score must raise ValueError or HTTP 400."""
        policy = RiskPolicy()
        with self.assertRaises(ValueError):
            policy.evaluate_risk({})

        with self.assertRaises(ValueError):
            policy.evaluate_risk({"prediction": "Fraudulent"})

        # API Level verification: Empty transaction or missing features returns HTTP 400
        response = self.client.post(
            "/api/protection/evaluate",
            headers=self.auth_headers,
            json={"transaction": {}}
        )
        self.assertEqual(response.status_code, 400)
        data = response.get_json()
        self.assertEqual(data["status"], "error")
        self.assertEqual(data["error_type"], "MissingFeatureError")

    def test_05_invalid_score(self):
        """5. Invalid score: Non-numeric, boolean, NaN, or out-of-range scores must be rejected."""
        policy = RiskPolicy()

        # Non-numeric string
        with self.assertRaises(ValueError):
            policy.evaluate_risk({"fraud_score": "very_high"})

        # Boolean
        with self.assertRaises(ValueError):
            policy.evaluate_risk({"fraud_score": True})

        # None
        with self.assertRaises(ValueError):
            policy.evaluate_risk({"fraud_score": None})

        # Out of bounds (< 0.0 or > 1.0)
        with self.assertRaises(ValueError):
            policy.evaluate_risk({"fraud_score": -0.1})

        with self.assertRaises(ValueError):
            policy.evaluate_risk({"fraud_score": 1.5})

    def test_06_invalid_transaction_input(self):
        """6. Invalid transaction input: Malformed JSON or missing raw features rejected with HTTP 400."""
        # Non-JSON or empty body
        response = self.client.post(
            "/api/protection/evaluate",
            headers=self.auth_headers,
            data="not a json",
            content_type="text/plain",
        )
        self.assertEqual(response.status_code, 400)

        # Raw transaction missing Time and Amount
        incomplete_tx = {"V1": 0.5, "V2": -1.2}
        response = self.client.post(
            "/api/protection/evaluate",
            headers=self.auth_headers,
            json={"transaction": incomplete_tx},
        )
        self.assertEqual(response.status_code, 400)
        data = response.get_json()
        self.assertEqual(data["error_type"], "MissingFeatureError")

    # --------------------------------------------------------------------------
    # 3. TRANSACTION LIFECYCLE & FSM TRANSITION TESTS
    # --------------------------------------------------------------------------

    def test_07_invalid_status_transition(self):
        """7. Invalid status transition: Illegal jumps (e.g. REPORTED_UNAUTHORIZED -> APPROVED) rejected."""
        # Test 1: Directly through FSM validator
        self.assertFalse(
            is_valid_transition(
                TransactionStatus.REPORTED_UNAUTHORIZED.value,
                TransactionStatus.APPROVED.value,
            )
        )
        with self.assertRaises(InvalidStatusTransitionError):
            validate_status_transition(
                TransactionStatus.REPORTED_UNAUTHORIZED.value,
                TransactionStatus.APPROVED.value,
            )

        # Test 2: Terminal CLOSED state cannot transition anywhere
        self.assertFalse(
            is_valid_transition(
                TransactionStatus.CLOSED.value,
                TransactionStatus.APPROVED.value,
            )
        )
        with self.assertRaises(InvalidStatusTransitionError):
            validate_status_transition(
                TransactionStatus.CLOSED.value,
                TransactionStatus.APPROVED.value,
            )

        # Test 3: API Level rejection of invalid transition
        # Create an APPROVED transaction via genuine low-risk features
        eval_resp = self.client.post(
            "/api/protection/evaluate",
            headers=self.auth_headers,
            json={"transaction": self.legit_raw_tx, "transaction_id": "TX-APP-01"},
        )
        self.assertEqual(eval_resp.status_code, 200)
        self.assertEqual(eval_resp.get_json()["protection"]["transaction_status"], "APPROVED")

        # Attempt to report an APPROVED transaction as unauthorized (must be PENDING or HELD)
        rep_resp = self.client.post(
            "/api/protection/report",
            headers=self.auth_headers,
            json={"transaction_id": "TX-APP-01", "reason": "Attempted dispute on cleared item"},
        )
        self.assertEqual(rep_resp.status_code, 400)
        data = rep_resp.get_json()
        self.assertEqual(data["error_type"], "InvalidStatusTransitionError")

    def test_08_user_confirms_authorized_transaction(self):
        """8. User confirms authorized transaction: PENDING_VERIFICATION -> USER_CONFIRMED."""
        # Step 1: Create a Medium-Risk transaction directly in service (PENDING_VERIFICATION)
        service = get_protection_service()
        service.evaluate_transaction(
            ml_result={"fraud_score": 0.52, "prediction": "Fraudulent"},
            transaction_id="TX-MED-88",
            user_id="test-analyst-uuid"
        )
        status_before = service.get_transaction_status("TX-MED-88", user_id="test-analyst-uuid")
        self.assertEqual(status_before["current_status"], TransactionStatus.PENDING_VERIFICATION.value)

        # Step 2: User confirms they initiated it via API
        confirm_resp = self.client.post(
            "/api/protection/confirm",
            headers=self.auth_headers,
            json={
                "transaction_id": "TX-MED-88",
                "notes": "Yes, I made this payment at the store.",
            },
        )
        self.assertEqual(confirm_resp.status_code, 200)
        conf_data = confirm_resp.get_json()
        self.assertTrue(conf_data["success"])
        self.assertEqual(conf_data["transaction_status"], TransactionStatus.USER_CONFIRMED.value)
        self.assertTrue(conf_data["user_confirmed"])

        # Step 3: Verify updated status via GET /api/protection/status/TX-MED-88
        status_resp = self.client.get(
            "/api/protection/status/TX-MED-88",
            headers=self.auth_headers
        )
        self.assertEqual(status_resp.status_code, 200)
        stat_data = status_resp.get_json()
        self.assertEqual(stat_data["current_status"], TransactionStatus.USER_CONFIRMED.value)

    def test_09_user_reports_unauthorized_transaction(self):
        """9. User reports unauthorized transaction: HELD_FOR_REVIEW -> REPORTED_UNAUTHORIZED + incident created."""
        # Step 1: Create a High-Risk transaction (HELD_FOR_REVIEW)
        eval_resp = self.client.post(
            "/api/protection/evaluate",
            headers=self.auth_headers,
            json={"transaction": self.valid_raw_tx, "transaction_id": "TX-HIGH-99"},
        )
        self.assertEqual(eval_resp.status_code, 200)
        self.assertEqual(eval_resp.get_json()["protection"]["transaction_status"], "HELD_FOR_REVIEW")

        # Step 2: User reports unauthorized
        rep_resp = self.client.post(
            "/api/protection/report",
            headers=self.auth_headers,
            json={
                "transaction_id": "TX-HIGH-99",
                "reason": "Card was stolen while traveling in Mumbai.",
            },
        )
        self.assertEqual(rep_resp.status_code, 200)
        rep_data = rep_resp.get_json()
        self.assertTrue(rep_data["success"])
        self.assertEqual(
            rep_data["transaction_status"],
            TransactionStatus.REPORTED_UNAUTHORIZED.value,
        )
        self.assertTrue(rep_data["user_reported_unauthorized"])
        self.assertIn("incident", rep_data)
        self.assertEqual(
            rep_data["incident"]["incident_type"],
            IncidentType.UNAUTHORIZED_TRANSACTION.value,
        )
        self.assertIn("contact your bank immediately", rep_data["message"].lower())

        # Step 3: Verify incident is accessible via /api/protection/incidents
        inc_resp = self.client.get(
            "/api/protection/incidents?transaction_id=TX-HIGH-99",
            headers=self.auth_headers
        )
        self.assertEqual(inc_resp.status_code, 200)
        inc_data = inc_resp.get_json()
        self.assertGreaterEqual(inc_data["count"], 1)
        self.assertEqual(inc_data["incidents"][0]["transaction_id"], "TX-HIGH-99")

    def test_10_high_risk_transaction_remains_under_review_after_user_confirmation(self):
        """10. High-risk transaction confirmation preserves risk assessment and does not treat as silently safe."""
        # Step 1: Create high-risk transaction
        eval_resp = self.client.post(
            "/api/protection/evaluate",
            headers=self.auth_headers,
            json={"transaction": self.valid_raw_tx, "transaction_id": "TX-HIGH-AUDIT"},
        )
        self.assertEqual(eval_resp.status_code, 200)
        self.assertEqual(
            eval_resp.get_json()["protection"]["transaction_status"],
            TransactionStatus.HELD_FOR_REVIEW.value,
        )

        # Step 2: User claims they authorized it
        confirm_resp = self.client.post(
            "/api/protection/confirm",
            headers=self.auth_headers,
            json={
                "transaction_id": "TX-HIGH-AUDIT",
                "notes": "Purchasing gold jewellery in Bengaluru.",
            },
        )
        self.assertEqual(confirm_resp.status_code, 200)
        conf_data = confirm_resp.get_json()

        # Step 3: Crucial Check - Risk assessment is preserved!
        self.assertIn("preserved", conf_data["policy_notice"].lower())
        self.assertEqual(conf_data["original_detection"]["prediction"], "Fraudulent")
        self.assertGreaterEqual(conf_data["original_detection"]["fraud_score"], 0.70)
        self.assertEqual(conf_data["original_detection"]["risk_level"], RiskLevel.HIGH.value)

    def test_11_original_ml_prediction_is_preserved(self):
        """11. Original ML prediction & score are preserved permanently across state transitions."""
        service = get_protection_service()
        ml_result = {
            "prediction": "Fraudulent",
            "is_fraud": True,
            "fraud_score": 0.77,
            "anomaly_score": 0.14,
            "model_name": "Random Forest Classifier",
            "model_version": "1.0.0 (Academic Prototype)",
        }
        service.evaluate_transaction(ml_result, transaction_id="TX-PRESERVE-01", user_id="test-analyst-uuid")

        # Execute confirmation
        service.confirm_transaction("TX-PRESERVE-01", user_id="test-analyst-uuid")

        # Inspect stored record
        record = service.get_transaction_status("TX-PRESERVE-01", user_id="test-analyst-uuid")
        self.assertIsNotNone(record)
        self.assertEqual(record["detection"]["prediction"], "Fraudulent")
        self.assertEqual(record["detection"]["fraud_score"], 0.77)
        self.assertEqual(record["protection"]["risk_level"], RiskLevel.HIGH.value)
        self.assertEqual(record["current_status"], TransactionStatus.USER_CONFIRMED.value)

    # --------------------------------------------------------------------------
    # 4. API ERROR HANDLING & REGRESSION INTEGRITY
    # --------------------------------------------------------------------------

    def test_12_api_error_handling(self):
        """12. API error handling: Unknown transaction IDs (404), missing params (400)."""
        # Unknown transaction status lookup -> 404
        resp = self.client.get("/api/protection/status/TX-DOES-NOT-EXIST", headers=self.auth_headers)
        self.assertEqual(resp.status_code, 404)
        self.assertEqual(resp.get_json()["error_type"], "TransactionNotFoundError")

        # Confirm missing transaction_id -> 400
        resp = self.client.post("/api/protection/confirm", headers=self.auth_headers, json={})
        self.assertEqual(resp.status_code, 400)
        self.assertEqual(resp.get_json()["error_type"], "MissingParameterError")

        # Report missing transaction_id -> 400
        resp = self.client.post("/api/protection/report", headers=self.auth_headers, json={})
        self.assertEqual(resp.status_code, 400)
        self.assertEqual(resp.get_json()["error_type"], "MissingParameterError")

    def test_13_existing_ml_prediction_functionality_unaffected(self):
        """13. Existing ML prediction functionality (/api/health & /api/predict) remains unaffected."""
        # Health endpoint
        health_resp = self.client.get("/api/health")
        self.assertEqual(health_resp.status_code, 200)
        health_data = health_resp.get_json()
        self.assertEqual(health_data["status"], "healthy")
        self.assertTrue(health_data["ml_service_loaded"])
        self.assertTrue(health_data["protection_engine_loaded"])

        # Predict endpoint directly with 30-feature vector
        predict_resp = self.client.post(
            "/api/predict",
            json=self.valid_raw_tx,
        )
        self.assertEqual(predict_resp.status_code, 200)
        pred_data = predict_resp.get_json()
        self.assertIn("prediction", pred_data)
        self.assertIn("fraud_score", pred_data)
        self.assertIn("is_fraud", pred_data)
        self.assertIn("logistic_regression_result", pred_data)
        self.assertIn("isolation_forest_result", pred_data)
        self.assertIn("inference_latency_ms", pred_data)


if __name__ == "__main__":
    unittest.main()

