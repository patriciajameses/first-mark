import { X } from 'lucide-react';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { key: 'Space', label: 'New prompt (on Prompt page)' },
  { key: '←', label: 'Previous prompt' },
  { key: 'F', label: 'Start or exit focus timer' },
  { key: 'T', label: 'Pause or resume timer' },
  { key: 'G', label: 'Go deeper (DIY Art School drawer)' },
  { key: 'L', label: 'Go to Learn (12-Month Plan & Library)' },
  { key: 'P', label: 'Go to Studio (Practice tools)' },
  { key: 'M', label: 'Studio · Art Around You' },
  { key: 'S', label: 'Save prompt and boost vibe/style' },
  { key: 'V', label: 'Not my vibe (skip vibe & style)' },
  { key: 'C', label: 'Copy prompt text' },
  { key: 'Esc', label: 'Close overlays or exit focus mode' },
];

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-label="Keyboard shortcuts"
    >
      <div
        className="absolute inset-0 bg-black/25 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 max-h-[90vh] w-full max-w-sm overflow-y-auto overscroll-contain rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-xl text-[var(--ink)]">
            Keyboard shortcuts
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="mt-5 space-y-2.5">
          {SHORTCUTS.map((s) => (
            <li
              key={s.key}
              className="flex items-center justify-between text-[13px]"
            >
              <span className="text-[var(--ink-secondary)]">{s.label}</span>
              <kbd className="font-mono-meta rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-0.5 text-[11px] text-[var(--ink)]">
                {s.key}
              </kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
