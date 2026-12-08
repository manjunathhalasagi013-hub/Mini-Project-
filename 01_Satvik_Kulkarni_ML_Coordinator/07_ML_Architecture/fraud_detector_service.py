"""
FraudShield AI – Step 9.2: Machine Learning Inference Service
Author: Satvik Kulkarni (ML Developer and Project Coordinator)

Purpose:
    Production-grade, reusable, memory-efficient ML inference service for FraudShield AI.
    Loads pre-trained models (Random Forest, Logistic Regression, Isolation Forest)
    and the fitted StandardScaler once upon initialization (Singleton pattern).
    Validates single-transaction payloads (exact 30 numerical features: Time, V1..V28, Amount),
    routes data through model-specific preprocessing (scaled vs unscaled), executes predictions,
    and returns a standardized, transparent prediction payload for Flask backend and React UI.

Academic Prototype Disclaimer:
    This service is built for an academic college mini-project prototype.
    It does NOT support arbitrary text banking strings (merchant name, UPI ID) because
    V1-V28 are anonymized PCA components. Outputs are strictly advisory demonstrations
    and must not be used for automated banking approvals, blocks, or fund restrictions.
"""

from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple, Union
import threading
import numpy as np
import joblib


# ==============================================================================
# 1. CONSTANTS & FEATURE SPECIFICATION
# ==============================================================================

FEATURE_NAMES: List[str] = [
    "Time",
    "V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8", "V9", "V10",
    "V11", "V12", "V13", "V14", "V15", "V16", "V17", "V18", "V19", "V20",
    "V21", "V22", "V23", "V24", "V25", "V26", "V27", "V28",
    "Amount"
]

EXPECTED_FEATURE_COUNT: int = len(FEATURE_NAMES)  # Exactly 30 features

RECOMMENDATION_LEGITIMATE: str = "No fraud detected by the model (prototype result)"
RECOMMENDATION_FRAUDULENT: str = (
    "Fraud detected by the model – manual review recommended (prototype only)"
)

LIMITATIONS_DISCLAIMER: str = (
    "The fraud_score is an uncalibrated ensemble tree-vote fraction, not a validated "
    "real-world Bayesian probability. Features V1-V28 are anonymized PCA components. "
    "Recommendation is for academic demonstration only and must not be used for "
    "automated banking actions."
)

MODEL_NAME: str = "Random Forest Classifier"
MODEL_VERSION: str = "1.0.0 (Academic Prototype)"


# ==============================================================================
# 2. CUSTOM EXCEPTION HIERARCHY
# ==============================================================================

class ValidationError(Exception):
    """Base exception for all transaction input validation errors."""
    pass


class MissingFeatureError(ValidationError):
    """Raised when one or more required features are missing from input."""
    pass


class ExtraFeatureError(ValidationError):
    """Raised when unexpected or unauthorized extra features are provided."""
    pass


class InvalidDataFormatError(ValidationError):
    """Raised when input features have invalid types, NaN, infinity, or nulls."""
    pass


class InvalidValueError(ValidationError):
    """Raised when numerical values violate domain boundaries (e.g. Amount < 0)."""
    pass


class ModelNotLoadedError(RuntimeError):
    """Raised when prediction is requested but models or scaler are not loaded."""
    pass


# ==============================================================================
# 3. FRAUD DETECTOR INFERENCE SERVICE
# ==============================================================================

class FraudDetectorService:
    """
    Stateful Machine Learning Inference Service for FraudShield AI.
    
    Loads and caches:
      1. Random Forest Classifier (Primary Model - unscaled input)
      2. Logistic Regression Classifier (Supervised Baseline - StandardScaler scaled input)
      3. Isolation Forest (Unsupervised Anomaly Detector - unscaled input)
      4. StandardScaler (Fitted feature standardization artifact)
    
    Provides thread-safe, decoupled single-transaction prediction and validation.
    """

    def __init__(
        self,
        models_dir: Optional[Union[str, Path]] = None,
        scaler_path: Optional[Union[str, Path]] = None
    ) -> None:
        """
        Initializes the service and loads all 4 machine learning artifacts once.
        
        Args:
            models_dir: Path to directory containing saved .pkl models.
            scaler_path: Path to standard_scaler.pkl artifact.
        """
        script_dir = Path(__file__).resolve().parent
        project_root = script_dir.parent.parent

        resolved_models_dir = (
            Path(models_dir).resolve()
            if models_dir
            else script_dir.parent / "06_Saved_Models"
        )
        resolved_scaler_path = (
            Path(scaler_path).resolve()
            if scaler_path
            else script_dir.parent / "04_Feature_Scaling" / "standard_scaler.pkl"
        )

        rf_path = resolved_models_dir / "random_forest.pkl"
        lr_path = resolved_models_dir / "logistic_regression.pkl"
        if_path = resolved_models_dir / "isolation_forest.pkl"

        self.models_dir = resolved_models_dir
        self.scaler_path = resolved_scaler_path

        # Verify artifact existence
        for name, path in [
            ("Random Forest", rf_path),
            ("Logistic Regression", lr_path),
            ("Isolation Forest", if_path),
            ("StandardScaler", resolved_scaler_path),
        ]:
            if not path.is_file():
                raise FileNotFoundError(
                    f"Required ML artifact '{name}' not found at: {path}. "
                    "Ensure prior training and scaling steps are completed."
                )

        # Load models and scaler once into memory
        try:
            self.random_forest = joblib.load(rf_path)
            self.logistic_regression = joblib.load(lr_path)
            self.isolation_forest = joblib.load(if_path)
            self.scaler = joblib.load(resolved_scaler_path)
        except Exception as e:
            raise ModelNotLoadedError(f"Failed to load machine learning artifacts: {e}") from e

        self._is_loaded = True

    # --------------------------------------------------------------------------
    # INPUT VALIDATION & VECTOR FORMATTING
    # --------------------------------------------------------------------------

    def validate_and_format_input(
        self,
        transaction: Union[Dict[str, Any], List[Any], Tuple[Any, ...], np.ndarray]
    ) -> np.ndarray:
        """
        Validates transaction schema, data types, and value constraints.
        Formats valid input into a 2D NumPy array of shape (1, 30) with dtype float32.
        
        Accepts:
            - Dict[str, Any]: Must contain exactly the 30 expected feature keys.
            - List / Tuple / np.ndarray: Must contain exactly 30 numerical elements.
        
        Returns:
            np.ndarray: Formatted feature vector of shape (1, 30) and dtype np.float32.
        
        Raises:
            MissingFeatureError: If any of the 30 expected feature keys are missing.
            ExtraFeatureError: If unexpected additional keys are present.
            InvalidDataFormatError: If values are null, bool, non-numeric, NaN, or infinite.
            InvalidValueError: If domain constraints are violated (e.g. Amount < 0.0).
            ValidationError: If input length or array dimensions are invalid.
        """
        if transaction is None:
            raise ValidationError("Transaction input cannot be None.")

        ordered_values: List[Any] = []

        # Case A: Dictionary input
        if isinstance(transaction, dict):
            # Check for missing features
            missing = [f for f in FEATURE_NAMES if f not in transaction]
            if missing:
                raise MissingFeatureError(
                    f"Transaction is missing {len(missing)} required feature(s): {missing}"
                )

            # Check for unauthorized extra features
            extra = [k for k in transaction.keys() if k not in FEATURE_NAMES]
            if extra:
                raise ExtraFeatureError(
                    f"Transaction contains {len(extra)} unexpected extra feature(s): {extra}"
                )

            # Extract features in strict canonical sequence
            ordered_values = [transaction[f] for f in FEATURE_NAMES]

        # Case B: NumPy array input
        elif isinstance(transaction, np.ndarray):
            if transaction.ndim == 1:
                if transaction.shape[0] != EXPECTED_FEATURE_COUNT:
                    raise ValidationError(
                        f"Expected 1D NumPy array with {EXPECTED_FEATURE_COUNT} features, "
                        f"but received shape {transaction.shape}."
                    )
                ordered_values = transaction.tolist()
            elif transaction.ndim == 2:
                if transaction.shape != (1, EXPECTED_FEATURE_COUNT):
                    raise ValidationError(
                        f"Expected 2D NumPy array with shape (1, {EXPECTED_FEATURE_COUNT}), "
                        f"but received shape {transaction.shape}."
                    )
                ordered_values = transaction[0].tolist()
            else:
                raise InvalidDataFormatError(
                    f"Invalid NumPy array dimensions: {transaction.ndim}D. "
                    f"Expected 1D (30,) or 2D (1, 30)."
                )

        # Case C: List or Tuple sequence
        elif isinstance(transaction, (list, tuple)):
            if len(transaction) != EXPECTED_FEATURE_COUNT:
                raise ValidationError(
                    f"Expected sequence of {EXPECTED_FEATURE_COUNT} features, "
                    f"but received {len(transaction)} elements."
                )
            ordered_values = list(transaction)

        else:
            raise InvalidDataFormatError(
                f"Unsupported transaction input type: '{type(transaction).__name__}'. "
                "Expected dict, list, tuple, or 1D/2D NumPy array."
            )

        # Value-level type and range validation
        cleaned_floats: List[float] = []

        for idx, (val, feat_name) in enumerate(zip(ordered_values, FEATURE_NAMES)):
            # 1. Null check
            if val is None:
                raise InvalidDataFormatError(
                    f"Feature '{feat_name}' (index {idx}) is null/None."
                )

            # 2. Strict boolean check (In Python, bool is a subclass of int!)
            if isinstance(val, bool):
                raise InvalidDataFormatError(
                    f"Feature '{feat_name}' (index {idx}) is boolean ({val}). "
                    "Numeric float/int required."
                )

            # 3. Numeric type verification
            if not isinstance(val, (int, float, np.integer, np.floating)):
                # If it's a string, reject string input
                raise InvalidDataFormatError(
                    f"Feature '{feat_name}' (index {idx}) has invalid non-numeric type "
                    f"'{type(val).__name__}' with value: {val!r}."
                )

            try:
                float_val = float(val)
            except (ValueError, TypeError) as e:
                raise InvalidDataFormatError(
                    f"Feature '{feat_name}' (index {idx}) cannot be converted to float: {e}"
                ) from e

            # 4. NaN and Infinite check
            if np.isnan(float_val):
                raise InvalidDataFormatError(
                    f"Feature '{feat_name}' (index {idx}) contains NaN."
                )
            if np.isinf(float_val):
                raise InvalidDataFormatError(
                    f"Feature '{feat_name}' (index {idx}) contains infinite value ({float_val})."
                )

            # 5. Domain boundary check (Amount >= 0.0)
            if feat_name == "Amount" and float_val < 0.0:
                raise InvalidValueError(
                    f"Transaction Amount must be non-negative (>= 0.0), but received: {float_val}"
                )

            cleaned_floats.append(float_val)

        # Construct and return standardized 2D array of shape (1, 30) float32
        return np.array(cleaned_floats, dtype=np.float32).reshape(1, EXPECTED_FEATURE_COUNT)

    # --------------------------------------------------------------------------
    # MODEL PREDICTION PIPELINE
    # --------------------------------------------------------------------------

    def predict(
        self,
        transaction: Union[Dict[str, Any], List[Any], Tuple[Any, ...], np.ndarray]
    ) -> Dict[str, Any]:
        """
        Executes end-to-end fraud prediction on a single transaction.
        
        Execution Flow:
          1. Validates and formats input into unscaled raw vector (1, 30) float32.
          2. Evaluates Primary Model: Random Forest (unscaled input).
             - Obtains binary classification decision.
             - Obtains uncalibrated tree-vote fraction fraud_score.
          3. Evaluates Supervised Baseline: Logistic Regression (StandardScaler scaled input).
             - Applies fitted StandardScaler.
             - Obtains baseline classification decision and probability score.
          4. Evaluates Experimental Anomaly Detector: Isolation Forest (unscaled input).
             - Obtains unsupervised binary anomaly flag.
             - Obtains continuous inverted anomaly score (-decision_function).
          5. Constructs and returns structured response dictionary.
        
        Args:
            transaction: Dictionary of 30 features or sequence of 30 values.
        
        Returns:
            Dict[str, Any]: Standardized prediction dictionary.
        """
        if not getattr(self, "_is_loaded", False):
            raise ModelNotLoadedError("Inference service is not properly initialized with models.")

        # Step 1: Input Validation and Canonical Vector Formatting
        raw_vector = self.validate_and_format_input(transaction)

        # Step 2: Primary Classification – Random Forest (Unscaled Input)
        rf_raw_pred = self.random_forest.predict(raw_vector)
        rf_pred_int = int(rf_raw_pred[0])
        is_fraud = bool(rf_pred_int == 1)
        prediction_label = "Fraudulent" if is_fraud else "Legitimate"

        # Tree vote fraction (uncalibrated score)
        rf_proba = self.random_forest.predict_proba(raw_vector)
        raw_fraud_score = float(rf_proba[0, 1])

        # Step 3: Supervised Baseline – Logistic Regression (Scaled Input)
        scaled_vector = self.scaler.transform(raw_vector).astype(np.float32)
        lr_raw_pred = self.logistic_regression.predict(scaled_vector)
        lr_pred_int = int(lr_raw_pred[0])
        lr_is_fraud = bool(lr_pred_int == 1)
        lr_proba = self.logistic_regression.predict_proba(scaled_vector)
        lr_score = float(lr_proba[0, 1])

        lr_result: Dict[str, Any] = {
            "prediction": "Fraudulent" if lr_is_fraud else "Legitimate",
            "is_fraud": lr_is_fraud,
            "score": round(lr_score, 4)
        }

        # Step 4: Experimental Surveillance – Isolation Forest (Unscaled Input)
        # Isolation Forest outputs -1 for anomaly (outlier) and +1 for inlier
        if_raw_pred = int(self.isolation_forest.predict(raw_vector)[0])
        if_is_anomaly = bool(if_raw_pred == -1)
        
        # Continuous anomaly score: Invert decision_function so higher = more anomalous
        if_decision = float(self.isolation_forest.decision_function(raw_vector)[0])
        anomaly_score = float(-if_decision)

        if_result: Dict[str, Any] = {
            "prediction": "Fraudulent" if if_is_anomaly else "Legitimate",
            "is_fraud": if_is_anomaly,
            "anomaly_score": round(anomaly_score, 4)
        }

        # Step 5: Advisory Demonstration Recommendation
        if is_fraud:
            recommendation = RECOMMENDATION_FRAUDULENT
        else:
            recommendation = RECOMMENDATION_LEGITIMATE

        # Step 6: Assemble Standardized Output Payload
        response: Dict[str, Any] = {
            "status": "success",
            "prediction": prediction_label,
            "is_fraud": is_fraud,
            "fraud_score": round(raw_fraud_score, 4),
            "recommendation": recommendation,
            "model_name": MODEL_NAME,
            "model_version": MODEL_VERSION,
            "anomaly_score": round(anomaly_score, 4),
            "logistic_regression_result": lr_result,
            "isolation_forest_result": if_result,
            "limitations": LIMITATIONS_DISCLAIMER
        }

        return response


# ==============================================================================
# 4. SINGLETON FACTORY & MODULE-LEVEL CONVENIENCE API
# ==============================================================================

_service_instance: Optional[FraudDetectorService] = None
_lock = threading.Lock()


def get_fraud_detector_service() -> FraudDetectorService:
    """
    Thread-safe singleton accessor for the FraudDetectorService.
    Loads models once upon first invocation and caches instance in memory.
    
    Returns:
        FraudDetectorService: Singleton service instance.
    """
    global _service_instance
    if _service_instance is None:
        with _lock:
            if _service_instance is None:
                _service_instance = FraudDetectorService()
    return _service_instance


def predict_transaction(
    transaction: Union[Dict[str, Any], List[Any], Tuple[Any, ...], np.ndarray]
) -> Dict[str, Any]:
    """
    Module-level convenience function for single-transaction prediction.
    Reuses the global singleton FraudDetectorService instance.
    
    Args:
        transaction: Dictionary of 30 features or sequence of 30 numerical values.
        
    Returns:
        Dict[str, Any]: Standardized prediction response payload.
    """
    service = get_fraud_detector_service()
    return service.predict(transaction)

