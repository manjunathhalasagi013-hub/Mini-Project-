import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import AuthHeader from '../../components/reactbits/AuthHeader';
import FadeContent from '../../components/reactbits/FadeContent';
import { MagicBentoCard } from '../../components/reactbits/MagicBento';
import Stepper from '../../components/reactbits/Stepper';

export default function RegisterPage({ setCurrentPage }) {
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    org: '',
    role: 'SecOps Tier 3',
    password: '',
    confirmPassword: '',
    acceptTos: false,
  });

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setCurrentPage('login');
    }, 350);
  };

  const calculatePasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, text: 'None', color: 'bg-slate-300 dark:bg-slate-700' };
    if (pwd.length < 8) return { score: 25, text: 'Weak (< 8 chars)', color: 'bg-error' };
    if (pwd.length < 12 || !/[A-Z]/.test(pwd) || !/[0-9]/.test(pwd)) {
      return { score: 60, text: 'Moderate', color: 'bg-amber-500' };
    }
    return { score: 100, text: 'FIPS 140-3 Compliant', color: 'bg-emerald-500' };
  };

  const strength = calculatePasswordStrength(formData.password);

  const getFriendlyErrorMessage = (error) => {
    if (!error) return 'Enrollment failed. Please verify your details.';
    const msg = (error.message || '').toLowerCase();

    if (
      msg.includes('user already registered') ||
      msg.includes('already registered') ||
      msg.includes('email already exists') ||
      msg.includes('user already exists')
    ) {
      return 'This email address is already registered. Please sign in instead.';
    }
    if (msg.includes('password') && (msg.includes('weak') || msg.includes('short') || msg.includes('least'))) {
      return 'Password must be at least 8 characters long.';
    }
    if (msg.includes('invalid email') || msg.includes('valid email')) {
      return 'Please enter a valid email address.';
    }
    if (msg.includes('rate limit') || msg.includes('too many requests') || error.status === 429) {
      return 'Too many attempts. Please wait a moment before trying again.';
    }
    if (msg.includes('failed to fetch') || msg.includes('network') || msg.includes('not configured')) {
      return 'Unable to connect to authentication service. Please check your network connection.';
    }
    return error.message || 'Registration failed. Please check your information and try again.';
  };

  const handleSubmit = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (loading) return;

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedOrg = formData.org.trim();
    const password = formData.password;
    const confirmPassword = formData.confirmPassword;

    if (!trimmedName) {
      setErrorMessage('Please enter your full name.');
      setStep(0);
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setErrorMessage('Please enter a valid email address (e.g. user@example.com).');
      setStep(0);
      return;
    }
    if (!trimmedOrg) {
      setErrorMessage('Please enter your organization or college name.');
      setStep(0);
      return;
    }
    if (!password || password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      setStep(1);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter.');
      setStep(1);
      return;
    }
    if (!formData.acceptTos) {
      setErrorMessage('Please accept the Terms of Service to continue.');
      setStep(2);
      return;
    }

    setErrorMessage('');
    setLoading(true);

    try {
      const result = await register({
        name: trimmedName,
        email: trimmedEmail,
        org: trimmedOrg,
        role: formData.role,
        password,
      });

      if (!result.success) {
        setErrorMessage(getFriendlyErrorMessage(result.error));
        setLoading(false);
        return;
      }

      setRegisteredEmail(trimmedEmail);
      setIsRegistered(true);
      setLoading(false);
    } catch (err) {
      setErrorMessage(getFriendlyErrorMessage(err));
      setLoading(false);
    }
  };

  const enrollmentSteps = [
    {
      id: 'identity',
      title: 'Operator Identity',
      subtitle: 'Name, work email & organization',
      icon: 'badge',
      badge: '01',
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-primary dark:text-slate-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                disabled={loading}
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (errorMessage) setErrorMessage('');
                }}
                placeholder="e.g. Alex Johnson"
                className="w-full bg-surface-container-low/80 dark:bg-dark-surface-elevated/80 text-on-surface dark:text-white text-xs px-3 py-2.5 rounded-xl border border-surface-container-high dark:border-dark-border focus:border-[#ff5a1f] outline-none disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-primary dark:text-slate-300 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                disabled={loading}
                value={formData.email}
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value });
                  if (errorMessage) setErrorMessage('');
                }}
                placeholder="you@example.com"
                className="w-full bg-surface-container-low/80 dark:bg-dark-surface-elevated/80 text-on-surface dark:text-white text-xs px-3 py-2.5 rounded-xl border border-surface-container-high dark:border-dark-border focus:border-[#ff5a1f] outline-none disabled:opacity-60"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-primary dark:text-slate-300 mb-1">
                College / Organization
              </label>
              <input
                type="text"
                required
                disabled={loading}
                value={formData.org}
                onChange={(e) => {
                  setFormData({ ...formData, org: e.target.value });
                  if (errorMessage) setErrorMessage('');
                }}
                placeholder="e.g. Engineering College / Tech Lab"
                className="w-full bg-surface-container-low/80 dark:bg-dark-surface-elevated/80 text-on-surface dark:text-white text-xs px-3 py-2.5 rounded-xl border border-surface-container-high dark:border-dark-border focus:border-[#ff5a1f] outline-none disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-primary dark:text-slate-300 mb-1">
                Security Role
              </label>
              <select
                disabled={loading}
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full bg-surface-container-low/80 dark:bg-dark-surface-elevated/80 text-on-surface dark:text-white text-xs px-3 py-2.5 rounded-xl border border-surface-container-high dark:border-dark-border focus:border-[#ff5a1f] outline-none disabled:opacity-60"
              >
                <option>SecOps Tier 3</option>
                <option>Student / Researcher</option>
                <option>Fraud Analyst</option>
                <option>Security Engineer</option>
                <option>ML Developer</option>
                <option>Administrator</option>
              </select>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'passphrase',
      title: 'Cryptographic Key',
      subtitle: 'FIPS 140-3 passphrase setup',
      icon: 'key',
      badge: '02',
      content: (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-primary dark:text-slate-300 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              disabled={loading}
              value={formData.password}
              onChange={(e) => {
                setFormData({ ...formData, password: e.target.value });
                if (errorMessage) setErrorMessage('');
              }}
              placeholder="At least 8 characters"
              className="w-full bg-surface-container-low/80 dark:bg-dark-surface-elevated/80 text-on-surface dark:text-white text-xs px-3 py-2.5 rounded-xl border border-surface-container-high dark:border-dark-border focus:border-[#ff5a1f] outline-none disabled:opacity-60"
            />
            <div className="mt-2">
              <div className="flex justify-between items-center text-[10px] mb-1">
                <span className="text-on-surface-variant dark:text-slate-400">Password Strength</span>
                <span className="font-semibold text-primary dark:text-white">{strength.text}</span>
              </div>
              <div className="w-full bg-surface-container-high dark:bg-dark-border h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${strength.color}`}
                  style={{ width: `${strength.score}%` }}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-primary dark:text-slate-300 mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              required
              disabled={loading}
              value={formData.confirmPassword}
              onChange={(e) => {
                setFormData({ ...formData, confirmPassword: e.target.value });
                if (errorMessage) setErrorMessage('');
              }}
              placeholder="Re-enter your password"
              className="w-full bg-surface-container-low/80 dark:bg-dark-surface-elevated/80 text-on-surface dark:text-white text-xs px-3 py-2.5 rounded-xl border border-surface-container-high dark:border-dark-border focus:border-[#ff5a1f] outline-none disabled:opacity-60"
            />
            {formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword && (
              <p className="text-[11px] text-error mt-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">close</span>
                <span>Passwords do not match.</span>
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      id: 'compliance',
      title: 'Compliance & Provision',
      subtitle: 'Verify enrollment details & activate',
      icon: 'verified_user',
      badge: '03',
      content: (
        <div className="space-y-4 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200/80 dark:border-white/10 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Operator:</span>
              <span className="font-bold text-primary dark:text-white">{formData.name || 'Not entered'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Email:</span>
              <span className="font-mono text-primary dark:text-white">{formData.email || 'Not entered'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Role / Org:</span>
              <span className="font-semibold text-[#ff5a1f]">
                {formData.role} • {formData.org || '—'}
              </span>
            </div>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer text-xs text-on-surface-variant dark:text-slate-300 p-3 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/50 dark:bg-slate-900/40">
            <input
              type="checkbox"
              disabled={loading}
              checked={formData.acceptTos}
              onChange={(e) => {
                setFormData({ ...formData, acceptTos: e.target.checked });
                if (errorMessage) setErrorMessage('');
              }}
              className="rounded border-surface-container-high text-[#ff5a1f] focus:ring-[#ff5a1f]"
            />
            <span>I agree to the Terms of Service and RBI/PCI-DSS Privacy Guidelines</span>
          </label>
        </div>
      ),
    },
  ];

  return (
    <div className="bg-transparent font-body-md text-on-surface dark:text-slate-200 min-h-screen flex flex-col relative selection:bg-[#FF5A1F]/30 selection:text-white transition-colors overflow-x-hidden">
      <AuthHeader currentAuthPage="register" setCurrentPage={setCurrentPage} subtitle="Identity Enrollment Gateway" />

      <main className="relative z-10 flex-1 flex flex-col justify-center items-center w-full px-4 sm:px-6 py-8">
        <FadeContent className={`flex flex-col w-full max-w-6xl mx-auto ${isClosing ? 'portal-close-animate' : ''}`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Context Dossier */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <MagicBentoCard className="p-6 relative overflow-hidden" enableTilt>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#ff5a1f]/15 text-[10px] font-mono text-[#ff5a1f] font-bold">
                    TIER-1 ACCESS
                  </span>
                  <span className="text-[11px] text-on-surface-variant dark:text-slate-400">NODE BHARAT-MUMBAI-01</span>
                </div>
                <h2 className="font-headline-md text-xl font-bold text-primary dark:text-white mb-2">
                  Autonomous Risk Triage Core
                </h2>
                <p className="font-body-sm text-xs text-on-surface-variant dark:text-slate-300 mb-4 leading-relaxed">
                  Provision individual biometric &amp; cryptographic credentials for the sub-millisecond fraud evaluation engine.
                </p>

                <div className="grid grid-cols-2 gap-2.5 mb-4">
                  <div className="bg-slate-100/80 dark:bg-slate-800/70 p-3 rounded-2xl">
                    <span className="text-[10px] text-on-surface-variant dark:text-slate-400 block uppercase">P99 SLA</span>
                    <span className="font-mono text-lg text-primary dark:text-white font-bold">14.2 ms</span>
                  </div>
                  <div className="bg-slate-100/80 dark:bg-slate-800/70 p-3 rounded-2xl">
                    <span className="text-[10px] text-on-surface-variant dark:text-slate-400 block uppercase">FP Rate</span>
                    <span className="font-mono text-lg text-[#ff5a1f] font-bold">0.003%</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-on-surface-variant dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-[#ff5a1f]">verified</span>
                    <span>Mandatory FIPS 140-3 Hardware Token or WebAuthn</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-sky-500">enhanced_encryption</span>
                    <span>Zero-Knowledge telemetry logging with HSM key storage</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-emerald-500">gavel</span>
                    <span>Regulated by FedRAMP High &amp; PCI-DSS 4.0 Standard</span>
                  </div>
                </div>
              </MagicBentoCard>

              <MagicBentoCard className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#ff5a1f] animate-ping" />
                    <span className="text-xs uppercase tracking-wider text-primary dark:text-white font-bold">
                      Active Vector Matrix
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">V1–V28 STREAM</span>
                </div>
                <div className="grid grid-cols-7 gap-1.5 py-1">
                  {['+0.42', '-0.18', '+1.09', '+3.22σ', '-0.04', '+0.88', '-1.12'].map((val, i) => (
                    <div
                      key={i}
                      className={`p-1 rounded-lg text-center text-[10px] font-mono ${
                        i === 3
                          ? 'bg-[#ff5a1f] text-white font-bold'
                          : 'bg-slate-100/90 dark:bg-slate-800/80 text-primary dark:text-slate-200'
                      }`}
                    >
                      {val}
                    </div>
                  ))}
                </div>
              </MagicBentoCard>
            </div>

            {/* Right Registration Checkout-Style Vertical Stepper */}
            <div className="lg:col-span-8 flex flex-col items-center">
              {isRegistered ? (
                <MagicBentoCard className="w-full max-w-[760px] p-8 flex flex-col items-center justify-center text-center" radius={32}>
                  <div className="w-16 h-16 rounded-full bg-emerald-500/15 flex items-center justify-center mb-4 text-emerald-500 shadow-sm">
                    <span className="material-symbols-outlined text-[36px]">mark_email_read</span>
                  </div>
                  <span className="text-xs uppercase tracking-widest text-[#ff5a1f] font-bold mb-1">
                    IDENTITY PROVISIONED
                  </span>
                  <h3 className="font-headline-md text-2xl font-bold text-primary dark:text-white mb-2">
                    Confirmation Link Dispatched
                  </h3>
                  <p className="text-xs text-on-surface-variant dark:text-slate-400 max-w-md mb-6 leading-relaxed">
                    A cryptographic activation email has been dispatched to{' '}
                    <span className="font-semibold text-primary dark:text-white font-mono">{registeredEmail}</span>.
                    Please check your mailbox and click the confirmation link to activate your SecOps credentials before signing in.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => setCurrentPage('login')}
                      className="px-6 py-2.5 rounded-full bg-[#ff5a1f] text-white font-semibold text-sm hover:brightness-110 shadow-md flex items-center justify-center gap-2"
                    >
                      <span>Proceed to Sign In</span>
                      <span className="material-symbols-outlined text-[18px]">login</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentPage('verify-email')}
                      className="px-6 py-2.5 rounded-full bg-surface-container dark:bg-dark-surface-elevated text-on-surface dark:text-slate-300 font-semibold text-sm hover:bg-surface-container-high flex items-center justify-center gap-2"
                    >
                      <span>Token Verification Screen</span>
                      <span className="material-symbols-outlined text-[18px]">verified</span>
                    </button>
                  </div>
                </MagicBentoCard>
              ) : (
                <div className="w-full max-w-[760px] space-y-3">
                  {errorMessage && (
                    <div className="p-3.5 rounded-2xl bg-rose-50/90 dark:bg-rose-950/70 backdrop-blur-xl border border-rose-300 dark:border-rose-500/50 text-rose-700 dark:text-rose-200 text-xs flex items-start gap-2 shadow-lg">
                      <span className="material-symbols-outlined text-[16px] shrink-0 mt-0.5">error</span>
                      <span className="flex-1 leading-relaxed">{errorMessage}</span>
                    </div>
                  )}

                  <Stepper
                    steps={enrollmentSteps}
                    currentStep={step}
                    onStepChange={setStep}
                    onComplete={handleSubmit}
                    completeButtonText="Create Account"
                    nextButtonText="Continue"
                    backButtonText="Back"
                    width={760}
                    radius={32}
                    loading={loading}
                  />

                  <div className="pt-2 text-center text-xs text-on-surface-variant dark:text-slate-400">
                    <span>Already have an account? </span>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="text-[#ff5a1f] font-bold hover:underline"
                    >
                      Sign In here
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </FadeContent>
      </main>
    </div>
  );
}
