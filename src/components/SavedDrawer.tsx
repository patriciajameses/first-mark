import { ArrowUpRight, Check, Heart, RotateCcw, ThumbsDown, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ArtPrompt, SavedPrompt, SketchbookLogEntry, TasteProfile, VibeTag } from '../types';
import { ALL_VIBES, INTENT_META, TIME_META } from '../data/prompts';

export type DrawerTab = 'saved' | 'log' | 'taste';

interface SavedDrawerProps {
  open: boolean;
  initialTab?: DrawerTab;
  items: SavedPrompt[];
  logEntries: SketchbookLogEntry[];
  taste: TasteProfile;
  onClose: () => void;
  onLoadPrompt: (prompt: ArtPrompt) => void;
  onToggleDone: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
  onRemove: (id: string) => void;
  onRemoveLogEntry: (id: string) => void;
  onToggleVibeLike: (vibe: VibeTag) => void;
  onToggleVibeSkip: (vibe: VibeTag) => void;
  onRestoreSkippedStyle: (style: string) => void;
  onResetTaste: () => void;
}

function formatLogDate(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
    }).format(new Date(timestamp));
  } catch {
    return '';
  }
}

export function SavedDrawer({
  open,
  initialTab = 'saved',
  items,
  logEntries,
  taste,
  onClose,
  onLoadPrompt,
  onToggleDone,
  onUpdateNote,
  onRemove,
  onRemoveLogEntry,
  onToggleVibeLike,
  onToggleVibeSkip,
  onRestoreSkippedStyle,
  onResetTaste,
}: SavedDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>(initialTab);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  const logStats = useMemo(() => {
    const totalMinutes = logEntries.reduce((sum, entry) => sum + entry.minutes, 0);
    const skillCounts: Record<string, number> = {};
    for (const entry of logEntries) {
      for (const skill of entry.skills) {
        skillCounts[skill] = (skillCounts[skill] ?? 0) + 1;
      }
    }
    const topSkills = Object.entries(skillCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
    return { totalMinutes, topSkills };
  }, [logEntries]);

  if (!open) return null;

  const doneCount = items.filter((i) => i.done).length;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/25 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Saved prompts, sketchbook log, and taste profile"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--border)] bg-[var(--surface)] shadow-2xl overscroll-contain"
      >
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <div className="flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] p-1">
            <button
              type="button"
              onClick={() => setTab('saved')}
              className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                tab === 'saved'
                  ? 'bg-[var(--surface-elevated)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              Saved{items.length > 0 ? ` (${items.length})` : ''}
            </button>
            <button
              type="button"
              onClick={() => setTab('log')}
              className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                tab === 'log'
                  ? 'bg-[var(--surface-elevated)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              Log{logEntries.length > 0 ? ` (${logEntries.length})` : ''}
            </button>
            <button
              type="button"
              onClick={() => setTab('taste')}
              className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                tab === 'taste'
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

        <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5">
          {tab === 'saved' && (
            items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="font-serif-display text-lg text-[var(--ink-secondary)]">
                  Your shelf is quiet.
                </p>
                <p className="mt-2 max-w-[260px] text-xs leading-relaxed text-[var(--ink-muted)]">
                  Tap Save on any prompt that sparks curiosity — we’ll also learn your favorite vibes and styles from what you keep.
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
                        <span className="font-mono-meta text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                          {INTENT_META[item.prompt.intent].cardLabel} ·{' '}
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
                        placeholder="Add a tiny note or sketchbook page…"
                        className="mt-3 w-full rounded-lg border border-transparent bg-[var(--bg)]/70 px-3 py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40 sm:text-xs"
                      />
                    </li>
                  ))}
                </ul>
              </>
            )
          )}

          {tab === 'log' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif-display text-xl text-[var(--ink)]">
                  My Sketchbook Log
                </h2>
                <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                  No likes or follower counts — just private proof that you’re practicing and growing.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-center">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] py-3">
                  <span className="font-mono-meta block text-lg tabular-nums text-[var(--ink)]">
                    {logEntries.length}
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)]">
                    {logEntries.length === 1 ? 'Session' : 'Sessions'}
                  </span>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] py-3">
                  <span className="font-mono-meta block text-lg tabular-nums text-[var(--ink)]">
                    {logStats.totalMinutes}m
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)]">Practiced</span>
                </div>
              </div>

              {logStats.topSkills.length > 0 && (
                <div>
                  <span className="font-mono-meta block text-[11px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                    Skills you’ve practiced
                  </span>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {logStats.topSkills.map(([skill, count]) => (
                      <span
                        key={skill}
                        className="rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 py-1 text-[11.5px] text-[var(--ink)]"
                      >
                        {skill}{' '}
                        <span className="font-mono-meta text-[11px] tabular-nums text-[var(--accent)]">
                          ×{count}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {logEntries.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border-strong)] px-5 py-8 text-center">
                  <p className="font-serif-display text-base text-[var(--ink-secondary)]">
                    No sessions logged yet.
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                    When your timer ends — or whenever you tap <strong className="font-medium text-[var(--ink)]">Done</strong> — record what you practiced here.
                  </p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {logEntries.map((entry) => (
                    <li
                      key={entry.id}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono-meta text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                          {formatLogDate(entry.completedAt)} · {entry.minutes}m ·{' '}
                          {INTENT_META[entry.intent].cardLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveLogEntry(entry.id)}
                          aria-label="Delete log entry"
                          title="Delete entry"
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)]"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>

                      <p className="font-serif-display mt-1.5 text-[16px] leading-snug text-[var(--ink)]">
                        {entry.sentence}
                      </p>

                      {entry.skills.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {entry.skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent)]"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}

                      {entry.note && (
                        <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                          “{entry.note}”
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'taste' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif-display text-xl text-[var(--ink)]">
                  Your taste profile
                </h2>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                  Every tap on Save or Not my vibe teaches this tool privately in your browser.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] py-3">
                  <span className="font-mono-meta block text-lg tabular-nums text-[var(--ink)]">
                    {taste.likedCount}
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)]">Saved</span>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] py-3">
                  <span className="font-mono-meta block text-lg tabular-nums text-[var(--ink)]">
                    {logEntries.length}
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)]">Logged</span>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] py-3">
                  <span className="font-mono-meta block text-lg tabular-nums text-[var(--ink)]">
                    {taste.skippedVibes.length + taste.skippedStyles.length}
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)]">Hidden</span>
                </div>
              </div>

              <div>
                <span className="font-mono-meta block text-[11px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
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
                            <span className="font-mono-meta rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] tabular-nums text-[var(--accent)]">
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

              {taste.skippedStyles.length > 0 && (
                <div>
                  <span className="font-mono-meta block text-[11px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                    Hidden style directions · tap to restore
                  </span>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {taste.skippedStyles.map((style) => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => onRestoreSkippedStyle(style)}
                        className="cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1 text-[11px] text-[var(--ink-secondary)] line-through hover:border-[var(--accent)] hover:text-[var(--accent)] hover:no-underline"
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(taste.likedCount > 0 ||
                taste.skippedVibes.length > 0 ||
                taste.skippedStyles.length > 0 ||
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
