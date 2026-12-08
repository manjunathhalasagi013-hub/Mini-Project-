import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { supabase } from '../lib/supabaseClient';
import apiService from '../services/api';
import FadeContent from '../components/reactbits/FadeContent';
import { MagicBentoGrid, MagicBentoCard } from '../components/reactbits/MagicBento';

export default function TransactionHistory({ setCurrentPage, selectedTransaction: initialSelected }) {
  const { user } = useAuth();
  const { t, formatINR } = useLanguage();

  const [viewMode, setViewMode] = useState('live'); // 'live' or 'benchmark'
  const [loading, setLoading] = useState(false);
  const [dbError, setDbError] = useState(null);
  const [liveTransactions, setLiveTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedTx, setSelectedTx] = useState(initialSelected || null);
  const [drawerOpen, setDrawerOpen] = useState(Boolean(initialSelected));

  // Static benchmark holdout records in Indian Rupees formatting for offline comparison
  const benchmarkTransactions = [
    {
      id: 'UPI-TX-541-BLR',
      time: 'Holdout Benchmark #541',
      amount: '₹0.00 (Probe)',
      status: 'FRAUD',
      score: 0.7991,
      model: 'Random Forest Champion',
      latency: '14.5ms',
      outliers: 'V14 (-4.29), V12 (-2.90), V17 (-2.83)',
      features: { V14: -4.289, V12: -2.899, V17: -2.83, Amount: 0.0, Time: 406 },
    },
    {
      id: 'RUPAY-TX-000-MUM',
      time: 'Holdout Benchmark #0',
      amount: '₹140.00',
      status: 'LEGIT',
      score: 0.0034,
      model: 'Random Forest Champion',
      latency: '18.2ms',
      outliers: 'None (Nominal holdout distribution)',
      features: { V14: -0.144, V12: 1.065, V17: -0.115, Amount: 1.0, Time: 7682 },
    },
    {
      id: 'NEFT-TX-BORDER-DEL',
      time: 'Engineered Borderline',
      amount: '₹42,370.00',
      status: 'LEGIT',
      score: 0.4975,
      model: 'Random Forest Champion',
      latency: '15.0ms',
      outliers: 'V14 (-2.84), V12 (-1.88)',
      features: { V14: -2.838, V12: -1.878, Amount: 52.37, Time: 28264 },
    },
  ];

  // Load real user transactions from Supabase PostgreSQL
  const loadUserTransactions = async () => {
    if (!user?.id) return;
    setLoading(true);
    setDbError(null);

    const result = await apiService.fetchUserTransactions(supabase, user.id);
    setLoading(false);

    if (result.success) {
      const formatted = (result.data || []).map((t) => {
        const detection = Array.isArray(t.detection_results)
          ? t.detection_results[0]
          : t.detection_results;
        const isFraud = detection?.prediction === 1 || (detection?.fraud_score && detection.fraud_score >= 0.5);

        return {
          id: t.transaction_reference || `FS-${t.id.slice(0, 8)}`,
          time: new Date(t.created_at).toLocaleString(),
          amount: `${Number(t.amount).toFixed(2)} ${t.currency || 'units'}`,
          status: isFraud ? 'FRAUD' : 'LEGIT',
          score: detection?.fraud_score ?? 0.0,
          model: detection?.primary_model || 'Random Forest Classifier',
          latency: detection?.inference_latency_ms ? `${detection.inference_latency_ms}ms` : 'N/A',
          outliers: `V14: ${Number(t.features?.V14 || 0).toFixed(2)}, V12: ${Number(t.features?.V12 || 0).toFixed(2)}`,
          features: t.features || {},
          rawRecord: t,
        };
      });

      setLiveTransactions(formatted);
      if (formatted.length > 0 && !selectedTx) {
        setSelectedTx(formatted[0]);
      }
    } else {
      setDbError(result.error);
    }
  };

  useEffect(() => {
    loadUserTransactions();
  }, [user?.id]);

  useEffect(() => {
    if (initialSelected) {
      setSelectedTx(initialSelected);
      setDrawerOpen(true);
    }
  }, [initialSelected]);

  const activeRecords = viewMode === 'live' ? liveTransactions : benchmarkTransactions;

  const filtered = activeRecords.filter((tx) => {
    const matchesSearch =
      tx.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.amount.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.model.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || tx.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const exportCsv = () => {
    const headers = 'Transaction ID,Time,Amount,Status,Fraud Score,Model,Latency\n';
    const rows = filtered
      .map(
        (t) =>
          `"${t.id}","${t.time}","${t.amount}","${t.status}","${t.score}","${t.model}","${t.latency}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fraudshield-history-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRowClick = (tx) => {
    setSelectedTx(tx);
    setDrawerOpen(true);
  };

  const fraudCount = activeRecords.filter((t) => t.status === 'FRAUD').length;
  const legitCount = activeRecords.filter((t) => t.status === 'LEGIT').length;

  return (
    <div className="relative flex flex-col w-full pb-space-xl">
      <div className="relative z-10 flex flex-col w-full">
        {/* Top Breadcrumb & Quick Telemetry Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md pt-space-lg pb-space-lg">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 text-on-surface-variant dark:text-slate-400 text-xs font-medium mb-1">
            <span className="text-secondary dark:text-sky-400 font-semibold">Dashboard</span>
            <span>/</span>
            <span>Transaction History</span>
          </div>
          <h1 className="font-headline-lg text-2xl font-bold text-primary dark:text-white tracking-tight">
            Transaction History
          </h1>
          <p className="font-body-md text-xs text-on-surface-variant dark:text-slate-400 mt-0.5">
            View all transactions you have analyzed and see the AI fraud verdicts.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-surface-container-high dark:bg-dark-surface p-1 rounded-xl border border-surface-container-high dark:border-dark-border text-xs">
            <button
              type="button"
              onClick={() => setViewMode('live')}
              className={`px-3 py-1 rounded-lg font-semibold transition-all ${viewMode === 'live'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-on-surface-variant dark:text-slate-400 hover:text-primary dark:hover:text-white'
                }`}
            >
              My Live Database ({liveTransactions.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('benchmark')}
              className={`px-3 py-1 rounded-lg font-semibold transition-all ${viewMode === 'benchmark'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-on-surface-variant dark:text-slate-400 hover:text-primary dark:hover:text-white'
                }`}
            >
              Benchmark Reference
            </button>
          </div>

          <button
            onClick={loadUserTransactions}
            type="button"
            className="flex items-center gap-1 px-3 py-2 rounded-xl border border-surface-container-high dark:border-dark-border bg-surface-container-lowest dark:bg-dark-surface hover:bg-surface-container-low text-xs font-semibold text-primary dark:text-white"
          >
            <span className="material-symbols-outlined text-[16px]">refresh</span>
            <span>Reload</span>
          </button>

          <button
            onClick={exportCsv}
            type="button"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-white hover:bg-primary/95 shadow-sm transition-colors text-xs font-semibold"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Database Error Banner if schema is not applied yet */}
      {dbError && (
        <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs flex flex-col gap-1.5 shadow-sm">
          <div className="flex items-center gap-2 font-bold text-sm">
            <span className="material-symbols-outlined text-base">database</span>
            <span>Database Tables Notice</span>
          </div>
          <p className="leading-relaxed">
            {dbError.includes('relation "public.transactions" does not exist') || dbError.includes('does not exist')
              ? 'The PostgreSQL schema has not yet been applied in your Supabase project. Apply 05_Common_Project_Resources/schema.sql in your Supabase SQL Editor to enable live multi-user transaction persistence.'
              : `Database notice: ${dbError}`}
          </p>
        </div>
      )}

      {/* Live Metrics Summary Cards */}
      <FadeContent index={0} total={2} className="mb-6">
        <MagicBentoGrid className="grid-cols-1 md:grid-cols-3">
          <MagicBentoCard className="p-5 flex flex-col justify-between" enableTilt>
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-on-surface-variant dark:text-slate-400 font-semibold">
                {viewMode === 'live' ? 'Your Evaluated Transactions' : 'Benchmark Records'}
              </span>
              <span className="material-symbols-outlined text-secondary dark:text-sky-400 text-[20px]">database</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-primary dark:text-white">
                {activeRecords.length}
              </span>
              <span className="text-xs text-outline font-mono">transactions</span>
            </div>
          </MagicBentoCard>

          <MagicBentoCard className="p-5 flex flex-col justify-between" glowColor="238, 46, 34" enableTilt>
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-on-surface-variant dark:text-slate-400 font-semibold">
                Flagged as Fraudulent
              </span>
              <span className="material-symbols-outlined text-error text-[20px]">warning</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-error">{fraudCount}</span>
              <span className="text-xs text-outline font-mono">threats</span>
            </div>
          </MagicBentoCard>

          <MagicBentoCard className="p-5 flex flex-col justify-between" glowColor="16, 185, 129" enableTilt>
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-on-surface-variant dark:text-slate-400 font-semibold">
                Cleared as Legitimate
              </span>
              <span className="material-symbols-outlined text-emerald-500 text-[20px]">verified</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {legitCount}
              </span>
              <span className="text-xs text-outline font-mono">approved</span>
            </div>
          </MagicBentoCard>
        </MagicBentoGrid>
      </FadeContent>

      {/* Search and Status Filters */}
      <div className="bg-surface-container-lowest dark:bg-dark-surface p-3.5 rounded-xl shadow-sm border border-surface-container-high dark:border-dark-border mb-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
            search
          </span>
          <input
            type="text"
            placeholder="Search reference, amount, or model..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-surface-container-low dark:bg-dark-surface-elevated border border-surface-container-high dark:border-dark-border text-xs text-on-surface dark:text-slate-200 outline-none focus:border-secondary"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto text-xs">
          {['ALL', 'FRAUD', 'LEGIT'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1 rounded-lg font-semibold transition-colors ${statusFilter === status
                  ? 'bg-secondary text-white shadow-sm'
                  : 'bg-surface-container-low dark:bg-dark-surface-elevated text-on-surface-variant dark:text-slate-400 hover:text-primary dark:hover:text-white'
                }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Main Table or Empty State */}
      {loading ? (
        <div className="p-12 rounded-xl bg-surface-container-lowest dark:bg-dark-surface border border-surface-container-high dark:border-dark-border text-center flex flex-col items-center justify-center gap-3">
          <span className="inline-block w-6 h-6 border-2 border-secondary border-t-transparent rounded-full animate-spin"></span>
          <span className="text-xs text-on-surface-variant dark:text-slate-400 font-mono">
            Loading forensic records from Supabase...
          </span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 rounded-xl bg-surface-container-lowest dark:bg-dark-surface border border-surface-container-high dark:border-dark-border text-center flex flex-col items-center justify-center gap-3">
          <span className="material-symbols-outlined text-[36px] text-outline">history_toggle_off</span>
          <h3 className="font-bold text-sm text-primary dark:text-white">
            {viewMode === 'live' ? 'No Live Transactions Evaluated Yet' : 'No Matching Benchmark Records'}
          </h3>
          <p className="text-xs text-on-surface-variant dark:text-slate-400 max-w-sm">
            {viewMode === 'live'
              ? 'Evaluate a transaction using the Transaction Analysis console to begin building your forensic audit history.'
              : 'Try clearing your search terms or status filter.'}
          </p>
          {viewMode === 'live' && (
            <button
              type="button"
              onClick={() => setCurrentPage('transaction-analysis')}
              className="mt-2 px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary/95 shadow-sm flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">analytics</span>
              <span>Launch Transaction Analysis</span>
            </button>
          )}
        </div>
      ) : (
        <FadeContent index={1} total={2}>
        <MagicBentoCard className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-container-low dark:bg-dark-surface-elevated border-b border-surface-container-high dark:border-dark-border text-on-surface-variant dark:text-slate-400 uppercase tracking-wider font-mono text-[10px]">
              <tr>
                <th className="py-3 px-4 font-semibold">Reference</th>
                <th className="py-3 px-4 font-semibold">Time Evaluated</th>
                <th className="py-3 px-4 font-semibold">Amount</th>
                <th className="py-3 px-4 font-semibold">Verdict</th>
                <th className="py-3 px-4 font-semibold">Fraud Score</th>
                <th className="py-3 px-4 font-semibold">Model Used</th>
                <th className="py-3 px-4 font-semibold">Latency</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high/40 dark:divide-dark-border">
              {filtered.map((tx) => (
                <tr
                  key={tx.id}
                  onClick={() => handleRowClick(tx)}
                  className="hover:bg-surface-container-low dark:hover:bg-dark-surface-elevated/70 transition-colors cursor-pointer"
                >
                  <td className="py-3 px-4 font-mono font-bold text-primary dark:text-white">{tx.id}</td>
                  <td className="py-3 px-4 text-on-surface-variant dark:text-slate-400">{tx.time}</td>
                  <td className="py-3 px-4 font-mono text-primary dark:text-white font-semibold">{tx.amount}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${tx.status === 'FRAUD'
                          ? 'bg-error-container text-on-error-container'
                          : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                        }`}
                    >
                      {tx.status === 'FRAUD' ? 'Fraudulent' : 'Legitimate'}
                    </span>
                  </td>
                  <td className={`py-3 px-4 font-mono font-bold ${tx.status === 'FRAUD' ? 'text-error' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    {(Number(tx.score) * 100).toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 text-on-surface-variant dark:text-slate-400">{tx.model}</td>
                  <td className="py-3 px-4 font-mono text-secondary dark:text-sky-400">{tx.latency}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRowClick(tx);
                      }}
                      className="px-2.5 py-1 rounded bg-surface-container dark:bg-dark-surface-elevated text-secondary dark:text-sky-400 text-xs font-semibold hover:bg-secondary hover:text-white transition-colors"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </MagicBentoCard>
        </FadeContent>
      )}

      {/* Details Drawer */}
      {drawerOpen && selectedTx && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-surface-container-lowest dark:bg-dark-surface shadow-2xl z-50 p-6 flex flex-col border-l border-surface-container-high dark:border-dark-border overflow-y-auto slide-right-animate">
          <div className="flex items-center justify-between pb-3 border-b border-surface-container-high/40 dark:border-dark-border mb-4">
            <h3 className="font-bold text-primary dark:text-white text-sm">Transaction Details</h3>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="text-on-surface-variant hover:text-primary dark:hover:text-white"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div className="flex flex-col gap-4 text-xs">
            <div>
              <span className="text-outline uppercase tracking-wider text-[10px]">Reference</span>
              <div className="font-mono text-sm font-bold text-primary dark:text-white mt-0.5">{selectedTx.id}</div>
            </div>

            <div>
              <span className="text-outline uppercase tracking-wider text-[10px]">Transaction Amount</span>
              <div className="font-mono text-lg font-bold text-primary dark:text-white mt-0.5">{selectedTx.amount}</div>
            </div>

            <div>
              <span className="text-outline uppercase tracking-wider text-[10px]">AI Verdict</span>
              <div className="mt-1">
                <span
                  className={`px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wider ${selectedTx.status === 'FRAUD'
                      ? 'bg-rose-600 text-white'
                      : 'bg-emerald-600 text-white'
                    }`}
                >
                  {selectedTx.status === 'FRAUD' ? 'Suspicious (Fraud)' : 'Safe (Approved)'}
                </span>
              </div>
            </div>

            {selectedTx.status === 'FRAUD' && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60">
                <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1 mb-1">
                  <span className="material-symbols-outlined text-sm">report</span>
                  <span>Why It Was Flagged:</span>
                </span>
                <p className="text-[11px] text-rose-900 dark:text-rose-200 leading-relaxed">
                  {Number(selectedTx.features?.V14 || 0) < -2.0
                    ? `Extreme account behavior anomaly (V14 = ${Number(selectedTx.features?.V14).toFixed(2)}) indicating severe divergence from genuine cardholder habits.`
                    : 'Anomalous merchant and device pattern exceeding fraud quarantine threshold.'}
                  {selectedTx.amount?.startsWith('0.00') ? ' Detected $0.00 card-verification probe commonly used by cybercriminals testing stolen card batches.' : ''}
                </p>
              </div>
            )}

            <div>
              <span className="text-outline uppercase tracking-wider text-[10px]">Fraud Risk Probability</span>
              <div className="font-mono text-lg font-bold text-rose-600 mt-0.5">
                {(Number(selectedTx.score) * 100).toFixed(1)}%
              </div>
            </div>

            <div>
              <span className="text-outline uppercase tracking-wider text-[10px]">Top AI Features</span>
              <div className="mt-1 p-2.5 rounded-lg bg-surface-container-low dark:bg-dark-surface-elevated font-mono text-[11px] space-y-1">
                <div>V14 (Account Behavior): {Number(selectedTx.features?.V14 || 0).toFixed(4)}</div>
                <div>V12 (Spending Pattern): {Number(selectedTx.features?.V12 || 0).toFixed(4)}</div>
                <div>V17 (Transaction Context): {Number(selectedTx.features?.V17 || 0).toFixed(4)}</div>
                <div>V10 (Merchant Profile): {Number(selectedTx.features?.V10 || 0).toFixed(4)}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                setCurrentPage('transaction-analysis');
              }}
              className="mt-4 w-full py-2 rounded-xl bg-primary text-white font-semibold text-xs hover:bg-primary/95"
            >
              Analyze New Transaction
            </button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
