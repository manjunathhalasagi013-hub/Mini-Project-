# FraudShield AI – Model Comparison Report
## Logistic Regression vs. Random Forest Classifier

Both models were evaluated on the **exact same 20% holdout test partition** ($N = 56,962$ transactions: 56,864 Legitimate, 98 Fraudulent).

---

### 1. Comparative Confusion Matrix

| Performance Category | Logistic Regression (Baseline) | Random Forest (Ensemble) | Winner / Impact |
|---|:---:|:---:|---|
| **True Negatives (TN)** | 55,473 | **56,843** | **Random Forest** (+1,370 genuine customers uninterrupted) |
| **False Positives (FP)** | 1,391 | **21** | **Random Forest** (1,370 fewer false alarms!) |
| **False Negatives (FN)** | **8** | 16 | **Logistic Regression** (8 fewer missed frauds) |
| **True Positives (TP)** | **90** | 82 | **Logistic Regression** (+8 more frauds caught) |

---

### 2. Comprehensive Metrics Comparison

| Metric | Logistic Regression | Random Forest | Analysis & Trade-off |
|---|:---:|:---:|---|
| **Accuracy** | 97.5440% | **99.9350%** | Random Forest wins due to dramatic reduction in false positives. |
| **Precision** | 6.08% | **79.61%** | **Random Forest wins decisively** (13.1x higher alert fidelity). |
| **Recall (Sensitivity)** | **91.84%** | 83.67% | **Logistic Regression wins on pure recall** (90 vs 82 out of 98 frauds). |
| **F1-Score** | 0.1140 | **0.8159** | **Random Forest wins** by offering far better overall balance. |
| **ROC-AUC** | 0.9721 | **0.9778** | Both models exhibit outstanding separability ($> 0.95$). |
| **Precision-Recall AUC** | 0.7290 | **0.8396** | Evaluates precision across all probability thresholds. |

---

### 3. Engineering Recommendations & Decision Architecture

1. **Precision vs. Recall Trade-Off:**
   - **Logistic Regression (High Sensitivity Baseline):** Catches 91.84% of frauds (90 of 98) but raises 1,391 false alarms (precision of 6.08%), meaning only ~1 in 16 alerts is genuine fraud.
   - **Random Forest (High Alert Fidelity Ensemble):** Reduces false alarms by 98.5% (21 vs. 1,391) with 79.61% precision and 83.67% recall, making it significantly more practical for operational fraud queues.

2. **Illustrative Risk-Based Decision Architecture (Hypothetical Scenarios):**
   - For academic simulation and prototype integration with the backend API, a tiered risk mechanism can be illustrated:
     - **Low Risk (< 0.35):** Approve transaction automatically.
     - **Medium Risk (0.35 – 0.70):** Trigger secondary verification / step-up authentication (e.g., OTP or biometric challenge).
     - **High Risk (> 0.70):** Flag for manual investigator review or temporary hold.
   - **Important Qualification:** The 35% and 70% threshold tiers are **hypothetical demonstration thresholds** for project prototyping, not validated banking or regulatory rules.
   - **Real-World Deployment Requirements:** Translating this conceptual architecture into actual banking production requires:
     - **Probability Calibration:** Raw ensemble voting probabilities (from Random Forest) and uncalibrated sigmoid scores must be formally calibrated using methods like Platt Scaling or Isotonic Regression (e.g., Scikit-learn's `CalibratedClassifierCV`) so scores represent true empirical probabilities.
     - **Financial Cost-Utility Analysis:** Systematic weighting of the asymmetric monetary cost of a False Negative (undetected financial loss) versus the customer friction cost of a False Positive (interrupted legitimate user experience).
     - **Empirical Threshold Validation:** Formal optimization of decision cutoffs (e.g., using precision-recall curves, Youden's J statistic, or cost-minimization curves) rather than arbitrary rule-of-thumb boundaries.
     - **Latency & Throughput Profiling:** Rigorous stress testing to verify real-time inference latency meets strict payment gateway SLAs (< 50–100 ms).
     - **Data & Concept Drift Monitoring:** Production pipeline tracking for distribution shifts in consumer spending habits and emerging scam attack patterns over time.
