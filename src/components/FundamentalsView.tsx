import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, PlayCircle, Shuffle } from 'lucide-react';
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

  const allDrills = ART_FUNDAMENTALS.flatMap((f) => f.drills);
  const completedDrillObjects = allDrills.filter((d) => completedDrills.includes(d.id));
  const totalDrills = allDrills.length;

  // Drawabox Warmup Pool: pick a random already-practiced drill (falls back to first foundation drill)
  const handleStartWarmup = () => {
    const pool = completedDrillObjects.length > 0 ? completedDrillObjects : [ART_FUNDAMENTALS[0].drills[0]];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    onPracticeDrill(pick);
  };

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:gap-10">
      {/* Chapter index — underlined strip on mobile, ledger rail on desktop */}
      <nav
        aria-label="Art fundamentals curriculum"
        className="flex shrink-0 flex-col gap-3 lg:w-56"
      >
        <div className="flex items-baseline justify-between border-b border-[var(--border)] pb-2">
          <span className="text-[12px] font-medium text-[var(--ink-muted)]">
            Foundations
          </span>
          <span className="font-mono-meta text-[12px] tabular-nums text-[var(--accent)]">
            {completedDrills.length}/{totalDrills}
          </span>
        </div>

        <div className="subtle-scroll no-scrollbar flex gap-4 overflow-x-auto pb-1 lg:flex-col lg:gap-0 lg:divide-y lg:divide-[var(--border)] lg:overflow-visible">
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
                className={`flex shrink-0 cursor-pointer items-center justify-between gap-2 whitespace-nowrap border-b-2 pb-2 text-left text-[13px] transition-colors lg:border-b-0 lg:border-l-2 lg:py-2.5 lg:pl-3 ${
                  isActive
                    ? 'border-[var(--accent)] font-medium text-[var(--ink)] lg:bg-[var(--accent-soft)]'
                    : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                <span className="flex items-baseline gap-2">
                  <span className="font-mono-meta text-[11px] tabular-nums text-[var(--ink-muted)]">
                    0{fund.order}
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

        {/* Completed-only Warmup Pool (from Drawabox research) */}
        <button
          type="button"
          onClick={handleStartWarmup}
          className="flex cursor-pointer items-center justify-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-2 text-[12px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          title={
            completedDrillObjects.length > 0
              ? 'Pull a random drill from ones you already practiced'
              : 'Start the first foundational warmup drill'
          }
        >
          <Shuffle className="h-3.5 w-3.5" />
          <span>
            {completedDrillObjects.length > 0
              ? `Warmup pool (${completedDrillObjects.length})`
              : 'Start warmup'}
          </span>
        </button>
      </nav>

      {/* Active in-depth monograph lesson */}
      <article ref={articleRef} className="min-w-0 max-w-[68ch] flex-1 space-y-7 scroll-mt-6">
        <header className="border-b border-[var(--border)] pb-5">
          <span className="font-mono-meta text-[12px] tabular-nums text-[var(--accent)]">
            Chapter {String(active.order).padStart(2, '0')} / {String(ART_FUNDAMENTALS.length).padStart(2, '0')}
          </span>
          <h3 className="font-serif-display mt-1 text-balance text-[26px] leading-[1.2] text-[var(--ink)] sm:text-[32px]">
            {active.title}
          </h3>
          <p className="mt-1.5 text-[14px] font-medium text-[var(--ink-secondary)]">
            {active.tagline}
          </p>
          <p className="mt-3 text-pretty text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
            {active.overview}
          </p>
        </header>

        {/* Native interactive visual diagram */}
        <FundamentalVisual id={active.id} />

        {/* Key concepts */}
        <section>
          <h4 className="font-serif-display text-[20px] text-[var(--ink)]">
            Core concepts
          </h4>
          <div className="mt-3 grid grid-cols-1 gap-x-8 divide-y divide-[var(--border)] border-t border-b border-[var(--border)] sm:grid-cols-2">
            {active.keyConcepts.map((c) => (
              <div key={c.name} className="py-4">
                <p className="text-[14px] font-medium text-[var(--ink)]">{c.name}</p>
                <p className="mt-1 text-pretty text-[13px] leading-[1.55] text-[var(--ink-secondary)]">
                  {c.explanation}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Objective critique: symptom -> cause -> adjustment */}
        <section>
          <h4 className="font-serif-display text-[20px] text-[var(--ink)]">
            Common pitfalls and fixes
          </h4>
          <ul className="mt-3 divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
            {active.commonMistakes.map((m) => (
              <li
                key={m.mistake}
                className="py-3.5 text-[13px] leading-[1.55]"
              >
                <p>
                  <span className="font-medium text-[var(--ink)]">Symptom: </span>
                  <span className="text-[var(--ink-secondary)]">{m.mistake}</span>
                </p>
                <p className="mt-1">
                  <span className="font-medium text-[var(--accent)]">Adjustment: </span>
                  <span className="text-[var(--ink)]">{m.fix}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* Progressive practice drills */}
        <section>
          <h4 className="font-serif-display text-[20px] text-[var(--ink)]">
            Progressive drills
          </h4>
          <div className="mt-3 divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
            {active.drills.map((drill) => {
              const done = completedDrills.includes(drill.id);
              return (
                <div
                  key={drill.id}
                  className={`py-4 transition-colors ${done ? 'bg-[var(--accent-soft)]/50 px-3 -mx-3' : ''}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="text-[12px] text-[var(--ink-muted)] tabular-nums">
                        {drill.level}, {drill.minutes}m
                      </span>
                      <p className="font-serif-display mt-0.5 text-[18px] text-[var(--ink)]">
                        {drill.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleDrillComplete(drill.id)}
                        className={`flex h-7 cursor-pointer items-center gap-1 rounded-[2px] border px-2.5 text-[12px] font-medium transition-colors ${
                          done
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'border-[var(--border-strong)] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                        <span>{done ? 'Practiced' : 'Mark done'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onPracticeDrill(drill)}
                        className="flex h-7 cursor-pointer items-center rounded-[2px] bg-[var(--ink)] px-3 text-[12px] font-medium text-[var(--bg)] hover:opacity-90"
                      >
                        Try on card
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-pretty text-[13px] leading-[1.55] text-[var(--ink-secondary)]">
                    {drill.instructions}
                  </p>
                  <p className="mt-1.5 text-[12px] text-[var(--ink-muted)]">
                    Constraint: <span className="text-[var(--ink)]">{drill.constraint}</span>
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Self-critique + Colophon (Book & Video) */}
        <section className="grid grid-cols-1 gap-6 border-t border-[var(--border)] pt-6 sm:grid-cols-2">
          <div>
            <span className="block text-[12px] font-medium text-[var(--ink-muted)]">
              Self-check after drawing
            </span>
            <ul className="mt-2.5 space-y-2 text-[13px] leading-[1.5] text-[var(--ink)]">
              {active.selfCheck.map((q) => (
                <li key={q} className="flex gap-2">
                  <span className="font-mono-meta text-[12px] text-[var(--accent)]">–</span>
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-4 border-t border-[var(--border)] pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
            <div>
              <span className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-muted)]">
                <BookOpen className="h-3.5 w-3.5" />
                Colophon / reading
              </span>
              <p className="font-serif-display mt-1.5 text-[17px] text-[var(--ink)]">
                {active.recommendedBook.title}
              </p>
              <p className="text-[12px] text-[var(--ink-muted)]">
                {active.recommendedBook.author}
              </p>
            </div>

            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(active.videoSearch.query)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 self-start border-b border-[var(--accent)]/40 pb-0.5 text-[12px] font-medium text-[var(--accent)] hover:border-[var(--accent)]"
            >
              <PlayCircle className="h-3.5 w-3.5" />
              <span>{active.videoSearch.label}</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </section>

        {/* Previous / Next chapter pagination */}
        <nav
          aria-label="Lesson pagination"
          className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-5"
        >
          {prevFund ? (
            <button
              type="button"
              onClick={() => goTo(prevFund.id)}
              className="flex max-w-[48%] cursor-pointer items-center gap-2 border-b border-transparent pb-0.5 text-[13px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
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
              className="flex max-w-[48%] cursor-pointer items-center gap-2 rounded-[3px] bg-[var(--ink)] px-4 py-2 text-[12px] font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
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
              className="flex max-w-[48%] cursor-pointer items-center gap-2 rounded-[3px] bg-[var(--ink)] px-4 py-2 text-[12px] font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
            >
              <span className="truncate">Open Studio</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </button>
          ) : null}
        </nav>
      </article>
    </div>
  );
}
