import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage, SUPPORTED_LANGUAGES } from '../context/LanguageContext';
import voiceAlertService from '../services/voiceAlertService';
import Dock from './reactbits/Dock';

export default function Header({ currentPage, setCurrentPage, sidebarOpen, onToggleSidebar }) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { language, setLanguage, detectedRegion, t } = useLanguage();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(() => voiceAlertService.getVoiceState());

  const regionalCode = detectedRegion?.code || 'kn';
  const regionalLabel = detectedRegion?.label || 'ಕನ್ನಡ';
  const regionalState = detectedRegion?.state || 'Karnataka';

  const currentLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  const dockItems = [
    {
      id: 'voice',
      label: voiceEnabled ? 'Voice Alerts: ON' : 'Voice Alerts: MUTED',
      active: voiceEnabled,
      icon: (
        <span className="material-symbols-outlined text-[18px]">
          {voiceEnabled ? 'volume_up' : 'volume_off'}
        </span>
      ),
      onClick: () => {
        const newState = voiceAlertService.toggleVoice();
        setVoiceEnabled(newState);
        if (newState) voiceAlertService.speakAlert(language, false);
      },
    },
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
      id: 'alerts',
      label: t('security_alerts') || 'Security Alerts',
      badge: 1,
      active: showNotifications,
      icon: <span className="material-symbols-outlined text-[18px]">notifications</span>,
      onClick: () => {
        setShowNotifications((v) => !v);
        setShowLangMenu(false);
        setShowUserMenu(false);
      },
    },
    {
      id: 'portal',
      label: 'Public Landing Portal',
      icon: <span className="material-symbols-outlined text-[18px]">public</span>,
      onClick: () => setCurrentPage('landing'),
    },
    {
      id: 'precision',
      label: 'Precision & Calibration',
      active: currentPage === 'precision-system',
      icon: <span className="material-symbols-outlined text-[18px]">tune</span>,
      onClick: () => setCurrentPage('precision-system'),
    },
  ];

  return (
    <header
      className={`fixed top-0 left-0 ${
        sidebarOpen ? 'md:left-64' : 'md:left-0'
      } right-0 h-[68px] bg-white/75 dark:bg-[#0d1526]/75 backdrop-blur-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] dark:border-b dark:border-white/10 border-b border-slate-200/70 z-40 flex items-center justify-between px-3 md:px-margin transition-all duration-300 ease-in-out`}
    >
      {/* Top Patriotic Tricolor + Ember Accent Line */}
      <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[#FF5A1F] via-[#FFFFFF] to-[#046A38] dark:from-[#FF5A1F] dark:via-[#38BDF8] dark:to-[#046A38]" />

      {/* Left: Hamburger Menu + Live Engine Pill */}
      <div className="flex items-center gap-2 md:gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-expanded={Boolean(sidebarOpen)}
          className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface dark:text-slate-200 hover:bg-surface-container dark:hover:bg-slate-800 transition-colors shrink-0"
          aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          <span className="material-symbols-outlined text-[22px]">
            {sidebarOpen ? 'menu_open' : 'menu'}
          </span>
        </button>

        {/* Live Status Pill */}
        <div className="relative group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/80 dark:bg-slate-900/75 border border-slate-200/80 dark:border-white/10 cursor-pointer shrink-0 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#ff5a1f] animate-pulse shrink-0" />
          <span className="font-tabular-metric-md text-[11px] text-primary dark:text-sky-300 font-semibold flex items-center gap-1">
            <span>🇮🇳</span>
            <span className="hidden 2xl:inline">{t('ml_engine_active')}</span>
            <span className="2xl:hidden font-mono">ACTIVE</span>
          </span>
          <div className="hidden group-hover:block absolute top-full mt-2 left-0 bg-primary dark:bg-slate-900 text-on-primary font-label-sm text-[11px] px-3 py-1.5 rounded-xl shadow-xl z-50 whitespace-nowrap border border-white/10">
            Backend API: http://127.0.0.1:5000 • RBI &amp; NPCI Cybersecurity Framework
          </div>
        </div>
      </div>

      {/* Right Controls: Language Selector + Top Bouncy Dock + User Profile */}
      <div className="flex items-center gap-2 md:gap-3 shrink-0">
        {/* Regional Language Selector */}
        <div className="relative">
          <div className="flex items-center gap-1 bg-white/80 dark:bg-slate-900/75 p-1 rounded-full border border-slate-200/80 dark:border-white/10 text-xs shadow-sm backdrop-blur-xl">
            <div
              className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-full bg-slate-100/90 dark:bg-slate-800/80 text-on-surface dark:text-slate-200"
              title={`Detected Location: ${regionalState} (India) • Auto-linked to ${regionalLabel}`}
            >
              <span className="text-[11px]">📍</span>
              <span className="font-semibold text-primary dark:text-sky-300 text-[10px]">
                {regionalState}
              </span>
            </div>

            <div className="hidden lg:flex items-center bg-slate-100/90 dark:bg-slate-950/60 rounded-full p-0.5">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all ${
                  language === 'en'
                    ? 'bg-primary dark:bg-sky-500 text-white shadow-sm'
                    : 'text-outline dark:text-slate-400 hover:text-on-surface dark:hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage(language !== 'en' ? language : regionalCode)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all ${
                  language !== 'en'
                    ? 'bg-gradient-to-r from-[#ff5a1f] to-[#ff7e47] text-white shadow-sm'
                    : 'text-outline dark:text-slate-400 hover:text-on-surface dark:hover:text-white'
                }`}
              >
                {language !== 'en' ? currentLangObj.native : regionalLabel}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowLangMenu((v) => !v);
                setShowNotifications(false);
                setShowUserMenu(false);
              }}
              title="Select from all 13 official Indian languages"
              className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold text-primary dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <span>{currentLangObj.flag}</span>
              <span className="hidden md:inline font-mono text-[10px] uppercase">{currentLangObj.code}</span>
              <span className="material-symbols-outlined text-[15px]">
                {showLangMenu ? 'expand_less' : 'expand_more'}
              </span>
            </button>
          </div>

          {showLangMenu && (
            <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl p-2 shadow-2xl border border-slate-200 dark:border-white/10 z-50 animate-fadeIn max-h-96 overflow-y-auto">
              <div className="px-3 py-1.5 text-[10px] font-mono text-outline dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-white/10 mb-1 flex items-center justify-between">
                <span>Select Language (13 Indian Dialects)</span>
                <span>🇮🇳</span>
              </div>
              <div className="flex flex-col gap-0.5">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const isSelected = language === lang.code;
                  const isDetected = detectedRegion?.code === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setLanguage(lang.code);
                        setShowLangMenu(false);
                      }}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all ${
                        isSelected
                          ? 'bg-[#ff5a1f]/15 text-[#ff5a1f] font-bold'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-on-surface dark:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-base">{lang.flag}</span>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold leading-tight">{lang.native}</span>
                          <span className="text-[10px] text-slate-400 leading-tight">
                            {lang.label} ({lang.code.toUpperCase()})
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {isDetected && (
                          <span className="px-1.5 py-0.2 rounded bg-[#FF671F]/15 text-[#D84E07] dark:text-[#FF9457] text-[9px] font-bold">
                            📍 REGIONAL
                          </span>
                        )}
                        {isSelected && (
                          <span className="material-symbols-outlined text-[16px] text-[#ff5a1f]">check</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Combined Top Bouncy Dock */}
        <div className="relative flex items-center">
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

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2.5 w-72 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl p-3 z-50">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
                <span className="font-label-md text-label-md text-primary dark:text-white font-semibold">
                  {t('security_alerts')}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#ee2e22] text-white font-mono font-bold">
                  {t('high_alert')}
                </span>
              </div>
              <div className="py-2 space-y-2">
                <div className="p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 text-left">
                  <div className="text-xs font-semibold text-[#ee2e22] flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">warning</span>
                    {t('flagged_tx')}
                  </div>
                  <div className="text-[11px] text-on-surface-variant dark:text-slate-400 mt-0.5">
                    {t('flagged_tx_desc')}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => {
              setShowUserMenu((v) => !v);
              setShowNotifications(false);
              setShowLangMenu(false);
            }}
            type="button"
            className="flex items-center gap-2 pl-1 hover:opacity-90 transition-opacity"
          >
            <div className="hidden sm:flex flex-col items-end">
              <span className="font-label-md text-xs text-primary dark:text-white leading-none font-semibold">
                {user?.name || 'Security Analyst'}
              </span>
              <span className="font-label-sm text-[10px] text-outline dark:text-slate-400 mt-0.5">
                {user?.role || 'RBI / Cyber SecOps'}
              </span>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#ff5a1f] to-[#0055c7] flex items-center justify-center text-white font-bold text-xs shadow-md ring-2 ring-white/40 dark:ring-white/15">
              {user?.name ? user.name[0] : 'S'}
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl py-1 z-50">
              <div className="px-3.5 py-2.5 border-b border-slate-200 dark:border-white/10">
                <p className="text-xs font-bold text-primary dark:text-white">{user?.name || 'SOC Analyst'}</p>
                <p className="text-[11px] text-on-surface-variant dark:text-slate-400 truncate">{user?.email}</p>
              </div>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  setCurrentPage('settings-about');
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-on-surface dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">manage_accounts</span>
                {t('nav_settings_about')}
              </button>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  setCurrentPage('landing');
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-on-surface dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">public</span>
                Public Portal
              </button>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  logout();
                  setCurrentPage('login');
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-[#ee2e22] hover:bg-rose-500/10 flex items-center gap-2 border-t border-slate-200 dark:border-white/10 mt-1"
              >
                <span className="material-symbols-outlined text-[16px]">logout</span>
                {t('logout')}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
