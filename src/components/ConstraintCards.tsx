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
    setTimeout(() => setSpinningSlot((s) => (s === slot ? null : s)), 260);
  };

  const slots: Array<{ key: Exclude<RerollSlot, 'palette'>; label: string }> = [
    { key: 'subject', label: INTENT_META[prompt.intent].cardLabel },
    { key: 'style', label: 'Style direction' },
    { key: 'constraint', label: 'Constraint' },
  ];

  return (
    <div className="mt-8 w-full border-t border-[var(--border)]">
      {/* Shoji-ruled single 3-column ledger (zero nested rounded boxes) */}
      <div className="grid grid-cols-1 divide-y divide-[var(--border)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {slots.map(({ key, label }) => {
          const isLocked = locks[key];
          return (
            <div
              key={key}
              className={`group flex flex-col justify-between py-4 transition-colors duration-150 sm:px-5 sm:first:pl-0 sm:last:pr-0 ${
                isLocked ? 'bg-[var(--accent-soft)] px-3 sm:px-5 sm:first:pl-3 sm:last:pr-3' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-medium text-[var(--ink-muted)]">
                    {label}
                  </span>
                  {isLocked && (
                    <span className="h-2 w-2 rounded-[1px] bg-[var(--accent)]" aria-hidden="true" />
                  )}
                </div>
                <p className="mt-1.5 text-pretty text-[14px] leading-[1.48] text-[var(--ink)]">
                  {prompt[key]}
                </p>
              </div>

              {!focusMode && (
                <div
                  className={`mt-3.5 flex items-center gap-3 text-[12px] transition-opacity ${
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
                    className={`inline-flex cursor-pointer items-center gap-1 border-b pb-0.5 font-medium transition-colors ${
                      isLocked
                        ? 'border-[var(--accent)] text-[var(--accent)]'
                        : 'border-transparent text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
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
                    className="ml-auto inline-flex cursor-pointer items-center gap-1 border-b border-transparent pb-0.5 font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                  >
                    <RefreshCw
                      className={`h-3 w-3 transition-transform duration-200 ${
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

      {/* Rectangular gouache paint-chip palette strip */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] py-4 transition-colors duration-150 ${
          locks.palette ? 'bg-[var(--accent-soft)] px-3' : ''
        }`}
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-stretch gap-1.5">
            {prompt.palette.colors.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => handleSwatch(hex)}
                title={`Copy ${hex}`}
                className="group relative flex flex-col items-start cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface-elevated)]"
              >
                <span
                  className="relative block h-7 w-12 rounded-[2px] border border-[var(--border-strong)]"
                  style={{ backgroundColor: hex }}
                >
                  {copiedHex === hex ? (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition-[background-color,opacity] group-hover:bg-black/30 group-hover:opacity-100">
                      <Copy className="h-2.5 w-2.5" />
                    </span>
                  )}
                </span>
                <span className="font-mono-meta mt-1 text-[11px] tabular-nums text-[var(--ink-muted)]">
                  {hex.toLowerCase()}
                </span>
              </button>
            ))}
          </div>
          <div className="self-start pt-0.5 leading-tight">
            <span className="block text-[12px] text-[var(--ink-muted)]">Palette</span>
            <span className="font-serif-display text-[15px] text-[var(--ink)]">
              {prompt.palette.name}
            </span>
          </div>
        </div>

        {!focusMode && (
          <div className="flex items-center gap-3 text-[12px]">
            <button
              type="button"
              onClick={() => onToggleLock('palette')}
              title={locks.palette ? 'Unlock palette' : 'Lock palette'}
              className={`inline-flex cursor-pointer items-center gap-1 border-b pb-0.5 font-medium transition-colors ${
                locks.palette
                  ? 'border-[var(--accent)] text-[var(--accent)]'
                  : 'border-transparent text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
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
              className="inline-flex cursor-pointer items-center gap-1 border-b border-transparent pb-0.5 font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
            >
              <RefreshCw
                className={`h-3 w-3 transition-transform duration-200 ${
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
