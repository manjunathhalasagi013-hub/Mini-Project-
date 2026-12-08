import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import GooeyNav from '../components/reactbits/GooeyNav';
import Dock from '../components/reactbits/Dock';
import FadeContent from '../components/reactbits/FadeContent';
import { MagicBentoGrid, MagicBentoCard } from '../components/reactbits/MagicBento';
import Stepper from '../components/reactbits/Stepper';

export default function LandingPage({ setCurrentPage, setSelectedTransaction }) {
  const { theme, toggleTheme } = useTheme();
  const [activeNav, setActiveNav] = useState('overview');
  const [demoStep, setDemoStep] = useState(0);

  // Simulated Live Stream state
  const [isStreaming, setIsStreaming] = useState(true);
  const [cycleSpeed, setCycleSpeed] = useState(3);
  const [latency, setLatency] = useState(12.4);

  const initialRows = [
    { id: '#TX-984210', time: '14:32:01 IST', card: '•••• 8821', country: 'IN (BLR)', amt: '₹1,24,500.00', score: 0.96, status: 'FRAUD' },
    { id: '#TX-984209', time: '14:31:58 IST', card: '•••• 1204', country: 'IN (MUM)', amt: '₹420.00', score: 0.02, status: 'CLEARED' },
    { id: '#TX-984208', time: '14:31:55 IST', card: '•••• 4392', country: 'IN (DEL)', amt: '₹8,400.00', score: 0.08, status: 'CLEARED' },
    { id: '#TX-984207', time: '14:31:52 IST', card: '•••• 9110', country: 'IN (HYD)', amt: '₹38,900.00', score: 0.88, status: 'FRAUD' },
    { id: '#TX-984206', time: '14:31:49 IST', card: '•••• 6041', country: 'IN (MAA)', amt: '₹1,100.50', score: 0.04, status: 'CLEARED' },
    { id: '#TX-984205', time: '14:31:46 IST', card: '•••• 7732', country: 'IN (PUN)', amt: '₹72,000.00', score: 0.92, status: 'FRAUD' },
  ];

  const [transactions, setTransactions] = useState(initialRows);

  useEffect(() => {
    if (!isStreaming) return;
    const interval = setInterval(() => {
      const isFraud = Math.random() < 0.25;
      const cities = ['BLR', 'MUM', 'DEL', 'HYD', 'MAA', 'CCU', 'PUN', 'AMD'];
      const city = cities[Math.floor(Math.random() * cities.length)];
      const randAmt = isFraud
        ? (Math.random() * 85000 + 15000).toFixed(2)
        : (Math.random() * 3500 + 100).toFixed(2);
      const randScore = isFraud
        ? (Math.random() * 0.2 + 0.8).toFixed(2)
        : (Math.random() * 0.15).toFixed(2);

      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0] + ' IST';
      const newTx = {
        id: `#TX-${Math.floor(Math.random() * 900000 + 100000)}`,
        time: timeStr,
        card: `•••• ${Math.floor(Math.random() * 9000 + 1000)}`,
        country: `IN (${city})`,
        amt: `₹${Number(randAmt).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
        score: parseFloat(randScore),
        status: isFraud ? 'FRAUD' : 'CLEARED',
        isNew: true,
      };

      setTransactions((prev) => [newTx, ...prev.slice(0, 5)]);
      setLatency(+(11 + Math.random() * 3).toFixed(1));
    }, cycleSpeed * 1000);

    return () => clearInterval(interval);
  }, [isStreaming, cycleSpeed]);

  const scrollToSection = (sectionId) => {
    setActiveNav(sectionId);
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: 'home' },
    { id: 'telemetry', label: 'Live Stream', icon: 'sensors', badge: 'LIVE' },
    { id: 'workflow', label: 'Pipeline', icon: 'route' },
    { id: 'features', label: 'Features', icon: 'auto_awesome' },
    { id: 'architecture', label: 'Architecture', icon: 'hub' },
  ];

  const dockItems = [
    {
      id: 'theme',
      label: theme === 'dark' ? 'Switch to Day Mode' : 'Switch to Night Mode',
      icon: (
        <span className="material-symbols-outlined text-[18px]">
          {theme === 'dark' ? 'light_mode' : 'dark_mode'}
        </span>
      ),
      onClick: toggleTheme,
    },
    {
      id: 'analyze',
      label: 'Analyze Transaction',
      badge: 'AI',
      icon: <span className="material-symbols-outlined text-[18px]">radar</span>,
      onClick: () => setCurrentPage('transaction-analysis'),
    },
    {
      id: 'login',
      label: 'Sign In to SecOps',
      icon: <span className="material-symbols-outlined text-[18px]">login</span>,
      onClick: () => setCurrentPage('login'),
    },
    {
      id: 'dashboard',
      label: 'Open Command Console',
      active: true,
      icon: <span className="material-symbols-outlined text-[18px]">space_dashboard</span>,
      onClick: () => setCurrentPage('dashboard'),
    },
  ];

  const pipelineSteps = [
    {
      id: 'capture',
      title: '1. Telemetry & 28D PCA Anonymization',
      subtitle: 'Zero-PII cryptographic feature projection',
      icon: 'enhanced_encryption',
      badge: '1.2ms',
      content: (
        <div className="space-y-3 text-xs text-on-surface-variant dark:text-slate-300">
          <p className="leading-relaxed">
            Incoming UPI, RuPay, IMPS, and NetBanking payloads are transformed into 28 privacy-preserving PCA components (<strong className="font-mono text-primary dark:text-white">V1–V28</strong>) alongside temporal and INR amount vectors before leaving the perimeter.
          </p>
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="p-3 rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200/80 dark:border-white/10">
              <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">V14 Drift</div>
              <div className="font-mono font-bold text-rose-500 text-sm mt-0.5">-4.289</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200/80 dark:border-white/10">
              <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">V12 Pattern</div>
              <div className="font-mono font-bold text-amber-500 text-sm mt-0.5">-2.899</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200/80 dark:border-white/10">
              <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">Raw PII</div>
              <div className="font-mono font-bold text-emerald-500 text-sm mt-0.5">0 Bytes</div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'ensemble',
      title: '2. Tri-Ensemble ML Consensus',
      subtitle: 'Random Forest + Logistic Regression + Isolation Forest',
      icon: 'psychology',
      badge: '0.963 AUC',
      content: (
        <div className="space-y-3 text-xs text-on-surface-variant dark:text-slate-300">
          <p className="leading-relaxed">
            Three complementary models evaluate every vector simultaneously in pure Scikit-learn memory: a 100-tree Random Forest champion, a calibrated Logistic Regression linear baseline, and an unsupervised Isolation Forest zero-day outlier guard.
          </p>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/70">
              <span className="font-semibold text-primary dark:text-white">Random Forest Champion</span>
              <span className="font-mono font-bold text-[#ff5a1f]">99.935% Acc • 0.963 AUC</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/70">
              <span className="font-semibold text-primary dark:text-white">Isolation Forest Outlier Guard</span>
              <span className="font-mono font-bold text-sky-500">85.71% Recall (Zero-Day)</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'action',
      title: '3. Pre-Debit Hold & 1930 Cyber Action',
      subtitle: 'Automated escrow freeze & forensic XAI dossier',
      icon: 'gpp_good',
      badge: 'NPCI 2.0',
      content: (
        <div className="space-y-3 text-xs text-on-surface-variant dark:text-slate-300">
          <p className="leading-relaxed">
            Transactions exceeding the calibrated threshold (<strong className="font-mono text-primary dark:text-white">τ ∈ [0.50, 0.85]</strong>) trigger immediate pre-debit holds, multilingual voice alerts across 13 Indian languages, and 1-click National Cyber Crime (1930) JSON/PDF incident dockets.
          </p>
          <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold">
            <span className="material-symbols-outlined text-[18px]">verified_user</span>
            <span>Ready to launch live interactive simulation in Console.</span>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="bg-transparent font-body-md text-on-surface dark:text-slate-100 min-h-screen transition-colors relative overflow-x-clip">
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col items-center">
        {/* Top Sticky Command Header combining GooeyNav + Bouncy Dock */}
        <header className="w-full sticky top-3 z-40 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 mb-8 rounded-full bg-white/75 dark:bg-[#0d1526]/75 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => scrollToSection('overview')}>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#ff5a1f] to-[#0055c7] flex items-center justify-center shadow-md">
              <span className="material-symbols-outlined text-white text-xl">shield</span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline-sm text-base font-bold text-on-surface dark:text-white tracking-tight">
                FraudShield<span className="text-[#ff5a1f]">.AI</span>
              </span>
              <span className="font-label-sm text-[9px] text-on-surface-variant dark:text-slate-400 uppercase tracking-wider">
                Enterprise Risk Core
              </span>
            </div>
          </div>

          <div className="hidden lg:flex items-center">
            <GooeyNav
              items={navItems}
              activeId={activeNav}
              onSelect={(id) => scrollToSection(id)}
              accentColor="#ff5a1f"
            />
          </div>

          <div className="flex items-center gap-2">
            <Dock
              items={dockItems}
              baseItemSize={38}
              magnification={52}
              distance={130}
              gap={17}
              badgeColor="#ee2e22"
              position="top"
              roundness={1}
              className="rounded-full"
            />
          </div>
        </header>

        {/* Hero Section */}
        <FadeContent index={0} total={5} className="w-full flex flex-col items-center">
          <section id="overview" className="flex flex-col items-center text-center max-w-4xl pt-2 pb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-slate-900/75 backdrop-blur-xl text-on-surface dark:text-slate-200 mb-5 shadow-sm border border-slate-200/80 dark:border-white/10 text-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff5a1f] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ff5a1f]"></span>
              </span>
              <span className="font-mono text-[#D84E07] dark:text-[#FF9457] font-bold tracking-wide uppercase flex items-center gap-1.5">
                <span>🇮🇳</span>
                <span>National Cyber Defense for Indian FinTech</span>
              </span>
            </div>

            <h1 className="font-display-lg text-4xl sm:text-5xl lg:text-6xl font-extrabold text-on-surface dark:text-white mb-5 tracking-tight max-w-3xl leading-[1.08]">
              Smart Financial Scam &amp;{' '}
              <span className="bg-gradient-to-r from-[#ff5a1f] via-[#f59e0b] to-[#0055c7] dark:from-[#ff5a1f] dark:via-[#fb923c] dark:to-[#38bdf8] bg-clip-text text-transparent">
                UPI / RuPay
              </span>{' '}
              Threat Interceptor
            </h1>
            <p className="font-body-lg text-base sm:text-lg text-on-surface-variant dark:text-slate-300 max-w-2xl mb-8 leading-relaxed">
              Protecting Indian digital payments in real time across UPI, RuPay, IMPS, and NetBanking using cooperating Machine Learning ensemble models aligned with RBI and NPCI cybersecurity guidelines.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-md">
              <button
                onClick={() => setCurrentPage('dashboard')}
                className="w-full sm:w-auto flex-1 inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-gradient-to-r from-[#ff5a1f] to-[#ff7b3a] hover:brightness-110 text-white text-sm font-bold shadow-[0_10px_28px_rgba(255,90,31,0.35)] transition-all"
              >
                <span className="material-symbols-outlined text-lg mr-2">dashboard</span>
                Open Dashboard
              </button>
              <button
                onClick={() => setCurrentPage('transaction-analysis')}
                className="w-full sm:w-auto flex-1 inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-white/80 dark:bg-slate-900/75 backdrop-blur-xl hover:bg-white dark:hover:bg-slate-800 text-on-surface dark:text-white text-sm font-bold shadow-sm transition-all border border-slate-200/80 dark:border-white/15"
              >
                <span className="material-symbols-outlined text-lg mr-2 text-[#ff5a1f]">troubleshoot</span>
                Analyze Transaction
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-5 mt-8 text-on-surface-variant dark:text-slate-400 text-xs font-medium">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/60 dark:bg-slate-900/50 backdrop-blur-md border border-slate-200/60 dark:border-white/10">
                <span className="material-symbols-outlined text-[#ff5a1f] text-sm">verified</span>
                <span>120ms End-to-End Latency</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/60 dark:bg-slate-900/50 backdrop-blur-md border border-slate-200/60 dark:border-white/10">
                <span className="material-symbols-outlined text-emerald-500 text-sm">check_circle</span>
                <span>0.963 Holdout AUC-ROC</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/60 dark:bg-slate-900/50 backdrop-blur-md border border-slate-200/60 dark:border-white/10">
                <span className="material-symbols-outlined text-sky-500 text-sm">lock</span>
                <span>28 PCA Anonymized Vectors</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/60 dark:bg-slate-900/50 backdrop-blur-md border border-slate-200/60 dark:border-white/10">
                <span className="material-symbols-outlined text-[#ff5a1f] text-sm">storage</span>
                <span>Flask REST API at 127.0.0.1:5000</span>
              </div>
            </div>
          </section>
        </FadeContent>

        {/* Live Stream Panel */}
        <FadeContent index={1} total={5} className="w-full max-w-5xl my-6">
          <MagicBentoCard id="telemetry" className="w-full overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 bg-slate-50/70 dark:bg-slate-900/55 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 dark:border-white/10">
              <div className="flex items-center space-x-3">
                <div className="flex space-x-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#ee2e22]"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                </div>
                <span className="text-xs font-bold text-on-surface dark:text-white flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm text-[#ff5a1f]">sensors</span>
                  Live Detection Stream
                </span>
                <div className="flex items-center gap-1.5 pl-2 border-l border-slate-200 dark:border-white/10">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                    STREAMING {isStreaming ? `${+(1 / cycleSpeed).toFixed(2)}x` : 'PAUSED'}
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-xs">
                <div className="flex items-center bg-white/80 dark:bg-slate-800/80 rounded-full p-0.5 border border-slate-200 dark:border-white/10">
                  <button
                    onClick={() => setIsStreaming(!isStreaming)}
                    className="px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 hover:text-[#ff5a1f] transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">
                      {isStreaming ? 'pause' : 'play_arrow'}
                    </span>
                    <span>{isStreaming ? 'Pause' : 'Resume'}</span>
                  </button>
                  <div className="h-3.5 w-px bg-slate-200 dark:bg-white/15 mx-0.5"></div>
                  <button
                    onClick={() => setCycleSpeed(cycleSpeed === 3 ? 1 : cycleSpeed === 1 ? 5 : 3)}
                    className="px-2.5 py-1 rounded-full text-[10px] font-mono text-on-surface-variant dark:text-slate-400 hover:text-[#ff5a1f]"
                  >
                    {cycleSpeed}s
                  </button>
                </div>

                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 font-mono">
                  <span className="text-[10px] text-on-surface-variant dark:text-slate-400">LATENCY:</span>
                  <span className="text-[#ff5a1f] font-bold">{latency}ms</span>
                </div>
                <div className="hidden sm:flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-[11px] font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Operational</span>
                </div>
              </div>
            </div>

            {/* 4 Quick Stat MagicBento Tiles */}
            <div className="p-6 border-b border-slate-200/80 dark:border-white/10">
              <MagicBentoGrid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                <MagicBentoCard className="p-4 flex items-center justify-between" enableTilt>
                  <div>
                    <p className="text-[11px] text-on-surface-variant dark:text-slate-400 uppercase tracking-wider font-semibold">
                      Inference Speed
                    </p>
                    <p className="text-2xl font-bold font-mono text-on-surface dark:text-white mt-1">
                      {latency} <span className="text-xs text-on-surface-variant font-normal">ms</span>
                    </p>
                    <span className="text-xs text-[#ff5a1f] font-medium">Scikit-learn Pure</span>
                  </div>
                  <div className="w-10 h-10 rounded-2xl bg-[#ff5a1f]/10 text-[#ff5a1f] flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl">speed</span>
                  </div>
                </MagicBentoCard>

                <MagicBentoCard className="p-4 flex items-center justify-between" enableTilt>
                  <div>
                    <p className="text-[11px] text-on-surface-variant dark:text-slate-400 uppercase tracking-wider font-semibold">
                      Holdout AUC-ROC
                    </p>
                    <p className="text-2xl font-bold font-mono text-secondary dark:text-sky-400 mt-1">0.963</p>
                    <span className="text-xs text-on-surface-variant dark:text-slate-400 font-medium">
                      Random Forest Champ
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-2xl bg-sky-500/10 text-secondary dark:text-sky-400 flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl">query_stats</span>
                  </div>
                </MagicBentoCard>

                <MagicBentoCard className="p-4 flex items-center justify-between" enableTilt>
                  <div>
                    <p className="text-[11px] text-on-surface-variant dark:text-slate-400 uppercase tracking-wider font-semibold">
                      Intercepted Value
                    </p>
                    <p className="text-2xl font-bold font-mono text-rose-600 dark:text-rose-400 mt-1">₹3.84 Cr</p>
                    <span className="text-xs text-rose-500 font-medium">30+ Scams Neutralized</span>
                  </div>
                  <div className="w-10 h-10 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl">gpp_maybe</span>
                  </div>
                </MagicBentoCard>

                <MagicBentoCard className="p-4 flex items-center justify-between" enableTilt>
                  <div>
                    <p className="text-[11px] text-on-surface-variant dark:text-slate-400 uppercase tracking-wider font-semibold">
                      Test Transactions
                    </p>
                    <p className="text-2xl font-bold font-mono text-on-surface dark:text-white mt-1">56,962</p>
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Kaggle Holdout Set</span>
                  </div>
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl">dataset</span>
                  </div>
                </MagicBentoCard>
              </MagicBentoGrid>
            </div>

            {/* Table Container */}
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/70 dark:bg-slate-800/50 text-on-surface-variant dark:text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="py-2.5 px-4">TX ID</th>
                    <th className="py-2.5 px-4">Time</th>
                    <th className="py-2.5 px-4">Card / Token</th>
                    <th className="py-2.5 px-4">Geo</th>
                    <th className="py-2.5 px-4 text-right">Amount</th>
                    <th className="py-2.5 px-4 text-center">Score</th>
                    <th className="py-2.5 px-4 text-center">Evaluation</th>
                    <th className="py-2.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
                  {transactions.map((tx) => (
                    <tr
                      key={tx.id}
                      className="hover:bg-slate-100/60 dark:hover:bg-white/[0.04] transition-colors font-mono"
                    >
                      <td className="py-3 px-4 font-semibold text-primary dark:text-white">{tx.id}</td>
                      <td className="py-3 px-4 text-on-surface-variant dark:text-slate-400">{tx.time}</td>
                      <td className="py-3 px-4 text-on-surface-variant dark:text-slate-300">{tx.card}</td>
                      <td className="py-3 px-4 text-on-surface-variant dark:text-slate-400">{tx.country}</td>
                      <td className="py-3 px-4 text-right font-semibold text-primary dark:text-white">{tx.amt}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`font-bold ${tx.status === 'FRAUD' ? 'text-[#ee2e22]' : 'text-emerald-600 dark:text-emerald-400'}`}>
                          {tx.score}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            tx.status === 'FRAUD'
                              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                              : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedTransaction?.({
                              id: tx.id,
                              time: tx.time,
                              entity: tx.country,
                              amt: tx.amt,
                              status: tx.status,
                              score: tx.score,
                            });
                            setCurrentPage('transaction-analysis');
                          }}
                          className="px-3 py-1 rounded-full bg-[#ff5a1f]/10 hover:bg-[#ff5a1f] text-[#ff5a1f] hover:text-white text-[11px] font-sans font-bold transition-all"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-3.5 bg-slate-50/70 dark:bg-slate-900/50 flex items-center justify-between text-xs text-on-surface-variant dark:text-slate-400 border-t border-slate-200/80 dark:border-white/10">
              <span>Displaying live evaluated batch (6 of 56,962 holdout stream)</span>
              <button
                onClick={() => setCurrentPage('transaction-history')}
                className="text-[#ff5a1f] font-bold hover:underline"
              >
                Open Complete History &rarr;
              </button>
            </div>
          </MagicBentoCard>
        </FadeContent>

        {/* Interactive Checkout-Preset Vertical Stepper Showcase */}
        <FadeContent index={2} total={5} className="w-full flex flex-col items-center my-10">
          <section id="workflow" className="w-full flex flex-col items-center">
            <div className="text-center mb-6">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#ff5a1f] font-bold">
                End-to-End Inference Pipeline
              </span>
              <h2 className="font-headline-md text-2xl sm:text-3xl font-extrabold text-primary dark:text-white mt-1">
                Real-Time Fraud Defense Walkthrough
              </h2>
              <p className="text-xs text-on-surface-variant dark:text-slate-400 mt-1">
                Step through how FraudShield AI screens every UPI, RuPay, and IMPS transaction in under 120ms.
              </p>
            </div>

            <Stepper
              steps={pipelineSteps}
              currentStep={demoStep}
              onStepChange={setDemoStep}
              onComplete={() => setCurrentPage('transaction-analysis')}
              completeButtonText="Launch Live Analyzer"
              nextButtonText="Next Stage"
              backButtonText="Previous"
              width={760}
              radius={32}
            />
          </section>
        </FadeContent>

        {/* Feature Grid Section (MagicBento) */}
        <FadeContent index={3} total={5} className="w-full max-w-5xl my-10">
          <section id="features" className="w-full">
            <div className="text-center mb-8">
              <h2 className="font-headline-md text-2xl font-bold text-primary dark:text-white">
                Institutional Fraud Detection Architecture
              </h2>
              <p className="text-xs text-on-surface-variant dark:text-slate-400 mt-1">
                Engineered with production Scikit-learn models and verified Kaggle holdout testing.
              </p>
            </div>

            <MagicBentoGrid className="grid-cols-1 md:grid-cols-3">
              <MagicBentoCard className="p-6" minHeight={theme === 'dark' ? 280 : undefined} enableTilt>
                <div className="w-11 h-11 rounded-2xl bg-[#ff5a1f]/12 text-[#ff5a1f] flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined text-2xl">memory</span>
                </div>
                <h3 className="text-base font-bold text-primary dark:text-white mb-2">
                  Tri-Ensemble Engine
                </h3>
                <p className="text-xs text-on-surface-variant dark:text-slate-400 leading-relaxed">
                  Combines Random Forest (Champion, AUC 0.963), Logistic Regression (Linear Baseline), and Isolation Forest (Unsupervised Anomaly Detector) for maximum precision.
                </p>
              </MagicBentoCard>

              <MagicBentoCard className="p-6" minHeight={theme === 'dark' ? 280 : undefined} enableTilt>
                <div className="w-11 h-11 rounded-2xl bg-sky-500/12 text-secondary dark:text-sky-400 flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined text-2xl">security</span>
                </div>
                <h3 className="text-base font-bold text-primary dark:text-white mb-2">
                  Privacy-Preserving PCA
                </h3>
                <p className="text-xs text-on-surface-variant dark:text-slate-400 leading-relaxed">
                  Evaluates 28 numerical PCA principal components (V1–V28) plus Amount &amp; Time, ensuring zero exposure of raw cardholder numbers, names, or merchant identities.
                </p>
              </MagicBentoCard>

              <MagicBentoCard className="p-6" minHeight={theme === 'dark' ? 280 : undefined} enableTilt>
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined text-2xl">tune</span>
                </div>
                <h3 className="text-base font-bold text-primary dark:text-white mb-2">
                  Calibrated Precision System
                </h3>
                <p className="text-xs text-on-surface-variant dark:text-slate-400 leading-relaxed">
                  Enables risk engineers to dynamically adjust the classification threshold (τ ∈ [0.50, 0.85]) to balance false-positive friction against strict loss prevention.
                </p>
              </MagicBentoCard>
            </MagicBentoGrid>
          </section>
        </FadeContent>

        {/* Engineering Architecture & Framework Section */}
        <FadeContent index={4} total={5} className="w-full max-w-5xl my-8">
          <section id="architecture" className="w-full pt-8 border-t border-slate-200/80 dark:border-white/10">
            <div className="text-center mb-6">
              <h2 className="font-headline-md text-xl font-bold text-primary dark:text-white">
                System Engineering Architecture
              </h2>
              <p className="text-xs text-on-surface-variant dark:text-slate-400 mt-1">
                FraudShield AI Multi-Layer Cyber Defense Infrastructure
              </p>
            </div>

            <MagicBentoGrid className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              <MagicBentoCard className="p-5 text-center" enableTilt>
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#ff5a1f] to-amber-500 text-white font-bold flex items-center justify-center mx-auto mb-3 text-sm shadow-lg">
                  ML
                </div>
                <h4 className="text-sm font-bold text-primary dark:text-white">Machine Learning Core</h4>
                <p className="text-[11px] text-[#ff5a1f] font-semibold mt-0.5">Random Forest &amp; Ensemble</p>
                <p className="text-[10px] text-on-surface-variant dark:text-slate-400 mt-1">Architecture &amp; Inference</p>
              </MagicBentoCard>

              <MagicBentoCard className="p-5 text-center" enableTilt>
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#0055c7] to-sky-500 text-white font-bold flex items-center justify-center mx-auto mb-3 text-sm shadow-lg">
                  BE
                </div>
                <h4 className="text-sm font-bold text-primary dark:text-white">Backend Gateway</h4>
                <p className="text-[11px] text-secondary dark:text-sky-400 font-semibold mt-0.5">Flask REST Microservice</p>
                <p className="text-[10px] text-on-surface-variant dark:text-slate-400 mt-1">API &amp; Protection Engine</p>
              </MagicBentoCard>

              <MagicBentoCard className="p-5 text-center" enableTilt>
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-600 to-teal-500 text-white font-bold flex items-center justify-center mx-auto mb-3 text-sm shadow-lg">
                  DB
                </div>
                <h4 className="text-sm font-bold text-primary dark:text-white">Database &amp; Ledger</h4>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">Supabase / PostgreSQL</p>
                <p className="text-[10px] text-on-surface-variant dark:text-slate-400 mt-1">Audit Ledger &amp; Telemetry</p>
              </MagicBentoCard>

              <MagicBentoCard className="p-5 text-center" enableTilt>
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-600 to-indigo-500 text-white font-bold flex items-center justify-center mx-auto mb-3 text-sm shadow-lg">
                  FE
                </div>
                <h4 className="text-sm font-bold text-primary dark:text-white">SOC Analyst Console</h4>
                <p className="text-[11px] text-violet-500 dark:text-violet-400 font-semibold mt-0.5">React &amp; React Bits UI</p>
                <p className="text-[10px] text-on-surface-variant dark:text-slate-400 mt-1">Glassy Cyber Threat Deck</p>
              </MagicBentoCard>
            </MagicBentoGrid>
          </section>
        </FadeContent>

        {/* Footer */}
        <footer className="w-full max-w-5xl py-8 mt-10 border-t border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-on-surface-variant dark:text-slate-400 gap-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ff5a1f] text-base">shield</span>
            <span>FraudShield AI &bull; Smart Financial Scam &amp; Transaction Detection System</span>
          </div>
          <div className="flex gap-4 font-semibold">
            <button onClick={() => setCurrentPage('login')} className="hover:text-[#ff5a1f] transition-colors">
              Login
            </button>
            <button onClick={() => setCurrentPage('register')} className="hover:text-[#ff5a1f] transition-colors">
              Register
            </button>
            <button onClick={() => setCurrentPage('settings-about')} className="hover:text-[#ff5a1f] transition-colors">
              About
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
