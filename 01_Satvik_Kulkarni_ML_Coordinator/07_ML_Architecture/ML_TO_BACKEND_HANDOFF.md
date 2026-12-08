# FraudShield AI – Machine Learning to Backend Integration Handoff
## Step 9.4: Engineering Interface Contract & Developer Guide

**Author:** Satvik Kulkarni (Machine Learning Developer and Project Coordinator)  
**Recipient:** Sumedha Kulkarni (Backend Developer)  
**Target File:** `01_Satvik_Kulkarni_ML_Coordinator/07_ML_Architecture/ML_TO_BACKEND_HANDOFF.md`  
**Status:** Approved Technical Handoff Document (Step 9.4)  
**Project Root:** `D:\A. ZProjects\FraudShield AI`  

---

## 1. Project Overview & Context

### What is FraudShield AI?
**FraudShield AI – Smart Financial Scam & Transaction Detection System** is an academic college mini-project developed to evaluate and demonstrate machine learning techniques for detecting financial transaction fraud on highly imbalanced datasets.

### Role of the Machine Learning Service
The Machine Learning service acts as an encapsulated, in-memory prediction engine. It loads our trained machine learning models, strictly validates input transactions against the canonical schema, routes features to appropriate model-specific preprocessing pipelines (unscaled vs. scaled), and returns a standardized, transparent decision payload.

### Team Responsibilities
- **Satvik Kulkarni (ML Developer & Project Coordinator):** Authors, optimizes, audits, and maintains the dataset pipelines, model training modules, serialization artifacts, and the core Python ML inference service (`fraud_detector_service.py`).
- **Sumedha Kulkarni (Backend Developer):** Authors the Flask REST API server inside `02_Sumedha_Kulkarni_Backend/`, ingests client HTTP requests from Manjunath's React frontend, validates network payloads, calls the ML service via Python, and returns clean, structured JSON responses.

> [!IMPORTANT]
> **Academic Prototype Disclaimer:**  
> FraudShield AI is an **academic research prototype**, not a commercial banking deployment. The system does not connect to live banking payment gateways, does not generate OTP/SMS challenges, and does not execute automatic transaction clearance or account freezes. All outputs are strictly advisory demonstrations for manual evaluation.

---

## 2. ML Service Location & Core Functionality

The ML inference service is implemented in a single self-contained Python module:

```text
D:\A. ZProjects\FraudShield AI\
└── 01_Satvik_Kulkarni_ML_Coordinator\
    └── 07_ML_Architecture\
        └── fraud_detector_service.py
```

### What `fraud_detector_service.py` Provides:
1. **Singleton Pre-loading:** Loads all 4 pre-trained machine learning artifacts into memory once at application launch to eliminate per-request disk I/O.
2. **Schema & Boundary Validation:** Validates that incoming transaction inputs contain exactly the 30 numerical features in the expected sequence and domain boundaries.
3. **Model-Specific Preprocessing:** Routes raw features to the models that require unscaled features, and passes standardized features through the fitted `StandardScaler` for the linear baseline.
4. **Decoupled Inference:** Executes the primary classification model alongside baseline and anomaly detection models without letting secondary models interfere with the primary decision.
5. **Standardized Response Packaging:** Assembles an advisory dictionary containing prediction labels, tree-vote scores, diagnostic baseline outputs, and scientific disclaimers.

---

## 3. Model Architecture & Preprocessing Routing

The inference service encapsulates three distinct, decoupled machine learning models trained in Steps 4, 7, and 8:

```
                          [Raw Input Vector: (1, 30)]
                                      │
            ┌─────────────────────────┼─────────────────────────┐
            │                         │                         │
            ▼                         ▼                         ▼
   ┌───────────────────┐    ┌───────────────────┐    ┌───────────────────┐
   │   Random Forest   │    │  StandardScaler   │    │  Isolation Forest │
   │ (Primary Model)   │    │ (04_Feature_Scal) │    │ (Surveillance)    │
   │                   │    └─────────┬─────────┘    │                   │
   │ Input: Raw        │              │              │ Input: Raw        │
   │ Artifact: 617 KB  │              ▼              │ Artifact: 225 KB  │
   │ Trees: 100        │    ┌───────────────────┐    │ Trees: 100        │
   │ Output: Decision  │    │Logistic Regression│    │ Output: Anomaly   │
   │ & Vote Fraction   │    │ (Linear Baseline) │    │ Score (-decision) │
   └────────┬──────────┘    │                   │    └─────────┬─────────┘
            │               │ Input: Scaled     │              │
            │               │ Artifact: 971 B   │              │
            │               │ Output: Reference │              │
            │               └─────────┬─────────┘              │
            │                         │                        │
            ▼                         ▼                        ▼
      Primary Result            Baseline Result         Anomaly Diagnostic
   (is_fraud, prediction)     (score, prediction)       (anomaly_score)
```

### Preprocessing Matrix:
| Model Name | Architectural Role | Preprocessing Required | Model Artifact Path |
|---|---|---|---|
| **Random Forest Classifier** | **Primary Model:** Decides final classification (`prediction`, `is_fraud`) and tree-vote `fraud_score`. | **None (Raw Unscaled):** Tree-based models partition features via orthogonal splits and are invariant to monotonic scale. | `01_Satvik_Kulkarni_ML_Coordinator/06_Saved_Models/random_forest.pkl` |
| **Logistic Regression** | **Supervised Baseline:** Provides a reference linear benchmark for comparison. | **StandardScaler Standardization:** Scaled using `standard_scaler.pkl` fitted strictly on training data. | `01_Satvik_Kulkarni_ML_Coordinator/06_Saved_Models/logistic_regression.pkl`<br>Scaler: `04_Feature_Scaling/standard_scaler.pkl` |
| **Isolation Forest** | **Experimental Surveillance:** Unsupervised anomaly detector for spotting geometric data outliers. | **None (Raw Unscaled):** Tree-based isolation path lengths operate directly on raw continuous features. | `01_Satvik_Kulkarni_ML_Coordinator/06_Saved_Models/isolation_forest.pkl` |

---

## 4. Input Data Contract & Feature Schema

The ML service strictly enforces the **30-feature schema** from the Kaggle Credit Card Fraud Detection benchmark.

### The Canonical 30-Feature Sequence
All incoming transaction dictionaries or sequences must contain exactly these 30 features in this sequence:

```python
FEATURE_NAMES = [
    "Time",
    "V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8", "V9", "V10",
    "V11", "V12", "V13", "V14", "V15", "V16", "V17", "V18", "V19", "V20",
    "V21", "V22", "V23", "V24", "V25", "V26", "V27", "V28",
    "Amount"
]
```

### Critical Input Rules for the Backend
1. **Mandatory Presence:** All 30 features must be supplied. Missing a single key (e.g. omitting `"V14"`) raises a `MissingFeatureError`.
2. **No Extra Fields:** No additional metadata fields may be passed to `predict_transaction()`. Providing unexpected keys (such as `"user_id"` or `"merchant"`) raises an `ExtraFeatureError`.
3. **`Class` Must Never Be Sent:** The `Class` column (0 or 1) is the ground-truth training label. If passed in the request body, the service rejects it as an unauthorized extra feature to prevent accidental target leakage.
4. **All Values Must Be Numeric:** Values must be valid `int` or `float`. Strings (e.g. `"100.50"`), nulls (`None`), and booleans (`True`/`False`) are strictly rejected with `InvalidDataFormatError`.
5. **No NaN or Infinities:** Any `float("nan")`, `float("inf")`, or `float("-inf")` value raises `InvalidDataFormatError`.
6. **Domain Constraint:** `Amount >= 0.0`. Negative amounts raise `InvalidValueError`.
7. **Units & Scale Notice:**
   - `Time`: Elapsed seconds from the initial transaction recorded in the dataset (numerical float $\ge 0.0$).
   - `V1`–`V28`: Anonymized continuous values resulting from Principal Component Analysis (PCA). They typically range between approximately $-50.0$ and $+50.0$.
   - `Amount`: Numerical floating-point transaction amount in dataset units. Do not assume or convert to INR or USD.
8. **Incompatibility with Raw UPI/Banking Strings:** Ordinary transaction attributes (e.g., Merchant Name `"Amazon"`, UPI ID `"user@okhdfcbank"`, Cardholder Name, or Location) **cannot be passed into the ML service** because the proprietary PCA projection matrix for $V1$–$V28$ is confidential and unavailable.

---

## 5. Illustrative JSON Request Example

Below is a complete, syntactically valid JSON request payload containing all 30 required keys. 

> [!NOTE]
> *This example represents an illustrative test vector and should not be treated as a known fraud or legitimate sample.*

```json
{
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
```

---

## 6. How to Import the ML Service in Flask

### Why Standard Dotted Imports Fail
In Python, identifier names cannot begin with numbers. Attempting a standard dotted import like:
```python
# THIS WILL CAUSE A SYNTAX ERROR:
from 01_Satvik_Kulkarni_ML_Coordinator.07_ML_Architecture.fraud_detector_service import predict_transaction
```
will immediately raise `SyntaxError: invalid decimal literal`.

### The Validated Path-Based Import Pattern
To cleanly import the ML service inside your Flask application (e.g., inside `02_Sumedha_Kulkarni_Backend/app.py`), use Python's `pathlib` and `sys.path`:

```python
import sys
from pathlib import Path

# 1. Resolve project root (two levels up from 02_Sumedha_Kulkarni_Backend/app.py)
BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent

# 2. Construct the absolute path to the ML Architecture module
ML_DIR = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "07_ML_Architecture"

# 3. Register ML_DIR in sys.path if not already present
if str(ML_DIR) not in sys.path:
    sys.path.insert(0, str(ML_DIR))

# 4. Clean, direct import of functions and custom exceptions
from fraud_detector_service import (
    get_fraud_detector_service,
    predict_transaction,
    ValidationError,
    MissingFeatureError,
    ExtraFeatureError,
    InvalidDataFormatError,
    InvalidValueError,
    ModelNotLoadedError,
)
```

---

## 7. Service Initialization (Singleton Pattern)

### Startup vs. Per-Request Loading
- **Never load models inside route handlers:** Loading `.pkl` files on every HTTP request creates disk I/O bottlenecks and increases latency by hundreds of milliseconds.
- **Initialize once at application startup:** The service uses a thread-safe Singleton pattern. The first time `get_fraud_detector_service()` or `predict_transaction()` is invoked, it loads the 4 artifacts into memory and caches the service instance.

### Recommended Flask Initialization Pattern:
```python
from flask import Flask

app = Flask(__name__)

# Trigger singleton model pre-loading during application factory startup
try:
    service = get_fraud_detector_service()
    print("FraudShield AI ML Service initialized successfully.")
    print("All models and StandardScaler loaded into memory.")
except Exception as e:
    # Log critical error and fail fast if model artifacts are missing
    print(f"CRITICAL: Failed to initialize ML Service: {e}")
    raise SystemExit(1)
```

---

## 8. Calling the ML Service from a Flask Route

Here is a minimal, complete Flask route handler demonstrating how to accept a JSON payload, execute inference, and return the response:

```python
from flask import Flask, request, jsonify

@app.route("/api/predict", methods=["POST"])
def predict():
    # 1. Ingest JSON request body
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({
            "status": "error",
            "error_type": "InvalidPayload",
            "message": "Request body must be a valid JSON object containing 30 features."
        }), 400

    try:
        # 2. Call ML inference engine
        result = predict_transaction(data)

        # 3. Return standardized prediction response
        return jsonify(result), 200

    # 4. Handle input validation errors (Client Defect -> HTTP 400)
    except ValidationError as e:
        return jsonify({
            "status": "error",
            "error_type": type(e).__name__,
            "message": str(e)
        }), 400

    # 5. Handle unexpected runtime errors (Server Defect -> HTTP 500)
    except Exception as e:
        # Note: Log the detailed exception internally for debugging,
        # but return a sanitized message to external clients.
        app.logger.error(f"Inference pipeline error: {e}", exc_info=True)
        return jsonify({
            "status": "error",
            "error_type": "InternalInferenceError",
            "message": "An internal error occurred while processing the prediction."
        }), 500
```

---

## 9. Prediction Response Example & Output Schema

The dictionary returned by `predict_transaction()` conforms to this exact structure:

```json
{
  "status": "success",
  "prediction": "Fraudulent",
  "is_fraud": true,
  "fraud_score": 0.8200,
  "recommendation": "Fraud detected by the model – manual review recommended (prototype only)",
  "model_name": "Random Forest Classifier",
  "model_version": "1.0.0 (Academic Prototype)",
  "anomaly_score": 0.1245,
  "logistic_regression_result": {
    "prediction": "Fraudulent",
    "is_fraud": true,
    "score": 0.9412
  },
  "isolation_forest_result": {
    "prediction": "Fraudulent",
    "is_fraud": true,
    "anomaly_score": 0.1245
  },
  "limitations": "The fraud_score is an uncalibrated ensemble tree-vote fraction, not a validated real-world Bayesian probability. Features V1-V28 are anonymized PCA components. Recommendation is for academic demonstration only and must not be used for automated banking actions."
}
```

### Output Field Definitions:
- `status` (*string*): Always `"success"` on valid predictions.
- `prediction` (*string*): `"Legitimate"` or `"Fraudulent"`, determined by the primary Random Forest classifier.
- `is_fraud` (*boolean*): Machine-readable boolean flag (`true` if fraudulent, `false` if legitimate).
- `fraud_score` (*float*): The proportion of decision trees voting for fraud ($0.0$ to $1.0$). **Important:** This is an uncalibrated tree-vote fraction, not an empirical banking probability.
- `recommendation` (*string*): Advisory demonstration guidance text:
  - When `is_fraud == true`: `"Fraud detected by the model – manual review recommended (prototype only)"`
  - When `is_fraud == false`: `"No fraud detected by the model (prototype result)"`
- `model_name` (*string*): `"Random Forest Classifier"`
- `model_version` (*string*): `"1.0.0 (Academic Prototype)"`
- `anomaly_score` (*float*): Continuous anomaly score from Isolation Forest (`-decision_function`). Higher numbers indicate greater geometric rarity. An anomaly indicates statistical rarity, not proof of criminal fraud.
- `logistic_regression_result` (*object*): Baseline model reference prediction and probability score.
- `isolation_forest_result` (*object*): Unsupervised anomaly detector reference prediction and score.
- `limitations` (*string*): Mandatory scientific disclaimer accompanying every prediction payload.

---

## 10. Error Handling & Exception Hierarchy

All validation exceptions inherit from `ValidationError`. Sumedha's Flask controller can catch `ValidationError` as a single parent class or handle specific subclasses individually:

```text
Exception
└── ValidationError (Base class for all input defects)
    ├── MissingFeatureError      (HTTP 400: Required feature key missing)
    ├── ExtraFeatureError        (HTTP 400: Unexpected extra feature key provided)
    ├── InvalidDataFormatError   (HTTP 400: Non-numeric, null, boolean, NaN, or Inf)
    └── InvalidValueError        (HTTP 400: Domain boundary breached, e.g. Amount < 0)

RuntimeError
└── ModelNotLoadedError          (HTTP 500: Models not loaded before prediction)
```

### Security & Error Handling Guidelines:
- **HTTP 400 Bad Request:** Return when `ValidationError` (or its subclasses) is raised. Provide `e.args[0]` as the `message` to inform the frontend developer which key was defective.
- **HTTP 500 Internal Server Error:** Return when unexpected system errors occur. Log the stack trace internally (`app.logger.error`), but **never expose internal stack traces, system paths, or environment variables to the API client**.

---

## 11. Backend Integration Responsibilities

```
                      COLLABORATION BOUNDARY
                      
   ML Developer (Satvik)              Backend Developer (Sumedha)
┌──────────────────────────────┐    ┌──────────────────────────────┐
│ • Models & Scaler Training   │    │ • Flask App & Route Wiring   │
│ • Serialization (.pkl)       │    │ • HTTP Header & Body Parsing │
│ • fraud_detector_service.py  │◄───┤ • Call predict_transaction() │
│ • 30-Feature Schema Rules    │    │ • HTTP 400 / 500 Status Code │
│ • Bug Fixes in ML Math       │    │ • REST JSON Response Payload │
│ • Model Evaluation Metrics   │    │ • Backend Integration Tests  │
└──────────────────────────────┘    └──────────────────────────────┘
```

---

## 12. Integration Testing Checklist (For Sumedha)

Before handing off the completed backend to Shweta Metagudda for verification, execute these checks:

- [ ] **Import Check:** Flask imports `predict_transaction` without `SyntaxError` using `sys.path.insert`.
- [ ] **Startup Check:** Models load once during app startup with no memory errors.
- [ ] **Valid Request:** Sending a 30-feature JSON body returns HTTP 200 with `status: "success"`.
- [ ] **Missing Feature Check:** Omitting `"V1"` returns HTTP 400 and identifies the missing key.
- [ ] **Extra Feature Check:** Sending `"merchant_name"` returns HTTP 400 rejecting the field.
- [ ] **Target Column Check:** Sending `"Class": 0` returns HTTP 400 rejecting `'Class'`.
- [ ] **Type Check:** Sending `"Amount": "one_hundred"` returns HTTP 400.
- [ ] **Boolean Check:** Sending `"V1": true` returns HTTP 400 (boolean values rejected).
- [ ] **Null Check:** Sending `"V10": null` returns HTTP 400.
- [ ] **NaN / Inf Check:** Sending `"V5": NaN` returns HTTP 400.
- [ ] **Negative Amount Check:** Sending `"Amount": -10.0` returns HTTP 400.
- [ ] **Output Schema Check:** The response dictionary contains all 11 required keys.
- [ ] **No Auto-Actions:** Confirm that neither backend nor ML service triggers simulated OTPs or automated account blocking.

---

## 13. Known Limitations & Technical Constraints

1. **PCA Anonymization:** Features $V1$–$V28$ are mathematical PCA projections. Ordinary human-readable banking parameters (merchant name, card number, UPI handle) cannot be converted to PCA components in this prototype.
2. **Holdout Evaluation:** Models were evaluated on a historical 80/20 stratified holdout of the Kaggle Credit Card dataset. Performance reflects benchmark test conditions.
3. **Uncalibrated Fraud Score:** The Random Forest `fraud_score` is the fraction of individual trees voting fraud. It has not been calibrated using Platt Scaling or Isotonic Regression and cannot be interpreted as an empirical probability.
4. **Latency Measurement:** Pure Python multi-model inference across three models executes in $\sim 140\text{--}155 \text{ ms}$ on local CPU. Single-model C-optimized runtimes are planned for Phase 2 to approach the $< 10 \text{ ms}$ design target.
5. **Academic Prototype Status:** This system has not undergone financial regulatory audit or banking stress testing. Outputs are strictly advisory demonstrations.

---

## 14. Handoff Completion Checklist

| Sign-off Item | Satvik (ML Coordinator) | Sumedha (Backend) |
|---|:---:|:---:|
| Core ML service implemented and unit-tested (18/18 passing) | [x] Verified | [ ] Confirmed |
| Model artifacts verified on disk (`06_Saved_Models/`, `04_Feature_Scaling/`) | [x] Verified | [ ] Confirmed |
| Path-based import instructions verified | [x] Verified | [ ] Confirmed |
| 30-feature input contract and JSON schema documented | [x] Verified | [ ] Confirmed |
| Output response contract and recommendation text verified | [x] Verified | [ ] Confirmed |
| Exception hierarchy and HTTP status code mapping defined | [x] Verified | [ ] Confirmed |
| Prototype limitations and safety boundaries documented | [x] Verified | [ ] Confirmed |

---

*This document completes Step 9.4. Sumedha Kulkarni can now implement Flask API routes in `02_Sumedha_Kulkarni_Backend/` using this specification.*

