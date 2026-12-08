import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import GooeyNav from '../reactbits/GooeyNav';
import Dock from '../reactbits/Dock';

export default function AuthHeader({ currentAuthPage, setCurrentPage, subtitle = 'National Cyber Command' }) {
  const { theme, toggleTheme } = useTheme();

  const navItems = [
    { id: 'landing', label: 'Home', icon: 'home' },
    { id: 'login', label: 'Sign In', icon: 'login' },
    { id: 'register', label: 'Register', icon: 'how_to_reg' },
    { id: 'verify-email', label: 'Verify', icon: 'mark_email_read' },
    { id: 'forgot-password', label: 'Recover', icon: 'lock_reset' },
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
      id: 'tls',
      label: 'RBI & CERT-In TLS 1.3 Active',
      badge: 'SSL',
      icon: <span className="material-symbols-outlined text-[18px]">verified_user</span>,
      onClick: () => setCurrentPage('landing'),
    },
    {
      id: 'portal',
      label: 'Back to Landing Portal',
      icon: <span className="material-symbols-outlined text-[18px]">public</span>,
      onClick: () => setCurrentPage('landing'),
    },
  ];

  return (
    <header className="relative z-20 w-full bg-white/75 dark:bg-[#0d1526]/75 backdrop-blur-2xl border-b border-slate-200/80 dark:border-white/10">
      <div className="h-[2.5px] bg-gradient-to-r from-[#FF5A1F] via-[#FFFFFF] to-[#046A38]" />
      <div className="h-16 w-full max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-space-sm cursor-pointer" onClick={() => setCurrentPage('landing')}>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#ff5a1f] to-[#046A38] p-[1.5px] shadow-md">
            <div className="w-full h-full bg-[#001637] dark:bg-[#101827] rounded-full flex items-center justify-center">
              <span className="material-symbols-outlined text-[#FF9457] text-[18px]">shield</span>
            </div>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-headline-sm text-headline-sm text-primary dark:text-white leading-tight tracking-tight font-bold">
                FraudShield AI
              </span>
              <span className="text-[10px] px-1.5 rounded bg-[#FFF0E8] dark:bg-[#FF671F]/20 text-[#D84E07] dark:text-[#FF9457] font-bold">
                भारत
              </span>
            </div>
            <span className="font-label-sm text-[10px] text-on-surface-variant dark:text-slate-400 uppercase tracking-wider font-medium">
              {subtitle}
            </span>
          </div>
        </div>

        <div className="hidden lg:flex items-center">
          <GooeyNav
            items={navItems}
            activeId={currentAuthPage}
            onSelect={(id) => setCurrentPage(id)}
            accentColor="#ff5a1f"
          />
        </div>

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
  );
}
