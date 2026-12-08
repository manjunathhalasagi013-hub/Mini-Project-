import React, { useState } from 'react';
import FadeContent from '../components/reactbits/FadeContent';
import { MagicBentoGrid, MagicBentoCard } from '../components/reactbits/MagicBento';

export default function PrecisionSystem({ setCurrentPage }) {
  const [threshold, setThreshold] = useState(0.85);

  const thresholdData = {
    0.50: {
      tn: 56722,
      fp: 142,
      fn: 7,
      tp: 91,
      badge: 'Permissive (0.50)',
      friction: '142 incidents',
      exposure: '₹5,18,000 / day',
    },
    0.55: {
      tn: 56760,
      fp: 104,
      fn: 9,
      tp: 89,
      badge: 'Permissive (0.55)',
      friction: '104 incidents',
      exposure: '₹6,65,000 / day',
    },
    0.60: {
      tn: 56795,
      fp: 69,
      fn: 11,
      tp: 87,
      badge: 'Balanced (0.60)',
      friction: '69 incidents',
      exposure: '₹8,12,000 / day',
    },
    0.65: {
      tn: 56818,
      fp: 46,
      fn: 13,
      tp: 85,
      badge: 'Balanced (0.65)',
      friction: '46 incidents',
      exposure: '₹9,60,000 / day',
    },
    0.70: {
      tn: 56831,
      fp: 33,
      fn: 14,
      tp: 84,
      badge: 'Balanced (0.70)',
      friction: '33 incidents',
      exposure: '₹10,34,000 / day',
    },
    0.75: {
      tn: 56838,
      fp: 26,
      fn: 15,
      tp: 83,
      badge: 'Strict (0.75)',
      friction: '26 incidents',
      exposure: '₹11,08,000 / day',
    },
    0.80: {
      tn: 56841,
      fp: 23,
      fn: 15,
      tp: 83,
      badge: 'Strict (0.80)',
      friction: '23 incidents',
      exposure: '₹11,08,000 / day',
    },
    0.85: {
      tn: 56843,
      fp: 21,
      fn: 16,
      tp: 82,
      badge: 'Strict (0.85)',
      friction: '21 incidents',
      exposure: '₹11,82,000 / day',
    },
  };

  const current = thresholdData[threshold] || thresholdData[0.85];

  const precision = ((current.tp / (current.tp + current.fp)) * 100).toFixed(2);
  const recall = ((current.tp / (current.tp + current.fn)) * 100).toFixed(2);
  const p = parseFloat(precision) / 100;
  const r = parseFloat(recall) / 100;
  const f1 = (((2 * p * r) / (p + r)) * 100).toFixed(2);

  return (
    <div className="relative flex flex-col w-full pb-16">
      <div className="relative z-10 flex flex-col w-full">
        {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 pt-4">
        <div>
          <h1 className="font-headline-lg text-2xl font-bold text-primary dark:text-white tracking-tight">
            Precision System &amp; Confusion Matrix
          </h1>
          <p className="font-body-md text-xs text-on-surface-variant dark:text-slate-400 mt-1">
            Empirical evaluation of detection accuracy, customer friction trade-offs, and dynamic threshold calibration.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/10 dark:bg-sky-400/10 text-secondary dark:text-sky-400 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-secondary dark:bg-sky-400"></span>
            <span>Random Forest Champion Engine</span>
          </div>
        </div>
      </section>

      {/* 4-Pillar Grid */}
      <FadeContent index={0} total={3} className="mb-6">
      <MagicBentoGrid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <MagicBentoCard className="p-5 border-t-2 border-t-secondary" enableTilt>
          <div className="flex items-start justify-between mb-2">
            <span className="text-xs uppercase tracking-wider text-on-surface-variant dark:text-slate-400 font-semibold">
              True Positives (TP)
            </span>
            <span className="material-symbols-outlined text-secondary dark:text-sky-400 text-[20px]">check_circle</span>
          </div>
          <div className="flex items-baseline gap-2 mb-1">
            <span className="font-mono text-3xl font-bold text-primary dark:text-white">{current.tp}</span>
            <span className="text-xs font-semibold text-secondary dark:text-sky-400">{recall}% catch</span>
          </div>
          <p className="text-xs text-on-surface-variant dark:text-slate-400">Correctly intercepted scams</p>
        </MagicBentoCard>

        <MagicBentoCard className="p-5 border-t-2 border-t-outline" enableTilt>
          <div className="flex items-start justify-between mb-2">
            <span className="text-xs uppercase tracking-wider text-on-surface-variant dark:text-slate-400 font-semibold">
              True Negatives (TN)
            </span>
            <span className="material-symbols-outlined text-outline text-[20px]">verified_user</span>
          </div>
          <div className="flex items-baseline gap-2 mb-1">
            <span className="font-mono text-3xl font-bold text-primary dark:text-white">
              {current.tn.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-outline">99.96% accuracy</span>
          </div>
          <p className="text-xs text-on-surface-variant dark:text-slate-400">Correctly approved legit transactions</p>
        </MagicBentoCard>

        <MagicBentoCard className="p-5 border-t-2 border-t-amber-500" glowColor="245, 158, 11" enableTilt>
          <div className="flex items-start justify-between mb-2">
            <span className="text-xs uppercase tracking-wider text-on-surface-variant dark:text-slate-400 font-semibold">
              False Positives (FP)
            </span>
            <span className="material-symbols-outlined text-amber-500 text-[20px]">notification_important</span>
          </div>
          <div className="flex items-baseline gap-2 mb-1">
            <span className="font-mono text-3xl font-bold text-amber-600 dark:text-amber-400">{current.fp}</span>
            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
              {((current.fp / 56864) * 100).toFixed(2)}% rate
            </span>
          </div>
          <p className="text-xs text-on-surface-variant dark:text-slate-400">Innocent customer false alarms</p>
        </MagicBentoCard>

        <MagicBentoCard className="p-5 border-t-2 border-t-error" glowColor="238, 46, 34" enableTilt>
          <div className="flex items-start justify-between mb-2">
            <span className="text-xs uppercase tracking-wider text-on-surface-variant dark:text-slate-400 font-semibold">
              False Negatives (FN)
            </span>
            <span className="material-symbols-outlined text-error text-[20px]">gpp_maybe</span>
          </div>
          <div className="flex items-baseline gap-2 mb-1">
            <span className="font-mono text-3xl font-bold text-error">{current.fn}</span>
            <span className="text-xs font-semibold text-error">{current.exposure} slip</span>
          </div>
          <p className="text-xs text-on-surface-variant dark:text-slate-400">Missed fraud slippage</p>
        </MagicBentoCard>
      </MagicBentoGrid>
      </FadeContent>

      {/* Performance Ratios */}
      <FadeContent index={1} total={3} className="mb-6">
      <MagicBentoGrid className="grid-cols-1 md:grid-cols-3">
        <MagicBentoCard className="p-5" enableTilt>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-primary dark:text-white">Precision Rate</span>
            <span className="text-[10px] font-mono text-outline">TP / (TP + FP)</span>
          </div>
          <div className="font-mono text-2xl font-bold text-primary dark:text-white mb-2">{precision}%</div>
          <div className="w-full bg-surface-container dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div className="bg-secondary dark:bg-sky-500 h-full rounded-full" style={{ width: `${precision}%` }}></div>
          </div>
          <span className="text-[11px] text-on-surface-variant dark:text-slate-400 mt-2 block">
            Confidence of fraud alarms raised
          </span>
        </MagicBentoCard>

        <MagicBentoCard className="p-5" enableTilt>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-primary dark:text-white">Recall / Sensitivity</span>
            <span className="text-[10px] font-mono text-outline">TP / (TP + FN)</span>
          </div>
          <div className="font-mono text-2xl font-bold text-secondary dark:text-sky-400 mb-2">{recall}%</div>
          <div className="w-full bg-surface-container dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div className="bg-secondary-container h-full rounded-full" style={{ width: `${recall}%` }}></div>
          </div>
          <span className="text-[11px] text-on-surface-variant dark:text-slate-400 mt-2 block">
            Coverage of all active fraud attacks
          </span>
        </MagicBentoCard>

        <MagicBentoCard className="p-5" enableTilt>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-primary dark:text-white">F1-Score</span>
            <span className="text-[10px] font-mono text-outline">Harmonic Mean</span>
          </div>
          <div className="font-mono text-2xl font-bold text-primary dark:text-white mb-2">{f1}%</div>
          <div className="w-full bg-surface-container dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div className="bg-primary dark:bg-slate-200 h-full rounded-full" style={{ width: `${f1}%` }}></div>
          </div>
          <span className="text-[11px] text-on-surface-variant dark:text-slate-400 mt-2 block">
            Harmonic balance of precision &amp; recall
          </span>
        </MagicBentoCard>
      </MagicBentoGrid>
      </FadeContent>

      {/* Interactive Threshold Playground */}
      <FadeContent index={2} total={3} className="mb-6">
      <MagicBentoGrid className="grid-cols-1 lg:grid-cols-12">
        {/* Dynamic Matrix (7 Cols) */}
        <MagicBentoCard className="lg:col-span-7 p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between pb-2 border-b border-surface-container-high/40 dark:border-dark-border">
            <div>
              <h3 className="text-sm font-bold text-primary dark:text-white">Active Confusion Matrix</h3>
              <p className="text-[11px] text-on-surface-variant dark:text-slate-400">
                Live outcome numbers at threshold &tau; = {threshold}
              </p>
            </div>
            <span className="text-[11px] font-mono text-secondary dark:text-sky-400 px-2.5 py-0.5 rounded-full bg-surface-container dark:bg-dark-surface-elevated">
              56,962 Total Tests
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-xl bg-surface-container dark:bg-dark-surface-elevated flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase text-secondary dark:text-sky-400 font-bold">
                Correct Approval (TN)
              </span>
              <span className="font-mono text-2xl font-bold text-primary dark:text-white my-1">
                {current.tn.toLocaleString()}
              </span>
              <span className="text-[11px] text-on-surface-variant dark:text-slate-400">Seamless checkout</span>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase text-amber-700 dark:text-amber-300 font-bold">
                False Alarm (FP)
              </span>
              <span className="font-mono text-2xl font-bold text-amber-800 dark:text-amber-200 my-1">
                {current.fp}
              </span>
              <span className="text-[11px] text-amber-700 dark:text-amber-400">Innocent buyer held</span>
            </div>

            <div className="p-4 rounded-xl bg-error-container/40 border border-error text-error flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase font-bold">Missed Fraud (FN)</span>
              <span className="font-mono text-2xl font-bold my-1">{current.fn}</span>
              <span className="text-[11px] text-error">Scam slipped through</span>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-high dark:bg-slate-700 flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase text-secondary dark:text-sky-400 font-bold">
                Fraud Blocked (TP)
              </span>
              <span className="font-mono text-2xl font-bold text-primary dark:text-white my-1">
                {current.tp}
              </span>
              <span className="text-[11px] text-on-surface-variant dark:text-slate-400">Stopped scams</span>
            </div>
          </div>
        </MagicBentoCard>

        {/* Threshold Slider (5 Cols) */}
        <MagicBentoCard className="lg:col-span-5 p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-surface-container-high/40 dark:border-dark-border mb-4">
              <h3 className="text-sm font-bold text-primary dark:text-white">Threshold Sensitivity Tuning</h3>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-primary text-white dark:bg-secondary">
                {current.badge}
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-primary dark:text-slate-300 mb-2">
                  <span>Decision Cutoff: {threshold}</span>
                  <span className="text-outline text-[11px]">Higher = Fewer False Alarms</span>
                </div>
                <input
                  type="range"
                  min="0.50"
                  max="0.85"
                  step="0.05"
                  value={threshold}
                  onChange={(e) => setThreshold(parseFloat(e.target.value))}
                  className="w-full h-2 bg-surface-container-high dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-secondary"
                />
                <div className="flex justify-between text-[11px] text-outline font-mono mt-1">
                  <span>0.50 (Permissive)</span>
                  <span>0.70 (Balanced)</span>
                  <span>0.85 (Strict)</span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low dark:bg-dark-surface-elevated text-xs">
                  <div>
                    <span className="font-semibold text-primary dark:text-white block">Innocent Buyers Interrupted</span>
                    <span className="text-[11px] text-on-surface-variant dark:text-slate-400">False alarms needing 2FA</span>
                  </div>
                  <span className="font-mono font-bold text-amber-600 dark:text-amber-400">{current.friction}</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low dark:bg-dark-surface-elevated text-xs">
                  <div>
                    <span className="font-semibold text-primary dark:text-white block">Missed Fraud Exposure</span>
                    <span className="text-[11px] text-on-surface-variant dark:text-slate-400">Unblocked chargeback risk</span>
                  </div>
                  <span className="font-mono font-bold text-error">{current.exposure}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 text-center text-xs text-outline dark:text-slate-400">
            Selected threshold is preserved for the active session.
          </div>
        </MagicBentoCard>
      </MagicBentoGrid>
      </FadeContent>
      </div>
    </div>
  );
}
