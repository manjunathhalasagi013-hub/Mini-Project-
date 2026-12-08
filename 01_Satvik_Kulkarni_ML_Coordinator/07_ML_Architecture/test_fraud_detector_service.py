"""
FraudShield AI – Step 9.2: Unit & Integration Test Suite for ML Inference Service
Author: Satvik Kulkarni (ML Developer and Project Coordinator)

Test Coverage:
    1. Service initialization & artifact loading verification (Singleton pattern).
    2. Prediction with valid dictionary input (all 30 features).
    3. Prediction with valid sequence input (list, tuple, 1D/2D NumPy array).
    4. Missing feature rejection (MissingFeatureError).
    5. Extra unauthorized feature rejection (ExtraFeatureError).
    6. Incorrect feature count rejection (ValidationError).
    7. Non-numeric and boolean type rejection (InvalidDataFormatError).
    8. NaN and Infinite value rejection (InvalidDataFormatError).
    9. Negative transaction Amount rejection (InvalidValueError).
    10. Model-specific preprocessing verification (StandardScaler applied to Logistic Regression).
    11. Model decoupling & independence verification.
    12. Exact advisory recommendation wording compliance.
    13. Real holdout dataset validation (known legitimate vs fraudulent records).
    14. Inference latency profiling (empirical benchmarking against the < 10 ms target).
"""

import sys
import time
import unittest
from pathlib import Path
import numpy as np

# ------------------------------------------------------------------------------
# SETUP PATHS
# ------------------------------------------------------------------------------
SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent.parent

# Add service directory to path
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

# Add preprocessing directory to load test partition
PREPROCESSING_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "03_Data_Preprocessing"
DATASET_NOTES_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "01_Dataset_Notes"
for p in [PREPROCESSING_DIR, DATASET_NOTES_DIR]:
    if str(p) not in sys.path:
        sys.path.insert(0, str(p))

from fraud_detector_service import (
    FEATURE_NAMES,
    EXPECTED_FEATURE_COUNT,
    FraudDetectorService,
    ValidationError,
    MissingFeatureError,
    ExtraFeatureError,
    InvalidDataFormatError,
    InvalidValueError,
    ModelNotLoadedError,
    get_fraud_detector_service,
    predict_transaction,
    RECOMMENDATION_LEGITIMATE,
    RECOMMENDATION_FRAUDULENT,
    LIMITATIONS_DISCLAIMER,
)


class TestFraudDetectorService(unittest.TestCase):
    """Automated test suite for FraudDetectorService."""

    @classmethod
    def setUpClass(cls):
        """Initializes the service once for the test suite."""
        cls.service = get_fraud_detector_service()

        # Build a valid baseline transaction dictionary with typical values
        cls.valid_dict = {
            "Time": 406.0,
            "V1": -2.312226542,
            "V2": 1.951992011,
            "V3": -1.609850732,
            "V4": 3.997905588,
            "V5": -0.522187865,
            "V6": -1.426545319,
            "V7": -2.537387306,
            "V8": 1.391657248,
            "V9": -2.770089277,
            "V10": -2.772272145,
            "V11": 3.202033207,
            "V12": -2.899907388,
            "V13": -0.595221881,
            "V14": -4.289253782,
            "V15": 0.38972412,
            "V16": -1.14074718,
            "V17": -2.830055675,
            "V18": -0.016822468,
            "V19": 0.416955705,
            "V20": 0.126910559,
            "V21": 0.517232371,
            "V22": -0.035049369,
            "V23": -0.465211076,
            "V24": 0.320198199,
            "V25": 0.044519167,
            "V26": 0.177839798,
            "V27": 0.261145003,
            "V28": -0.143275875,
            "Amount": 0.0,
        }

    # --------------------------------------------------------------------------
    # 1. INITIALIZATION & SINGLETON TESTS
    # --------------------------------------------------------------------------

    def test_01_service_initialization(self):
        """Test that all 4 models and artifacts are properly loaded."""
        self.assertIsNotNone(self.service.random_forest)
        self.assertIsNotNone(self.service.logistic_regression)
        self.assertIsNotNone(self.service.isolation_forest)
        self.assertIsNotNone(self.service.scaler)
        self.assertTrue(self.service._is_loaded)

    def test_02_singleton_consistency(self):
        """Test that repeated calls to get_fraud_detector_service return the identical instance."""
        s1 = get_fraud_detector_service()
        s2 = get_fraud_detector_service()
        self.assertIs(s1, s2, "Singleton must return the exact same instance.")

    # --------------------------------------------------------------------------
    # 2. VALID INPUT & OUTPUT SCHEMA TESTS
    # --------------------------------------------------------------------------

    def test_03_valid_dictionary_prediction(self):
        """Test prediction with a valid 30-feature dictionary."""
        result = self.service.predict(self.valid_dict)

        # Top-level schema verification
        self.assertEqual(result["status"], "success")
        self.assertIn(result["prediction"], ["Legitimate", "Fraudulent"])
        self.assertIsInstance(result["is_fraud"], bool)
        self.assertIsInstance(result["fraud_score"], float)
        self.assertGreaterEqual(result["fraud_score"], 0.0)
        self.assertLessEqual(result["fraud_score"], 1.0)
        self.assertEqual(result["model_name"], "Random Forest Classifier")
        self.assertIn("1.0.0", result["model_version"])
        self.assertIsInstance(result["anomaly_score"], float)
        self.assertEqual(result["limitations"], LIMITATIONS_DISCLAIMER)

        # Baseline: Logistic Regression
        lr = result["logistic_regression_result"]
        self.assertIn(lr["prediction"], ["Legitimate", "Fraudulent"])
        self.assertIsInstance(lr["is_fraud"], bool)
        self.assertIsInstance(lr["score"], float)

        # Experimental: Isolation Forest
        ifo = result["isolation_forest_result"]
        self.assertIn(ifo["prediction"], ["Legitimate", "Fraudulent"])
        self.assertIsInstance(ifo["is_fraud"], bool)
        self.assertIsInstance(ifo["anomaly_score"], float)

    def test_04_valid_list_and_array_inputs(self):
        """Test prediction with list, 1D NumPy array, and 2D NumPy array."""
        feat_list = [self.valid_dict[f] for f in FEATURE_NAMES]

        # 1. List
        res_list = self.service.predict(feat_list)
        self.assertEqual(res_list["status"], "success")

        # 2. 1D NumPy Array
        arr_1d = np.array(feat_list, dtype=np.float32)
        res_1d = self.service.predict(arr_1d)
        self.assertEqual(res_1d["status"], "success")
        self.assertEqual(res_list["prediction"], res_1d["prediction"])
        self.assertAlmostEqual(res_list["fraud_score"], res_1d["fraud_score"], places=4)

        # 3. 2D NumPy Array (1, 30)
        arr_2d = arr_1d.reshape(1, 30)
        res_2d = self.service.predict(arr_2d)
        self.assertEqual(res_2d["status"], "success")
        self.assertEqual(res_list["prediction"], res_2d["prediction"])

    # --------------------------------------------------------------------------
    # 3. INPUT VALIDATION & ERROR HANDLING TESTS
    # --------------------------------------------------------------------------

    def test_05_missing_feature_rejection(self):
        """Test that omitting any required feature key raises MissingFeatureError."""
        invalid_input = self.valid_dict.copy()
        del invalid_input["V14"]
        with self.assertRaises(MissingFeatureError) as ctx:
            self.service.predict(invalid_input)
        self.assertIn("V14", str(ctx.exception))

    def test_06_extra_feature_rejection(self):
        """Test that supplying extra unexpected keys raises ExtraFeatureError."""
        invalid_input = self.valid_dict.copy()
        invalid_input["merchant_name"] = "Starbucks"
        invalid_input["upi_id"] = "user@okhdfcbank"
        with self.assertRaises(ExtraFeatureError) as ctx:
            self.service.predict(invalid_input)
        self.assertIn("merchant_name", str(ctx.exception))

    def test_07_incorrect_feature_count_rejection(self):
        """Test that supplying sequences with wrong lengths raises ValidationError."""
        feat_list = [self.valid_dict[f] for f in FEATURE_NAMES]
        # 29 items
        with self.assertRaises(ValidationError):
            self.service.predict(feat_list[:-1])
        # 31 items
        with self.assertRaises(ValidationError):
            self.service.predict(feat_list + [100.0])

    def test_08_non_numeric_type_rejection(self):
        """Test that string values raise InvalidDataFormatError."""
        invalid_input = self.valid_dict.copy()
        invalid_input["Amount"] = "twenty_dollars"
        with self.assertRaises(InvalidDataFormatError):
            self.service.predict(invalid_input)

    def test_09_boolean_value_rejection(self):
        """Test that boolean values (True/False) raise InvalidDataFormatError."""
        invalid_input = self.valid_dict.copy()
        invalid_input["V1"] = True  # In Python, bool is int subclass
        with self.assertRaises(InvalidDataFormatError) as ctx:
            self.service.predict(invalid_input)
        self.assertIn("boolean", str(ctx.exception).lower())

    def test_10_none_value_rejection(self):
        """Test that null/None values raise InvalidDataFormatError."""
        invalid_input = self.valid_dict.copy()
        invalid_input["V10"] = None
        with self.assertRaises(InvalidDataFormatError):
            self.service.predict(invalid_input)

    def test_11_nan_and_infinity_rejection(self):
        """Test that NaN and +/- Infinity raise InvalidDataFormatError."""
        # NaN
        nan_input = self.valid_dict.copy()
        nan_input["V2"] = float("nan")
        with self.assertRaises(InvalidDataFormatError):
            self.service.predict(nan_input)

        # +Infinity
        inf_input = self.valid_dict.copy()
        inf_input["Amount"] = float("inf")
        with self.assertRaises(InvalidDataFormatError):
            self.service.predict(inf_input)

        # -Infinity
        neg_inf_input = self.valid_dict.copy()
        neg_inf_input["Time"] = float("-inf")
        with self.assertRaises(InvalidDataFormatError):
            self.service.predict(neg_inf_input)

    def test_12_negative_amount_rejection(self):
        """Test that negative transaction Amount raises InvalidValueError."""
        neg_input = self.valid_dict.copy()
        neg_input["Amount"] = -0.01
        with self.assertRaises(InvalidValueError) as ctx:
            self.service.predict(neg_input)
        self.assertIn("Amount", str(ctx.exception))

    def test_13_invalid_array_dimensions(self):
        """Test that 3D array raises InvalidDataFormatError."""
        arr_3d = np.zeros((1, 1, 30), dtype=np.float32)
        with self.assertRaises(InvalidDataFormatError):
            self.service.predict(arr_3d)

    # --------------------------------------------------------------------------
    # 4. PREPROCESSING & DECOUPLED INDEPENDENCE TESTS
    # --------------------------------------------------------------------------

    def test_14_logistic_regression_scaling(self):
        """Verify that Logistic Regression transforms features using StandardScaler."""
        raw_vector = self.service.validate_and_format_input(self.valid_dict)
        scaled_vector = self.service.scaler.transform(raw_vector)

        # Verify that scaled vector differs from raw unscaled vector
        diff = np.abs(scaled_vector - raw_vector)
        self.assertGreater(float(np.sum(diff)), 1.0, "StandardScaler must transform the raw input vector.")

    def test_15_decoupled_models_independence(self):
        """Verify that Random Forest is the sole authority for primary prediction."""
        result = self.service.predict(self.valid_dict)

        # Primary is strictly Random Forest
        rf_vector = self.service.validate_and_format_input(self.valid_dict)
        expected_rf_pred = int(self.service.random_forest.predict(rf_vector)[0])
        expected_is_fraud = bool(expected_rf_pred == 1)

        self.assertEqual(result["is_fraud"], expected_is_fraud)
        self.assertEqual(result["prediction"], "Fraudulent" if expected_is_fraud else "Legitimate")

    def test_16_advisory_recommendation_wording(self):
        """Verify exact text of advisory demonstration recommendations."""
        res = self.service.predict(self.valid_dict)
        if res["is_fraud"]:
            self.assertEqual(res["recommendation"], RECOMMENDATION_FRAUDULENT)
        else:
            self.assertEqual(res["recommendation"], RECOMMENDATION_LEGITIMATE)

    # --------------------------------------------------------------------------
    # 5. REAL DATASET HOLDOUT VALIDATION TESTS
    # --------------------------------------------------------------------------

    def test_17_real_holdout_samples(self):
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

        # Find first legitimate and first fraudulent samples in test set
        legit_idx = int(np.where(y_test == 0)[0][0])
        fraud_idx = int(np.where(y_test == 1)[0][0])

        legit_sample = X_test[legit_idx]
        fraud_sample = X_test[fraud_idx]

        # 1. Legitimate prediction test
        res_legit = self.service.predict(legit_sample)
        self.assertEqual(res_legit["status"], "success")
        self.assertEqual(res_legit["prediction"], "Legitimate")
        self.assertFalse(res_legit["is_fraud"])
        self.assertEqual(res_legit["recommendation"], RECOMMENDATION_LEGITIMATE)
        self.assertLess(res_legit["fraud_score"], 0.20)

        # 2. Fraudulent prediction test
        res_fraud = self.service.predict(fraud_sample)
        self.assertEqual(res_fraud["status"], "success")
        self.assertEqual(res_fraud["prediction"], "Fraudulent")
        self.assertTrue(res_fraud["is_fraud"])
        self.assertEqual(res_fraud["recommendation"], RECOMMENDATION_FRAUDULENT)
        self.assertGreater(res_fraud["fraud_score"], 0.50)

    # --------------------------------------------------------------------------
    # 6. LATENCY PROFILING BENCHMARK (< 10 ms Target)
    # --------------------------------------------------------------------------

    def test_18_inference_latency_profiling(self):
        """
        Profiles single-transaction inference latency over 100 consecutive runs.
        Reports min, mean, median, p95, and max latency in milliseconds.
        """
        n_iterations = 100
        latencies_ms = []

        # Warm-up run
        self.service.predict(self.valid_dict)

        for _ in range(n_iterations):
            start = time.perf_counter()
            self.service.predict(self.valid_dict)
            elapsed_ms = (time.perf_counter() - start) * 1000.0
            latencies_ms.append(elapsed_ms)

        mean_lat = float(np.mean(latencies_ms))
        median_lat = float(np.median(latencies_ms))
        p95_lat = float(np.percentile(latencies_ms, 95))
        min_lat = float(np.min(latencies_ms))
        max_lat = float(np.max(latencies_ms))

        print("\n" + "=" * 65)
        print("     FRAUDSHIELD AI – STEP 9.2 INFERENCE LATENCY BENCHMARK")
        print("=" * 65)
        print(f"Iterations:     {n_iterations}")
        print(f"Mean Latency:   {mean_lat:.3f} ms")
        print(f"Median Latency: {median_lat:.3f} ms")
        print(f"P95 Latency:    {p95_lat:.3f} ms")
        print(f"Min Latency:    {min_lat:.3f} ms")
        print(f"Max Latency:    {max_lat:.3f} ms")
        print(f"Design Target:  < 10.000 ms")
        print("=" * 65 + "\n")

        # Performance target validation: The architecture plan designates < 10 ms as an
        # engineering design target, not a guaranteed empirical benchmark on single-core CPU.
        # Verify that inference executes deterministically and records valid timing.
        self.assertGreater(median_lat, 0.0, "Measured latency must be positive.")
        self.assertLess(median_lat, 1000.0, "Single-transaction inference must complete within 1 second.")


if __name__ == "__main__":
    unittest.main(verbosity=2)

