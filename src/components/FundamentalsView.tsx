import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, PlayCircle, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  ART_FUNDAMENTALS,
  type FundamentalDrill,
  type FundamentalId,
} from '../data/fundamentals';
import { FundamentalVisual } from './FundamentalVisual';

interface FundamentalsViewProps {
  completedDrills: string[];
  initialFundamental?: FundamentalId;
  onToggleDrillComplete: (drillId: string) => void;
  onPracticeDrill: (drill: FundamentalDrill) => void;
  onOpenStudio?: () => void;
}

export function FundamentalsView({
  completedDrills,
  initialFundamental = 'line',
  onToggleDrillComplete,
  onPracticeDrill,
  onOpenStudio,
}: FundamentalsViewProps) {
  const [selectedId, setSelectedId] = useState<FundamentalId>(initialFundamental);
  const articleRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (initialFundamental) setSelectedId(initialFundamental);
  }, [initialFundamental]);

  const activeIndex = ART_FUNDAMENTALS.findIndex((f) => f.id === selectedId);
  const active = ART_FUNDAMENTALS[activeIndex] ?? ART_FUNDAMENTALS[0];
  const prevFund = activeIndex > 0 ? ART_FUNDAMENTALS[activeIndex - 1] : null;
  const nextFund =
    activeIndex >= 0 && activeIndex < ART_FUNDAMENTALS.length - 1
      ? ART_FUNDAMENTALS[activeIndex + 1]
      : null;

  const goTo = (id: FundamentalId) => {
    setSelectedId(id);
    requestAnimationFrame(() => {
      articleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const totalDrills = ART_FUNDAMENTALS.reduce((sum, f) => sum + f.drills.length, 0);

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:gap-7">
      {/* Chapter index — horizontal strip on mobile, calm sidebar on desktop */}
      <nav
        aria-label="Art fundamentals curriculum"
        className="flex shrink-0 flex-col gap-2 lg:w-56"
      >
        <div className="flex items-center justify-between px-1">
          <span className="font-mono-meta text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
            9 Foundations
          </span>
          <span className="font-mono-meta text-[11px] tabular-nums text-[var(--accent)]">
            {completedDrills.length}/{totalDrills}
          </span>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
          {ART_FUNDAMENTALS.map((fund) => {
            const doneHere = fund.drills.filter((d) =>
              completedDrills.includes(d.id)
            ).length;
            const isActive = fund.id === selectedId;
            return (
              <button
                key={fund.id}
                type="button"
                onClick={() => goTo(fund.id)}
                className={`flex shrink-0 cursor-pointer items-center justify-between gap-2 whitespace-nowrap rounded-xl border px-3 py-2 text-left text-[12.5px] transition-colors ${
                  isActive
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--ink)]'
                    : 'border-transparent bg-[var(--surface-elevated)]/60 text-[var(--ink-secondary)] hover:border-[var(--border)] hover:text-[var(--ink)]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="font-mono-meta text-[11px] tabular-nums text-[var(--ink-muted)]">
                    {fund.order}
                  </span>
                  <span className="lg:hidden">{fund.shortTitle}</span>
                  <span className="hidden lg:inline">{fund.title}</span>
                </span>
                {doneHere > 0 && (
                  <span className="font-mono-meta text-[11px] tabular-nums text-[var(--accent)]">
                    {doneHere}/{fund.drills.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Active in-depth lesson */}
      <article ref={articleRef} className="min-w-0 max-w-[68ch] flex-1 space-y-6 scroll-mt-6">
        <header>
          <span className="font-mono-meta text-[11px] tracking-[0.14em] text-[var(--accent)] uppercase">
            Foundation {active.order} of {ART_FUNDAMENTALS.length}
          </span>
          <h3 className="font-serif-display mt-1 text-balance text-2xl text-[var(--ink)] sm:text-[28px]">
            {active.title}
          </h3>
          <p className="mt-1 text-[13px] font-medium text-[var(--ink-secondary)]">
            {active.tagline}
          </p>
          <p className="mt-3 text-pretty text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">
            {active.overview}
          </p>
        </header>

        {/* Native interactive visual diagram */}
        <FundamentalVisual id={active.id} />

        {/* Key concepts */}
        <section>
          <h4 className="font-serif-display text-lg text-[var(--ink)]">
            Core concepts
          </h4>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {active.keyConcepts.map((c) => (
              <div
                key={c.name}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4"
              >
                <p className="text-[13px] font-medium text-[var(--ink)]">{c.name}</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                  {c.explanation}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Common mistakes & fixes */}
        <section>
          <h4 className="font-serif-display text-lg text-[var(--ink)]">
            Common pitfalls &amp; fixes
          </h4>
          <ul className="mt-3 space-y-2">
            {active.commonMistakes.map((m) => (
              <li
                key={m.mistake}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-3 text-[12.5px] leading-relaxed"
              >
                <span className="font-medium text-[var(--ink)]">Trap: </span>
                <span className="text-[var(--ink-secondary)]">{m.mistake}</span>
                <br />
                <span className="font-medium text-[var(--accent)]">Fix: </span>
                <span className="text-[var(--ink)]">{m.fix}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Progressive practice drills */}
        <section>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--accent)]" />
            <h4 className="font-serif-display text-lg text-[var(--ink)]">
              Progressive drills
            </h4>
          </div>
          <div className="mt-3 space-y-2.5">
            {active.drills.map((drill) => {
              const done = completedDrills.includes(drill.id);
              return (
                <div
                  key={drill.id}
                  className={`rounded-xl border p-4 transition-colors ${
                    done
                      ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)]/50'
                      : 'border-[var(--border)] bg-[var(--surface-elevated)]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="font-mono-meta text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                        {drill.level} · {drill.minutes}m
                      </span>
                      <p className="font-serif-display mt-0.5 text-[17px] text-[var(--ink)]">
                        {drill.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleDrillComplete(drill.id)}
                        className={`flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
                          done
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                        <span>{done ? 'Practiced' : 'Mark done'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onPracticeDrill(drill)}
                        className="flex h-7 cursor-pointer items-center rounded-full bg-[var(--ink)] px-3 text-[11px] font-medium text-[var(--bg)] hover:opacity-90"
                      >
                        Try on card
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                    {drill.instructions}
                  </p>
                  <p className="mt-1.5 text-[11.5px] text-[var(--ink-muted)]">
                    Constraint: <span className="text-[var(--ink)]">{drill.constraint}</span>
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Self-check + Book + Video */}
        <section className="grid grid-cols-1 gap-3 border-t border-[var(--border)] pt-5 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/55 p-4">
            <span className="font-mono-meta block text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
              Self-check after drawing
            </span>
            <ul className="mt-2 space-y-1.5 text-[12.5px] leading-snug text-[var(--ink)]">
              {active.selfCheck.map((q) => (
                <li key={q} className="flex gap-2">
                  <span className="text-[var(--accent)]">?</span>
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)]/55 p-4">
            <div>
              <span className="font-mono-meta flex items-center gap-1.5 text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                <BookOpen className="h-3 w-3" />
                Recommended book
              </span>
              <p className="font-serif-display mt-1 text-[16px] text-[var(--ink)]">
                {active.recommendedBook.title}
              </p>
              <p className="text-[11.5px] text-[var(--ink-muted)]">
                by {active.recommendedBook.author}
              </p>
            </div>

            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(active.videoSearch.query)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 self-start text-[12px] font-medium text-[var(--accent)] hover:underline"
            >
              <PlayCircle className="h-3.5 w-3.5" />
              <span>{active.videoSearch.label}</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </section>

        {/* Editorial Previous / Next lesson flow */}
        <nav
          aria-label="Lesson pagination"
          className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-5"
        >
          {prevFund ? (
            <button
              type="button"
              onClick={() => goTo(prevFund.id)}
              className="flex max-w-[48%] cursor-pointer items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-2 text-[12.5px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {prevFund.order}. {prevFund.shortTitle}
              </span>
            </button>
          ) : (
            <span />
          )}
          {nextFund ? (
            <button
              type="button"
              onClick={() => goTo(nextFund.id)}
              className="flex max-w-[48%] cursor-pointer items-center gap-2 rounded-full bg-[var(--ink)] px-4 py-2 text-[12.5px] font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
            >
              <span className="truncate">
                Next: {nextFund.order}. {nextFund.shortTitle}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </button>
          ) : onOpenStudio ? (
            <button
              type="button"
              onClick={onOpenStudio}
              className="flex max-w-[48%] cursor-pointer items-center gap-2 rounded-full bg-[var(--ink)] px-4 py-2 text-[12.5px] font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
            >
              <span className="truncate">Open Practice Studio</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </button>
          ) : null}
        </nav>
      </article>
    </div>
  );
}
