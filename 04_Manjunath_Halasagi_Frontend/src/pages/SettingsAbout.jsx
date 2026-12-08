import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import apiService from '../services/api';
import FadeContent from '../components/reactbits/FadeContent';
import { MagicBentoGrid, MagicBentoCard } from '../components/reactbits/MagicBento';

export default function SettingsAbout({ setCurrentPage }) {
  const { theme, setTheme } = useTheme();
  const {
    language,
    setManualLanguage,
    detectedRegion,
    isAutoLocation,
    detectingLocation,
    refreshLocation,
    resetToLocationLanguage,
    SUPPORTED_LANGUAGES,
    t,
  } = useLanguage();
  const [backendHealth, setBackendHealth] = useState({
    status: 'checking...',
    mlLoaded: true,
    latency: '...',
  });

  useEffect(() => {
    const start = performance.now();
    apiService
      .checkHealth()
      .then((res) => {
        const elapsed = (performance.now() - start).toFixed(1);
        setBackendHealth({
          status: res?.status === 'healthy' ? 'Connected' : 'Degraded',
          mlLoaded: res?.ml_service_loaded ?? true,
          latency: `${elapsed}ms`,
        });
      })
      .catch(() => {
        setBackendHealth({
          status: 'Disconnected',
          mlLoaded: false,
          latency: 'Timeout',
        });
      });
  }, []);

  const team = [
    {
      name: 'ML Architecture Core',
      role: 'Machine Learning Subsystem',
      initials: 'ML',
      badge: 'Core Engine',
      description: 'Random Forest champion model, Kaggle holdout verification, PR-AUC tuning, and cross-model consensus.',
    },
    {
      name: 'Backend API Gateway',
      role: 'Microservices & Protection Engine',
      initials: 'BE',
      badge: 'API Gateway',
      description: 'Flask REST API, 120ms latency runtime, input validation schemas, and real-time inference routing.',
    },
    {
      name: 'SecOps & Verification',
      role: 'Quality Assurance & Telemetry',
      initials: 'QA',
      badge: 'SecOps Lead',
      description: 'Comprehensive system integration testing, automated unit suites, and audit ledger persistence.',
    },
    {
      name: 'SOC Analyst Console',
      role: 'Frontend Interface & Visualizations',
      initials: 'UI',
      badge: 'Cyber UI',
      description: 'Sentry Vanguard Glassy Obsidian console, mule account network graph, and live telemetry stream.',
    },
  ];

  const techStack = [
    { name: 'Python 3.12', detail: 'High-performance runtime for ML inference & Flask' },
    { name: 'Flask 3.0', detail: 'RESTful API serving /api/predict and /api/health' },
    { name: 'Scikit-learn 1.4', detail: 'Random Forest, Logistic Regression & Isolation Forest' },
    { name: 'Joblib', detail: 'Pre-trained model serialization and persistence' },
    { name: 'React 18', detail: 'Component-driven client architecture' },
    { name: 'Vite 6', detail: 'Lightning-fast bundler with HMR' },
    { name: 'Tailwind CSS', detail: 'Sentry Vanguard institutional design system' },
    { name: 'Supabase', detail: 'PostgreSQL cloud database for transaction logging' },
  ];

  return (
    <div className="relative flex flex-col w-full pb-16 space-y-6">
      <div className="relative z-10 flex flex-col w-full space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-surface-container dark:bg-dark-surface-elevated text-secondary dark:text-sky-400 font-semibold">
                SYSTEM INFORMATION
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
              <span className="text-[10px] font-mono text-outline dark:text-slate-400">PRODUCTION v4.18</span>
            </div>
            <h1 className="font-headline-lg text-2xl font-bold text-primary dark:text-white tracking-tight">
              Settings &amp; System Information
            </h1>
            <p className="font-body-md text-xs text-on-surface-variant dark:text-slate-400 max-w-2xl mt-0.5">
              Project overview, live endpoint telemetry, technology stack, and engineering team credits.
            </p>
          </div>
        </div>

        {/* Section 1: System Status & Connection */}
        <FadeContent index={0} total={4} className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ff5a1f] text-[20px]">sensors</span>
            <h2 className="text-sm font-bold text-primary dark:text-white">Live System Connections</h2>
          </div>
          <MagicBentoGrid className="grid-cols-1 md:grid-cols-3">
            <MagicBentoCard className="p-5 flex items-center justify-between" enableTilt>
              <div className="space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-outline dark:text-slate-400">
                  Backend Flask API
                </div>
                <div className="text-lg font-bold text-primary dark:text-white">{backendHealth.status}</div>
                <div className="font-mono text-xs text-secondary dark:text-sky-400 font-medium">
                  http://127.0.0.1:5000 ({backendHealth.latency})
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-surface-container-low dark:bg-dark-surface-elevated flex items-center justify-center text-secondary dark:text-sky-400">
                <span className="material-symbols-outlined text-[24px]">api</span>
              </div>
            </MagicBentoCard>

            <MagicBentoCard className="p-5 flex items-center justify-between" enableTilt>
              <div className="space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-outline dark:text-slate-400">
                  ML Inference Service
                </div>
                <div className="text-lg font-bold text-primary dark:text-white">
                  {backendHealth.mlLoaded ? 'Active Singleton' : 'Offline'}
                </div>
                <div className="font-mono text-xs text-secondary dark:text-sky-400 font-medium">
                  Random Forest Champion (100 Trees)
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-surface-container-low dark:bg-dark-surface-elevated flex items-center justify-center text-secondary dark:text-sky-400">
                <span className="material-symbols-outlined text-[24px]">psychology</span>
              </div>
            </MagicBentoCard>

            <MagicBentoCard className="p-5 flex items-center justify-between" enableTilt>
              <div className="space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-outline dark:text-slate-400">
                  Data &amp; Ledger Pipeline
                </div>
                <div className="text-lg font-bold text-primary dark:text-white">Synced</div>
                <div className="font-mono text-xs text-secondary dark:text-sky-400 font-medium">
                  56,962 Holdout Batch Ledger
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-surface-container-low dark:bg-dark-surface-elevated flex items-center justify-center text-secondary dark:text-sky-400">
                <span className="material-symbols-outlined text-[24px]">sync_alt</span>
              </div>
            </MagicBentoCard>
          </MagicBentoGrid>
        </FadeContent>

        {/* Section 2: Appearance & Theme Preferences */}
        <FadeContent index={1} total={4} className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ff5a1f] text-[20px]">palette</span>
            <h2 className="text-sm font-bold text-primary dark:text-white">Appearance &amp; Theme Mode</h2>
          </div>
          <MagicBentoCard className="p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-primary dark:text-white">Interface Color Palette</p>
              <p className="text-[11px] text-on-surface-variant dark:text-slate-400">
                Sentry Vanguard institutional design supports both Dark SOC operations and Crisp Light analytical views.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 transition-all ${theme === 'light'
                  ? 'bg-[#ff5a1f] text-white shadow-md'
                  : 'bg-surface-container dark:bg-dark-surface-elevated text-on-surface dark:text-slate-300'
                  }`}
              >
                <span className="material-symbols-outlined text-[16px]">light_mode</span>
                <span>Day Mode</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 transition-all ${theme === 'dark'
                  ? 'bg-[#ff5a1f] text-white shadow-md'
                  : 'bg-surface-container dark:bg-dark-surface-elevated text-on-surface dark:text-slate-300'
                  }`}
              >
                <span className="material-symbols-outlined text-[16px]">dark_mode</span>
                <span>Night Mode</span>
              </button>
            </div>
          </MagicBentoCard>
        </FadeContent>

        {/* Section 3: Geolocation & Regional Language Architecture */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#FF671F] text-[22px]">public</span>
              <div>
                <h2 className="text-sm font-bold text-primary dark:text-white">
                  Geolocation &amp; Indian Language Architecture
                </h2>
                <p className="text-[11px] text-on-surface-variant dark:text-slate-400">
                  The main console automatically adapts to your geographic location in India. You can also manually switch to any of India's official languages below.
                </p>
              </div>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FF671F]/10 text-[#FF671F] font-bold">
              13 LANGUAGES SUPPORTED
            </span>
          </div>

          {/* Geolocation Detection Banner */}
          <div className="bg-gradient-to-r from-orange-500/10 via-white/5 to-emerald-500/10 border border-[#FF671F]/30 dark:border-white/10 rounded-2xl p-5 backdrop-blur-md shadow-sm space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF671F] to-[#046A38] p-[1.5px] shrink-0">
                  <div className="w-full h-full bg-surface-container-lowest dark:bg-dark-surface rounded-[10px] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px] text-[#FF671F]">my_location</span>
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-primary dark:text-white">
                      Current Location: {detectedRegion?.state || 'Karnataka'}, India
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${isAutoLocation
                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                      : 'bg-amber-500/20 text-amber-700 dark:text-amber-400'
                      }`}>
                      {isAutoLocation ? '● GPS Auto-Assigned' : '● Manual Override Active'}
                    </span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant dark:text-slate-400 mt-0.5">
                    Assigned Regional Language: <strong className="text-primary dark:text-sky-300">{detectedRegion?.label} ({detectedRegion?.english})</strong> ({detectedRegion?.zone})
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => refreshLocation(true)}
                  disabled={detectingLocation}
                  className="px-3 py-1.5 rounded-xl border border-surface-container-high dark:border-dark-border bg-surface-container-low dark:bg-dark-surface text-xs font-semibold text-primary dark:text-white hover:border-secondary dark:hover:border-sky-400 flex items-center gap-1.5 transition-all shadow-sm"
                >
                  <span className={`material-symbols-outlined text-[16px] ${detectingLocation ? 'animate-spin' : ''}`}>
                    refresh
                  </span>
                  <span>{detectingLocation ? 'Detecting Location...' : 'Re-detect Location'}</span>
                </button>

                {!isAutoLocation && (
                  <button
                    type="button"
                    onClick={resetToLocationLanguage}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FF671F] to-[#E05A17] text-white text-xs font-bold hover:opacity-90 flex items-center gap-1.5 transition-all shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[16px]">restart_alt</span>
                    <span>Reset to Regional ({detectedRegion?.label})</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 13 Supported Indian Languages Grid */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold text-outline dark:text-slate-400 uppercase tracking-wider">
              Choose Language for FraudShield AI Console
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const isActive = language === lang.code;
                const isRegional = detectedRegion?.code === lang.code;

                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setManualLanguage(lang.code)}
                    className={`p-3.5 rounded-xl text-left border transition-all flex flex-col justify-between relative overflow-hidden group ${isActive
                      ? 'bg-secondary/10 dark:bg-sky-500/15 border-secondary dark:border-sky-400 shadow-md ring-1 ring-secondary/20'
                      : 'bg-surface-container-lowest dark:bg-dark-surface border-surface-container-high dark:border-dark-border hover:border-secondary/50 dark:hover:border-slate-500'
                      }`}
                  >
                    {isRegional && (
                      <div className="absolute top-0 right-0 bg-[#FF671F] text-white text-[9px] font-bold px-2 py-0.5 rounded-bl-lg">
                        📍 REGIONAL
                      </div>
                    )}

                    <div className="flex items-center justify-between w-full">
                      <span className="text-xl">{lang.flag}</span>
                      {isActive && (
                        <span className="material-symbols-outlined text-secondary dark:text-sky-400 text-[18px]">
                          check_circle
                        </span>
                      )}
                    </div>

                    <div className="mt-2">
                      <div className="text-base font-bold text-primary dark:text-white leading-tight">
                        {lang.native}
                      </div>
                      <div className="text-xs text-on-surface-variant dark:text-slate-400 font-medium">
                        {lang.label} ({lang.code.toUpperCase()})
                      </div>
                      <div className="text-[10px] text-outline dark:text-slate-500 mt-1 line-clamp-1">
                        {lang.region}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 4: Project Overview */}
        <FadeContent index={2} total={4} className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ff5a1f] text-[20px]">info</span>
            <h2 className="text-sm font-bold text-primary dark:text-white">Project Overview</h2>
          </div>
          <MagicBentoCard className="p-6 space-y-4">
            <p className="text-xs text-on-surface dark:text-slate-200 leading-relaxed">
              FraudShield AI is an intelligent financial scam &amp; transaction detection system that solves the severe class-imbalance challenge (0.17% fraud rate) using high-precision machine learning inference with holdout Kaggle verification.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-surface-container-high/40 dark:border-dark-border">
              <div className="p-3 rounded-lg bg-surface-container-low dark:bg-dark-surface-elevated">
                <div className="text-[10px] font-mono uppercase text-outline dark:text-slate-400">Target Domain</div>
                <div className="text-xs font-bold text-primary dark:text-white mt-1">
                  Credit Card Transactions
                </div>
                <p className="text-[11px] text-on-surface-variant dark:text-slate-400 mt-1">
                  28 PCA anonymized vectors (V1–V28) + Time + Amount protecting cardholder PII.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-surface-container-low dark:bg-dark-surface-elevated">
                <div className="text-[10px] font-mono uppercase text-outline dark:text-slate-400">Class Imbalance</div>
                <div className="text-xs font-bold text-secondary dark:text-sky-400 mt-1">
                  0.17% Rare Fraud Rate
                </div>
                <p className="text-[11px] text-on-surface-variant dark:text-slate-400 mt-1">
                  492 fraudulent transactions out of 284,807 total. Calibrated using PR-AUC optimization.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-surface-container-low dark:bg-dark-surface-elevated">
                <div className="text-[10px] font-mono uppercase text-outline dark:text-slate-400">Inference Core</div>
                <div className="text-xs font-bold text-primary dark:text-white mt-1">
                  Tri-Ensemble Architecture
                </div>
                <p className="text-[11px] text-on-surface-variant dark:text-slate-400 mt-1">
                  Random Forest Champion (AUC 0.963) paired with Logistic Regression and Isolation Forest.
                </p>
              </div>
            </div>
          </MagicBentoCard>
        </FadeContent>

        {/* Section 4: Technology Stack */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ff5a1f] text-[20px]">stacks</span>
            <h2 className="text-sm font-bold text-primary dark:text-white">Technology Stack</h2>
          </div>
          <MagicBentoCard className="p-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {techStack.map((tech) => (
                <div
                  key={tech.name}
                  className="p-3 rounded-2xl bg-slate-100/75 dark:bg-slate-800/65 border border-slate-200/80 dark:border-white/10"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#ff5a1f]"></span>
                    <span className="font-bold text-xs text-primary dark:text-white">{tech.name}</span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant dark:text-slate-400 mt-1">{tech.detail}</p>
                </div>
              ))}
            </div>
          </MagicBentoCard>
        </section>

        {/* Section 5: Engineering Subsystems */}
        <FadeContent index={3} total={4} className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ff5a1f] text-[20px]">hub</span>
            <h2 className="text-sm font-bold text-primary dark:text-white">Core Engineering Subsystems</h2>
          </div>
          <MagicBentoGrid className="grid-cols-1 md:grid-cols-2">
            {team.map((member) => (
              <MagicBentoCard
                key={member.name}
                className="p-5 flex items-start gap-4"
                enableTilt
              >
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#ff5a1f] to-[#0055c7] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                  {member.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-xs text-primary dark:text-white">{member.name}</div>
                    <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#ff5a1f]/15 text-[#ff5a1f] font-semibold">
                      {member.badge}
                    </span>
                  </div>
                  <div className="text-[11px] text-secondary dark:text-sky-400 font-medium">{member.role}</div>
                  <p className="text-[11px] text-on-surface-variant dark:text-slate-400 mt-1 leading-relaxed">
                    {member.description}
                  </p>
                </div>
              </MagicBentoCard>
            ))}
          </MagicBentoGrid>
        </FadeContent>
      </div>
    </div>
  );
}
