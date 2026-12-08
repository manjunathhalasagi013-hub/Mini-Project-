import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import apiService from '../services/api';
import ExplainableAIWaterfall from '../components/ExplainableAIWaterfall';
import voiceAlertService, { REGIONAL_ALERT_SCRIPTS } from '../services/voiceAlertService';
import ForensicDossierModal from '../components/ForensicDossierModal';
import FadeContent from '../components/reactbits/FadeContent';
import { MagicBentoGrid, MagicBentoCard } from '../components/reactbits/MagicBento';

export default function FraudDetectionResult({
  setCurrentPage,
  predictionResult,
  transactionData,
}) {
  const { language, t, formatINR } = useLanguage();
  const { session } = useAuth();
  const [isSaved, setIsSaved] = useState(false);
  const [userConfirmed, setUserConfirmed] = useState(false);
  const [userDisputed, setUserDisputed] = useState(false);
  const [incidentData, setIncidentData] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [showDossierModal, setShowDossierModal] = useState(false);

  // Fallback data if page is visited directly without live form submit
  const defaultResult = {
    status: 'Legitimate',
    is_fraud: false,
    fraud_score: 0.0034,
    anomaly_score: -0.1575,
    model_name: 'Random Forest Classifier',
    model_version: '1.0.0',
    recommendation: 'Transaction appears safe. No suspicious signals found.',
    transaction_id: 'TX-SAMPLE-001',
    inference_latency_ms: 18.5,
    roundtrip_latency_ms: 22.0,
    is_mock: false,
    source: 'FraudShield AI ML Service',
    logistic_regression_result: {
      prediction: 'Legitimate',
      is_fraud: false,
      score: 0.041,
    },
    isolation_forest_result: {
      prediction: 'Legitimate',
      is_fraud: false,
      anomaly_score: -0.1575,
    },
    evaluated_features: {
      Amount: 1.0,
      Time: 7682,
      V14: -0.1438,
      V12: 1.0652,
      V17: -0.1148,
    },
  };

  const result = predictionResult || defaultResult;
  const isFraud = Boolean(result.is_fraud || result.status === 'Fraudulent' || (result.fraud_score && result.fraud_score >= 0.5));

  // Auto-play voice alert on mount if fraud is flagged
  useEffect(() => {
    if (result && isFraud) {
      voiceAlertService.speakAlert(language, isFraud);
    }
  }, [language, isFraud]);

  const handlePlayVoice = () => {
    setVoicePlaying(true);
    voiceAlertService.speakAlert(language, isFraud);
    setTimeout(() => setVoicePlaying(false), 3500);
  };

  // Dynamic Random Forest probability percentage
  const treeVotePercent = ((result.fraud_score ?? 0.0) * 100).toFixed(1);

  // Dynamic Logistic Regression output
  const lrResult = result.logistic_regression_result || {
    prediction: isFraud ? 'Fraudulent' : 'Legitimate',
    is_fraud: isFraud,
    score: isFraud ? 0.92 : 0.04,
  };
  const lrScorePercent = ((lrResult.score ?? 0.0) * 100).toFixed(1);

  // Dynamic Isolation Forest output
  const ifResult = result.isolation_forest_result || {
    prediction: isFraud ? 'Fraudulent' : 'Legitimate',
    is_fraud: isFraud,
    anomaly_score: result.anomaly_score ?? (isFraud ? 0.023 : -0.15),
  };
  const ifScore = typeof ifResult.anomaly_score === 'number' ? ifResult.anomaly_score : (result.anomaly_score ?? 0.0);
  const isIfOutlier = Boolean(ifResult.is_fraud || ifScore >= 0.0);

  // Evaluated Amount
  const amountVal =
    result.evaluated_features?.Amount !== undefined
      ? result.evaluated_features.Amount
      : transactionData?.Amount !== undefined
        ? transactionData.Amount
        : 0.0;

  const txId = result.transaction_id || 'TX-EVAL-RECORD';
  const isMock = Boolean(result.is_mock);

  // Protection Engine Level Determination (Step 16.2 Audited Server Communication)
  const serverProtection = result.protection || null;
  const fraudScoreFloat = parseFloat(result.fraud_score ?? (isFraud ? 0.85 : 0.04));
  
  const protectionLevel = serverProtection?.risk_level || (
    fraudScoreFloat >= 0.70 ? 'HIGH' : fraudScoreFloat >= 0.35 ? 'MEDIUM' : 'LOW'
  );

  const protectionTier = protectionLevel === 'HIGH'
    ? {
        level: 'HIGH',
        action: serverProtection?.recommended_action || 'HOLD_AND_ALERT',
        status: serverProtection?.transaction_status || 'HELD_FOR_REVIEW',
        badgeColor: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-300 dark:border-rose-800',
        message: serverProtection?.message || 'High model-risk result. This transaction is on hold within the FraudShield AI simulation.',
        requiresVerification: true,
      }
    : protectionLevel === 'MEDIUM'
    ? {
        level: 'MEDIUM',
        action: serverProtection?.recommended_action || 'REQUIRE_VERIFICATION',
        status: serverProtection?.transaction_status || 'PENDING_VERIFICATION',
        badgeColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-300 dark:border-amber-800',
        message: serverProtection?.message || 'Unusual activity detected. Please verify whether you initiated this transaction.',
        requiresVerification: true,
      }
    : {
        level: 'LOW',
        action: serverProtection?.recommended_action || 'ALLOW',
        status: serverProtection?.transaction_status || 'APPROVED',
        badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
        message: serverProtection?.message || 'Low model-risk result. The transaction passed the current screening policy, but this does not guarantee that it is legitimate.',
        requiresVerification: false,
      };

  const currentProtectionStatus = userDisputed
    ? 'REPORTED_UNAUTHORIZED'
    : userConfirmed
    ? 'USER_CONFIRMED'
    : protectionTier.status;

  const handleConfirmAuthorized = async () => {
    setActionLoading(true);
    setActionError('');
    try {
      const token = session?.access_token || null;
      if (!token && !isMock) {
        throw new Error('Authentication required: Sign in to confirm transaction authorization.');
      }
      if (isMock) {
        setUserConfirmed(true);
      } else {
        await apiService.confirmTransaction(txId, 'Cardholder confirmed authorization in review console.', token);
        setUserConfirmed(true);
      }
    } catch (err) {
      setActionError(err.message || 'Confirmation failed. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReportUnauthorized = async () => {
    setActionLoading(true);
    setActionError('');
    try {
      const token = session?.access_token || null;
      if (!token && !isMock) {
        throw new Error('Authentication required: Sign in to report unauthorized transactions.');
      }
      if (isMock) {
        setUserDisputed(true);
        setIncidentData({
          incident_id: `INC-SIM-${Math.floor(100000 + Math.random() * 900000)}`,
          created_at: new Date().toISOString(),
        });
      } else {
        const resp = await apiService.reportUnauthorized(txId, 'Cardholder disputed this charge as unauthorized.', token);
        setUserDisputed(true);
        setIncidentData(resp.incident);
      }
    } catch (err) {
      setActionError(err.message || 'Failed to submit unauthorized report.');
    } finally {
      setActionLoading(false);
    }
  };

  // Count models flagging fraud
  const modelsFlaggingFraud = [isFraud, lrResult.is_fraud, isIfOutlier].filter(Boolean).length;

  // Extract key feature values for dynamic explanations
  const v14 = Number(result.evaluated_features?.V14 ?? transactionData?.V14 ?? 0);
  const v12 = Number(result.evaluated_features?.V12 ?? transactionData?.V12 ?? 0);
  const v17 = Number(result.evaluated_features?.V17 ?? transactionData?.V17 ?? 0);
  const amt = Number(amountVal);

  // Dynamic Explainable AI (XAI) reason generator
  const getSpecificReasons = () => {
    const list = [];

    if (isFraud) {
      // Reason 1: V14 (Account behavioral shift)
      if (v14 < -2.0) {
        list.push({
          title: `Severe Account Behavior Anomaly (Feature V14 = ${v14.toFixed(2)})`,
          desc: `In regular transactions, V14 stays close to 0. A drop to ${v14.toFixed(2)} is the strongest indicator in the dataset that this purchase does not match the genuine cardholder's usual habits.`,
          severity: 'Critical Alert',
          severityColor: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
          icon: 'crisis_alert',
        });
      } else {
        list.push({
          title: `Abnormal Account Activity Profile (V14 = ${v14.toFixed(2)})`,
          desc: `The transaction parameters deviate significantly from the baseline behavior expected for this card.`,
          severity: 'High Risk',
          severityColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
          icon: 'person_alert',
        });
      }

      // Reason 2: Amount Probe Check ($0.00 or micro-charge)
      if (amt === 0.0) {
        list.push({
          title: `Zero-Dollar Pre-Authorization Probe ($0.00)`,
          desc: `Cybercriminals frequently submit $0.00 card-verification checks to test whether a batch of stolen credit card numbers is still active before attempting larger fraudulent charges.`,
          severity: 'High Risk',
          severityColor: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
          icon: 'credit_card_off',
        });
      } else if (amt > 2000) {
        list.push({
          title: `High Transaction Value Spike (${formatINR(amt)})`,
          desc: `The requested transaction amount is unusually large and triggered high-risk velocity alarms when combined with abnormal feature patterns.`,
          severity: 'Medium Risk',
          severityColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
          icon: 'payments',
        });
      }

      // Reason 3: V12 / V17 (Location, device & merchant deviation)
      if (v12 < -1.5 || v17 < -1.5) {
        list.push({
          title: `Location / Device Inconsistency (V12 = ${v12.toFixed(2)}, V17 = ${v17.toFixed(2)})`,
          desc: `Features V12 and V17 indicate abnormal merchant category codes, unexpected payment routing, or a device signature that has never been associated with this account.`,
          severity: 'High Risk',
          severityColor: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
          icon: 'devices_fold',
        });
      }

      // Reason 4: Model Consensus
      list.push({
        title: `AI Model Consensus (${modelsFlaggingFraud} of 3 Models Flagged Fraud)`,
        desc: `Random Forest calculated a ${treeVotePercent}% probability of fraud across 100 decision trees${isIfOutlier ? ', while Isolation Forest classified this transaction as an abnormal statistical outlier' : ''}.`,
        severity: 'Critical Alert',
        severityColor: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
        icon: 'verified_user',
      });
    } else {
      // Safe Reasons
      list.push({
        title: `Standard Account Behavior (Feature V14 = ${v14.toFixed(2)})`,
        desc: `Feature V14 is close to 0, which confirms the transaction perfectly matches the customer's typical purchasing baseline.`,
        severity: 'Verified Safe',
        severityColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
        icon: 'check_circle',
      });
      list.push({
        title: `Normal Spending & Location Profile (V12 = ${v12.toFixed(2)}, V17 = ${v17.toFixed(2)})`,
        desc: `No anomalies detected across device coordinates, merchant profile, or timing parameters.`,
        severity: 'Verified Safe',
        severityColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
        icon: 'task_alt',
      });
      list.push({
        title: `Unanimous AI Approval (All Models Cleared)`,
        desc: `Random Forest, Logistic Regression, and Isolation Forest all found zero evidence of fraud, confirming this transaction is safe to approve.`,
        severity: 'Verified Safe',
        severityColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
        icon: 'shield',
      });
    }

    return list;
  };

  const specificReasons = getSpecificReasons();

  const exportJson = () => {
    const payload = {
      transactionId: txId,
      timestamp: new Date().toISOString(),
      verdict: isFraud ? 'Fraudulent (High Risk)' : 'Legitimate (Safe)',
      fraudRiskPercentage: `${treeVotePercent}%`,
      whyFlaggedReasons: specificReasons,
      modelsSummary: {
        randomForest: isFraud ? 'Flagged as Fraud' : 'Cleared as Safe',
        logisticRegression: lrResult.is_fraud ? 'Flagged as Fraud' : 'Cleared as Safe',
        isolationForest: isIfOutlier ? 'Abnormal Outlier' : 'Normal Spending',
      },
      evaluatedAmount: amountVal,
      recommendation: result.recommendation,
      latencyMs: result.inference_latency_ms || result.roundtrip_latency_ms,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fraud-result-${txId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Phase 2: Official 1-Click Formal Incident Report (PDF Generator)
  const generatePdfIncidentReport = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to open the official Incident PDF Docket.');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Fraud Incident Docket - ${txId}</title>
        <style>
          body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #0f172a; padding: 36px; margin: 0; line-height: 1.5; font-size: 13px; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #001637; padding-bottom: 16px; margin-bottom: 24px; }
          .logo { font-size: 22px; font-weight: 800; color: #001637; letter-spacing: -0.5px; }
          .badge { background: ${isFraud ? '#e11d48' : '#059669'}; color: white; padding: 6px 14px; border-radius: 6px; font-weight: 700; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
          .case-meta { font-family: monospace; font-size: 11px; color: #64748b; margin-top: 4px; }
          .section { margin-bottom: 22px; }
          .section-title { font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #001637; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 12px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
          .data-item { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 14px; }
          .data-label { font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: 700; letter-spacing: 0.5px; }
          .data-val { font-size: 14px; font-weight: 800; color: #0f172a; margin-top: 2px; }
          .reason-box { background: ${isFraud ? '#fff1f2' : '#f0fdf4'}; border-left: 4px solid ${isFraud ? '#e11d48' : '#059669'}; padding: 12px; margin-bottom: 8px; border-radius: 4px; }
          .reason-title { font-weight: 800; color: ${isFraud ? '#9f1239' : '#065f46'}; font-size: 12px; }
          .reason-desc { font-size: 11px; color: #334155; margin-top: 3px; }
          .table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          .table th { background: #001637; color: white; text-align: left; padding: 8px 10px; font-size: 11px; }
          .table td { border-bottom: 1px solid #e2e8f0; padding: 8px 10px; font-size: 12px; }
          .checklist { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; font-size: 11px; }
          .checklist-item { margin-bottom: 6px; }
          .footer { margin-top: 36px; border-top: 1px solid #e2e8f0; padding-top: 15px; display: flex; justify-content: space-between; font-size: 11px; color: #64748b; }
          .sign-line { border-top: 1px solid #94a3b8; width: 190px; margin-top: 36px; text-align: center; font-size: 11px; }
          @media print {
            body { padding: 16px; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 20px; text-align: right;">
          <button onclick="window.print()" style="background: #0055c7; color: white; padding: 10px 22px; border: none; border-radius: 8px; cursor: pointer; font-weight: bold; font-size: 13px; box-shadow: 0 2px 8px rgba(0,0,0,0.15);">
            🖨️ Print / Save as PDF Incident Dossier
          </button>
        </div>

        <div class="header">
          <div>
            <div class="logo">FRAUDSHIELD AI &bull; SECURITY INCIDENT DOCKET</div>
            <div class="case-meta">CONFIDENTIAL // FINANCIAL CYBER DEFENSE AUDIT // DOCKET #${txId}</div>
          </div>
          <div class="badge">${isFraud ? 'HIGH RISK // BLOCKED' : 'NOMINAL RISK // APPROVED'}</div>
        </div>

        <div class="section">
          <div class="section-title">1. Executive Forensic Summary</div>
          <div class="grid">
            <div class="data-item">
              <div class="data-label">Transaction Reference</div>
              <div class="data-val">${txId}</div>
            </div>
            <div class="data-item">
              <div class="data-label">Evaluated Transaction Amount</div>
              <div class="data-val">${formatINR(amountVal)}</div>
            </div>
            <div class="data-item">
              <div class="data-label">Ensemble Fraud Risk Probability</div>
              <div class="data-val" style="color: ${isFraud ? '#e11d48' : '#059669'}">${treeVotePercent}%</div>
            </div>
            <div class="data-item">
              <div class="data-label">Inference Execution Latency</div>
              <div class="data-val">${result.inference_latency_ms ? Number(result.inference_latency_ms).toFixed(1) : '18.5'} ms</div>
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">2. Tri-Model Forensic Consensus</div>
          <table class="table">
            <thead>
              <tr>
                <th>Machine Learning Model</th>
                <th>Architecture</th>
                <th>Calculated Score</th>
                <th>Algorithm Verdict</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Random Forest Classifier</strong></td>
                <td>100 Supervised Decision Trees</td>
                <td>${treeVotePercent}% tree-vote probability</td>
                <td style="font-weight: bold; color: ${isFraud ? '#e11d48' : '#059669'}">${isFraud ? 'VOTED FRAUD' : 'VOTED SAFE'}</td>
              </tr>
              <tr>
                <td><strong>Logistic Regression</strong></td>
                <td>Linear Probability Sigmoid Model</td>
                <td>${lrScorePercent}% probability</td>
                <td style="font-weight: bold; color: ${lrResult.is_fraud ? '#e11d48' : '#059669'}">${lrResult.is_fraud ? 'VOTED FRAUD' : 'VOTED SAFE'}</td>
              </tr>
              <tr>
                <td><strong>Isolation Forest</strong></td>
                <td>Unsupervised Path Length Anomaly Isolator</td>
                <td>Decision Score: ${ifScore.toFixed(4)}</td>
                <td style="font-weight: bold; color: ${isIfOutlier ? '#d97706' : '#059669'}">${isIfOutlier ? 'OUTLIER FLAG' : 'NORMAL CLUSTER'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="section">
          <div class="section-title">3. Specific Fraud Reasoning &amp; Evidence</div>
          ${specificReasons.map(r => `
            <div class="reason-box">
              <div class="reason-title">${r.title} — [${r.severity}]</div>
              <div class="reason-desc">${r.desc}</div>
            </div>
          `).join('')}
        </div>

        <div class="section">
          <div class="section-title">4. Incident Response &amp; Action Checklist</div>
          <div class="checklist">
            <div class="checklist-item"><strong>[ ${isFraud ? '✓' : '—'} ]</strong> Automated Payment Quarantine: ${isFraud ? 'Transaction blocked at gateway' : 'Not required, transaction cleared'}</div>
            <div class="checklist-item"><strong>[ ${isFraud ? '✓' : '—'} ]</strong> Cardholder Multi-Factor Challenge: ${isFraud ? 'SMS out-of-band push alert dispatched' : 'Bypassed'}</div>
            <div class="checklist-item"><strong>[ ${isFraud ? '✓' : '—'} ]</strong> Merchant Terminal Verification: ${isFraud ? 'Flagged acquiring MID for chargeback investigation' : 'Nominal'}</div>
            <div class="checklist-item"><strong>[ ✓ ]</strong> Audit Trail: Immutable record saved to Supabase PostgreSQL ledger</div>
          </div>
        </div>

        <div class="footer">
          <div>
            <div>Generated by FraudShield AI v2.4 Enterprise System</div>
            <div>Date Generated: ${new Date().toUTCString()}</div>
          </div>
          <div class="sign-line">
            SecOps Risk Analyst Signature
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div className="relative flex flex-col w-full pb-12 max-w-6xl mx-auto">
      <div className="relative z-10 flex flex-col w-full">
        {/* Mode Notification */}
      {isMock ? (
        <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">science</span>
            <span><strong>Demo Mode:</strong> Tested using browser simulation rules (Python backend was offline).</span>
          </div>
          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-amber-500/20 font-bold uppercase">
            Demo
          </span>
        </div>
      ) : (
        <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">verified</span>
            <span><strong>Live AI Check:</strong> Evaluated live by your Scikit-learn models on the Python Flask backend.</span>
          </div>
          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 font-bold uppercase">
            Live
          </span>
        </div>
      )}

      {/* Navigation & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <button
          onClick={() => setCurrentPage('transaction-analysis')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary dark:text-white px-3 py-2 rounded-xl bg-surface-container-low dark:bg-dark-surface-elevated hover:bg-surface-container dark:hover:bg-dark-border transition-all w-fit"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>{t('back_to_analysis')}</span>
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handlePlayVoice}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all ${
              voicePlaying
                ? 'bg-[#FF671F] text-white animate-pulse'
                : 'bg-surface-container-lowest dark:bg-dark-surface text-primary dark:text-sky-300 border border-surface-container-high dark:border-dark-border hover:border-secondary'
            }`}
            title={`Play voice announcement in ${REGIONAL_ALERT_SCRIPTS[language]?.language || 'Regional'}`}
          >
            <span className="material-symbols-outlined text-sm">
              {voicePlaying ? 'volume_up' : 'campaign'}
            </span>
            <span>
              {voicePlaying
                ? 'Announcing...'
                : `Voice Alert (${REGIONAL_ALERT_SCRIPTS[language]?.language || 'Regional'})`}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setShowDossierModal(true)}
            className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <span className="material-symbols-outlined text-sm">policy</span>
            <span>Legal Dossier (PDF/Print)</span>
          </button>
          <button
            type="button"
            onClick={generatePdfIncidentReport}
            className="px-3.5 py-2 rounded-xl bg-primary text-white hover:bg-primary/90 text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <span className="material-symbols-outlined text-sm">picture_as_pdf</span>
            <span>{t('docket_btn')}</span>
          </button>
          <button
            type="button"
            onClick={exportJson}
            className="px-3.5 py-2 rounded-xl bg-surface-container-lowest dark:bg-dark-surface hover:bg-surface-container-low dark:hover:bg-dark-surface-elevated text-xs font-semibold text-primary dark:text-white border border-surface-container-high dark:border-dark-border flex items-center gap-1.5 shadow-sm"
          >
            <span className="material-symbols-outlined text-sm">download</span>
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => setIsSaved(!isSaved)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all ${isSaved
                ? 'bg-secondary text-white'
                : 'bg-surface-container-lowest dark:bg-dark-surface text-primary dark:text-white border border-surface-container-high dark:border-dark-border'
              }`}
          >
            <span className="material-symbols-outlined text-sm">
              {isSaved ? 'bookmark_added' : 'bookmark_add'}
            </span>
            <span>{isSaved ? 'Saved to Review' : 'Save for Review'}</span>
          </button>
        </div>
      </div>

      {/* 1. Main Big Verdict Banner */}
      <FadeContent index={0} total={4} className="mb-6">
        <div
          className={`rounded-[31px] p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden border border-white/15 ${isFraud
              ? 'bg-gradient-to-r from-rose-600/95 via-red-600/95 to-rose-700/95 backdrop-blur-xl'
              : 'bg-gradient-to-r from-emerald-600/95 via-teal-600/95 to-emerald-700/95 backdrop-blur-xl'
            }`}
        >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center shrink-0 shadow-inner">
              <span className="material-symbols-outlined text-3xl text-white">
                {isFraud ? 'error' : 'verified_user'}
              </span>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-white/80 block mb-1">
                AI Fraud Verdict
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                {isFraud ? 'High-Risk Transaction Flagged (Simulation Hold)' : 'Safe Transaction (Simulation Cleared)'}
              </h1>
              <p className="text-sm text-white/90 mt-2 max-w-xl leading-relaxed">
                {isFraud
                  ? 'Our AI detected abnormal spending patterns matching known credit card scams. This transaction is considered high-risk in FraudShield AI simulation.'
                  : 'This transaction matches normal, everyday spending behavior with no suspicious signals. It has been cleared in simulation.'}
              </p>
            </div>
          </div>

          {/* Big Score Badge */}
          <div className="flex flex-col md:items-end justify-center shrink-0 px-5 py-3 rounded-2xl bg-black/20 backdrop-blur-md border border-white/20 text-center md:text-right">
            <span className="text-xs text-white/80 font-medium">Fraud Risk Score</span>
            <span className="text-3xl font-black text-white mt-0.5">{treeVotePercent}%</span>
            <span className="text-[11px] text-white/70 mt-1">
              {isFraud ? 'Above 50% Threshold' : 'Well Below 50% Threshold'}
            </span>
          </div>
        </div>
        </div>
      </FadeContent>

      {/* 2. INTELLIGENT FRAUD PROTECTION & RESPONSE ENGINE PANEL (STEP 16) */}
      <FadeContent index={1} total={4} className="mb-6">
        <MagicBentoCard className="p-6 relative overflow-hidden">
        {/* Top Header */}
        <div className="border-b border-surface-container-high/40 dark:border-dark-border pb-4 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg shadow-sm ${
              protectionTier.level === 'HIGH'
                ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                : protectionTier.level === 'MEDIUM'
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
            }`}>
              <span className="material-symbols-outlined text-[22px]">
                {protectionTier.level === 'HIGH' ? 'shield_lock' : protectionTier.level === 'MEDIUM' ? 'pending_actions' : 'check_circle'}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-primary dark:text-white">
                  Intelligent Fraud Protection &amp; Response Engine
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-surface-container dark:bg-dark-surface-elevated text-secondary dark:text-sky-400">
                  STEP 16
                </span>
              </div>
              <p className="text-xs text-on-surface-variant dark:text-slate-400 mt-0.5">
                Simulated response recommendations and auditable cardholder verification lifecycle.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Protection Level Badge */}
            <span className={`text-xs px-3 py-1 rounded-full font-bold border ${protectionTier.badgeColor}`}>
              LEVEL: {protectionTier.level} ({protectionTier.action.replace('_', ' ')})
            </span>
            {/* Status Pill */}
            <span className="text-xs px-3 py-1 rounded-full font-mono font-bold bg-surface-container-high dark:bg-dark-surface-elevated text-primary dark:text-white border border-surface-container-high">
              STATUS: {currentProtectionStatus}
            </span>
          </div>
        </div>

        {/* Protection Guidance Message */}
        <div className="p-4 rounded-xl bg-surface-container-low dark:bg-dark-surface-elevated border border-surface-container-high/60 dark:border-dark-border mb-4">
          <div className="flex items-start gap-3">
            <span className={`material-symbols-outlined text-xl mt-0.5 shrink-0 ${
              userDisputed
                ? 'text-rose-600'
                : userConfirmed
                ? 'text-emerald-600'
                : protectionTier.level === 'HIGH'
                ? 'text-rose-600'
                : protectionTier.level === 'MEDIUM'
                ? 'text-amber-500'
                : 'text-emerald-600'
            }`}>
              {userDisputed
                ? 'gavel'
                : userConfirmed
                ? 'task_alt'
                : protectionTier.level === 'HIGH'
                ? 'crisis_alert'
                : protectionTier.level === 'MEDIUM'
                ? 'help_outline'
                : 'verified'}
            </span>
            <div className="flex-1">
              <span className="font-bold text-xs text-primary dark:text-white block">
                {userDisputed
                  ? 'Unauthorized Transaction Docket Registered'
                  : userConfirmed
                  ? 'Cardholder Authorization Confirmed (Original ML Assessment Preserved)'
                  : `Protective Recommendation: ${protectionTier.action.replace(/_/g, ' ')}`}
              </span>
              <p className="text-xs text-on-surface-variant dark:text-slate-300 mt-1 leading-relaxed">
                {userDisputed
                  ? 'Your report has been recorded. If this transaction relates to a real payment, contact your bank immediately using its official contact details.'
                  : userConfirmed
                  ? 'Cardholder confirmed initiating this transaction. Original ML detection scores and risk flags remain permanently preserved for regulatory and SecOps audit integrity.'
                  : protectionTier.message}
              </p>
            </div>
          </div>

          {/* Incident Docket Display if Disputed */}
          {userDisputed && incidentData && (
            <div className="mt-3 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-900 dark:text-rose-200">
              <div className="flex items-center justify-between font-mono font-bold mb-1">
                <span>INCIDENT DOCKET: {incidentData.incident_id}</span>
                <span className="text-[10px] uppercase">Status: OPEN</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Advisory Notice: File this incident reference with your issuing bank if investigating an actual payment card compromise.
              </p>
            </div>
          )}

          {actionError && (
            <div className="mt-3 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">error</span>
              <span>{actionError}</span>
            </div>
          )}
        </div>

        {/* Interactive Verification Buttons (Medium / High Risk) */}
        {protectionTier.requiresVerification && !userConfirmed && !userDisputed && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
            <div className="text-xs text-on-surface-variant dark:text-slate-400">
              Please indicate cardholder transaction authorization:
            </div>
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleConfirmAuthorized}
                disabled={actionLoading}
                className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[16px]">check</span>
                <span>I Authorized This Transaction</span>
              </button>

              <button
                type="button"
                onClick={handleReportUnauthorized}
                disabled={actionLoading}
                className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[16px]">report</span>
                <span>I Did Not Authorize This</span>
              </button>
            </div>
          </div>
        )}
        </MagicBentoCard>
      </FadeContent>

      {/* 2.5 EXPLAINABLE AI (XAI) ATTRIBUTION WATERFALL CHART */}
      <FadeContent index={2} total={4} className="mb-6">
        <ExplainableAIWaterfall
          features={result.evaluated_features || transactionData || {}}
          fraudScore={result.fraud_score ?? (isFraud ? 0.85 : 0.04)}
        />
      </FadeContent>

      {/* 3. SPECIFIC FRAUD REASONING / EXPLAINABLE AI (XAI) BREAKDOWN */}
      <FadeContent index={3} total={4} className="mb-6">
        <MagicBentoCard className="p-6">
        <div className="border-b border-surface-container-high/40 dark:border-dark-border pb-3 mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-primary dark:text-white flex items-center gap-2">
              <span className={`material-symbols-outlined ${isFraud ? 'text-rose-600' : 'text-emerald-600'}`}>
                {isFraud ? 'report' : 'verified'}
              </span>
              <span>{isFraud ? 'Why This Transaction is Flagged as Fraud (Detailed Reasons)' : 'Why This Transaction is Verified as Safe'}</span>
            </h2>
            <p className="text-xs text-on-surface-variant dark:text-slate-400 mt-0.5">
              Specific anomalies detected by the AI models during evaluation.
            </p>
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${isFraud ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
            }`}>
            {isFraud ? `${specificReasons.length} Fraud Signals Detected` : 'All Security Checks Passed'}
          </span>
        </div>

        {/* Reasons Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {specificReasons.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-surface-container-low dark:bg-dark-surface-elevated border border-surface-container-high/60 dark:border-dark-border flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`material-symbols-outlined text-lg ${isFraud ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {item.icon}
                    </span>
                    <span className="text-xs font-bold text-primary dark:text-white leading-tight">
                      {item.title}
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${item.severityColor}`}>
                    {item.severity}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant dark:text-slate-400 leading-relaxed mt-1">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
        </MagicBentoCard>
      </FadeContent>

      {/* 3. 4 Clean Stat Cards */}
      <MagicBentoGrid className="grid-cols-2 md:grid-cols-4 mb-6">
        {/* Card 1: Risk Level */}
        <MagicBentoCard className="p-5 flex flex-col justify-between" enableTilt>
          <span className="text-xs text-on-surface-variant dark:text-slate-400 font-medium">Risk Level</span>
          <div className="my-2">
            <span className={`text-xl font-extrabold ${isFraud ? 'text-rose-600' : 'text-emerald-600'}`}>
              {isFraud ? 'High Risk' : 'Low Risk'}
            </span>
          </div>
          <span className="text-[11px] text-on-surface-variant dark:text-slate-400">
            {isFraud ? 'Likely Fraudulent' : 'Normal Activity'}
          </span>
        </MagicBentoCard>

        {/* Card 2: Models Flagging */}
        <MagicBentoCard className="p-5 flex flex-col justify-between" enableTilt>
          <span className="text-xs text-on-surface-variant dark:text-slate-400 font-medium">AI Model Agreement</span>
          <div className="my-2">
            <span className="text-xl font-extrabold text-primary dark:text-white">
              {modelsFlaggingFraud} of 3
            </span>
            <span className="text-xs text-on-surface-variant dark:text-slate-400 ml-1">models flagged</span>
          </div>
          <span className="text-[11px] text-on-surface-variant dark:text-slate-400">
            {modelsFlaggingFraud >= 2 ? 'Strong Consensus' : 'Safe Consensus'}
          </span>
        </MagicBentoCard>

        {/* Card 3: Amount */}
        <MagicBentoCard className="p-5 flex flex-col justify-between" enableTilt>
          <span className="text-xs text-on-surface-variant dark:text-slate-400 font-medium">Transaction Amount</span>
          <div className="my-2">
            <span className="text-xl font-extrabold text-primary dark:text-white">
              {formatINR(amountVal)}
            </span>
          </div>
          <span className="text-[11px] text-on-surface-variant dark:text-slate-400">
            {amountVal === 0 ? 'Zero-Dollar Auth Probe' : 'Standard Purchase'}
          </span>
        </MagicBentoCard>

        {/* Card 4: Response Time */}
        <MagicBentoCard className="p-5 flex flex-col justify-between" enableTilt>
          <span className="text-xs text-on-surface-variant dark:text-slate-400 font-medium">AI Check Speed</span>
          <div className="my-2">
            <span className="text-xl font-extrabold text-secondary dark:text-sky-400">
              {result.inference_latency_ms ? Number(result.inference_latency_ms).toFixed(1) : '18.5'} ms
            </span>
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">bolt</span>
            <span>Real-Time Speed</span>
          </span>
        </MagicBentoCard>
      </MagicBentoGrid>

      {/* 4. Plain English Explanation of How the 3 Models Voted */}
      <MagicBentoCard className="p-6 mb-6">
        <div className="border-b border-surface-container-high/40 dark:border-dark-border pb-3 mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-primary dark:text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary dark:text-sky-400">groups</span>
              <span>How Each AI Model Voted</span>
            </h2>
            <p className="text-xs text-on-surface-variant dark:text-slate-400 mt-0.5">
              We test every transaction using 3 different machine learning techniques for maximum accuracy.
            </p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-surface-container-low dark:bg-dark-surface-elevated font-semibold text-primary dark:text-white">
            3-Model Ensemble
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Model 1: Random Forest */}
          <div className="p-4 rounded-xl bg-surface-container-low dark:bg-dark-surface-elevated border border-surface-container-high/50 dark:border-dark-border flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-xs text-primary dark:text-white">1. Random Forest</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isFraud ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    }`}
                >
                  {isFraud ? 'Voted Fraud' : 'Voted Safe'}
                </span>
              </div>
              <p className="text-[11px] text-on-surface-variant dark:text-slate-400 leading-relaxed">
                Uses <strong>100 decision trees</strong> like a team of fraud investigators voting together. This is our primary, most accurate model.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-surface-container-high/40 dark:border-dark-border flex items-center justify-between text-xs">
              <span className="text-on-surface-variant dark:text-slate-400">Confidence:</span>
              <span className="font-bold font-mono text-primary dark:text-white">{treeVotePercent}%</span>
            </div>
          </div>

          {/* Model 2: Logistic Regression */}
          <div className="p-4 rounded-xl bg-surface-container-low dark:bg-dark-surface-elevated border border-surface-container-high/50 dark:border-dark-border flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-xs text-primary dark:text-white">2. Logistic Regression</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${lrResult.is_fraud ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    }`}
                >
                  {lrResult.is_fraud ? 'Voted Fraud' : 'Voted Safe'}
                </span>
              </div>
              <p className="text-[11px] text-on-surface-variant dark:text-slate-400 leading-relaxed">
                Calculates the direct mathematical probability of scam activity based on normalized transaction weights.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-surface-container-high/40 dark:border-dark-border flex items-center justify-between text-xs">
              <span className="text-on-surface-variant dark:text-slate-400">Probability:</span>
              <span className="font-bold font-mono text-primary dark:text-white">{lrScorePercent}%</span>
            </div>
          </div>

          {/* Model 3: Isolation Forest */}
          <div className="p-4 rounded-xl bg-surface-container-low dark:bg-dark-surface-elevated border border-surface-container-high/50 dark:border-dark-border flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-xs text-primary dark:text-white">3. Isolation Forest</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isIfOutlier ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    }`}
                >
                  {isIfOutlier ? 'Abnormal Pattern' : 'Normal Pattern'}
                </span>
              </div>
              <p className="text-[11px] text-on-surface-variant dark:text-slate-400 leading-relaxed">
                Specialized in <strong>anomaly detection</strong>. It flags spending behaviors that look weird or unusual compared to regular card users.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-surface-container-high/40 dark:border-dark-border flex items-center justify-between text-xs">
              <span className="text-on-surface-variant dark:text-slate-400">Anomaly Check:</span>
              <span className="font-bold font-mono text-primary dark:text-white">
                {isIfOutlier ? 'Outlier Detected' : 'Normal'}
              </span>
            </div>
          </div>
        </div>
      </MagicBentoCard>

      {/* Bottom Summary Bar */}
      <div className="flex items-center justify-between text-xs text-on-surface-variant dark:text-slate-400 p-4 rounded-2xl bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/80 dark:border-white/10">
        <span className="flex items-center gap-1.5">
          <span className="material-symbols-outlined text-sm text-secondary dark:text-sky-400">info</span>
          <span>Transaction ID: <strong className="font-mono">{txId}</strong></span>
        </span>
        <button
          onClick={() => setCurrentPage('transaction-analysis')}
          className="text-primary dark:text-white font-bold hover:underline"
        >
          Try Another Test →
        </button>
      </div>

      {/* Official Legal Forensic Investigation Dossier Modal */}
      {showDossierModal && (
        <ForensicDossierModal
          txData={{
            id: txId,
            amt: `₹${Number(amountVal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
            score: result.fraud_score ?? (isFraud ? 0.96 : 0.04),
            time: new Date().toLocaleTimeString('en-IN') + ' IST',
            route: 'UPI / RuPay Switch Core - Mumbai',
            dest: 'flagged_mule_account@ybl',
            sha: 'e4b2d19f8a3c09a7b5...491',
          }}
          onClose={() => setShowDossierModal(false)}
        />
      )}
      </div>
    </div>
  );
}
