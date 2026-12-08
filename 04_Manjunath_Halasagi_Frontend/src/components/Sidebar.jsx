import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function Sidebar({ currentPage, setCurrentPage, isOpen, onClose }) {
  const { t } = useLanguage();

  const navItems = [
    {
      id: 'dashboard',
      label: t('nav_dashboard'),
      sublabel: 'Real-Time Ingest & Threat Radar',
      icon: 'space_dashboard',
    },
    {
      id: 'transaction-analysis',
      label: t('nav_transaction_analysis'),
      sublabel: 'Scam Presets, Sliders & XAI',
      icon: 'radar',
    },
    {
      id: 'batch-scanner',
      label: t('nav_batch_scanner'),
      sublabel: 'CSV Ingest, Escrow & 1930 FIR',
      icon: 'upload_file',
    },
    {
      id: 'transaction-history',
      label: t('nav_transaction_history'),
      sublabel: 'Audit Ledger & Holdout Records',
      icon: 'history',
    },
    {
      id: 'model-performance',
      label: t('nav_model_performance'),
      sublabel: 'Tri-Model Comparison & Viva FAQ',
      icon: 'query_stats',
    },
    {
      id: 'precision-system',
      label: t('nav_precision_system'),
      sublabel: 'Sensitivity & Tradeoff Matrix',
      icon: 'tune',
    },
    {
      id: 'settings-about',
      label: t('nav_settings_about'),
      sublabel: '13 Indian Languages & Geolocation',
      icon: 'settings',
    },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          role="presentation"
          onClick={onClose}
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity"
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-white/75 dark:bg-[#0b1324]/80 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.55)] border-r border-slate-200/80 dark:border-white/10 z-50 flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Brand Header with Ashoka Chakra / Indian Security Shield Icon */}
          <div className="h-[68px] px-gutter flex items-center justify-between bg-transparent border-b border-slate-200/70 dark:border-white/10 relative overflow-hidden shrink-0">
            <button
              onClick={() => {
                setCurrentPage('landing');
                if (onClose) onClose();
              }}
              className="flex items-center gap-space-md hover:opacity-90 transition-opacity text-left min-w-0"
            >
              {/* Subtle Tricolor Accent Indicator on active logo */}
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF671F] via-[#FFFFFF] to-[#046A38] p-[1.5px] shadow-sm shrink-0">
                <div className="w-full h-full bg-[#001637] dark:bg-[#101827] rounded-[10px] flex items-center justify-center text-white">
                  <span className="material-symbols-outlined text-[20px] text-[#FF9457]">security</span>
                </div>
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-headline-sm text-headline-sm text-primary dark:text-white tracking-tight font-bold leading-tight">
                    {t('brand')}
                  </span>
                  <span className="text-[10px] px-1 py-0.2 rounded bg-[#FFF0E8] dark:bg-[#FF671F]/20 text-[#D84E07] dark:text-[#FF9457] font-bold">
                    भारत
                  </span>
                </div>
                <span className="font-label-sm text-[10px] text-on-surface-variant dark:text-slate-400 uppercase tracking-wider font-medium truncate">
                  {t('subBrand')}
                </span>
              </div>
            </button>

            {/* Mobile Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="md:hidden p-1.5 rounded-lg text-outline dark:text-slate-400 hover:bg-surface-container-low dark:hover:bg-dark-surface-elevated hover:text-on-surface dark:hover:text-white"
              aria-label="Close sidebar"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

        {/* Section Label */}
        <div className="px-gutter pt-3 pb-2 flex items-center justify-between shrink-0">
          <span className="font-label-sm text-[11px] text-outline dark:text-slate-400 tracking-wider uppercase font-semibold">
            {t('nav_section_label')}
          </span>
          <span className="text-[10px] text-[#046A38] dark:text-[#4ADE80] font-bold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#046A38] dark:bg-[#4ADE80]"></span>
            NPCI 2.0
          </span>
        </div>

        {/* Navigation Items */}
        <nav className="flex flex-col gap-1 px-space-md overflow-y-auto flex-1 py-1">
          {navItems.map((item) => {
            const isActive =
              currentPage === item.id ||
              (item.id === 'transaction-analysis' && currentPage === 'fraud-result');

            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentPage(item.id);
                  if (onClose) onClose();
                }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-200 ease-out text-left w-full active:scale-[0.98] ${
                  isActive
                    ? 'bg-gradient-to-r from-[#ff5a1f] to-[#ff7b3a] text-white font-label-md shadow-[0_8px_20px_rgba(255,90,31,0.3)] translate-x-1'
                    : 'text-on-surface-variant dark:text-slate-300 hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.06] hover:text-on-surface dark:hover:text-white hover:translate-x-1 font-label-md'
                }`}
              >
                <span className={`material-symbols-outlined text-[20px] transition-transform duration-200 shrink-0 ${isActive ? 'scale-110 text-white' : ''}`}>{item.icon}</span>
                <div className="flex flex-col min-w-0">
                  <span className="font-label-md text-xs font-bold leading-tight truncate">{item.label}</span>
                  <span className={`text-[10px] leading-tight truncate mt-0.5 ${isActive ? 'text-white/80' : 'text-outline dark:text-slate-400'}`}>{item.sublabel}</span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer National Trust Badge */}
      <div className="p-3 m-3 bg-surface-container-low dark:bg-slate-900/75 rounded-xl flex items-center justify-between border border-surface-container-high/60 dark:border-white/10 shrink-0">
        <div className="flex flex-col">
          <span className="font-label-sm text-xs text-primary dark:text-white font-medium flex items-center gap-1">
            <span>CERT-In Compliant</span>
          </span>
          <span className="font-tabular-data-sm text-[10px] text-outline dark:text-slate-400">RBI FinTech Guard</span>
        </div>
        <span className="text-[18px]">🛡️</span>
      </div>
    </aside>
    </>
  );
}
