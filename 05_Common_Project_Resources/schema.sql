-- =============================================================================
-- FraudShield AI – Production Database Schema & Row Level Security (RLS)
-- Author: FraudShield AI Architecture Team
-- Database: Supabase PostgreSQL (Standard Edition)
-- Date: November 2026
-- =============================================================================

-- Enable pgcrypto extension for UUID generation if not already active
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- 1. SEQUENCE FOR CONCURRENCY-SAFE HUMAN-READABLE USER IDENTIFIERS
-- =============================================================================
CREATE SEQUENCE IF NOT EXISTS user_code_seq START WITH 1 INCREMENT BY 1;

-- =============================================================================
-- 2. TABLE: profiles
-- Stores public metadata for registered security analysts / operators.
-- Linked 1:1 with Supabase Auth internal identities (auth.users).
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    user_code TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    organization TEXT DEFAULT 'Citadel Risk Operations',
    role TEXT DEFAULT 'SecOps Analyst',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for lookup by public user code
CREATE INDEX IF NOT EXISTS idx_profiles_user_code ON public.profiles(user_code);

-- =============================================================================
-- 3. TABLE: transactions
-- Stores financial transaction records submitted for ML evaluation.
-- Contains all 30 canonical model input features (Time, V1..V28, Amount).
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    transaction_reference TEXT NOT NULL,
    amount NUMERIC NOT NULL CHECK (amount >= 0.0),
    currency TEXT DEFAULT 'DATASET_UNITS',
    transaction_time NUMERIC,
    features JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Performance indexes for user-specific history and pagination
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON public.transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_user_created ON public.transactions(user_id, created_at DESC);

-- =============================================================================
-- 4. TABLE: detection_results
-- Stores genuine machine learning outputs evaluated for each transaction.
-- Linked 1:1 or 1:N with transactions.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.detection_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES public.transactions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    primary_model TEXT NOT NULL DEFAULT 'Random Forest Classifier',
    prediction INTEGER NOT NULL CHECK (prediction IN (0, 1)),
    fraud_score NUMERIC NOT NULL,
    anomaly_score NUMERIC,
    logistic_regression_output JSONB,
    isolation_forest_output JSONB,
    inference_latency_ms NUMERIC,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Performance indexes for result queries
CREATE INDEX IF NOT EXISTS idx_detection_results_tx_id ON public.detection_results(transaction_id);
CREATE INDEX IF NOT EXISTS idx_detection_results_user_id ON public.detection_results(user_id);
CREATE INDEX IF NOT EXISTS idx_detection_results_prediction ON public.detection_results(user_id, prediction);

-- =============================================================================
-- 5. TABLE: audit_logs
-- Append-only system log tracking key actions (evaluations, escalations, signins).
-- Never logs sensitive credentials, tokens, or plaintext passphrases.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id UUID,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- =============================================================================
-- 6. AUTOMATIC PROFILE CREATION TRIGGER ON USER SIGNUP
-- Automatically fires whenever a new user is created in auth.users.
-- Configured with SECURITY DEFINER and search_path = public to avoid auth aborts.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER 
SET search_path = public
AS $$
DECLARE
    new_code TEXT;
    raw_name TEXT;
    raw_org TEXT;
    raw_role TEXT;
BEGIN
    -- Safe user code generation using sequence with fallback
    BEGIN
        new_code := 'FS-2026-' || LPAD(NEXTVAL('public.user_code_seq')::TEXT, 5, '0');
    EXCEPTION WHEN OTHERS THEN
        new_code := 'FS-' || UPPER(SUBSTRING(NEW.id::TEXT, 1, 8));
    END;

    -- Extract metadata supplied during signUp()
    raw_name := COALESCE(
        NEW.raw_user_meta_data->>'full_name', 
        NEW.raw_user_meta_data->>'name', 
        SPLIT_PART(COALESCE(NEW.email, ''), '@', 1),
        'Security Analyst'
    );
    IF raw_name = '' THEN
        raw_name := 'Security Analyst';
    END IF;

    raw_org := COALESCE(NEW.raw_user_meta_data->>'org', 'Citadel Risk Operations');
    raw_role := COALESCE(NEW.raw_user_meta_data->>'role', 'SecOps Tier 3');

    -- Insert profile safely
    INSERT INTO public.profiles (id, user_code, full_name, organization, role, created_at, updated_at)
    VALUES (NEW.id, new_code, raw_name, raw_org, raw_role, NOW(), NOW())
    ON CONFLICT (id) DO NOTHING;

    -- Record initial audit event safely (non-blocking)
    BEGIN
        INSERT INTO public.audit_logs (user_id, action, resource_type, resource_id, metadata)
        VALUES (NEW.id, 'USER_REGISTERED', 'auth.users', NEW.id, jsonb_build_object('user_code', new_code));
    EXCEPTION WHEN OTHERS THEN
        NULL;
    END;

    RETURN NEW;
EXCEPTION WHEN OTHERS THEN
    -- Fallback: never crash the core user registration transaction
    RAISE WARNING 'handle_new_user trigger encountered an error: %', SQLERRM;
    RETURN NEW;
END;
$$;

-- Recreate trigger cleanly
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================================================
-- 7. ROW LEVEL SECURITY (RLS) POLICIES
-- Strict multi-tenant zero-trust isolation using auth.uid().
-- =============================================================================

-- Enable RLS on every application table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.detection_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- PROFILES POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
    ON public.profiles FOR SELECT
    TO authenticated
    USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- -----------------------------------------------------------------------------
-- TRANSACTIONS POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can view own transactions" ON public.transactions;
CREATE POLICY "Users can view own transactions"
    ON public.transactions FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own transactions" ON public.transactions;
CREATE POLICY "Users can insert own transactions"
    ON public.transactions FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own transactions" ON public.transactions;
CREATE POLICY "Users can update own transactions"
    ON public.transactions FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own transactions" ON public.transactions;
CREATE POLICY "Users can delete own transactions"
    ON public.transactions FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- DETECTION RESULTS POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can view own detection results" ON public.detection_results;
CREATE POLICY "Users can view own detection results"
    ON public.detection_results FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own detection results" ON public.detection_results;
CREATE POLICY "Users can insert own detection results"
    ON public.detection_results FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- AUDIT LOGS POLICIES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can view own audit logs" ON public.audit_logs;
CREATE POLICY "Users can view own audit logs"
    ON public.audit_logs FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own audit logs" ON public.audit_logs;
CREATE POLICY "Users can insert own audit logs"
    ON public.audit_logs FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- =============================================================================
-- 8. CONVENIENCE VIEW: user_transaction_history_view
-- Aggregates transactions with detection results for fast UI consumption.
-- =============================================================================
CREATE OR REPLACE VIEW public.user_transaction_history AS
SELECT
    t.id AS transaction_id,
    t.user_id,
    t.transaction_reference,
    t.amount,
    t.currency,
    t.transaction_time,
    t.features,
    t.created_at,
    d.id AS detection_result_id,
    d.primary_model,
    d.prediction,
    d.fraud_score,
    d.anomaly_score,
    d.inference_latency_ms
FROM public.transactions t
LEFT JOIN public.detection_results d ON t.id = d.transaction_id;

-- Grant permissions to standard Supabase roles
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated, anon, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transactions TO authenticated, anon, service_role;
GRANT SELECT, INSERT, UPDATE ON public.detection_results TO authenticated, anon, service_role;
GRANT SELECT, INSERT ON public.audit_logs TO authenticated, anon, service_role;
GRANT SELECT ON public.user_transaction_history TO authenticated, anon, service_role;
GRANT USAGE, SELECT ON SEQUENCE public.user_code_seq TO authenticated, anon, service_role, postgres;

