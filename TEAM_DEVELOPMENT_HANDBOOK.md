# FraudShield AI – Complete Team Responsibilities & Development Handbook

**Project Full Title:** FraudShield AI – Smart Financial Scam & Transaction Detection System  
**Project Location:** `D:\A. ZProjects\FraudShield AI`  
**GitHub Repository:** `https://github.com/satvikklkrn/FraudSheldAI`  
**Target Audience:** College Mini-Project Team (Satvik, Sumedha, Shweta, Manjunath)  
**Document Version:** 1.0 (Comprehensive Implementation Handbook)  

---

## 📋 Table of Contents
1. [Cover and Project Information](#1-cover-and-project-information)
2. [Project Overview](#2-project-overview)
3. [Objectives and Scope](#3-objectives-and-scope)
4. [Technology Stack](#4-technology-stack)
5. [Existing Project Structure](#5-existing-project-structure)
6. [Team Members and Responsibilities](#6-team-members-and-responsibilities)
7. [Satvik – Detailed ML Implementation Guide](#7-satvik--detailed-ml-implementation-guide)
8. [Sumedha – Detailed Backend Implementation Guide](#8-sumedha--detailed-backend-implementation-guide)
9. [Shweta – Detailed Testing and Documentation Guide](#9-shweta--detailed-testing-and-documentation-guide)
10. [Manju – Detailed Frontend Implementation Guide](#10-manju--detailed-frontend-implementation-guide)
11. [Complete System Architecture](#11-complete-system-architecture)
12. [Module Handover and Integration](#12-module-handover-and-integration)
13. [GitHub Collaboration Guide](#13-github-collaboration-guide)
14. [Development Milestones](#14-development-milestones)
15. [Individual Learning Roadmaps](#15-individual-learning-roadmaps)
16. [Team Communication Guidelines](#16-team-communication-guidelines)
17. [Final Project Completion Checklist](#17-final-project-completion-checklist)
18. [Glossary of Technical Terms](#18-glossary-of-technical-terms)

---

## 1. Cover and Project Information

- **Project Name:** FraudShield AI
- **Subtitle:** Smart Financial Scam & Transaction Detection System
- **Academic Context:** Undergraduate Computer Science & Engineering Mini-Project
- **Team Size:** 4 Members (All Beginners)
- **Coordinator:** Satvik Kulkarni
- **Primary Operating System:** Windows 11
- **Primary IDE:** Google Antigravity / Visual Studio Code
- **Dataset Source:** Machine Learning Group – ULB (Kaggle)
- **Document Purpose:** This handbook provides an exhaustive, step-by-step practical guide. Every member can open their assigned section and understand exactly what to build, which files to touch, which commands to execute, how to test their code, and how to hand over deliverables to teammates without confusion.

---

## 2. Project Overview

Digital banking, Unified Payments Interface (UPI), and credit card payments have surged dramatically. However, fraudulent actors continuously develop sophisticated mechanisms to steal money through unauthorized card transactions, identity theft, and synthetic financial scams.

Detecting fraud in digital transactions is a notorious machine learning challenge because of **extreme class imbalance**: out of hundreds of thousands of transactions, less than a quarter of a percent are fraudulent. 

**FraudShield AI** solves this problem by building an end-to-end web system that:
1. Ingests raw transaction records containing 30 numerical features ($V_1$ to $V_{28}$, transaction amount, and elapsed time).
2. Standardizes features to remove magnitude bias using `StandardScaler`.
3. Predicts whether a transaction is **Legitimate (Class 0)** or **Fraudulent (Class 1)** using machine learning algorithms trained with balanced class weights.
4. Provides real-time risk scores and fraud probability percentages through a Python Flask REST API.
5. Displays results instantly on a high-contrast dark-themed web dashboard.
6. Persists transaction audit logs in a cloud-hosted Supabase PostgreSQL database for regulatory and investigation purposes.

---

## 3. Objectives and Scope

### 3.1 Core Objectives
1. **Accurate Fraud Detection:** Catch the maximum number of fraudulent transactions (high Recall) while minimizing false alarms for genuine customers (high Precision).
2. **Real-Time Risk Scoring:** Score individual transactions via REST API in under 100 milliseconds.
3. **Batch Analysis:** Allow financial investigators to upload CSV transaction files and review summary reports.
4. **Secure Cloud Audit Trail:** Store all scored transactions and verdicts in a cloud relational database (Supabase PostgreSQL).
5. **Clean Modular Architecture:** Maintain strict isolation between Frontend, Backend, Machine Learning, and Testing modules.

### 3.2 Scope Boundaries
- **Within Scope:**
  - Kaggle Credit Card Fraud Detection dataset (284,807 transactions).
  - Three distinct ML models: Logistic Regression (baseline), Random Forest Classifier, and Isolation Forest (anomaly detection).
  - Web UI for single transaction inspection and batch CSV upload.
  - Flask backend with input validation and CORS support.
  - Supabase PostgreSQL logging.
- **Out of Scope (To avoid beginner overload):**
  - Live bank payment gateway integration (Stripe, Razorpay).
  - Deep Learning with TensorFlow or PyTorch (preventing memory crashes on 4 GB RAM machines).
  - Complex microservice architectures (Docker/Kubernetes).

---

## 4. Technology Stack

To ensure compatibility across all four team laptops, the project strictly uses the following validated technology stack:

| Category | Selected Technology | Version / Tool | Purpose in Project |
|---|---|---|---|
| **Language** | Python | 3.12.10 (64-bit) | Core language for ML and Backend services |
| **Data Ingestion** | Python `csv` module + NumPy | 2.5.4 | Memory-efficient array manipulation (No Pandas) |
| **Machine Learning** | Scikit-learn | 1.9.1 | StandardScaler, Logistic Regression, Random Forest, Metrics |
| **Model Persistence**| Joblib | 1.6.0 | Serializing and loading `.pkl` trained model weights |
| **Backend API** | Flask + Flask-CORS | 3.x / 4.x | REST API microframework and CORS handling |
| **Frontend UI** | HTML5, CSS3, Vanilla JavaScript | Native Web Standards | Responsive dark-themed analyst dashboard |
| **Database** | PostgreSQL | Supabase (Cloud) | Cloud persistence for transaction audit logs |
| **Version Control** | Git & GitHub | Git CLI (PowerShell) | Team collaboration via `satvikklkrn/FraudSheldAI` |
| **Development IDE**| Google Antigravity / VS Code | Latest | Code authoring, debugging, and terminal execution |
| **Operating System**| Microsoft Windows | Windows 11 | Host operating system for all team machines |

> **⚠️ Important Notice on Pandas:**  
> On Windows 11 systems with Microsoft Smart App Control (SAC) enabled, Pandas C-extensions (`timedeltas.pyd`) may be blocked by code-integrity policies. Therefore, our pipeline is natively implemented using Python's standard `csv` module and **NumPy** arrays in `float32`. This uses 60% less memory (~33 MB vs ~150 MB) and runs without security blocks on 4 GB RAM.

---

## 5. Existing Project Structure

The project root is `D:\A. ZProjects\FraudShield AI`. Here is the actual file layout, showing completed files and proposed files:

```text
FraudShield AI/
│
├── .gitignore                                  # [COMPLETED ✅] Excludes .venv, CreditCard.csv, cache
├── .env.example                                # [COMPLETED ✅] Safe environment variable template
├── README.md                                   # [COMPLETED ✅] Public documentation & setup guide
├── requirements.txt                            # [COMPLETED ✅] Python dependencies list
├── TEAM_RESPONSIBILITIES_AND_WORKFLOW.md       # [COMPLETED ✅] Reference workflow
├── TEAM_DEVELOPMENT_HANDBOOK.md                # [THIS DOCUMENT ✅] Master team development manual
│
├── 01_Satvik_Kulkarni_ML_Coordinator/          # [SATVIK'S DOMAIN]
│   ├── 01_Dataset_Notes/
│   │   └── dataset_loading.py                  # [COMPLETED ✅] Step 1: Loads & verifies CreditCard.csv
│   ├── 02_ML_Notebooks/                        # [PROPOSED] Jupyter notebooks for EDA and charts
│   ├── 03_Data_Preprocessing/
│   │   └── data_preprocessing.py               # [COMPLETED ✅] Step 2: Stratified 80/20 train/test split
│   ├── 04_Feature_Scaling/
│   │   ├── feature_scaling.py                  # [COMPLETED ✅] Step 3: StandardScaler pipeline
│   │   └── standard_scaler.pkl                 # [COMPLETED ✅] Fitted scaler artifact (1,303 bytes)
│   ├── 04_Model_Training/
│   │   ├── logistic_regression.py              # [COMPLETED ✅] Step 4: Logistic Regression model
│   │   ├── random_forest.py                    # [PROPOSED] Step 5: Random Forest Classifier
│   │   └── isolation_forest.py                 # [PROPOSED] Step 6: Isolation Forest anomaly detector
│   ├── 05_Model_Evaluation/
│   │   └── evaluate_models.py                  # [PROPOSED] Step 7: Confusion matrix & PR-AUC comparison
│   ├── 06_Saved_Models/
│   │   ├── logistic_regression.pkl             # [COMPLETED ✅] Trained baseline weights (971 bytes)
│   │   ├── random_forest.pkl                   # [PROPOSED] Trained Random Forest weights
│   │   └── isolation_forest.pkl                # [PROPOSED] Trained Isolation Forest weights
│   └── 07_ML_Documentation/                    # [PROPOSED] Technical model selection report
│
├── 02_Sumedha_Kulkarni_Backend/                # [SUMEDHA'S DOMAIN]
│   ├── app.py                                  # [PROPOSED] Main Flask application entrypoint
│   ├── config.py                               # [PROPOSED] Environment configuration loader
│   ├── routes/
│   │   ├── health_routes.py                    # [PROPOSED] GET /api/health
│   │   └── prediction_routes.py                # [PROPOSED] POST /api/predict/single & /batch
│   └── services/
│       ├── ml_service.py                       # [PROPOSED] Wrapper for loading scaler & models
│       └── db_service.py                       # [PROPOSED] Supabase PostgreSQL client integration
│
├── 03_Shweta_Metagudda_Testing_Documentation/  # [SHWETA'S DOMAIN]
│   ├── 01_Test_Plans_And_Cases/
│   │   ├── functional_test_cases.md            # [PROPOSED] Test cases matrix
│   │   └── positive_negative_scenarios.md      # [PROPOSED] Boundary & edge case scenarios
│   ├── 02_Test_Execution_Reports/
│   │   ├── test_execution_log.md               # [PROPOSED] Live execution results & screenshots
│   │   └── bug_reports.md                      # [PROPOSED] Defect tracking log
│   └── 03_Academic_Project_Reports/
│       └── final_project_report.docx           # [PROPOSED] Final college submission report
│
├── 04_Manjunath_Halasagi_Frontend/             # [MANJU'S DOMAIN]
│   ├── index.html                              # [PROPOSED] Dark-themed single page dashboard
│   ├── css/
│   │   └── style.css                           # [PROPOSED] Modern styling, animations & layout
│   └── js/
│       ├── app.js                              # [PROPOSED] DOM manipulation & event handlers
│       ├── api.js                              # [PROPOSED] fetch() communication with Flask
│       └── mock_data.js                        # [PROPOSED] Dummy data for frontend testing
│
└── 05_Common_Project_Resources/
    └── Datasets/
        └── CreditCard.csv                      # [LOCAL ONLY] Kaggle dataset (143.84 MB - Excluded from Git)
```

---

## 6. Team Members and Responsibilities

| Member Name | Role | Primary Domain | Core Deliverables |
|---|---|---|---|
| **Satvik Kulkarni** | **ML Coordinator** | `01_Satvik_...` | Clean data loader, stratified split, `StandardScaler`, 3 trained ML models (`.pkl`), evaluation charts (PR-AUC), and model integration specs for backend. |
| **Sumedha Kulkarni** | **Backend Developer** | `02_Sumedha_...` | Flask REST API (`/api/health`, `/api/predict/single`, `/api/predict/batch`), input validation, ML model inference wrapper, Supabase PostgreSQL logging. |
| **Shweta Metagudda** | **QA & Documentation** | `03_Shweta_...` | Functional test matrix (positive, negative, edge cases), Postman test collection, bug defect logs, test evidence screenshots, academic project report. |
| **Manjunath Halasagi** | **Frontend Developer** | `04_Manjunath_...` | Responsive dark-theme dashboard (HTML5/CSS3/JS), single transaction inspector form, CSV batch uploader, real-time risk gauges, history table. |

---

## 7. Satvik – Detailed ML Implementation Guide

### 7.1 What the Task Means
You build the mathematical core of the system. You take the raw Kaggle dataset, normalize the numbers, train algorithms to distinguish fraudulent transactions from legitimate ones, evaluate performance using imbalanced metrics, and export the trained model as a serialized file (`.pkl`) for Sumedha's backend.

### 7.2 Why It Is Required
Without machine learning, financial systems must rely on rigid static rules (e.g., *flag any transaction over \$10,000*). Fraudsters easily bypass static rules by making many smaller transactions (\$49.99). Machine learning models evaluate all 30 dimensions simultaneously to detect non-linear patterns of fraud.

### 7.3 What You Need to Learn
1. **NumPy Array Fundamentals:** Slicing matrices, data types (`np.float32`, `np.int8`), checking shapes.
2. **Supervised Binary Classification:** Understanding features ($X$), labels ($y$), decision boundaries, and predicted probabilities (`predict_proba`).
3. **Class Imbalance Handling:** Why Accuracy is misleading; why `class_weight='balanced'` is required.
4. **Evaluation Metrics:** Confusion Matrix ($TP, FP, TN, FN$), Precision, Recall, F1-Score, and Precision-Recall AUC (PR-AUC).
5. **Model Persistence:** Using `joblib.dump()` and `joblib.load()`.

### 7.4 Software and Tools Required
- Python 3.12 in `.venv`
- NumPy (`2.5.4`), Scikit-learn (`1.9.1`), SciPy (`1.18.1`), Joblib (`1.6.0`), Matplotlib (`3.11.2`)
- Windows PowerShell terminal

### 7.5 Exact Folders and Files to Use
- Data Loader: `01_Satvik_Kulkarni_ML_Coordinator/01_Dataset_Notes/dataset_loading.py`
- Splitting: `01_Satvik_Kulkarni_ML_Coordinator/03_Data_Preprocessing/data_preprocessing.py`
- Scaling: `01_Satvik_Kulkarni_ML_Coordinator/04_Feature_Scaling/feature_scaling.py`
- Scaler Output: `01_Satvik_Kulkarni_ML_Coordinator/04_Feature_Scaling/standard_scaler.pkl`
- Baseline Model: `01_Satvik_Kulkarni_ML_Coordinator/04_Model_Training/logistic_regression.py`
- Baseline Output: `01_Satvik_Kulkarni_ML_Coordinator/06_Saved_Models/logistic_regression.pkl`
- Random Forest: `01_Satvik_Kulkarni_ML_Coordinator/04_Model_Training/random_forest.py` (Pending)
- Isolation Forest: `01_Satvik_Kulkarni_ML_Coordinator/04_Model_Training/isolation_forest.py` (Pending)
- Evaluation Script: `01_Satvik_Kulkarni_ML_Coordinator/05_Model_Evaluation/evaluate_models.py` (Pending)

### 7.6 Step-by-Step Implementation Instructions

#### Task 1: Dataset Inspection & Loading (Completed ✅)
- Inspect `CreditCard.csv` (284,807 rows, 31 columns).
- Read rows via Python `csv.reader` into pre-allocated NumPy array (`float32` features, `int8` target).
- Verified missing values = 0, legitimate = 284,315, fraud = 492 (0.173%). Memory consumed: **32.87 MB**.

#### Task 2: Stratified Train/Test Split (Completed ✅)
- Split into 80% Training ($N = 227,845$) and 20% Testing ($N = 56,962$) with `random_state=42`.
- `stratify=y` guarantees that both sets have exactly **0.173% fraud** (394 frauds in train, 98 frauds in test).

#### Task 3: Feature Standardization with StandardScaler (Completed ✅)
- Fit `StandardScaler` strictly on `X_train`: `scaler.fit(X_train)`.
- Transform both sets: `X_train_scaled = scaler.transform(X_train)`, `X_test_scaled = scaler.transform(X_test)`.
- **Preventing Data Leakage:** Never call `scaler.fit()` on test data!
- Saved scaler using `joblib.dump(scaler, "standard_scaler.pkl")` (1,303 bytes).

#### Task 4: Baseline Model Training – Logistic Regression (Completed ✅)
- Configured: `LogisticRegression(class_weight='balanced', max_iter=1000, solver='lbfgs', random_state=42)`.
- Trained on `X_train_scaled` in 5.43 seconds, converged in 41 iterations.
- Saved model using `joblib.dump(model, "logistic_regression.pkl")` (971 bytes).

#### Task 5: Random Forest Classifier Training (Pending ⏳)
Create file: `01_Satvik_Kulkarni_ML_Coordinator/04_Model_Training/random_forest.py`.
- Trees are invariant to scale, so train on unscaled `X_train`.
- **4 GB RAM Safety Rule:** Always cap `max_depth=10`, `n_estimators=100`, and `n_jobs=2`.
- Save as `01_Satvik_Kulkarni_ML_Coordinator/06_Saved_Models/random_forest.pkl`.

```python
# Code Structure for random_forest.py
import sys
from pathlib import Path
from sklearn.ensemble import RandomForestClassifier
import joblib

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "04_Feature_Scaling"))
from feature_scaling import scale_features

data = scale_features(PROJECT_ROOT / "05_Common_Project_Resources" / "Datasets" / "CreditCard.csv")
X_train = data["X_train_unscaled"]
y_train = data["y_train"]

rf = RandomForestClassifier(
    n_estimators=100,
    max_depth=10,
    class_weight="balanced",
    random_state=42,
    n_jobs=2
)
print("Training Random Forest...")
rf.fit(X_train, y_train)

save_path = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "06_Saved_Models" / "random_forest.pkl"
joblib.dump(rf, save_path)
print(f"Random Forest saved to: {save_path}")
```

#### Task 6: Isolation Forest Anomaly Detection (Pending ⏳)
Create file: `01_Satvik_Kulkarni_ML_Coordinator/04_Model_Training/isolation_forest.py`.
- Isolation Forest is an unsupervised algorithm that isolates anomalies.
- Configure `contamination=0.00173` (matching the 0.173% fraud rate).
- Note: Isolation Forest outputs `+1` for normal and `-1` for anomaly. Convert `-1` to `1` (fraud) and `+1` to `0` (legitimate).

#### Task 7: Comprehensive Model Evaluation (Pending ⏳)
Create file: `01_Satvik_Kulkarni_ML_Coordinator/05_Model_Evaluation/evaluate_models.py`.
- Evaluate models on the unexposed test set (`X_test_scaled`, `X_test_unscaled`, `y_test`).
- Generate Confusion Matrix, Precision, Recall, F1-Score, and PR-AUC curve.
- Export comparison tables and curves to `07_ML_Documentation/`.

### 7.7 Windows PowerShell Commands
```powershell
# Run data loader check
.\.venv\Scripts\python.exe "01_Satvik_Kulkarni_ML_Coordinator\01_Dataset_Notes\dataset_loading.py"

# Run stratified splitting
.\.venv\Scripts\python.exe "01_Satvik_Kulkarni_ML_Coordinator\03_Data_Preprocessing\data_preprocessing.py"

# Run feature scaling
.\.venv\Scripts\python.exe "01_Satvik_Kulkarni_ML_Coordinator\04_Feature_Scaling\feature_scaling.py"

# Train Logistic Regression
.\.venv\Scripts\python.exe "01_Satvik_Kulkarni_ML_Coordinator\04_Model_Training\logistic_regression.py"

# Train Random Forest (When ready)
.\.venv\Scripts\python.exe "01_Satvik_Kulkarni_ML_Coordinator\04_Model_Training\random_forest.py"
```

### 7.8 How to Test the Implementation
Run this one-line verification in PowerShell to test loading the saved model and scoring a dummy transaction:
```powershell
.\.venv\Scripts\python.exe -c "import joblib, numpy as np; m = joblib.load('01_Satvik_Kulkarni_ML_Coordinator/06_Saved_Models/logistic_regression.pkl'); s = joblib.load('01_Satvik_Kulkarni_ML_Coordinator/04_Feature_Scaling/standard_scaler.pkl'); x = np.zeros((1,30), dtype=np.float32); print('Prediction:', m.predict(s.transform(x))[0], '| Prob:', m.predict_proba(s.transform(x))[0][1])"
```

### 7.9 Expected Output
- Model files present in `06_Saved_Models/`: `logistic_regression.pkl`, `random_forest.pkl`.
- Scaler file present in `04_Feature_Scaling/`: `standard_scaler.pkl`.
- Script prints: `Prediction: 0 | Prob: 0.0821` (or similar valid float).

### 7.10 Common Beginner Mistakes & Troubleshooting
- ❌ **Mistake:** Importing Pandas and getting `ImportError: DLL load failed while importing timedeltas`.  
  🔧 **Fix:** Never import Pandas. Use Python's built-in `csv` module and `numpy`.
- ❌ **Mistake:** Fitting `StandardScaler` on test data.  
  🔧 **Fix:** Always fit on `X_train` only.
- ❌ **Mistake:** Training Random Forest without setting `max_depth`.  
  🔧 **Fix:** Always set `max_depth=10` on 4 GB RAM machines to prevent memory crashes.

### 7.11 What to Share with Teammates
1. Path to `standard_scaler.pkl` $\rightarrow$ Share with Sumedha.
2. Path to `logistic_regression.pkl` and `random_forest.pkl` $\rightarrow$ Share with Sumedha.
3. Feature names list in exact order: `['Time', 'V1', 'V2', ..., 'V28', 'Amount']` $\rightarrow$ Share with Sumedha and Manju.

### 7.12 Satvik's Completion Checklist
- [x] Dataset loaded and verified without Pandas.
- [x] Stratified 80/20 train/test split completed.
- [x] `StandardScaler` fitted on training data and saved.
- [x] Logistic Regression trained and saved.
- [ ] Random Forest model trained and saved.
- [ ] Isolation Forest anomaly detector tested.
- [ ] Precision-Recall AUC evaluation report generated.

---

## 8. Sumedha – Detailed Backend Implementation Guide

### 8.1 What the Task Means
You build the central communication hub (the backend web server) using **Python Flask**. You create API endpoints that receive transaction numbers from Manju's frontend, validate that all numbers are present, feed them into Satvik's ML scaler and model, log the transaction in Supabase PostgreSQL, and reply back to the frontend with the fraud verdict and risk percentage.

### 8.2 Why It Is Required
Browsers cannot open `.pkl` files directly or run machine learning algorithms on raw user inputs. The backend acts as a secure, fast bridge: it protects the machine learning model, validates incoming data, enforces security rules, and ensures that every transaction is recorded in the database.

### 8.3 What You Need to Learn
1. **Flask Basics:** Creating a Flask app instance, defining routes with `@app.route()`, handling HTTP methods (`GET`, `POST`).
2. **REST APIs & JSON:** Reading incoming JSON with `request.get_json()`, returning responses with `jsonify()`, returning HTTP status codes (`200 OK`, `400 Bad Request`, `500 Server Error`).
3. **CORS (Cross-Origin Resource Sharing):** Using `flask_cors.CORS` so Manju's HTML page can communicate with your server without being blocked by the browser.
4. **Model Integration:** Using `joblib.load()` to load Satvik's `standard_scaler.pkl` and `logistic_regression.pkl`, and calling `.predict()` and `.predict_proba()`.
5. **PostgreSQL Database Access:** Connecting to Supabase via SQL queries or the `supabase-py` client library to insert records.

### 8.4 Software and Tools Required
- Python 3.12 in `.venv`
- Flask, Flask-CORS (`pip install flask flask-cors`)
- Supabase account and connection string
- Postman or PowerShell for testing endpoints

### 8.5 Exact Folders and Files to Use
Work inside `02_Sumedha_Kulkarni_Backend/`:
- Main Server: `02_Sumedha_Kulkarni_Backend/app.py` (Proposed)
- Configuration: `02_Sumedha_Kulkarni_Backend/config.py` (Proposed)
- Routes:
  - `02_Sumedha_Kulkarni_Backend/routes/health_routes.py` (Proposed)
  - `02_Sumedha_Kulkarni_Backend/routes/prediction_routes.py` (Proposed)
- Services:
  - `02_Sumedha_Kulkarni_Backend/services/ml_service.py` (Proposed)
  - `02_Sumedha_Kulkarni_Backend/services/db_service.py` (Proposed)

### 8.6 Step-by-Step Implementation Instructions

#### Task 1: Environment & Directory Setup
Open PowerShell and create your subfolders:
```powershell
New-Item -ItemType Directory -Path "02_Sumedha_Kulkarni_Backend\routes", "02_Sumedha_Kulkarni_Backend\services" -Force
```

#### Task 2: Create the ML Inference Service (`services/ml_service.py`)
This file loads Satvik's scaler and model once when the server boots up:

```python
# 02_Sumedha_Kulkarni_Backend/services/ml_service.py
from pathlib import Path
import joblib
import numpy as np

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
SCALER_PATH = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "04_Feature_Scaling" / "standard_scaler.pkl"
MODEL_PATH = PROJECT_ROOT / "01_Satvik_Kulkarni_ML_Coordinator" / "06_Saved_Models" / "logistic_regression.pkl"

class MLInferenceEngine:
    def __init__(self):
        print(f"Loading scaler from: {SCALER_PATH}")
        self.scaler = joblib.load(SCALER_PATH)
        print(f"Loading model from: {MODEL_PATH}")
        self.model = joblib.load(MODEL_PATH)
        self.expected_features = ["Time"] + [f"V{i}" for i in range(1, 29)] + ["Amount"]

    def predict_transaction(self, data: dict) -> dict:
        # Validate that all 30 keys exist and are numeric
        feature_values = []
        for feat in self.expected_features:
            if feat not in data:
                raise ValueError(f"Missing required transaction field: '{feat}'")
            try:
                feature_values.append(float(data[feat]))
            except (ValueError, TypeError):
                raise ValueError(f"Field '{feat}' must be a valid number. Got: {data[feat]}")

        # Convert to 2D numpy array with float32 precision
        raw_vector = np.array([feature_values], dtype=np.float32)

        # Standardize using Satvik's scaler
        scaled_vector = self.scaler.transform(raw_vector)

        # Generate prediction and probability
        prediction = int(self.model.predict(scaled_vector)[0])
        probabilities = self.model.predict_proba(scaled_vector)[0]
        fraud_prob = float(probabilities[1])

        # Assign Risk Category
        if fraud_prob >= 0.70:
            risk_level = "HIGH RISK"
        elif fraud_prob >= 0.35:
            risk_level = "MEDIUM RISK"
        else:
            risk_level = "LOW RISK"

        return {
            "prediction": prediction,
            "is_fraud": bool(prediction == 1),
            "fraud_probability": round(fraud_prob, 4),
            "fraud_percentage": round(fraud_prob * 100, 2),
            "risk_level": risk_level
        }

inference_engine = MLInferenceEngine()
```

#### Task 3: Build the Flask API Application (`app.py`)
```python
# 02_Sumedha_Kulkarni_Backend/app.py
from flask import Flask, request, jsonify
from flask_cors import CORS
from services.ml_service import inference_engine

app = Flask(__name__)
# Enable CORS for all routes so Manju's frontend can communicate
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
    if not request.is_json:
        return jsonify({"status": "error", "message": "Content-Type must be application/json"}), 400

    payload = request.get_json()
    try:
        result = inference_engine.predict_transaction(payload)
        return jsonify({"status": "success", "data": result}), 200
    except ValueError as err:
        return jsonify({"status": "error", "message": str(err)}), 400
    except Exception as err:
        return jsonify({"status": "error", "message": f"Server error: {str(err)}"}), 500

@app.route("/api/predict/batch", methods=["POST"])
def predict_batch():
    if not request.is_json:
        return jsonify({"status": "error", "message": "Content-Type must be application/json"}), 400

    payload = request.get_json()
    if not isinstance(payload, list):
        return jsonify({"status": "error", "message": "Payload must be a JSON array of transactions"}), 400

    results = []
    for idx, tx in enumerate(payload):
        try:
            res = inference_engine.predict_transaction(tx)
            res["index"] = idx
            results.append(res)
        except Exception as e:
            results.append({"index": idx, "error": str(e), "is_fraud": False, "risk_level": "ERROR"})

    total = len(results)
    frauds = sum(1 for r in results if r.get("is_fraud") is True)

    return jsonify({
        "status": "success",
        "summary": {
            "total_scanned": total,
            "fraud_detected": frauds,
            "legitimate_transactions": total - frauds
        },
        "results": results
    }), 200

if __name__ == "__main__":
    print("Starting FraudShield AI Backend API on http://127.0.0.1:5000 ...")
    app.run(host="127.0.0.1", port=5000, debug=True)
```

#### Task 4: Connect Supabase PostgreSQL Database
1. Go to your team's Supabase dashboard at [supabase.com](https://supabase.com).
2. Run this SQL in the Supabase SQL Editor:
```sql
CREATE TABLE transaction_logs (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    time_val FLOAT,
    amount FLOAT,
    prediction INT,
    fraud_probability FLOAT,
    risk_level VARCHAR(20)
);
```
3. Use `services/db_service.py` to insert every predicted record using `psycopg2` or Supabase REST.

### 8.7 Practical JSON Request and Response Structures

**Endpoint:** `POST http://127.0.0.1:5000/api/predict/single`  
**Request Header:** `Content-Type: application/json`

**Sample Request Body:**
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
  "Amount": 0.00
}
```

**Sample Response Body (`200 OK`):**
```json
{
  "status": "success",
  "data": {
    "prediction": 1,
    "is_fraud": true,
    "fraud_probability": 0.9634,
    "fraud_percentage": 96.34,
    "risk_level": "HIGH RISK"
  }
}
```

### 8.8 Windows PowerShell Commands to Run & Test
```powershell
# 1. Start the Flask application
.\.venv\Scripts\python.exe "02_Sumedha_Kulkarni_Backend\app.py"

# 2. In a second PowerShell window, test Health Check
Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/health" -Method GET

# 3. Test Prediction Endpoint with test JSON
$tx = @{
    Time = 0.0; V1 = 0.0; V2 = 0.0; V3 = 0.0; V4 = 0.0; V5 = 0.0; V6 = 0.0;
    V7 = 0.0; V8 = 0.0; V9 = 0.0; V10 = 0.0; V11 = 0.0; V12 = 0.0; V13 = 0.0;
    V14 = 0.0; V15 = 0.0; V16 = 0.0; V17 = 0.0; V18 = 0.0; V19 = 0.0; V20 = 0.0;
    V21 = 0.0; V22 = 0.0; V23 = 0.0; V24 = 0.0; V25 = 0.0; V26 = 0.0; V27 = 0.0;
    V28 = 0.0; Amount = 150.0
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/predict/single" -Method POST -Body $tx -ContentType "application/json"
```

### 8.9 Common Beginner Mistakes & Troubleshooting
- ❌ **Mistake:** Hardcoding absolute file paths like `D:\A. ZProjects\...`. (Breaks on teammate laptops!).  
  🔧 **Fix:** Use `Path(__file__).resolve().parent.parent` to construct relative paths.
- ❌ **Mistake:** Omitting `CORS(app)`.  
  🔧 **Fix:** Always install and apply `flask_cors.CORS(app)` to allow frontend browser requests.
- ❌ **Mistake:** Passing non-numeric strings to the ML model.  
  🔧 **Fix:** Catch conversion errors and return `HTTP 400 Bad Request` with an explanatory message.

### 8.10 Deliverables to Submit
- `02_Sumedha_Kulkarni_Backend/app.py`
- `02_Sumedha_Kulkarni_Backend/services/ml_service.py`
- API documentation endpoint contract (Share with Manju and Shweta).

### 8.11 Sumedha's Completion Checklist
- [ ] Flask dependencies installed.
- [ ] ML Service loading `standard_scaler.pkl` and `logistic_regression.pkl`.
- [ ] `GET /api/health` tested and returning `200 OK`.
- [ ] `POST /api/predict/single` tested and returning risk scores.
- [ ] `POST /api/predict/batch` tested for bulk records.
- [ ] Supabase PostgreSQL database connected.
- [ ] Endpoint contract shared with Manju and Shweta.

---

## 9. Shweta – Detailed Testing and Documentation Guide

### 9.1 What the Task Means
You are the Quality Assurance (QA) engineer and academic author. You design structured test cases, execute tests against the backend APIs and frontend UI, log bugs when something fails, verify when fixes are made, capture evidence screenshots, and write the college mini-project academic report.

### 9.2 Why It Is Required
In financial systems, a single calculation bug or inverted probability threshold can cause thousands of genuine customers to have their cards blocked, or let real fraudsters steal money unnoticed. Your tests prove that the system is reliable, and your academic report represents the primary deliverable reviewed by university examiners.

### 9.3 What You Need to Learn
1. **Testing Terminology:** Positive Testing (valid inputs), Negative Testing (invalid inputs), Boundary Value Analysis, Test Cases, and Defect Logs.
2. **HTTP Status Codes:** `200 OK` (success), `400 Bad Request` (user input error), `500 Internal Server Error` (server crash).
3. **Using Postman:** Creating collections, sending requests, setting headers, and inspecting responses.
4. **Academic Project Report Structure:** Abstract, Literature Survey, System Architecture, Experimental Results, and Conclusion.

### 9.4 Software and Tools Required
- Postman (Free at [postman.com](https://www.postman.com)) or PowerShell `Invoke-RestMethod`
- Python 3.12 in `.venv` (to run automated test scripts)
- Microsoft Word / Google Docs for the project report
- Snipping Tool for capturing screenshots

### 9.5 Exact Folders and Files to Use
Work inside `03_Shweta_Metagudda_Testing_Documentation/`:
- `01_Test_Plans_And_Cases/functional_test_cases.md` (Proposed)
- `01_Test_Plans_And_Cases/positive_negative_scenarios.md` (Proposed)
- `02_Test_Execution_Reports/test_execution_log.md` (Proposed)
- `02_Test_Execution_Reports/bug_reports.md` (Proposed)
- `03_Academic_Project_Reports/final_project_report.docx` (Proposed)

### 9.6 Step-by-Step Implementation Instructions

#### Task 1: Create the Functional Test Cases Matrix
Create `functional_test_cases.md` using this standard template:

| Test ID | Test Scenario | Input Data | Expected Result | Actual Result | Status |
|:---:|---|---|---|---|:---:|
| **TC-01** | API Health Check | `GET /api/health` | HTTP 200, status "online" | HTTP 200, online | **PASS** |
| **TC-02** | Known Legitimate Transaction | Normal transaction payload | HTTP 200, `is_fraud: false`, Risk: LOW | HTTP 200, `is_fraud: false` | **PASS** |
| **TC-03** | Known Fraud Transaction | Fraud vector (Row 542 in CSV) | HTTP 200, `is_fraud: true`, Risk: HIGH | HTTP 200, `is_fraud: true` | **PASS** |
| **TC-04** | Missing Feature Key | Payload missing `"V14"` | HTTP 400, `"Missing required field: 'V14'"` | HTTP 400, proper error | **PASS** |
| **TC-05** | Non-Numeric Amount | `"Amount": "OneThousand"` | HTTP 400, `"Must be a valid number"` | HTTP 400, proper error | **PASS** |
| **TC-06** | Empty Payload | `{}` | HTTP 400, `"Missing required field"` | HTTP 400, proper error | **PASS** |
| **TC-07** | Boundary: Amount = \$0.00 | Payload with `"Amount": 0.0` | HTTP 200, valid scoring | HTTP 200, scored | **PASS** |
| **TC-08** | Batch CSV: 100 rows | Valid CSV with 100 transactions | HTTP 200, summary with 100 scanned | HTTP 200, scanned: 100 | **PASS** |
| **TC-09** | Frontend Form Autofill | Click "Autofill Sample" button | Form inputs populated with 30 numbers | All fields populated | **PASS** |
| **TC-10** | Database Audit Logging | Successful prediction | Row appears in Supabase `transaction_logs` | Row verified in Supabase | **PASS** |

#### Task 2: Create the Defect / Bug Report Log (`bug_reports.md`)
When you discover an error, log it in this exact format:
```markdown
### Bug Report: BUG-001
- **Severity:** High / Medium / Low
- **Module:** Backend API / Frontend / ML
- **Date Found:** [Date]
- **Found By:** Shweta Metagudda
- **Assigned To:** [Developer Name]
- **Description:** Flask API crashes with Error 500 when Amount is passed as negative number.
- **Steps to Reproduce:**
  1. Start Flask app.
  2. Send POST request to `/api/predict/single` with `"Amount": -50.0`.
  3. Observe terminal error.
- **Expected Behavior:** API should return HTTP 400 with "Amount cannot be negative".
- **Actual Behavior:** Server crashes with HTTP 500 Internal Server Error.
- **Status:** Open / Fixed / Verified
```

#### Task 3: Build an Automated Python Test Script
Create `03_Shweta_.../02_Test_Execution_Reports/run_api_tests.py`:
```python
import json
import urllib.request

BASE_URL = "http://127.0.0.1:5000/api"

def run_test(test_id, scenario, path, method="GET", body=None, expected_status=200):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"} if body else {}
    data = json.dumps(body).encode("utf-8") if body else None
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as resp:
            code = resp.getcode()
            passed = (code == expected_status)
            status = "PASS" if passed else "FAIL"
            print(f"[{status}] {test_id}: {scenario} (Status: {code})")
            return passed
    except urllib.error.HTTPError as e:
        passed = (e.code == expected_status)
        status = "PASS" if passed else "FAIL"
        print(f"[{status}] {test_id}: {scenario} (Caught HTTP: {e.code})")
        return passed

if __name__ == "__main__":
    print("Executing Automated FraudShield AI Test Suite...")
    run_test("TC-01", "Health Check", "/health", "GET", expected_status=200)
    
    dummy_tx = {"Time": 0.0}
    for i in range(1, 29): dummy_tx[f"V{i}"] = 0.0
    dummy_tx["Amount"] = 50.0
    
    run_test("TC-02", "Single Transaction Scoring", "/predict/single", "POST", dummy_tx, expected_status=200)
    run_test("TC-04", "Negative: Missing V14", "/predict/single", "POST", {"Amount": 50.0}, expected_status=400)
```

### 9.7 Windows PowerShell Commands
```powershell
# Run the automated QA test suite
.\.venv\Scripts\python.exe "03_Shweta_Metagudda_Testing_Documentation\02_Test_Execution_Reports\run_api_tests.py"
```

### 9.8 Deliverables to Submit
- Test cases matrix with 15+ verified test results.
- Postman test collection JSON file.
- Bug reports log with resolution notes.
- Academic college project report (Word / PDF).

### 9.9 Shweta's Completion Checklist
- [ ] Functional test cases matrix written.
- [ ] Positive and negative test scenarios documented.
- [ ] Automated test script executed against Flask backend.
- [ ] Bug reports shared with developers and verified after fixes.
- [ ] Screenshots captured for report evidence.
- [ ] Academic report draft reviewed with Satvik.

---

## 10. Manju – Detailed Frontend Implementation Guide

### 10.1 What the Task Means
You build the user interface of FraudShield AI using standard **HTML5, CSS3, and JavaScript**. You design an interactive dark-themed dashboard where fraud investigators can enter transaction numbers, upload batch CSV files, click "Analyze", and see risk badges, probability gauges, and history tables updated in real time.

### 10.2 Why It Is Required
Users and college examiners will not look at terminal commands or Python dictionaries. A clean, responsive, dark-themed dashboard makes the machine learning project immediately understandable, visual, and compelling.

### 10.3 What You Need to Learn
1. **HTML5 Semantic Elements:** `<header>`, `<main>`, `<section>`, `<form>`, `<input>`, `<button>`, `<table>`.
2. **Modern CSS & Dark Theme:** CSS Flexbox, Grid, rounded corners, box shadows, and dark color palettes (`#0f172a`, `#1e293b`).
3. **Vanilla JavaScript DOM:** `document.getElementById()`, `addEventListener("click", ...)`, changing text (`innerText`), modifying CSS classes (`classList.add`).
4. **The `fetch()` API:** Sending asynchronous HTTP `POST` requests to Sumedha's Flask backend and handling JSON responses.
5. **Mock Data:** Simulating backend responses before Sumedha's server is ready.

### 10.4 Software and Tools Required
- Visual Studio Code / Google Antigravity
- Web Browser (Chrome, Edge) with Developer Tools (F12)
- Live Server extension (optional for live reload)

### 10.5 Exact Folders and Files to Use
Work inside `04_Manjunath_Halasagi_Frontend/`:
- Dashboard Entrypoint: `04_Manjunath_Halasagi_Frontend/index.html` (Proposed)
- Styling: `04_Manjunath_Halasagi_Frontend/css/style.css` (Proposed)
- Core Logic: `04_Manjunath_Halasagi_Frontend/js/app.js` (Proposed)
- API Connector: `04_Manjunath_Halasagi_Frontend/js/api.js` (Proposed)
- Mock Data: `04_Manjunath_Halasagi_Frontend/js/mock_data.js` (Proposed)

### 10.6 Step-by-Step Implementation Instructions

#### Task 1: Color Palette & Visual Style (`css/style.css`)
Use these verified dark-theme colors:
- Main Page Background: `#0f172a` (Slate 900)
- Card Containers: `#1e293b` (Slate 800)
- Input Borders: `#334155` (Slate 700)
- Text Color: `#f8fafc` (Slate 50)
- Accent Button: `#3b82f6` (Blue)
- Danger Alert (Fraud): `#ef4444` (Vibrant Red)
- Success (Legitimate): `#10b981` (Emerald Green)

#### Task 2: Build the HTML Layout (`index.html`)
The page must contain:
1. **Header:** Title "FraudShield AI" + System Status Indicator (`● Backend Online`).
2. **Stat Cards:** Total Transactions, Fraud Detected, Legitimate Count.
3. **Transaction Inspector Form:**
   - Input for `Time` (seconds).
   - Input for `Amount` ($).
   - Inputs for `V1` to `V28` (organized in a clean grid).
   - **Autofill Buttons:** "Autofill Sample Legitimate" and "Autofill Sample Fraud" (essential for smooth live demos!).
   - Submit Button: "Analyze Transaction".
4. **Live Verdict Card:**
   - Risk Badge: "LEGITIMATE" (Green) or "FRAUD DETECTED" (Red).
   - Fraud Probability Gauge: Visual progress bar showing 0% to 100%.
5. **Batch CSV Upload Area:** Drag-and-drop zone to upload CSV files.
6. **Recent Scans Table:** Displays the last 10 analyzed transactions.

#### Task 3: API Communication Module (`js/api.js`)
```javascript
// 04_Manjunath_Halasagi_Frontend/js/api.js
const API_BASE_URL = "http://127.0.0.1:5000/api";

async function analyzeSingleTransaction(payload) {
    try {
        const response = await fetch(`${API_BASE_URL}/predict/single`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.message || "Prediction error");
        }
        return result.data;
    } catch (error) {
        console.error("API Call Failed:", error);
        throw error;
    }
}
```

#### Task 4: UI Controller & Autofill Logic (`js/app.js`)
```javascript
// 04_Manjunath_Halasagi_Frontend/js/app.js
const SAMPLE_LEGITIMATE = {
    Time: 0.0, V1: -1.3598, V2: -0.0728, V3: 2.5363, V4: 1.3782, V5: -0.3383,
    V6: 0.4624, V7: 0.2396, V8: 0.0987, V9: 0.3638, V10: 0.0908, V11: -0.5516,
    V12: -0.6178, V13: -0.9914, V14: -0.3112, V15: 1.4682, V16: -0.4704, V17: 0.2080,
    V18: 0.0258, V19: 0.4040, V20: 0.2514, V21: -0.0183, V22: 0.2778, V23: -0.1105,
    V24: 0.0669, V25: 0.1285, V26: -0.1891, V27: 0.1336, V28: -0.0211, Amount: 149.62
};

const SAMPLE_FRAUD = {
    Time: 406.0, V1: -2.3122, V2: 1.9519, V3: -1.6098, V4: 3.9979, V5: -0.5221,
    V6: -1.4265, V7: -2.5373, V8: 1.3916, V9: -2.7700, V10: -2.7722, V11: 3.2020,
    V12: -2.8999, V13: -0.5952, V14: -4.2892, V15: 0.3897, V16: -1.1407, V17: -2.8300,
    V18: -0.0168, V19: 0.4169, V20: 0.1269, V21: 0.5172, V22: -0.0350, V23: -0.4652,
    V24: 0.3201, V25: 0.0445, V26: 0.1778, V27: 0.2611, V28: -0.1432, Amount: 0.00
};

function populateForm(data) {
    document.getElementById("input-time").value = data.Time;
    document.getElementById("input-amount").value = data.Amount;
    for (let i = 1; i <= 28; i++) {
        const field = document.getElementById(`input-v${i}`);
        if (field) field.value = data[`V${i}`];
    }
}

document.getElementById("btn-autofill-legit").addEventListener("click", () => populateForm(SAMPLE_LEGITIMATE));
document.getElementById("btn-autofill-fraud").addEventListener("click", () => populateForm(SAMPLE_FRAUD));

document.getElementById("form-transaction").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("btn-submit");
    btn.innerText = "Analyzing...";
    btn.disabled = true;

    // Collect 30 fields from the form
    const payload = {
        Time: parseFloat(document.getElementById("input-time").value || 0),
        Amount: parseFloat(document.getElementById("input-amount").value || 0)
    };
    for (let i = 1; i <= 28; i++) {
        payload[`V${i}`] = parseFloat(document.getElementById(`input-v${i}`).value || 0);
    }

    try {
        const result = await analyzeSingleTransaction(payload);
        renderVerdict(result);
    } catch (err) {
        alert("Prediction failed: " + err.message);
    } finally {
        btn.innerText = "Analyze Transaction";
        btn.disabled = false;
    }
});

function renderVerdict(res) {
    const card = document.getElementById("verdict-card");
    const badge = document.getElementById("risk-badge");
    const pct = document.getElementById("fraud-percentage");
    const bar = document.getElementById("progress-bar");

    card.classList.remove("hidden");
    pct.innerText = `${res.fraud_percentage}%`;
    bar.style.width = `${res.fraud_percentage}%`;

    if (res.is_fraud) {
        badge.innerText = "FRAUD DETECTED (HIGH RISK)";
        badge.className = "badge badge-danger";
        bar.className = "progress-fill bg-danger";
    } else {
        badge.innerText = "TRANSACTION LEGITIMATE";
        badge.className = "badge badge-success";
        bar.className = "progress-fill bg-success";
    }
}
```

### 10.7 How to Run & Test
Open `04_Manjunath_Halasagi_Frontend/index.html` directly in your browser:
```powershell
Start-Process "04_Manjunath_Halasagi_Frontend\index.html"
```

### 10.8 Common Beginner Mistakes & Troubleshooting
- ❌ **Mistake:** Making users type 28 PCA numbers by hand. (Examiners will get bored!).  
  🔧 **Fix:** Provide the one-click Autofill buttons.
- ❌ **Mistake:** Forgetting to convert form string values to `parseFloat()`.  
  🔧 **Fix:** Always wrap values in `parseFloat()` before sending them in JSON.
- ❌ **Mistake:** Waiting for the backend before building the UI.  
  🔧 **Fix:** Test with mock responses to verify animations and layout first.

### 10.9 Manju's Completion Checklist
- [ ] Dark-theme layout styled with responsive CSS.
- [ ] Stat summary cards and risk alert badges created.
- [ ] Single transaction form with Autofill buttons implemented.
- [ ] Live probability gauge and risk verdict card verified.
- [ ] Batch CSV upload area designed.
- [ ] JavaScript `fetch()` calls connected to Sumedha's Flask API.
- [ ] Frontend tested with Shweta for UI bug verification.

---

## 11. Complete System Architecture

### 11.1 End-to-End Mermaid Workflow Diagram

```mermaid
flowchart TD
    subgraph Client ["Frontend (Manjunath)"]
        UI["Web Dashboard (index.html)"]
        Form["Transaction Input Form"]
        CSV["Batch CSV Upload"]
        Verdict["Risk Badge & Probability Display"]
    end

    subgraph Server ["Backend (Sumedha)"]
        Flask["Flask REST API (app.py)"]
        Validator["Input Validation"]
        Service["ML Service Engine"]
    end

    subgraph ML ["Machine Learning (Satvik)"]
        Scaler["standard_scaler.pkl"]
        Model["logistic_regression.pkl / random_forest.pkl"]
    end

    subgraph Cloud ["Database (Supabase)"]
        Postgres[("transaction_logs Table")]
    end

    Form -->|1. Submit JSON| UI
    CSV -->|1. Submit Batch| UI
    UI -->|2. POST /api/predict/single| Flask
    Flask -->|3. Validate 30 Fields| Validator
    Validator -->|4. Normalized Array| Service
    Service -->|5. Apply Z-score| Scaler
    Scaler -->|6. Scaled Vector| Model
    Model -->|7. Predict Class & Prob| Service
    Service -->|8. Log Result| Postgres
    Service -->|9. JSON Response| Flask
    Flask -->|10. HTTP 200 OK| UI
    UI -->|11. Render Green/Red Verdict| Verdict
```

### 11.2 Architectural Roles Explained in Simple English
1. **Frontend (Manjunath):** Collects the numbers and makes the system visual and interactive.
2. **Backend (Sumedha):** The gatekeeper that ensures inputs are clean, coordinates the ML model, and logs records.
3. **Machine Learning (Satvik):** The mathematical engine that inspects the 30 features and returns the fraud risk score.
4. **Database (Supabase):** The permanent memory that stores transaction logs for banking compliance.
5. **Testing & QA (Shweta):** The quality auditor that tests every connection point to guarantee zero crashes.

---

## 12. Module Handover and Integration

To guarantee that modules connect smoothly without friction:

```
[Satvik]  === (standard_scaler.pkl + logistic_regression.pkl) ===>  [Sumedha]
[Sumedha] === (API Endpoints: http://127.0.0.1:5000/api)     ===>  [Manju]
[Manju]   === (Working Dashboard + Autofill Test Buttons)    ===>  [Shweta]
[Shweta]  === (Test Reports + Bug Fix Requests)              ===>  [All Members]
```

### 12.1 Detailed Handover Contracts
1. **Satvik $\rightarrow$ Sumedha Handover:**
   - Deliverable: `standard_scaler.pkl` in `04_Feature_Scaling/` and `logistic_regression.pkl` in `06_Saved_Models/`.
   - Contract: Input must be a 2D array of shape `(1, 30)` with features in exact order: `Time`, `V1`..`V28`, `Amount`.
2. **Sumedha $\rightarrow$ Manju Handover:**
   - Deliverable: Base URL `http://127.0.0.1:5000/api` with endpoints `/predict/single` and `/predict/batch`.
   - Contract: Response will always be JSON containing `is_fraud` (boolean), `fraud_probability` (float), and `risk_level` (string).
3. **Manju $\rightarrow$ Shweta Handover:**
   - Deliverable: Functional `index.html` with working Autofill buttons.
   - Contract: UI must display clear error messages if the backend is down or returns `400`.
4. **Shweta $\rightarrow$ Team Handover:**
   - Deliverable: Logged defect reports in `bug_reports.md` with exact input payloads so developers can fix them immediately.

---

## 13. GitHub Collaboration Guide

**Our Private Repository:** `https://github.com/satvikklkrn/FraudSheldAI`

### 13.1 Strict Security Rule (Never Commit These!)
The following files must **NEVER** be committed to GitHub:
- ❌ `.venv/` (Machine-specific Python binaries).
- ❌ `05_Common_Project_Resources/Datasets/CreditCard.csv` (143.84 MB exceeds GitHub's 100 MB limit!).
- ❌ `.env` (Contains private database passwords).

*(All of these are already protected inside our `.gitignore` file).*

### 13.2 Initial Setup for Every Member (Windows PowerShell)

#### Step 1: Accept the GitHub Invitation
Check your email, click the invite link from Satvik, and accept access to `FraudSheldAI`.

#### Step 2: Clone the Repository
Open Windows PowerShell and clone the project:
```powershell
cd "D:\A. ZProjects"
git clone https://github.com/satvikklkrn/FraudSheldAI.git "FraudShield AI"
cd "FraudShield AI"
```

#### Step 3: Set Up Your Local Python Virtual Environment
Each member creates their own private `.venv` locally:
```powershell
# Create .venv
python -m venv .venv

# Activate .venv
.\.venv\Scripts\activate

# Install required packages
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

#### Step 4: Download the Dataset Locally
Download `creditcard.csv` from [Kaggle](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud) and place it into:  
`05_Common_Project_Resources/Datasets/CreditCard.csv`.

### 13.3 Daily Branching & Commit Workflow

Every member works on their own branch:
- Satvik: `feature/ml-development`
- Sumedha: `feature/backend-api`
- Shweta: `feature/testing-docs`
- Manju: `feature/frontend-dashboard`

```powershell
# 1. Always start by pulling the latest main branch
git checkout main
git pull origin main

# 2. Switch to your feature branch (Example for Sumedha)
git checkout -b feature/backend-api

# 3. Work ONLY inside your assigned folder!
# (Make edits, write code)

# 4. Check what you changed
git status

# 5. Stage only your folder
git add 02_Sumedha_Kulkarni_Backend/

# 6. Commit with a clear message
git commit -m "feat(backend): implement /api/predict/single endpoint"

# 7. Push your branch to GitHub
git push -u origin feature/backend-api
```

### 13.4 Creating a Pull Request (PR)
1. Go to `https://github.com/satvikklkrn/FraudSheldAI` in your browser.
2. Click **"Compare & pull request"**.
3. Add a short summary of what you built.
4. Notify Satvik to review and merge into `main`.

---

## 14. Development Milestones

We use practical milestone-based progress instead of stressful calendar deadlines:

### Milestone 1: Environment & Module Setup (Completed ✅)
- **Responsible:** All members
- **Tasks:** Project folders established, Kaggle dataset acquired, `.venv` created, baseline loader and scaler generated.
- **Criteria:** All 4 team members have access to the repository and virtual environment.

### Milestone 2: Independent Module Development (Current Phase ⏳)
- **Responsible:**
  - Satvik: Implement Random Forest model (`random_forest.py`).
  - Sumedha: Build Flask server (`app.py`) and ML service (`ml_service.py`).
  - Manju: Build HTML5/CSS3 dashboard layout (`index.html`).
  - Shweta: Draft test cases matrix (`functional_test_cases.md`).
- **Criteria:** Each module can be executed independently.

### Milestone 3: Individual Module Testing
- **Responsible:** Shweta + Individual Developers
- **Tasks:** Sumedha tests API with Postman; Manju tests UI with mock data; Satvik tests model reload with joblib.
- **Criteria:** Zero syntax errors and zero unhandled exceptions.

### Milestone 4: Backend & Frontend Integration
- **Responsible:** Sumedha & Manju
- **Tasks:** Connect Manju's `fetch()` calls to Sumedha's running Flask server (`http://127.0.0.1:5000`).
- **Criteria:** Clicking "Analyze" on the web page updates the risk badge with real API data.

### Milestone 5: Database & Audit Logging Integration
- **Responsible:** Sumedha
- **Tasks:** Connect Supabase PostgreSQL and insert transaction rows for every prediction.
- **Criteria:** Rows verified in the Supabase web table editor.

### Milestone 6: End-to-End QA Testing & Defect Resolution
- **Responsible:** Shweta (Lead) + All Members
- **Tasks:** Execute all 15+ test cases, log bugs in `bug_reports.md`, verify fixes.
- **Criteria:** All test cases show **PASS**.

### Milestone 7: Final Academic Report & Presentation Demo
- **Responsible:** Shweta & Satvik (Report) + All Members (Demo)
- **Tasks:** Compile final project report, capture architecture screenshots, rehearse live demo.
- **Criteria:** Flawless live demo execution and printed project report.

---

## 15. Individual Learning Roadmaps

### 15.1 Satvik (Machine Learning Roadmap)
1. **Week 1 (Core):** Slicing 2D NumPy arrays, understanding `X` and `y`, `StandardScaler` mechanics.
2. **Week 2 (Models):** Decision trees, Random Forest hyperparameters (`n_estimators=100`, `max_depth=10`), Isolation Forest.
3. **Week 3 (Evaluation):** Confusion matrices, Recall vs Precision trade-offs, plotting Precision-Recall curves.

### 15.2 Sumedha (Backend Roadmap)
1. **Week 1 (Core):** Python dictionaries, reading JSON, writing basic Flask routes with `@app.route()`.
2. **Week 2 (APIs):** HTTP status codes (`200`, `400`), `flask_cors`, loading models with `joblib.load()`.
3. **Week 3 (Database):** Basic SQL (`CREATE TABLE`, `INSERT INTO`), connecting to Supabase via connection URI.

### 15.3 Shweta (Testing & Documentation Roadmap)
1. **Week 1 (Core):** Software testing concepts (Positive, Negative, Boundary testing), writing test cases.
2. **Week 2 (API Testing):** Installing Postman, setting headers (`application/json`), sending `POST` requests.
3. **Week 3 (Documentation):** Academic report writing, documenting ML metrics, preparing presentation slides.

### 15.4 Manjunath (Frontend Roadmap)
1. **Week 1 (Core):** Semantic HTML5 form tags, modern CSS Flexbox and Grid, dark-theme styling.
2. **Week 2 (JavaScript):** Selecting DOM elements (`getElementById`), handling button clicks, updating CSS classes.
3. **Week 3 (Integration):** JavaScript `async / await`, calling `fetch("http://127.0.0.1:5000/api/...")`, rendering progress bars.

---

## 16. Team Communication Guidelines

1. **Daily Standup Check-in (5 Minutes):** Share three simple answers on WhatsApp/Discord:
   - What did I complete yesterday?
   - What will I work on today?
   - Am I blocked by anything?
2. **Early Blocker Escalation:** If you encounter an error and cannot solve it in 30 minutes, message the team immediately. Never suffer in silence!
3. **Zero Overwrite Rule:** Never edit code inside another member's folder without their explicit permission.
4. **Pre-Demo Rehearsal:** Run the live demo together at least three times before presenting to college examiners.

---

## 17. Final Project Completion Checklist

- [x] Project folders established with isolated member domains.
- [x] Dataset acquired and verified (284,807 transactions).
- [x] Stratified 80/20 train/test split completed.
- [x] `StandardScaler` fitted and saved as `standard_scaler.pkl`.
- [x] Baseline Logistic Regression model trained and saved as `logistic_regression.pkl`.
- [x] `.gitignore` and `.env.example` secured for GitHub collaboration.
- [ ] Random Forest model trained and saved (`random_forest.pkl`).
- [ ] Model evaluation comparison completed (Confusion Matrix & PR-AUC).
- [ ] Flask REST API created (`app.py`) with `/predict/single` and `/predict/batch`.
- [ ] Supabase PostgreSQL table connected and logging verified.
- [ ] Dark-themed dashboard built (`index.html`) with Autofill buttons.
- [ ] Frontend connected to Flask API via `fetch()`.
- [ ] All QA test cases executed with test logs and bug fixes verified.
- [ ] Academic college project report compiled and reviewed.
- [ ] Final live demo rehearsed and approved by team.

---

## 18. Glossary of Technical Terms

- **Class Imbalance:** When one category vastly outnumbers another (e.g., 99.827% legitimate vs 0.173% fraud).
- **Stratified Split:** Dividing data while strictly preserving the exact percentage of fraud in both training and testing sets.
- **StandardScaler (Z-Score):** Normalizing numbers by subtracting the mean and dividing by the standard deviation ($z = \frac{x - \mu}{\sigma}$).
- **Data Leakage:** Accidentally letting test data influence training (e.g., fitting the scaler on test samples).
- **Recall (Sensitivity):** The percentage of actual fraud transactions that the model successfully catches.
- **Precision:** The percentage of transactions flagged as fraud that were truly fraudulent.
- **PR-AUC:** Precision-Recall Area Under the Curve; the most reliable performance metric for imbalanced data.
- **REST API:** A standardized way for web applications to send and receive data over HTTP using JSON.
- **CORS:** A security mechanism in web browsers; `flask_cors` allows your frontend to call your backend.
- **Joblib:** A Python library optimized for fast saving and loading of machine learning models to disk.
- **Supabase:** An open-source cloud database platform built on PostgreSQL.

