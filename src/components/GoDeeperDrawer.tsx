import { BookOpen, UserCheck, Wrench, X } from 'lucide-react';
import type { ArtPrompt, ToolMedium } from '../types';
import { ART_SCHOOL_GUIDES } from '../data/artSchool';
import { TOOL_META } from '../data/prompts';

interface GoDeeperDrawerProps {
  open: boolean;
  prompt: ArtPrompt;
  activeTool: ToolMedium;
  onClose: () => void;
  onUseDrill: (drill: string) => void;
  onOpenLibrary: () => void;
}

export function GoDeeperDrawer({
  open,
  prompt,
  activeTool,
  onClose,
  onUseDrill,
  onOpenLibrary,
}: GoDeeperDrawerProps) {
  if (!open) return null;

  const guide = ART_SCHOOL_GUIDES[prompt.vibe];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Study notes for this prompt"
        className="relative z-10 flex h-full w-full max-w-md flex-col overscroll-contain border-l border-[var(--border-strong)] bg-[var(--surface-elevated)]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] px-6 py-5">
          <div>
            <span className="text-[12px] font-medium text-[var(--accent)]">
              {prompt.vibe}
            </span>
            <h2 className="font-serif-display mt-0.5 text-[24px] leading-[1.2] text-[var(--ink)]">
              Study notes
            </h2>
            <p className="mt-1 text-[12px] leading-[1.45] text-[var(--ink-muted)]">
              {prompt.style}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close study notes"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[3px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-7 overflow-y-auto overscroll-contain px-6 py-6">
          <section>
            <h3 className="font-serif-display text-[19px] text-[var(--ink)]">
              Style breakdown
            </h3>
            <p className="mt-1.5 text-pretty text-[13px] leading-[1.55] text-[var(--ink-secondary)]">
              {guide.summary}
            </p>

            <div className="mt-4 divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
              {[
                { label: 'Shapes', text: guide.breakdown.shapes },
                { label: 'Colors', text: guide.breakdown.colors },
                { label: 'Line weight', text: guide.breakdown.lineWeight },
              ].map((item) => (
                <div key={item.label} className="py-3">
                  <span className="block text-[12px] font-medium text-[var(--ink-muted)]">
                    {item.label}
                  </span>
                  <p className="mt-1 text-[13px] leading-[1.48] text-[var(--ink)]">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 border-l-2 border-[var(--accent)] bg-[var(--accent-soft)] p-4">
              <span className="block text-[12px] font-medium text-[var(--accent)]">
                Warmup drill
              </span>
              <p className="mt-1 text-[13px] leading-[1.5] text-[var(--ink)]">
                {guide.drill}
              </p>
              <button
                type="button"
                onClick={() => {
                  onUseDrill(guide.drill);
                  onClose();
                }}
                className="mt-3 cursor-pointer rounded-[3px] bg-[var(--accent)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--accent-ink)] transition-opacity hover:opacity-90"
              >
                Use this drill
              </button>
            </div>
          </section>

          <section className="border-t border-[var(--border)] pt-6">
            <div className="flex items-center gap-2">
              <UserCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
              <h3 className="font-serif-display text-[19px] text-[var(--ink)]">
                Artists to study
              </h3>
            </div>
            <ul className="mt-3 divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
              {guide.artists.map((artist) => (
                <li key={artist.name} className="py-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-serif-display text-[17px] text-[var(--ink)]">
                      {artist.name}
                    </span>
                    <span className="shrink-0 text-[12px] text-[var(--ink-muted)]">
                      {artist.discipline}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] leading-[1.5] text-[var(--ink-secondary)]">
                    <span className="font-medium text-[var(--ink)]">Notice: </span>
                    {artist.notice}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="border-t border-[var(--border)] pt-6">
            <div className="flex items-center gap-2">
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
              <h3 className="font-serif-display text-[19px] text-[var(--ink)]">
                Books and supplies
              </h3>
            </div>

            <div className="mt-3 divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
              <div className="py-3.5">
                <span className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-muted)]">
                  <Wrench className="h-3 w-3" />
                  For {TOOL_META[activeTool].label}
                </span>
                <p className="mt-1 text-[13px] leading-[1.5] text-[var(--ink)]">
                  {guide.suppliesByTool[activeTool]}
                </p>
              </div>

              <div className="py-3.5">
                <span className="block text-[12px] font-medium text-[var(--ink-muted)]">
                  Reading
                </span>
                <p className="font-serif-display mt-1 text-[17px] leading-[1.3] text-[var(--ink)]">
                  {guide.book.title}
                </p>
                <p className="text-[12px] text-[var(--ink-muted)]">
                  {guide.book.author}
                </p>
                <p className="mt-1.5 text-[13px] leading-[1.5] text-[var(--ink-secondary)]">
                  {guide.book.why}
                </p>
              </div>
            </div>
          </section>

          <div className="border-t border-[var(--border)] pt-5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLibrary();
              }}
              className="w-full cursor-pointer rounded-[3px] border border-[var(--border-strong)] px-4 py-2.5 text-[12px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Open full library
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
