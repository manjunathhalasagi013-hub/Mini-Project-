# FraudShield AI – Random Forest Evaluation Report

- **Model:** Scikit-learn RandomForestClassifier (Non-Linear Ensemble)
- **Configuration:** `n_estimators=100`, `max_depth=10`, `class_weight='balanced_subsample'`, `min_samples_split=10`
- **Evaluation Partition:** 20% Stratified Holdout Test Set ($N = 56,962$)
- **Dataset Imbalance:** 56,864 Legitimate (99.828%) vs. 98 Fraudulent (0.172%)

---

## 1. Confusion Matrix

| | Predicted Legitimate (0) | Predicted Fraudulent (1) | Total Actual |
|---|:---:|:---:|:---:|
| **Actual Legitimate (0)** | **56,843** (TN) | **21** (FP) | 56,864 |
| **Actual Fraudulent (1)** | **16** (FN) | **82** (TP) | 98 |
| **Total Predicted** | 56,859 | 103 | 56,962 |

### Definitions & Impact:
- **True Negatives (TN = 56,843):** Legitimate customer transactions correctly cleared without friction.
- **False Positives (FP = 21):** Legitimate transactions incorrectly flagged (False Alarm Rate: 0.037%).
- **False Negatives (FN = 16):** Fraudulent transactions missed by the model (16 out of 98).
- **True Positives (TP = 82):** Fraudulent transactions successfully intercepted (82 out of 98).

---

## 2. Quantitative Performance Metrics

| Metric | Score | Financial & Analytical Meaning |
|---|:---:|---|
| **Recall (Sensitivity)** | **83.67%** | Captured 82 of 98 total fraudulent attacks in the test partition. |
| **Precision** | **79.61%** | Accuracy of fraud alerts raised (82 of 103 alerts were true fraud). |
| **F1-Score** | **0.8159** | Harmonic mean of precision and recall. |
| **ROC-AUC** | **0.9778** | Area under the Receiver Operating Characteristic curve. |
| **Average Precision (PR-AUC)** | **0.8396** | Gold standard metric for extreme class imbalance. |
| **Accuracy** | **99.9350%** | Overall fraction of correct predictions across all classes. |

---

## 3. Classification Report

```
                precision    recall  f1-score   support

Legitimate (0)     0.9997    0.9996    0.9997     56864
Fraudulent (1)     0.7961    0.8367    0.8159        98

      accuracy                         0.9994     56962
     macro avg     0.8979    0.9182    0.9078     56962
  weighted avg     0.9994    0.9994    0.9994     56962

```
