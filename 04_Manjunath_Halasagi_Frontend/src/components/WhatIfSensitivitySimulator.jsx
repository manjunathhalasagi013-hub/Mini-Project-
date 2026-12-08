import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function WhatIfSensitivitySimulator({ onApplyParameters }) {
  const { formatINR } = useLanguage();

  const [amount, setAmount] = useState(15000);
  const [hourOfDay, setHourOfDay] = useState(14); // 2:00 PM
  const [v14Anomaly, setV14Anomaly] = useState(-0.5); // Behavioral token anomaly
  const [v4Velocity, setV4Velocity] = useState(0.8); // Velocity burst
  const [v12DeviceShift, setV12DeviceShift] = useState(0.2); // Hardware shift

  const [simulatedScore, setSimulatedScore] = useState(0.04);
  const [simulatedVerdict, setSimulatedVerdict] = useState('Legitimate');

  // Compute live prediction simulation in real-time as sliders move
  useEffect(() => {
    let score = 0.03;

    // V14 has the highest negative coefficient in Random Forest & Logistic Regression
    if (v14Anomaly < -1.5) {
      score += Math.abs(v14Anomaly) * 0.14;
    } else if (v14Anomaly > 0.5) {
      score -= 0.02;
    }

    // V4 velocity burst
    if (v4Velocity > 1.8) {
      score += v4Velocity * 0.08;
    }

    // V12 device shift
    if (v12DeviceShift < -1.0) {
      score += Math.abs(v12DeviceShift) * 0.06;
    }

    // Overnight hours (01:00 AM - 05:00 AM)
    if (hourOfDay >= 1 && hourOfDay <= 5) {
      score += 0.12;
    }

    // Large transaction amounts
    if (amount > 100000) {
      score += 0.16;
    } else if (amount > 35000) {
      score += 0.08;
    }

    const finalScore = Math.min(0.99, Math.max(0.01, parseFloat(score.toFixed(3))));
    setSimulatedScore(finalScore);
    setSimulatedVerdict(finalScore >= 0.55 ? 'High Risk Fraud' : finalScore >= 0.35 ? 'Suspicious' : 'Cleared (Legit)');
  }, [amount, hourOfDay, v14Anomaly, v4Velocity, v12DeviceShift]);

  const handleApply = () => {
    if (onApplyParameters) {
      onApplyParameters({
        amount,
        timeOfDay: hourOfDay >= 21 || hourOfDay <= 4 ? 'overnight' : hourOfDay >= 18 ? 'evening' : 'daytime',
        v14: v14Anomaly,
        v4: v4Velocity,
        v12: v12DeviceShift,
      });
    }
  };

  const isCritical = simulatedScore >= 0.55;
  const isSuspicious = simulatedScore >= 0.35 && simulatedScore < 0.55;

  return (
    <div className="bg-gradient-to-br from-surface-container-lowest via-surface-container-low to-surface-container-lowest dark:from-dark-surface dark:via-dark-surface-elevated dark:to-dark-surface rounded-2xl p-5 border border-secondary/30 dark:border-sky-500/30 shadow-md space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-surface-container dark:border-dark-border/60 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#FF671F]/10 dark:bg-[#FF671F]/20 text-[#FF671F] flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]">tune</span>
          </div>
          <div>
            <h3 className="text-sm font-bold text-primary dark:text-white flex items-center gap-2">
              <span>Interactive "What-If" Sensitivity Simulator</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#FF671F]/15 text-[#FF671F] font-bold">
                Live Sliders
              </span>
            </h3>
            <p className="text-[11px] text-on-surface-variant dark:text-slate-400">
              Drag variables to observe how Random Forest decision boundaries shift in real-time.
            </p>
          </div>
        </div>

        {/* Live Verdict Display */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[10px] text-outline dark:text-slate-400 font-mono uppercase">
              Predicted Probability
            </div>
            <div
              className={`text-base font-extrabold font-mono ${
                isCritical
                  ? 'text-error'
                  : isSuspicious
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {(simulatedScore * 100).toFixed(1)}% ({simulatedVerdict})
            </div>
          </div>
        </div>
      </div>

      {/* Sliders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* 1. Transaction Amount Slider */}
        <div className="space-y-1 bg-surface-container-lowest dark:bg-dark-surface p-3 rounded-xl border border-surface-container-high dark:border-dark-border">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-primary dark:text-white flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-secondary dark:text-sky-400">currency_rupee</span>
              <span>Transaction Amount</span>
            </span>
            <span className="font-mono font-bold text-secondary dark:text-sky-300">
              {formatINR(amount)}
            </span>
          </div>
          <input
            type="range"
            min="500"
            max="300000"
            step="500"
            value={amount}
            onChange={(e) => setAmount(parseFloat(e.target.value))}
            className="w-full accent-secondary cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-outline dark:text-slate-400 font-mono">
            <span>₹500 (Kirana)</span>
            <span>₹1,50,000</span>
            <span>₹3,00,000 (High Value)</span>
          </div>
        </div>

        {/* 2. Hour of Day Slider */}
        <div className="space-y-1 bg-surface-container-lowest dark:bg-dark-surface p-3 rounded-xl border border-surface-container-high dark:border-dark-border">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-primary dark:text-white flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-secondary dark:text-sky-400">schedule</span>
              <span>Time of Day (IST)</span>
            </span>
            <span className="font-mono font-bold text-secondary dark:text-sky-300">
              {hourOfDay.toString().padStart(2, '0')}:00 hrs
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="23"
            step="1"
            value={hourOfDay}
            onChange={(e) => setHourOfDay(parseInt(e.target.value, 10))}
            className="w-full accent-secondary cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-outline dark:text-slate-400 font-mono">
            <span>00:00 (Midnight)</span>
            <span>12:00 (Business)</span>
            <span>23:00 (Night)</span>
          </div>
        </div>

        {/* 3. V14 Behavioral Anomaly Slider */}
        <div className="space-y-1 bg-surface-container-lowest dark:bg-dark-surface p-3 rounded-xl border border-surface-container-high dark:border-dark-border">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-primary dark:text-white flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-secondary dark:text-sky-400">fingerprint</span>
              <span>V14: Behavioral Token Drift</span>
            </span>
            <span
              className={`font-mono font-bold ${
                v14Anomaly < -2 ? 'text-error' : 'text-secondary dark:text-sky-300'
              }`}
            >
              {v14Anomaly.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min="-6.0"
            max="2.0"
            step="0.1"
            value={v14Anomaly}
            onChange={(e) => setV14Anomaly(parseFloat(e.target.value))}
            className="w-full accent-error cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-outline dark:text-slate-400 font-mono">
            <span className="text-error font-semibold">-6.0 (Compromised)</span>
            <span>-1.5 (Threshold)</span>
            <span className="text-emerald-500 font-semibold">+2.0 (Verified)</span>
          </div>
        </div>

        {/* 4. V4 Transaction Velocity Spike */}
        <div className="space-y-1 bg-surface-container-lowest dark:bg-dark-surface p-3 rounded-xl border border-surface-container-high dark:border-dark-border">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-primary dark:text-white flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-secondary dark:text-sky-400">speed</span>
              <span>V4: Velocity Burst Frequency</span>
            </span>
            <span
              className={`font-mono font-bold ${
                v4Velocity > 2.5 ? 'text-error' : 'text-secondary dark:text-sky-300'
              }`}
            >
              +{v4Velocity.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min="-1.0"
            max="6.0"
            step="0.1"
            value={v4Velocity}
            onChange={(e) => setV4Velocity(parseFloat(e.target.value))}
            className="w-full accent-secondary cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-outline dark:text-slate-400 font-mono">
            <span>-1.0 (Normal)</span>
            <span>+2.0 (High Pace)</span>
            <span className="text-error font-semibold">+6.0 (Bot Burst)</span>
          </div>
        </div>
      </div>

      {/* Simulator Footer & Action Button */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-surface-container dark:border-dark-border/50">
        <div className="text-[11px] text-on-surface-variant dark:text-slate-400 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[15px] text-[#FF671F]">info</span>
          <span>
            {isCritical
              ? 'Critical threshold crossed! V14 negative divergence & velocity spike will trigger immediate simulated freeze.'
              : isSuspicious
              ? 'Moderate anomaly detected. Stepped-up OTP verification recommended by policy engine.'
              : 'Parameters are well within legitimate consumer baseline tolerances.'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleApply}
          className="px-4 py-2 rounded-xl bg-primary dark:bg-sky-500 text-white text-xs font-bold hover:opacity-90 flex items-center gap-1.5 shadow transition-all shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]">play_arrow</span>
          <span>Apply to Live Inspection Form</span>
        </button>
      </div>
    </div>
  );
}
