import { Check, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ArtPrompt } from '../types';
import { DEFAULT_SKILL_TAGS, INTENT_META } from '../data/prompts';

interface SketchbookLogModalProps {
  open: boolean;
  prompt: ArtPrompt;
  minutesPracticed: number;
  timerFinished: boolean;
  onSave: (skills: string[], note: string) => void;
  onClose: () => void;
}

export function SketchbookLogModal({
  open,
  prompt,
  minutesPracticed,
  timerFinished,
  onSave,
  onClose,
}: SketchbookLogModalProps) {
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [customSkill, setCustomSkill] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (open) {
      setSelectedSkills([]);
      setCustomSkill('');
      setNote('');
    }
  }, [open, prompt.id]);

  if (!open) return null;

  const toggleSkill = (tag: string) => {
    const clean = tag.trim().toLowerCase();
    if (!clean) return;
    setSelectedSkills((prev) =>
      prev.includes(clean) ? prev.filter((t) => t !== clean) : [...prev, clean]
    );
  };

  const addCustomSkill = () => {
    const parts = customSkill
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (parts.length === 0) return;
    setSelectedSkills((prev) => Array.from(new Set([...prev, ...parts])));
    setCustomSkill('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const extra = customSkill
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const allSkills = Array.from(new Set([...selectedSkills, ...extra]));
    onSave(allSkills, note.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-label="Log what you practiced"
    >
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="font-mono-meta text-[11px] tracking-[0.14em] text-[var(--accent)] uppercase">
              {timerFinished ? 'Timer finished' : 'Session complete'} · {minutesPracticed} min
            </span>
            <h2 className="font-serif-display mt-1 text-2xl text-[var(--ink)]">
              Log what you practiced
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Private to you — no likes, no streaks, just proof you showed up.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close log modal"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Prompt recap */}
        <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 px-3.5 py-2.5">
          <span className="font-mono-meta text-[11px] tracking-[0.1em] text-[var(--ink-muted)] uppercase">
            {INTENT_META[prompt.intent].cardLabel}
          </span>
          <p className="mt-1 text-[13px] leading-snug text-[var(--ink)]">
            {prompt.subject}
          </p>
        </div>

        {/* Skill tags */}
        <div className="mt-5">
          <label className="font-mono-meta block text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
            What did you practice?
          </label>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {DEFAULT_SKILL_TAGS.map((tag) => {
              const active = selectedSkills.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleSkill(tag)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-[12px] transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                      : 'border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
            {/* Show any custom tags already added */}
            {selectedSkills
              .filter((t) => !(DEFAULT_SKILL_TAGS as readonly string[]).includes(t))
              .map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleSkill(tag)}
                  className="cursor-pointer rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1 text-[12px] font-medium text-[var(--accent)]"
                >
                  {tag} ×
                </button>
              ))}
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <input
              type="text"
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomSkill();
                }
              }}
              placeholder="Add another tag (e.g. drapery, clouds)…"
              className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 px-3 py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40 sm:text-xs"
            />
            <button
              type="button"
              onClick={addCustomSkill}
              aria-label="Add tag"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Optional private note */}
        <div className="mt-4">
          <label
            htmlFor="sketchbook-log-note"
            className="font-mono-meta block text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase"
          >
            Quick note (optional)
          </label>
          <input
            id="sketchbook-log-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Kept it loose, page 14 in blue sketchbook"
            className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)]/60 px-3 py-2 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40 sm:text-xs"
          />
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full px-4 py-2 text-xs text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            Skip
          </button>
          <button
            type="submit"
            className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--ink)] px-5 py-2 text-xs font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Save to sketchbook log</span>
          </button>
        </div>
      </form>
    </div>
  );
}
