# FraudShield AI – Isolation Forest Evaluation Report
## Unsupervised Anomaly Detection Experiment (Step 8.2)

Evaluated strictly on the **exact same 20% holdout test partition** ($N = 56,962$ transactions: 56,864 Legitimate, 98 Fraudulent).

---

### 1. Model Configuration & Scientific Safeguards

| Parameter | Value | Scientific Rationale |
|---|---|---|
| **Algorithm** | `IsolationForest` | Unsupervised path-length isolation tree ensemble. |
| **Training Paradigm** | **Unsupervised** | Fitted solely on `X_train`. Target `y_train` was **strictly never passed**. |
| **Number of Trees** | `100` | Ample ensemble depth for stable average path-length convergence. |
| **Subsampling (`max_samples`)** | `256` | Prevents masking and swamping; maintains $< 200$ MB memory overhead. |
| **Contamination Strategy** | `'auto'` | Uses baseline theoretical threshold offset without label leakage. |
| **Random State** | `42` | Guarantees deterministic tree partition reproducibility. |

---

### 2. Confusion Matrix & Quantitative Metrics (Default Cutoff: `contamination='auto'`)

| Metric | Measured Value | Operational Interpretation |
|---|:---:|---|
| **True Negatives (TN)** | **54,979** | Normal transactions correctly retained as inliers. |
| **False Positives (FP)** | **1,885** | Benign statistical outliers incorrectly flagged as fraud. |
| **False Negatives (FN)** | **15** | Fraudulent transactions that blended into standard tree depths. |
| **True Positives (TP)** | **83** | Fraudulent transactions successfully isolated in shallow leaves. |
| **Accuracy** | **96.6644%** | Overall sample classification accuracy. |
| **Recall (Sensitivity)** | **84.69%** | Detected **83 out of 98** true frauds without any prior label training. |
| **Precision** | **4.22%** | Proportion of anomaly alerts that were genuine fraud. |
| **F1-Score** | **0.0803** | Harmonic mean of precision and recall. |
| **False Positive Rate (FPR)** | **3.3149%** | Proportion of legitimate customers falsely flagged. |
| **ROC-AUC Score** | **0.9543** | Threshold-independent ranking capability using continuous inverted anomaly scores. |
| **Average Precision (PR-AUC)** | **0.2180** | Precision-Recall curve area across all continuous score cutoffs. |

---

### 3. Classification Report

```text
                precision    recall  f1-score   support

Legitimate (0)     0.9997    0.9669    0.9830     56864
Fraudulent (1)     0.0422    0.8469    0.0803        98

      accuracy                         0.9666     56962
     macro avg     0.5210    0.9069    0.5317     56962
  weighted avg     0.9981    0.9666    0.9815     56962

```

---

### 4. 3-Way Comparative Benchmark: Supervised vs. Unsupervised

| Performance Metric | Logistic Regression (Linear Supervised) | Random Forest (Non-Linear Ensemble) | Isolation Forest (Unsupervised Anomaly) |
|---|:---:|:---:|:---:|
| **Training Labels Used?** | Yes (`y_train`) | Yes (`y_train`) | **No (Zero Labels)** |
| **True Negatives (TN)** | 55,473 | **56,843** | 54,979 |
| **False Positives (FP)** | 1,391 | **21** | 1,885 |
| **False Negatives (FN)** | **8** | 16 | 15 |
| **True Positives (TP)** | **90** | 82 | 83 |
| **Accuracy** | 97.5440% | **99.9350%** | 96.6644% |
| **Recall** | **91.84%** | 83.67% | 84.69% |
| **Precision** | 6.08% | **79.61%** | 4.22% |
| **F1-Score** | 0.1140 | **0.8159** | 0.0803 |
| **ROC-AUC** | 0.9721 | **0.9778** | 0.9543 |
| **PR-AUC (AP)** | 0.7290 | **0.8396** | 0.2180 |

---

### 5. Critical Scientific Assessment & Technical Limitations

1. **Statistical Anomaly $\neq$ Criminal Fraud:**
   Isolation Forest operates purely on geometric isolation. In a consumer banking setting, rare but completely legitimate behaviors (e.g., luxury travel purchases, rare international transactions, midnight emergencies) exhibit sparse feature combinations and are isolated quickly. Consequently, unsupervised default cutoffs inevitably generate false alarms.
2. **The Camouflage Problem:**
   Certain financial scam patterns (e.g., small automated card testing, periodic micro-subscriptions) intentionally emulate mundane consumer behavior. Because they lie inside dense feature clusters, Isolation Forest cannot isolate them without supervised guidance.
3. **Role in FraudShield AI Architecture:**
   While supervised Random Forest remains the primary high-precision decision engine for known fraud signatures, Isolation Forest serves as a powerful **complementary surveillance layer**. Its primary value is detecting **novel / zero-day attack vectors** that lack historical training labels.
