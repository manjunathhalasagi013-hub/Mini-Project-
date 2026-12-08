# FraudShield AI – Logistic Regression Evaluation Report

- **Model:** Scikit-learn Logistic Regression (Baseline Classifier)
- **Configuration:** `class_weight='balanced'`, `solver='lbfgs'`, `max_iter=1000`
- **Evaluation Partition:** 20% Stratified Holdout Test Set ($N = 56,962$)
- **Dataset Imbalance:** 56,864 Legitimate (99.828%) vs. 98 Fraudulent (0.172%)

---

## 1. Confusion Matrix

| | Predicted Legitimate (0) | Predicted Fraudulent (1) | Total Actual |
|---|:---:|:---:|:---:|
| **Actual Legitimate (0)** | **55,473** (TN) | **1,391** (FP) | 56,864 |
| **Actual Fraudulent (1)** | **8** (FN) | **90** (TP) | 98 |
| **Total Predicted** | 55,481 | 1,481 | 56,962 |

### Definitions & Impact:
- **True Negatives (TN = 55,473):** Legitimate transactions correctly passed without customer friction.
- **False Positives (FP = 1,391):** Legitimate transactions incorrectly flagged for verification (False Alarm Rate: 2.45%).
- **False Negatives (FN = 8):** Fraudulent transactions missed by the model (Direct financial loss).
- **True Positives (TP = 90):** Fraudulent transactions successfully intercepted and blocked.

---

## 2. Quantitative Performance Metrics

| Metric | Score | Financial & Analytical Meaning |
|---|:---:|---|
| **Recall (Sensitivity)** | **91.84%** | Percentage of actual frauds intercepted (90/98). Critical metric for scam protection. |
| **Precision** | **6.08%** | Percentage of fraud alerts that were truly fraudulent (90/1481). |
| **F1-Score** | **0.1140** | Harmonic mean of precision and recall. |
| **ROC-AUC** | **0.9721** | Area under the Receiver Operating Characteristic curve. |
| **Precision-Recall AUC** | **0.7290** | Area under the Precision-Recall curve (the most reliable metric for extreme class imbalance). |
| **Accuracy** | **97.5440%** | Overall fraction of correct predictions across all classes. |

---

## 3. Classification Report

```
                precision    recall  f1-score   support

Legitimate (0)     0.9999    0.9755    0.9875     56864
Fraudulent (1)     0.0608    0.9184    0.1140        98

      accuracy                         0.9754     56962
     macro avg     0.5303    0.9470    0.5508     56962
  weighted avg     0.9982    0.9754    0.9860     56962

```

---

## 4. Key Takeaways for Project Architecture

1. **High Fraud Catch Rate:** The balanced Logistic Regression model achieves an impressive **91.8% Recall**, successfully stopping 90 out of 98 fraudulent transactions in the test set.
2. **Acceptable Trade-off:** The false positive count of 1,391 out of 56,864 legitimate transactions (2.45%) demonstrates the expected trade-off when using inverse-frequency class weighting on a linear model.
3. **Next Step Opportunity:** Non-linear ensemble models like **Random Forest** will be tested in Step 6 to see if we can maintain this high recall while significantly reducing false positives.
