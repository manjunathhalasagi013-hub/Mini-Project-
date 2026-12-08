import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';

// Components
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import MobileBottomNav from './components/MobileBottomNav';
import GlobalBackground from './components/reactbits/GlobalBackground';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import EmailVerifyPage from './pages/auth/EmailVerifyPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// Console & Operational Pages
import LandingPage from './pages/LandingPage';
import MainDashboard from './pages/MainDashboard';
import TransactionAnalysis from './pages/TransactionAnalysis';
import FraudDetectionResult from './pages/FraudDetectionResult';
import BatchScanner from './pages/BatchScanner';
import TransactionHistory from './pages/TransactionHistory';
import ModelPerformance from './pages/ModelPerformance';
import PrecisionSystem from './pages/PrecisionSystem';
import SettingsAbout from './pages/SettingsAbout';

// Canonical list of internal SecOps console routes requiring cryptographic authentication
const PROTECTED_PAGES = [
  'dashboard',
  'transaction-analysis',
  'batch-scanner',
  'fraud-result',
  'transaction-history',
  'model-performance',
  'precision-system',
  'settings-about',
];

/**
 * Route protection wrapper to ensure unauthenticated users cannot access console resources.
 * Records the requested target route so LoginPage can redirect cleanly after authentication.
 */
function ProtectedRoute({ isAuthenticated, targetPage, setIntendedPage, setCurrentPage, children }) {
  useEffect(() => {
    if (!isAuthenticated) {
      if (setIntendedPage && targetPage) {
        setIntendedPage(targetPage);
      }
      setCurrentPage('login');
    }
  }, [isAuthenticated, targetPage, setIntendedPage, setCurrentPage]);

  if (!isAuthenticated) {
    return null;
  }

  return children;
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  const [currentPage, setCurrentPage] = useState(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash || '';
      if (hash.includes('reset-password') || hash.includes('type=recovery')) {
        return 'reset-password';
      }
    }
    return 'landing';
  });
  const [intendedPage, setIntendedPage] = useState('dashboard');
  const [currentPrediction, setCurrentPrediction] = useState(null);
  const [currentTransactionData, setCurrentTransactionData] = useState(null);
  const [selectedHistoryTx, setSelectedHistoryTx] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Listen to URL hash changes (e.g., Supabase password recovery redirect)
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash || '';
      if (hash.includes('reset-password') || hash.includes('type=recovery')) {
        setCurrentPage('reset-password');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handlePredictionComplete = (result, formData) => {
    setCurrentPrediction(result);
    setCurrentTransactionData(formData);
  };

  const navigateTo = (page) => {
    if (PROTECTED_PAGES.includes(page) && !isAuthenticated) {
      setIntendedPage(page);
      setCurrentPage('login');
      return;
    }
    setCurrentPage(page);
  };

  // 1. Initial Session Verification Screen (Prevents unauthorized flashing)
  if (isLoading) {
    return (
      <div className="relative min-h-screen text-on-surface dark:text-slate-200 flex flex-col items-center justify-center p-6 transition-colors">
        <GlobalBackground />
        <div className="relative z-10 flex flex-col items-center gap-4 text-center backdrop-blur-2xl bg-white/85 dark:bg-slate-900/75 px-8 py-8 rounded-[31px] border border-slate-200/90 dark:border-white/10 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-primary dark:bg-[#ff5a1f] flex items-center justify-center shadow-xl text-white">
            <span className="material-symbols-outlined text-[30px] animate-pulse">shield</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-headline-sm text-xl font-bold text-primary dark:text-white tracking-tight">
              FraudShield AI
            </span>
            <span className="font-label-sm text-[11px] text-on-surface-variant dark:text-slate-400 uppercase tracking-widest mt-0.5">
              Enterprise Defense Gateway
            </span>
            <div className="mt-4 flex items-center gap-2 bg-surface-container/80 dark:bg-dark-surface-elevated/80 px-4 py-1.5 rounded-full border border-surface-container-high dark:border-dark-border">
              <span className="inline-block w-3.5 h-3.5 border-2 border-[#ff5a1f] border-t-transparent rounded-full animate-spin"></span>
              <span className="text-xs font-mono text-on-surface-variant dark:text-slate-300">
                Verifying Zero-Trust Session...
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Helper to wrap public/auth views with the global React Bits Dual-Mode Background
  const renderWithGlobalBackdrop = (keyName, node) => (
    <div key={keyName} className="relative min-h-screen text-on-surface dark:text-slate-100">
      <GlobalBackground />
      <div className="relative z-10 page-enter-animate min-h-screen">{node}</div>
    </div>
  );

  // 2. Full-Screen Public Marketing & Landing View
  if (currentPage === 'landing') {
    return renderWithGlobalBackdrop(
      'landing',
      <LandingPage setCurrentPage={navigateTo} setSelectedTransaction={setSelectedHistoryTx} />
    );
  }

  // 3. Full-Screen Public Authentication Views (Always accessible without authentication)
  if (currentPage === 'login') {
    return renderWithGlobalBackdrop(
      'login',
      <LoginPage setCurrentPage={navigateTo} nextPage={intendedPage || 'dashboard'} />
    );
  }
  if (currentPage === 'register') {
    return renderWithGlobalBackdrop('register', <RegisterPage setCurrentPage={navigateTo} />);
  }
  if (currentPage === 'verify-email') {
    return renderWithGlobalBackdrop('verify-email', <EmailVerifyPage setCurrentPage={navigateTo} />);
  }
  if (currentPage === 'forgot-password') {
    return renderWithGlobalBackdrop('forgot-password', <ForgotPasswordPage setCurrentPage={navigateTo} />);
  }
  if (currentPage === 'reset-password') {
    return renderWithGlobalBackdrop('reset-password', <ResetPasswordPage setCurrentPage={navigateTo} />);
  }

  // 4. Sentry Vanguard Console Shell (Strictly protected by authentication guard)
  const isProtected = PROTECTED_PAGES.includes(currentPage);

  if (isProtected) {
    return (
      <ProtectedRoute
        isAuthenticated={isAuthenticated}
        targetPage={currentPage}
        setIntendedPage={setIntendedPage}
        setCurrentPage={setCurrentPage}
      >
        <div className="relative min-h-screen text-on-surface dark:text-slate-200 antialiased selection:bg-[#ff5a1f] selection:text-white transition-colors">
          <GlobalBackground />

          {/* Collapsible Sentry Vanguard Sidebar */}
          <Sidebar
            currentPage={currentPage}
            setCurrentPage={navigateTo}
            isOpen={mobileMenuOpen}
            onClose={() => setMobileMenuOpen(false)}
          />

          {/* Main Container: adjusts width smoothly when sidebar opens or closes */}
          <div
            className={`relative z-10 pl-0 ${
              mobileMenuOpen ? 'md:pl-64' : 'md:pl-0'
            } flex-1 w-full min-h-screen flex flex-col transition-all duration-300 ease-in-out`}
          >
            {/* Sticky Header with Hamburger Toggle & Dock */}
            <Header
              currentPage={currentPage}
              setCurrentPage={navigateTo}
              sidebarOpen={mobileMenuOpen}
              onToggleSidebar={() => setMobileMenuOpen((prev) => !prev)}
            />

            {/* View Surface */}
            <main className="w-full pt-20 pb-20 md:pb-8 bg-transparent px-3 sm:px-margin transition-colors flex-1">
              <div key={currentPage} className="page-enter-animate w-full max-w-full overflow-x-clip">
                {currentPage === 'dashboard' && (
                  <MainDashboard
                    setCurrentPage={navigateTo}
                    setSelectedTransaction={setSelectedHistoryTx}
                  />
                )}

                {currentPage === 'transaction-analysis' && (
                  <TransactionAnalysis
                    setCurrentPage={navigateTo}
                    onPredictionComplete={handlePredictionComplete}
                    selectedTransaction={selectedHistoryTx}
                    clearSelectedTransaction={() => setSelectedHistoryTx(null)}
                  />
                )}

                {currentPage === 'batch-scanner' && (
                  <BatchScanner setCurrentPage={navigateTo} />
                )}

                {currentPage === 'fraud-result' && (
                  <FraudDetectionResult
                    setCurrentPage={navigateTo}
                    predictionResult={currentPrediction}
                    transactionData={currentTransactionData}
                  />
                )}

                {currentPage === 'transaction-history' && (
                  <TransactionHistory
                    setCurrentPage={navigateTo}
                    selectedTransaction={selectedHistoryTx}
                  />
                )}

                {currentPage === 'model-performance' && (
                  <ModelPerformance setCurrentPage={navigateTo} />
                )}

                {currentPage === 'precision-system' && (
                  <PrecisionSystem setCurrentPage={navigateTo} />
                )}

                {currentPage === 'settings-about' && (
                  <SettingsAbout setCurrentPage={navigateTo} />
                )}
              </div>
            </main>

            {/* Native Mobile Bottom Navigation Bar */}
            <MobileBottomNav
              currentPage={currentPage}
              setCurrentPage={navigateTo}
              onOpenMenu={() => setMobileMenuOpen(true)}
            />
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  // Fallback default: Return to landing page
  return renderWithGlobalBackdrop(
    'landing-fallback',
    <LandingPage setCurrentPage={navigateTo} setSelectedTransaction={setSelectedHistoryTx} />
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <LanguageProvider>
          <AppContent />
        </LanguageProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
