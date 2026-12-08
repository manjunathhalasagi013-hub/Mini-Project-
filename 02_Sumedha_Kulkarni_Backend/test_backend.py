"""
FraudShield AI – Backend API Test Suite
Author: Sumedha Kulkarni (Backend Developer), Satvik Kulkarni (ML Developer & Coordinator)
Module: 02_Sumedha_Kulkarni_Backend/test_backend.py

Automated Test Coverage:
    1. GET  /api/health - Verifies backend operational status and ML singleton loading.
    2. POST /api/predict - Valid prediction with direct 30-feature JSON dictionary.
    3. POST /api/predict - Valid prediction with nested frontend structure: {"transaction": {...}, "model": "rf"}.
    4. POST /api/predict - Filtering of frontend-only metadata (Channel, CardholderProfile) & transaction_id preservation.
    5. POST /api/predict - Missing required feature rejection (HTTP 400, MissingFeatureError).
    6. POST /api/predict - Malformed / non-dictionary JSON rejection (HTTP 400, InvalidJSONError).
    7. POST /api/predict - Non-numeric / NaN value rejection (HTTP 400, InvalidDataFormatError).
    8. POST /api/predict - Negative amount rejection (HTTP 400, InvalidValueError).
    9. POST /api/predict - Frontend UI response schema compatibility (FraudDetectionResult.jsx).
    10. GET/POST Error handling - 404 Not Found and 405 Method Not Allowed.
    11. Service unavailable handling when ML models are not ready (HTTP 503).
    12. Real holdout dataset integration test with known legitimate ($y=0$) and fraudulent ($y=1$) transactions.
"""

import sys
import json
import unittest
from pathlib import Path
import numpy as np

# Resolve paths
BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent
ML_ARCH_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "07_ML_Architecture"
PREPROCESSING_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "03_Data_Preprocessing"
DATASET_NOTES_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "01_Dataset_Notes"

for p in [BACKEND_DIR, ML_ARCH_DIR, PREPROCESSING_DIR, DATASET_NOTES_DIR]:
    if str(p) not in sys.path:
        sys.path.insert(0, str(p))

from app import create_app
from fraud_detector_service import FEATURE_NAMES, RECOMMENDATION_LEGITIMATE, RECOMMENDATION_FRAUDULENT


class TestBackendAPI(unittest.TestCase):
    """Test suite for FraudShield AI Flask backend API."""

    @classmethod
    def setUpClass(cls):
        """Initializes Flask test client and base transaction payload."""
        cls.app = create_app(testing=True)
        cls.client = cls.app.test_client()

        # Valid baseline transaction dictionary with 30 features
        cls.valid_tx = {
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
            "Amount": 149.62
        }

    # --------------------------------------------------------------------------
    # 1. HEALTH ENDPOINT TESTS
    # --------------------------------------------------------------------------

    def test_01_health_endpoint(self):
        """Test GET /api/health returns HTTP 200 with model readiness status."""
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)

        data = response.get_json()
        self.assertEqual(data["status"], "healthy")
        self.assertTrue(data["ml_service_loaded"])
        self.assertEqual(data["service"], "FraudShield AI Backend API")
        self.assertEqual(data["primary_classifier"], "Random Forest Classifier")
        self.assertIn("cors_allowed_origins", data)

    # --------------------------------------------------------------------------
    # 2. VALID PREDICTION REQUEST TESTS
    # --------------------------------------------------------------------------

    def test_02_direct_30_features_request(self):
        """Test POST /api/predict with direct 30-feature JSON payload."""
        response = self.client.post(
            "/api/predict",
            data=json.dumps(self.valid_tx),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)

        data = response.get_json()
        self.assertEqual(data["status"], "success")
        self.assertIn(data["prediction"], ["Legitimate", "Fraudulent"])
        self.assertIsInstance(data["is_fraud"], bool)
        self.assertIsInstance(data["fraud_score"], float)
        self.assertEqual(data["model_name"], "Random Forest Classifier")
        self.assertIn("logistic_regression_result", data)
        self.assertIn("isolation_forest_result", data)
        self.assertIn("limitations", data)

    def test_03_nested_frontend_payload(self):
        """Test POST /api/predict with nested structure matching frontend api.js."""
        frontend_payload = {
            "transaction": self.valid_tx,
            "model": "rf"
        }
        response = self.client.post(
            "/api/predict",
            data=json.dumps(frontend_payload),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)

        data = response.get_json()
        self.assertEqual(data["status"], "success")
        self.assertEqual(data["requested_model"], "rf")
        self.assertIn(data["prediction"], ["Legitimate", "Fraudulent"])

    def test_04_extra_metadata_filtering_and_tx_id_preservation(self):
        """Test that UI metadata (Channel, CardholderProfile) is filtered and tx_id is preserved."""
        enriched_payload = {
            "transaction": {
                **self.valid_tx,
                "transaction_id": "TX-99881",
                "Channel": "ONLINE_GATEWAY",
                "CardholderProfile": "TIER1_VERIFIED",
                "UserNotes": "Simulated e-commerce purchase"
            },
            "model": "rf"
        }
        response = self.client.post(
            "/api/predict",
            data=json.dumps(enriched_payload),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)

        data = response.get_json()
        self.assertEqual(data["status"], "success")
        # Verify transaction_id is returned to client for UI tracking
        self.assertEqual(data.get("transaction_id"), "TX-99881")
        # Extra fields did NOT trigger ExtraFeatureError because backend safely filtered them

    # --------------------------------------------------------------------------
    # 3. INPUT VALIDATION & ERROR HANDLING TESTS
    # --------------------------------------------------------------------------

    def test_05_missing_feature_rejection(self):
        """Test POST /api/predict returns HTTP 400 when an ML feature is missing."""
        defective_tx = self.valid_tx.copy()
        del defective_tx["V14"]

        response = self.client.post(
            "/api/predict",
            data=json.dumps(defective_tx),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 400)

        data = response.get_json()
        self.assertEqual(data["status"], "error")
        self.assertEqual(data["error_type"], "MissingFeatureError")
        self.assertIn("V14", data["message"])

    def test_06_invalid_json_body(self):
        """Test POST /api/predict returns HTTP 400 for malformed/empty JSON."""
        # Empty body
        res1 = self.client.post("/api/predict", data="", content_type="application/json")
        self.assertEqual(res1.status_code, 400)
        self.assertEqual(res1.get_json()["error_type"], "InvalidJSONError")

        # Array instead of object
        res2 = self.client.post("/api/predict", data="[1, 2, 3]", content_type="application/json")
        self.assertEqual(res2.status_code, 400)
        self.assertEqual(res2.get_json()["error_type"], "InvalidJSONError")

    def test_07_invalid_numerical_values(self):
        """Test POST /api/predict returns HTTP 400 for strings, booleans, or nulls."""
        # String value
        bad_str = self.valid_tx.copy()
        bad_str["Amount"] = "one_hundred"
        res1 = self.client.post("/api/predict", data=json.dumps(bad_str), content_type="application/json")
        self.assertEqual(res1.status_code, 400)

        # Boolean value
        bad_bool = self.valid_tx.copy()
        bad_bool["V1"] = True
        res2 = self.client.post("/api/predict", data=json.dumps(bad_bool), content_type="application/json")
        self.assertEqual(res2.status_code, 400)

        # Null value
        bad_null = self.valid_tx.copy()
        bad_null["V10"] = None
        res3 = self.client.post("/api/predict", data=json.dumps(bad_null), content_type="application/json")
        self.assertEqual(res3.status_code, 400)

    def test_08_negative_amount_rejection(self):
        """Test POST /api/predict returns HTTP 400 for negative transaction Amount."""
        bad_amount = self.valid_tx.copy()
        bad_amount["Amount"] = -25.50
        response = self.client.post(
            "/api/predict",
            data=json.dumps(bad_amount),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 400)
        data = response.get_json()
        self.assertEqual(data["error_type"], "InvalidValueError")
        self.assertIn("Amount", data["message"])

    def test_09_frontend_response_compatibility(self):
        """Verify all fields expected by FraudDetectionResult.jsx are present and typed correctly."""
        response = self.client.post(
            "/api/predict",
            data=json.dumps(self.valid_tx),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)
        data = response.get_json()

        expected_fields = [
            ("status", str),
            ("prediction", str),
            ("is_fraud", bool),
            ("fraud_score", float),
            ("anomaly_score", float),
            ("recommendation", str),
            ("model_name", str),
            ("model_version", str),
            ("limitations", str),
            ("logistic_regression_result", dict),
            ("isolation_forest_result", dict)
        ]
        for field, f_type in expected_fields:
            self.assertIn(field, data, f"Required frontend field '{field}' is missing.")
            self.assertIsInstance(data[field], f_type, f"Field '{field}' has wrong type.")

    def test_10_http_error_handlers(self):
        """Test standard 404 and 405 error handlers return sanitized JSON."""
        # 404
        res_404 = self.client.get("/api/nonexistent")
        self.assertEqual(res_404.status_code, 404)
        self.assertEqual(res_404.get_json()["error_type"], "NotFound")

        # 405
        res_405 = self.client.post("/api/health")
        self.assertEqual(res_405.status_code, 405)
        self.assertEqual(res_405.get_json()["error_type"], "MethodNotAllowed")

    def test_11_ml_service_unavailable_handling(self):
        """Test that if ML service is not loaded, endpoint returns HTTP 503."""
        # Temporarily mock ml_loaded flag
        orig_state = self.app.ml_loaded
        try:
            self.app.ml_loaded = False
            response = self.client.post(
                "/api/predict",
                data=json.dumps(self.valid_tx),
                content_type="application/json"
            )
            self.assertEqual(response.status_code, 503)
            self.assertEqual(response.get_json()["error_type"], "ModelNotLoadedError")
        finally:
            self.app.ml_loaded = orig_state

    # --------------------------------------------------------------------------
    # 4. REAL DATASET HOLDOUT END-TO-END INTEGRATION TEST
    # --------------------------------------------------------------------------

    def test_12_real_holdout_dataset_integration(self):
        """
        Loads the deterministic test partition and evaluates:
          - A known legitimate transaction (y = 0)
          - A known fraudulent transaction (y = 1)
        """
        dataset_path = PROJECT_ROOT / "05_Common_Project_Resources" / "Datasets" / "CreditCard.csv"
        from data_preprocessing import preprocess_and_split_data

        data = preprocess_and_split_data(dataset_path)
        X_test = data["X_test"]
        y_test = data["y_test"]

        legit_idx = int(np.where(y_test == 0)[0][0])
        fraud_idx = int(np.where(y_test == 1)[0][0])

        legit_row = X_test[legit_idx]
        fraud_row = X_test[fraud_idx]

        legit_dict = {f: float(legit_row[i]) for i, f in enumerate(FEATURE_NAMES)}
        fraud_dict = {f: float(fraud_row[i]) for i, f in enumerate(FEATURE_NAMES)}

        # Evaluate Legitimate
        res_legit = self.client.post("/api/predict", data=json.dumps(legit_dict), content_type="application/json")
        self.assertEqual(res_legit.status_code, 200)
        d_legit = res_legit.get_json()
        self.assertEqual(d_legit["prediction"], "Legitimate")
        self.assertFalse(d_legit["is_fraud"])
        self.assertEqual(d_legit["recommendation"], RECOMMENDATION_LEGITIMATE)

        # Evaluate Fraudulent
        res_fraud = self.client.post("/api/predict", data=json.dumps(fraud_dict), content_type="application/json")
        self.assertEqual(res_fraud.status_code, 200)
        d_fraud = res_fraud.get_json()
        self.assertEqual(d_fraud["prediction"], "Fraudulent")
        self.assertTrue(d_fraud["is_fraud"])
        self.assertEqual(d_fraud["recommendation"], RECOMMENDATION_FRAUDULENT)

    def test_13_inference_latency_and_evaluated_features_presence(self):
        """Test that response contains genuine measured latency and evaluated features."""
        response = self.client.post(
            "/api/predict",
            data=json.dumps(self.valid_tx),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertIn("inference_latency_ms", data)
        self.assertIsInstance(data["inference_latency_ms"], (int, float))
        self.assertGreater(data["inference_latency_ms"], 0.0)
        self.assertIn("evaluated_features", data)
        self.assertEqual(data["evaluated_features"]["Amount"], self.valid_tx["Amount"])
        self.assertEqual(data["evaluated_features"]["V14"], self.valid_tx["V14"])

    def test_14_bearer_token_header_acceptance(self):
        """Test that endpoint safely processes requests with Authorization Bearer header."""
        response = self.client.post(
            "/api/predict",
            data=json.dumps(self.valid_tx),
            headers={"Authorization": "Bearer test_dummy_token_123"},
            content_type="application/json"
        )
        # Without remote Supabase reachable/configured in test env, endpoint handles gracefully
        self.assertIn(response.status_code, [200, 401])


if __name__ == "__main__":
    unittest.main(verbosity=2)

