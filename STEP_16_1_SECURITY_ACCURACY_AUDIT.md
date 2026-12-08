# FraudShield AI — Step 16.1: Protection Engine Security & Accuracy Audit Report

**Document Reference:** `STEP_16_1_SECURITY_ACCURACY_AUDIT.md`  
**Audit Type:** Read-Only Technical, Statistical & Architectural Security Audit  
**Target Subsystem:** Fraud Protection & Response Engine (`02_Sumedha_Kulkarni_Backend/protection_engine/`)  
**Project Root:** `D:\A. ZProjects\FraudShield AI`  
**Execution Mode:** Strictly Read-Only (Zero Model Retraining, Zero Model Modifications, Zero Schema Mutations)  
**Evaluation Dataset:** Original Unexposed Holdout Test Split (`data_preprocessing.pkl` / `test_data` partition, $N = 56,962$)  

---

## 1. Executive Summary

This audit evaluates the architectural robustness, statistical validity, and security posture of the **Fraud Protection & Response Engine** implemented in Step 16. The engine was introduced to bridge the gap between passive machine learning detection and proactive risk mitigation by classifying transactions into three action tiers: **LOW RISK** (Automated Approval), **MEDIUM RISK** (Step-Up Verification / Warning), and **HIGH RISK** (Automated Freeze / Incident Escalation).

### Key Audit Findings Summary

1. **Statistical Reality vs. Documentation Claims:**  
   The initial documentation (`PROTECTION_ENGINE_DOCUMENTATION.md`) asserted that transactions with Random Forest scores below $0.35$ carry *"negligible false positive risk"* and allow *"clean transactions to clear safely without unnecessary friction."* Empirical audit of the unexposed holdout test partition ($N = 56,962$) reveals that **11 out of 98 fraudulent transactions (11.22% of all frauds)** fall into the Low-Risk band ($\text{Score} < 0.35$). Low risk cannot be equated to zero risk, and the tree-vote fraction is not a calibrated Bayesian posterior probability.
2. **Critical Prediction Integrity Flaw (Client-Side Spoofing):**  
   The endpoint `POST /api/protection/evaluate` blindly accepts client-supplied prediction payloads (`prediction_result` or raw `fraud_score`) without running or verifying backend model inference. A malicious client or compromised frontend can bypass detection entirely by submitting an artificially low fraud score (`0.01`), resulting in automatic approval and incident suppression.
3. **Severe Authentication & Access Control Gaps (BOLA / IDOR):**  
   None of the five protection endpoints enforce authentication or validate Supabase JWT tokens. Endpoints accept an optional string `user_id`. Furthermore, any unauthenticated actor can access `GET /api/protection/incidents` to enumerate security incident records across all active users in the memory store.
4. **Architectural Frontend-to-Backend Disconnect:**  
   The primary transaction submission page (`TransactionAnalysis.jsx`) calls the legacy endpoint `POST /api/predict`, which executes model inference but **does not register the transaction in `ProtectionService`**. When the user later attempts to confirm or dispute the transaction on `FraudDetectionResult.jsx`, the backend returns `404 TransactionNotFoundError`, forcing the UI into an unrecorded, purely client-side fallback state.

---

## 2. Risk Threshold Validation & Empirical Accuracy Results

### 2.1 Holdout Test Dataset Specification
To prevent data leakage and benchmark bias, the risk policy was audited against the untouched 20% holdout test partition generated during the pipeline preprocessing phase:
- **Total Samples ($N$):** $56,962$ transactions
- **Legitimate Transactions ($y = 0$):** $56,864$ ($99.8280\%$)
- **Fraudulent Transactions ($y = 1$):** $98$ ($0.1720\%$)
- **Model Audited:** Production Random Forest Classifier (`random_forest_model.pkl`) with 100 estimators, balanced class weighting, and feature alignment matching `data_preprocessing.pkl`.

### 2.2 Threshold-Wise Confusion Matrices & Metrics

The risk policy categorizes transactions into three operational bands based on the Random Forest tree-vote ensemble score:
- **Band 1 (Low Risk):** $\text{Score} < 0.35$
- **Band 2 (Medium Risk):** $0.35 \le \text{Score} < 0.70$
- **Band 3 (High Risk):** $\text{Score} \ge 0.70$

#### Empirical Classification Metrics by Binary Decision Cutoff

| Operating Cutoff | TP | FP | TN | FN | Precision | Recall | F1-Score | Specificity | False Omission Rate (FOR) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **$\ge 0.35$** (Actionable Escalation) | $87$ | $46$ | $56,818$ | $11$ | $65.41\%$ | $88.78\%$ | $0.7532$ | $99.9191\%$ | $0.0194\%$ |
| **$\ge 0.50$** (Standard Majority Vote) | $82$ | $21$ | $56,843$ | $16$ | $79.61\%$ | $83.67\%$ | $0.8159$ | $99.9631\%$ | $0.0281\%$ |
| **$\ge 0.70$** (High Confidence Block) | $76$ | $14$ | $56,850$ | $22$ | $84.44\%$ | $77.55\%$ | $0.8085$ | $99.9754\%$ | $0.0387\%$ |

*Note: In this imbalanced domain ($0.172\%$ base rate), False Omission Rate represents the probability that a transaction cleared under the threshold is actually fraudulent.*

#### Granular Band Distribution Breakdown

| Operational Risk Band | Threshold Condition | Total Volume | % of Test Set | Legit Count | % of Legit Pool | Fraud Count | % of Total Fraud | In-Band Fraud Concentration | Default Action |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Band 1: Low Risk** | $\text{Score} < 0.35$ | $56,829$ | $99.7665\%$ | $56,818$ | $99.9191\%$ | **$11$** | **$11.2245\%$** | $0.0194\%$ | Automated Approval |
| **Band 2: Medium Risk**| $0.35 \le \text{Score} < 0.70$ | $43$ | $0.0755\%$ | $32$ | $0.0563\%$ | **$11$** | **$11.2245\%$** | **$25.5814\%$** | Step-Up Verification |
| **Band 3: High Risk** | $\text{Score} \ge 0.70$ | $90$ | $0.1580\%$ | $14$ | $0.0246\%$ | **$76$** | **$77.5510\%$** | **$84.4444\%$** | Immediate Account / Tx Freeze |

---

### 2.3 Critical Statistical Insights

1. **The Reality of False Negatives in the Low Risk Band:**  
   Out of the 98 total fraudulent transactions in the holdout test partition, **11 frauds (11.22%) received a Random Forest score below 0.35**.  
   - Detailed score distribution of these 11 false negatives:  
     - Minimum score: $0.0000$ (completely missed by all trees)
     - Quartiles: $25\% = 0.0050$, Median = $0.0200$, $75\% = 0.0650$, Maximum = $0.2900$.
   - **Conclusion:** No threshold guarantees absolute safety. Describing the Low-Risk band as "guaranteed legitimate" is factually incorrect and unsafe in financial risk management.
2. **High Precision of the Medium-Risk Band:**  
   In the Medium-Risk band ($0.35 \le \text{Score} < 0.70$), 11 out of 43 transactions ($25.58\%$) were genuine fraud. This demonstrates that human-in-the-loop step-up verification for this small cohort ($0.0755\%$ of total traffic) intercepts a quarter-probability fraud cluster while subjecting fewer than 32 legitimate cardholders to an extra verification prompt.
3. **Tree-Vote Fraction vs. Calibrated Probability:**  
   The Random Forest `predict_proba` output represents the proportion of decision trees in the ensemble voting for class 1 ($y = 1$). It is **not** a calibrated Bayesian probability. Because the training data utilized synthetic resampling and balanced class weights, tree-vote proportions are shifted toward higher values relative to the base population prior ($0.17\%$). They serve as monotonic risk rankings, not literal probabilities of default or theft.

---

### 2.4 Isolation Forest Anomaly Score Direction & Escalation Audit

The risk policy includes an escalation condition in `risk_policy.py`:
```python
if rf_score >= 0.15 and if_anomaly_score >= 0.05:
    # Escalate LOW_RISK to MEDIUM_RISK
```

#### Score Direction Verification
- In Scikit-Learn, `IsolationForest.decision_function(X)` yields higher values for inliers (normal) and negative values for outliers (anomalous).
- The FraudShield ML service calculates anomaly score as:
  $$\text{anomaly\_score} = -\text{decision\_function}(X)$$
- **Mathematical Direction Alignment:** Inverting the sign ensures that more anomalous transactions yield **higher positive scores**.
  - Holdout Test Inliers ($y = 0$): Mean score = $-0.0992$, Median = $-0.1093$.
  - Holdout Test Anomalies ($y = 1$): Mean score = $+0.0964$, Median = $+0.0975$.
- **Empirical Check on the Escalation Rule:**  
  Across the holdout test set, exactly 12 transactions satisfied $\text{rf\_score} \in [0.15, 0.35)$ and $\text{if\_anomaly\_score} \ge 0.05$. All 12 of these transactions were legitimate statistical outliers; none of the 11 low-risk frauds had an anomaly score exceeding $+0.05$. Thus, while the mathematical sign is correct, this escalation rule increases false-positive review friction slightly without catching the low-vote fraudulent edge cases.

---

## 3. Documentation Verification: Unsupported or Overstated Claims

A rigorous comparison between `PROTECTION_ENGINE_DOCUMENTATION.md` and empirical measurements revealed several discrepancies that must be rectified:

| Documented Claim | Empirical Finding | Audit Verdict |
| :--- | :--- | :--- |
| *"Low Risk (Below 0.35) ... Negligible false positive risk ... Clean transactions clear safely without unnecessary friction."* | 11 out of 98 frauds ($11.22\%$) had scores $< 0.35$ and were assigned to Low Risk. | **UNSUPPORTED / OVERSTATED.** Low risk cannot be equated to zero fraud risk. |
| *"High Risk (0.70 and Above) ... Fraud score >= 0.70 ... Blocked immediately."* | In the holdout test set, 14 legitimate transactions had scores $\ge 0.70$, resulting in false account blocks ($15.56\%$ of all blocks). | **PARTIALLY MISLEADING.** Fails to acknowledge legitimate customer freeze impact. |
| *"Calibrated probability scores allow deterministic security thresholds."* | Scores are uncalibrated Random Forest tree-vote ratios trained with class weights. | **INACCURATE TERMINOLOGY.** Must be referred to as ensemble vote fractions / risk scores. |
| *"Actions execute across simulated core banking APIs."* | Protection engine actions only update in-memory state objects; no simulated banking interface contract exists. | **OVERSTATED SCOPE.** Must clarify that state transitions are internal engine simulations. |

---

## 4. Prediction Integrity Audit

### 4.1 Vulnerability Analysis: Client-Supplied Prediction Acceptance

The endpoint `POST /api/protection/evaluate` contains a severe architectural vulnerability:
```python
# app.py L256-267
@app.route('/api/protection/evaluate', methods=['POST'])
def protection_evaluate():
    data = request.get_json() or {}
    prediction_result = data.get('prediction_result')
    features = data.get('features')
    ...
    # If prediction_result is supplied by client, backend processes it directly!
    decision = protection_service.evaluate_and_record(
        features=features,
        prediction_result=prediction_result,
        ...
    )
```

#### Attack Scenario
1. An attacker initiates a transaction known to be fraudulent.
2. The attacker crafts a direct HTTP request to `/api/protection/evaluate`:
   ```json
   {
     "features": {"V1": -30.5, "Amount": 9999.0},
     "prediction_result": {
       "fraud_score": 0.02,
       "prediction": "Legitimate",
       "model_used": "Random Forest",
       "confidence": 0.98
     }
   }
   ```
3. The backend bypasses `fraud_detector_service.predict()` completely, ingests the falsified `fraud_score: 0.02`, classifies the transaction as `LOW_RISK`, and automatically sets status to `APPROVED`.
4. The transaction clears without any alert or incident log.

### 4.2 Lack of Input Schema Validation
- The endpoint does not enforce type validation on `fraud_score` (e.g., negative numbers or values $> 1.0$).
- `model_used` is accepted as an arbitrary string without verifying against loaded production models.
- Features are not checked for expected dimensionality (30 numerical features).

### 4.3 Safe Architectural Recommendation
The backend must adhere to the **Server-Authoritative Principle**:
1. Clients submit raw transaction attributes (`features`, `amount`, metadata).
2. The backend server invokes `fraud_detector_service.predict()` in a secure internal scope.
3. The protection engine ingests the internally generated prediction object directly.
4. Clients are never permitted to provide, override, or influence `fraud_score` or `risk_band`.

---

## 5. Authentication & Authorization Audit

### 5.1 Broken Object-Level Authorization (BOLA / IDOR)

All protection endpoints in `app.py` lack token verification and identity binding:

| Endpoint | Method | Auth Required? | Authorization Check | Vulnerability |
| :--- | :---: | :---: | :---: | :--- |
| `/api/protection/evaluate` | POST | None | None | Anyone can evaluate and create incidents. |
| `/api/protection/confirm` | POST | None | None | Anyone who knows or guesses a `transaction_id` can confirm another user's flagged transaction. |
| `/api/protection/report` | POST | None | None | Anyone can freeze arbitrary user accounts by reporting transactions they do not own. |
| `/api/protection/status/<id>` | GET | None | None | Any caller can inspect sensitive transaction amounts, timestamps, and risk reasons. |
| `/api/protection/incidents` | GET | None | None | **Critical Data Leak:** Returns all recorded security incidents across all users. |

### 5.2 Incident Data Exposure Audit
In `incident_service.py` and `app.py`:
```python
# app.py L311-318
@app.route('/api/protection/incidents', methods=['GET'])
def protection_incidents():
    user_id = request.args.get('user_id') # OPTIONAL query parameter
    ...
    incidents = incident_service.list_incidents(user_id=user_id)
    return jsonify({'success': True, 'incidents': incidents})
```
When `user_id` is omitted (or null), `incident_service.list_incidents()` executes:
```python
return [inc.to_dict() for inc in self._incidents.values()]
```
**Impact:** A public, unauthenticated `curl http://localhost:5000/api/protection/incidents` immediately dumps every high-risk incident, transaction ID, risk score, and timestamp across the entire system.

### 5.3 Supabase JWT Verification Deficiency
While the frontend project uses Supabase for client-side authentication, the Flask backend does not validate the Supabase `Authorization: Bearer <JWT>` header, nor does it decode and verify claims against the Supabase JWT secret.

---

## 6. Transaction Lifecycle & FSM Audit

### 6.1 State Transition Validation
The finite state machine is defined in `protection_engine/transaction_status.py`:
$$\begin{aligned}
\text{PENDING\_ANALYSIS} &\longrightarrow \text{APPROVED} \mid \text{STEP\_UP\_REQUIRED} \mid \text{AUTO\_FROZEN} \mid \text{REJECTED} \\
\text{STEP\_UP\_REQUIRED} &\longrightarrow \text{APPROVED\_AFTER\_STEPUP} \mid \text{REPORTED\_UNAUTHORIZED} \mid \text{EXPIRED} \\
\text{AUTO\_FROZEN} &\longrightarrow \text{REPORTED\_UNAUTHORIZED} \mid \text{RESOLVED\_CLEARED}
\end{aligned}$$

#### Irreversibility Verification
- Can a transaction in `REPORTED_UNAUTHORIZED` transition to `APPROVED`?  
  **Audit Result: PASS.** `VALID_TRANSITIONS[TransactionStatus.REPORTED_UNAUTHORIZED]` is strictly empty (`set()`). Once reported fraudulent, no state transition to an approved state is permitted.

### 6.2 Idempotency & Duplicate Action Handling
- When a user clicks "Confirm Transaction" twice in rapid succession:
  1. The first call transitions state from `STEP_UP_REQUIRED` to `APPROVED_AFTER_STEPUP`.
  2. The second call raises `InvalidStateTransitionError: Cannot transition from approved_after_stepup to approved_after_stepup`.
  3. The backend catches this and returns `HTTP 400 Bad Request` with an error message.
- **Audit Defect:** The backend should support safe idempotency. Repeated confirmation of an already-approved transaction should return HTTP 200 with the existing confirmed status rather than an unhandled client error.

### 6.3 In-Memory Volatility Risk
State and incidents reside solely in Python dictionaries (`self._records = {}`, `self._incidents = {}`). A single backend restart, worker crash, or deployment clears all historical transactions, active step-up challenges, and incident audit trails.

---

## 7. Frontend Integration & UI Audit

### 7.1 The Endpoint Disconnect Defect
Inspection of `TransactionAnalysis.jsx`, `api.js`, and `FraudDetectionResult.jsx` revealed an architectural bug:
1. `TransactionAnalysis.jsx` submits the transaction via:
   ```javascript
   // api.js
   export const predictTransaction = (transactionData) =>
     api.post('/predict', transactionData);
   ```
2. The `/api/predict` endpoint runs inference and returns:
   ```json
   {
     "success": true,
     "prediction": "Legitimate",
     "fraud_score": 0.03,
     "confidence": 0.97
   }
   ```
   **Crucially, `/api/predict` does not invoke `protection_service.evaluate_and_record()`.** The transaction is never registered in the backend protection store, and no `transaction_id` is generated.
3. The frontend navigates to `/results` passing state in React Router memory.
4. If the transaction was flagged as Medium or High Risk, `FraudDetectionResult.jsx` displays "Confirm Legitimate" or "Dispute Transaction" buttons.
5. Clicking either button calls:
   ```javascript
   // FraudDetectionResult.jsx L134-150
   const res = await confirmTransaction(txnId, authCode);
   ```
   Because `txnId` was never registered in `ProtectionService`, the backend responds:
   ```json
   { "success": false, "error": "Transaction not found: TXN-..." } // HTTP 404
   ```
6. The frontend catches the 404 error and falls back to a simulated local UI message, leaving the backend completely unaware of the user's action.

---

## 8. Vulnerability Priority Classification Matrix

| Finding ID | Vulnerability / Issue Title | Severity | Impact Area | Ease of Exploit |
| :---: | :--- | :---: | :---: | :---: |
| **SEC-01** | Client-Supplied Fraud Score Spoofing on `/api/protection/evaluate` | **CRITICAL** | Prediction Integrity | Trivial (Direct HTTP Post) |
| **SEC-02** | Complete Absence of Auth & JWT Verification across Protection APIs | **CRITICAL** | Authentication | Trivial |
| **SEC-03** | Broken Object-Level Authorization (IDOR) on Dispute/Confirm/Status | **HIGH** | Authorization | Easy (Iterating IDs) |
| **SEC-04** | Global Unauthenticated Incident Exposure on `/api/protection/incidents` | **HIGH** | Data Privacy | Trivial (GET Request) |
| **ACC-01** | 11.22% False Negatives in Low-Risk Band ($< 0.35$) Mislabeled as Safe | **HIGH** | Statistical Rigor | Inherent to Ensemble Cutoff |
| **INT-01** | Frontend Calls `/api/predict` Bypassing Protection Service (404 on Action) | **HIGH** | System Integration | Always triggers in UI |
| **FSM-01** | Missing Idempotency on Duplicate Step-Up Confirmation (400 Error) | **MEDIUM** | User Experience | Common (Double Click) |
| **STA-01** | Uncalibrated Tree Votes Documented as Absolute Probabilities | **MEDIUM** | Documentation / Risk Modeling | N/A |
| **MEM-01** | Ephemeral In-Memory Storage Losing All Incident & Transaction History | **LOW** *(Demo)* | Persistence / Compliance | Requires Server Restart |

---

## 9. Actionable Remediation Roadmap (Step 17 Preparation)

To transition from the prototype phase to a secure, enterprise-grade system, the following fixes must be executed in order of priority:

### Phase 1: Security Hardening & Integrity Fixes (Immediate)
1. **Deprecate Client-Supplied Predictions:**  
   Modify `POST /api/protection/evaluate` to accept **only raw features and transaction metadata**. Force the backend to execute `fraud_detector_service.predict()` internally. Reject any payload attempting to pass a pre-computed `fraud_score` or `prediction_result`.
2. **Unify Predict & Protection Pipeline:**  
   Consolidate `/api/predict` and `/api/protection/evaluate` into a single authoritative transaction intake pipeline. Every evaluated transaction must receive a verified server-generated UUID, an initial FSM state, and an audit trail entry.

### Phase 2: Authentication & Authorization Controls
3. **Implement Supabase JWT Verification Decorator:**  
   Create a `@require_auth` decorator in Flask utilizing PyJWT. Validate signatures against `SUPABASE_JWT_SECRET`. Extract `sub` (authenticated user UUID) and attach it to `flask.g.current_user`.
4. **Enforce Object-Level Access Control:**  
   Bind every transaction record to `owner_user_id`. Ensure `/api/protection/confirm`, `/api/protection/report`, and `/api/protection/status/<id>` verify that `g.current_user == record.user_id` before processing state changes.
5. **Secure Incident Listing:**  
   Update `/api/protection/incidents` to strictly scope queries to the authenticated caller's `user_id`. Restrict multi-user incident auditing to callers with an explicit `admin` claim.

### Phase 3: Statistical Transparency & FSM Robustness
6. **Update System Documentation:**  
   Revise `PROTECTION_ENGINE_DOCUMENTATION.md` to reflect empirical realities:
   - Clarify that 11.22% of holdout frauds sit below 0.35.
   - Clarify that tree-vote fractions represent monotonic risk indices, not calibrated probabilities.
   - Remove assertions of "guaranteed safety."
7. **Implement Idempotent Action Handlers:**  
   In `protection_service.py`, handle duplicate transitions gracefully: if a transaction is already `APPROVED_AFTER_STEPUP`, return HTTP 200 with `{"status": "already_approved", "message": "Transaction was previously confirmed."}`.
8. **Prepare Database Persistence Layer:**  
   Design the PostgreSQL/Supabase schema for `protection_transactions` and `protection_incidents` to replace in-memory state dictionaries prior to Step 17 release.

---
**Audit Approved by:** Antigravity Senior Engineering & AI Security Specialist  
**Status:** Completed & Logged (Read-Only Invariant Maintained)

