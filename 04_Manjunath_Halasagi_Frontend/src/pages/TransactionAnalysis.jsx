import React, { useState, useEffect } from 'react';
import apiService from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { supabase } from '../lib/supabaseClient';
import { INDIAN_SCAM_PRESETS } from '../data/indianScamPresets';
import WhatIfSensitivitySimulator from '../components/WhatIfSensitivitySimulator';
import FadeContent from '../components/reactbits/FadeContent';
import { MagicBentoCard } from '../components/reactbits/MagicBento';
import Stepper from '../components/reactbits/Stepper';

export default function TransactionAnalysis({
  setCurrentPage,
  onPredictionComplete,
  selectedTransaction,
  clearSelectedTransaction,
}) {
  const { user, session } = useAuth();
  const { t, formatINR } = useLanguage();

  const legitVector = {
    V1: 1.191857, V2: 0.266151, V3: 0.16648, V4: 0.448154, V5: 0.060018,
    V6: -0.082361, V7: -0.078803, V8: 0.085102, V9: -0.255425, V10: -0.166974,
    V11: 1.612727, V12: 1.065235, V13: 0.489095, V14: -0.143772, V15: 0.635558,
    V16: 0.463917, V17: -0.114805, V18: -0.183361, V19: -0.145783, V20: -0.069083,
    V21: -0.225775, V22: -0.638672, V23: 0.101288, V24: -0.339846, V25: 0.16717,
    V26: 0.125895, V27: -0.008983, V28: 0.014724,
  };

  const fraudVector = {
    V1: -2.312227, V2: 1.951992, V3: -1.609851, V4: 3.997906, V5: -0.522188,
    V6: -1.426545, V7: -2.537387, V8: 1.391657, V9: -2.770089, V10: -2.772272,
    V11: 3.202033, V12: -2.899907, V13: -0.595222, V14: -4.289254, V15: 0.389724,
    V16: -1.140747, V17: -2.830056, V18: -0.016822, V19: 0.416956, V20: 0.126911,
    V21: 0.517232, V22: -0.035049, V23: -0.465211, V24: 0.320198, V25: 0.044519,
    V26: 0.17784, V27: 0.261145, V28: -0.143276,
  };

  const [transactionData, setTransactionData] = useState({
    cardNumberLast4: '8821',
    cardholderName: 'Kavitha Hegde',
    cardNetwork: 'RuPay',
    paymentMode: 'UPI',
    amount: 1450.0,
    merchantName: 'Flipkart India Wholesale',
    merchantCategory: 'low_risk',
    deviceStatus: 'trusted',
    locationContext: 'domestic',
    timeOfDay: 'daytime',
    entryMethod: 'contactless',
  });

  const [modelFeatures, setModelFeatures] = useState({
    Time: 7682,
    Amount: 1450.0,
    ...legitVector,
  });

  const [activeStep, setActiveStep] = useState(0);
  const [threatWeight, setThreatWeight] = useState(0.0);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const [showSimulator, setShowSimulator] = useState(false);
  const [selectedPresetId, setSelectedPresetId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const computeAlphaAndFeatures = (tx) => {
    const amt = parseFloat(tx.amount) || 0;
    let alpha = 0.0;

    if (tx.merchantCategory === 'high_risk') alpha += 0.4;
    else if (tx.merchantCategory === 'medium_risk') alpha += 0.18;

    if (tx.deviceStatus === 'vpn_proxy') alpha += 0.35;
    else if (tx.deviceStatus === 'new_device') alpha += 0.15;

    if (tx.locationContext === 'international') alpha += 0.25;
    else if (tx.locationContext === 'traveling') alpha += 0.1;

    if (amt === 0.0) alpha += 0.2;
    else if (amt > 2000) alpha += 0.15;

    if (tx.timeOfDay === 'overnight') alpha += 0.12;
    else if (tx.timeOfDay === 'evening') alpha += 0.05;

    if (tx.entryMethod === 'online_cnp') alpha += 0.05;

    alpha = Math.min(1.0, Math.max(0.0, alpha));

    let timeVal = 7682;
    if (tx.timeOfDay === 'evening') timeVal = 45200;
    if (tx.timeOfDay === 'overnight') timeVal = 406;

    const updatedFeatures = { Time: timeVal, Amount: amt };
    for (let i = 1; i <= 28; i++) {
      const key = `V${i}`;
      updatedFeatures[key] = parseFloat(((1.0 - alpha) * legitVector[key] + alpha * fraudVector[key]).toFixed(4));
    }

    return { alpha, updatedFeatures };
  };

  // Preload inspected transaction if navigated from Dashboard / Landing / AttackOriginMap
  useEffect(() => {
    if (!selectedTransaction) return;
    const rawAmtStr = String(selectedTransaction.amt ?? selectedTransaction.amount ?? '1450').replace(/[^0-9.]/g, '');
    const parsedAmt = parseFloat(rawAmtStr) || 1450;
    const isFlagged =
      selectedTransaction.status === 'BLOCKED' ||
      selectedTransaction.status === 'FRAUD' ||
      selectedTransaction.status === 'Fraudulent' ||
      (selectedTransaction.score && selectedTransaction.score >= 0.5);

    const nextTx = {
      cardNumberLast4: selectedTransaction.id || '8821',
      cardholderName: selectedTransaction.entity || 'Inspected Account',
      cardNetwork: 'NPCI UPI',
      paymentMode: 'UPI',
      amount: parsedAmt,
      merchantName: selectedTransaction.reason || selectedTransaction.entity || 'Inspected Merchant',
      merchantCategory: isFlagged ? 'high_risk' : 'low_risk',
      deviceStatus: isFlagged ? 'vpn_proxy' : 'trusted',
      locationContext: isFlagged ? 'international' : 'domestic',
      timeOfDay: isFlagged ? 'overnight' : 'daytime',
      entryMethod: isFlagged ? 'online_cnp' : 'contactless',
    };

    const { alpha, updatedFeatures } = computeAlphaAndFeatures(nextTx);
    setTransactionData(nextTx);
    setThreatWeight(alpha);
    setModelFeatures(updatedFeatures);
    setSelectedPresetId(null);
  }, [selectedTransaction]);

  const handleSelectPreset = (preset) => {
    setSelectedPresetId(preset.id);
    setTransactionData({
      cardNumberLast4: preset.cardNumberLast4,
      cardholderName: preset.cardholderName,
      cardNetwork:
        preset.paymentMode === 'UPI' ? 'NPCI UPI' : preset.paymentMode === 'Card' ? 'RuPay' : 'NetBanking',
      paymentMode: preset.paymentMode,
      amount: preset.amount,
      merchantName: preset.merchantName,
      merchantCategory: preset.merchantCategory,
      deviceStatus: preset.deviceStatus,
      locationContext: preset.locationContext,
      timeOfDay: preset.timeOfDay,
      entryMethod: preset.entryMethod,
    });
    setModelFeatures({ ...preset.vectors });
    setThreatWeight(preset.type === 'fraud' ? 0.92 : 0.04);
    setError(null);
  };

  const handleApplySimulator = ({ amount, timeOfDay, v14, v4, v12 }) => {
    setTransactionData((prev) => ({ ...prev, amount, timeOfDay }));
    setModelFeatures((prev) => ({
      ...prev,
      Amount: amount,
      Time: timeOfDay === 'overnight' ? 406 : timeOfDay === 'evening' ? 45200 : 7682,
      V14: v14,
      V4: v4,
      V12: v12,
    }));
    const estRisk = Math.min(1, Math.max(0.02, (v14 < -1.5 ? Math.abs(v14) * 0.16 : 0.05) + (v4 > 1.8 ? v4 * 0.08 : 0)));
    setThreatWeight(estRisk);
    setSelectedPresetId(null);
  };

  const handleFieldChange = (field, val) => {
    const nextTx = { ...transactionData, [field]: val };
    setTransactionData(nextTx);
    const { alpha, updatedFeatures } = computeAlphaAndFeatures(nextTx);
    setThreatWeight(alpha);
    setModelFeatures(updatedFeatures);
    setSelectedPresetId(null);
    setError(null);
  };

  const handleFeatureDirectChange = (featureKey, val) => {
    setModelFeatures((prev) => ({ ...prev, [featureKey]: parseFloat(val) || 0 }));
  };

  const executePrediction = async (forceDemo = false) => {
    const parsedAmt = parseFloat(transactionData.amount);
    if (!Number.isFinite(parsedAmt) || parsedAmt < 0) {
      setError({
        message: 'Transaction Amount must be a valid non-negative number (₹0.00 or higher).',
        isBackendOffline: false,
      });
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = session?.access_token || null;
      let result;
      if (forceDemo || !token) {
        result = await apiService.predictTransaction(modelFeatures, 'rf', { token, forceDemo: true });
      } else {
        try {
          result = await apiService.evaluateProtection(modelFeatures, token);
        } catch (backendErr) {
          if (backendErr.isBackendOffline || backendErr.status >= 500) {
            result = await apiService.predictTransaction(modelFeatures, 'rf', { token, forceDemo: true });
          } else {
            throw backendErr;
          }
        }
      }

      if (user?.id) {
        apiService
          .saveTransactionToSupabase(supabase, {
            userId: user.id,
            transactionData: modelFeatures,
            predictionResult: result,
          })
          .catch((dbErr) => console.warn('Database note:', dbErr));
      }

      setLoading(false);
      if (onPredictionComplete) {
        onPredictionComplete(result, modelFeatures);
      }
      setCurrentPage('fraud-result');
    } catch (err) {
      setLoading(false);
      setError({
        message: err.message || 'Could not connect to the fraud detection service.',
        isBackendOffline: Boolean(err.isBackendOffline),
        status: err.status,
      });
    }
  };

  const handleSubmit = (e) => {
    if (e?.preventDefault) e.preventDefault();
    executePrediction(false);
  };

  const isHighRiskSetup = threatWeight >= 0.55;

  const analysisSteps = [
    {
      id: 'presets',
      title: 'Scenario Presets & Calibration',
      subtitle: 'Pick an NPCI scam baseline or "What-If" sliders',
      icon: 'science',
      badge: 'Optional',
      content: (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-on-surface-variant dark:text-slate-400">
              Select a preset attack vector or proceed directly to customize payment inputs.
            </span>
            <button
              type="button"
              onClick={() => setShowSimulator(!showSimulator)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm ${
                showSimulator
                  ? 'bg-[#ff5a1f] text-white'
                  : 'bg-slate-100/80 dark:bg-slate-800/80 text-on-surface dark:text-slate-200 border border-slate-200 dark:border-white/10'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">tune</span>
              <span>{showSimulator ? 'Hide Sensitivity Sliders' : 'Open "What-If" Sliders'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {INDIAN_SCAM_PRESETS.map((preset) => {
              const isSelected = selectedPresetId === preset.id;
              const isFraudType = preset.type === 'fraud';

              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`p-3 rounded-2xl text-left border transition-all flex flex-col justify-between relative overflow-hidden ${
                    isSelected
                      ? isFraudType
                        ? 'bg-rose-500/15 border-rose-500 shadow-md ring-1 ring-rose-500/40'
                        : 'bg-emerald-500/15 border-emerald-500 shadow-md ring-1 ring-emerald-500/40'
                      : 'bg-slate-100/70 dark:bg-slate-800/60 border-slate-200/80 dark:border-white/10 hover:border-[#ff5a1f]/50'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="material-symbols-outlined text-[18px] text-primary dark:text-white">
                        {preset.icon}
                      </span>
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full font-mono ${
                          isFraudType
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                            : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {isFraudType ? 'THREAT' : 'CLEAN'}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-primary dark:text-white leading-tight line-clamp-2">
                      {preset.title}
                    </div>
                    <div className="text-[10px] text-on-surface-variant dark:text-slate-400 font-mono mt-1">
                      ₹{preset.amount.toLocaleString('en-IN')} • {preset.paymentMode}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {showSimulator && (
            <div className="pt-2">
              <WhatIfSensitivitySimulator onApplyParameters={handleApplySimulator} />
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'payment',
      title: 'Card & Payment Details',
      subtitle: 'Amount (INR), Account Holder & VPA/Card Token',
      icon: 'credit_card',
      badge: 'Core',
      content: (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-primary dark:text-slate-200">{t('amount_inr')}</label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs font-bold text-on-surface-variant dark:text-slate-400">
                ₹
              </span>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={transactionData.amount}
                onChange={(e) => handleFieldChange('amount', e.target.value)}
                placeholder="e.g. 1450.00"
                className="w-full h-10 pl-7 pr-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 text-xs font-bold text-primary dark:text-white border border-slate-200 dark:border-white/10 focus:border-[#ff5a1f] outline-none"
              />
            </div>
            <span className="text-[10px] text-on-surface-variant dark:text-slate-400">
              Try 0.00 to test an authorization probe!
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-primary dark:text-slate-200">{t('cardholder_name')}</label>
            <input
              type="text"
              required
              value={transactionData.cardholderName}
              onChange={(e) => handleFieldChange('cardholderName', e.target.value)}
              placeholder="e.g. Kavitha Hegde"
              className="w-full h-10 px-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 text-xs font-medium text-primary dark:text-white border border-slate-200 dark:border-white/10 focus:border-[#ff5a1f] outline-none"
            />
            <span className="text-[10px] text-on-surface-variant dark:text-slate-400">
              Registered customer account name
            </span>
          </div>

          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="text-xs font-bold text-primary dark:text-slate-200">{t('card_number')}</label>
            <div className="flex gap-2">
              <select
                value={transactionData.cardNetwork}
                onChange={(e) => handleFieldChange('cardNetwork', e.target.value)}
                className="h-10 px-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 text-xs font-semibold text-primary dark:text-white border border-slate-200 dark:border-white/10 focus:border-[#ff5a1f] outline-none"
              >
                <option>RuPay</option>
                <option>NPCI UPI</option>
                <option>UPI</option>
                <option>Visa</option>
                <option>Mastercard</option>
                <option>NetBanking</option>
              </select>
              <input
                type="text"
                maxLength="24"
                value={transactionData.cardNumberLast4}
                onChange={(e) => handleFieldChange('cardNumberLast4', e.target.value)}
                placeholder="kavitha@okhdfc"
                className="w-full h-10 px-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 text-xs font-mono font-bold text-primary dark:text-white border border-slate-200 dark:border-white/10 focus:border-[#ff5a1f] outline-none"
              />
            </div>
            <span className="text-[10px] text-on-surface-variant dark:text-slate-400">UPI VPA or Card Number</span>
          </div>
        </div>
      ),
    },
    {
      id: 'signals',
      title: 'Merchant, Telemetry & 28D Vectors',
      subtitle: 'Risk context, device trust & optional PCA override',
      icon: 'store',
      badge: 'ML Ready',
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-primary dark:text-slate-200">{t('merchant_name')}</label>
              <input
                type="text"
                required
                value={transactionData.merchantName}
                onChange={(e) => handleFieldChange('merchantName', e.target.value)}
                placeholder="e.g. Flipkart India Wholesale"
                className="w-full h-10 px-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 text-xs font-medium text-primary dark:text-white border border-slate-200 dark:border-white/10 focus:border-[#ff5a1f] outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-primary dark:text-slate-200">{t('merchant_category')}</label>
              <select
                value={transactionData.merchantCategory}
                onChange={(e) => handleFieldChange('merchantCategory', e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 text-xs font-semibold text-primary dark:text-white border border-slate-200 dark:border-white/10 focus:border-[#ff5a1f] outline-none"
              >
                <option value="low_risk">🟢 {t('cat_low')}</option>
                <option value="medium_risk">🟡 {t('cat_medium')}</option>
                <option value="high_risk">🔴 {t('cat_high')}</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-primary dark:text-slate-200">{t('device_status')}</label>
              <select
                value={transactionData.deviceStatus}
                onChange={(e) => handleFieldChange('deviceStatus', e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 text-xs font-semibold text-primary dark:text-white border border-slate-200 dark:border-white/10 focus:border-[#ff5a1f] outline-none"
              >
                <option value="trusted">🟢 {t('device_trusted')}</option>
                <option value="new_device">🟡 {t('device_new')}</option>
                <option value="vpn_proxy">🔴 {t('device_vpn')}</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-primary dark:text-slate-200">{t('location_context')}</label>
              <select
                value={transactionData.locationContext}
                onChange={(e) => handleFieldChange('locationContext', e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 text-xs font-semibold text-primary dark:text-white border border-slate-200 dark:border-white/10 focus:border-[#ff5a1f] outline-none"
              >
                <option value="domestic">🟢 {t('loc_domestic')}</option>
                <option value="traveling">🟡 {t('loc_interstate')}</option>
                <option value="international">🔴 {t('loc_international')}</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-primary dark:text-slate-200">{t('time_of_day')}</label>
              <select
                value={transactionData.timeOfDay}
                onChange={(e) => handleFieldChange('timeOfDay', e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 text-xs font-semibold text-primary dark:text-white border border-slate-200 dark:border-white/10 focus:border-[#ff5a1f] outline-none"
              >
                <option value="daytime">🟢 {t('time_day')}</option>
                <option value="evening">🟡 {t('time_evening')}</option>
                <option value="overnight">🔴 {t('time_night')}</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-primary dark:text-slate-200">Card Entry Method</label>
              <select
                value={transactionData.entryMethod}
                onChange={(e) => handleFieldChange('entryMethod', e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 text-xs font-semibold text-primary dark:text-white border border-slate-200 dark:border-white/10 focus:border-[#ff5a1f] outline-none"
              >
                <option value="chip">🟢 Physical EMV Chip Insert</option>
                <option value="contactless">🟢 Contactless Tap (Apple Pay / Google Pay)</option>
                <option value="online_cnp">🟡 Online Card-Not-Present (e-Commerce Web)</option>
              </select>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-100/70 dark:bg-slate-800/60 border border-slate-200/80 dark:border-white/10">
            <button
              type="button"
              onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
              className="w-full flex items-center justify-between text-left text-xs font-bold text-primary dark:text-white"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#ff5a1f] text-sm">tune</span>
                <span>Advanced: Technical AI Feature Inspector (V1 – V28)</span>
              </div>
              <span className="text-on-surface-variant dark:text-slate-400 flex items-center gap-1 font-normal">
                {showTechnicalDetails ? 'Hide 28 PCA Vectors' : 'Show 28 PCA Vectors'}
                <span className="material-symbols-outlined text-sm">
                  {showTechnicalDetails ? 'expand_less' : 'expand_more'}
                </span>
              </span>
            </button>

            {showTechnicalDetails && (
              <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/10 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                {Array.from({ length: 28 }, (_, i) => i + 1).map((idx) => {
                  const key = `V${idx}`;
                  const isTopFeature = ['V14', 'V12', 'V17'].includes(key);
                  return (
                    <div
                      key={key}
                      className={`p-2 rounded-xl border flex flex-col gap-1 ${
                        isTopFeature
                          ? 'bg-amber-500/10 border-amber-500/40 text-amber-900 dark:text-amber-200'
                          : 'bg-white/70 dark:bg-slate-900/60 border-slate-200 dark:border-white/10'
                      }`}
                    >
                      <span className="text-[10px] font-mono font-bold flex items-center justify-between">
                        <span>{key}</span>
                        {isTopFeature && <span className="text-[9px] text-amber-500 font-normal">Top</span>}
                      </span>
                      <input
                        type="number"
                        step="0.0001"
                        value={modelFeatures[key] ?? 0}
                        onChange={(e) => handleFeatureDirectChange(key, e.target.value)}
                        className="w-full h-7 px-1.5 text-xs font-mono rounded-lg bg-white dark:bg-slate-950 text-primary dark:text-white border border-slate-200 dark:border-white/10"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col w-full pb-12 max-w-7xl mx-auto relative">
      {/* Page Header */}
      <FadeContent index={0} total={2} className="mb-6 pt-2">
        <div className="flex items-center gap-2 text-xs text-[#ff5a1f] font-bold mb-1">
          <span className="material-symbols-outlined text-sm">payments</span>
          <span>NPCI / 1930 REAL-TIME TRANSACTION SIMULATOR</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-primary dark:text-white tracking-tight">
          {t('analysis_title')}
        </h1>
        <p className="text-sm text-on-surface-variant dark:text-slate-400 mt-1 max-w-3xl">
          {t('analysis_subtitle')}
        </p>
        {selectedTransaction && (
          <div className="mt-3 px-3.5 py-2 rounded-xl bg-sky-500/10 border border-sky-500/30 text-xs text-sky-700 dark:text-sky-300 flex items-center justify-between gap-2 max-w-2xl">
            <span className="flex items-center gap-2 font-medium">
              <span className="material-symbols-outlined text-[16px]">troubleshoot</span>
              <span>
                Loaded inspected record <strong className="font-mono">{selectedTransaction.id}</strong> for deep ML evaluation.
              </span>
            </span>
            {clearSelectedTransaction && (
              <button
                type="button"
                onClick={clearSelectedTransaction}
                className="text-[11px] font-bold hover:underline shrink-0"
              >
                Dismiss
              </button>
            )}
          </div>
        )}
      </FadeContent>

      {/* Backend Offline Banner */}
      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-error-container/30 backdrop-blur-xl border border-error/50 text-error text-xs flex flex-col gap-2">
          <div className="flex items-center gap-2 font-bold text-sm">
            <span className="material-symbols-outlined text-lg">
              {error.isBackendOffline ? 'cloud_off' : 'error'}
            </span>
            <span>{error.isBackendOffline ? 'Python Backend Server is Offline' : 'Evaluation Error'}</span>
          </div>
          <p className="text-on-surface dark:text-slate-300 leading-relaxed">{error.message}</p>
          <div className="flex items-center flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => executePrediction(false)}
              className="px-3.5 py-1.5 rounded-full bg-primary text-white text-xs font-semibold hover:bg-primary/90 flex items-center gap-1.5 shadow"
            >
              <span className="material-symbols-outlined text-[14px]">refresh</span>
              <span>Retry Live Check</span>
            </button>
            {error.isBackendOffline && (
              <button
                type="button"
                onClick={() => executePrediction(true)}
                className="px-3.5 py-1.5 rounded-full border border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 text-xs font-semibold flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[14px]">science</span>
                <span>Run Demo Test Instead</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Testing Form combining Checkout Vertical Stepper (width=760, radius=32) + Live Risk Bento */}
      <FadeContent index={1} total={2}>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 flex justify-center xl:justify-start">
            <Stepper
              steps={analysisSteps}
              currentStep={activeStep}
              onStepChange={setActiveStep}
              onComplete={() => executePrediction(false)}
              completeButtonText={t('btn_analyze_now') || 'Analyze Transaction'}
              nextButtonText="Continue"
              backButtonText="Back"
              width={760}
              radius={32}
              loading={loading}
            />
          </div>

          {/* Right Column: Live Risk Summary & Quick Evaluate Card */}
          <div className="xl:col-span-4 flex flex-col gap-5">
            <MagicBentoCard className="p-6 flex flex-col gap-4" enableTilt>
              <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-white/10">
                <span className="text-xs uppercase tracking-wider font-bold text-on-surface-variant dark:text-slate-400">
                  Threat Level Preview
                </span>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    isHighRiskSetup
                      ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                      : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {isHighRiskSetup ? 'High Threat Setup' : 'Low Threat Setup'}
                </span>
              </div>

              <div className="flex flex-col items-center justify-center py-3 text-center bg-slate-100/80 dark:bg-slate-800/70 rounded-2xl p-4">
                <span className="text-[11px] text-on-surface-variant dark:text-slate-400 uppercase font-semibold">
                  {t('amount_inr')}
                </span>
                <div className="text-3xl font-extrabold text-primary dark:text-white mt-0.5">
                  {formatINR(transactionData.amount)}
                </div>
                <span className="text-[11px] text-on-surface-variant dark:text-slate-400 mt-1 font-medium">
                  {transactionData.merchantName} &bull; {transactionData.cardNetwork}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-on-surface-variant dark:text-slate-400">Calculated Input Risk</span>
                  <span className={`font-mono font-bold ${isHighRiskSetup ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {(threatWeight * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 rounded-full ${
                      isHighRiskSetup ? 'bg-[#ee2e22]' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.max(5, threatWeight * 100)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/70">
                  <span className="text-on-surface-variant dark:text-slate-400">Account Behavior (V14):</span>
                  <span className={`font-mono font-bold ${modelFeatures.V14 < -1.5 ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {modelFeatures.V14.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/70">
                  <span className="text-on-surface-variant dark:text-slate-400">Spending Pattern (V12):</span>
                  <span className={`font-mono font-bold ${modelFeatures.V12 < -1.0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {modelFeatures.V12.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/70">
                  <span className="text-on-surface-variant dark:text-slate-400">Device/Location (V17):</span>
                  <span className={`font-mono font-bold ${modelFeatures.V17 < -1.0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {modelFeatures.V17.toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-gradient-to-r from-[#ff5a1f] to-[#ff7b3a] hover:brightness-110 text-white transition-all font-bold text-sm shadow-[0_10px_28px_rgba(255,90,31,0.35)] flex items-center justify-center gap-2 mt-1 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>{t('btn_analyzing')}</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-lg">shield_search</span>
                    <span>{t('btn_analyze_now')}</span>
                  </>
                )}
              </button>

              <span className="text-[10px] text-center text-on-surface-variant dark:text-slate-400 block">
                Evaluates live with Random Forest, Logistic Regression &amp; Isolation Forest on Flask.
              </span>
            </MagicBentoCard>
          </div>
        </form>
      </FadeContent>
    </div>
  );
}
