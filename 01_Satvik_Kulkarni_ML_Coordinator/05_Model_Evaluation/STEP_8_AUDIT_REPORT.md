# FraudShield AI – Step 8.3: Independent Isolation Forest Audit Report

**Audit Objective:** Independently verify the experimental rigor, mathematical accuracy, unsupervised training integrity, test partition consistency, and analytical validity of the Step 8 Isolation Forest experiment and 3-way comparative benchmark.  
**Audited Artifacts:**
- `01_Satvik_Kulkarni_ML_Coordinator/04_Model_Training/isolation_forest.py`
- `01_Satvik_Kulkarni_ML_Coordinator/05_Model_Evaluation/evaluate_isolation_forest.py`
- `01_Satvik_Kulkarni_ML_Coordinator/05_Model_Evaluation/isolation_forest_metrics.json`
- `01_Satvik_Kulkarni_ML_Coordinator/05_Model_Evaluation/isolation_forest_evaluation_report.md`
- `01_Satvik_Kulkarni_ML_Coordinator/05_Model_Evaluation/model_comparison_report.md`
- `01_Satvik_Kulkarni_ML_Coordinator/04_Model_Training/logistic_regression.py`
- `01_Satvik_Kulkarni_ML_Coordinator/04_Model_Training/random_forest.py`
- `01_Satvik_Kulkarni_ML_Coordinator/06_Saved_Models/isolation_forest.pkl`

**Auditor:** Satvik Kulkarni (ML Coordinator / Independent Verification)  
**Date & Time:** November 7, 2026 (Local Time)  
**Verification Environment:** Python 3.12.10 (64-bit), Scikit-learn 1.9.1, NumPy 2.5.4, Joblib 1.6.0  

---

## 1. Executive Summary

| Audit Dimension | Status | Key Findings |
|---|:---:|---|
| **Unsupervised Training Integrity** | **PASSED** | Confirmed: `model.fit(X_train)` was executed strictly without `y_train`. Zero label leakage. |
| **Saved Model Integrity** | **PASSED** | Reloaded `isolation_forest.pkl` (230,065 bytes) successfully; tree count (100), subsampling (256), offset (-0.50), and feature count (30) verified. |
| **Independent Metric Recalculation** | **PASSED** | All confusion matrix counts and metrics match saved JSON/Markdown to 6 decimal places. |
| **Three-Model Comparison Consistency** | **PASSED** | All three models evaluated on the exact same 56,962 transactions (56,864 legit, 98 fraud). |
| **Training Time Discrepancy** | **RESOLVED & DOCUMENTED** | 1.6204s is pure `model.fit()` CPU time; 5.86s was total wall-clock process runtime. |
| **Scientific Claims Review** | **CORRECTIONS REQUIRED** | Qualified claims regarding "zero-day proof", "high ROC-AUC implying banking readiness", and "causality". |

**Final Audit Verdict:** **PASS WITH CORRECTIONS** (Methodology and calculations are 100% mathematically sound; scientific claims qualified for academic defense).

---

## 2. Training & Saved Model Integrity Audit

### A. Training Integrity Verification
- **Inspection Target:** `01_Satvik_Kulkarni_ML_Coordinator/04_Model_Training/isolation_forest.py`.
- **Code Audit:**
  ```python
  # Line 88 of isolation_forest.py
  model.fit(X_train)
  ```
- **Findings:**
  1. `y_train` is **never passed** to `.fit()`, `.predict()`, or threshold selection in the training module.
  2. Training features `X_train` are original unscaled `float32` arrays ($N = 227,845$, $D = 30$), which is appropriate for tree-based isolation methods.
  3. The training partition originates from the exact same deterministic split function (`random_state=42`, `stratify=y`).
  4. Memory usage remained $< 50$ MB, fully stable on a 4 GB RAM Windows environment.
- **Result:** **PASSED**

### B. Serialized Model File Audit
- **Artifact Inspected:** `01_Satvik_Kulkarni_ML_Coordinator/06_Saved_Models/isolation_forest.pkl`.
- **File Metadata:**
  - File Size: `230,065 bytes` (~0.22 MB / 225 KB).
  - Compression: Joblib level 3.
- **Reload Verification Checks:**
  - `type(model)`: `sklearn.ensemble._iforest.IsolationForest`
  - `n_estimators`: `100` isolation trees (matches specification).
  - `max_samples_`: `256` instances per tree (matches specification).
  - `contamination`: `'auto'` (baseline theoretical setting).
  - `offset_`: `-0.500000` (Liu et al. standard decision boundary).
  - `n_features_in_`: `30` numerical features.
- **Result:** **PASSED**

---

## 3. Independently Recalculated Evaluation Metrics

The holdout test dataset ($N = 56,962$) was loaded independently via `03_Data_Preprocessing/data_preprocessing.py`, and the saved model was reloaded from disk without retraining.

### A. Calculation Verification

- **Label Conversion:**
  - Inlier ($+1$) $\rightarrow$ Legitimate ($0$).
  - Outlier ($-1$) $\rightarrow$ Fraudulent ($1$).
- **Continuous Anomaly Scoring:**
  - `anomaly_scores = -model.decision_function(X_test)`.
  - Inverted scores ensure higher positive numbers represent higher anomaly risk, as required by Scikit-learn's `roc_auc_score` and `average_precision_score`.
- **Sample Support Check:**
  - True Legitimate ($y = 0$): **56,864** transactions.
  - True Fraudulent ($y = 1$): **98** transactions.
  - Total Sample Count: $\text{TN} + \text{FP} + \text{FN} + \text{TP} = 54,979 + 1,885 + 15 + 83 = \mathbf{56,962}$.

### B. Discrepancy Matrix: Recalculated vs. Reported

| Metric | Independently Recalculated Value | Reported in JSON | Reported in Markdown | Discrepancy |
|---|:---:|:---:|:---:|:---:|
| **True Negatives (TN)** | 54,979 | 54,979 | 54,979 | **0 (Exact)** |
| **False Positives (FP)** | 1,885 | 1,885 | 1,885 | **0 (Exact)** |
| **False Negatives (FN)** | 15 | 15 | 15 | **0 (Exact)** |
| **True Positives (TP)** | 83 | 83 | 83 | **0 (Exact)** |
| **Accuracy** | 0.966644429620 | 0.966644 | 96.6644% | **0 (Exact)** |
| **Precision** | 0.042174796748 | 0.042175 | 4.22% | **0 (Exact)** |
| **Recall (Sensitivity)** | 0.846938775510 | 0.846939 | 84.69% | **0 (Exact)** |
| **F1-Score** | 0.080348499516 | 0.080348 | 0.0803 | **0 (Exact)** |
| **False Positive Rate (FPR)** | 0.033149268430 | 0.033149 | 3.3149% | **0 (Exact)** |
| **ROC-AUC Score** | 0.954336049280 | 0.954336 | 0.9543 | **0 (Exact)** |
| **Average Precision (AP)** | 0.217972017387 | 0.217972 | 0.2180 | **0 (Exact)** |

- **Finding:** Every single metric matches to the 6th decimal place. Zero calculation or transcription errors exist.
- **Result:** **PASSED**

---

## 4. Audit of Three-Model Comparison & Metrics Integrity

All three models were audited against their respective primary evaluation artifacts:
- Logistic Regression: `05_Model_Evaluation/logistic_regression_metrics.json`
- Random Forest: `05_Model_Evaluation/random_forest_metrics.json`
- Isolation Forest: `05_Model_Evaluation/isolation_forest_metrics.json`

### A. Verified Three-Model Comparison Table

| Performance Metric | Logistic Regression (Baseline) | Random Forest (Ensemble) | Isolation Forest (Anomaly Detector) | Data Audit Status |
|---|:---:|:---:|:---:|:---:|
| **Supervision Mode** | Supervised (`X_scaled`, `y`) | Supervised (`X`, `y`) | **Unsupervised (`X` only)** | **Verified** |
| **Test Set Transactions** | 56,962 | 56,962 | 56,962 | **Identical** |
| **True Negatives (TN)** | 55,473 | **56,843** | 54,979 | **Verified** |
| **False Positives (FP)** | 1,391 | **21** | 1,885 | **Verified** |
| **False Negatives (FN)** | **8** | 16 | 15 | **Verified** |
| **True Positives (TP)** | **90** | 82 | 83 | **Verified** |
| **Accuracy** | 97.5440% | **99.9350%** | 96.6644% | **Verified** |
| **Precision** | 6.08% | **79.61%** | 4.22% | **Verified** |
| **Recall (Sensitivity)** | **91.84%** | 83.67% | 84.69% | **Verified** |
| **F1-Score** | 0.1140 | **0.8159** | 0.0803 | **Verified** |
| **ROC-AUC Score** | 0.9721 | **0.9778** | 0.9543 | **Verified** |
| **Precision-Recall AUC** | 0.7290 | **0.8396** | 0.2180 | **Verified** |
| **Pure Algorithmic Training Time** | **1.6204s** | 103.70s | **1.95s** | **Documented Below** |
| **Serialized Model File Size** | **971 bytes** | 617,097 bytes (~0.59 MB) | 230,065 bytes (~0.22 MB) | **Verified** |

---

### B. Investigation of Logistic Regression Training-Time Discrepancy

**Observation:**  
In earlier training reports, Logistic Regression training duration was recorded as **1.6204 seconds**. In the Step 8.2 comparative summary, a duration of **5.86 seconds** was cited.

**Audit Investigation:**
1. **Source of 1.6204s:**  
   In `04_Model_Training/logistic_regression.py`, the training timer measures pure algorithmic convergence:
   ```python
   start_time = time.perf_counter()
   model.fit(X_train_scaled, y_train)
   training_duration = time.perf_counter() - start_time
   ```
   During Step 4 execution (background task `task-303`), the timer recorded **1.6204 seconds** (41 L-BFGS iterations).
2. **Source of 5.86s:**  
   During task execution, the entire Python process (from initial process invocation, importing libraries, parsing 284,807 CSV rows via `csv.reader`, executing `StandardScaler.fit_transform()`, running `model.fit()`, and serializing to disk via `joblib.dump()`) took approximately **5.8 to 6.0 seconds** of wall-clock time.
3. **Audit Finding & Recommendation:**  
   - Both figures are technically accurate representations of different quantities: **1.6204s** is algorithmic fit duration (`model.fit()`), while **5.86s** was the complete end-to-end process execution duration.
   - To maintain methodological consistency across the comparison table (where Random Forest is reported as **103.70s** of pure `model.fit()` time and Isolation Forest is reported as **1.95s** of pure `model.fit()` time), Logistic Regression **must be documented as 1.6204s** for algorithmic training time.

---

## 5. Audit of Scientific Claims & Required Corrections

To ensure academic integrity for college mini-project presentations and report defense, the following claims must be carefully qualified:

| Evaluated Claim | Scientific Reality | Required Academic Qualification |
|---|---|---|
| **"Isolation Forest proves zero-day fraud detection."** | **Unproven / Overstated.** The test set is a random stratified partition from the *same historical timeframe* as the training data. | State: *"The experiment demonstrates that Isolation Forest isolates 84.69% of frauds based solely on geometric rarity without historical labels, suggesting potential utility for detecting novel patterns."* |
| **"High ROC-AUC (0.9543) proves banking readiness."** | **Misleading in Imbalanced Domains.** With 0.172% fraud prevalence, an ROC-AUC of 0.9543 still yields 1,885 false alarms (precision 4.22%). | State: *"While ROC-AUC shows high separability across the entire theoretical threshold spectrum, operational banking deployment is bounded by severe false positive volume (PR-AUC: 0.2180), requiring strict threshold tuning."* |
| **"Anomaly detection guarantees catching unseen attacks."** | **Incorrect.** Scams that intentionally camouflage as typical spending (e.g., micro-charges) blend into dense clusters with deep tree paths. | State: *"Anomaly detection only identifies statistically sparse attribute combinations; attacks that closely emulate typical customer transactions cannot be detected by unsupervised isolation alone."* |
| **"Feature importance reveals the cause of fraud."** | **Incorrect.** Tree split frequencies indicate statistical association in this dataset, not real-world causality, especially given anonymized PCA components. | State: *"Feature importances indicate the statistical contribution of components toward class separation within this dataset, not causal financial drivers."* |

---

## 6. Distinguishing Empirical Evidence from Hypotheses

For the team's project report and viva presentation, clearly distinguish these three tiers:

### 1. What the Experiment Demonstrates (Empirical Facts)
- Isolation Forest achieved **84.69% recall (83/98 frauds)** completely unsupervised without receiving a single training label.
- It trains in **1.95 seconds** and produces a **0.22 MB** model artifact, making it orders of magnitude faster to train than Random Forest.
- Default thresholding (`contamination='auto'`) generates **1,885 false positives**, resulting in a low operational precision of **4.22%**.
- Supervised Random Forest remains decisively superior in operational precision (**79.61% vs. 4.22%**, with only 21 false alarms).

### 2. What the Experiment Suggests (Plausible Hypotheses)
- Credit card frauds in this PCA feature space possess distinct geometric sparsity that allows random recursive partitioning to isolate them quickly.
- Unsupervised anomaly detection could serve as a valuable **secondary surveillance feed** for surfacing suspicious transactions that do not match existing supervised rule sets.

### 3. What Has NOT Yet Been Demonstrated (Unproven Claims)
- Performance on genuinely new, future zero-day scams from different time horizons or different banking institutions.
- Autonomous operational deployment viability without overwhelming fraud review queues.
- Optimal multi-model threshold blending without formal probability calibration.

---

## 7. Final Audit Verdict

# **VERDICT: PASS WITH CORRECTIONS**

- **Mathematical Integrity:** **100% Verified** (all metrics, confusion matrices, and split partitions confirmed to 6 decimal places).
- **Procedural Integrity:** **100% Verified** (unsupervised training strictly adhered to; zero label leakage).
- **Recommended Actions:**
  1. Standardize Logistic Regression training time reporting to **1.62 seconds** (pure fit time) to match Random Forest (103.70s) and Isolation Forest (1.95s).
  2. Adopt the qualified scientific wording in Section 5 for all student project reports and viva defense slides.

