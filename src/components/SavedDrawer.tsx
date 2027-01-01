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
    const studyMinutes = logEntries
      .filter((e) => (e.sessionKind ?? (e.intent === 'practice' ? 'study' : 'play')) === 'study')
      .reduce((sum, e) => sum + e.minutes, 0);
    const playMinutes = Math.max(0, totalMinutes - studyMinutes);
    const skillCounts: Record<string, number> = {};
    for (const entry of logEntries) {
      for (const skill of entry.skills) {
        skillCounts[skill] = (skillCounts[skill] ?? 0) + 1;
      }
    }
    const topSkills = Object.entries(skillCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
    return { totalMinutes, studyMinutes, playMinutes, topSkills };
  }, [logEntries]);

  if (!open) return null;

  const doneCount = items.filter((i) => i.done).length;
  const playPct =
    logStats.totalMinutes > 0
      ? Math.round((logStats.playMinutes / logStats.totalMinutes) * 100)
      : 50;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Journal: saved prompts, sketchbook log, and preferences"
        className="relative z-10 flex h-full w-full max-w-md flex-col overscroll-contain border-l border-[var(--border-strong)] bg-[var(--surface-elevated)]"
      >
        <div className="flex items-end justify-between border-b border-[var(--border)] px-6 pt-4">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setTab('saved')}
              className={`-mb-px cursor-pointer border-b-2 pb-3 text-[13px] transition-colors ${
                tab === 'saved'
                  ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                  : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              Saved
              {items.length > 0 && (
                <sup className="font-mono-meta ml-0.5 text-[11px] tabular-nums text-[var(--accent)]">
                  {items.length}
                </sup>
              )}
            </button>
            <button
              type="button"
              onClick={() => setTab('log')}
              className={`-mb-px cursor-pointer border-b-2 pb-3 text-[13px] transition-colors ${
                tab === 'log'
                  ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                  : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              Log
              {logEntries.length > 0 && (
                <sup className="font-mono-meta ml-0.5 text-[11px] tabular-nums text-[var(--accent)]">
                  {logEntries.length}
                </sup>
              )}
            </button>
            <button
              type="button"
              onClick={() => setTab('taste')}
              className={`-mb-px cursor-pointer border-b-2 pb-3 text-[13px] transition-colors ${
                tab === 'taste'
                  ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                  : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              Preferences
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close journal"
            className="mb-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5">
          {tab === 'saved' &&
            (items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="font-serif-display text-[20px] text-[var(--ink)]">
                  No saved prompts yet.
                </p>
                <p className="mt-2 max-w-[30ch] text-pretty text-[13px] leading-[1.55] text-[var(--ink-muted)]">
                  Save a prompt from the studio to keep it here and see more like it.
                </p>
              </div>
            ) : (
              <>
                <p className="mb-3 text-[12px] tabular-nums text-[var(--ink-muted)]">
                  {items.length} saved, {doneCount} made
                </p>
                <ul className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
                  {items.map((item) => (
                    <li
                      key={item.prompt.id}
                      className={`py-4 transition-opacity ${item.done ? 'opacity-65' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-[12px] text-[var(--ink-muted)]">
                          {INTENT_META[item.prompt.intent].cardLabel}, {TIME_META[item.prompt.time].shortLabel},{' '}
                          {item.prompt.vibe}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleDone(item.prompt.id)}
                            title={item.done ? 'Mark as unfinished' : 'Mark as made'}
                            className={`flex cursor-pointer items-center gap-1 border-b pb-0.5 text-[12px] transition-colors ${
                              item.done
                                ? 'border-[var(--accent)] text-[var(--accent)]'
                                : 'border-transparent text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                            }`}
                          >
                            <Check className="h-3 w-3" />
                            <span>{item.done ? 'Made' : 'Mark'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemove(item.prompt.id)}
                            aria-label="Remove saved prompt"
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[2px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <p
                        className={`font-serif-display mt-1.5 text-[17px] leading-[1.35] text-[var(--ink)] ${
                          item.done ? 'line-through decoration-[var(--ink-muted)]/60' : ''
                        }`}
                      >
                        {item.prompt.sentence}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          {item.prompt.palette.colors.map((hex) => (
                            <span
                              key={hex}
                              className="h-3.5 w-5 rounded-[1px] border border-[var(--border-strong)]"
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
                          className="flex cursor-pointer items-center gap-1 border-b border-transparent pb-0.5 text-[12px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          <span>Open</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <input
                        type="text"
                        value={item.note}
                        onChange={(e) => onUpdateNote(item.prompt.id, e.target.value)}
                        placeholder="Add a note or sketchbook page…"
                        className="mt-3 w-full border-b border-[var(--border)] bg-transparent px-0.5 py-1 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[12px]"
                      />
                    </li>
                  ))}
                </ul>
              </>
            ))}

          {tab === 'log' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif-display text-[22px] text-[var(--ink)]">
                  Sketchbook log
                </h2>
                <p className="mt-1 text-[13px] leading-[1.5] text-[var(--ink-secondary)]">
                  Private log stored in this browser.
                </p>
              </div>

              <div className="grid grid-cols-2 divide-x divide-[var(--border)] border border-[var(--border)] text-center">
                <div className="py-3">
                  <span className="font-mono-meta block text-[18px] font-medium tabular-nums text-[var(--ink)]">
                    {logEntries.length}
                  </span>
                  <span className="text-[12px] text-[var(--ink-muted)]">
                    {logEntries.length === 1 ? 'Session' : 'Sessions'}
                  </span>
                </div>
                <div className="py-3">
                  <span className="font-mono-meta block text-[18px] font-medium tabular-nums text-[var(--ink)]">
                    {logStats.totalMinutes}m
                  </span>
                  <span className="text-[12px] text-[var(--ink-muted)]">Logged</span>
                </div>
              </div>

              {/* 50% Rule Balance Strip (from Drawabox research) */}
              {logStats.totalMinutes > 0 && (
                <div className="border-t border-b border-[var(--border)] py-3.5">
                  <div className="flex items-center justify-between text-[12px] text-[var(--ink-secondary)]">
                    <span className="font-medium text-[var(--ink)]">50% rule balance</span>
                    <span className="font-mono-meta tabular-nums text-[var(--ink-muted)]">
                      {100 - playPct}% study / {playPct}% play
                    </span>
                  </div>
                  <div className="mt-2 flex h-2 w-full overflow-hidden rounded-[1px] bg-[var(--bg-subtle)]">
                    <div
                      className="bg-[var(--ink)] transition-[width]"
                      style={{ width: `${100 - playPct}%` }}
                    />
                    <div
                      className="bg-[var(--accent)] transition-[width]"
                      style={{ width: `${playPct}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-[var(--ink-muted)]">
                    <span>Study {logStats.studyMinutes}m</span>
                    <span>Play {logStats.playMinutes}m</span>
                  </div>
                </div>
              )}

              {logStats.topSkills.length > 0 && (
                <div>
                  <span className="block text-[12px] font-medium text-[var(--ink-muted)]">
                    Topics practiced
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {logStats.topSkills.map(([skill, count]) => (
                      <span
                        key={skill}
                        className="rounded-[2px] border border-[var(--border)] px-2.5 py-0.5 text-[12px] text-[var(--ink)]"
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
                <div className="border border-dashed border-[var(--border-strong)] px-5 py-8 text-center">
                  <p className="font-serif-display text-[17px] text-[var(--ink)]">
                    No sessions logged yet.
                  </p>
                  <p className="mt-1.5 text-[12px] leading-[1.5] text-[var(--ink-muted)]">
                    Log a sketch when the timer finishes, or tap Done early.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
                  {logEntries.map((entry) => {
                    const kind =
                      entry.sessionKind ?? (entry.intent === 'practice' ? 'study' : 'play');
                    return (
                      <li key={entry.id} className="py-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[12px] text-[var(--ink-muted)] tabular-nums">
                            {formatLogDate(entry.completedAt)}, {entry.minutes}m,{' '}
                            <span className={kind === 'play' ? 'text-[var(--accent)]' : 'text-[var(--ink-secondary)]'}>
                              {kind === 'play' ? 'Play' : 'Study'}
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveLogEntry(entry.id)}
                            aria-label="Delete log entry"
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[2px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>

                        <p className="font-serif-display mt-1 text-[16px] leading-[1.35] text-[var(--ink)]">
                          {entry.sentence}
                        </p>

                        {entry.skills.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {entry.skills.map((skill) => (
                              <span
                                key={skill}
                                className="rounded-[2px] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent)]"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}

                        {entry.note && (
                          <p className="mt-2 text-[12px] leading-[1.5] text-[var(--ink-secondary)]">
                            “{entry.note}”
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {tab === 'taste' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif-display text-[22px] text-[var(--ink)]">
                  Prompt preferences
                </h2>
                <p className="mt-1 text-[13px] leading-[1.5] text-[var(--ink-secondary)]">
                  Saved privately in this browser from what you keep or skip.
                </p>
              </div>

              <div className="grid grid-cols-3 divide-x divide-[var(--border)] border border-[var(--border)] text-center">
                <div className="py-3">
                  <span className="font-mono-meta block text-[18px] font-medium tabular-nums text-[var(--ink)]">
                    {taste.likedCount}
                  </span>
                  <span className="text-[12px] text-[var(--ink-muted)]">Saved</span>
                </div>
                <div className="py-3">
                  <span className="font-mono-meta block text-[18px] font-medium tabular-nums text-[var(--ink)]">
                    {logEntries.length}
                  </span>
                  <span className="text-[12px] text-[var(--ink-muted)]">Logged</span>
                </div>
                <div className="py-3">
                  <span className="font-mono-meta block text-[18px] font-medium tabular-nums text-[var(--ink)]">
                    {taste.skippedVibes.length + taste.skippedStyles.length}
                  </span>
                  <span className="text-[12px] text-[var(--ink-muted)]">Hidden</span>
                </div>
              </div>

              <div>
                <span className="block text-[12px] font-medium text-[var(--ink-muted)]">
                  Styles to favor or hide
                </span>
                <ul className="mt-2 divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
                  {ALL_VIBES.map((vibe) => {
                    const score = taste.likedVibes[vibe] ?? 0;
                    const isSkipped = taste.skippedVibes.includes(vibe);
                    return (
                      <li
                        key={vibe}
                        className="flex items-center justify-between py-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[13px] ${
                              isSkipped
                                ? 'text-[var(--ink-muted)] line-through'
                                : 'text-[var(--ink)]'
                            }`}
                          >
                            {vibe}
                          </span>
                          {score > 0 && !isSkipped && (
                            <span className="font-mono-meta rounded-[2px] bg-[var(--accent-soft)] px-1.5 py-0.5 text-[11px] tabular-nums text-[var(--accent)]">
                              +{score}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onToggleVibeLike(vibe)}
                            title={score > 0 ? `Remove boost for ${vibe}` : `Show more ${vibe}`}
                            className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-[3px] transition-colors ${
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
                            className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-[3px] transition-colors ${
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
                  <span className="block text-[12px] font-medium text-[var(--ink-muted)]">
                    Hidden style directions (click to restore)
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {taste.skippedStyles.map((style) => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => onRestoreSkippedStyle(style)}
                        className="cursor-pointer rounded-[2px] border border-[var(--border)] px-2.5 py-1 text-[12px] text-[var(--ink-secondary)] line-through hover:border-[var(--accent)] hover:text-[var(--accent)] hover:no-underline"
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
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] px-4 py-2 text-[12px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset preferences</span>
                </button>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
