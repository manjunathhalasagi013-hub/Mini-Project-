# FraudShield AI – Database Schema & Row Level Security (RLS) Guide
**Author:** FraudShield AI Architecture & Database Team  
**Module:** `05_Common_Project_Resources/schema.sql`  
**Target Platform:** Supabase PostgreSQL (Standard/Enterprise Cloud)  
**Date:** November 2026

---

## 1. Overview & Architecture

The FraudShield AI database layer is built directly upon Supabase PostgreSQL to enforce strict **Zero-Trust Multi-Tenant Isolation** for all financial security operations.

Every table enforces Row Level Security (RLS) policies grounded in cryptographic session claims via `auth.uid()`. Even if an adversary intercepts or crafts raw HTTP requests to PostgREST, PostgreSQL automatically rejects any operation attempting to access or modify records belonging to other analysts or organizations.

---

## 2. Table Definitions

### Table 1: `public.profiles`
Stores human identity metadata linked 1:1 with Supabase Auth internal identities (`auth.users`).

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY, REFERENCES auth.users(id) ON DELETE CASCADE` | Internal cryptographic identity |
| `user_code` | `TEXT` | `UNIQUE, NOT NULL` | Concurrency-safe human-readable ID (`FS-2026-00001`) |
| `full_name` | `TEXT` | `NOT NULL` | Full legal or operational name |
| `organization` | `TEXT` | `DEFAULT 'Citadel Risk Operations'` | Assigned security operations center / institution |
| `role` | `TEXT` | `DEFAULT 'SecOps Analyst'` | Operational clearance tier |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Record creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Record modification timestamp |

### Table 2: `public.transactions`
Stores evaluated financial transactions including all 30 model features (`Time`, `V1`..`V28`, `Amount`).

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Internal transaction UUID |
| `user_id` | `UUID` | `NOT NULL, REFERENCES auth.users(id) ON DELETE CASCADE` | Owner UUID |
| `transaction_reference` | `TEXT` | `NOT NULL` | Public identifier (e.g. `FS-TX-984210`) |
| `amount` | `NUMERIC` | `NOT NULL, CHECK (amount >= 0.0)` | Source dataset units (non-negative) |
| `currency` | `TEXT` | `DEFAULT 'DATASET_UNITS'` | Source currency tag |
| `transaction_time` | `NUMERIC` | — | Elapsed seconds in benchmark timeline |
| `features` | `JSONB` | `NOT NULL` | Full 30-feature vector payload |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Submission timestamp |

### Table 3: `public.detection_results`
Stores genuine machine learning outputs evaluated for each transaction.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Result UUID |
| `transaction_id` | `UUID` | `NOT NULL, REFERENCES transactions(id) ON DELETE CASCADE` | Target transaction |
| `user_id` | `UUID` | `NOT NULL, REFERENCES auth.users(id) ON DELETE CASCADE` | Record owner |
| `primary_model` | `TEXT` | `DEFAULT 'Random Forest Classifier'` | Model identifier |
| `prediction` | `INTEGER` | `CHECK (prediction IN (0, 1))` | 0 = Legitimate, 1 = Fraudulent |
| `fraud_score` | `NUMERIC` | `NOT NULL` | Uncalibrated ensemble tree-vote fraction |
| `anomaly_score` | `NUMERIC` | — | Isolation Forest continuous score |
| `logistic_regression_output` | `JSONB` | — | LR probability score and verdict |
| `isolation_forest_output` | `JSONB` | — | IF anomaly score and outlier verdict |
| `inference_latency_ms` | `NUMERIC` | — | Server ML inference execution time |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Timestamp |

### Table 4: `public.audit_logs`
Append-only tamper-resistant audit ledger.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` | Audit event UUID |
| `user_id` | `UUID` | `REFERENCES auth.users(id) ON DELETE CASCADE` | Actor UUID |
| `action` | `TEXT` | `NOT NULL` | Action identifier (`USER_REGISTERED`, etc.) |
| `resource_type` | `TEXT` | `NOT NULL` | Target resource |
| `resource_id` | `UUID` | — | Resource ID |
| `metadata` | `JSONB` | `DEFAULT '{}'::jsonb` | Sanitized metadata (no passwords/tokens) |
| `created_at` | `TIMESTAMPTZ` | `DEFAULT NOW()` | Timestamp |

---

## 3. Concurrency-Safe Automatic User Code Generation

To prevent race conditions during concurrent user registrations, `user_code` utilizes a database sequence:

```sql
CREATE SEQUENCE IF NOT EXISTS user_code_seq START WITH 1 INCREMENT BY 1;
```

A PostgreSQL trigger automatically generates human-readable identifiers formatted as `FS-2026-00042` whenever an account enrolls:

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    new_code TEXT;
BEGIN
    new_code := 'FS-2026-' || LPAD(NEXTVAL('user_code_seq')::TEXT, 5, '0');
    INSERT INTO public.profiles (id, user_code, full_name, organization, role, created_at, updated_at)
    VALUES (NEW.id, new_code, COALESCE(NEW.raw_user_meta_data->>'full_name', SPLIT_PART(NEW.email, '@', 1)), 'Citadel Risk Operations', 'SecOps Analyst', NOW(), NOW())
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

## 4. Row Level Security (RLS) Policy Specifications

| Table | Operation | Target Role | Policy Rule | Security Guarantee |
| :--- | :--- | :--- | :--- | :--- |
| `profiles` | `SELECT` | `authenticated` | `USING (auth.uid() = id)` | Analysts can only view their own profile |
| `profiles` | `UPDATE` | `authenticated` | `USING (auth.uid() = id) WITH CHECK (auth.uid() = id)` | Analysts cannot tamper with other profiles |
| `transactions` | `SELECT` | `authenticated` | `USING (auth.uid() = user_id)` | Strict cross-user transaction isolation |
| `transactions` | `INSERT` | `authenticated` | `WITH CHECK (auth.uid() = user_id)` | Users can only store transactions under own ID |
| `transactions` | `DELETE` | `authenticated` | `USING (auth.uid() = user_id)` | Users cannot delete foreign transactions |
| `detection_results`| `SELECT` | `authenticated` | `USING (auth.uid() = user_id)` | Only owner can review ML risk outputs |
| `detection_results`| `INSERT` | `authenticated` | `WITH CHECK (auth.uid() = user_id)` | Results cannot be mapped to foreign users |
| `audit_logs` | `SELECT` | `authenticated` | `USING (auth.uid() = user_id)` | User-scoped audit history view |

---

## 5. How to Apply the Schema in Supabase

1. Open your **Supabase Project Dashboard** (https://supabase.com/dashboard).
2. Navigate to **SQL Editor** in the left sidebar.
3. Click **New Query**.
4. Open [`05_Common_Project_Resources/schema.sql`](file:///d:/A.%20ZProjects/FraudShield%20AI/05_Common_Project_Resources/schema.sql).
5. Copy the entire contents of `schema.sql` and paste into the Supabase SQL Editor.
6. Click **Run** (green button).
7. Verify in **Table Editor** that `profiles`, `transactions`, `detection_results`, and `audit_logs` are created with RLS enabled (indicated by a shield icon next to each table name).

