import { Check, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ArtPrompt } from '../types';
import { DEFAULT_SKILL_TAGS, INTENT_META } from '../data/prompts';

interface SketchbookLogModalProps {
  open: boolean;
  prompt: ArtPrompt;
  minutesPracticed: number;
  timerFinished: boolean;
  onSave: (skills: string[], note: string, sessionKind: 'study' | 'play') => void;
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
  const [sessionKind, setSessionKind] = useState<'study' | 'play'>(
    prompt.intent === 'practice' ? 'study' : 'play'
  );

  useEffect(() => {
    if (open) {
      setSelectedSkills([]);
      setCustomSkill('');
      setNote('');
      setSessionKind(prompt.intent === 'practice' ? 'study' : 'play');
    }
  }, [open, prompt.id, prompt.intent]);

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
    onSave(allSkills, note.trim(), sessionKind);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-label="Log what you practiced"
    >
      <div
        className="absolute inset-0 bg-black/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <form
        onSubmit={handleSubmit}
        className="folio-sheet relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto overscroll-contain p-6"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div>
            <span className="text-[12px] font-medium text-[var(--accent)] tabular-nums">
              {timerFinished ? 'Timer finished' : 'Session complete'}, {minutesPracticed} min
            </span>
            <h2 className="font-serif-display mt-0.5 text-[24px] leading-[1.2] text-[var(--ink)]">
              Log this sketch
            </h2>
            <p className="mt-1 text-[12px] text-[var(--ink-muted)]">
              Stored locally in this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close log modal"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[3px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Prompt recap */}
        <div className="mt-4 border-l-2 border-[var(--border-strong)] bg-[var(--bg)]/60 px-3.5 py-2.5">
          <span className="text-[12px] text-[var(--ink-muted)]">
            {INTENT_META[prompt.intent].cardLabel}
          </span>
          <p className="mt-0.5 text-[13px] leading-[1.45] text-[var(--ink)]">
            {prompt.subject}
          </p>
        </div>

        {/* 50% Rule: Study vs. Play tag */}
        <div className="mt-5">
          <span className="block text-[12px] font-medium text-[var(--ink-muted)]">
            50% rule balance
          </span>
          <div className="mt-2 grid grid-cols-2 border border-[var(--border-strong)]">
            <button
              type="button"
              onClick={() => setSessionKind('study')}
              aria-pressed={sessionKind === 'study'}
              className={`cursor-pointer py-2 text-[12px] font-medium transition-colors ${
                sessionKind === 'study'
                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                  : 'bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              Study / drill
            </button>
            <button
              type="button"
              onClick={() => setSessionKind('play')}
              aria-pressed={sessionKind === 'play'}
              className={`cursor-pointer border-l border-[var(--border-strong)] py-2 text-[12px] font-medium transition-colors ${
                sessionKind === 'play'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              Play / just for fun
            </button>
          </div>
        </div>

        {/* Skill tags */}
        <div className="mt-5">
          <label className="block text-[12px] font-medium text-[var(--ink-muted)]">
            What did you work on?
          </label>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {DEFAULT_SKILL_TAGS.map((tag) => {
              const active = selectedSkills.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleSkill(tag)}
                  className={`cursor-pointer rounded-[2px] border px-2.5 py-1 text-[12px] transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                      : 'border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
            {selectedSkills
              .filter((t) => !(DEFAULT_SKILL_TAGS as readonly string[]).includes(t))
              .map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleSkill(tag)}
                  className="cursor-pointer rounded-[2px] border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 text-[12px] font-medium text-[var(--accent)]"
                >
                  {tag} ×
                </button>
              ))}
          </div>

          <div className="mt-3 flex items-center gap-2">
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
              className="flex-1 border-b border-[var(--border-strong)] bg-transparent px-1 py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
            />
            <button
              type="button"
              onClick={addCustomSkill}
              aria-label="Add tag"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[3px] border border-[var(--border-strong)] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Optional private note */}
        <div className="mt-5">
          <label
            htmlFor="sketchbook-log-note"
            className="block text-[12px] font-medium text-[var(--ink-muted)]"
          >
            Field note (optional)
          </label>
          <input
            id="sketchbook-log-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Kept it loose, page 14 in blue sketchbook"
            className="mt-1 w-full border-b border-[var(--border-strong)] bg-transparent px-1 py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
          />
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-[var(--border)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer border-b border-transparent px-2 py-1.5 text-[12px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
          >
            Skip
          </button>
          <button
            type="submit"
            className="flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-[var(--accent)] px-4 py-2 text-[12px] font-medium text-[var(--accent-ink)] transition-opacity hover:opacity-90"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Save to log</span>
          </button>
        </div>
      </form>
    </div>
  );
}
