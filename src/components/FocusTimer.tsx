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
  const clamped = Math.min(100, Math.max(0, progress));
  const totalMin = Math.max(1, Math.round(totalSeconds / 60));

  if (variant === 'inline') {
    return (
      <div className="w-full border-t border-[var(--border)] pt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Presets + live readout */}
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-[12px] font-medium text-[var(--ink-muted)]">
              Timer
            </span>
            <div className="flex items-center gap-2.5" role="group" aria-label="Timer presets">
              {QUICK_TIMER_MINUTES.map((min) => {
                const active = totalMin === min;
                return (
                  <button
                    key={min}
                    type="button"
                    onClick={() => onSelectMinutes(min)}
                    aria-pressed={active}
                    className={`font-mono-meta cursor-pointer border-b pb-0.5 text-[12px] tabular-nums transition-colors ${
                      active
                        ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                        : 'border-transparent text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {min}m
                  </button>
                );
              })}
            </div>
            <span
              className={`font-mono-meta text-[17px] font-medium tabular-nums tracking-tight ${
                isFinished ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
              }`}
            >
              {isFinished ? 'Done' : formatTime(remainingSeconds)}
            </span>
          </div>

          {/* Crisp flat studio controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleRun}
              className="flex h-8 cursor-pointer items-center gap-1.5 rounded-[3px] bg-[var(--accent)] px-3.5 text-[12px] font-medium text-[var(--accent-ink)] transition-opacity hover:opacity-90"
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
              className={`flex h-8 cursor-pointer items-center gap-1 rounded-[3px] border px-3 text-[12px] font-medium transition-colors ${
                isFinished
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-strong)] text-[var(--ink)] hover:border-[var(--ink)]'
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
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute end chime' : 'Enable end chime'}
              title={soundEnabled ? 'Chime on' : 'Chime muted'}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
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
                className="flex h-8 cursor-pointer items-center gap-1 border-b border-transparent px-1.5 text-[12px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
              >
                <Maximize2 className="h-3 w-3" />
                <span>Focus</span>
              </button>
            )}
          </div>
        </div>

        {/* Graduated studio ruler track with sliding pine marker */}
        <div className="mt-4">
          <div className="ruler-track">
            <div
              className="absolute bottom-0 left-0 h-[2px] bg-[var(--accent)] transition-[width] duration-700 ease-linear"
              style={{ width: `${clamped}%` }}
            />
            <div
              className="absolute -bottom-[1px] h-3.5 w-[2px] -translate-x-1/2 bg-[var(--accent)] transition-[left] duration-700 ease-linear"
              style={{ left: `${clamped}%` }}
            />
          </div>
          <div className="font-mono-meta mt-1 flex justify-between text-[11px] tabular-nums text-[var(--ink-muted)]">
            <span>0</span>
            <span>{Math.round(totalMin / 2)}m</span>
            <span>{totalMin}m</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <div className="flex items-center gap-4">
        <span
          className={`font-mono-meta text-4xl font-medium tabular-nums tracking-tight transition-colors ${
            isFinished ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
          }`}
        >
          {isFinished ? 'Done' : formatTime(remainingSeconds)}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleRun}
            aria-label={isRunning ? 'Pause timer' : 'Start timer'}
            title={isRunning ? 'Pause timer (T)' : 'Start timer (T)'}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[3px] border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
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
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute end chime' : 'Enable end chime'}
            title={soundEnabled ? 'Chime on' : 'Chime muted'}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      <div className="w-full max-w-[280px]">
        <div className="ruler-track">
          <div
            className="absolute bottom-0 left-0 h-[2px] bg-[var(--accent)] transition-[width] duration-700 ease-linear"
            style={{ width: `${clamped}%` }}
          />
          <div
            className="absolute -bottom-[1px] h-3.5 w-[2px] -translate-x-1/2 bg-[var(--accent)] transition-[left] duration-700 ease-linear"
            style={{ left: `${clamped}%` }}
          />
        </div>
        <div className="font-mono-meta mt-1 flex justify-between text-[11px] tabular-nums text-[var(--ink-muted)]">
          <span>0</span>
          <span>{totalMin}m</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center gap-2">
          {QUICK_TIMER_MINUTES.map((min) => {
            const active = totalMin === min;
            return (
              <button
                key={min}
                type="button"
                onClick={() => onSelectMinutes(min)}
                aria-pressed={active}
                className={`font-mono-meta cursor-pointer border-b pb-0.5 text-[12px] tabular-nums transition-colors ${
                  active
                    ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                    : 'border-transparent text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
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
          className="flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-[var(--accent)] px-4 py-1.5 text-[12px] font-medium text-[var(--accent-ink)] transition-opacity hover:opacity-90"
        >
          <Check className="h-3.5 w-3.5" />
          <span>Done, log sketch</span>
        </button>
      </div>
    </div>
  );
}
