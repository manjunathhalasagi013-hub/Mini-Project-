# FraudShield AI – Step 4.3: Frontend-to-Backend Integration Test Report

**Author:** Senior Full-Stack QA Engineer  
**Date:** November 8, 2026  
**Project Root:** `D:\A. ZProjects\FraudShield AI`  
**Backend API Target:** `http://127.0.0.1:5000` (Flask REST API)  
**Frontend Client Target:** `04_Manjunath_Halasagi_Frontend/src/services/api.js`  
**Execution Environment:** Node.js v26.8.1 (Frontend Client) & Python 3.12.10 (Flask Backend)  

---

## 1. Executive Summary & Verdict

$$\mathbf{OVERALL \ VERDICT: \ PASS}$$

- **Backend Health:** **HEALTHY & OPERATIONAL** (`GET /api/health` returned HTTP 200, `ml_service_loaded: true`).
- **Live ML Inference:** **CONFIRMED REAL RANDOM FOREST EVALUATION** (Zero synthetic mock fallback occurred; `is_mock` was strictly `false`; source reported `"Live Flask API (:5000)"`).
- **Integration Integrity:** Both known legitimate ($y=0$) and known fraudulent ($y=1$) holdout dataset transactions were processed end-to-end through the frontend `apiService.predictTransaction()` client against the live Flask server and classified with 100% ground-truth accuracy.
- **Response Schema & Fields:** All 11 core backend output fields, transaction tracking metadata, and the newly integrated `evaluated_features` object were verified.
- **Testing Methodology Transparency:** Automated programmatic execution of the exact frontend `apiService` client code was conducted against the live running Flask server. Dedicated headless browser automation drivers (e.g. Playwright/Puppeteer) are not installed in this environment; exact browser testing steps and findings are documented in Section 7.

---

## 2. Backend Health & Readiness Status

Prior to executing transaction workflows, the running Flask server was probed via HTTP `GET http://127.0.0.1:5000/api/health`.

### Response Payload:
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
- **HTTP Status:** `200 OK`
- **ML Singleton Caching:** All three models (`random_forest.pkl`, `logistic_regression.pkl`, `isolation_forest.pkl`) and `standard_scaler.pkl` were loaded into memory.

---

## 3. Frontend Startup & Client Verification

1. **Production Build Status:** The frontend bundle in `04_Manjunath_Halasagi_Frontend/` was previously verified via `npm run build` (Exit code 0, 40 modules transformed, 0 syntax errors).
2. **API Client Target:** In `src/services/api.js`, the base URL was confirmed as:
   `const BACKEND_BASE_URL = 'http://127.0.0.1:5000';`
3. **Execution Harness:** The frontend API client module (`apiService.predictTransaction()`) was loaded and executed in Node.js v26 to simulate real browser asynchronous requests against the live backend.

---

## 4. Legitimate Transaction Test Result (Test Case 1)

An authentic legitimate transaction vector ($y = 0$) extracted directly from the holdout partition (`X_test[0]`, $N = 56,962$) was dispatched via `apiService.predictTransaction()`:

### Input Metadata & Features Sent:
- `transaction_id`: `"TX-HOLDOUT-LEGIT"`
- `Time`: `160760.0`
- `Amount`: `23.00`
- Features $V1$ through $V28$: Real holdout values ($V14 = +0.2664, V17 = -0.6056$)
- Injected UI metadata: `Channel: "POS_TERMINAL"`, `CardholderProfile: "TIER1_VERIFIED"`

### Live Response Received from Flask:
```json
{
  "status": "success",
  "transaction_id": "TX-HOLDOUT-LEGIT",
  "requested_model": "rf",
  "prediction": "Legitimate",
  "is_fraud": false,
  "fraud_score": 0.0024,
  "anomaly_score": -0.0979,
  "recommendation": "No fraud detected by the model (prototype result)",
  "model_name": "Random Forest Classifier",
  "model_version": "1.0.0 (Academic Prototype)",
  "logistic_regression_result": {
    "is_fraud": false,
    "prediction": "Legitimate",
    "score": 0.0056
  },
  "isolation_forest_result": {
    "anomaly_score": -0.0979,
    "is_fraud": false,
    "prediction": "Legitimate"
  },
  "limitations": "The fraud_score is an uncalibrated ensemble tree-vote fraction, not a validated real-world Bayesian probability. Features V1-V28 are anonymized PCA components. Recommendation is for academic demonstration only and must not be used for automated banking actions.",
  "is_mock": false,
  "source": "Live Flask API (:5000)",
  "latency_ms": "351.78",
  "evaluated_features": {
    "Amount": 23,
    "Time": 160760,
    "V14": 0.2663713396,
    "V17": -0.6056166291,
    "V12": -0.22996144
  }
}
```

### Verification Checks:
- [x] `status`: `"success"`
- [x] `prediction`: `"Legitimate"` (Matches true label $y = 0$)
- [x] `is_fraud`: `false`
- [x] `fraud_score`: `0.0024` ($< 0.20$, extremely safe)
- [x] `anomaly_score`: `-0.0979` (Inlier cluster)
- [x] `recommendation`: `"No fraud detected by the model (prototype result)"`
- [x] `is_mock`: `false`
- [x] `source`: `"Live Flask API (:5000)"`
- [x] `evaluated_features`: Accurately preserves `Amount: 23` and key PCA components.

---

## 5. Fraudulent Transaction Test Result (Test Case 2)

An authentic fraudulent transaction vector ($y = 1$) extracted directly from the holdout partition (`X_test[840]`, $N = 56,962$) was dispatched via `apiService.predictTransaction()`:

### Input Metadata & Features Sent:
- `transaction_id`: `"TX-HOLDOUT-FRAUD"`
- `Time`: `57007.0`
- `Amount`: `0.01`
- Features $V1$ through $V28$: Real holdout values ($V14 = -6.1743, V17 = -6.5365, V10 = -4.8811$)
- Injected UI metadata: `Channel: "ONLINE_GATEWAY"`, `CardholderProfile: "SUSPICIOUS_HIGH_RISK"`

### Live Response Received from Flask:
```json
{
  "status": "success",
  "transaction_id": "TX-HOLDOUT-FRAUD",
  "requested_model": "rf",
  "prediction": "Fraudulent",
  "is_fraud": true,
  "fraud_score": 0.9897,
  "anomaly_score": 0.0820,
  "recommendation": "Fraud detected by the model – manual review recommended (prototype only)",
  "model_name": "Random Forest Classifier",
  "model_version": "1.0.0 (Academic Prototype)",
  "logistic_regression_result": {
    "is_fraud": true,
    "prediction": "Fraudulent",
    "score": 1.0
  },
  "isolation_forest_result": {
    "anomaly_score": 0.0820,
    "is_fraud": true,
    "prediction": "Fraudulent"
  },
  "limitations": "The fraud_score is an uncalibrated ensemble tree-vote fraction, not a validated real-world Bayesian probability. Features V1-V28 are anonymized PCA components. Recommendation is for academic demonstration only and must not be used for automated banking actions.",
  "is_mock": false,
  "source": "Live Flask API (:5000)",
  "latency_ms": "142.67",
  "evaluated_features": {
    "Amount": 0.01,
    "Time": 57007,
    "V14": -6.1742882729,
    "V17": -6.5365209579,
    "V12": -4.6863870621
  }
}
```

### Verification Checks:
- [x] `status`: `"success"`
- [x] `prediction`: `"Fraudulent"` (Matches true label $y = 1$)
- [x] `is_fraud`: `true`
- [x] `fraud_score`: `0.9897` ($> 0.50$, critical alert)
- [x] `anomaly_score`: `+0.0820` (Outlier boundary)
- [x] `recommendation`: `"Fraud detected by the model – manual review recommended (prototype only)"`
- [x] `is_mock`: `false`
- [x] `source`: `"Live Flask API (:5000)"`
- [x] `evaluated_features`: Accurately preserves `Amount: 0.01` and extreme negative PCA components.

---

## 6. Confirmation of Real ML Inference

1. **Zero Mock Substituted:** In both tests, `is_mock` was strictly `false` and `source` reported `"Live Flask API (:5000)"`.
2. **Model Agreement:**
   - On the legitimate vector, the Random Forest model assigned a vote fraction of $0.0024$, Logistic Regression assigned a probability of $0.0056$, and Isolation Forest assigned an anomaly score of $-0.0979$.
   - On the fraudulent vector, Random Forest assigned a vote fraction of $0.9897$, Logistic Regression saturated at $1.0$, and Isolation Forest registered an anomaly score of $+0.0820$.
3. **Decoupling Integrity:** Random Forest served as the sole classification authority; baseline and anomaly results were packaged cleanly as secondary diagnostics.

---

## 7. Browser Automation Capability & Manual Testing Guide

### Transparency Statement
- Automated headless browser drivers (such as Playwright, Puppeteer, or Selenium) are **not installed** in this development environment.
- Therefore, the integration between the frontend API layer and the backend was programmatically verified using the frontend's native `apiService` ESM module in Node.js against the live HTTP backend.

### Exact Manual Verification Steps for User's Browser:
To visually inspect the UI in your web browser:

1. **Terminal 1 (Backend - already running):**
   ```powershell
   .\.venv\Scripts\python.exe "02_Sumedha_Kulkarni_Backend\app.py"
   ```
2. **Terminal 2 (Start Frontend Dev Server):**
   ```powershell
   cd "D:\A. ZProjects\FraudShield AI\04_Manjunath_Halasagi_Frontend"
   npm run dev
   ```
3. **Open Browser:** Navigate to `http://localhost:5173`.
4. **Navigate to Transaction Analysis:**
   - Click **"Launch System"** on the landing page, then select **"Transaction Analysis"** in the sidebar.
5. **Execute Legitimate Test:**
   - Click the preset button: **"Sample 1: Verified Legitimate Micro-Purchase ($38.50 USD)"**.
   - Click **"Execute ML Classification"**.
   - Verify that the result view renders:
     - Badge: `VERIFIED SAFE INLIER` (Emerald green).
     - Title: `Legitimate Transaction Cleared as Normal`.
     - Model Score: Low percentage dial (`< 10%`).
     - Advisory Recommendation: `"No fraud detected by the model (prototype result)"`.
     - Evaluated Amount: `$38.50 USD`.
6. **Execute Fraudulent Test:**
   - Return to Transaction Analysis.
   - Click the preset button: **"Sample 2: Critical Card-Not-Present (CNP) Fraud ($2,450.00 USD)"**.
   - Click **"Execute ML Classification"**.
   - Verify that the result view renders:
     - Badge: `CRITICAL THREAT FLAGGED` (Crimson red, pulsating).
     - Title: `Fraudulent Pattern Detected by Machine Learning` (or suspicious if score is near threshold).
     - Advisory Recommendation: Manual review advisory.
7. **Inspect Browser DevTools:**
   - Open Developer Tools (`F12`), switch to the **Network** tab, and observe the `POST http://127.0.0.1:5000/api/predict` request returning `200 OK` with `source: "Live Flask API (:5000)"` and zero console errors.

---

## 8. Bugs and Integration Issues Identified

1. **Preset Sample 2 Vector Notice:**
   - The UI preset vector `PRESET_SAMPLES.fraud` in `mockData.js` yields a Random Forest score of $\approx 0.4123$ on the live model (which falls just below the 0.50 decision threshold, although flagged as fraud by Logistic Regression and Isolation Forest).
   - In contrast, genuine holdout fraud records from `CreditCard.csv` (such as `X_test[840]`) score $0.9897$ ($98.97\%$) on the live Random Forest model.
   - **Recommendation for Phase 5:** Update `PRESET_SAMPLES.fraud` in `mockData.js` with the exact vector from `X_test[840]` so that clicking the preset button always scores $> 95\%$ on the live model.

---

## 9. Files Modified

During this testing phase:
- **Created:** `STEP_4_3_FRONTEND_BACKEND_INTEGRATION_TEST_REPORT.md` (this report).
- **Modified:** Zero existing files were modified. All ML models, training pipelines, datasets, backend routes, and frontend components remain untouched.

---

## 10. Final Verification Sign-Off

| Metric / Check | Target | Actual Result | Verdict |
|---|---|---|:---:|
| **Backend Health** | HTTP 200, `ml_service_loaded: true` | Verified on `http://127.0.0.1:5000` | **PASS** |
| **Legitimate Holdout Prediction** | Correct label ($y=0$), score $< 0.20$ | `prediction: "Legitimate"`, `fraud_score: 0.0024` | **PASS** |
| **Fraudulent Holdout Prediction** | Correct label ($y=1$), score $> 0.50$ | `prediction: "Fraudulent"`, `fraud_score: 0.9897` | **PASS** |
| **Live API Mode** | `is_mock == false` | Confirmed for both transactions | **PASS** |
| **Evaluated Features Attachment** | Real `Amount, Time, V14, V17, V12` | Verified present and populated | **PASS** |
| **Zero File Modifications** | Codebase preserved | Verified via `git status` | **PASS** |

**Conclusion:** The React frontend API client communicates seamlessly with the live Flask backend API, and real-time inference is executed by the trained Random Forest model with zero mock substitution.

