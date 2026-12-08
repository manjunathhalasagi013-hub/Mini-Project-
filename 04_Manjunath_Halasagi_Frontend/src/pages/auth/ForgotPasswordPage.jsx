import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import AuthHeader from '../../components/reactbits/AuthHeader';
import FadeContent from '../../components/reactbits/FadeContent';
import { MagicBentoCard } from '../../components/reactbits/MagicBento';

export default function ForgotPasswordPage({ setCurrentPage }) {
  const { resetPasswordForEmail } = useAuth();

  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setCurrentPage('login');
    }, 350);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setErrorMsg('Please provide a valid registered work email address.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      // Directs user back to local origin with recovery flow
      const redirectUrl = `${window.location.origin}/#reset-password`;
      const result = await resetPasswordForEmail(trimmedEmail, redirectUrl);

      setLoading(false);
      if (!result.success) {
        setErrorMsg(result.error?.message || 'Password recovery request failed. Please verify the email address.');
        return;
      }
      setSubmitted(true);
    } catch (err) {
      setLoading(false);
      setErrorMsg(err.message || 'An unexpected error occurred during password recovery dispatch.');
    }
  };

  return (
    <div className="bg-transparent font-body-md text-on-surface dark:text-slate-200 min-h-screen flex flex-col relative selection:bg-[#FF5A1F]/30 selection:text-white transition-colors overflow-x-hidden">
      <AuthHeader currentAuthPage="forgot-password" setCurrentPage={setCurrentPage} subtitle="Passkey Recovery Gateway" />

      {/* Main Container */}
      <main className="relative z-10 flex-1 flex flex-col justify-center items-center w-full px-4 sm:px-6 py-10">
        <FadeContent className={`w-full max-w-xl mx-auto ${isClosing ? 'portal-close-animate' : ''}`}>
          <MagicBentoCard className="w-full p-6 sm:p-8 relative overflow-hidden" radius={31}>
            
            {/* Interactive Close Button */}
            <button
              type="button"
              onClick={handleClose}
              className="absolute top-4 right-4 z-30 w-8 h-8 rounded-full bg-surface-container dark:bg-dark-surface-elevated hover:bg-surface-container-high dark:hover:bg-slate-700 flex items-center justify-center text-on-surface-variant dark:text-slate-300 transition-all hover:scale-110 shadow-sm border border-surface-container-high/40 dark:border-dark-border"
              title="Close and return to sign in"
              aria-label="Close"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
            {/* Top Micro Status */}
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-surface-container-low dark:border-dark-border">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
                <span className="text-[11px] font-mono text-on-surface-variant dark:text-slate-400 uppercase tracking-wider">
                  HSM Vault Node 04 // Auth Recovery
                </span>
              </div>
              <div className="flex items-center gap-1 bg-surface-container-low dark:bg-dark-surface-elevated px-2 py-0.5 rounded text-[11px] font-semibold text-secondary dark:text-sky-400">
                <span className="material-symbols-outlined text-[14px]">shield</span>
                <span>TLS 1.3 Strict</span>
              </div>
            </div>

            {/* Icon Header */}
            <div className="flex flex-col items-center text-center mb-6">
              <div className="relative mb-4">
                <div className="w-16 h-16 rounded-xl bg-surface-container-high dark:bg-dark-surface-elevated flex items-center justify-center text-primary dark:text-white shadow-sm">
                  <div className="w-12 h-12 rounded-lg bg-primary dark:bg-secondary flex items-center justify-center text-white shadow-md">
                    <span className="material-symbols-outlined text-[24px]">key</span>
                  </div>
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-secondary text-white flex items-center justify-center shadow-md">
                  <span className="material-symbols-outlined text-[13px]">lock_reset</span>
                </div>
              </div>
              <h1 className="font-headline-md text-2xl font-bold text-primary dark:text-white tracking-tight mb-1">
                Forgot Your Password?
              </h1>
              <p className="text-xs text-on-surface-variant dark:text-slate-400 max-w-md leading-relaxed">
                Enter your registered corporate email and we will dispatch a cryptographically signed recovery token.
              </p>
            </div>

            {/* Error Banner */}
            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-500/50 text-rose-700 dark:text-rose-200 text-xs flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{errorMsg}</span>
              </div>
            )}

            {submitted ? (
              <div className="py-6 text-center">
                <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3 shadow-sm">
                  <span className="material-symbols-outlined text-[32px]">mark_email_read</span>
                </div>
                <h3 className="text-lg font-bold text-primary dark:text-white mb-1">
                  Recovery Payload Dispatched
                </h3>
                <p className="text-xs text-on-surface-variant dark:text-slate-400 max-w-md mx-auto mb-6">
                  An encrypted recovery URL with an ephemeral 15-minute token has been sent to{' '}
                  <span className="font-mono font-semibold text-primary dark:text-white">{email}</span>.
                </p>
                <div className="flex flex-col sm:flex-row gap-2 justify-center">
                  <button
                    type="button"
                    onClick={() => setCurrentPage('reset-password')}
                    className="px-5 py-2.5 rounded-xl bg-primary text-white dark:bg-secondary font-semibold text-xs hover:opacity-90 shadow-md flex items-center justify-center gap-2"
                  >
                    <span>Proceed to Reset Passphrase</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage('login')}
                    className="px-5 py-2.5 rounded-xl bg-surface-container dark:bg-dark-surface-elevated text-on-surface dark:text-slate-300 font-semibold text-xs hover:bg-surface-container-high"
                  >
                    Return to Login
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-primary dark:text-slate-300">
                      Corporate Email Address
                    </label>
                    <span className="text-[11px] text-on-surface-variant dark:text-slate-400">FIDO2 / SSO</span>
                  </div>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="analyst.name@fraudshield.ai"
                      className="w-full h-10 pl-10 pr-3 rounded-lg bg-surface-container-low dark:bg-dark-surface-elevated text-on-surface dark:text-white text-xs border border-surface-container-high dark:border-dark-border focus:border-secondary outline-none transition-colors"
                    />
                    <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-outline">
                      alternate_email
                    </span>
                  </div>
                </div>

                {/* Scenario Simulator */}
                <div className="bg-surface-container-low dark:bg-dark-surface-elevated p-2.5 rounded-lg">
                  <span className="text-[10px] font-mono text-on-surface-variant dark:text-slate-400 uppercase tracking-wider block mb-1.5">
                    Test Scenario Simulator:
                  </span>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => {
                        setEmail('valerie.vance@fraudshield.ai');
                        setErrorMsg('');
                      }}
                      className="px-2 py-1 rounded bg-surface-container dark:bg-dark-border text-on-surface dark:text-slate-300 hover:bg-secondary hover:text-white transition-colors"
                    >
                      Valid: v•••••e@fraudshield.ai
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEmail('unknown.operator@external.org');
                        setErrorMsg('');
                      }}
                      className="px-2 py-1 rounded bg-surface-container dark:bg-dark-border text-on-surface dark:text-slate-300 hover:bg-tertiary-container hover:text-white transition-colors"
                    >
                      Unknown Domain
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl bg-primary text-white dark:bg-secondary hover:bg-primary-container dark:hover:bg-secondary-container font-semibold text-sm transition-all shadow-md flex items-center justify-center gap-2 mt-4"
                >
                  {loading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[18px]">send</span>
                      <span>Send Encrypted Reset Link</span>
                    </>
                  )}
                </button>

                <div className="pt-2 text-center text-xs text-on-surface-variant dark:text-slate-400">
                  <button
                    type="button"
                    onClick={() => setCurrentPage('login')}
                    className="text-secondary font-semibold hover:underline flex items-center justify-center gap-1 mx-auto"
                  >
                    <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                    <span>Back to SecOps Sign In</span>
                  </button>
                </div>
              </form>
            )}
          </MagicBentoCard>
        </FadeContent>
      </main>
    </div>
  );
}

