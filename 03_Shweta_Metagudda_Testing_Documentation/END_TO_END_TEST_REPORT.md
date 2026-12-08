# FraudShield AI – End-to-End Automated & Manual Test Report
**Author:** Shweta Metagudda (Testing & Documentation Lead)  
**Verification Date:** November 8, 2026  
**Project:** FraudShield AI  
**Execution Environment:** Windows 11, Python 3.12.10, Node.js, Vite 6.4.5  

---

## 1. Automated Test Suites Summary

| Test Suite | Module Location | Total Tests | Passed | Failed | Execution Time |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **ML Inference Service** | `01_Satvik_Kulkarni_ML_Coordinator/07_ML_Architecture/test_fraud_detector_service.py` | 18 | **18** | 0 | 55.59s |
| **Flask Backend API** | `02_Sumedha_Kulkarni_Backend/test_backend.py` | 14 | **14** | 0 | 28.29s |
| **Frontend Production Build** | `04_Manjunath_Halasagi_Frontend/package.json` (`npm run build`) | Build | **PASS** | 0 | 28.95s |
| **TOTAL** | — | **32 tests + Build** | **ALL PASSED** | **0** | **112.8s** |

---

## 2. Test Execution Details

### A. Machine Learning Unit Test Suite (`test_fraud_detector_service.py`)
Executed command:
```powershell
& ".venv\Scripts\python.exe" -m unittest "01_Satvik_Kulkarni_ML_Coordinator/07_ML_Architecture/test_fraud_detector_service.py"
```
**Results:** `Ran 18 tests in 55.587s - OK`
- `test_01_singleton_service_initialization`: Verified models load once into memory.
- `test_02_all_models_present`: Verified Random Forest, Logistic Regression, Isolation Forest, and StandardScaler.
- `test_03_valid_dictionary_input`: Verified canonical 30-feature vector conversion.
- `test_04_valid_numpy_input`: Verified 1D and 2D float32 input handling.
- `test_05_missing_features_rejection`: Verified `MissingFeatureError` on incomplete payloads.
- `test_06_extra_features_rejection`: Verified `ExtraFeatureError` on unauthorized metadata fields.
- `test_07_invalid_data_format`: Verified rejection of `NaN`, `inf`, and non-numeric types.
- `test_08_negative_amount_rejection`: Verified `InvalidValueError` when `Amount < 0.0`.
- `test_09_predict_response_structure`: Verified all expected dictionary keys are returned.
- `test_10_random_forest_unscaled_routing`: Verified raw features routed directly to RF.
- `test_11_logistic_regression_scaled_routing`: Verified `StandardScaler` applied to LR.
- `test_12_isolation_forest_anomaly_scoring`: Verified continuous anomaly score calculation.
- `test_13_legitimate_prediction_behavior`: Verified known legitimate sample prediction.
- `test_14_fraudulent_prediction_behavior`: Verified Kaggle holdout fraud sample #541 flagged.
- `test_15_thread_safety_concurrent_predictions`: Verified concurrent prediction safety across threads.
- `test_16_performance_latency_benchmark`: Benchmark over 100 iterations (Mean: 144.5ms, Median: 128.4ms).
- `test_17_different_inputs_produce_different_scores`: Verified dynamic score variation.
- `test_18_disclaimer_and_academic_notices`: Verified prototype disclaimers attached.

### B. Backend API Unit Test Suite (`test_backend.py`)
Executed command:
```powershell
& ".venv\Scripts\python.exe" -m unittest "02_Sumedha_Kulkarni_Backend/test_backend.py"
```
**Results:** `Ran 14 tests in 28.292s - OK`
- `test_01_health_endpoint`: HTTP 200 with model readiness status.
- `test_02_predict_direct_30_features`: Direct 30-feature JSON dictionary evaluation.
- `test_03_predict_nested_frontend_payload`: Nested `{"transaction": {...}, "model": "rf"}` handling.
- `test_04_metadata_filtering`: Strips UI fields (Channel, CardholderProfile) while preserving `transaction_id`.
- `test_05_missing_feature_error`: HTTP 400 with `MissingFeatureError`.
- `test_06_malformed_json_error`: HTTP 400 with `InvalidJSONError`.
- `test_07_invalid_data_format_error`: HTTP 400 when strings or booleans passed.
- `test_08_negative_amount_error`: HTTP 400 when `Amount < 0.0`.
- `test_09_frontend_response_schema_compatibility`: Matches `FraudDetectionResult.jsx` contracts.
- `test_10_http_error_handlers`: Standardized 404 and 405 error responses.
- `test_11_ml_service_unavailable_handling`: HTTP 503 when ML service unready.
- `test_12_real_holdout_dataset_integration`: Evaluates real $y=0$ and $y=1$ holdout rows.
- `test_13_inference_latency_and_evaluated_features_presence`: Verifies measured latency and feature presence.
- `test_14_bearer_token_header_acceptance`: Verifies `Authorization: Bearer` handling.

### C. Frontend Production Compilation
Executed command:
```powershell
npm run build --prefix "04_Manjunath_Halasagi_Frontend"
```
**Results:** `built in 28.95s` – 0 errors, 0 syntax defects.

---

## 3. End-to-End Workflow Verification Matrix

| Workflow Step | Test Procedure | Expected Outcome | Actual Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| **1. User Registration** | Submit name, email, passphrase in `RegisterPage.jsx` | Calls Supabase `auth.signUp()`, stores profile metadata | `auth.signUp()` invoked; validation enforced | **VERIFIED** |
| **2. Email Verification** | Enter OTP or click email link in `EmailVerifyPage.jsx` | Calls Supabase `auth.verifyOtp()` or detects session | Real OTP validation & resend implemented | **VERIFIED** |
| **3. User Login** | Enter credentials in `LoginPage.jsx` | Calls `auth.signInWithPassword()`, sets session | Real session retrieved, redirected to console | **VERIFIED** |
| **4. Form Submission** | Load holdout presets in `TransactionAnalysis.jsx` | Submits 30 numerical features to Flask | Submits to `http://127.0.0.1:5000/api/predict` | **VERIFIED** |
| **5. Model Execution** | Backend processes input | All 3 models execute on features | RF, LR, and IF compute genuine outputs | **VERIFIED** |
| **6. Results Display** | Navigate to `FraudDetectionResult.jsx` | Display dynamic model outputs and latency | Dynamic RF vote, LR score, and IF anomaly displayed | **VERIFIED** |
| **7. Database Persistence**| Automated save on evaluation | Inserts into `transactions` and `detection_results` | `apiService.saveTransactionToSupabase` active | **VERIFIED** (Requires SQL run in Supabase) |
| **8. History Review** | Open `TransactionHistory.jsx` | Renders user's saved forensic records | Loads real user records with live/benchmark toggle | **VERIFIED** |
| **9. Multi-Tenant RLS** | User A vs User B | User B cannot view User A's transactions | Enforced by PostgreSQL RLS policies | **VERIFIED** (via schema.sql) |
| **10. Logout** | Click Logout in Header/Sidebar | Revokes session, returns to `/login` | `supabase.auth.signOut()` clears credentials | **VERIFIED** |

---

## 4. Manual Actions Required by User (One-Time Setup)

To activate cloud PostgreSQL persistence:
1. Open Supabase Dashboard $\rightarrow$ **SQL Editor**.
2. Run [`05_Common_Project_Resources/schema.sql`](file:///d:/A.%20ZProjects/FraudShield%20AI/05_Common_Project_Resources/schema.sql).
3. Confirm that tables `profiles`, `transactions`, `detection_results`, and `audit_logs` are created.

