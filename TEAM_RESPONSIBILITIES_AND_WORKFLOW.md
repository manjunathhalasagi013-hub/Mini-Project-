# FraudShield AI – Team Responsibilities, Implementation Guide & Collaboration Workflow

**Project Title:** FraudShield AI – Smart Financial Scam & Transaction Detection System  
**Main Project Directory:** `D:\A. ZProjects\FraudShield AI`  
**Target Audience:** All 4 Project Team Members (Beginner-Friendly Complete Manual)  

---

## 📋 Table of Contents
1. [Project Overview & System Architecture](#1-project-overview--system-architecture)
2. [Current Project Status & Progress Tracking](#2-current-project-status--progress-tracking)
3. [Section A: Satvik Kulkarni – Machine Learning Implementation Guide](#section-a-satvik-kulkarni--machine-learning-implementation-guide)
4. [Section B: Sumedha Kulkarni – Backend Development Implementation Guide](#section-b-sumedha-kulkarni--backend-development-implementation-guide)
5. [Section C: Shweta Metagudda – Testing & Documentation Implementation Guide](#section-c-shweta-metagudda--testing--documentation-implementation-guide)
6. [Section D: Manjunath Halasagi – Frontend Development Implementation Guide](#section-d-manjunath-halasagi--frontend-development-implementation-guide)
7. [Section E: Complete Team Integration Guide](#section-e-complete-team-integration-guide)
8. [Section F: GitHub Collaboration Workflow (Windows PowerShell)](#section-f-github-collaboration-workflow-windows-powershell)
9. [Section G: Beginner Learning Roadmap for Each Member](#section-g-beginner-learning-roadmap-for-each-member)

---
 
## 1. Project Overview & System Architecture

### 1.1 What is FraudShield AI?
**FraudShield AI** is an intelligent transaction risk scoring and scam detection system. It inspects digital payment transactions in real time, evaluates 30 numerical attributes (elapsed time, PCA privacy components $V_1$ to $V_{28}$, and transaction amount), and determines whether a transaction is **Legitimate (Class 0)** or **Fraudulent (Class 1)**.

### 1.2 High-Level Architecture Diagram
```
┌────────────────────────────────────────────────────────┐
│               FRONTEND (Manjunath)                     │
│  - Dark-Themed Web Dashboard (HTML5 / CSS3 / JS)       │
│  - Single Transaction Input Form & CSV Batch Uploader  │
│  - Real-Time Risk Badges & Fraud Probability Gauges   │
└───────────────────────────┬────────────────────────────┘
                            │ HTTP POST (JSON / FormData)
                            ▼
┌────────────────────────────────────────────────────────┐
│                BACKEND API (Sumedha)                   │
│  - Python Flask REST API Service                       │
│  - Input Validation & Payload Parsing                  │
│  - Loads Scaler & Model using Joblib                   │
│  - Database Logging (Supabase PostgreSQL)              │
└───────────────────────────┬────────────────────────────┘
                            │ Feeds Normalized Vectors
                            ▼
┌────────────────────────────────────────────────────────┐
│           MACHINE LEARNING ENGINE (Satvik)             │
│  - StandardScaler (`standard_scaler.pkl`)              │
│  - Baseline Model: Logistic Regression (`.pkl`)        │
│  - Advanced Models: Random Forest & Isolation Forest   │
│  - Evaluated on Imbalanced Metrics (PR-AUC, Recall)    │
└───────────────────────────┬────────────────────────────┘
                            │ Test Cases & Quality Audits
                            ▼
┌────────────────────────────────────────────────────────┐
│         TESTING & DOCUMENTATION (Shweta)               │
│  - Functional, Positive & Negative API Test Suites     │
│  - Postman Test Collections & Defect Tracking Logs     │
│  - Academic Project Report & Presentation Deliverables │
└────────────────────────────────────────────────────────┘
```

---

## 2. Current Project Status & Progress Tracking

To maintain absolute clarity, here is what is **already completed** and what is **currently pending**:

| Component | Responsible | Completed Work ✅ | Pending Work ⏳ |
|---|---|---|---|
| **Folder Architecture** | All | 5 Dedicated Team Directories created | Maintain isolated folder boundaries |
| **Dataset Acquisition** | Satvik | Kaggle ULB dataset verified (284,807 rows) | Model training on balanced subsets |
| **Data Ingestion** | Satvik | `dataset_loading.py` (NumPy + CSV, no Pandas) | Integration into automated pipeline |
| **Data Splitting** | Satvik | `data_preprocessing.py` (Stratified 80/20) | Batch generator for streaming data |
| **Feature Scaling** | Satvik | `feature_scaling.py` + `standard_scaler.pkl` | Experiment with RobustScaler if needed |
| **Baseline Model** | Satvik | `logistic_regression.py` + `.pkl` (Balanced) | Random Forest & Isolation Forest models |
| **Model Evaluation** | Satvik / Shweta | Training convergence verified (41 iters) | Confusion Matrix, PR-AUC, ROC Curve |
| **Flask REST API** | Sumedha | Folder reserved: `02_Sumedha_Kulkarni_Backend` | Implement Flask app, endpoints & DB |
| **Database Integration** | Sumedha | Connection parameters planned | Supabase PostgreSQL schema & tables |
| **Web Dashboard** | Manjunath | Folder reserved: `04_Manjunath_Halasagi_Frontend` | HTML5/CSS3 Dark UI & Fetch integration |
| **Test Cases & Docs** | Shweta | Folder reserved: `03_Shweta_...` | Test case templates, Postman run logs |

---

## Section A: Satvik Kulkarni – Machine Learning Implementation Guide

### 1. What the Task Means
As ML Coordinator, your mission is to transform raw credit card transaction data into high-precision mathematical models that can detect financial fraud. You build, train, evaluate, and serialize the models so Sumedha's backend can load them for instant predictions.

### 2. Why the Task is Required
Financial fraud amounts to billions in losses, but fraudulent transactions are extremely rare (only 492 out of 284,807 transactions = **0.173%**). Standard classification rules fail because a naive model could predict "Legitimate" for every transaction and achieve 99.827% accuracy while stopping **0 frauds**. Your machine learning algorithms must detect subtle mathematical anomalies in the feature space without being fooled by the imbalance.

### 3. Software and Tools Required
- **Python 3.12** inside `.venv`
- **NumPy** (for array matrix operations)
- **Scikit-learn** (for `StandardScaler`, `LogisticRegression`, `RandomForestClassifier`, `IsolationForest`, metrics)
- **Joblib** (for model serialization)
- **Matplotlib** (for generating evaluation curves and confusion matrices)

### 4. Exact Folder and File Locations
```text
01_Satvik_Kulkarni_ML_Coordinator/
├── 01_Dataset_Notes/dataset_loading.py          [COMPLETED ✅]
├── 03_Data_Preprocessing/data_preprocessing.py  [COMPLETED ✅]
├── 04_Feature_Scaling/
│   ├── feature_scaling.py                      [COMPLETED ✅]
│   └── standard_scaler.pkl                     [COMPLETED ✅]
├── 04_Model_Training/
│   ├── logistic_regression.py                  [COMPLETED ✅]
│   ├── random_forest.py                        [PENDING ⏳]
│   └── isolation_forest.py                     [PENDING ⏳]
├── 05_Model_Evaluation/
│   └── evaluate_models.py                      [PENDING ⏳]
└── 06_Saved_Models/
    ├── logistic_regression.pkl                 [COMPLETED ✅]
    ├── random_forest.pkl                       [PENDING ⏳]
    └── isolation_forest.pkl                    [PENDING ⏳]
```

### 5. Step-by-Step Implementation Instructions

#### Step A.1: Understand the Data & Features (Completed)
- Dataset: `CreditCard.csv` (284,807 rows, 31 columns).
- Features 1–28 ($V_1$ to $V_{28}$): PCA components protecting cardholder privacy.
- Feature 29 (`Time`): Seconds elapsed since the first transaction in the dataset.
- Feature 30 (`Amount`): Transaction dollar amount.
- Target (`Class`): `0` = Legitimate, `1` = Fraudulent.

#### Step A.2: Stratified Train/Test Splitting (Completed)
- **Why Stratified?** If you randomly split without stratification, the test set could end up with almost zero fraud cases by pure chance.
- Splitting rule: 80% Training (227,845 rows, 394 frauds) and 20% Testing (56,962 rows, 98 frauds) with `random_state=42`.

#### Step A.3: Feature Standardization (Completed)
- `Time` ranges from 0 to 172,792; `Amount` ranges from \$0 to \$25,691.
- `StandardScaler` standardizes each feature to mean $\mu = 0$ and variance $\sigma^2 = 1$.
- **Strict Rule on Data Leakage:** Always run `scaler.fit(X_train)` ONLY. Never fit on `X_test`! Use `scaler.transform(X_test)` to apply the learned training parameters.

#### Step A.4: Baseline Model – Logistic Regression (Completed)
- Configured with `class_weight='balanced'`. This assigns $\approx 577\times$ more penalty to misclassifying a fraud sample than a legitimate sample.
- Optimized with `solver='lbfgs'`, converging in 41 iterations in under 6 seconds.

#### Step A.5: Advanced Model – Random Forest Classifier (Next Step)
- Random Forest builds an ensemble of decision trees (e.g., 100 trees) and votes on the result.
- Because decision trees split data using thresholds (`if Amount > 150`), they do not require scaled features; you can pass `X_train_unscaled`.
- **Memory Warning for 4 GB RAM:** Do not let trees grow to unlimited depth! Always set `max_depth=10` or `max_depth=12`, `n_estimators=100`, and `n_jobs=2` to prevent memory exhaustion.

```python
# Implementation pattern for 04_Model_Training/random_forest.py
from sklearn.ensemble import RandomForestClassifier
import joblib

rf_model = RandomForestClassifier(
    n_estimators=100,
    max_depth=10,             # Protects 4 GB RAM from explosive tree sizes
    class_weight='balanced',  # Counters the 0.173% imbalance
    random_state=42,
    n_jobs=2                  # Uses 2 CPU cores smoothly
)
rf_model.fit(X_train_unscaled, y_train)
joblib.dump(rf_model, "01_Satvik_Kulkarni_ML_Coordinator/06_Saved_Models/random_forest.pkl")
```

#### Step A.6: Unsupervised Experiment – Isolation Forest
- Isolation Forest isolates anomalies by randomly partitioning feature values. Fraudulent transactions are few and atypical, so they require fewer splits to isolate.
- Trained only on legitimate transactions or on the full set with `contamination=0.00173`.
- Predictions: `-1` denotes an anomaly (fraud); `+1` denotes normal (legitimate). Map these to `1` and `0` respectively.

#### Step A.7: Model Evaluation (Precision, Recall, F1, PR-AUC)
Do **not** rely on standard accuracy! A dummy model predicting all zeros gets 99.83% accuracy but is useless.
Evaluate models using:
1. **Recall (Sensitivity):** $\frac{TP}{TP + FN}$ — Out of all real frauds, what percentage did we catch? (Crucial for banking).
2. **Precision:** $\frac{TP}{TP + FP}$ — Out of all transactions flagged as fraud, how many were truly fraud? (Prevents customer harassment).
3. **F1-Score:** Harmonic mean of Precision and Recall.
4. **Precision-Recall AUC (PR-AUC):** The gold standard metric for extreme class imbalance.

### 6. Terminal Commands to Run ML Scripts
Run from the project root `D:\A. ZProjects\FraudShield AI` in Windows PowerShell:

```powershell
# Run dataset loading check
.\.venv\Scripts\python.exe "01_Satvik_Kulkarni_ML_Coordinator\01_Dataset_Notes\dataset_loading.py"

# Run data preprocessing and stratified split
.\.venv\Scripts\python.exe "01_Satvik_Kulkarni_ML_Coordinator\03_Data_Preprocessing\data_preprocessing.py"

# Run feature scaling and scaler generation
.\.venv\Scripts\python.exe "01_Satvik_Kulkarni_ML_Coordinator\04_Feature_Scaling\feature_scaling.py"

# Train baseline Logistic Regression
.\.venv\Scripts\python.exe "01_Satvik_Kulkarni_ML_Coordinator\04_Model_Training\logistic_regression.py"
```

### 7. How to Test Whether the Task Works
Write a quick verification script that reloads the model and feeds a synthetic test transaction:
```python
import joblib
import numpy as np

scaler = joblib.load("01_Satvik_Kulkarni_ML_Coordinator/04_Feature_Scaling/standard_scaler.pkl")
model = joblib.load("01_Satvik_Kulkarni_ML_Coordinator/06_Saved_Models/logistic_regression.pkl")

# Create a sample transaction of 30 features
dummy_tx = np.zeros((1, 30), dtype=np.float32)
dummy_tx_scaled = scaler.transform(dummy_tx)

prediction = model.predict(dummy_tx_scaled)[0]
probability = model.predict_proba(dummy_tx_scaled)[0][1]

print(f"Prediction: {prediction} (0=Legit, 1=Fraud) | Fraud Probability: {probability:.4f}")
```

### 8. Expected Output
- Model files created on disk:
  - `standard_scaler.pkl` ($\approx 1.3\text{ KB}$)
  - `logistic_regression.pkl` ($\approx 0.97\text{ KB}$)
- Clean training convergence without out-of-memory errors.
- Clear probability score between `0.0000` and `1.0000`.

### 9. Common Beginner Mistakes & Solutions
- ❌ **Mistake:** Fitting the scaler on the whole dataset before splitting.  
  ✅ **Solution:** Always split first, fit scaler on `X_train` only, and transform `X_test`.
- ❌ **Mistake:** Using standard Accuracy to evaluate the model.  
  ✅ **Solution:** Use Confusion Matrix, Recall, and PR-AUC.
- ❌ **Mistake:** Importing Pandas when Windows Smart App Control blocks it.  
  ✅ **Solution:** Use Python's built-in `csv` module and NumPy arrays (`float32`).
- ❌ **Mistake:** Training Random Forest with default infinite depth on 4 GB RAM.  
  ✅ **Solution:** Always cap `max_depth=10` and `n_estimators=100`.

### 10. What Files Must be Shared with Teammates
- `01_Satvik_Kulkarni_ML_Coordinator/04_Feature_Scaling/standard_scaler.pkl` (Give path to Sumedha).
- `01_Satvik_Kulkarni_ML_Coordinator/06_Saved_Models/logistic_regression.pkl` (Give path to Sumedha).
- Feature column order list: `['Time', 'V1', 'V2', ..., 'V28', 'Amount']` (Give schema to Sumedha).

### 11. Completion Checklist for Satvik
- [x] Dataset loaded and verified without Pandas.
- [x] 80/20 Stratified train/test split completed.
- [x] `StandardScaler` fitted on training data and saved.
- [x] Baseline Logistic Regression model trained and saved.
- [ ] Random Forest model trained and saved.
- [ ] Isolation Forest anomaly detector trained and saved.
- [ ] Comprehensive comparative evaluation report generated (PR-AUC, Confusion Matrix).

---

## Section B: Sumedha Kulkarni – Backend Development Implementation Guide

### 1. What the Task Means
As Backend Developer, you will build the "brain stem" of FraudShield AI using **Python Flask**. You create a web server that listens for incoming HTTP requests from Manjunath's frontend, validates the transaction fields, feeds them into Satvik's trained ML models, saves records into a Supabase PostgreSQL database, and responds with real-time fraud verdicts.

### 2. Why the Task is Required
A machine learning model saved as a `.pkl` file cannot talk directly to a web browser. The backend provides secure, standardized REST API endpoints (`/api/predict/single` and `/api/predict/batch`) that accept JSON payloads, protect internal business logic, enforce data validation, and persist audit logs for financial compliance.

### 3. Software and Tools Required
- **Python 3.12** inside `.venv`
- **Flask** & **Flask-CORS** (web server and cross-origin resource sharing)
- **Joblib** & **NumPy** (to load and execute Satvik's scaler and models)
- **Supabase-py** or **psycopg2-binary** (for PostgreSQL database access)
- **Postman** or **cURL / PowerShell** (for testing your API routes)

### 4. Exact Folder and File Organization
Work exclusively inside your assigned directory:
```text
02_Sumedha_Kulkarni_Backend/
│
├── app.py                          # Flask application entry point
├── config.py                       # Configuration loader (.env reader)
│
├── routes/
│   ├── __init__.py
│   ├── health_routes.py            # GET /api/health
│   └── prediction_routes.py        # POST /api/predict/single & /batch
│
├── services/
│   ├── __init__.py
│   ├── ml_service.py               # Loads standard_scaler.pkl & logistic_regression.pkl
│   └── db_service.py               # Inserts transactions into Supabase PostgreSQL
│
└── tests/
    └── test_backend_manual.py      # Quick API validation script
```

### 5. Step-by-Step Implementation Instructions

#### Step B.1: Install Backend Packages in `.venv`
Activate `.venv` and verify that Flask and Flask-CORS are installed:
```powershell
.\.venv\Scripts\python.exe -m pip install flask flask-cors
```

#### Step B.2: Create the ML Service (`services/ml_service.py`)
This service loads Satvik's scaler and model once when the server starts (avoid reloading on every request):

```python
# 02_Sumedha_Kulkarni_Backend/services/ml_service.py
from pathlib import Path
import joblib
import numpy as np

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent

SCALER_PATH = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "04_Feature_Scaling" / "standard_scaler.pkl"
MODEL_PATH = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "06_Saved_Models" / "logistic_regression.pkl"

class FraudPredictionService:
    def __init__(self):
        print(f"Loading Scaler from: {SCALER_PATH}")
        self.scaler = joblib.load(SCALER_PATH)
        print(f"Loading Model from: {MODEL_PATH}")
        self.model = joblib.load(MODEL_PATH)
        
        # Exact 30 feature names expected by the model in exact order
        self.feature_keys = ["Time"] + [f"V{i}" for i in range(1, 29)] + ["Amount"]

    def predict_single(self, transaction_data: dict) -> dict:
        # 1. Validate that all 30 keys exist and are numeric
        values = []
        for key in self.feature_keys:
            if key not in transaction_data:
                raise ValueError(f"Missing required transaction feature: '{key}'")
            try:
                values.append(float(transaction_data[key]))
            except (ValueError, TypeError):
                raise ValueError(f"Feature '{key}' must be a valid number, got: {transaction_data[key]}")

        # 2. Convert to float32 NumPy 2D array: shape (1, 30)
        raw_vector = np.array([values], dtype=np.float32)

        # 3. Standardize features using Satvik's scaler
        scaled_vector = self.scaler.transform(raw_vector)

        # 4. Predict class and probability
        prediction = int(self.model.predict(scaled_vector)[0])
        probabilities = self.model.predict_proba(scaled_vector)[0]
        fraud_probability = float(probabilities[1])

        # 5. Determine Human-Readable Risk Level
        if fraud_probability >= 0.70:
            risk_level = "HIGH RISK"
        elif fraud_probability >= 0.35:
            risk_level = "MEDIUM RISK"
        else:
            risk_level = "LOW RISK"

        return {
            "prediction": prediction,
            "is_fraud": bool(prediction == 1),
            "fraud_probability": round(fraud_probability, 4),
            "fraud_percentage": round(fraud_probability * 100, 2),
            "risk_level": risk_level
        }

# Singleton instance
ml_service = FraudPredictionService()
```

#### Step B.3: Create Main Application (`app.py`)
```python
# 02_Sumedha_Kulkarni_Backend/app.py
from flask import Flask, request, jsonify
from flask_cors import CORS
from services.ml_service import ml_service

app = Flask(__name__)
# Enable CORS so Manju's frontend (running on any port) can call your endpoints
CORS(app)

@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "online",
        "service": "FraudShield AI Backend API",
        "version": "1.0.0"
    }), 200

@app.route("/api/predict/single", methods=["POST"])
def predict_single():
    # 1. Verify JSON payload exists
    if not request.is_json:
        return jsonify({"error": "Invalid request. Content-Type must be application/json"}), 400

    payload = request.get_json()

    # 2. Invoke ML prediction service with error handling
    try:
        result = ml_service.predict_single(payload)
        return jsonify({
            "status": "success",
            "data": result
        }), 200
    except ValueError as err:
        return jsonify({"status": "error", "message": str(err)}), 400
    except Exception as err:
        return jsonify({"status": "error", "message": f"Server error: {str(err)}"}), 500

@app.route("/api/predict/batch", methods=["POST"])
def predict_batch():
    if not request.is_json:
        return jsonify({"error": "Invalid request. Content-Type must be application/json"}), 400

    payload = request.get_json()
    if not isinstance(payload, list):
        return jsonify({"error": "Batch payload must be a JSON array of transaction objects"}), 400

    results = []
    for idx, tx in enumerate(payload):
        try:
            res = ml_service.predict_single(tx)
            res["transaction_index"] = idx
            results.append(res)
        except Exception as e:
            results.append({
                "transaction_index": idx,
                "error": str(e),
                "is_fraud": False,
                "risk_level": "UNKNOWN"
            })

    total_scanned = len(results)
    total_frauds = sum(1 for r in results if r.get("is_fraud") is True)

    return jsonify({
        "status": "success",
        "summary": {
            "total_transactions": total_scanned,
            "fraud_detected": total_frauds,
            "legitimate_transactions": total_scanned - total_frauds
        },
        "results": results
    }), 200

if __name__ == "__main__":
    print("Starting FraudShield AI Backend on http://127.0.0.1:5000 ...")
    app.run(host="127.0.0.1", port=5000, debug=True)
```

#### Step B.4: Connect Supabase PostgreSQL (Database Logging)
1. Sign in to your team's free Supabase project at [supabase.com](https://supabase.com).
2. Create a table named `transactions_log` in the SQL Editor:
```sql
CREATE TABLE transactions_log (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    time_elapsed FLOAT,
    amount FLOAT,
    prediction INT,
    fraud_probability FLOAT,
    risk_level VARCHAR(20)
);
```
3. Store connection credentials safely inside `.env` (Never commit `.env`!).

### 6. Example API Request & Response Formats

#### Endpoint: `POST http://127.0.0.1:5000/api/predict/single`
**Headers:** `Content-Type: application/json`

**Sample Request Body:**
```json
{
  "Time": 0.0,
  "V1": -1.3598,
  "V2": -0.0728,
  "V3": 2.5363,
  "V4": 1.3782,
  "V5": -0.3383,
  "V6": 0.4624,
  "V7": 0.2396,
  "V8": 0.0987,
  "V9": 0.3638,
  "V10": 0.0908,
  "V11": -0.5516,
  "V12": -0.6178,
  "V13": -0.9914,
  "V14": -0.3112,
  "V15": 1.4682,
  "V16": -0.4704,
  "V17": 0.2080,
  "V18": 0.0258,
  "V19": 0.4040,
  "V20": 0.2514,
  "V21": -0.0183,
  "V22": 0.2778,
  "V23": -0.1105,
  "V24": 0.0669,
  "V25": 0.1285,
  "V26": -0.1891,
  "V27": 0.1336,
  "V28": -0.0211,
  "Amount": 149.62
}
```

**Expected Response (`200 OK`):**
```json
{
  "status": "success",
  "data": {
    "prediction": 0,
    "is_fraud": false,
    "fraud_probability": 0.0821,
    "fraud_percentage": 8.21,
    "risk_level": "LOW RISK"
  }
}
```

### 7. How to Run the Backend
From the project root `D:\A. ZProjects\FraudShield AI`:
```powershell
.\.venv\Scripts\python.exe "02_Sumedha_Kulkarni_Backend\app.py"
```

### 8. How to Test the API using PowerShell
Open a second PowerShell terminal while `app.py` is running:
```powershell
# 1. Test Health Endpoint
Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/health" -Method GET

# 2. Test Single Prediction
$body = @{
    Time = 100.0; V1 = 1.2; V2 = -0.5; V3 = 0.8; V4 = -0.2; V5 = 0.1; V6 = 0.3;
    V7 = -0.1; V8 = 0.05; V9 = 0.4; V10 = -0.3; V11 = 0.2; V12 = -0.4; V13 = 0.1;
    V14 = -0.2; V15 = 0.5; V16 = -0.1; V17 = 0.2; V18 = -0.1; V19 = 0.0; V20 = 0.1;
    V21 = -0.05; V22 = 0.1; V23 = -0.02; V24 = 0.01; V25 = 0.1; V26 = -0.05;
    V27 = 0.02; V28 = -0.01; Amount = 25.50
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/predict/single" -Method POST -Body $body -ContentType "application/json"
```

### 9. Common Beginner Mistakes & Solutions
- ❌ **Mistake:** Hardcoding `C:\...` file paths to load `.pkl` files. (Breaks on teammate laptops!).  
  ✅ **Solution:** Use `Path(__file__).resolve().parent.parent` to locate files relative to the project root.
- ❌ **Mistake:** Forgetting to enable CORS (`from flask_cors import CORS`).  
  ✅ **Solution:** Always wrap `app` with `CORS(app)`, otherwise Manju's frontend will be blocked by the browser.
- ❌ **Mistake:** Feeding raw unscaled numbers into Logistic Regression.  
  ✅ **Solution:** Always pass features through `scaler.transform()` before calling `model.predict()`.
- ❌ **Mistake:** Crashing when a user enters text in the "Amount" field.  
  ✅ **Solution:** Wrap conversions with `try: float(...) except ValueError` and return clean `400 Bad Request` messages.

### 10. What Files Must be Shared with Teammates
- API Endpoint URL list: `http://127.0.0.1:5000/api/predict/single` (Share with Manju).
- JSON request and response contract (Share with Manju and Shweta).

### 11. Completion Checklist for Sumedha
- [ ] Flask dependencies installed in `.venv`.
- [ ] ML Service implemented to load `standard_scaler.pkl` and `logistic_regression.pkl`.
- [ ] Health check endpoint (`GET /api/health`) verified.
- [ ] Single prediction endpoint (`POST /api/predict/single`) verified.
- [ ] Batch prediction endpoint (`POST /api/predict/batch`) verified.
- [ ] Supabase PostgreSQL database table connected and logging verified.
- [ ] API endpoints verified with Shweta using test payloads.

---

## Section C: Shweta Metagudda – Testing & Documentation Implementation Guide

### 1. What the Task Means
As Testing and Documentation Lead, you are the quality guardian and academic biographer of FraudShield AI. You test every feature built by Satvik, Sumedha, and Manju to find bugs before demo day, verify that our fraud detection system is accurate and reliable, and document the entire engineering journey for the college project submission.

### 2. Why the Task is Required
A system that handles financial fraud cannot afford hidden bugs or false assumptions. If the backend crashes on negative amounts or the ML model mislabels high-risk transactions due to inverted thresholds, customers suffer. Furthermore, your comprehensive test evidence and final documentation represent a major portion of the college examination grade.

### 3. Software and Tools Required
- **Postman** (or VS Code Thunder Client / PowerShell) for API testing.
- **Python 3.12** inside `.venv` (to run automated test scripts using `unittest` or `pytest`).
- **Microsoft Word / Google Docs / Markdown** for report preparation.
- **Snipping Tool** for capturing test evidence screenshots.

### 4. Exact Folder and File Organization
Work exclusively inside your assigned directory:
```text
03_Shweta_Metagudda_Testing_Documentation/
│
├── 01_Test_Plans_And_Cases/
│   ├── functional_test_cases.md        # Comprehensive Test Case Spreadsheet/Table
│   ├── positive_negative_scenarios.md  # Edge cases, boundary tests, error scenarios
│   └── postman_collection.json         # Exported Postman test suite
│
├── 02_Test_Execution_Reports/
│   ├── api_test_execution_log.md       # Evidence logs (Date, test ID, pass/fail, latency)
│   └── bug_reports.md                  # Defect tracking with reproduction steps
│
├── 03_Academic_Project_Reports/
│   ├── project_overview.md             # High-level synopsis and abstract
│   ├── literature_survey.md            # Prior research on financial scam detection
│   └── final_project_report.docx       # Complete college mini-project documentation
│
└── 04_Screenshots_Evidence/
    ├── api_health_check_pass.png
    ├── fraud_detected_alert.png
    └── confusion_matrix_plot.png
```

### 5. Step-by-Step Implementation Instructions

#### Step C.1: Understand the System Workflow
1. Read Satvik's code: Understand that Class `0` is Legitimate and Class `1` is Fraud.
2. Read Sumedha's code: Understand that the Flask server accepts 30 JSON features at `http://127.0.0.1:5000/api/predict/single`.
3. Read Manju's code: Understand how the web form captures user inputs and renders risk badges.

#### Step C.2: Design Test Cases (Positive, Negative, Boundary)
Divide your testing into distinct categories:
- **Positive Tests:** Valid legitimate transactions, valid fraudulent transactions.
- **Negative Tests:** Missing required fields, non-numeric values (e.g., `"Amount": "five hundred"`), empty JSON payloads.
- **Boundary Tests:** Amount = \$0.00, extremely large Amount (\$50,000+), negative elapsed time.

#### Step C.3: Practical Test Case Template
Use this standard format inside `functional_test_cases.md`:

| Test ID | Test Scenario | Input Data | Expected Result | Actual Result | Status |
|:---:|---|---|---|---|:---:|
| **TC-01** | Verify Health Check | `GET /api/health` | HTTP 200, `{"status": "online"}` | HTTP 200, online | **PASS** |
| **TC-02** | Legitimate Transaction | Normal transaction payload | HTTP 200, `is_fraud: false`, Risk: LOW | HTTP 200, `is_fraud: false` | **PASS** |
| **TC-03** | Fraudulent Transaction | Known fraud vector (Row 542) | HTTP 200, `is_fraud: true`, Risk: HIGH | HTTP 200, `is_fraud: true` | **PASS** |
| **TC-04** | Missing Feature Key | Payload missing `"V14"` | HTTP 400, `"Missing required feature: 'V14'"` | HTTP 400, proper error | **PASS** |
| **TC-05** | Non-Numeric Amount | `"Amount": "OneHundred"` | HTTP 400, `"Amount must be a valid number"` | HTTP 400, proper error | **PASS** |
| **TC-06** | Empty JSON Body | `{}` | HTTP 400, `"Missing required transaction feature"`| HTTP 400, proper error | **PASS** |
| **TC-07** | Batch CSV Upload | 100 rows CSV file | HTTP 200, summary with counts | HTTP 200, scanned: 100 | **PASS** |

#### Step C.4: Bug Reporting Format
When you discover an issue, log it in `bug_reports.md` using this standard format:
```markdown
### Bug Report: BUG-001
- **Severity:** High / Medium / Low
- **Found In:** Backend API / Frontend UI / ML Model
- **Description:** Flask API crashes with Error 500 when Amount is passed as negative number.
- **Steps to Reproduce:**
  1. Start Flask app.
  2. Send POST request to `/api/predict/single` with `"Amount": -50.0`.
  3. Observe terminal error.
- **Expected Behavior:** API should return HTTP 400 with message "Amount cannot be negative".
- **Actual Behavior:** Server returns HTTP 500 Internal Server Error.
- **Assigned To:** Sumedha Kulkarni
- **Status:** Open / Fixed / Verified
```

#### Step C.5: Automated API Test Script
Create an automated test script inside `03_Shweta_.../02_Test_Execution_Reports/run_api_tests.py`:

```python
import json
import urllib.request

BASE_URL = "http://127.0.0.1:5000/api"

def test_endpoint(name, url, method="GET", payload=None, expected_code=200):
    headers = {"Content-Type": "application/json"} if payload else {}
    data = json.dumps(payload).encode("utf-8") if payload else None
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as resp:
            code = resp.getcode()
            body = json.loads(resp.read().decode())
            status = "PASS" if code == expected_code else "FAIL"
            print(f"[{status}] {name} - Code: {code}")
            return status == "PASS"
    except urllib.error.HTTPError as e:
        status = "PASS" if e.code == expected_code else "FAIL"
        print(f"[{status}] {name} - Handled HTTP {e.code}")
        return status == "PASS"

if __name__ == "__main__":
    print("Running Automated Test Suite for FraudShield AI...")
    test_endpoint("TC-01: Health Check", f"{BASE_URL}/health", "GET", expected_code=200)
    
    # Test with dummy transaction
    sample_tx = {"Time": 0.0}
    for i in range(1, 29): sample_tx[f"V{i}"] = 0.0
    sample_tx["Amount"] = 100.0
    
    test_endpoint("TC-02: Single Prediction", f"{BASE_URL}/predict/single", "POST", sample_tx, expected_code=200)
    test_endpoint("TC-04: Negative Test Missing V14", f"{BASE_URL}/predict/single", "POST", {"Amount": 50.0}, expected_code=400)
```

### 6. Expected Output
- Complete test matrix document with 20+ verified test cases.
- Screenshots of successful API runs in Postman and UI test cases.
- High-quality academic project report covering Introduction, Literature Survey, System Design, Results, and Future Enhancements.

### 7. Common Beginner Mistakes & Solutions
- ❌ **Mistake:** Only testing valid inputs ("Happy Path") and skipping error cases.  
  ✅ **Solution:** Specifically test bad inputs (letters instead of numbers, null values, empty strings).
- ❌ **Mistake:** Reporting bugs verbally without recording steps to reproduce.  
  ✅ **Solution:** Always document exact JSON inputs, expected vs actual behavior, and error logs.
- ❌ **Mistake:** Writing the documentation on the last day before submission.  
  ✅ **Solution:** Document each step incrementally as Satvik, Sumedha, and Manju complete their modules.

### 8. What Files Must be Shared with Teammates
- Bug reports and reproduction payloads (Share with Sumedha/Manju).
- Verified test dataset snippets containing confirmed legitimate and fraud transactions (Share with Manju).
- Draft project report for team review.

### 9. Completion Checklist for Shweta
- [ ] Test plan and functional test matrix created.
- [ ] Positive and negative test scenarios written for single and batch predictions.
- [ ] Postman collection configured and executed.
- [ ] Defect/bug log established and shared with developers.
- [ ] Academic report draft prepared with system architecture diagrams.
- [ ] Final verification sign-off completed before project demo.

---

## Section D: Manjunath Halasagi – Frontend Development Implementation Guide

### 1. What the Task Means
As Frontend Developer, you build the visible face of FraudShield AI. You create an intuitive, modern, dark-themed responsive dashboard where bank officers or fraud analysts can input transaction details, upload batch CSV files, and instantly view risk verdicts, fraud probability gauges, and transaction histories.

### 2. Why the Task is Required
Machine learning and backend APIs are invisible to users. An intuitive user interface translates abstract probabilities (e.g., `0.8741`) into immediate, actionable visual cues: a pulsing **RED ALERT** with a **"High Risk Fraud"** warning or a calming **GREEN** badge for **"Legitimate Transaction"**.

### 3. Software and Tools Required
- **Modern Web Browser** (Chrome, Edge, Firefox) with Developer Tools (F12).
- **HTML5, CSS3, Vanilla JavaScript** (No complex framework required; fast, reliable, and beginner-friendly).
- **VS Code / Antigravity IDE** with Live Server extension (optional for quick preview).

### 4. Exact Folder and File Organization
Work exclusively inside your assigned directory:
```text
04_Manjunath_Halasagi_Frontend/
│
├── index.html                      # Main single-page application dashboard
│
├── css/
│   ├── style.css                   # Dark-theme layout, colors, typography
│   └── responsive.css              # Mobile & tablet media queries
│
├── js/
│   ├── app.js                      # Core UI controller & DOM event listeners
│   ├── api.js                      # fetch() calls to Sumedha's Flask API
│   └── mock_data.js                # Dummy responses for testing UI before backend is ready
│
└── assets/
    └── icons/                      # Shield icons, alert SVGs, logos
```

### 5. Step-by-Step Implementation Instructions

#### Step D.1: Visual Design Standards (Modern Dark Theme)
To look professional and polished for college evaluation, use this high-contrast dark color palette:
- **Background Deep:** `#0f172a` (Slate 900)
- **Card Background:** `#1e293b` (Slate 800)
- **Border / Accent:** `#334155` (Slate 700)
- **Primary Text:** `#f8fafc` (Slate 50)
- **Muted Text:** `#94a3b8` (Slate 400)
- **Success (Legitimate):** `#10b981` (Emerald Green)
- **Danger (Fraud Alert):** `#ef4444` (Vibrant Red)
- **Warning (Medium Risk):** `#f59e0b` (Amber)
- **Primary Action Button:** `#3b82f6` (Indigo/Blue)

#### Step D.2: Build the HTML Structure (`index.html`)
The dashboard should feature:
1. **Header Bar:** Brand Logo, "FraudShield AI", system status indicator (`Online / Connected`).
2. **Summary Stat Cards:** Total Transactions Analyzed, Fraud Detected, Legitimate Count, Flagged Rate.
3. **Interactive Tabs:**
   - Tab 1: **Single Transaction Inspector** (Input form for Amount, Time, and key PCA features with quick "Load Sample Legitimate" and "Load Sample Fraud" buttons).
   - Tab 2: **Batch CSV Scanner** (Drag-and-drop CSV upload for bulk checking).
4. **Verdict Card:** Live visual display showing Risk Badge, Fraud Probability Gauge, and Explanation.
5. **Recent Transactions Table:** History of scanned items in the current session.

#### Step D.3: Sample Code – API Integration (`js/api.js`)
Here is how your JavaScript communicates with Sumedha's Flask backend:

```javascript
// 04_Manjunath_Halasagi_Frontend/js/api.js

const API_BASE_URL = "http://127.0.0.1:5000/api";

/**
 * Checks if the backend API is live
 */
async function checkBackendHealth() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        if (!response.ok) throw new Error("Backend offline");
        const data = await response.json();
        return { online: true, data };
    } catch (err) {
        return { online: false, error: err.message };
    }
}

/**
 * Sends a single transaction object to Flask for fraud scoring
 */
async function scanSingleTransaction(transactionPayload) {
    try {
        const response = await fetch(`${API_BASE_URL}/predict/single`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(transactionPayload)
        });

        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.message || "Failed to analyze transaction");
        }
        return result.data; // Returns { is_fraud, fraud_probability, risk_level, ... }
    } catch (error) {
        console.error("API Error:", error);
        throw error;
    }
}
```

#### Step D.4: Testing the UI with Mock Data (Before Backend is Live)
Never wait for Sumedha to finish before starting your UI! Use `js/mock_data.js` to simulate backend responses:

```javascript
// 04_Manjunath_Halasagi_Frontend/js/mock_data.js
const MOCK_LEGIT_RESPONSE = {
    prediction: 0,
    is_fraud: false,
    fraud_probability: 0.0421,
    fraud_percentage: 4.21,
    risk_level: "LOW RISK"
};

const MOCK_FRAUD_RESPONSE = {
    prediction: 1,
    is_fraud: true,
    fraud_probability: 0.9412,
    fraud_percentage: 94.12,
    risk_level: "HIGH RISK"
};

// Use these mock objects to verify that your red/green badges and progress bars render correctly!
```

#### Step D.5: Updating the UI Verdict Card (`js/app.js`)
```javascript
function displayVerdict(result) {
    const verdictContainer = document.getElementById("verdict-card");
    const badge = document.getElementById("risk-badge");
    const probText = document.getElementById("fraud-probability");
    const progressBar = document.getElementById("probability-bar");

    verdictContainer.classList.remove("hidden");
    probText.innerText = `${result.fraud_percentage}%`;
    progressBar.style.width = `${result.fraud_percentage}%`;

    if (result.is_fraud) {
        badge.innerText = "FRAUD DETECTED";
        badge.className = "badge badge-danger"; // Red styling
        progressBar.className = "progress-bar bg-danger";
    } else {
        badge.innerText = "TRANSACTION LEGITIMATE";
        badge.className = "badge badge-success"; // Green styling
        progressBar.className = "progress-bar bg-success";
    }
}
```

### 6. How to Run the Frontend
Simply double-click `04_Manjunath_Halasagi_Frontend/index.html` to open it in any web browser, or use PowerShell:
```powershell
Start-Process "d:\A. ZProjects\FraudShield AI\04_Manjunath_Halasagi_Frontend\index.html"
```

### 7. Common Beginner Mistakes & Solutions
- ❌ **Mistake:** Trying to call the backend using `file:///` and getting CORS blocked.  
  ✅ **Solution:** Ensure Sumedha enables `CORS(app)`. Both frontend and backend will communicate smoothly.
- ❌ **Mistake:** Forcing the user to manually type all 28 PCA values for testing.  
  ✅ **Solution:** Add a **"Quick Autofill Sample Data"** button that pre-populates typical values with one click.
- ❌ **Mistake:** Leaving the screen frozen with no feedback while the API processes.  
  ✅ **Solution:** Show a loading spinner and disable the submit button during `fetch()`.

### 8. What Files Must be Shared with Teammates
- `index.html` link for testing (Share with Shweta).
- Any questions on payload format (Coordinate with Sumedha).

### 9. Completion Checklist for Manju
- [ ] Modern dark-themed dashboard HTML layout created.
- [ ] CSS styling with responsive media queries implemented.
- [ ] Stat summary cards and risk alert badges styled.
- [ ] Single transaction form and Autofill Sample button added.
- [ ] Batch CSV upload UI and table viewer designed.
- [ ] `fetch()` API calls connected to Sumedha's endpoints.
- [ ] Loading indicators and user-friendly error banners tested.

---

## Section E: Complete Team Integration Guide

### 1. How All 4 Modules Connect
```
[1. Satvik (ML)]
     │ Generates: standard_scaler.pkl & logistic_regression.pkl
     ▼
[2. Sumedha (Backend)]
     │ Loads artifacts & serves endpoints: /api/predict/single, /api/predict/batch
     ▼
[3. Manju (Frontend)]
     │ Connects HTML form via fetch() to http://127.0.0.1:5000
     ▼
[4. Shweta (QA & Docs)]
     │ Runs test suites, documents results & prepares final submission report
```

### 2. Integration Contract Between Members
To prevent friction and ensure smooth collaboration:
1. **Satvik $\rightarrow$ Sumedha:**
   - Must provide the exact paths to `standard_scaler.pkl` and `logistic_regression.pkl`.
   - Must guarantee that features are ordered exactly as: `['Time', 'V1', ..., 'V28', 'Amount']`.
2. **Sumedha $\rightarrow$ Manju:**
   - Must guarantee JSON response keys: `is_fraud` (boolean), `fraud_probability` (float), and `risk_level` (string).
   - Must keep CORS enabled on `http://127.0.0.1:5000`.
3. **Manju $\rightarrow$ Shweta:**
   - Must deliver a working UI with an Autofill Sample button for easy test execution.
4. **Shweta $\rightarrow$ All:**
   - Must log bugs in `03_Shweta_.../02_Test_Execution_Reports/bug_reports.md` with clear steps to reproduce.

### 3. Step-by-Step Full System Demonstration Test
On demo day, test the live system in this exact sequence:
1. **Terminal 1:** Start the Flask Backend:
   ```powershell
   .\.venv\Scripts\python.exe "02_Sumedha_Kulkarni_Backend\app.py"
   ```
2. **Browser:** Open `04_Manjunath_Halasagi_Frontend/index.html`.
3. Check the System Status badge on top: It should display **"Backend: Online (HTTP 200)"**.
4. Click **"Autofill Legitimate Sample"** $\rightarrow$ Click **"Analyze Transaction"**.  
   *Result:* Instantly displays **GREEN (Legitimate)** with $< 10\%$ risk.
5. Click **"Autofill Known Fraud Sample"** $\rightarrow$ Click **"Analyze Transaction"**.  
   *Result:* Instantly displays **RED (Fraud Detected)** with $> 85\%$ risk.
6. Open Supabase Dashboard: Verify that the new transaction row is logged in `transactions_log`.

---

## Section F: GitHub Collaboration Workflow (Windows PowerShell)

All team members must follow this strict workflow to prevent overwriting each other's work.

### 1. Initial Setup: Accepting Invitation & Cloning
1. Check your email for the GitHub private repository invitation and click **Accept Invitation**.
2. Open Windows PowerShell on your laptop and verify Git is installed:
   ```powershell
   git --version
   ```
   *(If not installed, download Git from [git-scm.com](https://git-scm.com)).*
3. Clone the repository into your preferred folder:
   ```powershell
   cd "D:\A. ZProjects"
   git clone https://github.com/<your-username>/FraudShield-AI.git
   cd "FraudShield-AI"
   ```

### 2. The Golden Rule of Team Development: Use Feature Branches!
**Never commit directly to the `main` branch!** Every member must work on their own branch:

| Member | Branch Name | Assigned Working Folder |
|---|---|---|
| **Satvik** | `feature/ml-models` | `01_Satvik_Kulkarni_ML_Coordinator/` |
| **Sumedha** | `feature/backend-api` | `02_Sumedha_Kulkarni_Backend/` |
| **Shweta** | `feature/qa-documentation` | `03_Shweta_Metagudda_Testing_Documentation/` |
| **Manjunath** | `feature/frontend-dashboard` | `04_Manjunath_Halasagi_Frontend/` |

### 3. Daily Development Command Sequence (PowerShell)

#### Step 1: Switch to your branch and fetch latest updates
```powershell
# Fetch updates from team
git checkout main
git pull origin main

# Switch to your feature branch (Example for Sumedha)
git checkout -b feature/backend-api
```

#### Step 2: Work only inside your assigned folder
- Edit files inside your designated folder.
- Never edit files inside another teammate's folder without asking them first!

#### Step 3: Check your changes
```powershell
git status
```
*Verify that only files in your folder are listed! (The dataset `CreditCard.csv` and `.venv/` must NEVER appear).*

#### Step 4: Stage, Commit and Push
```powershell
# Stage your modified files
git add 02_Sumedha_Kulkarni_Backend/

# Create a clear descriptive commit message
git commit -m "feat(backend): implement /api/predict/single endpoint with ML service integration"

# Push your branch to GitHub
git push -u origin feature/backend-api
```

#### Step 5: Open a Pull Request (PR) on GitHub
1. Go to the GitHub repository page in your browser.
2. Click **"Compare & pull request"**.
3. Add a short description of what you completed.
4. Request a review from Satvik or another teammate, then click **"Create pull request"**.
5. Once approved, merge it into `main`.

### 4. How to Safely Resolve Merge Conflicts
If GitHub shows a merge conflict:
1. Don't panic! Merge conflicts happen when two people edit the same file.
2. In PowerShell, pull latest main into your branch:
   ```powershell
   git checkout feature/your-branch
   git merge main
   ```
3. Open the file in Antigravity or VS Code. Git will mark the conflict with:
   ```text
   <<<<<<< HEAD (Your Changes)
   =======
   >>>>>>> main (Teammate's Changes)
   ```
4. Choose the correct code, remove the `<<<<<<<` and `>>>>>>>` markers, save the file, and commit:
   ```powershell
   git add .
   git commit -m "fix: resolve merge conflict"
   git push origin feature/your-branch
   ```

---

## Section G: Beginner Learning Roadmap for Each Member

To build confidence quickly, here is the recommended learning plan for each teammate:

### 1. Satvik Kulkarni (Machine Learning)
- **Learn First (Week 1):**
  - NumPy basics: array creation, slicing, `.shape`, `np.float32`.
  - Machine Learning basics: What is supervised classification? What are features ($X$) and labels ($y$)?
  - Scikit-learn: `StandardScaler`, `train_test_split`, `LogisticRegression`.
- **Learn Second (Week 2):**
  - Class Imbalance: Why Accuracy fails, how `class_weight='balanced'` works.
  - Evaluation metrics: Confusion Matrix, Precision, Recall, F1-Score, and Precision-Recall AUC (PR-AUC).
- **Learn Third (Week 3):**
  - Random Forest Classifier (`n_estimators`, `max_depth`).
  - Model serialization using `joblib.dump()` and `joblib.load()`.
- **Practical Exercise:** Take 5 rows of `CreditCard.csv` and compute their scaled values manually or in Python to understand what `StandardScaler` does.

### 2. Sumedha Kulkarni (Backend Development)
- **Learn First (Week 1):**
  - Python functions, dictionaries, and modules (`import`, `from ... import ...`).
  - What is a Web Server, an HTTP Request, and a REST API (`GET`, `POST`)?
  - What is JSON format? (`json.dumps`, `json.loads`, `request.get_json()`).
- **Learn Second (Week 2):**
  - Flask fundamentals: Creating an app, defining routes (`@app.route`), returning `jsonify(...)`.
  - Error handling: HTTP status codes (`200 OK`, `400 Bad Request`, `500 Internal Server Error`).
  - Loading ML models with `joblib.load()` and executing `.predict()`.
- **Learn Third (Week 3):**
  - Enabling CORS using `flask_cors`.
  - Basic SQL commands: `CREATE TABLE`, `INSERT INTO`, `SELECT`. Connecting to Supabase PostgreSQL.
- **Practical Exercise:** Build a tiny Flask app with one route `GET /hello` that returns `{"message": "Hello World"}` and test it in your browser.

### 3. Shweta Metagudda (Testing & Documentation)
- **Learn First (Week 1):**
  - Software Testing Fundamentals: Difference between Functional, Positive, and Negative testing.
  - Understanding HTTP Status Codes: `200` (Success), `400` (User Error), `404` (Not Found), `500` (Server Crash).
  - How to write clear, reproducible bug reports.
- **Learn Second (Week 2):**
  - Installing and using **Postman** to send `GET` and `POST` requests.
  - Inspecting JSON response bodies and measuring API response times.
  - Designing a comprehensive test matrix in Markdown or Excel.
- **Learn Third (Week 3):**
  - Basic Python script execution to run automated test suites.
  - Academic report structuring: Abstract, Introduction, System Architecture, Test Results, Conclusion.
- **Practical Exercise:** Install Postman, send a test request to any free public API (e.g., `https://catfact.ninja/fact`), and inspect the returned JSON response and status code.

### 4. Manjunath Halasagi (Frontend Development)
- **Learn First (Week 1):**
  - HTML5 semantics: `<header>`, `<main>`, `<section>`, `<form>`, `<input>`, `<button>`, `<table>`.
  - Modern CSS: Flexbox (`display: flex`, `justify-content`, `align-items`) and CSS Grid.
  - Dark Theme styling: CSS variables, background colors, card shadows, rounded corners.
- **Learn Second (Week 2):**
  - JavaScript DOM manipulation: `document.getElementById`, `.addEventListener("click", ...)`.
  - Updating HTML text and CSS classes dynamically (`element.innerText`, `element.className`).
- **Learn Third (Week 3):**
  - Asynchronous JavaScript: `async / await` and the `fetch()` API.
  - Handling API loading states (showing a spinner while waiting for response).
  - Reading CSV files in the browser using the `<input type="file">` element.
- **Practical Exercise:** Build a simple HTML page with an input box and a button. When the button is clicked, change a box's color from green to red using JavaScript.

---

## 🏁 Summary: Path to a Successful College Project Submission

1. **Everyone stays in their assigned folder.**
2. **Never commit the 143 MB `CreditCard.csv` or `.venv/` to Git.**
3. **Satvik delivers the trained `.pkl` models $\rightarrow$ Sumedha wraps them in Flask REST APIs $\rightarrow$ Manju connects the dark web UI $\rightarrow$ Shweta validates with test suites and writes the final report.**
4. Follow this handbook step by step, and your team will deliver an exceptional, professional college project!

