import { Check, Copy, Lock, RefreshCw, Unlock } from 'lucide-react';
import { useState } from 'react';
import type { ArtPrompt, LockState, RerollSlot } from '../types';
import { INTENT_META } from '../data/prompts';

interface ConstraintCardsProps {
  prompt: ArtPrompt;
  locks: LockState;
  onToggleLock: (key: RerollSlot) => void;
  onRerollSlot: (slot: RerollSlot) => void;
  onCopyHex: (hex: string) => void;
  focusMode?: boolean;
}

export function ConstraintCards({
  prompt,
  locks,
  onToggleLock,
  onRerollSlot,
  onCopyHex,
  focusMode = false,
}: ConstraintCardsProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [spinningSlot, setSpinningSlot] = useState<RerollSlot | null>(null);

  const handleSwatch = (hex: string) => {
    onCopyHex(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex((curr) => (curr === hex ? null : curr)), 1200);
  };

  const handleReroll = (slot: RerollSlot) => {
    setSpinningSlot(slot);
    onRerollSlot(slot);
    setTimeout(() => setSpinningSlot((s) => (s === slot ? null : s)), 350);
  };

  const slots: Array<{ key: Exclude<RerollSlot, 'palette'>; label: string }> = [
    { key: 'subject', label: INTENT_META[prompt.intent].cardLabel },
    { key: 'style', label: 'Style direction' },
    { key: 'constraint', label: 'Mini constraint' },
  ];

  return (
    <div className="mt-7 w-full border-t border-[var(--border)] pt-5">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {slots.map(({ key, label }) => {
          const isLocked = locks[key];
          const isConstraint = key === 'constraint';
          return (
            <div
              key={key}
              className={`group flex flex-col justify-between rounded-xl border px-3.5 py-3 text-left transition-[background-color,border-color,color] duration-200 ${
                isLocked
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : isConstraint
                    ? 'border-[var(--border-strong)] bg-[var(--bg)]/80'
                    : 'border-[var(--border)] bg-[var(--bg)]/50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1.5">
                  <span className="font-mono-meta text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                    {label}
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] leading-snug text-[var(--ink)]">
                  {prompt[key]}
                </p>
              </div>

              {!focusMode && (
                <div
                  className={`mt-3 flex items-center gap-1 border-t border-[var(--border)]/60 pt-2 transition-opacity ${
                    isLocked
                      ? 'opacity-100'
                      : 'opacity-100 [@media(hover:hover)]:opacity-55 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleLock(key)}
                    aria-label={
                      isLocked
                        ? `Unlock ${label.toLowerCase()}`
                        : `Lock ${label.toLowerCase()}`
                    }
                    className={`flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                      isLocked
                        ? 'bg-[var(--accent)]/15 text-[var(--accent)]'
                        : 'text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {isLocked ? (
                      <>
                        <Lock className="h-3 w-3" />
                        <span>Locked</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="h-3 w-3" />
                        <span>Lock</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleReroll(key)}
                    aria-label={`Swap ${label.toLowerCase()} only`}
                    title={`Swap just the ${label.toLowerCase()}`}
                    className="ml-auto flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
                  >
                    <RefreshCw
                      className={`h-3 w-3 transition-transform duration-300 ${
                        spinningSlot === key ? 'rotate-180' : ''
                      }`}
                    />
                    <span>Swap</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Palette strip with hex copy, Lock & Swap */}
      <div
        className={`mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-[background-color,border-color,color] duration-200 ${
          locks.palette
            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
            : 'border-[var(--border)] bg-[var(--bg)]/50'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            {prompt.palette.colors.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => handleSwatch(hex)}
                title={`Copy ${hex}`}
                className="group relative h-6 w-6 cursor-pointer rounded-full border border-[var(--border-strong)] transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-elevated)]"
                style={{ backgroundColor: hex }}
              >
                <span className="sr-only">Copy {hex}</span>
                {copiedHex === hex ? (
                  <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 text-white">
                    <Check className="h-3 w-3" />
                  </span>
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/0 text-white opacity-0 transition-[background-color,opacity] group-hover:bg-black/30 group-hover:opacity-100">
                    <Copy className="h-2.5 w-2.5" />
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="leading-tight">
            <span className="font-mono-meta block text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
              Palette · {prompt.palette.name}
            </span>
            <span className="font-mono-meta text-[11px] text-[var(--ink-secondary)]">
              {prompt.palette.colors.join('  ')}
            </span>
          </div>
        </div>

        {!focusMode && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleLock('palette')}
              title={locks.palette ? 'Unlock palette' : 'Lock palette'}
              className={`flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-[11px] font-medium transition-colors ${
                locks.palette
                  ? 'bg-[var(--accent)]/15 text-[var(--accent)]'
                  : 'text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]'
              }`}
            >
              {locks.palette ? (
                <>
                  <Lock className="h-3 w-3" />
                  <span>Locked</span>
                </>
              ) : (
                <>
                  <Unlock className="h-3 w-3" />
                  <span>Lock</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleReroll('palette')}
              aria-label="Swap palette only"
              title="Swap just the palette"
              className="flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-[11px] font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
            >
              <RefreshCw
                className={`h-3 w-3 transition-transform duration-300 ${
                  spinningSlot === 'palette' ? 'rotate-180' : ''
                }`}
              />
              <span>Swap</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
