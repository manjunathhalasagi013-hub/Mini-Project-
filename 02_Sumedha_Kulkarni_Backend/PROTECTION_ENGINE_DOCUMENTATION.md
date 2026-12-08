# FraudShield AI – Fraud Protection & Response Engine
## Technical Architecture, Risk Policy & API Developer Guide (Step 16)

**Authors:**  
- Sumedha Kulkarni (Backend Developer)  
- Satvik Kulkarni (Machine Learning Developer & Project Coordinator)  

**Module Path:** `02_Sumedha_Kulkarni_Backend/protection_engine/`  
**Target Documentation:** `02_Sumedha_Kulkarni_Backend/PROTECTION_ENGINE_DOCUMENTATION.md`  
**Status:** Approved & Verified (Step 16)  
**Project Root:** `D:\A. ZProjects\FraudShield AI`  

---

## 1. Executive Summary & Purpose

In prior development steps, **FraudShield AI** established:
1. High-accuracy machine learning inference models (Random Forest, Logistic Regression, Isolation Forest).
2. A high-throughput Python Flask REST API serving `/api/health` and `/api/predict`.
3. An institutional React SecOps dashboard.

However, detecting fraud alone is insufficient for modern payment operations. When an anomaly or threat is detected, an automated, transparent, and auditable **protective response** is required.

The **Fraud Protection & Response Engine** extends FraudShield AI from passive detection into proactive risk mitigation:
- Ingests predictions from the decoupled ML service.
- Evaluates risk against an empirical, configurable policy.
- Recommends structured, tiered protective actions (`ALLOW`, `REQUIRE_VERIFICATION`, `HOLD_AND_ALERT`).
- Enforces a deterministic transaction lifecycle Finite State Machine (FSM).
- Logs and audits simulated security incident dockets.
- Preserves original ML predictions regardless of subsequent cardholder confirmations or disputes.

> [!IMPORTANT]
> **Academic Prototype & Simulation Notice:**  
> FraudShield AI is an academic college demonstration project. Actual bank host, clearing house, or live card scheme payment gateway integration is not currently present. All protective actions, holds, and security incident workflows operate strictly within the FraudShield AI simulation. The system never claims to execute real interbank account freezes.

---

## 2. Decoupled System Architecture

The Protection Engine sits directly between the ML inference engine and external consumers (React frontend, automated batch scanners):

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               FRAUDSHIELD AI WORKFLOW                                  │
└────────────────────────────────────────────────────────────────────────────────────────┘

  [Transaction Input]
           │
           ▼
┌─────────────────────────┐
│ ML Fraud Detection      │  (01_Satvik_Kulkarni_ML_Coordinator/07_ML_Architecture/)
│ - Random Forest         │  Raw 30-feature vector evaluation
│ - Logistic Regression   │  Output: is_fraud, fraud_score (uncalibrated tree vote)
│ - Isolation Forest      │
└──────────┬──────────────┘
           │
           │ Standardized ML Prediction Payload
           ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        FRAUD PROTECTION & RESPONSE ENGINE                              │
│                    (02_Sumedha_Kulkarni_Backend/protection_engine/)                    │
│                                                                                        │
│  ┌──────────────────────┐   ┌──────────────────────┐   ┌────────────────────────────┐  │
│  │   risk_policy.py     │   │ transaction_status.py│   │    incident_service.py     │  │
│  │  Configurable Tiers  │   │  Deterministic FSM   │   │ Audited Incident Dockets   │  │
│  │  Low: < 0.35         │   │  Allowed Transitions │   │ - UNAUTHORIZED_TX          │  │
│  │  Med: 0.35 - 0.70    │   │  Illegal Jump Rej.   │   │ - HIGH_RISK_TX             │  │
│  │  High: >= 0.70       │   │  Lifecycle History   │   │ - Bank Advisory Guidance   │  │
│  └──────────┬───────────┘   └──────────┬───────────┘   └─────────────┬──────────────┘  │
│             │                          │                             │                 │
│             └──────────────────────────┼─────────────────────────────┘                 │
│                                        ▼                                               │
│                           ┌──────────────────────────┐                                 │
│                           │  protection_service.py   │                                 │
│                           │  Coordinator Singleton   │                                 │
│                           └────────────┬─────────────┘                                 │
└────────────────────────────────────────┼───────────────────────────────────────────────┘
                                         │
                                         ▼
                             [Structured API Decision]
                                         │
                         ┌───────────────┴───────────────┐
                         ▼                               ▼
                 [User Action]                 [Incident Recording]
          - Confirm Authorized (Audit)          - Open Incident Docket
          - Report Unauthorized (Dispute)       - Forensic Audit Trail
```

### Module Structure
```text
02_Sumedha_Kulkarni_Backend/
├── app.py                              # Flask application routes (/api/predict, /api/protection/*)
├── requirements.txt                    # Minimal dependencies (Flask, flask-cors, requests, joblib, scikit-learn)
├── test_backend.py                     # Existing regression test suite (14 tests)
├── test_protection_engine.py           # New comprehensive protection test suite (13 tests)
└── protection_engine/
    ├── __init__.py                     # Package exports
    ├── transaction_status.py           # Finite State Machine & valid lifecycle transitions
    ├── risk_policy.py                  # Configurable risk thresholds and evaluation logic
    ├── incident_service.py             # Security incident docket generator and registry
    └── protection_service.py           # Coordinator service for evaluation, confirmation, and reporting
```

---

## 3. Risk Assessment Logic & Threshold Justification

### Model Outputs & Architectural Roles
1. **Primary Model – Random Forest Classifier:**
   - **Output:** Binary decision `is_fraud` and continuous `fraud_score` $\in [0.0, 1.0]$.
   - **Nature of `fraud_score`:** This score represents the **uncalibrated ensemble tree-vote fraction** (proportion of 100 decision trees voting for fraud). It is **not** an empirical Bayesian posterior probability.
2. **Supervised Baseline – Logistic Regression:**
   - **Output:** Sigmoid probability score on standard-scaled features. Highly sensitive (91.84% recall on test set), but lower precision (6.08%), serving as a secondary corroborating signal.
3. **Surveillance Anomaly Detector – Isolation Forest:**
   - **Output:** Continuous anomaly score $-\text{decision\_function}$. Scores $\ge 0.0$ highlight geometrical outliers in feature space.

### Empirical Holdout Test Set Characteristics (Step 16.1 Audit)
On the unexposed 20% holdout test partition ($N = 56,962$ transactions: 56,864 Legitimate, 98 Fraudulent):

| Operational Risk Band | Operating Threshold | Volume (% Total) | Legit Count (% Legit) | Fraud Count (% Fraud) | In-Band Fraud Rate | Default Action |
|---|:---:|:---:|:---:|:---:|:---:|---|
| **Low Risk** | $\text{Score} < 0.35$ | $56,829$ ($99.77\%$) | $56,818$ ($99.92\%$) | **$11$** ($11.22\%$) | $0.0194\%$ (1 in 5,166) | Auto-Approval |
| **Medium Risk** | $0.35 \le \text{Score} < 0.70$ | $43$ ($0.08\%$) | $32$ ($0.06\%$) | **$11$** ($11.22\%$) | **$25.58\%$** (1 in ~4) | Step-Up Verification |
| **High Risk** | $\text{Score} \ge 0.70$ | $90$ ($0.16\%$) | $14$ ($0.02\%$) | **$76$** ($77.55\%$) | **$84.44\%$** | Simulated Protective Hold |

> [!CAUTION]
> **No Safety Guarantee in Low-Risk Band:**  
> Empirical audit revealed that **11 fraudulent transactions (11.22% of all frauds in the test set)** yielded a tree-vote score $< 0.35$. Low risk cannot be equated to zero fraud risk. FraudShield AI never claims that any threshold guarantees safety. Furthermore, tree-vote fractions are uncalibrated ensemble agreement scores, not Bayesian posterior probabilities.

### Configured Policy Thresholds (`DEFAULT_RISK_THRESHOLDS`)
```python
DEFAULT_RISK_THRESHOLDS = {
    "low_risk_max_score": 0.35,              # fraud_score < 0.35 -> LOW RISK
    "high_risk_min_score": 0.70,             # fraud_score >= 0.70 -> HIGH RISK
    "anomaly_escalation_threshold": 0.05,    # Outlier anomaly >= 0.05 escalates Low -> Med
    "baseline_corroboration_threshold": 0.85 # Strong linear signal corroborates escalation
}
```

- **Operational Meaning of `< 0.35` for Low Risk:**  
  Over $99.9\%$ of legitimate transactions clear under this policy. However, because $11.22\%$ of frauds also fall in this band, the user message explicitly notes: *"Low model-risk result. The transaction passed the current screening policy, but this does not guarantee that it is legitimate."*
- **Operational Meaning of `[0.35, 0.70)` for Medium Risk:**  
  This is the high-ambiguity decision corridor where decision trees exhibit variance ($35\%$ to $69\%$ agreement). In the holdout test set, over $25.5\%$ of transactions in this band were genuine fraud. Step-up verification (`REQUIRE_VERIFICATION`) intercepts this cluster without placing unnecessary friction on the vast majority of legitimate users.
- **Operational Meaning of `\ge 0.70` for High Risk:**  
  When 70+ out of 100 independent decision trees vote for fraud, alert fidelity reaches $84.44\%$. Immediate simulation hold (`HOLD_AND_ALERT`) prevents potential simulated loss.

---

## 4. Protection Levels & Operational Behaviors (Step 16.2 Audited Wording)

### Level 1 – LOW RISK
- **Threshold:** `fraud_score < 0.35` (without secondary anomaly escalation).
- **Recommended Action:** `ALLOW`
- **Initial Status:** `APPROVED`
- **Verification Required:** `false`
- **User Actions Allowed:** `[]`
- **User-Facing Message:**  
  `"Low model-risk result. The transaction passed the current screening policy, but this does not guarantee that it is legitimate."`
- **Simulation Behavior:** Transaction is permitted to proceed; record is added to transaction history.

### Level 2 – MEDIUM RISK
- **Threshold:** `0.35 <= fraud_score < 0.70` (or escalated low-risk).
- **Recommended Action:** `REQUIRE_VERIFICATION`
- **Initial Status:** `PENDING_VERIFICATION`
- **Verification Required:** `true`
- **User Actions Allowed:** `["CONFIRM_AUTHORIZED", "REPORT_UNAUTHORIZED"]`
- **User-Facing Message:**  
  `"Unusual activity detected. Please verify whether you initiated this transaction."`
- **Cardholder Response Handling:**
  - **If User Confirms (`CONFIRM_AUTHORIZED`):** Status transitions to `USER_CONFIRMED`.
  - **If User Disowns (`REPORT_UNAUTHORIZED`):** Status transitions to `REPORTED_UNAUTHORIZED`; a security incident docket is logged.

### Level 3 – HIGH RISK
- **Threshold:** `fraud_score >= 0.70`.
- **Recommended Action:** `HOLD_AND_ALERT`
- **Initial Status:** `HELD_FOR_REVIEW`
- **Verification Required:** `true`
- **User Actions Allowed:** `["CONFIRM_AUTHORIZED", "REPORT_UNAUTHORIZED"]`
- **User-Facing Message:**  
  `"High model-risk result. This transaction is on hold within the FraudShield AI simulation."`
- **Cardholder Response Handling:**
  - **If User Disowns (`REPORT_UNAUTHORIZED`):** Status transitions to `REPORTED_UNAUTHORIZED`; an `UNAUTHORIZED_TRANSACTION` security incident is created; clear guidance to contact their bank via official channels is provided.
  - **If User Confirms (`CONFIRM_AUTHORIZED`):** Status transitions to `USER_CONFIRMED`.  
    > [!CRITICAL]
    > **Preservation Guarantee:** A user confirmation does **NOT** alter the ML prediction (`Fraudulent`), change the tree-vote score, or erase the original high-risk assessment. The original assessment is permanently preserved for audit integrity.

---

## 5. Transaction Lifecycle & Finite State Machine (FSM)

The lifecycle of every transaction is governed by `transaction_status.py`.

```
                    ┌────────────┐
                    │  RECEIVED  │
                    └─────┬──────┘
                          │ (analysis)
                          ▼
                    ┌────────────┐
                    │  ANALYZED  │
                    └─────┬──────┘
        ┌─────────────────┼─────────────────┐
        │ (low risk)      │ (medium risk)   │ (high risk)
        ▼                 ▼                 ▼
 ┌────────────┐  ┌───────────────────┐  ┌─────────────────┐
 │  APPROVED  │  │PENDING_VERIFY     │  │ HELD_FOR_REVIEW │
 └─────┬──────┘  └────────┬──────────┘  └────────┬────────┘
       │                  │                      │
       │         ┌────────┴────────┐    ┌────────┴────────┐
       │         ▼                 ▼    ▼                 ▼
       │ ┌───────────────┐ ┌──────────────────────┐ ┌───────────────┐
       │ │USER_CONFIRMED │ │REPORTED_UNAUTHORIZED │ │ UNDER_REVIEW  │
       │ └───────┬───────┘ └──────────┬───────────┘ └───────┬───────┘
       │         │                    │                     │
       │         └──────────┐         │                     │
       │                    ▼         ▼                     ▼
       │                  ┌──────────────────┐              │
       │                  │   UNDER_REVIEW   │◄─────────────┘
       │                  └─────────┬────────┘
       │                            │
       └──────────────────┐         │
                          ▼         ▼
                    ┌────────────┐
                    │   CLOSED   │  (Terminal State)
                    └────────────┘
```

### Valid Lifecycle Transition Table
| Source Status | Allowed Target Statuses | Notes |
|---|---|---|
| `RECEIVED` | `ANALYZED` | Ingestion step. |
| `ANALYZED` | `APPROVED`, `PENDING_VERIFICATION`, `HELD_FOR_REVIEW` | Direct output of Risk Policy evaluation. |
| `APPROVED` | `CLOSED` | Permitted low-risk transaction closure. |
| `PENDING_VERIFICATION` | `USER_CONFIRMED`, `REPORTED_UNAUTHORIZED`, `HELD_FOR_REVIEW` | Step-up verification branching. |
| `HELD_FOR_REVIEW` | `USER_CONFIRMED`, `REPORTED_UNAUTHORIZED`, `UNDER_REVIEW` | High-risk holding queue branching. |
| `USER_CONFIRMED` | `UNDER_REVIEW`, `CLOSED` | Preserves original ML scores while updating state. |
| `REPORTED_UNAUTHORIZED` | `UNDER_REVIEW` | **Cannot transition to APPROVED.** |
| `UNDER_REVIEW` | `CLOSED` | SecOps investigator closure. |
| `CLOSED` | *None* | Terminal state. |

---

## 6. API Reference & Endpoint Specifications

All endpoints are hosted on the Flask backend (`http://127.0.0.1:5000`).

### 1. `POST /api/protection/evaluate`
Evaluates a transaction's fraud risk and returns the recommended protective response.

**Accepts:**
- Option A: Existing ML prediction dictionary:
  ```json
  {
    "prediction_result": {
      "fraud_score": 0.85,
      "prediction": "Fraudulent",
      "model_name": "Random Forest Classifier"
    },
    "transaction_id": "TX-MUM-101"
  }
  ```
- Option B: Raw 30-feature vector (automatically runs inference through ML service):
  ```json
  {
    "transaction": {
      "Time": 406.0,
      "V1": -2.3122,
      "V2": 1.9519,
      "Amount": 149.62,
      "...": "all 30 features"
    },
    "transaction_id": "TX-MUM-101"
  }
  ```

**Success Response (HTTP 200 OK):**
```json
{
  "success": true,
  "transaction_id": "TX-MUM-101",
  "detection": {
    "prediction": "Fraudulent",
    "model": "Random Forest Classifier",
    "model_version": "1.0.0 (Academic Prototype)",
    "fraud_score": 0.85,
    "score_type": "uncalibrated_tree_vote_fraction",
    "is_fraud": true,
    "anomaly_score": 0.1245
  },
  "protection": {
    "risk_level": "HIGH",
    "recommended_action": "HOLD_AND_ALERT",
    "transaction_status": "HELD_FOR_REVIEW",
    "verification_required": true,
    "reason": "Primary Random Forest model voted 85.0% fraud consensus (>= 70% high-risk threshold). Transaction flagged as high-risk and held in FraudShield AI simulation.",
    "message": "Warning: This transaction has been identified as high risk and is currently on hold in the FraudShield AI simulation.",
    "incident_id": "INC-A9F8E7D6C5"
  },
  "user_actions": [
    "CONFIRM_AUTHORIZED",
    "REPORT_UNAUTHORIZED"
  ],
  "simulation": true,
  "timestamp": "2026-11-13T08:45:00.000000+00:00"
}
```

---

### 2. `POST /api/protection/confirm`
Records that the cardholder confirms they initiated the transaction.

**Request Payload:**
```json
{
  "transaction_id": "TX-MUM-101",
  "notes": "Yes, I authorized this transfer to Malabar Gold."
}
```

**Success Response (HTTP 200 OK):**
```json
{
  "success": true,
  "transaction_id": "TX-MUM-101",
  "transaction_status": "USER_CONFIRMED",
  "user_confirmed": true,
  "message": "Transaction authorization confirmed by user.",
  "policy_notice": "Original ML detection scores and risk assessment are permanently preserved for audit integrity.",
  "original_detection": {
    "prediction": "Fraudulent",
    "fraud_score": 0.85,
    "risk_level": "HIGH"
  },
  "simulation": true,
  "timestamp": "2026-11-13T08:46:12.000000+00:00"
}
```

---

### 3. `POST /api/protection/report`
Records that the cardholder reports the transaction as unauthorized.

**Request Payload:**
```json
{
  "transaction_id": "TX-MUM-101",
  "reason": "Card details were cloned; I did not make this purchase."
}
```

**Success Response (HTTP 200 OK):**
```json
{
  "success": true,
  "transaction_id": "TX-MUM-101",
  "transaction_status": "REPORTED_UNAUTHORIZED",
  "user_reported_unauthorized": true,
  "incident": {
    "incident_id": "INC-7B8C9D0E1F",
    "transaction_id": "TX-MUM-101",
    "incident_type": "UNAUTHORIZED_TRANSACTION",
    "original_ml_prediction": "Fraudulent",
    "original_risk_score": 0.85,
    "protection_action": "DISPUTED_BY_USER",
    "user_response": "REPORT_UNAUTHORIZED",
    "incident_status": "OPEN",
    "notes": "Card details were cloned; I did not make this purchase.",
    "created_at": "2026-11-13T08:47:00.000000+00:00"
  },
  "message": "Your report has been recorded. If this transaction relates to a real payment, contact your bank immediately using its official contact details.",
  "advisory_instructions": [
    "Contact your issuing bank immediately using the phone number printed on the back of your card.",
    "Request an immediate temporary block on your card or payment credential.",
    "Review recent statement activity for any other unfamiliar charges.",
    "Keep this incident reference number for your formal bank inquiry."
  ],
  "simulation": true,
  "timestamp": "2026-11-13T08:47:00.000000+00:00"
}
```

---

### 4. `GET /api/protection/status/<transaction_id>`
Retrieves the full lifecycle and audit history of a transaction.

**Success Response (HTTP 200 OK):**
```json
{
  "success": true,
  "transaction_id": "TX-MUM-101",
  "current_status": "USER_CONFIRMED",
  "detection": {
    "prediction": "Fraudulent",
    "fraud_score": 0.85,
    "score_type": "uncalibrated_tree_vote_fraction"
  },
  "protection": {
    "risk_level": "HIGH",
    "recommended_action": "HOLD_AND_ALERT",
    "transaction_status": "HELD_FOR_REVIEW",
    "verification_required": true
  },
  "user_actions": [],
  "history": [
    {
      "from_status": "RECEIVED",
      "to_status": "ANALYZED",
      "timestamp": "2026-11-13T08:45:00.000000+00:00",
      "reason": "Transaction ingested and evaluated by ML engine."
    },
    {
      "from_status": "ANALYZED",
      "to_status": "HELD_FOR_REVIEW",
      "timestamp": "2026-11-13T08:45:00.000000+00:00",
      "reason": "Primary Random Forest model voted 85.0% fraud consensus."
    },
    {
      "from_status": "HELD_FOR_REVIEW",
      "to_status": "USER_CONFIRMED",
      "timestamp": "2026-11-13T08:46:12.000000+00:00",
      "reason": "Cardholder confirmed transaction was authorized; however, original ML High-Risk classification is permanently preserved for security review."
    }
  ],
  "simulation": true
}
```

---

### 5. `GET /api/protection/incidents`
Lists all security incident records in the active session.

**Query Parameters:**
- `transaction_id` *(optional)*: Filter by transaction ID.
- `incident_type` *(optional)*: Filter by incident type (e.g., `UNAUTHORIZED_TRANSACTION`).

**Success Response (HTTP 200 OK):**
```json
{
  "success": true,
  "count": 1,
  "incidents": [
    {
      "incident_id": "INC-7B8C9D0E1F",
      "transaction_id": "TX-MUM-101",
      "user_id": null,
      "incident_type": "UNAUTHORIZED_TRANSACTION",
      "original_ml_prediction": "Fraudulent",
      "original_risk_score": 0.85,
      "protection_action": "DISPUTED_BY_USER",
      "user_response": "REPORT_UNAUTHORIZED",
      "incident_status": "OPEN",
      "notes": "Card details were cloned; I did not make this purchase.",
      "created_at": "2026-11-13T08:47:00.000000+00:00"
    }
  ],
  "persistence": "In-memory simulation record (Supabase PostgreSQL integration pending)"
}
```

---

## 7. Security Incident Management Workflow

1. **Automated Incident Logging:**  
   When a transaction triggers the High-Risk threshold (`fraud_score >= 0.70`), the Protection Engine automatically generates an incident of type `HIGH_RISK_TRANSACTION`.
2. **Cardholder Escalation:**  
   When a user clicks "I did not authorize this transaction", an incident of type `UNAUTHORIZED_TRANSACTION` is created, linking the original tree-vote score and customer statement.
3. **Investigation Audit Trail:**  
   Every state transition is timestamped with UTC ISO 8601 formatting.
4. **Data Hygiene Guarantee:**  
   No passwords, cardholder PINs, full PANs, or private API keys are ever stored in incident records.

---

## 8. Test Suite Verification & Results

The test suite covers all 13 specific requirements established in Step 16:

```powershell
& "d:\A. ZProjects\FraudShield AI\.venv\Scripts\python.exe" "02_Sumedha_Kulkarni_Backend/test_protection_engine.py"
```

**Results:**
```text
test_01_low_risk_classification ...................................... ok
test_02_medium_risk_classification ................................... ok
test_03_high_risk_classification ..................................... ok
test_04_missing_ml_prediction ........................................ ok
test_05_invalid_score ................................................ ok
test_06_invalid_transaction_input .................................... ok
test_07_invalid_status_transition .................................... ok
test_08_user_confirms_authorized_transaction ......................... ok
test_09_user_reports_unauthorized_transaction ........................ ok
test_10_high_risk_transaction_remains_under_review_after_user_confirmation .. ok
test_11_original_ml_prediction_is_preserved .......................... ok
test_12_api_error_handling ........................................... ok
test_13_existing_ml_prediction_functionality_unaffected ............... ok

----------------------------------------------------------------------
Ran 13 tests in 1.922s
OK
```

**Existing Backend Regression Suite:**
```powershell
& "d:\A. ZProjects\FraudShield AI\.venv\Scripts\python.exe" "02_Sumedha_Kulkarni_Backend/test_backend.py"
```
**Results:** `Ran 14 tests in 30.030s — OK (Zero regressions).`

---

## 9. Current Limitations & Planned Future Improvements

### Current Limitations
1. **In-Memory Volatility:**  
   Transaction records and security incidents currently persist in thread-safe memory dictionaries for the duration of the server process. If Flask restarts, session history is reset.
2. **Uncalibrated Score Dependency:**  
   The primary `fraud_score` is an ensemble tree-vote fraction. While practical for establishing tiered demonstration bands, true banking probabilities require formal calibration.
3. **No Direct Card Scheme Rails:**  
   Protective holds and alerts are simulated in-app. The system cannot inject ISO 8583 authorization decline codes into external payment networks.

### Planned Future Features (Supabase Integration)
- **Supabase PostgreSQL Schema:** Storing transactions in a persistent `transactions` table and incidents in an `incidents` table.
- **Row-Level Security (RLS):** Enforcing that authenticated users can only view or dispute their own transactions.
- **Supabase Auth Verification:** Verifying JWT access tokens in Flask for strict ownership checks on `/api/protection/confirm` and `/api/protection/report`.
- **Probability Calibration Pipeline:** Fitting Platt scaling or Isotonic Regression on Random Forest outputs using cross-validation.
- **Automated Webhooks:** Dispatching encrypted email or SMS alerts to the cardholder upon Medium/High risk holds.

