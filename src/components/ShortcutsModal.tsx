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
  { key: 'G', label: 'Study notes for this prompt' },
  { key: 'L', label: 'Go to Learn (plan and library)' },
  { key: 'P', label: 'Go to Studio (practice tools)' },
  { key: 'M', label: 'Studio, Art Around You' },
  { key: 'S', label: 'Save prompt' },
  { key: 'V', label: 'Skip style' },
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
        className="absolute inset-0 bg-black/30 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="folio-sheet relative z-10 max-h-[90vh] w-full max-w-sm overflow-y-auto overscroll-contain p-6">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
          <h2 className="font-serif-display text-[22px] text-[var(--ink)]">
            Keyboard shortcuts
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="mt-2 divide-y divide-[var(--border)]">
          {SHORTCUTS.map((s) => (
            <li
              key={s.key}
              className="flex items-center justify-between gap-3 py-2.5 text-[13px]"
            >
              <span className="text-[var(--ink-secondary)]">{s.label}</span>
              <kbd className="font-mono-meta shrink-0 rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg)] px-1.5 py-0.5 text-[11px] text-[var(--ink)]">
                {s.key}
              </kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
