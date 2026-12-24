import { ArrowUpRight, Check, Heart, RotateCcw, ThumbsDown, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ArtPrompt, SavedPrompt, TasteProfile, VibeTag } from '../types';
import { ALL_VIBES, INTENT_META, TIME_META } from '../data/prompts';

interface SavedDrawerProps {
  open: boolean;
  initialTab?: 'saved' | 'taste';
  items: SavedPrompt[];
  taste: TasteProfile;
  onClose: () => void;
  onLoadPrompt: (prompt: ArtPrompt) => void;
  onToggleDone: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
  onRemove: (id: string) => void;
  onToggleVibeLike: (vibe: VibeTag) => void;
  onToggleVibeSkip: (vibe: VibeTag) => void;
  onResetTaste: () => void;
}

export function SavedDrawer({
  open,
  initialTab = 'saved',
  items,
  taste,
  onClose,
  onLoadPrompt,
  onToggleDone,
  onUpdateNote,
  onRemove,
  onToggleVibeLike,
  onToggleVibeSkip,
  onResetTaste,
}: SavedDrawerProps) {
  const [tab, setTab] = useState<'saved' | 'taste'>(initialTab);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  if (!open) return null;

  const doneCount = items.filter((i) => i.done).length;
  const activeTab = tab;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/25 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Saved prompts and taste profile"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--border)] bg-[var(--surface)] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
          <div className="flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] p-1">
            <button
              type="button"
              onClick={() => setTab('saved')}
              className={`cursor-pointer rounded-full px-3.5 py-1 text-[12.5px] font-medium transition-colors ${
                activeTab === 'saved'
                  ? 'bg-[var(--surface-elevated)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              Saved{items.length > 0 ? ` (${items.length})` : ''}
            </button>
            <button
              type="button"
              onClick={() => setTab('taste')}
              className={`cursor-pointer rounded-full px-3.5 py-1 text-[12.5px] font-medium transition-colors ${
                activeTab === 'taste'
                  ? 'bg-[var(--surface-elevated)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              Your taste
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {activeTab === 'saved' ? (
            items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="font-serif-display text-lg text-[var(--ink-secondary)]">
                  Your shelf is quiet.
                </p>
                <p className="mt-2 max-w-[260px] text-xs leading-relaxed text-[var(--ink-muted)]">
                  Save any prompt that sparks curiosity — we’ll also learn your favorite vibes from what you keep.
                </p>
              </div>
            ) : (
              <>
                <p className="mb-4 text-xs text-[var(--ink-muted)]">
                  {items.length} saved · {doneCount} made
                </p>
                <ul className="space-y-4">
                  {items.map((item) => (
                    <li
                      key={item.prompt.id}
                      className={`rounded-2xl border p-4 transition-colors ${
                        item.done
                          ? 'border-[var(--border)] bg-[var(--bg)]/50 opacity-75'
                          : 'border-[var(--border)] bg-[var(--surface-elevated)]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-mono-meta text-[10px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                          {INTENT_META[item.prompt.intent].label} ·{' '}
                          {TIME_META[item.prompt.time].shortLabel} · {item.prompt.vibe}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onToggleDone(item.prompt.id)}
                            title={item.done ? 'Mark as unfinished' : 'Mark as made'}
                            className={`flex h-7 cursor-pointer items-center gap-1 rounded-full px-2 text-[11px] transition-colors ${
                              item.done
                                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                                : 'text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]'
                            }`}
                          >
                            <Check className="h-3 w-3" />
                            <span>{item.done ? 'Made' : 'Mark'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemove(item.prompt.id)}
                            title="Remove saved prompt"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <p
                        className={`font-serif-display mt-2 text-[17px] leading-snug text-[var(--ink)] ${
                          item.done ? 'line-through decoration-[var(--ink-muted)]/60' : ''
                        }`}
                      >
                        {item.prompt.sentence}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {item.prompt.palette.colors.map((hex) => (
                            <span
                              key={hex}
                              className="h-3.5 w-3.5 rounded-full border border-[var(--border-strong)]"
                              style={{ backgroundColor: hex }}
                              title={hex}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onLoadPrompt(item.prompt);
                            onClose();
                          }}
                          className="flex cursor-pointer items-center gap-1 text-xs text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent)]"
                        >
                          <span>Open</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <input
                        type="text"
                        value={item.note}
                        onChange={(e) => onUpdateNote(item.prompt.id, e.target.value)}
                        placeholder="Add a tiny note or sketchbook page..."
                        className="mt-3 w-full rounded-lg border border-transparent bg-[var(--bg)]/70 px-3 py-1.5 text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:border-[var(--border-strong)] focus:outline-none"
                      />
                    </li>
                  ))}
                </ul>
              </>
            )
          ) : (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif-display text-xl text-[var(--ink)]">
                  Your taste profile
                </h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                  Everything stays privately in your browser. Boost vibes you love and hide the ones that leave you cold.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] py-3">
                  <span className="font-mono-meta block text-lg text-[var(--ink)]">
                    {taste.likedCount}
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)]">Liked</span>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] py-3">
                  <span className="font-mono-meta block text-lg text-[var(--ink)]">
                    {doneCount}
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)]">Made</span>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] py-3">
                  <span className="font-mono-meta block text-lg text-[var(--ink)]">
                    {taste.skippedVibes.length}
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)]">Hidden</span>
                </div>
              </div>

              <div>
                <span className="font-mono-meta block text-[10px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                  Vibes · tap to boost or hide
                </span>
                <ul className="mt-3 space-y-2">
                  {ALL_VIBES.map((vibe) => {
                    const score = taste.likedVibes[vibe] ?? 0;
                    const isSkipped = taste.skippedVibes.includes(vibe);
                    return (
                      <li
                        key={vibe}
                        className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[13.5px] ${
                              isSkipped
                                ? 'text-[var(--ink-muted)] line-through'
                                : 'text-[var(--ink)]'
                            }`}
                          >
                            {vibe}
                          </span>
                          {score > 0 && !isSkipped && (
                            <span className="font-mono-meta rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] text-[var(--accent)]">
                              +{score}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onToggleVibeLike(vibe)}
                            title={score > 0 ? `Remove boost for ${vibe}` : `Show more ${vibe}`}
                            className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors ${
                              score > 0 && !isSkipped
                                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                                : 'text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]'
                            }`}
                          >
                            <Heart
                              className="h-3.5 w-3.5"
                              fill={score > 0 && !isSkipped ? 'currentColor' : 'none'}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleVibeSkip(vibe)}
                            title={isSkipped ? `Show ${vibe} again` : `Hide ${vibe} prompts`}
                            className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors ${
                              isSkipped
                                ? 'bg-[var(--ink)] text-[var(--bg)]'
                                : 'text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]'
                            }`}
                          >
                            <ThumbsDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {(taste.likedCount > 0 ||
                taste.skippedVibes.length > 0 ||
                taste.skippedPrompts.length > 0 ||
                Object.keys(taste.likedVibes).length > 0) && (
                <button
                  type="button"
                  onClick={onResetTaste}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] px-4 py-2.5 text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset taste profile</span>
                </button>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
