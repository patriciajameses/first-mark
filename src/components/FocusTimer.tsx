import { Check, Maximize2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { QUICK_TIMER_MINUTES } from '../data/prompts';

interface FocusTimerProps {
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  isFinished: boolean;
  soundEnabled: boolean;
  onToggleRun: () => void;
  onReset: () => void;
  onSelectMinutes: (minutes: number) => void;
  onToggleSound: () => void;
  onDone: () => void;
  onExpandFocus?: () => void;
  variant?: 'inline' | 'focus';
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function FocusTimer({
  totalSeconds,
  remainingSeconds,
  isRunning,
  isFinished,
  soundEnabled,
  onToggleRun,
  onReset,
  onSelectMinutes,
  onToggleSound,
  onDone,
  onExpandFocus,
  variant = 'focus',
}: FocusTimerProps) {
  const progress =
    totalSeconds > 0 ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100 : 0;

  if (variant === 'inline') {
    return (
      <div className="mt-5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)]/55 px-3.5 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Presets + live readout */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono-meta text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
              Timer
            </span>
            <div className="flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] p-0.5">
              {QUICK_TIMER_MINUTES.map((min) => {
                const active = Math.round(totalSeconds / 60) === min;
                return (
                  <button
                    key={min}
                    type="button"
                    onClick={() => onSelectMinutes(min)}
                    className={`font-mono-meta cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] transition-colors ${
                      active
                        ? 'bg-[var(--ink)] text-[var(--bg)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {min}m
                  </button>
                );
              })}
            </div>
            <span
              className={`font-mono-meta text-[15px] font-medium tabular-nums ${
                isFinished ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
              }`}
            >
              {isFinished ? 'Done!' : formatTime(remainingSeconds)}
            </span>
          </div>

          {/* Controls right on the card */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleRun}
              className="flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--ink)] px-3.5 text-[12px] font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
            >
              {isRunning ? (
                <>
                  <Pause className="h-3 w-3" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="ml-0.5 h-3 w-3" />
                  <span>{isFinished ? 'Again' : remainingSeconds < totalSeconds ? 'Resume' : 'Start'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onDone}
              title="Finish and log what you practiced"
              className={`flex h-8 cursor-pointer items-center gap-1 rounded-full border px-3 text-[12px] font-medium transition-colors ${
                isFinished
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-strong)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
              }`}
            >
              <Check className="h-3 w-3" />
              <span>Done</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              aria-label="Reset timer"
              title="Reset timer"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute end chime' : 'Enable end chime'}
              title={soundEnabled ? 'Chime on' : 'Chime muted'}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
            </button>

            {onExpandFocus && (
              <button
                type="button"
                onClick={onExpandFocus}
                aria-label="Open distraction-free focus mode"
                title="Focus mode (F)"
                className="flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[var(--border)] px-2.5 text-[11.5px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
              >
                <Maximize2 className="h-3 w-3" />
                <span>Focus</span>
              </button>
            )}
          </div>
        </div>

        {/* Hairline progress bar */}
        <div className="mt-2.5 h-[2px] w-full overflow-hidden rounded-full bg-[var(--border)]">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-700 ease-linear"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3.5">
      <div className="flex items-center gap-3">
        <span
          className={`font-mono-meta text-3xl tabular-nums tracking-tight transition-colors ${
            isFinished ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
          }`}
        >
          {isFinished ? 'Done!' : formatTime(remainingSeconds)}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleRun}
            aria-label={isRunning ? 'Pause timer' : 'Start timer'}
            title={isRunning ? 'Pause timer (T)' : 'Start timer (T)'}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            {isRunning ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="ml-0.5 h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onReset}
            aria-label="Reset timer"
            title="Reset timer"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute end chime' : 'Enable end chime'}
            title={soundEnabled ? 'Chime on' : 'Chime muted'}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      <div className="h-[2px] w-full max-w-[240px] overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-700 ease-linear"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="flex items-center gap-1">
          {QUICK_TIMER_MINUTES.map((min) => {
            const active = Math.round(totalSeconds / 60) === min;
            return (
              <button
                key={min}
                type="button"
                onClick={() => onSelectMinutes(min)}
                className={`font-mono-meta cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] transition-colors ${
                  active
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]'
                }`}
              >
                {min}m
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onDone}
          className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1 text-[12px] font-medium text-[var(--accent-ink)] transition-opacity hover:opacity-90"
        >
          <Check className="h-3.5 w-3.5" />
          <span>Done — log practice</span>
        </button>
      </div>
    </div>
  );
}
