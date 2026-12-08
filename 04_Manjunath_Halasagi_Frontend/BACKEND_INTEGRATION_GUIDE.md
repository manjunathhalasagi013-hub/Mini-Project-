# FraudShield AI – Backend API Integration Guide
## Hand-off Contract for Sumedha Kulkarni (Backend Developer)

**Author:** Manjunath Halasagi (Frontend Developer) & Satvik Kulkarni (ML Coordinator)  
**Consumer:** Sumedha Kulkarni (Backend Developer)  
**Status:** Approved Technical API Contract  

---

## 1. Overview

The FraudShield AI frontend (`04_Manjunath_Halasagi_Frontend`) is pre-configured to communicate with your Flask backend running on `http://localhost:5000`.

The frontend includes an automatic offline simulator in `src/services/api.js`. As soon as your Flask API is started, the frontend will automatically detect the live connection and display live model inferences.

---

## 2. Flask Prediction Endpoint Specification

### `POST /api/predict`

The primary inference endpoint for real-time transaction scoring.

#### Request Headers
```http
Content-Type: application/json
```

#### Request Payload
The frontend sends an object containing the transaction dictionary and the target model (`"rf"`, `"lr"`, or `"iforest"`):

```json
{
  "model": "rf",
  "transaction": {
    "transaction_id": "TX-2025-08942",
    "Time": 86400.0,
    "Amount": 2450.00,
    "V1": -3.0435,
    "V2": -3.1573,
    "V3": 1.0884,
    "V4": 2.2886,
    "V5": 1.3598,
    "V6": -1.0648,
    "V7": 0.3255,
    "V8": -0.0677,
    "V9": -0.2709,
    "V10": -1.6367,
    "V11": 1.8318,
    "V12": -2.8425,
    "V13": 0.4721,
    "V14": -5.4871,
    "V15": -0.5648,
    "V16": -1.8214,
    "V17": -4.3820,
    "V18": -0.9821,
    "V19": 0.5412,
    "V20": 2.1023,
    "V21": 0.6616,
    "V22": 0.4354,
    "V23": 1.3759,
    "V24": -0.2938,
    "V25": 0.2797,
    "V26": -0.1453,
    "V27": -0.2527,
    "V28": 0.0357
  }
}
```

#### Deterministic Feature Order
When converting the `transaction` dictionary into a NumPy array for Scikit-learn, assemble the features in this exact sequence:
```python
FEATURE_ORDER = [
    "Time", "V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8", "V9",
    "V10", "V11", "V12", "V13", "V14", "V15", "V16", "V17", "V18", "V19",
    "V20", "V21", "V22", "V23", "V24", "V25", "V26", "V27", "V28", "Amount"
]
```

#### Preprocessing Rule Matrix
- **Random Forest (`model == 'rf'`):** Ingests original unscaled features. Do **not** apply `StandardScaler`.
- **Isolation Forest (`model == 'iforest'`):** Ingests original unscaled features. Do **not** apply `StandardScaler`.
- **Logistic Regression (`model == 'lr'`):** **Requires** scaling via `01_Satvik_Kulkarni_ML_Coordinator/04_Feature_Scaling/standard_scaler.pkl`.

---

## 3. Expected Successful Response Format

Your Flask endpoint should return HTTP 200 with this standardized JSON response:

```json
{
  "status": "success",
  "transaction_id": "TX-2025-08942",
  "timestamp": "2026-11-07T15:30:00Z",
  "prediction": "Fraudulent",
  "is_fraud": true,
  "fraud_score": 0.9412,
  "anomaly_score": 0.2318,
  "recommendation": "Fraud detected by the model – manual review recommended (prototype only)",
  "model_name": "Random Forest Classifier",
  "model_version": "1.0.0 (Academic Prototype)",
  "evaluated_features": {
    "Amount": 2450.00,
    "Time": 86400.0,
    "V14": -5.4871,
    "V17": -4.3820,
    "V12": -2.8425,
    "V10": -1.6367
  },
  "limitations": "The fraud_score is an uncalibrated ensemble tree-vote fraction, not a validated real-world Bayesian probability. Features V1-V28 are anonymized PCA components. Recommendation is for academic demonstration only and must not be used for automated banking actions."
}
```

---

## 4. Error Handling Contract

If input validation fails, return HTTP 400 Bad Request with an informative error payload:

```json
{
  "status": "error",
  "error_code": "MISSING_FEATURES",
  "message": "Transaction payload missing required PCA vector: 'V14'",
  "required_features_count": 30
}
```

---

## 5. Flask CORS Configuration

Since the React frontend runs on `http://localhost:3000` (or `http://localhost:5173`), ensure Cross-Origin Resource Sharing (CORS) is enabled in your Flask app:

```python
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000", "http://localhost:5173"])
```

---

## 6. Reference Python Flask Implementation Snippet

```python
import joblib
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from pathlib import Path

app = Flask(__name__)
CORS(app)

# Load models once at application startup (Singleton pattern)
PROJECT_ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "06_Saved_Models"
SCALER_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "04_Feature_Scaling"

rf_model = joblib.load(MODELS_DIR / "random_forest.pkl")
lr_model = joblib.load(MODELS_DIR / "logistic_regression.pkl")
if_model = joblib.load(MODELS_DIR / "isolation_forest.pkl")
scaler = joblib.load(SCALER_DIR / "standard_scaler.pkl")

FEATURE_ORDER = [
    "Time", "V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8", "V9",
    "V10", "V11", "V12", "V13", "V14", "V15", "V16", "V17", "V18", "V19",
    "V20", "V21", "V22", "V23", "V24", "V25", "V26", "V27", "V28", "Amount"
]

@app.route("/api/predict", methods=["POST"])
def predict():
    data = request.get_json() or {}
    tx = data.get("transaction", {})
    model_choice = data.get("model", "rf")

    # Validate 30 features
    missing = [f for f in FEATURE_ORDER if f not in tx]
    if missing:
        return jsonify({"status": "error", "message": f"Missing features: {missing}"}), 400

    # Assemble float32 vector of shape (1, 30)
    raw_vector = np.array([[float(tx[f]) for f in FEATURE_ORDER]], dtype=np.float32)

    # Perform inference based on selected model
    if model_choice == "lr":
        scaled_vector = scaler.transform(raw_vector)
        pred = int(lr_model.predict(scaled_vector)[0])
        score = float(lr_model.predict_proba(scaled_vector)[0][1])
        model_name = "Logistic Regression Baseline"
    elif model_choice == "iforest":
        raw_pred = if_model.predict(raw_vector)[0]
        pred = 1 if raw_pred == -1 else 0
        score = float(-if_model.decision_function(raw_vector)[0])
        model_name = "Isolation Forest Anomaly Detector"
    else:  # Default to Random Forest
        pred = int(rf_model.predict(raw_vector)[0])
        score = float(rf_model.predict_proba(raw_vector)[0][1])
        model_name = "Random Forest Classifier"

    is_fraud = bool(pred == 1)
    rec = "Fraud detected by the model – manual review recommended (prototype only)" if is_fraud \
          else "No fraud detected by the model (prototype result)"

    return jsonify({
        "status": "success",
        "transaction_id": tx.get("transaction_id", "TX-UNKNOWN"),
        "prediction": "Fraudulent" if is_fraud else "Legitimate",
        "is_fraud": is_fraud,
        "fraud_score": round(score, 4),
        "anomaly_score": round(float(-if_model.decision_function(raw_vector)[0]), 4),
        "recommendation": rec,
        "model_name": model_name,
        "model_version": "1.0.0 (Academic Prototype)",
        "evaluated_features": {
            "Amount": float(tx.get("Amount", 0)),
            "Time": float(tx.get("Time", 0)),
            "V14": float(tx.get("V14", 0)),
            "V17": float(tx.get("V17", 0)),
            "V12": float(tx.get("V12", 0)),
            "V10": float(tx.get("V10", 0))
        },
        "limitations": "The fraud_score is an uncalibrated ensemble tree-vote fraction, not a validated real-world Bayesian probability. Features V1-V28 are anonymized PCA components. Recommendation is for academic demonstration only and must not be used for automated banking actions."
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
```

