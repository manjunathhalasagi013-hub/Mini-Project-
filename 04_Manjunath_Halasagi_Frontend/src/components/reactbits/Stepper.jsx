import React, { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';

/**
 * Stepper (React Bits Checkout-Preset Vertical Stepper):
 * Matches user specification for Day & Night modes:
 * preset=checkout, orientation=vertical, transition=fade, width=760, radius=32
 */
export default function Stepper({
  steps = [],
  currentStep: controlledStep,
  onStepChange,
  onComplete,
  completeButtonText = 'Place order',
  nextButtonText = 'Continue',
  backButtonText = 'Back',
  width = 760,
  radius = 32,
  loading = false,
  allowStepClick = true,
  hideFooter = false,
  className = '',
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [internalStep, setInternalStep] = useState(0);

  const activeStep = controlledStep !== undefined ? controlledStep : internalStep;
  const totalSteps = steps.length;
  const isLastStep = activeStep >= totalSteps - 1;

  const goTo = (nextIdx) => {
    const clamped = Math.max(0, Math.min(totalSteps - 1, nextIdx));
    if (controlledStep === undefined) setInternalStep(clamped);
    onStepChange?.(clamped);
  };

  const handleNext = () => {
    if (loading) return;
    if (isLastStep) {
      onComplete?.();
    } else {
      goTo(activeStep + 1);
    }
  };

  const handleBack = () => {
    if (loading || activeStep <= 0) return;
    goTo(activeStep - 1);
  };

  const activeItem = steps[activeStep] || {};

  return (
    <div
      style={{
        maxWidth: typeof width === 'number' ? `${width}px` : width,
        borderRadius: `${radius}px`,
      }}
      className={`w-full backdrop-blur-2xl border overflow-hidden transition-all duration-300 ${
        isDark
          ? 'bg-[#0f172a]/80 border-white/12 shadow-[0_24px_60px_rgba(0,0,0,0.5)]'
          : 'bg-white/85 border-slate-200/90 shadow-[0_20px_50px_rgba(0,22,55,0.08)]'
      } ${className}`.trim()}
    >
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Vertical Step Rail */}
        <aside
          className={`md:col-span-4 p-5 sm:p-6 border-b md:border-b-0 md:border-r flex flex-col justify-between gap-5 ${
            isDark
              ? 'bg-slate-900/55 border-white/10'
              : 'bg-slate-50/75 border-slate-200/80'
          }`}
        >
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#ff5a1f] font-bold block">
              Guided Workflow
            </span>
            <div className="text-xs font-bold text-primary dark:text-white">
              Step {activeStep + 1} of {totalSteps}
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-2">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#ff5a1f] to-amber-500 transition-all duration-500"
                style={{ width: `${((activeStep + 1) / Math.max(1, totalSteps)) * 100}%` }}
              />
            </div>
          </div>

          {/* Vertical Steps Timeline */}
          <ol className="flex flex-col gap-3 relative">
            {steps.map((step, idx) => {
              const isCompleted = idx < activeStep;
              const isActive = idx === activeStep;

              return (
                <li key={step.id || idx} className="relative flex items-start gap-3">
                  {/* Connector line */}
                  {idx < totalSteps - 1 && (
                    <span
                      aria-hidden="true"
                      className={`absolute left-[15px] top-8 bottom-[-14px] w-[2px] transition-colors duration-300 ${
                        isCompleted
                          ? 'bg-[#ff5a1f]'
                          : isDark
                          ? 'bg-slate-700/80'
                          : 'bg-slate-200'
                      }`}
                    />
                  )}

                  <button
                    type="button"
                    disabled={!allowStepClick}
                    onClick={() => allowStepClick && goTo(idx)}
                    className={`flex items-start gap-3 text-left w-full rounded-2xl p-1.5 -m-1.5 transition-all ${
                      allowStepClick ? 'cursor-pointer hover:bg-black/[0.03] dark:hover:bg-white/[0.04]' : 'cursor-default'
                    }`}
                  >
                    {/* Step Circle */}
                    <span
                      className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono font-bold shrink-0 transition-all duration-300 ${
                        isCompleted
                          ? 'bg-emerald-500 text-white shadow-[0_0_16px_rgba(16,185,129,0.45)]'
                          : isActive
                          ? 'bg-[#ff5a1f] text-white shadow-[0_0_18px_rgba(255,90,31,0.5)] scale-105'
                          : isDark
                          ? 'bg-slate-800 text-slate-400 border border-white/10'
                          : 'bg-white text-slate-500 border border-slate-300'
                      }`}
                    >
                      {isCompleted ? (
                        <span className="material-symbols-outlined text-[16px]">check</span>
                      ) : (
                        idx + 1
                      )}
                    </span>

                    {/* Step Title & Subtitle */}
                    <div className="min-w-0 pt-0.5">
                      <div
                        className={`text-xs font-bold leading-snug transition-colors ${
                          isActive
                            ? 'text-[#ff5a1f]'
                            : isCompleted
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {step.title}
                      </div>
                      {step.subtitle && (
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5 line-clamp-2">
                          {step.subtitle}
                        </div>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="hidden md:flex items-center gap-2 pt-3 border-t border-slate-200/80 dark:border-white/10 text-[10px] font-mono text-slate-500 dark:text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Checkout-Grade Precision Flow</span>
          </div>
        </aside>

        {/* Active Step Content Panel (Fade Transition) */}
        <div className="md:col-span-8 p-5 sm:p-7 flex flex-col justify-between min-h-[320px]">
          <div key={activeStep} className="stepper-fade-enter flex-1">
            <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-200/80 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                {activeItem.icon && (
                  <div className="w-9 h-9 rounded-2xl bg-[#ff5a1f]/12 text-[#ff5a1f] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]">{activeItem.icon}</span>
                  </div>
                )}
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-primary dark:text-white tracking-tight">
                    {activeItem.title}
                  </h3>
                  {activeItem.subtitle && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {activeItem.subtitle}
                    </p>
                  )}
                </div>
              </div>
              {activeItem.badge && (
                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-[#ff5a1f]/15 text-[#ff5a1f]">
                  {activeItem.badge}
                </span>
              )}
            </div>

            <div className="w-full">{activeItem.content}</div>
          </div>

          {/* Stepper Footer Navigation */}
          {!hideFooter && (
            <div className="flex items-center justify-between gap-3 pt-5 mt-5 border-t border-slate-200/80 dark:border-white/10">
              <button
                type="button"
                onClick={handleBack}
                disabled={activeStep === 0 || loading}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeStep === 0
                    ? 'opacity-40 cursor-not-allowed text-slate-400 bg-slate-100 dark:bg-slate-800/50'
                    : isDark
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                <span>{backButtonText}</span>
              </button>

              <div className="flex items-center gap-1.5">
                {steps.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Go to step ${i + 1}`}
                    onClick={() => allowStepClick && goTo(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === activeStep
                        ? 'w-6 bg-[#ff5a1f]'
                        : i < activeStep
                        ? 'w-2 bg-emerald-500'
                        : 'w-2 bg-slate-300 dark:bg-slate-700'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleNext}
                disabled={loading}
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#ff5a1f] to-[#ff7b3a] hover:brightness-110 text-white text-xs font-extrabold shadow-[0_8px_24px_rgba(255,90,31,0.35)] transition-all flex items-center gap-1.5 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <span>{isLastStep ? completeButtonText : nextButtonText}</span>
                    <span className="material-symbols-outlined text-[16px]">
                      {isLastStep ? 'verified' : 'arrow_forward'}
                    </span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
