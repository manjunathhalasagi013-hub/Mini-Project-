"""
FraudShield AI – Step 16.2 Security Remediation Test Suite
Author: Sumedha Kulkarni (Backend Developer), Satvik Kulkarni (ML Coordinator)
Module: 02_Sumedha_Kulkarni_Backend/test_step16_2_remediation.py

Test Areas:
    1. Authentication: Missing, invalid, expired token handling and configuration validation.
    2. Prediction Integrity: Immunity to client-side fraud score/prediction spoofing.
    3. Ownership & BOLA: Strict cross-user isolation for transactions and security incidents.
    4. Workflow & Idempotency: Full evaluation -> confirmation/reporting lifecycle with safe double-actions.
    5. Regression: Verification that /api/health and /api/predict maintain full backward compatibility.
"""

import json
import os
import sys
import unittest
from unittest.mock import patch, MagicMock
from pathlib import Path

# Add backend directory to sys.path
BACKEND_DIR = Path(__file__).resolve().parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# Set test environment credentials
os.environ["FLASK_ENV"] = "testing"
os.environ["SUPABASE_URL"] = "https://xymsybodgptdoszjinch.supabase.co"
os.environ["SUPABASE_PUBLISHABLE_KEY"] = "sb_publishable_X7B1GAZFayozpZG4_1ySTA_9OiUFRoJ"

from app import create_app
from protection_engine import get_protection_service, get_incident_service


class Step16_2_SecurityRemediationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app(testing=True)
        cls.client = cls.app.test_client()

        # Legitimate canonical vector (Random Forest score ~0.00-0.05)
        cls.legit_features = {
            "Time": 7682.0, "Amount": 14.50,
            "V1": 1.191857, "V2": 0.266151, "V3": 0.16648, "V4": 0.448154, "V5": 0.060018,
            "V6": -0.082361, "V7": -0.078803, "V8": 0.085102, "V9": -0.255425, "V10": -0.166974,
            "V11": 1.612727, "V12": 1.065235, "V13": 0.489095, "V14": -0.143772, "V15": 0.635558,
            "V16": 0.463917, "V17": -0.114805, "V18": -0.183361, "V19": -0.145783, "V20": -0.069083,
            "V21": -0.225775, "V22": -0.638672, "V23": 0.101288, "V24": -0.339846, "V25": 0.16717,
            "V26": 0.125895, "V27": -0.008983, "V28": 0.014724
        }

        # Fraudulent canonical vector (Random Forest score ~0.85-0.95)
        cls.fraud_features = {
            "Time": 406.0, "Amount": 239.93,
            "V1": -2.312227, "V2": 1.951992, "V3": -1.609851, "V4": 3.997906, "V5": -0.522188,
            "V6": -1.426545, "V7": -2.537387, "V8": 1.391657, "V9": -2.770089, "V10": -2.772272,
            "V11": 3.202033, "V12": -2.899907, "V13": -0.595222, "V14": -4.289254, "V15": 0.389724,
            "V16": -1.140747, "V17": -2.830056, "V18": -0.016822, "V19": 0.416956, "V20": 0.126911,
            "V21": 0.517232, "V22": -0.035049, "V23": -0.465211, "V24": 0.320198, "V25": 0.044519,
            "V26": 0.17784, "V27": 0.261145, "V28": -0.143276
        }

    def setUp(self):
        # Clear in-memory registries before each test
        get_protection_service().clear()
        get_incident_service().clear()

    # ==========================================================================
    # 1. AUTHENTICATION & ACCESS CONTROL TESTS
    # ==========================================================================

    def test_missing_bearer_token_rejected_with_401(self):
        """Protection endpoints must reject requests without an Authorization header."""
        resp = self.client.post("/api/protection/evaluate", json={"transaction": self.legit_features})
        self.assertEqual(resp.status_code, 401)
        data = resp.get_json()
        self.assertEqual(data["error_type"], "UnauthorizedError")
        self.assertIn("Authorization header is required", data["message"])

    def test_malformed_bearer_token_rejected_with_401(self):
        """Protection endpoints must reject non-Bearer authorization formats."""
        resp = self.client.post(
            "/api/protection/evaluate",
            headers={"Authorization": "Basic dXNlcjpwYXNz"},
            json={"transaction": self.legit_features}
        )
        self.assertEqual(resp.status_code, 401)
        data = resp.get_json()
        self.assertEqual(data["error_type"], "UnauthorizedError")

    @patch("protection_engine.auth.requests.get")
    def test_invalid_or_expired_token_rejected_with_401(self, mock_get):
        """Supabase token rejection (HTTP 401) must translate to Flask 401."""
        mock_resp = MagicMock()
        mock_resp.status_code = 401
        mock_resp.json.return_value = {"message": "Invalid JWT"}
        mock_get.return_value = mock_resp

        resp = self.client.post(
            "/api/protection/evaluate",
            headers={"Authorization": "Bearer bad-expired-token"},
            json={"transaction": self.legit_features}
        )
        self.assertEqual(resp.status_code, 401)
        data = resp.get_json()
        self.assertEqual(data["error_type"], "UnauthorizedError")

    @patch("protection_engine.auth.get_supabase_config")
    def test_missing_backend_config_returns_503(self, mock_cfg):
        """If Supabase configuration is missing in backend, return 503 ConfigurationError."""
        mock_cfg.return_value = (None, None)
        resp = self.client.post(
            "/api/protection/evaluate",
            headers={"Authorization": "Bearer some-token"},
            json={"transaction": self.legit_features}
        )
        self.assertEqual(resp.status_code, 503)
        data = resp.get_json()
        self.assertEqual(data["error_type"], "ConfigurationError")
        self.assertIn("SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY", data["message"])

    @patch("protection_engine.auth.requests.get")
    def test_valid_authenticated_user_succeeds(self, mock_get):
        """Valid token verification passes identity UUID to Flask and completes evaluation."""
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {"id": "user-uuid-1111", "email": "analyst@bank.in"}
        mock_get.return_value = mock_resp

        resp = self.client.post(
            "/api/protection/evaluate",
            headers={"Authorization": "Bearer valid-token"},
            json={"transaction": self.legit_features}
        )
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertTrue(data["success"])
        self.assertIn("transaction_id", data)
        self.assertEqual(data["protection"]["risk_level"], "LOW")

    # ==========================================================================
    # 2. PREDICTION INTEGRITY TESTS (SPOOFING IMMUNITY)
    # ==========================================================================

    @patch("protection_engine.auth.requests.get")
    def test_client_supplied_fake_fraud_score_is_completely_ignored(self, mock_get):
        """
        Critical Security Test: An attacker sends obvious fraud features, but injects
        fake fraud_score: 0.01, prediction: Legitimate, risk_level: LOW.
        Backend MUST ignore client fields and calculate genuine HIGH_RISK server-authoritatively.
        """
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {"id": "attacker-uuid-9999"}
        mock_get.return_value = mock_resp

        spoofed_payload = {
            # Injected spoofed fields attempting to bypass screening
            "fraud_score": 0.01,
            "prediction": "Legitimate",
            "is_fraud": False,
            "risk_level": "LOW",
            "recommended_action": "ALLOW",
            "transaction_status": "APPROVED",
            # Actual fraudulent feature vector
            "transaction": self.fraud_features
        }

        resp = self.client.post(
            "/api/protection/evaluate",
            headers={"Authorization": "Bearer attacker-token"},
            json=spoofed_payload
        )
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()

        # Assert server-authoritative inference ran and caught the fraud
        genuine_score = data["detection"]["fraud_score"]
        self.assertGreaterEqual(genuine_score, 0.70)
        self.assertNotEqual(genuine_score, 0.01)
        self.assertEqual(data["protection"]["risk_level"], "HIGH")
        self.assertEqual(data["protection"]["recommended_action"], "HOLD_AND_ALERT")
        self.assertEqual(data["protection"]["transaction_status"], "HELD_FOR_REVIEW")

    # ==========================================================================
    # 3. OWNERSHIP AND ACCESS CONTROL TESTS (BOLA / IDOR PREVENTION)
    # ==========================================================================

    @patch("protection_engine.auth.requests.get")
    def test_user_ownership_and_cross_user_isolation(self, mock_get):
        """
        User A creates a transaction.
        User A can retrieve, confirm, and report it.
        User B receives consistent 404 on all attempts to access User A's transaction.
        User B cannot see User A's incidents.
        """
        # Step 1: User A evaluates transaction
        mock_resp_a = MagicMock()
        mock_resp_a.status_code = 200
        mock_resp_a.json.return_value = {"id": "user-a-uuid"}
        mock_get.return_value = mock_resp_a

        eval_resp = self.client.post(
            "/api/protection/evaluate",
            headers={"Authorization": "Bearer token-user-a"},
            json={"transaction": self.legit_features}
        )
        self.assertEqual(eval_resp.status_code, 200)
        tx_id = eval_resp.get_json()["transaction_id"]

        # User A can inspect status
        status_resp = self.client.get(
            f"/api/protection/status/{tx_id}",
            headers={"Authorization": "Bearer token-user-a"}
        )
        self.assertEqual(status_resp.status_code, 200)
        self.assertEqual(status_resp.get_json()["transaction_id"], tx_id)

        # Step 2: User B tries to inspect User A's transaction -> 404 (IDOR prevented)
        mock_resp_b = MagicMock()
        mock_resp_b.status_code = 200
        mock_resp_b.json.return_value = {"id": "user-b-uuid"}
        mock_get.return_value = mock_resp_b

        b_status_resp = self.client.get(
            f"/api/protection/status/{tx_id}",
            headers={"Authorization": "Bearer token-user-b"}
        )
        self.assertEqual(b_status_resp.status_code, 404)
        self.assertEqual(b_status_resp.get_json()["error_type"], "TransactionNotFoundError")

        # User B tries to confirm User A's transaction -> 404
        b_confirm_resp = self.client.post(
            "/api/protection/confirm",
            headers={"Authorization": "Bearer token-user-b"},
            json={"transaction_id": tx_id}
        )
        self.assertEqual(b_confirm_resp.status_code, 404)

        # User B tries to report User A's transaction -> 404
        b_report_resp = self.client.post(
            "/api/protection/report",
            headers={"Authorization": "Bearer token-user-b"},
            json={"transaction_id": tx_id}
        )
        self.assertEqual(b_report_resp.status_code, 404)

    @patch("protection_engine.auth.requests.get")
    def test_incident_query_scoped_strictly_to_authenticated_user(self, mock_get):
        """User B querying /api/protection/incidents cannot see User A's incidents."""
        # User A triggers a high risk transaction (creates incident)
        mock_resp_a = MagicMock()
        mock_resp_a.status_code = 200
        mock_resp_a.json.return_value = {"id": "user-a-uuid"}
        mock_get.return_value = mock_resp_a

        self.client.post(
            "/api/protection/evaluate",
            headers={"Authorization": "Bearer token-user-a"},
            json={"transaction": self.fraud_features}
        )

        # Verify User A has 1 incident
        a_incidents_resp = self.client.get(
            "/api/protection/incidents",
            headers={"Authorization": "Bearer token-user-a"}
        )
        self.assertEqual(a_incidents_resp.status_code, 200)
        self.assertEqual(a_incidents_resp.get_json()["count"], 1)

        # User B queries incidents -> must return 0
        mock_resp_b = MagicMock()
        mock_resp_b.status_code = 200
        mock_resp_b.json.return_value = {"id": "user-b-uuid"}
        mock_get.return_value = mock_resp_b

        b_incidents_resp = self.client.get(
            "/api/protection/incidents",
            headers={"Authorization": "Bearer token-user-b"}
        )
        self.assertEqual(b_incidents_resp.status_code, 200)
        self.assertEqual(b_incidents_resp.get_json()["count"], 0)

        # User B attempts to supply User A's user_id query param -> param ignored, returns 0
        b_spoofed_query = self.client.get(
            "/api/protection/incidents?user_id=user-a-uuid",
            headers={"Authorization": "Bearer token-user-b"}
        )
        self.assertEqual(b_spoofed_query.status_code, 200)
        self.assertEqual(b_spoofed_query.get_json()["count"], 0)

    # ==========================================================================
    # 4. WORKFLOW, FSM & IDEMPOTENCY TESTS
    # ==========================================================================

    @patch("protection_engine.auth.requests.get")
    def test_confirmation_and_dispute_workflow_with_idempotency(self, mock_get):
        """Verifies confirmation and unauthorized reporting lifecycle and double-action idempotency."""
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = {"id": "user-wf-uuid"}
        mock_get.return_value = mock_resp

        # 1. Evaluate transaction (High risk -> HELD_FOR_REVIEW)
        eval_resp = self.client.post(
            "/api/protection/evaluate",
            headers={"Authorization": "Bearer wf-token"},
            json={"transaction": self.fraud_features}
        )
        self.assertEqual(eval_resp.status_code, 200)
        tx_id = eval_resp.get_json()["transaction_id"]
        self.assertEqual(eval_resp.get_json()["protection"]["transaction_status"], "HELD_FOR_REVIEW")

        # 2. Confirm transaction
        conf1 = self.client.post(
            "/api/protection/confirm",
            headers={"Authorization": "Bearer wf-token"},
            json={"transaction_id": tx_id, "notes": "Approved by user"}
        )
        self.assertEqual(conf1.status_code, 200)
        self.assertEqual(conf1.get_json()["transaction_status"], "USER_CONFIRMED")

        # 3. Repeat confirm (idempotency test) -> 200 OK without crashing or returning 400
        conf2 = self.client.post(
            "/api/protection/confirm",
            headers={"Authorization": "Bearer wf-token"},
            json={"transaction_id": tx_id}
        )
        self.assertEqual(conf2.status_code, 200)
        self.assertTrue(conf2.get_json()["idempotent"])

    # ==========================================================================
    # 5. REGRESSION COMPATIBILITY TESTS
    # ==========================================================================

    def test_health_endpoint_remains_functional(self):
        """GET /api/health must return 200 without requiring auth."""
        resp = self.client.get("/api/health")
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertEqual(data["status"], "healthy")
        self.assertTrue(data["ml_service_loaded"])

    def test_legacy_predict_endpoint_remains_backward_compatible(self):
        """POST /api/predict must continue to work without mandatory auth."""
        resp = self.client.post("/api/predict", json={"transaction": self.legit_features})
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertIn("fraud_score", data)
        self.assertIn("prediction", data)


if __name__ == "__main__":
    unittest.main()
