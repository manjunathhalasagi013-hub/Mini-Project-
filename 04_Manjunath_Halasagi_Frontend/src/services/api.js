/**
 * FraudShield AI – API Service Layer
 * Communicates with Flask backend (http://127.0.0.1:5000)
 * and Supabase PostgreSQL database.
 */

import { AUDITED_METRICS } from '../data/mockData';

const BACKEND_BASE_URL = 'http://127.0.0.1:5000';

/**
 * Performs a fetch request with an AbortController timeout and explicit
 * offline/connection failure tagging (`err.isBackendOffline = true`).
 */
async function fetchBackend(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (err) {
    clearTimeout(timeoutId);
    const offlineErr = new Error(
      'BACKEND_OFFLINE: Unable to connect to Flask inference service on http://127.0.0.1:5000. ' +
        'Please ensure the Python backend server is running.'
    );
    offlineErr.isBackendOffline = true;
    offlineErr.originalError = err;
    throw offlineErr;
  }
}

export const apiService = {
  /**
   * Evaluates a single transaction via Flask backend.
   * In normal live mode, does NOT silently fake scores if Flask is unreachable.
   *
   * @param {Object} transactionData - Must contain Time, Amount, and V1..V28
   * @param {String} selectedModel - 'rf', 'lr', or 'iforest'
   * @param {Object} options - { token: string|null, forceDemo: boolean }
   */
  async predictTransaction(transactionData, selectedModel = 'rf', options = {}) {
    const { token = null, forceDemo = false } = options;
    const startTime = performance.now();

    if (forceDemo) {
      return this._simulatePrediction(transactionData, selectedModel, startTime);
    }

    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetchBackend(
      `${BACKEND_BASE_URL}/api/predict`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          transaction: transactionData,
          model: selectedModel,
        }),
      },
      8000
    );

    const roundtripLatency = parseFloat((performance.now() - startTime).toFixed(1));

    if (response.ok) {
      const liveResult = await response.json();
      return {
        ...liveResult,
        is_mock: false,
        source: 'Live Flask API (:5000)',
        roundtrip_latency_ms: roundtripLatency,
        evaluated_features: liveResult.evaluated_features || {
          Amount: parseFloat(transactionData.Amount) || 0,
          Time: parseFloat(transactionData.Time) || 0,
          V14: parseFloat(transactionData.V14) || 0,
          V17: parseFloat(transactionData.V17) || 0,
          V12: parseFloat(transactionData.V12) || 0,
          V10: parseFloat(transactionData.V10) || 0,
          V4: parseFloat(transactionData.V4) || 0,
        },
      };
    }

    const errorData = await response.json().catch(() => ({}));
    const message = errorData.message || `Backend inference failed with status ${response.status}.`;
    const err = new Error(message);
    err.status = response.status;
    err.errorType = errorData.error_type || 'BackendError';
    throw err;
  },

  /**
   * Deliberate, explicitly labeled academic demonstration simulation.
   * Only used when the user deliberately clicks "Run Demo Test Instead".
   */
  _simulatePrediction(transactionData, selectedModel, startTime) {
    const latency = parseFloat((performance.now() - startTime + Math.random() * 4 + 2).toFixed(1));
    const v14 = parseFloat(transactionData.V14 || 0);
    const v17 = parseFloat(transactionData.V17 || 0);
    const v12 = parseFloat(transactionData.V12 || 0);
    const v10 = parseFloat(transactionData.V10 || 0);
    const amount = parseFloat(transactionData.Amount || 0);

    let isFraud = false;
    let fraudScore = 0.04;
    let anomalyScore = -0.09;

    if (v14 < -3.5 || v17 < -3.0 || (v12 < -2.0 && v10 < -1.5) || (amount > 1800 && v14 < -1.5)) {
      isFraud = true;
      fraudScore = Math.min(0.98, Math.max(0.68, 0.75 + Math.abs(v14) * 0.04));
      anomalyScore = 0.12 + Math.abs(v14) * 0.02;
    } else {
      isFraud = false;
      fraudScore = Math.max(0.01, Math.min(0.24, 0.02 + Math.abs(v14) * 0.01));
      anomalyScore = -0.1 + Math.random() * 0.03;
    }

    const fraudScoreFloat = parseFloat(fraudScore.toFixed(4));
    const riskLevel = fraudScoreFloat >= 0.7 ? 'HIGH' : fraudScoreFloat >= 0.35 ? 'MEDIUM' : 'LOW';

    return {
      status: 'success',
      transaction_id: transactionData.transaction_id || `DEMO-TX-${Math.floor(10000 + Math.random() * 90000)}`,
      timestamp: new Date().toISOString(),
      prediction: isFraud ? 'Fraudulent' : 'Legitimate',
      is_fraud: isFraud,
      fraud_score: fraudScoreFloat,
      anomaly_score: parseFloat(anomalyScore.toFixed(4)),
      recommendation: isFraud
        ? 'High fraud risk detected – payment frozen and held for step-up verification (Simulation)'
        : 'Low risk – transaction cleared for settlement (Simulation)',
      model_name:
        selectedModel === 'lr'
          ? 'Logistic Regression Baseline'
          : selectedModel === 'iforest'
            ? 'Isolation Forest Anomaly Detector'
            : 'Random Forest Classifier',
      model_version: '1.0.0 (Academic Simulation)',
      is_mock: true,
      source: 'Academic Demonstration Simulator (Offline Mode)',
      inference_latency_ms: latency,
      roundtrip_latency_ms: latency,
      protection: {
        risk_level: riskLevel,
        recommended_action: riskLevel === 'HIGH' ? 'HOLD_AND_ALERT' : riskLevel === 'MEDIUM' ? 'REQUIRE_VERIFICATION' : 'ALLOW',
        transaction_status: riskLevel === 'HIGH' ? 'HELD_FOR_REVIEW' : riskLevel === 'MEDIUM' ? 'PENDING_VERIFICATION' : 'APPROVED',
        message: riskLevel === 'HIGH'
          ? 'High model-risk result. This transaction is on simulated hold within FraudShield AI.'
          : riskLevel === 'MEDIUM'
          ? 'Unusual activity detected. Verification recommended before clearing.'
          : 'Low model-risk result. Passed automated screening policy.',
      },
      logistic_regression_result: {
        prediction: isFraud ? 'Fraudulent' : 'Legitimate',
        is_fraud: isFraud,
        score: isFraud ? 0.912 : 0.038,
      },
      isolation_forest_result: {
        prediction: isFraud ? 'Fraudulent' : 'Legitimate',
        is_fraud: isFraud,
        anomaly_score: parseFloat(anomalyScore.toFixed(4)),
      },
      evaluated_features: {
        Amount: amount,
        Time: parseFloat(transactionData.Time) || 86400,
        V14: v14,
        V17: v17,
        V12: v12,
        V10: v10,
        V4: parseFloat(transactionData.V4 || 0),
        V11: parseFloat(transactionData.V11 || 0),
      },
      limitations:
        'Demonstration simulation. Outputs are generated by local heuristic rules and do not reflect server-side machine learning inference.',
    };
  },

  /**
   * Persists an evaluated transaction and its ML detection result to Supabase PostgreSQL.
   */
  async saveTransactionToSupabase(supabaseClient, { userId, transactionData, predictionResult }) {
    if (!supabaseClient || !userId) {
      return { success: false, error: 'User not authenticated or Supabase not initialized' };
    }

    try {
      const txRef = predictionResult.transaction_id || `FS-TX-${Date.now().toString().slice(-6)}`;
      const amountVal = parseFloat(transactionData.Amount) || 0.0;
      const timeVal = parseFloat(transactionData.Time) || 0.0;

      const { data: txRow, error: txError } = await supabaseClient
        .from('transactions')
        .insert({
          user_id: userId,
          transaction_reference: txRef,
          amount: amountVal,
          currency: 'INR',
          transaction_time: timeVal,
          features: transactionData,
        })
        .select()
        .single();

      if (txError) {
        console.warn('[FraudShield AI Database] Failed to save transaction record:', txError.message);
        return { success: false, error: txError.message };
      }

      const { error: resultError } = await supabaseClient
        .from('detection_results')
        .insert({
          transaction_id: txRow.id,
          user_id: userId,
          primary_model: predictionResult.model_name || 'Random Forest Classifier',
          prediction: predictionResult.is_fraud ? 1 : 0,
          fraud_score: predictionResult.fraud_score ?? 0.0,
          anomaly_score: predictionResult.anomaly_score ?? 0.0,
          logistic_regression_output: predictionResult.logistic_regression_result || null,
          isolation_forest_output: predictionResult.isolation_forest_result || null,
          inference_latency_ms: predictionResult.inference_latency_ms || null,
        })
        .select()
        .single();

      if (resultError) {
        console.warn('[FraudShield AI Database] Failed to save detection result:', resultError.message);
      }

      return { success: true, transactionId: txRow.id, record: txRow };
    } catch (err) {
      console.warn('[FraudShield AI Database] Unexpected database error:', err);
      return { success: false, error: err.message };
    }
  },

  /**
   * Queries historical transactions belonging strictly to the authenticated user.
   */
  async fetchUserTransactions(supabaseClient, userId, limit = 50) {
    if (!supabaseClient || !userId) {
      return { success: false, data: [], error: 'User not authenticated' };
    }

    try {
      const { data, error } = await supabaseClient
        .from('transactions')
        .select(`
          id,
          transaction_reference,
          amount,
          currency,
          transaction_time,
          features,
          created_at,
          detection_results (
            id,
            primary_model,
            prediction,
            fraud_score,
            anomaly_score,
            inference_latency_ms
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        return { success: false, data: [], error: error.message };
      }

      return { success: true, data: data || [] };
    } catch (err) {
      return { success: false, data: [], error: err.message };
    }
  },

  /**
   * Returns audited performance metrics for all three models
   */
  getAuditedMetrics() {
    return AUDITED_METRICS;
  },

  /**
   * Evaluates protection decision via Flask Backend Protection Engine.
   * Properly reports offline status (`isBackendOffline = true`) on network failures.
   */
  async evaluateProtection(transactionData, token = null, transactionId = null) {
    if (!token) {
      const authErr = new Error(
        'Authentication required: A valid Supabase session is required to evaluate transaction protection. Please sign in.'
      );
      authErr.status = 401;
      authErr.errorType = 'UnauthorizedError';
      throw authErr;
    }

    const startTime = performance.now();
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    const payload = { transaction: transactionData };
    if (transactionId) {
      payload.transaction_id = transactionId;
    }

    const response = await fetchBackend(
      `${BACKEND_BASE_URL}/api/protection/evaluate`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      },
      8000
    );

    const roundtripLatency = parseFloat((performance.now() - startTime).toFixed(1));

    if (response.ok) {
      const data = await response.json();
      return {
        ...data,
        is_mock: false,
        roundtrip_latency_ms: roundtripLatency,
        source: 'Live Flask Protection Engine (:5000)',
      };
    }

    const errData = await response.json().catch(() => ({}));
    const err = new Error(errData.message || `Protection evaluation failed with status ${response.status}`);
    err.status = response.status;
    err.errorType = errData.error_type || 'BackendError';
    throw err;
  },

  /**
   * Confirms a transaction as cardholder-authorized with Bearer token authentication
   */
  async confirmTransaction(transactionId, notes = '', token = null) {
    if (!token) {
      const authErr = new Error('Authentication required: A valid Supabase session is required to confirm transactions.');
      authErr.status = 401;
      throw authErr;
    }

    const response = await fetchBackend(
      `${BACKEND_BASE_URL}/api/protection/confirm`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ transaction_id: transactionId, notes }),
      },
      8000
    );
    if (response.ok) {
      return await response.json();
    }
    const errData = await response.json().catch(() => ({}));
    const err = new Error(errData.message || `Confirmation failed with status ${response.status}`);
    err.status = response.status;
    throw err;
  },

  /**
   * Reports a transaction as cardholder-unauthorized with Bearer token authentication
   */
  async reportUnauthorized(transactionId, reason = '', token = null) {
    if (!token) {
      const authErr = new Error('Authentication required: A valid Supabase session is required to report unauthorized transactions.');
      authErr.status = 401;
      throw authErr;
    }

    const response = await fetchBackend(
      `${BACKEND_BASE_URL}/api/protection/report`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ transaction_id: transactionId, reason }),
      },
      8000
    );
    if (response.ok) {
      return await response.json();
    }
    const errData = await response.json().catch(() => ({}));
    const err = new Error(errData.message || `Dispute report failed with status ${response.status}`);
    err.status = response.status;
    throw err;
  },

  /**
   * Retrieves transaction protection status & lifecycle history
   */
  async getProtectionStatus(transactionId, token = null) {
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetchBackend(
      `${BACKEND_BASE_URL}/api/protection/status/${encodeURIComponent(transactionId)}`,
      { headers },
      8000
    );
    if (response.ok) {
      return await response.json();
    }
    const errData = await response.json().catch(() => ({}));
    const err = new Error(errData.message || `Status lookup failed with status ${response.status}`);
    err.status = response.status;
    throw err;
  },

  /**
   * Retrieves security incident records strictly scoped to authenticated caller
   */
  async getProtectionIncidents(filters = {}, token = null) {
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const query = new URLSearchParams(filters).toString();
    const url = query
      ? `${BACKEND_BASE_URL}/api/protection/incidents?${query}`
      : `${BACKEND_BASE_URL}/api/protection/incidents`;
    const response = await fetchBackend(url, { headers }, 8000);
    if (response.ok) {
      return await response.json();
    }
    const errData = await response.json().catch(() => ({}));
    const err = new Error(errData.message || `Failed to fetch incidents with status ${response.status}`);
    err.status = response.status;
    throw err;
  },

  /**
   * Checks health status of the Flask backend API
   */
  async checkHealth() {
    try {
      const response = await fetchBackend(`${BACKEND_BASE_URL}/api/health`, { method: 'GET' }, 4000);
      if (response.ok) {
        return await response.json();
      }
      return { status: 'degraded', ml_service_loaded: false };
    } catch (e) {
      return { status: 'offline', ml_service_loaded: false };
    }
  },
};

export default apiService;
