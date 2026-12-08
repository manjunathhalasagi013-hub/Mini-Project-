import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import AuthHeader from '../../components/reactbits/AuthHeader';
import FadeContent from '../../components/reactbits/FadeContent';
import { MagicBentoCard } from '../../components/reactbits/MagicBento';

export default function EmailVerifyPage({ setCurrentPage }) {
  const { user, isAuthenticated, verifyOtp, resendVerificationEmail } = useAuth();

  const [emailInput, setEmailInput] = useState(user?.email || '');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(600); // 10 min window
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const inputRefs = [
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
  ];

  // Auto-redirect if already authenticated via confirmation link
  useEffect(() => {
    if (isAuthenticated) {
      setSuccessMsg('Session cryptographically confirmed. Redirecting to SecOps Console...');
      const timer = setTimeout(() => {
        setCurrentPage('dashboard');
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, setCurrentPage]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setErrorMsg('');

    // Auto-advance focus
    if (value && index < 5) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const newOtp = [...otp];
    for (let i = 0; i < pasted.length; i++) {
      newOtp[i] = pasted[i];
    }
    setOtp(newOtp);
    const nextIdx = Math.min(pasted.length, 5);
    inputRefs[nextIdx].current?.focus();
  };

  const handleVerify = async () => {
    const code = otp.join('');
    const targetEmail = (user?.email || emailInput || '').trim();

    if (!targetEmail || !targetEmail.includes('@')) {
      setErrorMsg('Please specify the work email address associated with your registration.');
      return;
    }

    if (code.length < 6) {
      setErrorMsg('Please enter the complete 6-digit confirmation code from your email.');
      return;
    }

    setVerifying(true);
    setErrorMsg('');

    try {
      // First attempt signup OTP verification
      let result = await verifyOtp(targetEmail, code, 'signup');
      if (!result.success) {
        // Fallback to email OTP verification
        result = await verifyOtp(targetEmail, code, 'email');
      }

      setVerifying(false);

      if (!result.success) {
        setErrorMsg(
          result.error?.message ||
          'Verification token invalid or expired. Please click the confirmation link in your email or request a new code.'
        );
        return;
      }

      setSuccessMsg('Account verified successfully. Directing to SecOps Console...');
      setTimeout(() => {
        setCurrentPage('dashboard');
      }, 1000);
    } catch (err) {
      setVerifying(false);
      setErrorMsg(err.message || 'Verification attempt failed. Check your network or token code.');
    }
  };

  const handleResend = async () => {
    const targetEmail = (user?.email || emailInput || '').trim();
    if (!targetEmail || !targetEmail.includes('@')) {
      setErrorMsg('Please provide a valid work email address to dispatch the verification link.');
      return;
    }

    setResending(true);
    setErrorMsg('');

    try {
      const result = await resendVerificationEmail(targetEmail);
      setResending(false);

      if (!result.success) {
        setErrorMsg(result.error?.message || 'Failed to dispatch verification email. Please wait before retrying.');
        return;
      }

      setSecondsLeft(600);
      setSuccessMsg(`Dispatched new cryptographic confirmation email to ${targetEmail}. Please check your inbox.`);
      setTimeout(() => setSuccessMsg(''), 6000);
    } catch (err) {
      setResending(false);
      setErrorMsg(err.message || 'Failed to resend confirmation email.');
    }
  };

  return (
    <div className="bg-transparent font-body-md text-on-surface dark:text-slate-200 min-h-screen flex flex-col relative selection:bg-[#ff5a1f]/30 transition-colors">
      <AuthHeader currentAuthPage="verify-email" setCurrentPage={setCurrentPage} subtitle="Token Verification" />

      {/* Main Container */}
      <main className="relative z-10 flex-1 flex flex-col justify-center items-center w-full px-4 sm:px-6 py-10">
        <FadeContent className="w-full max-w-md mx-auto">
          {/* Main Card */}
          <MagicBentoCard className="w-full p-6 sm:p-8 flex flex-col items-center text-center relative overflow-hidden" radius={31}>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary via-primary-container to-secondary flex items-center justify-center shadow-lg text-white mb-4">
              <span className="material-symbols-outlined text-[32px]">mark_email_read</span>
            </div>

            <h1 className="font-headline-md text-2xl font-bold text-primary dark:text-white tracking-tight mb-1">
              Verify Identity Token
            </h1>

            <p className="text-xs text-on-surface-variant dark:text-slate-400 max-w-sm mb-4">
              Enter the 6-digit cryptographic verification code or click the activation link dispatched to your work mailbox.
            </p>

            {/* Target Email display / input */}
            <div className="w-full mb-4">
              {user?.email ? (
                <div className="px-3 py-1.5 rounded-lg bg-surface-container-low dark:bg-dark-surface-elevated text-xs font-mono text-secondary dark:text-sky-400 border border-surface-container-high dark:border-dark-border">
                  Target: {user.email}
                </div>
              ) : (
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="analyst@fraudshield.ai"
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-lowest dark:bg-dark-surface-elevated border border-surface-container-high dark:border-dark-border text-xs font-mono text-center text-on-surface dark:text-white focus:outline-none focus:border-secondary"
                />
              )}
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="w-full mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-500/50 text-rose-700 dark:text-rose-200 text-xs text-left flex items-start gap-2">
                <span className="material-symbols-outlined text-[16px] shrink-0 mt-0.5">error</span>
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Success Message */}
            {successMsg && (
              <div className="w-full mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500 text-emerald-800 dark:text-emerald-300 text-xs text-left flex items-start gap-2">
                <span className="material-symbols-outlined text-[16px] shrink-0 mt-0.5">verified</span>
                <span>{successMsg}</span>
              </div>
            )}

            {/* 6-Digit OTP Inputs */}
            <div className="flex items-center justify-center gap-2 mb-6">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={inputRefs[idx]}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  onPaste={handlePaste}
                  className="w-11 h-12 text-center text-xl font-bold font-mono rounded-xl bg-surface-container-low dark:bg-dark-surface-elevated border border-surface-container-high dark:border-dark-border focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none text-primary dark:text-white transition-all shadow-inner"
                />
              ))}
            </div>

            {/* Expiry countdown */}
            <div className="flex items-center gap-1.5 text-xs text-on-surface-variant dark:text-slate-400 font-mono mb-6">
              <span className="material-symbols-outlined text-[16px] text-secondary">timer</span>
              <span>Code expires in: <strong className="text-primary dark:text-white">{formatTime(secondsLeft)}</strong></span>
            </div>

            {/* Action Buttons */}
            <button
              type="button"
              onClick={handleVerify}
              disabled={verifying}
              className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary/95 text-white font-semibold text-xs transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {verifying ? (
                <>
                  <span className="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Validating Cryptographic Token...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[16px]">verified</span>
                  <span>Confirm Token & Activate Account</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-between w-full mt-4 text-xs">
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="text-secondary hover:underline font-semibold"
              >
                {resending ? 'Sending...' : 'Resend Confirmation Email'}
              </button>

              <button
                type="button"
                onClick={() => setCurrentPage('login')}
                className="text-on-surface-variant dark:text-slate-400 hover:text-primary dark:hover:text-white"
              >
                Return to Login
              </button>
            </div>
          </MagicBentoCard>
        </FadeContent>
      </main>
    </div>
  );
}
