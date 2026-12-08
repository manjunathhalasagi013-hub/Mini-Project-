# FraudShield AI – Smart Financial Scam & Transaction Detection System

A machine learning-driven web application designed to detect fraudulent financial transactions in real time, preventing financial scams and safeguarding electronic transactions.

---

## 📌 Project Overview

With the rapid expansion of digital banking and cashless transactions, financial fraud has become increasingly sophisticated. **FraudShield AI** is a collaborative college mini-project aimed at developing an intelligent transaction risk scoring and detection system.

The core system analyzes anonymized transaction features (PCA components $V_1$–$V_{28}$, transaction amount, and time) to flag fraudulent patterns with high sensitivity, addressing the extreme class imbalance prevalent in real-world payment data.

---

## 👥 Team Roles & Responsibilities

| Team Member | Role | Core Responsibilities |
|---|---|---|
| **Satvik Kulkarni** | **ML Coordinator** | Machine Learning architecture, dataset preparation, feature scaling, model training (Logistic Regression, Random Forest, Isolation Forest), and coordinator of the ML pipeline. |
| **Sumedha Kulkarni** | **Backend Developer** | Python Flask REST API development, routing, database schema, transaction validation endpoints, and ML model serving. |
| **Shweta Metagudda** | **Testing & Documentation** | Unit testing, integration test cases, API testing, performance reports, system verification, and academic documentation. |
| **Manjunath Halasagi** | **Frontend Developer** | Responsive UI design, transaction input portal, real-time risk dashboards, fraud alert modals, and frontend API integration using HTML5, CSS3, and JavaScript. |

---

## 📂 Project Folder Structure

```text
FraudShield AI/
│
├── .gitignore                                  # Git exclusion rules (venv, dataset, cache)
├── .env.example                                # Template for environment variables
├── requirements.txt                            # Complete Python dependency specifications
├── README.md                                   # Project documentation and setup guide
│
├── 01_Satvik_Kulkarni_ML_Coordinator/          # Machine Learning Subsystem
│   ├── 01_Dataset_Notes/                       # Dataset inspection & loader (dataset_loading.py)
│   ├── 02_ML_Notebooks/                        # Exploratory data analysis notebooks
│   ├── 03_Data_Preprocessing/                  # Stratified 80/20 train/test split (data_preprocessing.py)
│   ├── 04_Feature_Scaling/                     # StandardScaler & standard_scaler.pkl (feature_scaling.py)
│   ├── 04_Model_Training/                      # Model training scripts (logistic_regression.py)
│   ├── 05_Model_Evaluation/                    # Evaluation metrics, confusion matrix, ROC-PR curves
│   ├── 06_Saved_Models/                        # Serialized production models (logistic_regression.pkl)
│   └── 07_ML_Documentation/                    # Algorithmic notes, trade-off analysis, technical docs
│
├── 02_Sumedha_Kulkarni_Backend/                # Python Flask REST API & Database
│   └── (Flask routes, DB models, inference API)
│
├── 03_Shweta_Metagudda_Testing_Documentation/  # Testing Suite & Reports
│   └── (Unit tests, API tests, verification logs, project reports)
│
├── 04_Manjunath_Halasagi_Frontend/             # Web Interface & Dashboards
│   └── (HTML, CSS, JavaScript, responsive risk visualizers)
│
└── 05_Common_Project_Resources/                # Shared Resources & Datasets
    └── Datasets/                               # Local storage for CreditCard.csv (Excluded from Git)
```

---

## 📊 Dataset Information

- **Primary Dataset:** Credit Card Fraud Detection Dataset (ULB)
- **Source:** [Kaggle MLG-ULB Credit Card Fraud Dataset](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud)
- **Dimensions:** 284,807 transactions, 31 columns (`Time`, `V1`–`V28`, `Amount`, `Class`).
- **Class Distribution:**
  - Legitimate (`Class = 0`): **284,315** (99.827%)
  - Fraudulent (`Class = 1`): **492** (0.173%)
- **Storage Rule:** Because `CreditCard.csv` is ~143.8 MB, it exceeds GitHub's 100 MB file limit and is excluded from Git via `.gitignore`. Each team member must download the CSV from Kaggle and place it in `05_Common_Project_Resources/Datasets/CreditCard.csv`.

---

## ⚙️ Quickstart & Local Setup Guide

Follow these steps to set up the project on your local machine:

### 1. Clone the Repository
```bash
git clone <repository-url>
cd "FraudShield AI"
```

### 2. Set Up Python Virtual Environment
Ensure you have **Python 3.12** installed.

```bash
# Windows
python -m venv .venv
.\.venv\Scripts\activate

# macOS / Linux
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables
Copy `.env.example` to create your local `.env`:
```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

### 5. Download the Dataset
1. Download `creditcard.csv` from [Kaggle](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud).
2. Save or rename the file to:  
   `05_Common_Project_Resources/Datasets/CreditCard.csv`

### 6. Run the Machine Learning Pipeline
To verify and run the existing pipeline:

```bash
# 1. Test dataset loading
python "01_Satvik_Kulkarni_ML_Coordinator/01_Dataset_Notes/dataset_loading.py"

# 2. Test data preprocessing & stratified split
python "01_Satvik_Kulkarni_ML_Coordinator/03_Data_Preprocessing/data_preprocessing.py"

# 3. Test feature scaling
python "01_Satvik_Kulkarni_ML_Coordinator/04_Feature_Scaling/feature_scaling.py"

# 4. Train baseline Logistic Regression model
python "01_Satvik_Kulkarni_ML_Coordinator/04_Model_Training/logistic_regression.py"
```

---

## 🧠 Machine Learning Architecture & Current Status

- **Data Loading:** Memory-optimized reader via Python `csv` + `NumPy` (`float32` features, `int8` target, ~33 MB RAM footprint).
- **Stratified Split:** 80% train (227,845 rows, 394 frauds) / 20% test (56,962 rows, 98 frauds) with `random_state=42`.
- **Feature Scaling:** `StandardScaler` fitted strictly on `X_train` and saved as `standard_scaler.pkl`.
- **Baseline Classifier:** `LogisticRegression` with `class_weight='balanced'`, converged in 41 iterations and saved as `logistic_regression.pkl`.
- **Next Planned Models:** Random Forest Classifier and Isolation Forest anomaly detection.

---

## 🔒 Security Best Practices

1. Never commit `.env` or sensitive API keys/passwords to version control.
2. Large datasets (`CreditCard.csv`) must never be committed to Git; keep them in the gitignored directory.
3. Keep the `.venv` directory local; always use `requirements.txt` to sync environments across teammates.

