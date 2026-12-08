import React, { useState } from 'react';
import FadeContent from '../components/reactbits/FadeContent';
import { MagicBentoGrid, MagicBentoCard } from '../components/reactbits/MagicBento';

export default function ModelPerformance({ setCurrentPage }) {
  const [activeMatrixTab, setActiveMatrixTab] = useState('rf'); // 'rf', 'lr', 'if'

  const models = [
    {
      id: 'rf',
      name: 'Random Forest',
      role: 'Production Champion',
      badge: 'Champion',
      accuracy: '99.935%',
      precision: '79.61%',
      recall: '83.67%',
      f1: '81.59%',
      auc: '0.963',
      latency: '120.2 ms',
      status: 'Active (Champion)',
      color: 'secondary',
      tn: 56843,
      fp: 21,
      fn: 16,
      tp: 82,
    },
    {
      id: 'lr',
      name: 'Logistic Regression',
      role: 'Linear Statistical Baseline',
      badge: 'Baseline',
      accuracy: '99.919%',
      precision: '88.71%',
      recall: '56.12%',
      f1: '68.75%',
      auc: '0.957',
      latency: '114.8 ms',
      status: 'Ensemble Active',
      color: 'primary',
      tn: 56857,
      fp: 7,
      fn: 43,
      tp: 55,
    },
    {
      id: 'if',
      name: 'Isolation Forest',
      role: 'Unsupervised Anomaly Detector',
      badge: 'Anomaly Guard',
      accuracy: '99.789%',
      precision: '38.20%',
      recall: '85.71%',
      f1: '52.83%',
      auc: '0.948',
      latency: '132.0 ms',
      status: 'Outlier Active',
      color: 'amber',
      tn: 56728,
      fp: 136,
      fn: 14,
      tp: 84,
    },
  ];

  const currentMatrix = models.find((m) => m.id === activeMatrixTab) || models[0];

  return (
    <div className="relative flex flex-col w-full pb-16">
      <div className="relative z-10 flex flex-col w-full">
        {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pt-4">
        <div>
          <h1 className="font-headline-lg text-2xl font-bold text-primary dark:text-white tracking-tight">
            Model Performance
          </h1>
          <p className="font-body-md text-xs text-on-surface-variant dark:text-slate-400 mt-1">
            Empirical benchmark evaluation comparing our three fraud detection machine learning models on 56,962 holdout transactions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/10 dark:bg-sky-400/10 text-secondary dark:text-sky-400 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-secondary dark:bg-sky-400 animate-pulse"></span>
            <span>Production Champion: Random Forest</span>
          </div>
        </div>
      </div>

      {/* 1. Core Model Comparison Table */}
      <FadeContent index={0} total={3} className="mb-6">
      <MagicBentoCard className="overflow-hidden">
        <div className="p-5 border-b border-surface-container-high/40 dark:border-dark-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-primary dark:text-white">Core Model Comparison</h2>
            <p className="text-xs text-on-surface-variant dark:text-slate-400">
              Side-by-side benchmark evaluation across primary classification metrics.
            </p>
          </div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-outline dark:text-slate-400">
            56,962 Held-Out Transactions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-surface-container-low dark:bg-dark-surface-elevated text-outline dark:text-slate-400 font-semibold uppercase tracking-wider border-b border-surface-container-high/40 dark:border-dark-border">
                <th className="py-3 px-5">Model</th>
                <th className="py-3 px-4">Accuracy</th>
                <th className="py-3 px-4">Precision</th>
                <th className="py-3 px-4">Recall</th>
                <th className="py-3 px-4">F1 Score</th>
                <th className="py-3 px-4">AUC-ROC</th>
                <th className="py-3 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high/40 dark:divide-dark-border">
              {models.map((m) => (
                <tr
                  key={m.id}
                  className={`hover:bg-surface-container-low dark:hover:bg-dark-surface-elevated transition-colors ${
                    m.id === 'rf' ? 'bg-secondary-container/5 dark:bg-secondary/10' : ''
                  }`}
                >
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-1.5 h-9 rounded-full ${
                          m.id === 'rf' ? 'bg-secondary' : m.id === 'lr' ? 'bg-primary' : 'bg-amber-500'
                        }`}
                      ></span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-primary dark:text-white text-xs">{m.name}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              m.id === 'rf'
                                ? 'bg-secondary text-white'
                                : 'bg-surface-container dark:bg-dark-border text-on-surface-variant dark:text-slate-300'
                            }`}
                          >
                            {m.badge}
                          </span>
                        </div>
                        <span className="text-[11px] text-on-surface-variant dark:text-slate-400">{m.role}</span>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-4 font-mono font-semibold text-primary dark:text-white">{m.accuracy}</td>
                  <td className="py-4 px-4 font-mono font-semibold text-secondary dark:text-sky-400">{m.precision}</td>
                  <td className="py-4 px-4 font-mono font-semibold text-primary dark:text-white">{m.recall}</td>
                  <td className="py-4 px-4 font-mono font-semibold text-primary dark:text-white">{m.f1}</td>
                  <td className="py-4 px-4 font-mono font-bold text-secondary dark:text-sky-400">{m.auc}</td>
                  <td className="py-4 px-5 text-right font-medium">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        m.id === 'rf'
                          ? 'bg-secondary text-white'
                          : 'bg-surface-container dark:bg-dark-surface-elevated text-on-surface-variant dark:text-slate-300'
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </MagicBentoCard>
      </FadeContent>

      {/* 2. Interactive Confusion Matrix Grid */}
      <FadeContent index={1} total={3}>
      <MagicBentoGrid className="grid-cols-1 lg:grid-cols-12 items-start">
        {/* Left: Interactive Confusion Matrix (7 Cols) */}
        <MagicBentoCard className="lg:col-span-7 p-6 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-surface-container-high/40 dark:border-dark-border">
            <div>
              <h3 className="text-sm font-bold text-primary dark:text-white">Confusion Matrix Evaluation</h3>
              <p className="text-[11px] text-on-surface-variant dark:text-slate-400">
                Holdout test partition counts (56,864 Legitimate, 98 Fraudulent)
              </p>
            </div>

            {/* Tabs */}
            <div className="flex bg-surface-container-low dark:bg-dark-surface-elevated p-0.5 rounded-lg text-xs">
              {models.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveMatrixTab(m.id)}
                  className={`px-3 py-1 rounded font-semibold transition-all ${
                    activeMatrixTab === m.id
                      ? 'bg-surface-container-lowest dark:bg-dark-surface text-secondary dark:text-sky-400 shadow-sm'
                      : 'text-on-surface-variant dark:text-slate-400 hover:text-primary dark:hover:text-white'
                  }`}
                >
                  {m.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* 2x2 Matrix */}
          <div className="grid grid-cols-2 gap-3 mt-2">
            {/* True Negative */}
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-800 dark:text-emerald-300 font-bold block">
                  True Negative (TN)
                </span>
                <span className="font-mono text-2xl font-bold text-emerald-900 dark:text-emerald-100 mt-1 block">
                  {currentMatrix.tn.toLocaleString()}
                </span>
              </div>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-2">
                Correctly identified legitimate transactions
              </span>
            </div>

            {/* False Positive */}
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-800 dark:text-amber-300 font-bold block">
                  False Positive (FP)
                </span>
                <span className="font-mono text-2xl font-bold text-amber-900 dark:text-amber-100 mt-1 block">
                  {currentMatrix.fp.toLocaleString()}
                </span>
              </div>
              <span className="text-[11px] text-amber-700 dark:text-amber-400 mt-2">
                False alarm (Legit flagged as fraud)
              </span>
            </div>

            {/* False Negative */}
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-red-800 dark:text-red-300 font-bold block">
                  False Negative (FN)
                </span>
                <span className="font-mono text-2xl font-bold text-red-900 dark:text-red-100 mt-1 block">
                  {currentMatrix.fn.toLocaleString()}
                </span>
              </div>
              <span className="text-[11px] text-red-700 dark:text-red-400 mt-2">
                Missed fraud (Direct financial loss)
              </span>
            </div>

            {/* True Positive */}
            <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-blue-800 dark:text-blue-300 font-bold block">
                  True Positive (TP)
                </span>
                <span className="font-mono text-2xl font-bold text-blue-900 dark:text-blue-100 mt-1 block">
                  {currentMatrix.tp.toLocaleString()}
                </span>
              </div>
              <span className="text-[11px] text-blue-700 dark:text-blue-400 mt-2">
                Intercepted scams ({((currentMatrix.tp / 98) * 100).toFixed(1)}% Recall)
              </span>
            </div>
          </div>
        </MagicBentoCard>

        {/* Right: Architectural Summary Card (5 Cols) */}
        <MagicBentoCard className="lg:col-span-5 p-6 flex flex-col gap-4">
          <div className="pb-2 border-b border-surface-container-high/40 dark:border-dark-border">
            <h3 className="text-sm font-bold text-primary dark:text-white">Champion Model Rationale</h3>
            <p className="text-[11px] text-on-surface-variant dark:text-slate-400">
              Why Random Forest is the chosen production engine
            </p>
          </div>

          <div className="space-y-3 text-xs leading-relaxed text-on-surface-variant dark:text-slate-300">
            <div className="p-3 rounded-lg bg-surface-container-low dark:bg-dark-surface-elevated">
              <span className="font-bold text-primary dark:text-white block mb-0.5">
                Superior F1 Balance (81.59%)
              </span>
              <span>
                Unlike Logistic Regression which misses 43 fraudulent transactions (56.1% Recall), Random Forest captures 82 of 98 fraud cases while maintaining low false-positive friction.
              </span>
            </div>

            <div className="p-3 rounded-lg bg-surface-container-low dark:bg-dark-surface-elevated">
              <span className="font-bold text-primary dark:text-white block mb-0.5">
                Multi-Vector Non-Linear Interactions
              </span>
              <span>
                Decision trees naturally capture non-linear cross-correlations between PCA vectors V14, V12, V17, and Time/Amount without manual feature engineering.
              </span>
            </div>

            <div className="p-3 rounded-lg bg-surface-container-low dark:bg-dark-surface-elevated">
              <span className="font-bold text-primary dark:text-white block mb-0.5">
                Deterministic Latency (~120ms)
              </span>
              <span>
                Pure Scikit-learn inference runs deterministically under 150ms per batch without external GPU or accelerator dependencies.
              </span>
            </div>
          </div>

          <button
            onClick={() => setCurrentPage('precision-system')}
            className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#ff5a1f] to-[#ff7b3a] text-white hover:brightness-110 text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 mt-2"
          >
            <span>Tune Precision System Threshold</span>
            <span className="material-symbols-outlined text-[16px]">tune</span>
          </button>
        </MagicBentoCard>
      </MagicBentoGrid>
      </FadeContent>

      {/* Examiner Viva & Technical Defense Accordion */}
      <FadeContent index={2} total={3} className="space-y-3 pt-4">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#ff5a1f] text-[20px]">help_center</span>
          <h2 className="text-sm font-bold text-primary dark:text-white">
            Examiner &amp; Viva Technical Defense FAQ
          </h2>
        </div>

        <MagicBentoGrid className="grid-cols-1 md:grid-cols-3">
          <MagicBentoCard className="p-5 space-y-2" enableTilt>
            <span className="font-bold text-xs text-primary dark:text-sky-300 block">
              1. Why PR-AUC over ROC-AUC on 0.17% Imbalance?
            </span>
            <p className="text-[11px] text-on-surface-variant dark:text-slate-300 leading-relaxed">
              When negative cases dominate (99.83%), ROC-AUC becomes deceptively optimistic because False Positive Rate stays tiny even with hundreds of false alarms. Precision-Recall AUC (PR-AUC) focuses strictly on the minority fraud class, making it the mathematically honest metric for credit card fraud.
            </p>
          </MagicBentoCard>

          <MagicBentoCard className="p-5 space-y-2" enableTilt>
            <span className="font-bold text-xs text-primary dark:text-sky-300 block">
              2. How Does Isolation Forest Detect Zero-Days?
            </span>
            <p className="text-[11px] text-on-surface-variant dark:text-slate-300 leading-relaxed">
              Isolation Forest does not use fraud labels. It constructs random decision trees where anomalies isolate near the tree root (shallow path depth &lt; 5), identifying novel zero-day attack vectors that supervised classifiers have never encountered in training.
            </p>
          </MagicBentoCard>

          <MagicBentoCard className="p-5 space-y-2" enableTilt>
            <span className="font-bold text-xs text-primary dark:text-sky-300 block">
              3. Why Random Forest Outperformed Logistic Regression?
            </span>
            <p className="text-[11px] text-on-surface-variant dark:text-slate-300 leading-relaxed">
              Logistic Regression relies on linear hyperplanes and missed 43 fraudulent transactions (56.1% Recall). Random Forest builds 100 orthogonal decision trees that naturally model non-linear interactions across PCA dimensions (V14, V4, V12, V10) without manual kernel transformations.
            </p>
          </MagicBentoCard>
        </MagicBentoGrid>
      </FadeContent>
      </div>
    </div>
  );
}
