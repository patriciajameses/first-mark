import { useState } from 'react';
import { ArrowLeft, ArrowRight, Brush, Compass, Feather, Layers, Monitor, Palette, Sparkles, Timer } from 'lucide-react';
import type { Intent, TimeEnergy, ToolMedium, UserPreferences } from '../types';
import { INTENT_META, TIME_META, TOOL_META } from '../data/prompts';

interface OnboardingFlowProps {
  initial?: UserPreferences | null;
  onComplete: (prefs: UserPreferences) => void;
  onCancel?: () => void;
}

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
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-6 py-10 sm:py-16">
      {/* Progress dots */}
      <div className="mb-8 flex items-center gap-2">
        {[0, 1, 2].map((idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => idx <= step && setStep(idx as 0 | 1 | 2)}
            aria-label={`Step ${idx + 1} of 3`}
            className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${
              idx === step
                ? 'w-7 bg-[var(--accent)]'
                : idx < step
                  ? 'w-3 cursor-pointer bg-[var(--ink-secondary)]'
                  : 'w-3 bg-[var(--border-strong)]'
            }`}
          />
        ))}
      </div>

      <div key={step} className="animate-prompt-reveal w-full text-center">
        <span className="font-mono-meta text-[11px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
          Step {step + 1} of 3
        </span>

        {step === 0 && (
          <>
            <h1 className="font-serif-display mt-3 text-balance text-[30px] leading-[1.2] tracking-[-0.015em] text-[var(--ink)] sm:text-[38px]">
              Why are you here?
            </h1>
            <p className="mt-2.5 text-pretty text-[14px] text-[var(--ink-secondary)]">
              Just pick the mood — we’ll give you one clear card to start.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {(['practice', 'piece'] as Intent[]).map((key) => {
                const selected = intent === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectIntent(key)}
                    className={`group flex cursor-pointer flex-col items-start rounded-2xl border p-6 text-left transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] ${
                      selected
                        ? 'border-[var(--border-strong)] bg-[var(--surface-elevated)]'
                        : 'border-[var(--border)] bg-[var(--surface)]'
                    }`}
                    style={{ boxShadow: 'var(--shadow-card)' }}
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                      {key === 'practice' ? (
                        <Compass className="h-5 w-5" />
                      ) : (
                        <Sparkles className="h-5 w-5" />
                      )}
                    </span>
                    <span className="font-serif-display mt-4 text-[21px] text-[var(--ink)]">
                      {INTENT_META[key].label}
                    </span>
                    <span className="mt-1.5 text-[13px] leading-snug text-[var(--ink-secondary)]">
                      {INTENT_META[key].subtitle}
                    </span>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] transition-colors group-hover:text-[var(--accent)]">
                      Choose <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h1 className="font-serif-display mt-3 text-balance text-[30px] leading-[1.2] tracking-[-0.015em] text-[var(--ink)] sm:text-[38px]">
              How much energy or time?
            </h1>
            <p className="mt-2.5 text-pretty text-[14px] text-[var(--ink-secondary)]">
              We’ll pair your prompt with a matching “just start” timer.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-3">
              {(['10m', '30m', '60m'] as TimeEnergy[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectTime(key)}
                  className="group flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] px-6 py-4 text-left transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]"
                  style={{ boxShadow: 'var(--shadow-card)' }}
                >
                  <div className="flex items-center gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                      {key === '10m' ? (
                        <Feather className="h-4.5 w-4.5" />
                      ) : key === '30m' ? (
                        <Timer className="h-4.5 w-4.5" />
                      ) : (
                        <Layers className="h-4.5 w-4.5" />
                      )}
                    </span>
                    <div>
                      <span className="font-serif-display block text-[20px] leading-tight text-[var(--ink)]">
                        {TIME_META[key].label}
                      </span>
                      <span className="text-[12.5px] text-[var(--ink-secondary)]">
                        {TIME_META[key].subtitle}
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="font-serif-display mt-3 text-balance text-[30px] leading-[1.2] tracking-[-0.015em] text-[var(--ink)] sm:text-[38px]">
              What’s within reach?
            </h1>
            <p className="mt-2.5 text-pretty text-[14px] text-[var(--ink-secondary)]">
              Constraints will match the actual tools on your desk.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(['pencil', 'digital', 'paint', 'nearby'] as ToolMedium[]).map(
                (key) => {
                  const Icon =
                    key === 'pencil'
                      ? Brush
                      : key === 'digital'
                        ? Monitor
                        : key === 'paint'
                          ? Palette
                          : Feather;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleSelectTool(key)}
                      className="group flex cursor-pointer flex-col items-start rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5 text-left transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]"
                      style={{ boxShadow: 'var(--shadow-card)' }}
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-serif-display mt-3.5 text-[18px] leading-snug text-[var(--ink)]">
                        {TOOL_META[key].label}
                      </span>
                      <span className="mt-1 text-[12px] leading-snug text-[var(--ink-secondary)]">
                        {TOOL_META[key].subtitle}
                      </span>
                    </button>
                  );
                }
              )}
            </div>
          </>
        )}
      </div>

      {/* Subtle back / cancel footer */}
      <div className="mt-8 flex items-center gap-4">
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep((s) => (s - 1) as 0 | 1)}
            className="flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </button>
        )}
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-full px-3 py-1.5 text-xs text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            Return to prompt
          </button>
        )}
      </div>
    </div>
  );
}
