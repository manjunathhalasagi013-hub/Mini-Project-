import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { supabase } from '../lib/supabaseClient';
import apiService from '../services/api';
import AttackOriginMap from '../components/AttackOriginMap';
import FadeContent from '../components/reactbits/FadeContent';
import { MagicBentoGrid, MagicBentoCard } from '../components/reactbits/MagicBento';

export default function MainDashboard({ setCurrentPage, setSelectedTransaction }) {
  const { user } = useAuth();
  const { t, formatINR } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [isStreaming, setIsStreaming] = useState(true);
  const [liveUserTxs, setLiveUserTxs] = useState([]);
  const [inspectModalTx, setInspectModalTx] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    apiService.fetchUserTransactions(supabase, user.id, 10).then((res) => {
      setLoading(false);
      if (res.success && res.data) {
        setLiveUserTxs(res.data);
      }
    });
  }, [user?.id]);

  const initialRows = [
    {
      id: 'TXN-490184-IN',
      time: '14:32:04.102',
      route: 'HDFC_BLR_09',
      dest: 'mule_p2p_994@ybl',
      entity: 'Reliance Digital Retail / Mumbai',
      amt: '₹1,95,000.00',
      amtNum: 195000,
      status: 'BLOCKED',
      score: 0.96,
      category: 'UPI QR Phish',
      reason: 'UPI Spoofing & High-Velocity Geo Mismatch',
      details: 'High Risk: Foreign proxy ASN + Unregistered UPI handle. Pre-debit hold enforced.',
    },
    {
      id: 'TXN-490183-IN',
      time: '14:31:59.840',
      route: 'ICICI_DEL_02',
      dest: 'vendor.pay@paytm',
      entity: 'Croma Electronics / Bengaluru',
      amt: '₹48,200.00',
      amtNum: 48200,
      status: 'STEP-UP 2FA',
      score: 0.68,
      category: 'SIM Swap',
      reason: 'Unrecognized Device Fingerprint',
      details: 'Elevated Risk: Device hash changed 14 mins prior. Mandatory SMS-OTP issued.',
    },
    {
      id: 'TXN-490182-IN',
      time: '14:31:58.204',
      route: 'SBI_KOL_CORP',
      dest: 'electricity_wb@sbi',
      entity: 'BESCOM Electricity Bill / Karnataka',
      amt: '₹3,450.00',
      amtNum: 3450,
      status: 'CLEARED',
      score: 0.03,
      category: 'Legitimate',
      reason: 'Whitelisted Utility Collector',
      details: 'Low Risk: Verified Bharat BillPay (BBPS) institutional merchant identifier.',
    },
    {
      id: 'TXN-490181-IN',
      time: '14:31:55.612',
      route: 'AXIS_MUM_44',
      dest: 'crypto_bridge@axl',
      entity: 'CryptoSwap Offshore Gateway',
      amt: '₹1,12,000.00',
      amtNum: 112000,
      status: 'BLOCKED',
      score: 0.94,
      category: 'Midnight Drain',
      reason: 'Midnight Velocity Spike & Proxy Hop',
      details: 'Critical: High-risk overseas tunnel IP matching known Telegram siphon campaign.',
    },
    {
      id: 'TXN-490180-IN',
      time: '14:31:52.001',
      route: 'KOTAK_HYD_01',
      dest: 'chai.point@icici',
      entity: 'Kiran Kumar (Google Pay Chai Point)',
      amt: '₹40.00',
      amtNum: 40,
      status: 'CLEARED',
      score: 0.01,
      category: 'Legitimate',
      reason: 'Verified Daily Geo-Pattern',
      details: 'Nominal baseline micro-payment with zero behavioral anomalies.',
    },
    {
      id: 'TXN-490179-IN',
      time: '14:31:49.120',
      route: 'PNB_JAI_07',
      dest: 'pos_microatm_61@pnb',
      entity: 'Micro-ATM Cash Withdrawal / Alwar',
      amt: '₹10,000.00',
      amtNum: 10000,
      status: 'BLOCKED',
      score: 0.89,
      category: 'Micro-ATM',
      reason: 'AEPS Biometric Spoofing Pattern',
      details: 'AePS switch anomaly: Multiple fingerprint attempts from dormant merchant terminal.',
    },
  ];

  const [transactions, setTransactions] = useState(initialRows);

  useEffect(() => {
    if (!isStreaming) return;
    const interval = setInterval(() => {
      const categories = ['UPI QR Phish', 'Midnight Drain', 'SIM Swap', 'Micro-ATM', 'Legitimate'];
      const chosenCat = categories[Math.floor(Math.random() * categories.length)];
      const isFraud = chosenCat !== 'Legitimate';
      
      const routes = ['HDFC_BLR_09', 'ICICI_DEL_02', 'SBI_KOL_CORP', 'AXIS_MUM_44', 'KOTAK_HYD_01', 'CANARA_MAA_11'];
      const route = routes[Math.floor(Math.random() * routes.length)];
      const amtNum = isFraud ? Math.floor(Math.random() * 140000 + 25000) : Math.floor(Math.random() * 4500 + 120);
      const amt = '₹' + amtNum.toLocaleString('en-IN', { minimumFractionDigits: 2 });
      const score = isFraud ? +(Math.random() * 0.15 + 0.84).toFixed(2) : +(Math.random() * 0.05 + 0.01).toFixed(2);
      const now = new Date().toTimeString().split(' ')[0] + '.' + Math.floor(Math.random() * 900 + 100);

      const newTx = {
        id: `TXN-${Math.floor(Math.random() * 90000 + 490200)}-IN`,
        time: now,
        route,
        dest: isFraud ? `mule_${Math.floor(Math.random() * 800 + 100)}@upi` : `merchant_${Math.floor(Math.random() * 800 + 100)}@bank`,
        entity: isFraud ? `${chosenCat} Vector / Switch Node` : 'Verified Retail Purchase / NPCI',
        amt,
        amtNum,
        status: isFraud ? (score > 0.90 ? 'BLOCKED' : 'STEP-UP 2FA') : 'CLEARED',
        score,
        category: chosenCat,
        reason: isFraud ? `${chosenCat} heuristic triggered by Sentry-09` : 'Nominal baseline verification',
        details: isFraud ? 'Real-time alert propagated to NPCI clearing mesh' : 'Zero risk flags identified',
      };

      setTransactions((prev) => [newTx, ...prev.slice(0, 7)]);
    }, 3200);

    return () => clearInterval(interval);
  }, [isStreaming]);

  const filteredTx = transactions.filter((t) => {
    const matchesSearch =
      t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.entity.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.route.toLowerCase().includes(searchTerm.toLowerCase());

    if (activeFilter === 'ALL') return matchesSearch;
    if (activeFilter === 'BLOCKED') return matchesSearch && t.status === 'BLOCKED';
    if (activeFilter === 'CLEARED') return matchesSearch && t.status === 'CLEARED';
    return matchesSearch && t.category.toLowerCase().includes(activeFilter.toLowerCase());
  });

  const handleInspect = (tx) => {
    setInspectModalTx(tx);
  };

  const handleDeepInspect = (tx) => {
    if (setSelectedTransaction) setSelectedTransaction(tx);
    setCurrentPage('transaction-analysis');
  };

  return (
    <div className="flex flex-col w-full pb-space-xl relative">
      {/* Welcome & Sentry Status Glass Ribbon */}
      <FadeContent index={0} total={3} className="mb-6">
        <MagicBentoCard className="p-6 overflow-hidden" enableTilt>
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono tracking-widest text-cyan-600 dark:text-cyan-400 font-bold uppercase">
                Threat Command Center • Node Sentry-09
              </span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-slate-400"></span>
              <span className="text-xs text-on-surface-variant dark:text-slate-400">Cluster: BLR-DC-04</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-primary dark:text-white tracking-tight">
              Welcome back, <span className="text-cyan-600 dark:text-cyan-400">SOC Lead Analyst</span>
            </h1>
            <p className="text-xs text-on-surface-variant dark:text-slate-400 flex items-center gap-2">
              <span>Sentry Vanguard DEF-OPS Node active.</span>
              <span className="text-slate-400">•</span>
              <span>Zero critical escapes past heuristic gateway.</span>
            </p>
          </div>

          {/* Live Engine Badges */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 tracking-wider">
                  DEFENSE SHIELD ENGAGED
                </span>
                <span className="text-[10px] text-on-surface-variant dark:text-slate-400">
                  {liveUserTxs.length > 0 ? `${liveUserTxs.length} Saved DB Audits` : 'Consensus: 3 ML Engines Active'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-surface-container dark:bg-dark-surface-elevated text-on-surface dark:text-slate-200 border border-surface-container-high/40 dark:border-dark-border">
              <span className="material-symbols-outlined text-[18px] text-cyan-600 dark:text-cyan-400">
                security_update_good
              </span>
              <span className="text-xs font-semibold">NPCI Ruleset v14.02 Applied</span>
            </div>

            <button
              onClick={() => setCurrentPage('transaction-analysis')}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-[#ff5a1f] to-[#ff7b3a] hover:brightness-110 text-white text-xs font-bold transition-all shadow-[0_6px_18px_rgba(255,90,31,0.3)] flex items-center gap-1.5"
              type="button"
            >
              <span className="material-symbols-outlined text-[16px]">bolt</span>
              <span>Launch Sim</span>
            </button>
          </div>
        </div>
        </MagicBentoCard>
      </FadeContent>

      {/* Metric Telemetry Cards (4-Column MagicBento Grid) */}
      <FadeContent index={1} total={3} className="mb-6">
        <MagicBentoGrid className="grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
          {/* Screened Transactions */}
          <MagicBentoCard className="p-5" enableTilt>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-on-surface-variant dark:text-slate-400 uppercase tracking-wider">
                {t('stat_total_screened')}
              </span>
              <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-600 dark:text-cyan-400 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[20px]">credit_card</span>
              </div>
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="font-mono text-2xl lg:text-3xl font-extrabold text-primary dark:text-white tracking-tight">
                56,962
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                <span className="material-symbols-outlined text-[14px]">arrow_upward</span>14.2%
              </span>
            </div>
            <div className="flex items-center justify-between text-on-surface-variant dark:text-slate-400 text-xs pt-2">
              <span>Throughput: 1,420 TPS</span>
              <span className="text-cyan-600 dark:text-cyan-400 font-semibold">UPI + IMPS + AEPS</span>
            </div>
            <div className="w-full h-1.5 bg-surface-container-high dark:bg-slate-700 rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-cyan-500 rounded-full transition-all duration-700" style={{ width: '78%' }}></div>
            </div>
          </MagicBentoCard>

          {/* Intercepted Threats */}
          <MagicBentoCard className="p-5" glowColor="238, 46, 34" enableTilt>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-on-surface-variant dark:text-slate-400 uppercase tracking-wider">
                {t('stat_fraud_intercepted')}
              </span>
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-500 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[20px]">gpp_maybe</span>
              </div>
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="font-mono text-2xl lg:text-3xl font-extrabold text-rose-600 dark:text-rose-400 tracking-tight">
                98
              </span>
              <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                0.17% Rate
              </span>
            </div>
            <div className="flex items-center justify-between text-on-surface-variant dark:text-slate-400 text-xs pt-2">
              <span>True Positive: 99.82%</span>
              <span className="text-rose-500 font-semibold">0 False Escapes</span>
            </div>
            <div className="w-full h-1.5 bg-surface-container-high dark:bg-slate-700 rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-rose-500 rounded-full transition-all duration-700" style={{ width: '92%' }}></div>
            </div>
          </MagicBentoCard>

          {/* Capital Preserved */}
          <MagicBentoCard className="p-5" glowColor="16, 185, 129" enableTilt>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-on-surface-variant dark:text-slate-400 uppercase tracking-wider">
                {t('stat_value_saved')}
              </span>
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[20px]">account_balance</span>
              </div>
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="font-mono text-2xl lg:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight">
                ₹1.84 Cr
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                Today
              </span>
            </div>
            <div className="flex items-center justify-between text-on-surface-variant dark:text-slate-400 text-xs pt-2">
              <span className="truncate">Pre-debit hold: ₹1,42,80,000</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Auto-Frozen</span>
            </div>
            <div className="w-full h-1.5 bg-surface-container-high dark:bg-slate-700 rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all duration-700" style={{ width: '65%' }}></div>
            </div>
          </MagicBentoCard>

          {/* Latency */}
          <MagicBentoCard className="p-5" enableTilt>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-on-surface-variant dark:text-slate-400 uppercase tracking-wider">
                {t('stat_avg_latency')}
              </span>
              <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-600 dark:text-cyan-400 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[20px]">bolt</span>
              </div>
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="font-mono text-2xl lg:text-3xl font-extrabold text-cyan-600 dark:text-cyan-400 tracking-tight">
                18.2 ms
              </span>
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-[11px] font-bold text-cyan-600 dark:text-cyan-400">
                P99.9 &lt; 42ms
              </span>
            </div>
            <div className="flex items-center justify-between text-on-surface-variant dark:text-slate-400 text-xs pt-2">
              <span>SLA Limit: 50.0ms</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Compliant 99.98%</span>
            </div>
            <div className="w-full h-1.5 bg-surface-container-high dark:bg-slate-700 rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-cyan-500 rounded-full transition-all duration-700" style={{ width: '36%' }}></div>
            </div>
          </MagicBentoCard>
        </MagicBentoGrid>
      </FadeContent>

      {/* Main Analysis Grid (2 Columns: 7 cols Left, 5 cols Right) */}
      <FadeContent index={2} total={3}>
        <MagicBentoGrid className="grid-cols-1 xl:grid-cols-12 items-start">
          {/* Left Column: Live Ingest Telemetry Stream (7 cols on XL) */}
          <MagicBentoCard className="xl:col-span-7 flex flex-col p-6 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-surface-container-high/40 dark:border-dark-border">
            <div className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse"></div>
              <div>
                <h2 className="text-lg font-bold text-primary dark:text-white">Live Ingest Telemetry Stream</h2>
                <span className="text-xs text-on-surface-variant dark:text-slate-400">
                  Real-time switch intercept via RBI-NPCI Gateway
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-on-surface-variant dark:text-slate-400 bg-surface-container dark:bg-dark-surface-elevated px-3 py-1 rounded-full flex items-center gap-1.5 border border-surface-container-high/40 dark:border-dark-border">
                <span className={`w-2 h-2 rounded-full ${isStreaming ? 'bg-emerald-500 animate-ping' : 'bg-slate-400'}`}></span>
                <span>{isStreaming ? 'Streaming' : 'Paused'}</span>
              </span>
              <button
                type="button"
                onClick={() => setIsStreaming(!isStreaming)}
                className="p-1.5 rounded-xl bg-surface-container dark:bg-dark-surface-elevated text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high dark:hover:bg-slate-700 transition-colors"
                title={isStreaming ? 'Pause Stream' : 'Resume Stream'}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {isStreaming ? 'pause' : 'play_arrow'}
                </span>
              </button>
            </div>
          </div>

          {/* Filter Capsule Pill Row */}
          <div className="flex items-center gap-2 overflow-x-auto py-3">
            {[
              { id: 'ALL', label: `All (${transactions.length})` },
              { id: 'UPI QR Phish', label: `UPI QR Phish (${transactions.filter((x) => x.category === 'UPI QR Phish').length})` },
              { id: 'Midnight Drain', label: `Midnight Drain (${transactions.filter((x) => x.category === 'Midnight Drain').length})` },
              { id: 'SIM Swap', label: `SIM Swap (${transactions.filter((x) => x.category === 'SIM Swap').length})` },
              { id: 'Micro-ATM', label: `Micro-ATM (${transactions.filter((x) => x.category === 'Micro-ATM').length})` },
              { id: 'BLOCKED', label: `Blocked (${transactions.filter((x) => x.status === 'BLOCKED').length})` },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setActiveFilter(pill.id)}
                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  activeFilter === pill.id
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'bg-surface-container dark:bg-dark-surface-elevated text-on-surface-variant dark:text-slate-400 hover:text-on-surface'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="mb-3 relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by TXN ref, routing route or entity..."
              className="w-full bg-surface-container-lowest/60 dark:bg-dark-surface-elevated text-on-surface dark:text-white text-xs pl-8 pr-3 py-2 rounded-xl border border-surface-container-high dark:border-dark-border outline-none transition-all"
            />
            <span className="material-symbols-outlined absolute left-2.5 top-2 text-[16px] text-slate-400">
              search
            </span>
          </div>

          {/* Live Stream Table */}
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-surface-container dark:bg-dark-surface-elevated text-on-surface-variant dark:text-slate-400 font-bold uppercase tracking-wider">
                  <th className="py-2.5 px-3 rounded-l-xl">{t('table_time')} &amp; Ref</th>
                  <th className="py-2.5 px-3">{t('table_entity')}</th>
                  <th className="py-2.5 px-3">{t('table_amount')}</th>
                  <th className="py-2.5 px-3">{t('table_risk_score')}</th>
                  <th className="py-2.5 px-3">{t('table_status')}</th>
                  <th className="py-2.5 px-3 text-right rounded-r-xl">{t('table_action')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-high/40 dark:divide-dark-border font-mono">
                {filteredTx.map((tx) => {
                  const isBlocked = tx.status === 'BLOCKED';
                  const isStepUp = tx.status === 'STEP-UP 2FA';

                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-surface-container/40 dark:hover:bg-dark-surface-elevated/60 transition-colors"
                    >
                      <td className="py-3 px-3">
                        <div className="flex flex-col font-sans">
                          <span className="font-bold text-primary dark:text-white">{tx.time}</span>
                          <span className="text-[11px] text-slate-400 font-mono">{tx.id}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex flex-col font-sans">
                          <span className="font-semibold text-primary dark:text-white truncate max-w-[130px]">
                            {tx.route}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono truncate max-w-[130px]">
                            {tx.dest}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-bold text-primary dark:text-white">
                        {tx.amt}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${
                              isBlocked
                                ? 'bg-rose-500/20 text-rose-500'
                                : isStepUp
                                ? 'bg-amber-500/20 text-amber-500'
                                : 'bg-emerald-500/20 text-emerald-500'
                            }`}
                          >
                            {Math.round(tx.score * 100)}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            isBlocked
                              ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400'
                              : isStepUp
                              ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                              : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleInspect(tx)}
                          className="px-2.5 py-1 rounded-full bg-surface-container dark:bg-dark-surface-elevated hover:bg-cyan-600 hover:text-white text-primary dark:text-white font-sans text-[11px] font-semibold transition-all"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Real-time Sparkline Banner */}
          <div className="mt-4 pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 bg-surface-container/40 dark:bg-dark-surface-elevated/40 p-3 rounded-2xl border border-surface-container-high/40 dark:border-dark-border">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-cyan-600 dark:text-cyan-400 text-[18px]">
                show_chart
              </span>
              <span className="text-xs font-bold text-primary dark:text-white">
                5-Minute Ingest Velocity
              </span>
              <span className="text-xs text-slate-400">Avg 1,380 TPS</span>
            </div>

            {/* Inline Micro SVG Sparkline Chart */}
            <div className="w-44 h-7 flex items-center">
              <svg className="w-full h-7 overflow-visible" fill="none" preserveAspectRatio="none" viewBox="0 0 100 24">
                <path
                  className="stroke-cyan-500"
                  d="M0,18 Q10,12 20,15 T40,6 T60,11 T80,4 T100,10"
                  fill="none"
                  strokeWidth="2"
                />
                <circle className="fill-cyan-500 animate-ping" cx="100" cy="10" r="2.5" />
                <circle className="fill-cyan-500" cx="100" cy="10" r="2" />
              </svg>
            </div>

            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">done_all</span>
              Gateway Healthy
            </span>
          </div>
        </MagicBentoCard>

        {/* Right Column: Threat Radar & Attack Origin (5 cols on XL) */}
        <div className="xl:col-span-5 flex flex-col gap-6">
          {/* Translucent Glass Threat Radar */}
          <MagicBentoCard className="p-6 relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-cyan-600 dark:text-cyan-400 text-[22px]">
                  radar
                </span>
                <div>
                  <h3 className="text-base font-bold text-primary dark:text-white">
                    National Threat Radar
                  </h3>
                  <p className="text-[11px] text-on-surface-variant dark:text-slate-400">
                    Active Target Banking Hubs (IN-Grid)
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 font-mono text-[10px] font-bold">
                4 Geofences Active
              </span>
            </div>

            {/* Radar Canvas Simulation */}
            <div className="relative w-full h-56 rounded-2xl bg-surface-container-lowest/80 dark:bg-dark-surface-elevated/70 border border-surface-container-high/30 dark:border-dark-border overflow-hidden flex items-center justify-center">
              {/* Concentric rings */}
              <div className="absolute w-48 h-48 rounded-full border border-cyan-500/20"></div>
              <div className="absolute w-36 h-36 rounded-full border border-cyan-500/15"></div>
              <div className="absolute w-20 h-20 rounded-full border border-cyan-500/25"></div>

              {/* Grid crosshair axes */}
              <div className="absolute w-full h-[1px] bg-cyan-500/10"></div>
              <div className="absolute h-full w-[1px] bg-cyan-500/10"></div>

              {/* Rotating Sweep Needle */}
              <div
                className="absolute w-48 h-48 rounded-full pointer-events-none"
                style={{
                  background:
                    'conic-gradient(from 0deg, rgba(76, 215, 246, 0.3) 0deg, rgba(76, 215, 246, 0.0) 60deg, transparent 60deg)',
                  animation: 'radarSpin 4s linear infinite',
                }}
              ></div>
              <style>{`@keyframes radarSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

              {/* Interactive Target Pins */}
              {/* Mumbai BKC Hub */}
              <div className="absolute top-1/4 left-1/4 flex flex-col items-center group cursor-pointer" title="MUM-BKC: 41 Threat Attempts Throttled">
                <div className="relative">
                  <span className="w-3 h-3 rounded-full bg-rose-500 inline-block animate-ping absolute"></span>
                  <span className="w-3 h-3 rounded-full bg-rose-500 inline-block relative"></span>
                </div>
                <span className="text-[10px] font-mono text-primary dark:text-white mt-1 bg-surface-container-high/90 dark:bg-dark-surface/90 px-1.5 py-0.5 rounded shadow">
                  MUM-BKC (41)
                </span>
              </div>

              {/* Bengaluru E-City Hub */}
              <div className="absolute bottom-1/4 right-1/4 flex flex-col items-center group cursor-pointer" title="BLR-ELC: 29 Scanned & Secured">
                <div className="relative">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                </div>
                <span className="text-[10px] font-mono text-primary dark:text-white mt-1 bg-surface-container-high/90 dark:bg-dark-surface/90 px-1.5 py-0.5 rounded shadow">
                  BLR-ELC (29)
                </span>
              </div>

              {/* Delhi NCR Hub */}
              <div className="absolute top-1/6 right-1/3 flex flex-col items-center group cursor-pointer" title="DEL-NCR: 18 Blocked">
                <div className="relative">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 inline-block"></span>
                </div>
                <span className="text-[10px] font-mono text-primary dark:text-white mt-1 bg-surface-container-high/90 dark:bg-dark-surface/90 px-1.5 py-0.5 rounded shadow">
                  DEL-NCR (18)
                </span>
              </div>

              {/* Hyderabad HITEC Hub */}
              <div className="absolute bottom-1/3 left-1/3 flex flex-col items-center group cursor-pointer" title="HYD-CYBER: 10 Flagged">
                <div className="relative">
                  <span className="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>
                </div>
                <span className="text-[10px] font-mono text-primary dark:text-white mt-1 bg-surface-container-high/90 dark:bg-dark-surface/90 px-1.5 py-0.5 rounded shadow">
                  HYD (10)
                </span>
              </div>
            </div>
          </MagicBentoCard>

          {/* Global Attack Origin & IP Geolocation Component */}
          <AttackOriginMap
            setCurrentPage={setCurrentPage}
            setSelectedTransaction={setSelectedTransaction}
          />
        </div>
        </MagicBentoGrid>
      </FadeContent>

      {/* Inspect Modal Drawer */}
      {inspectModalTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-surface-container-lowest dark:bg-dark-surface p-6 shadow-2xl border border-surface-container-high dark:border-dark-border relative animate-fadeIn">
            <button
              onClick={() => setInspectModalTx(null)}
              className="absolute top-5 right-5 p-1.5 rounded-full bg-surface-container dark:bg-dark-surface-elevated text-on-surface-variant hover:text-on-surface"
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>

            <div className="flex items-center gap-2 mb-3">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 font-mono text-xs font-bold">
                {inspectModalTx.id}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  inspectModalTx.status === 'BLOCKED'
                    ? 'bg-rose-500/20 text-rose-500'
                    : 'bg-emerald-500/20 text-emerald-500'
                }`}
              >
                {inspectModalTx.status}
              </span>
            </div>

            <h3 className="text-xl font-extrabold text-primary dark:text-white mb-1">
              {inspectModalTx.entity}
            </h3>
            <p className="text-xs text-on-surface-variant dark:text-slate-400 mb-4">
              {inspectModalTx.reason}
            </p>

            <div className="grid grid-cols-2 gap-3 mb-4 font-mono text-xs">
              <div className="p-3 rounded-xl bg-surface-container-low dark:bg-dark-surface-elevated">
                <span className="text-[10px] text-slate-400 block font-sans">Amount</span>
                <span className="text-base font-bold text-primary dark:text-white">
                  {inspectModalTx.amt}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container-low dark:bg-dark-surface-elevated">
                <span className="text-[10px] text-slate-400 block font-sans">ML Risk Conviction</span>
                <span className="text-base font-bold text-rose-500">
                  {Math.round(inspectModalTx.score * 100)}%
                </span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container-low dark:bg-dark-surface-elevated">
                <span className="text-[10px] text-slate-400 block font-sans">Routing Node</span>
                <span className="font-semibold text-primary dark:text-white">
                  {inspectModalTx.route}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container-low dark:bg-dark-surface-elevated">
                <span className="text-[10px] text-slate-400 block font-sans">Timestamp</span>
                <span className="font-semibold text-primary dark:text-white">
                  {inspectModalTx.time}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 mb-5 text-xs text-on-surface dark:text-slate-300">
              <span className="font-bold block mb-1 text-cyan-600 dark:text-cyan-400 font-sans">
                Forensic Sentry Verdict:
              </span>
              {inspectModalTx.details}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setInspectModalTx(null)}
                className="flex-1 py-2 rounded-xl bg-surface-container dark:bg-dark-surface-elevated text-xs font-bold text-primary dark:text-white hover:bg-surface-container-high transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleDeepInspect(inspectModalTx)}
                className="flex-1 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold hover:bg-cyan-700 transition-colors shadow-md flex items-center justify-center gap-1.5"
              >
                <span>Deep Sim Analysis</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
