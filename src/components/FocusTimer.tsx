import { Play, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';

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
  compact?: boolean;
}

const PRESETS = [10, 30, 60];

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
  compact = false,
}: FocusTimerProps) {
  const progress =
    totalSeconds > 0 ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100 : 0;

  return (
    <div
      className={`flex flex-col items-center gap-3 ${
        compact ? 'w-full max-w-xs' : 'w-full'
      }`}
    >
      <div className="flex items-center gap-3">
        <span
          className={`font-mono-meta tabular-nums tracking-tight transition-colors ${
            compact ? 'text-2xl' : 'text-xl'
          } ${isFinished ? 'text-[var(--accent)]' : 'text-[var(--ink)]'}`}
        >
          {isFinished ? 'Done' : formatTime(remainingSeconds)}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleRun}
            aria-label={isRunning ? 'Pause timer' : 'Start timer'}
            title={isRunning ? 'Pause timer (T)' : 'Start timer (T)'}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            {isRunning ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="ml-0.5 h-3.5 w-3.5" />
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

      <div className="h-[2px] w-full max-w-[220px] overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-all duration-700 ease-linear"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>

      <div className="flex items-center gap-1">
        {PRESETS.map((min) => {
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
    </div>
  );
}
