import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function MobileBottomNav({ currentPage, setCurrentPage, onOpenMenu }) {
  const { t } = useLanguage();

  const mainTabs = [
    {
      id: 'dashboard',
      label: t('nav_dashboard'),
      icon: 'space_dashboard',
    },
    {
      id: 'transaction-analysis',
      label: t('nav_transaction_analysis'),
      icon: 'radar',
    },
    {
      id: 'batch-scanner',
      label: t('nav_batch_scanner'),
      icon: 'upload_file',
    },
    {
      id: 'transaction-history',
      label: t('nav_transaction_history'),
      icon: 'history',
    },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/85 dark:bg-[#0d1526]/85 backdrop-blur-2xl border-t border-slate-200/80 dark:border-white/10 z-40 flex items-center justify-around px-2 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]"
    >
      {mainTabs.map((tab) => {
        const isActive =
          currentPage === tab.id ||
          (tab.id === 'transaction-analysis' && currentPage === 'fraud-result');

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCurrentPage(tab.id)}
            className={`flex flex-col items-center justify-center flex-1 py-1 px-1 transition-all rounded-xl ${
              isActive
                ? 'text-secondary dark:text-sky-400 font-bold'
                : 'text-outline dark:text-slate-400 hover:text-on-surface dark:hover:text-slate-200'
            }`}
          >
            <div className="relative">
              <span
                className={`material-symbols-outlined text-[22px] transition-transform ${
                  isActive ? 'scale-110' : ''
                }`}
              >
                {tab.icon}
              </span>
              {isActive && (
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-secondary dark:bg-sky-400"></span>
              )}
            </div>
            <span className="text-[10px] tracking-tight mt-0.5 max-w-[64px] truncate leading-tight">
              {tab.label}
            </span>
          </button>
        );
      })}

      {/* More / Menu Drawer Toggle */}
      <button
        type="button"
        onClick={onOpenMenu}
        className="flex flex-col items-center justify-center flex-1 py-1 px-1 transition-all rounded-xl text-outline dark:text-slate-400 hover:text-on-surface dark:hover:text-slate-200"
      >
        <span className="material-symbols-outlined text-[22px]">menu</span>
        <span className="text-[10px] tracking-tight mt-0.5 leading-tight">More</span>
      </button>
    </nav>
  );
}
