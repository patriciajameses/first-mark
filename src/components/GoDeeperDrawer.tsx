import { BookOpen, GraduationCap, Sparkles, UserCheck, Wrench, X } from 'lucide-react';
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
        className="absolute inset-0 bg-black/25 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Go deeper — DIY Art School"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--border)] bg-[var(--surface)] shadow-2xl overscroll-contain"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] px-6 py-5">
          <div>
            <span className="font-mono-meta inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] text-[var(--accent)] uppercase">
              <GraduationCap className="h-3.5 w-3.5" />
              DIY Art School · {prompt.vibe}
            </span>
            <h2 className="font-serif-display mt-1 text-2xl text-[var(--ink)]">
              Go deeper
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
              {prompt.style}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Go deeper panel"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-7 overflow-y-auto overscroll-contain px-6 py-6">
          {/* 1. Style Breakdown */}
          <section>
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
              <h3 className="font-serif-display text-lg text-[var(--ink)]">
                Style breakdown
              </h3>
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
              {guide.summary}
            </p>

            <div className="mt-4 space-y-2.5">
              {[
                { label: 'Shapes', text: guide.breakdown.shapes },
                { label: 'Colors', text: guide.breakdown.colors },
                { label: 'Line weight', text: guide.breakdown.lineWeight },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-3"
                >
                  <span className="font-mono-meta block text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                    {item.label}
                  </span>
                  <p className="mt-1 text-[13px] leading-snug text-[var(--ink)]">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>

            {/* Practice drill matched to this style */}
            <div className="mt-3 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-4">
              <span className="font-mono-meta block text-[11px] tracking-[0.12em] text-[var(--accent)] uppercase">
                Quick drill for this style
              </span>
              <p className="mt-1.5 text-[13px] leading-snug text-[var(--ink)]">
                {guide.drill}
              </p>
              <button
                type="button"
                onClick={() => {
                  onUseDrill(guide.drill);
                  onClose();
                }}
                className="mt-3 cursor-pointer rounded-full bg-[var(--ink)] px-3.5 py-1.5 text-[11.5px] font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
              >
                Use this drill on my card
              </button>
            </div>
          </section>

          {/* 2. Artists to Study */}
          <section className="border-t border-[var(--border)] pt-6">
            <div className="flex items-center gap-2">
              <UserCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
              <h3 className="font-serif-display text-lg text-[var(--ink)]">
                Artists to study
              </h3>
            </div>
            <ul className="mt-3.5 space-y-3">
              {guide.artists.map((artist) => (
                <li
                  key={artist.name}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-3.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-serif-display text-[17px] text-[var(--ink)]">
                      {artist.name}
                    </span>
                    <span className="font-mono-meta shrink-0 text-[11px] text-[var(--ink-muted)]">
                      {artist.discipline}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                    <span className="font-medium text-[var(--ink)]">Notice: </span>
                    {artist.notice}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          {/* 3. Books & Supplies */}
          <section className="border-t border-[var(--border)] pt-6">
            <div className="flex items-center gap-2">
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
              <h3 className="font-serif-display text-lg text-[var(--ink)]">
                Books &amp; supplies
              </h3>
            </div>

            <div className="mt-3.5 space-y-3">
              {/* Tool-matched supply tip */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-3.5">
                <span className="font-mono-meta flex items-center gap-1.5 text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                  <Wrench className="h-3 w-3" />
                  For {TOOL_META[activeTool].label}
                </span>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink)]">
                  {guide.suppliesByTool[activeTool]}
                </p>
              </div>

              {/* Verified classic book */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-3.5">
                <span className="font-mono-meta block text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                  Book to check out
                </span>
                <p className="font-serif-display mt-1 text-[17px] leading-snug text-[var(--ink)]">
                  {guide.book.title}
                </p>
                <p className="text-[12px] text-[var(--ink-muted)]">
                  by {guide.book.author}
                </p>
                <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                  {guide.book.why}
                </p>
              </div>
            </div>
          </section>

          {/* Subtle link to full DIY Art School Library */}
          <div className="border-t border-[var(--border)] pt-5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLibrary();
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-2.5 text-[12.5px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <GraduationCap className="h-4 w-4" />
              <span>Browse full DIY Art School Library</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
