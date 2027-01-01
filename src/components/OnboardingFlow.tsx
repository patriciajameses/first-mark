import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import type { Intent, TimeEnergy, ToolMedium, UserPreferences } from '../types';
import { INTENT_META, TIME_META, TOOL_META } from '../data/prompts';

interface OnboardingFlowProps {
  initial?: UserPreferences | null;
  onComplete: (prefs: UserPreferences) => void;
  onCancel?: () => void;
}

const ROMAN = ['I', 'II', 'III'] as const;

export function OnboardingFlow({
  initial,
  onComplete,
  onCancel,
}: OnboardingFlowProps) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [intent, setIntent] = useState<Intent>(initial?.intent ?? 'practice');
  const [time, setTime] = useState<TimeEnergy>(initial?.time ?? '10m');

  const handleSelectIntent = (val: Intent) => {
    setIntent(val);
    setStep(1);
  };

  const handleSelectTime = (val: TimeEnergy) => {
    setTime(val);
    setStep(2);
  };

  const handleSelectTool = (val: ToolMedium) => {
    onComplete({ intent, time, tool: val });
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col px-6 py-10 sm:py-16">
      {/* Quiet typographic step header (I / II / III) */}
      <div className="mb-6 flex items-center gap-4 border-b border-[var(--border)] pb-3">
        {ROMAN.map((num, idx) => (
          <button
            key={num}
            type="button"
            disabled={idx > step}
            onClick={() => idx <= step && setStep(idx as 0 | 1 | 2)}
            aria-label={`Step ${idx + 1} of 3`}
            className={`font-serif-display text-[14px] transition-colors ${
              idx === step
                ? 'border-b border-[var(--accent)] pb-0.5 font-medium text-[var(--ink)]'
                : idx < step
                  ? 'cursor-pointer text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  : 'text-[var(--ink-muted)]/60'
            }`}
          >
            {num}
          </button>
        ))}
        <span className="ml-auto font-mono-meta text-[12px] tabular-nums text-[var(--ink-muted)]">
          {step + 1} / 3
        </span>
      </div>

      <div key={step} className="animate-prompt-reveal folio-sheet reg-marks w-full p-6 sm:p-10">
        {step === 0 && (
          <>
            <h1 className="font-serif-display text-balance text-[28px] leading-[1.2] tracking-[-0.015em] text-[var(--ink)] sm:text-[36px]">
              What are you sitting down to do?
            </h1>
            <p className="mt-2 max-w-[54ch] text-pretty text-[14px] leading-[1.55] text-[var(--ink-secondary)]">
              Pick one. You can change this anytime.
            </p>

            <div className="mt-7 divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
              {(['practice', 'piece'] as Intent[]).map((key, idx) => {
                const selected = intent === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectIntent(key)}
                    className={`group flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left transition-colors hover:bg-[var(--accent-soft)]/70 sm:px-3 ${
                      selected ? 'bg-[var(--accent-soft)]/50' : ''
                    }`}
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono-meta text-[12px] tabular-nums text-[var(--ink-muted)]">
                        0{idx + 1}
                      </span>
                      <div>
                        <span className="font-serif-display block text-[21px] leading-[1.25] text-[var(--ink)]">
                          {INTENT_META[key].label}
                        </span>
                        <span className="mt-1 block text-[13px] leading-[1.45] text-[var(--ink-secondary)]">
                          {INTENT_META[key].subtitle}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-colors group-hover:text-[var(--accent)]" />
                  </button>
                );
              })}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h1 className="font-serif-display text-balance text-[28px] leading-[1.2] tracking-[-0.015em] text-[var(--ink)] sm:text-[36px]">
              How much time do you have?
            </h1>
            <p className="mt-2 max-w-[54ch] text-pretty text-[14px] leading-[1.55] text-[var(--ink-secondary)]">
              Sets the default timer for each session.
            </p>

            <div className="mt-7 divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
              {(['10m', '30m', '60m'] as TimeEnergy[]).map((key, idx) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectTime(key)}
                  className="group flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition-colors hover:bg-[var(--accent-soft)]/70 sm:px-3"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono-meta text-[12px] tabular-nums text-[var(--ink-muted)]">
                      0{idx + 1}
                    </span>
                    <div>
                      <span className="font-serif-display block text-[20px] leading-[1.25] text-[var(--ink)]">
                        {TIME_META[key].label}
                      </span>
                      <span className="mt-0.5 block text-[13px] text-[var(--ink-secondary)]">
                        {TIME_META[key].subtitle}
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-colors group-hover:text-[var(--accent)]" />
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="font-serif-display text-balance text-[28px] leading-[1.2] tracking-[-0.015em] text-[var(--ink)] sm:text-[36px]">
              What are you working with?
            </h1>
            <p className="mt-2 max-w-[54ch] text-pretty text-[14px] leading-[1.55] text-[var(--ink-secondary)]">
              Prompts only ask for tools you have out.
            </p>

            <div className="mt-7 grid grid-cols-1 divide-y divide-[var(--border)] border-t border-b border-[var(--border)] sm:grid-cols-2 sm:divide-x">
              {(['pencil', 'digital', 'paint', 'nearby'] as ToolMedium[]).map(
                (key, idx) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectTool(key)}
                    className="group flex cursor-pointer flex-col items-start py-5 text-left transition-colors hover:bg-[var(--accent-soft)]/70 sm:px-4"
                  >
                    <span className="font-mono-meta text-[12px] tabular-nums text-[var(--ink-muted)]">
                      0{idx + 1}
                    </span>
                    <span className="font-serif-display mt-1.5 text-[19px] leading-[1.25] text-[var(--ink)]">
                      {TOOL_META[key].label}
                    </span>
                    <span className="mt-1 text-[13px] leading-[1.45] text-[var(--ink-secondary)]">
                      {TOOL_META[key].subtitle}
                    </span>
                  </button>
                )
              )}
            </div>
          </>
        )}
      </div>

      {/* Quiet back / return links */}
      <div className="mt-6 flex items-center gap-5 text-[13px]">
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep((s) => (s - 1) as 0 | 1)}
            className="inline-flex cursor-pointer items-center gap-1.5 border-b border-transparent pb-0.5 text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </button>
        )}
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer border-b border-transparent pb-0.5 text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
          >
            Return to prompt
          </button>
        )}
      </div>
    </div>
  );
}
