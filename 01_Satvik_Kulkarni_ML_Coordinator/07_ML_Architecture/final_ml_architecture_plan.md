# FraudShield AI – Final Machine Learning Architecture Plan
## Technical Architecture & Backend Integration Contract (Step 9.1.1 Corrected)

**Author:** Satvik Kulkarni (Machine Learning Developer and Project Coordinator)  
**Status:** Internal Academic Prototype Technical Specification (Not Validated for Commercial Banking)  
**Target Module:** `01_Satvik_Kulkarni_ML_Coordinator/07_ML_Architecture/final_ml_architecture_plan.md`  
**Team Responsibilities & Consumers:**  
- **Satvik Kulkarni:** Machine Learning Developer and Project Coordinator  
- **Sumedha Kulkarni:** Backend Developer  
- **Shweta Metagudda:** Testing and Documentation  
- **Manjunath Halasagi:** Frontend Developer  

---

## 1. Executive Summary & Model Selection Decision

Across Steps 4 through 8, the team implemented, evaluated, and independently audited three distinct machine learning paradigms on the identical deterministic holdout partition ($N = 56,962$ transactions: 56,864 Legitimate, 98 Fraudulent):

1. **Logistic Regression (Supervised Baseline):** High sensitivity (Recall 91.84%), but severe false alarm volume (1,391 false positives, Precision 6.08%, F1 0.1140).
2. **Random Forest (Supervised Ensemble):** Outstanding alert fidelity (Precision 79.61%, Recall 83.67%, F1 0.8159, PR-AUC 0.8396, only 21 false positives across 56,864 legitimate records).
3. **Isolation Forest (Unsupervised Anomaly Detector):** High unsupervised recall (Recall 84.69%), but low operational precision (4.22%, 1,885 false positives, F1 0.0803) due to benign statistical outliers.

### Final Model Selection Decision

$$\mathbf{Selected \ Primary \ Classification \ Model: \ Random \ Forest \ Classifier \ (Academic \ Prototype)}$$

- **Primary Classifier:** **Random Forest** is selected as the primary fraud classification model strictly for our **academic college mini-project prototype**, not as a production-ready commercial banking system. It delivers a 98.5% reduction in false alarms compared to the baseline, achieving 79.61% precision while capturing 83.67% of scams on the test partition.
- **Supervised Baseline:** **Logistic Regression** is maintained as a transparent, linear reference baseline for experimental comparison.
- **Experimental Surveillance:** **Isolation Forest** is retained as an experimental, unsupervised anomaly detection component for detecting geometric outliers without labels.
- **Decoupled Architecture:** The three models remain **strictly decoupled**. They will not be combined into an ensemble or voting blend for this prototype, as mixing uncalibrated voting fractions, sigmoid probabilities, and continuous anomaly distances without an independent validation split would degrade Random Forest's superior precision.

---

## 2. Critical Dataset & Input Limitations

A central architectural constraint of the FraudShield AI machine learning prototype is the nature of its underlying training data:

### A. The 30 Numerical Features Constraint
The machine learning models are trained strictly on the **Kaggle Credit Card Fraud Detection dataset**, which requires exactly **30 numerical features**:
1. `Time`: Elapsed seconds between the transaction and the first transaction in the dataset.
2. `V1` through `V28`: 28 continuous numerical features resulting from a **Principal Component Analysis (PCA)** transformation applied to confidential customer banking attributes.
3. `Amount`: Transaction monetary value (floating-point number $\ge 0.0$).

### B. Incompatibility with Arbitrary Banking / UPI Text Inputs
- **No Direct Support for Raw Text:** Features `V1`–`V28` are anonymized mathematical projections. Ordinary transaction parameters—such as Merchant Name, UPI ID, Customer Account Number, Payment Gateway, Location/City, or Transaction Description—**cannot be automatically converted** into these 28 PCA dimensions without the original proprietary PCA transformation matrix (which is not publicly available).
- **Prototype Input Requirement:** For the current prototype and backend API, inputs sent to the prediction pipeline **must be properly formatted, dataset-compatible numerical vectors** (either extracted from the holdout dataset or supplied via synthetic numerical vectors matching the 30-feature schema).
- **Academic Scope:** The system must not claim to directly ingest or classify arbitrary raw UPI or banking transaction strings in this prototype. Future extensions will require a raw-feature transformation pipeline.

---

## 3. End-to-End Prediction Pipeline

The end-to-end flow of a transaction through the ML system follows a strict, 5-stage pipeline:

```
  [Input Transaction: JSON Payload]
                 │
                 ▼
  ┌──────────────────────────────────────────────────────────────┐
  │ STAGE 1: Schema & Type Validation                            │
  │ • Check presence of all 30 expected feature keys             │
  │ • Ensure values are valid non-null, finite numeric types     │
  │ • Validate domain boundaries (e.g., Amount >= 0.0)           │
  └──────────────────────────────┬───────────────────────────────┘
                                 │
                                 ▼
  ┌──────────────────────────────────────────────────────────────┐
  │ STAGE 2: Deterministic Vector Formatting                     │
  │ • Construct 2D NumPy array of shape (1, 30)                  │
  │ • Data type: np.float32 (memory-efficient)                   │
  │ • Exact sequence: [Time, V1, V2, ..., V28, Amount]           │
  └──────────────────────────────┬───────────────────────────────┘
                                 │
                                 ▼
  ┌──────────────────────────────────────────────────────────────┐
  │ STAGE 3: Model-Specific Preprocessing Routing                │
  │ • For Random Forest (Primary):    Use raw, unscaled features │
  │ • For Isolation Forest (Surv.):   Use raw, unscaled features │
  │ • For Logistic Regression (Base): Transform via fitted       │
  │                                   StandardScaler.pkl         │
  └──────────────────────────────┬───────────────────────────────┘
                                 │
                                 ▼
  ┌──────────────────────────────────────────────────────────────┐
  │ STAGE 4: Model Inference Execution                           │
  │ • Primary:  Random Forest predict() & predict_proba()        │
  │ • Optional: Isolation Forest -decision_function()            │
  └──────────────────────────────┬───────────────────────────────┘
                                 │
                                 ▼
  ┌──────────────────────────────────────────────────────────────┐
  │ STAGE 5: Structured Response Construction                    │
  │ • Map binary prediction ("Legitimate" vs "Fraudulent")       │
  │ • Extract raw uncalibrated fraud score                       │
  │ • Attach prototype demonstration recommendation              │
  │ • Attach explicit scientific limitations disclaimer          │
  └──────────────────────────────┬───────────────────────────────┘
                                 │
                                 ▼
  [Output: Standardized JSON Response Payload]
```

### Feature Preprocessing Matrix

| Model | Preprocessing Required | Scaler Artifact Used | Input Array Shape |
|---|---|---|:---:|
| **Random Forest (Primary)** | **None (Raw Unscaled)** | None (Scale-invariant) | `(1, 30)` float32 |
| **Isolation Forest (Surveillance)** | **None (Raw Unscaled)** | None (Scale-invariant) | `(1, 30)` float32 |
| **Logistic Regression (Baseline)** | **StandardScaler Standardization** | `04_Feature_Scaling/standard_scaler.pkl` | `(1, 30)` float32 |

---

## 4. Standardized Model Output Specification

To ensure clear, type-safe integration across the team (Sumedha Kulkarni's Flask backend and Manjunath Halasagi's frontend UI, verified by Shweta Metagudda), the ML inference engine will return a standardized dictionary structured as follows:

```json
{
  "status": "success",
  "prediction": "Fraudulent",
  "is_fraud": true,
  "fraud_score": 0.8200,
  "recommendation": "Fraud detected by the model – manual review recommended (prototype only)",
  "model_name": "Random Forest Classifier",
  "model_version": "1.0.0",
  "anomaly_score": 0.1245,
  "limitations": "The fraud_score is an uncalibrated ensemble tree-vote fraction, not a validated real-world Bayesian probability. Features V1-V28 are anonymized PCA components. Recommendation is for academic demonstration only and must not be used for automated banking actions."
}
```

### Output Field Definitions
- `prediction` (*string*): Either `"Legitimate"` or `"Fraudulent"`, determined by the primary Random Forest classifier using its default decision threshold ($0.5$).
- `is_fraud` (*boolean*): Machine-readable boolean flag (`true` if fraudulent, `false` if legitimate).
- `fraud_score` (*float*): The proportion of decision trees in the Random Forest ensemble that voted fraud (`predict_proba()[:, 1]`). **Strictly documented as an uncalibrated tree-vote fraction**, not an empirical banking probability.
- `recommendation` (*string*): Prototype demonstration advisory text:
  - For normal transactions: `"No fraud detected by the model (prototype result)"`.
  - For transactions flagged as fraud: `"Fraud detected by the model – manual review recommended (prototype only)"`.
- `model_name` (*string*): Fixed identifier of the serving model (`"Random Forest Classifier"`).
- `model_version` (*string*): Semantic model version (`"1.0.0"`).
- `anomaly_score` (*float or null*): Continuous anomaly score from Isolation Forest (`-decision_function()`). Optional diagnostic signal indicating geometric rarity.
- `limitations` (*string*): Mandatory scientific disclaimer accompanying every prediction payload.

---

## 5. Prototype Action Recommendations & Risk Threshold Policy

### A. Strictly No Automated Banking Actions
The current system is an academic research prototype. It will **not implement or claim to implement**:
- Automatic transaction blocking.
- Automatic account freezing.
- Dynamic OTP/SMS challenge generation.
- Automated banking approvals.

All outputs must be framed as **advisory prototype demonstration results** intended for human analyst evaluation.

### B. Risk Thresholds Policy
In earlier exploratory notes, hypothetical threshold cutoffs of 0.35 and 0.70 were discussed. In accordance with the findings of the Step 7 and Step 8 audits:
- **Threshold-based risk tiers ("Low", "Medium", "High") are explicitly disabled** in the primary prediction output.
- Fixed probability thresholds cannot be considered valid banking boundaries without a formal cost-utility loss matrix (evaluating the monetary cost of a false negative vs. customer friction of a false positive) and empirical calibration curves.
- The prototype will rely strictly on the model's standard binary classification decision and the continuous uncalibrated score until formal calibration experiments are completed.

---

## 6. Performance Expectations & Latency Target

- **Inference Latency Target:** The engineering target for single-transaction inference is **$< 10 \text{ ms}$**.
- **Important Distinction:** This figure is an **engineering design target**, not a verified empirical benchmark.
- **Future Benchmarking Requirement:** A dedicated latency profiling and throughput stress-test (measuring p50, p95, and p99 inference latencies across 1,000 requests) will be conducted as part of the subsequent verification phase.

---

## 7. Backend Integration Contract (Handoff to Sumedha)

The Machine Learning module will deliver a clean, self-contained Python service module (`fraud_detector_service.py`) designed for zero-friction integration into Flask routes:

### A. Core Architecture Requirements for Backend
1. **Singleton Pre-Loading at Application Startup:**
   - The Flask app must load the model (`random_forest.pkl`), anomaly detector (`isolation_forest.pkl`), and scaler (`standard_scaler.pkl`) **once during server initialization**.
   - Per-request disk reads (`joblib.load`) are strictly prohibited to ensure low latency and prevent memory bloat.
2. **Deterministic Feature Ordering:**
   - The backend service wrapper will accept an arbitrary JSON dictionary and extract features into an exact 30-element vector in this strict order:
     ```python
     FEATURE_ORDER = [
         "Time", "V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8", "V9",
         "V10", "V11", "V12", "V13", "V14", "V15", "V16", "V17", "V18", "V19",
         "V20", "V21", "V22", "V23", "V24", "V25", "V26", "V27", "V28", "Amount"
     ]
     ```
3. **Robust Input Validation & Error Handling:**
   - The service wrapper will raise explicit, documented exceptions that the Flask controller can catch and translate directly into HTTP 400 Bad Request responses:
     - `MissingFeatureError`: Raised if any of the 30 expected feature keys are missing.
     - `InvalidDataFormatError`: Raised if any feature value is null, non-numeric, `NaN`, or infinite.
     - `InvalidValueError`: Raised if `Amount < 0.0`.
4. **Thread-Safety:**
   - Scikit-learn's `.predict()` and `.predict_proba()` methods are thread-safe for read-only inference across multiple concurrent Flask worker threads.

---

## 8. Testing & Verification Requirements

Before final deployment, the ML inference service must pass a 4-part automated verification test suite:

1. **Known Legitimate Transaction Test:** Feed a known legitimate test sample ($y = 0$); verify output prediction is `"Legitimate"` with low fraud score.
2. **Known Fraudulent Transaction Test:** Feed a known fraudulent test sample ($y = 1$); verify output prediction is `"Fraudulent"` with high fraud score.
3. **Input Validation & Error Handling Test:** Supply invalid payloads (missing keys, text strings, negative amounts, empty bodies) and verify proper exception raising.
4. **Latency Profiling Test:** Execute 1,000 single-transaction inference calls; compute and report minimum, mean, p95, and maximum latency in milliseconds.

---

## 9. Future Improvements (Roadmap for Phase 2)

1. **Probability Calibration:** Fit `CalibratedClassifierCV` (Platt Scaling or Isotonic Regression) on an independent validation set to convert tree votes into true Bayesian posterior probabilities.
2. **Financial Cost-Matrix Threshold Optimization:** Run an empirical threshold search (optimizing expected monetary loss based on average fraud loss vs. investigator review cost).
3. **Raw Transaction Feature Pipeline:** Develop a domain-specific feature engineering module capable of mapping categorical metadata (merchant category codes, transaction hour, user velocity) to numerical features.
4. **Model Drift & Telemetry Monitoring:** Integrate drift detection (e.g., Population Stability Index or Evidently AI) to detect concept and data drift over time.

---

## 10. Implementation Sequence for the Next Phase (Step 9.2)

1. **Create Directory:** `01_Satvik_Kulkarni_ML_Coordinator/07_ML_Architecture/` (Completed in this step).
2. **Implement Service Module:** Create `01_Satvik_Kulkarni_ML_Coordinator/07_ML_Architecture/fraud_detector_service.py` implementing the `FraudShieldPredictor` class with singleton caching, input validation, and decoupled inference.
3. **Implement Unit Test Suite:** Create `01_Satvik_Kulkarni_ML_Coordinator/07_ML_Architecture/test_fraud_detector_service.py` to run the 4-part verification test suite.
4. **Execute Verification & Latency Benchmarking:** Run the test suite using `.\\.venv\\Scripts\\python.exe`, record empirical latency figures, and verify zero errors.
5. **Handoff Documentation:** Provide Sumedha Kulkarni with the backend integration example snippet and input schema for her Flask routes.

