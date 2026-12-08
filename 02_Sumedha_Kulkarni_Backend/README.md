# FraudShield AI – Flask Backend REST API Service
## Developer Guide & Integration Manual (Step 1 Backend Foundation)

**Author:** Sumedha Kulkarni (Backend Developer), Satvik Kulkarni (ML Developer & Project Coordinator)  
**Location:** `02_Sumedha_Kulkarni_Backend/`  
**Runtime:** Python 3.12 (Flask & Flask-CORS)  
**Service Status:** Operational & Unit-Tested (12/12 Tests Passing)  

---

## 1. Backend Architecture & Overview

The FraudShield AI backend acts as the secure, high-performance communication hub bridging **Manjunath Halasagi's React Frontend** (`04_Manjunath_Halasagi_Frontend/`) and **Satvik Kulkarni's ML Inference Service** (`01_Satvik_Kulkarni_ML_Coordinator/07_ML_Architecture/`).

```
  ┌─────────────────────────────────────────────────────────┐
  │         Manjunath's React Frontend (Vite :5173)         │
  └────────────────────────────┬────────────────────────────┘
                               │ HTTP POST /api/predict
                               │ (JSON with 30 PCA features)
                               ▼
  ┌─────────────────────────────────────────────────────────┐
  │         Sumedha's Flask Backend Server (Port :5000)      │
  │                                                         │
  │  • CORS Verification (Allowed origins: 5173, 4173, 3000)│
  │  • Ingests JSON Payload (Direct or Nested)              │
  │  • Filters UI Metadata (Channel, CardholderProfile)     │
  │  • Validates strictly 30 ML features (Time, V1..V28, Amt)│
  │  • Preserves transaction_id for tracking                │
  └────────────────────────────┬────────────────────────────┘
                               │ In-Memory Function Call
                               │ predict_transaction(ml_dict)
                               ▼
  ┌─────────────────────────────────────────────────────────┐
  │     Satvik's ML Inference Service (Singleton Caching)   │
  │                                                         │
  │  • Random Forest (Primary Classifier - Raw Unscaled)    │
  │  • Logistic Regression (Baseline - StandardScaler)      │
  │  • Isolation Forest (Surveillance - Raw Unscaled)       │
  └─────────────────────────────────────────────────────────┘
```

---

## 2. Directory Structure

```text
02_Sumedha_Kulkarni_Backend/
│
├── app.py               # Flask application entry point and route handlers
├── test_backend.py      # Automated 12-point unit and integration test suite
├── requirements.txt     # Python backend dependencies
├── .env.example         # Template for environment configuration
└── README.md            # Complete backend setup and developer documentation
```

### Major File Descriptions
- **`app.py`:** Initializes the Flask application with CORS, pre-loads the ML models into memory at server startup (singleton pattern), handles route requests (`/api/health`, `/api/predict`), sanitizes input data, and formats public JSON responses.
- **`test_backend.py`:** Comprehensive test suite validating endpoints, input sanitization, error handlers, and real holdout sample inference.
- **`requirements.txt`:** Specifies minimal backend dependencies (`Flask`, `Flask-Cors`, `scikit-learn`, `joblib`, `numpy`).
- **`.env.example`:** Configuration template containing port, host, allowed CORS origins, and Phase 2 database placeholders.

---

## 3. Installation & Virtual Environment Setup

The backend utilizes the project's root Python 3.12 virtual environment (`.venv/`).

### Step 1: Open Terminal in Project Root
```powershell
cd "D:\A. ZProjects\FraudShield AI"
```

### Step 2: Activate the Virtual Environment
- **Windows (PowerShell):**
  ```powershell
  .\.venv\Scripts\Activate.ps1
  ```
- **Windows (CMD):**
  ```cmd
  .\.venv\Scripts\activate.bat
  ```

### Step 3: Verify Dependencies
Ensure backend requirements are installed:
```powershell
.\.venv\Scripts\python.exe -m pip install -r 02_Sumedha_Kulkarni_Backend\requirements.txt
```

---

## 4. Starting the Flask Backend

Run the Flask server directly using the project interpreter:

```powershell
.\.venv\Scripts\python.exe "02_Sumedha_Kulkarni_Backend\app.py"
```

### Startup Console Output:
```text
======================================================================
      FRAUDSHIELD AI – FLASK BACKEND REST API SERVER
======================================================================
Host:            http://127.0.0.1:5000
Health Endpoint: http://127.0.0.1:5000/api/health
Predict Route:   http://127.0.0.1:5000/api/predict (POST)
ML Service:      LOADED & READY
======================================================================
```

---

## 5. API Endpoints Specification

### 1. Health Check Endpoint
- **URL:** `/api/health`
- **Method:** `GET`
- **Description:** Verifies that the Flask web server is active and confirms that all pre-trained machine learning models are loaded in memory.
- **Example Response (HTTP 200 OK):**
  ```json
  {
    "status": "healthy",
    "service": "FraudShield AI Backend API",
    "version": "1.0.0 (Academic Prototype)",
    "ml_service_loaded": true,
    "primary_classifier": "Random Forest Classifier",
    "baseline_model": "Logistic Regression",
    "anomaly_detector": "Isolation Forest",
    "expected_feature_count": 30,
    "cors_allowed_origins": [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "http://localhost:4173",
      "http://127.0.0.1:4173",
      "http://localhost:3000",
      "http://localhost:5000"
    ]
  }
  ```

---

### 2. Transaction Prediction Endpoint
- **URL:** `/api/predict`
- **Method:** `POST`
- **Headers:** `Content-Type: application/json`
- **Supported Formats:**
  1. **Frontend Nested Structure (Sent by `api.js`):**
     ```json
     {
       "transaction": {
         "transaction_id": "TX-84920",
         "Time": 406.0,
         "Amount": 149.62,
         "Channel": "POS_TERMINAL",
         "CardholderProfile": "TIER1_VERIFIED",
         "V1": -2.3122, "V2": 1.9519, "V3": -1.6098, "V4": 3.9979,
         "V5": -0.5221, "V6": -1.4265, "V7": -2.5373, "V8": 1.3916,
         "V9": -2.7700, "V10": -2.7722, "V11": 3.2020, "V12": -2.8999,
         "V13": -0.5952, "V14": -4.2892, "V15": 0.3897, "V16": -1.1407,
         "V17": -2.8300, "V18": -0.0168, "V19": 0.4169, "V20": 0.1269,
         "V21": 0.5172, "V22": -0.0350, "V23": -0.4652, "V24": 0.3201,
         "V25": 0.0445, "V26": 0.1778, "V27": 0.2611, "V28": -0.1432
       },
       "model": "rf"
     }
     ```
  2. **Direct 30-Feature Structure:**
     Accepts a flat JSON object containing strictly the 30 numerical features.

- **Example Response (HTTP 200 OK):**
  ```json
  {
    "status": "success",
    "transaction_id": "TX-84920",
    "requested_model": "rf",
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

---

## 6. Error Handling & Sanitized Status Codes

The API strictly enforces input validation and returns sanitized JSON error objects without leaking stack traces or internal server paths:

| Error Type | HTTP Status | Cause | Example Response |
|---|:---:|---|---|
| **InvalidJSONError** | `400 Bad Request` | Missing or non-dict JSON body | `{"status": "error", "error_type": "InvalidJSONError", "message": "Request body must be a valid JSON object."}` |
| **MissingFeatureError** | `400 Bad Request` | Any of the 30 ML features are omitted | `{"status": "error", "error_type": "MissingFeatureError", "message": "Transaction payload is missing 1 required feature(s): ['V14']"}` |
| **InvalidDataFormatError** | `400 Bad Request` | Non-numeric, boolean, null, NaN, or Inf | `{"status": "error", "error_type": "InvalidDataFormatError", "message": "Feature 'Amount' (index 29) has invalid non-numeric type 'str'..."}` |
| **InvalidValueError** | `400 Bad Request` | Domain constraint violated (`Amount < 0.0`) | `{"status": "error", "error_type": "InvalidValueError", "message": "Transaction Amount must be non-negative (>= 0.0)..."}` |
| **ModelNotLoadedError** | `503 Service Unavailable` | Server started without trained `.pkl` models | `{"status": "error", "error_type": "ModelNotLoadedError", "message": "Machine learning prediction service is currently unavailable..."}` |
| **InternalInferenceError** | `500 Server Error` | Unexpected internal exception | `{"status": "error", "error_type": "InternalInferenceError", "message": "An internal server error occurred while processing transaction prediction."}` |

---

## 7. Connecting Frontend to Backend

1. **Start the Flask Backend:**
   ```powershell
   .\.venv\Scripts\python.exe "02_Sumedha_Kulkarni_Backend\app.py"
   ```
2. **Start the Vite Frontend:**
   ```powershell
   cd "04_Manjunath_Halasagi_Frontend"
   npm run dev
   ```
3. **Verify Seamless Connection:**
   In `04_Manjunath_Halasagi_Frontend/src/services/api.js`, the client attempts to reach `http://localhost:5000/api/predict`. When Flask is active, the frontend automatically switches from mock simulation mode to **Live Flask API (:5000)** and renders real predictions from the Random Forest model.

---

## 8. Running Automated Backend Tests

The backend test suite verifies all routes, metadata filtering, error cases, and holdout Kaggle samples:

```powershell
.\.venv\Scripts\python.exe "02_Sumedha_Kulkarni_Backend\test_backend.py"
```

---

## 9. Known Limitations & Prototype Boundaries

1. **Academic Scope:** Built for college mini-project demonstration. Not approved for real-world banking or live transaction routing.
2. **PCA Anonymization:** Ingests strictly the 30 numerical dataset dimensions (`Time`, `V1`–`V28`, `Amount`). Raw human-readable UPI text, merchant names, or bank account strings cannot be translated into PCA components without the original proprietary transformation matrix.
3. **Model Selection Parameter:** Random Forest is the primary classifier. The parameter `"model": "rf"` is accepted for compatibility with the frontend selector, but the primary verdict is always governed by Random Forest with Logistic Regression and Isolation Forest returned as decoupled diagnostic references.
4. **Supabase Database Persistence (Phase 2):** Database audit logging in Supabase PostgreSQL is documented as the subsequent development milestone and is kept separate so prediction APIs operate with zero cloud dependencies.

