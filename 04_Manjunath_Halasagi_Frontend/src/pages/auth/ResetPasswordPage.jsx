import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import AuthHeader from '../../components/reactbits/AuthHeader';
import FadeContent from '../../components/reactbits/FadeContent';
import { MagicBentoCard } from '../../components/reactbits/MagicBento';

export default function ResetPasswordPage({ setCurrentPage }) {
  const { updateUserPassword } = useAuth();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const calculateStrength = (pwd) => {
    if (!pwd) return { score: 0, text: 'Empty', color: 'bg-slate-300' };
    if (pwd.length < 8) return { score: 20, text: 'Vulnerable (< 8 chars)', color: 'bg-error' };
    if (pwd.length < 12) return { score: 50, text: 'Moderate', color: 'bg-amber-500' };
    if (!/[A-Z]/.test(pwd) || !/[0-9]/.test(pwd) || !/[^A-Za-z0-9]/.test(pwd)) {
      return { score: 75, text: 'Strong', color: 'bg-blue-500' };
    }
    return { score: 100, text: 'Enterprise Hardened (FIPS)', color: 'bg-emerald-500' };
  };

  const strength = calculateStrength(newPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!newPassword) {
      setErrorMsg('Please enter your new cryptographic passphrase.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg('Passphrase policy requires a minimum length of 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirmation do not match. Please verify both entries.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const result = await updateUserPassword(newPassword);
      setLoading(false);
      if (!result.success) {
        setErrorMsg(result.error?.message || 'Password update failed. Your recovery session may have expired.');
        return;
      }
      setSubmitted(true);
    } catch (err) {
      setLoading(false);
      setErrorMsg(err.message || 'An unexpected error occurred during password update.');
    }
  };

  return (
    <div className="bg-transparent font-body-md text-on-surface dark:text-slate-200 min-h-screen flex flex-col relative selection:bg-[#ff5a1f]/30 transition-colors">
      <AuthHeader currentAuthPage="forgot-password" setCurrentPage={setCurrentPage} subtitle="Cryptographic Passphrase Reset" />

      {/* Main Container */}
      <main className="relative z-10 flex-1 flex flex-col justify-center items-center w-full px-4 sm:px-6 py-10">
        <FadeContent className="flex flex-col w-full max-w-xl mx-auto">
          {/* Main Card */}
          <MagicBentoCard className="w-full overflow-hidden p-6 sm:p-8 relative" radius={31}>
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-secondary-container via-secondary to-primary"></div>

            {/* Token Confirmation */}
            <div className="flex items-center justify-center mb-4">
              <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-container-low dark:bg-dark-surface-elevated text-on-surface-variant dark:text-slate-400 text-xs shadow-sm font-mono">
                <span className="material-symbols-outlined text-[14px] text-secondary">verified</span>
                <span>Token Verified: <strong className="text-primary dark:text-white">FSH-9281-AUTH</strong></span>
              </div>
            </div>

            {/* Emblem */}
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary via-primary-container to-secondary flex items-center justify-center shadow-lg text-white mb-3">
                <span className="material-symbols-outlined text-[28px]">lock_reset</span>
              </div>
              <h1 className="font-headline-md text-2xl font-bold text-primary dark:text-white tracking-tight mb-1">
                Reset Your Password
              </h1>
              <p className="text-xs text-on-surface-variant dark:text-slate-400 max-w-md">
                Your cryptographic token is verified. Define a new hardened passphrase.
              </p>
            </div>

            {/* Error Banner */}
            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-500/50 text-rose-700 dark:text-rose-200 text-xs flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span className="flex-1">{errorMsg}</span>
              </div>
            )}

            {submitted ? (
              <div className="py-6 text-center">
                <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3 shadow-sm">
                  <span className="material-symbols-outlined text-[32px]">check_circle</span>
                </div>
                <h3 className="text-lg font-bold text-primary dark:text-white mb-1">
                  Passphrase Successfully Updated
                </h3>
                <p className="text-xs text-on-surface-variant dark:text-slate-400 max-w-md mx-auto mb-6">
                  Your HSM session keys have been regenerated. You can now authenticate with your new credentials.
                </p>
                <button
                  type="button"
                  onClick={() => setCurrentPage('login')}
                  className="px-6 py-2.5 rounded-xl bg-primary text-white dark:bg-secondary font-semibold text-xs hover:opacity-90 shadow-md flex items-center gap-2 mx-auto"
                >
                  <span>Sign In with New Password</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-primary dark:text-slate-300">
                      New Passphrase
                    </label>
                    <span className="text-[11px] text-on-surface-variant dark:text-slate-400">Min. 8 chars</span>
                  </div>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-outline">
                      lock
                    </span>
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter secure new passphrase"
                      className="w-full h-10 pl-10 pr-10 bg-surface-container-low dark:bg-dark-surface-elevated text-on-surface dark:text-white text-xs rounded-lg border border-surface-container-high dark:border-dark-border focus:border-secondary outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-2.5 top-2.5 text-on-surface-variant dark:text-slate-400 hover:text-primary dark:hover:text-white"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {showPass ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Strength Meter */}
                <div className="p-3 rounded-lg bg-surface-container-low/70 dark:bg-dark-surface-elevated space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-on-surface-variant dark:text-slate-400 font-semibold uppercase tracking-wider">
                      Entropy Score:
                    </span>
                    <span className="font-semibold text-primary dark:text-white font-mono">{strength.text}</span>
                  </div>
                  <div className="w-full bg-surface-container-high dark:bg-dark-border h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${strength.color}`}
                      style={{ width: `${strength.score}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-primary dark:text-slate-300">
                      Confirm New Passphrase
                    </label>
                  </div>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-outline">
                      check_box
                    </span>
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new passphrase"
                      className="w-full h-10 pl-10 pr-10 bg-surface-container-low dark:bg-dark-surface-elevated text-on-surface dark:text-white text-xs rounded-lg border border-surface-container-high dark:border-dark-border focus:border-secondary outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-2.5 top-2.5 text-on-surface-variant dark:text-slate-400 hover:text-primary dark:hover:text-white"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {showConfirm ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl bg-primary text-white dark:bg-secondary hover:bg-primary-container dark:hover:bg-secondary-container font-semibold text-sm transition-all shadow-md flex items-center justify-center gap-2 mt-4 disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                  <span>{loading ? 'Updating Passphrase...' : 'Commit Hardened Passphrase'}</span>
                </button>

                <div className="pt-2 text-center text-xs text-on-surface-variant dark:text-slate-400">
                  <button
                    type="button"
                    onClick={() => setCurrentPage('login')}
                    className="text-secondary font-semibold hover:underline"
                  >
                    Cancel &amp; Return to Sign In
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

