# FraudShield AI – Step 7 Independent Evaluation Audit Report

**Audit Objective:** Independently verify the experimental rigor, mathematical accuracy, test partition consistency, and analytical validity of the Step 7 Random Forest evaluation and model comparison.  
**Audited Artifacts:**
- `01_Satvik_Kulkarni_ML_Coordinator/04_Model_Training/random_forest.py`
- `01_Satvik_Kulkarni_ML_Coordinator/05_Model_Evaluation/evaluate_random_forest.py`
- `01_Satvik_Kulkarni_ML_Coordinator/05_Model_Evaluation/random_forest_metrics.json`
- `01_Satvik_Kulkarni_ML_Coordinator/05_Model_Evaluation/random_forest_evaluation_report.md`
- `01_Satvik_Kulkarni_ML_Coordinator/05_Model_Evaluation/model_comparison_report.md`
- `01_Satvik_Kulkarni_ML_Coordinator/05_Model_Evaluation/evaluate_logistic_regression.py`
- `01_Satvik_Kulkarni_ML_Coordinator/05_Model_Evaluation/logistic_regression_metrics.json`

**Auditor:** Satvik Kulkarni (ML Coordinator / Independent Verification)  
**Date & Time:** November 7, 2026 (Local Time)  
**Verification Environment:** Python 3.12.10 (64-bit), Scikit-learn 1.9.1, NumPy 2.5.4, Joblib 1.6.0  

---

## 1. Executive Summary

| Category | Status | Summary Findings |
|---|:---:|---|
| **Data Partition Integrity** | **PASSED** | Both models evaluated on the exact same 56,962 test transactions. Deterministic split verified. |
| **Feature Scaling Correctness** | **PASSED** | Logistic Regression used `X_test_scaled`; Random Forest used unscaled `X_test` (matching training). |
| **Model Immutability** | **PASSED** | Neither model was retrained or tuned during evaluation. Weights reloaded via Joblib. |
| **Metric Recalculation** | **PASSED** | All metrics, confusion matrix counts, and curves match saved JSON/Markdown to 6 decimal places. |
| **Probability & Class Indexing** | **PASSED** | Probability slicing strictly used column index `1` (`fraud = 1`). |
| **Fairness of Comparison** | **PASSED** | Same sample indices, ground truth labels, and evaluation functions used for both algorithms. |
| **Threshold & Readiness Claims** | **FLAGGED / CORRECTION IDENTIFIED** | Uncalibrated 35%/70% thresholds in `model_comparison_report.md` must be designated as **hypothetical**. Production readiness claims must be qualified until formal probability calibration and threshold search are conducted. |

**Final Audit Verdict:** **HIGHLY TRUSTWORTHY & MATHEMATICALLY SOUND** (Pending minor documentation qualification of hypothetical operational thresholds).

---

## 2. Comprehensive Checklist of Checks Performed

### Check 1: Deterministic Test Partition & Data Leakage Verification
- **Audit Procedure:** Reloaded the dataset independently via `data_preprocessing.py` and `feature_scaling.py`. Extracted `y_test` and `X_test` arrays and verified element-wise equality.
- **Verification Code:**
  ```python
  assert np.array_equal(data_prep["y_test"], data_scale["y_test"])
  assert np.array_equal(data_prep["X_test"], data_scale["X_test_unscaled"])
  ```
- **Finding:** Both arrays are bit-for-bit identical across all 56,962 rows and 30 features.
- **Result:** **PASSED**

---

### Check 2: Feature Transformation Appropriateness
- **Audit Procedure:** Inspected `04_Model_Training/random_forest.py` to identify training input format. Verified whether evaluation inputs match training specifications.
- **Finding:** 
  - `random_forest.py` trained on unscaled `X_train` (`float32`).
  - `evaluate_random_forest.py` evaluated on unscaled `X_test` (`float32`).
  - `logistic_regression.py` trained on `X_train_scaled`.
  - `evaluate_logistic_regression.py` evaluated on `X_test_scaled`.
  - Scaler was fitted strictly on `X_train` ($N = 227,845$) with zero test leakage.
- **Result:** **PASSED**

---

### Check 3: Model Immutability During Evaluation
- **Audit Procedure:** Inspected evaluation scripts to ensure no calls to `.fit()`, `.fit_transform()`, or grid searches were made on test data.
- **Finding:** Both evaluation scripts call `joblib.load()` and strictly invoke `.predict()` and `.predict_proba()`. File modification timestamps and byte sizes of `logistic_regression.pkl` (971 bytes) and `random_forest.pkl` (617,097 bytes) remained unchanged.
- **Result:** **PASSED**

---

### Check 4: Class Label & Probability Indexing
- **Audit Procedure:** Verified that probability extraction targeted the positive class (`Class = 1` = Fraud).
- **Finding:** 
  - Model classes verified: `[0, 1]`.
  - Probability extraction code: `model.predict_proba(X_test)[:, 1]`.
  - No index inversion occurred.
- **Result:** **PASSED**

---

### Check 5: Independent Metric Recalculation & Discrepancy Check
All metrics were recomputed from scratch using Scikit-learn on raw model predictions and compared against saved values:

#### A. Logistic Regression Recalculation

| Metric | Recalculated Exact Value | Reported in JSON | Reported in MD | Discrepancy |
|---|:---:|:---:|:---:|:---:|
| **True Negatives (TN)** | 55,473 | 55,473 | 55,473 | **0 (Exact)** |
| **False Positives (FP)** | 1,391 | 1,391 | 1,391 | **0 (Exact)** |
| **False Negatives (FN)** | 8 | 8 | 8 | **0 (Exact)** |
| **True Positives (TP)** | 90 | 90 | 90 | **0 (Exact)** |
| **Accuracy** | 0.975439766862 | 0.975440 | 97.5440% | **0 (Exact)** |
| **Precision** | 0.060769750169 | 0.060770 | 6.08% | **0 (Exact)** |
| **Recall** | 0.918367346939 | 0.918367 | 91.84% | **0 (Exact)** |
| **F1-Score** | 0.113996200127 | 0.113996 | 0.1140 | **0 (Exact)** |
| **ROC-AUC** | 0.972086281052 | 0.972086 | 0.9721 | **0 (Exact)** |
| **PR-AUC (AP)** | 0.728991232547 | 0.728991 | 0.7290 | **0 (Exact)** |

#### B. Random Forest Recalculation

| Metric | Recalculated Exact Value | Reported in JSON | Reported in MD | Discrepancy |
|---|:---:|:---:|:---:|:---:|
| **True Negatives (TN)** | 56,843 | 56,843 | 56,843 | **0 (Exact)** |
| **False Positives (FP)** | 21 | 21 | 21 | **0 (Exact)** |
| **False Negatives (FN)** | 16 | 16 | 16 | **0 (Exact)** |
| **True Positives (TP)** | 82 | 82 | 82 | **0 (Exact)** |
| **Accuracy** | 0.999350444156 | 0.999350 | 99.9350% | **0 (Exact)** |
| **Precision** | 0.796116504854 | 0.796117 | 79.61% | **0 (Exact)** |
| **Recall** | 0.836734693878 | 0.836735 | 83.67% | **0 (Exact)** |
| **F1-Score** | 0.815920398010 | 0.815920 | 0.8159 | **0 (Exact)** |
| **ROC-AUC** | 0.977800416030 | 0.977800 | 0.9778 | **0 (Exact)** |
| **Average Precision (AP)** | 0.839587523528 | 0.839588 | 0.8396 | **0 (Exact)** |

- **Finding:** Every single metric matches to the 6th decimal place. Zero calculation or transcription errors exist.
- **Result:** **PASSED**

---

### Check 6: Comparison Fairness
- **Sample Count:** Both models were evaluated on exactly **56,962 transactions**.
- **Class Counts:** Both test sets contain exactly **56,864 Legitimate** and **98 Fraudulent** transactions.
- **Evaluation Independence:** Metrics were evaluated without cross-contamination.
- **Result:** **PASSED**

---

## 3. Unsupported Recommendations & Correction Requirements

### A. Identification of Unsupported Claims in `model_comparison_report.md`
In Section 3 of `model_comparison_report.md`, the following statements were identified as unsupported by the current experimental evidence:
1. **Uncalibrated Probability Thresholds (35% and 70%):**  
   The report suggested using `0.70` for automated blocking and `0.35` for step-up authentication. However:
   - Neither model has undergone **Probability Calibration** (e.g., via `CalibratedClassifierCV` or Platt Scaling / Isotonic Regression). Random Forest tree voting probabilities are notoriously uncalibrated and tend to push probabilities away from 0 and 1.
   - No cost-benefit curve or threshold search (Youden's J statistic / F-beta optimization) was run to mathematically validate that 0.35 or 0.70 are optimal operating points.
2. **Premature "Production Strategy" Claims:**  
   The report labeled this strategy as "Recommended Production Architecture". In academic and financial ML standards, production readiness requires latency profiling, drift detection, and calibration testing.

### B. Required Documentation Corrections
1. Designate the 35% and 70% decision thresholds as **Hypothetical / Illustrative Operating Scenarios** rather than validated financial rules.
2. Note that formal threshold selection requires a cost-matrix evaluation (cost of an uncaught fraud vs. cost of a false alarm OTP/investigation).
3. Frame recommendations as academic exploratory findings rather than production deployment claims.

---

## 4. Final Assessment

The quantitative evaluation of Step 7 is **100% mathematically sound, reproducible, and methodologically rigorous**:
- The stratified test holdout was strictly isolated.
- The metric calculations are verifiable and free of bugs.
- Random Forest demonstrated a real, verified **98.5% reduction in false alarms** (from 1,391 down to 21) while retaining an **83.67% fraud catch rate** and achieving an **Average Precision (PR-AUC) of 0.8396**.
- Logistic Regression remains a valid high-sensitivity baseline with **91.84% Recall**.

**Recommendation:** The experimental data is fully verified and trustworthy. The minor documentation adjustments regarding hypothetical thresholds should be approved before proceeding to subsequent modules.

