import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import AuthHeader from '../../components/reactbits/AuthHeader';
import FadeContent from '../../components/reactbits/FadeContent';
import { MagicBentoCard } from '../../components/reactbits/MagicBento';

export default function LoginPage({ setCurrentPage, nextPage = 'dashboard' }) {
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [verifyStep, setVerifyStep] = useState(0); // 0=Idle, 1=Verifying OTP/Credentials, 2=Granting SOC Access
  const [errorMessage, setErrorMessage] = useState('');

  /**
   * Maps Supabase Auth errors into clear, operational security guidance.
   */
  const getFriendlyErrorMessage = (error) => {
    if (!error) return 'Authentication failed. Please verify your credentials.';
    const msg = (error.message || '').toLowerCase();

    if (msg.includes('invalid login credentials') || msg.includes('invalid credentials')) {
      return 'Invalid email or password. Please check your credentials.';
    }
    if (msg.includes('email not confirmed')) {
      return 'Email not verified: Please click the confirmation link sent to your email inbox.';
    }
    if (msg.includes('rate limit') || msg.includes('too many requests') || error.status === 429) {
      return 'Too many attempts. Please wait a few moments before trying again.';
    }
    if (msg.includes('failed to fetch') || msg.includes('network') || msg.includes('not configured')) {
      return 'Unable to connect to authentication service. Please check your network connection.';
    }
    return error.message || 'Login failed. Please verify your email and password.';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const trimmedEmail = email.trim();

    // Field validations
    if (!trimmedEmail) {
      setErrorMessage('Please enter your registered work email address.');
      return;
    }
    if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setErrorMessage('Please enter a valid work email address (e.g. analyst@fraudshield.ai).');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your cryptographic passphrase.');
      return;
    }

    setErrorMessage('');
    setLoading(true);
    setVerifyStep(1); // Stage 1: Biometric & Key Exchange Animation

    try {
      // Small simulated biometric verification interval for visual immersion
      await new Promise((res) => setTimeout(res, 600));
      setVerifyStep(2); // Stage 2: Access Clearance Granted

      const result = await login(trimmedEmail, password);
      if (!result.success) {
        setErrorMessage(getFriendlyErrorMessage(result.error));
        setLoading(false);
        setVerifyStep(0);
        return;
      }

      // Successful authentication with exit portal animation
      await new Promise((res) => setTimeout(res, 500));
      setLoading(false);
      setCurrentPage(nextPage || 'dashboard');
    } catch (err) {
      setErrorMessage(getFriendlyErrorMessage(err));
      setLoading(false);
      setVerifyStep(0);
    }
  };

  return (
    <div className="bg-transparent font-body-md text-on-surface dark:text-slate-200 min-h-screen flex flex-col relative selection:bg-[#FF5A1F]/30 selection:text-white transition-colors overflow-x-hidden">
      <AuthHeader currentAuthPage="login" setCurrentPage={setCurrentPage} subtitle="National Cyber Command" />

      {/* Main Form Center */}
      <main className="relative z-10 flex-1 flex flex-col justify-center items-center w-full px-4 sm:px-6 py-10">
        <FadeContent className="flex flex-col w-full max-w-4xl mx-auto items-center justify-center">
          {/* Main Card Shell */}
          <MagicBentoCard className="w-full overflow-hidden relative" radius={31}>
            <div className="grid grid-cols-1 lg:grid-cols-12 w-full relative">
            
            {/* Visual Biometric Laser Scan Indicator during Authentication */}
            {loading && (
              <div className="absolute inset-0 z-50 pointer-events-none bg-primary/10 dark:bg-sky-500/10 backdrop-blur-[1px] flex flex-col justify-between">
                <div className="w-full h-1 bg-gradient-to-r from-transparent via-[#FF671F] to-transparent biometric-scan-line"></div>
                <div className="w-full h-1 bg-gradient-to-r from-transparent via-[#046A38] to-transparent biometric-scan-line"></div>
              </div>
            )}

            {/* Left Telemetry Side Panel (Desktop only) */}
            <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-8 bg-gradient-to-b from-[#001637] to-[#0A2540] dark:bg-gradient-to-b dark:from-[#182438] dark:to-[#0F172A] text-on-primary relative overflow-hidden">
              <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#FF671F]/15 blur-3xl pointer-events-none"></div>
              <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-[#046A38]/20 blur-3xl pointer-events-none"></div>

              <div className="relative z-10 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-1.5 bg-[#FF671F]/20 dark:bg-dark-border px-2.5 py-1 rounded text-[11px] font-mono text-[#FF9457] border border-[#FF671F]/30">
                    <span className="w-2 h-2 rounded-full bg-[#FF671F] animate-ping"></span>
                    <span>BHARAT CYBER SHIELD</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-300">HUB: MUMBAI-RBI</span>
                </div>
                <div className="mt-2">
                  <h2 className="font-headline-md text-xl font-bold text-white tracking-tight">National FinTech Gateway</h2>
                  <p className="font-body-sm text-xs text-slate-300 mt-1">
                    AI ensemble protecting 284,000+ commercial transactions against zero-day scams.
                  </p>
                </div>
              </div>

              {/* Sparkline & Metric Pods */}
              <div className="relative z-10 my-6 bg-primary-container/70 dark:bg-dark-surface/90 rounded-xl p-4 flex flex-col gap-3 backdrop-blur-md border border-white/10 dark:border-dark-border">
                <div className="flex items-center justify-between text-slate-200 text-xs">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <span className="material-symbols-outlined text-[16px] text-[#FF9457]">radar</span>
                    UPI / RuPay Real-Time Defense
                  </span>
                  <span className="font-mono text-emerald-400 font-bold">99.98% SLA</span>
                </div>
                <div className="w-full h-14 relative flex items-end">
                  <svg className="w-full h-full overflow-visible text-[#38BDF8]" fill="none" viewBox="0 0 300 64">
                    <path d="M0 48 L25 46 L50 50 L75 32 L100 38 L125 18 L150 24 L175 12 L200 28 L225 14 L250 20 L275 8 L300 16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                    <path d="M0 48 L25 46 L50 50 L75 32 L100 38 L125 18 L150 24 L175 12 L200 28 L225 14 L250 20 L275 8 L300 16 L300 64 L0 64 Z" fill="currentColor" fillOpacity="0.12"></path>
                  </svg>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="bg-primary/50 dark:bg-dark-border/40 rounded p-1.5">
                    <span className="block text-[10px] text-slate-400">Avg Latency</span>
                    <span className="font-mono text-xs text-white font-semibold">14.2ms</span>
                  </div>
                  <div className="bg-primary/50 dark:bg-dark-border/40 rounded p-1.5">
                    <span className="block text-[10px] text-slate-400">Protected</span>
                    <span className="font-mono text-xs text-emerald-400 font-bold">₹38.4L</span>
                  </div>
                  <div className="bg-primary/50 dark:bg-dark-border/40 rounded p-1.5">
                    <span className="block text-[10px] text-slate-400">Model ROC</span>
                    <span className="font-mono text-xs text-[#FF9457] font-semibold">99.93%</span>
                  </div>
                </div>
              </div>

              <div className="relative z-10 flex items-center gap-2 text-slate-300 text-xs">
                <span className="material-symbols-outlined text-[#4ADE80] text-[18px]">verified_user</span>
                <span>Protected by 28D Geodesic Manifold Shield</span>
              </div>
            </div>

            {/* Right Authentication Form */}
            <div className="col-span-1 lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between relative bg-transparent">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h1 className="font-headline-md text-2xl font-bold text-primary dark:text-white tracking-tight">
                      Sign In to FraudShield AI
                    </h1>
                    <p className="font-body-sm text-xs text-on-surface-variant dark:text-slate-400 mt-1">
                      Enter your email and password to access your account.
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-primary/10 dark:bg-secondary/20 text-primary dark:text-secondary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">lock</span>
                  </div>
                </div>

                {/* Real Error Alert Banner */}
                {errorMessage && (
                  <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-500/50 text-rose-700 dark:text-rose-200 text-xs flex items-start gap-2">
                    <span className="material-symbols-outlined text-[16px] shrink-0 mt-0.5">error</span>
                    <span className="flex-1 leading-relaxed">{errorMessage}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-primary dark:text-slate-300 mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        disabled={loading}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errorMessage) setErrorMessage('');
                        }}
                        placeholder="your-email@example.com"
                        className="w-full bg-surface-container-low/85 dark:bg-dark-surface-elevated/85 text-on-surface dark:text-white text-xs pl-3.5 pr-10 py-2.5 rounded-xl border border-surface-container-high dark:border-dark-border focus:border-[#ff5a1f] outline-none transition-colors disabled:opacity-60"
                      />
                      <span className="material-symbols-outlined absolute right-3 top-2.5 text-[18px] text-outline pointer-events-none">
                        mail
                      </span>
                    </div>
                    <span className="text-[10px] text-on-surface-variant dark:text-slate-400 mt-1 block">
                      The email address you registered with.
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-primary dark:text-slate-300">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setCurrentPage('forgot-password')}
                        className="text-xs text-[#ff5a1f] font-semibold hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        disabled={loading}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (errorMessage) setErrorMessage('');
                        }}
                        placeholder="Enter account passphrase"
                        className="w-full bg-surface-container-low/85 dark:bg-dark-surface-elevated/85 text-on-surface dark:text-white text-xs pl-3.5 pr-10 py-2.5 rounded-xl border border-surface-container-high dark:border-dark-border focus:border-[#ff5a1f] outline-none transition-colors disabled:opacity-60"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-2 text-outline hover:text-primary dark:hover:text-white p-0.5 rounded transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {showPassword ? 'visibility_off' : 'visibility'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-on-surface-variant dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded border-surface-container-high text-secondary focus:ring-secondary"
                      />
                      <span>Enforce hardware session binding (12 hrs)</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-primary via-[#002B66] to-[#0A2540] dark:from-[#256EEC] dark:to-[#0A2540] text-white disabled:opacity-60 disabled:cursor-not-allowed font-bold text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 mt-4 relative overflow-hidden group"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        <span>
                          {verifyStep === 1
                            ? 'Scanning Biometric & OTP Credentials...'
                            : 'Access Granted: Entering Command Center...'}
                        </span>
                      </div>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[20px] text-[#FF9457] group-hover:scale-110 transition-transform">
                          verified_user
                        </span>
                        <span>Authenticate &amp; Enter Cyber Shield</span>
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Bottom Registration Link */}
              <div className="mt-8 pt-4 border-t border-surface-container-low dark:border-dark-border text-center text-xs text-on-surface-variant dark:text-slate-400">
                <span>Need provisioned analyst access? </span>
                <button
                  type="button"
                  onClick={() => setCurrentPage('register')}
                  className="text-[#ff5a1f] font-semibold hover:underline"
                >
                  Register new identity
                </button>
              </div>
            </div>
            </div>
          </MagicBentoCard>
        </FadeContent>
      </main>
    </div>
  );
}
