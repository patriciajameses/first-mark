import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Check,
  Palette,
  PlayCircle,
  Sparkles,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ToolMedium, VibeTag } from '../types';
import type { ColorPalette } from '../types';
import { BrainstormingView } from './BrainstormingView';
import { ArtistPinBoardView } from './ArtistPinBoardView';
import { ALL_VIBES, TOOL_META } from '../data/prompts';
import { ART_SCHOOL_GUIDES } from '../data/artSchool';
import type { FundamentalDrill, FundamentalId } from '../data/fundamentals';
import { FundamentalsView } from './FundamentalsView';
import { LearningPlanView } from './LearningPlanView';
import {
  BOOK_SHELF,
  CAREER_SECTIONS,
  CURATED_ARTISTS,
  STRUCTURED_EXERCISES,
  SUPPLY_KITS,
  VIDEO_TUTORIALS,
  type StructuredExercise,
} from '../data/schoolLibrary';

export type SchoolTab =
  | 'plan'
  | 'brainstorm'
  | 'fundamentals'
  | 'books'
  | 'exercises'
  | 'artists'
  | 'supplies'
  | 'career';

interface SchoolModalProps {
  open: boolean;
  initialTab?: SchoolTab;
  activeTool: ToolMedium;
  completedCareerSteps: string[];
  completedDrills: string[];
  onToggleCareerStep: (id: string) => void;
  onToggleDrillComplete: (id: string) => void;
  onPracticeFundamentalDrill: (drill: FundamentalDrill) => void;
  onStartExercise: (exercise: StructuredExercise) => void;
  onUseStyleDrill: (drill: string, vibe: VibeTag) => void;
  onSendStyleMixToCard?: (
    sentence: string,
    constraint: string,
    palette: ColorPalette,
    styleDirection?: string
  ) => void;
  onOpenStudio?: () => void;
  onClose: () => void;
  asPage?: boolean;
}

const TABS: Array<{ id: SchoolTab; label: string }> = [
  { id: 'plan', label: 'My 12-Month Plan' },
  { id: 'brainstorm', label: 'Brainstorm' },
  { id: 'fundamentals', label: 'Fundamentals' },
  { id: 'books', label: 'Books' },
  { id: 'exercises', label: 'Exercises & videos' },
  { id: 'artists', label: 'Artists' },
  { id: 'supplies', label: 'Supplies & styles' },
  { id: 'career', label: 'Career & network' },
];

export function SchoolModal({
  open,
  initialTab = 'plan',
  activeTool,
  completedCareerSteps,
  completedDrills,
  onToggleCareerStep,
  onToggleDrillComplete,
  onPracticeFundamentalDrill,
  onStartExercise,
  onUseStyleDrill,
  onSendStyleMixToCard,
  onOpenStudio,
  onClose,
  asPage = false,
}: SchoolModalProps) {
  const [tab, setTab] = useState<SchoolTab>(initialTab);
  const [targetFundamental, setTargetFundamental] = useState<FundamentalId>('line');
  const [bookFilter, setBookFilter] = useState<string>('All');
  const [artistFilter, setArtistFilter] = useState<'all' | 'historical' | 'current'>('all');
  const [selectedStyleVibe, setSelectedStyleVibe] = useState<VibeTag>('Cozy');
  const [selectedSupplyTool, setSelectedSupplyTool] = useState<ToolMedium>(activeTool);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setSelectedSupplyTool(activeTool);
    }
  }, [open, initialTab, activeTool]);

  if (!open) return null;

  const bookCategories = ['All', 'Foundations', 'Color & light', 'Composition', 'Ink & mindset'];
  const filteredBooks =
    bookFilter === 'All'
      ? BOOK_SHELF
      : BOOK_SHELF.filter((b) => b.category === bookFilter);

  const filteredArtists =
    artistFilter === 'all'
      ? CURATED_ARTISTS
      : CURATED_ARTISTS.filter((a) => a.period === artistFilter);

  const activeSupplyKit =
    SUPPLY_KITS.find((kit) => kit.tool === selectedSupplyTool) ?? SUPPLY_KITS[0];

  const activeStyleGuide = ART_SCHOOL_GUIDES[selectedStyleVibe];

  const totalCareerSteps = CAREER_SECTIONS.reduce((sum, s) => sum + s.steps.length, 0);

  const inner = (
    <div
      className={
        asPage
          ? 'folio-sheet relative mx-auto my-5 flex w-[calc(100%-2rem)] max-w-5xl flex-1 flex-col px-5 py-6 sm:my-7 sm:w-[calc(100%-3rem)] sm:px-8 sm:py-9'
          : 'folio-sheet relative z-10 flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden'
      }
    >
        {/* Header */}
        <div
          className={`flex items-start justify-between gap-4 ${
            asPage ? 'pb-4' : 'px-6 py-5 sm:px-8'
          }`}
        >
          <div>
            {asPage ? (
              <h1 className="font-serif-display text-balance text-[28px] leading-[1.2] text-[var(--ink)] sm:text-[34px]">
                Curriculum &amp; library
              </h1>
            ) : (
              <h2 className="font-serif-display text-balance text-[24px] leading-[1.2] text-[var(--ink)] sm:text-[28px]">
                Curriculum &amp; library
              </h2>
            )}
          </div>
          {!asPage && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close library"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[3px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Underlined editorial tab strip */}
        <div
          className={`no-scrollbar overflow-x-auto border-b border-[var(--border)] ${
            asPage ? 'pb-0' : 'px-6 sm:px-8'
          }`}
        >
          <div className="inline-flex items-center gap-3.5 sm:gap-5">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`-mb-px shrink-0 cursor-pointer whitespace-nowrap border-b-2 pb-3 text-[12.5px] transition-colors focus-visible:outline-offset-[-2px] sm:text-[13px] ${
                  tab === t.id
                    ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                    : 'border-transparent text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div
          className={
            asPage
              ? 'flex-1 py-7'
              : 'subtle-scroll flex-1 overflow-y-auto overscroll-contain px-6 py-6 sm:px-8'
          }
        >
          {/* TAB -1: MY 12-MONTH LEARNING PLAN (ART 101 LEARNING OUTCOMES) */}
          {tab === 'plan' && (
            <LearningPlanView
              onOpenFundamental={(id) => {
                setTargetFundamental(id);
                setTab('fundamentals');
              }}
            />
          )}

          {/* TAB 0: ART FUNDAMENTALS CURRICULUM */}
          {/* TAB: BRAINSTORMING PLAYGROUND */}
          {tab === 'brainstorm' && (
            <BrainstormingView
              onSendIdeaToCard={(sentence, constraint) => {
                if (onSendStyleMixToCard) {
                  onSendStyleMixToCard(
                    sentence,
                    constraint,
                    { name: 'Brainstorm Spark', colors: ['#4d6d60', '#c9b3dc', '#e8d9c4'] },
                    'Playful brainstorm experiment'
                  );
                  onClose();
                }
              }}
            />
          )}

          {tab === 'fundamentals' && (
            <FundamentalsView
              completedDrills={completedDrills}
              initialFundamental={targetFundamental}
              onToggleDrillComplete={onToggleDrillComplete}
              onPracticeDrill={(drill) => {
                onPracticeFundamentalDrill(drill);
                onClose();
              }}
              onOpenStudio={onOpenStudio}
            />
          )}

          {/* TAB 1: BOOKS */}
          {tab === 'books' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
                <p className="text-[13px] text-[var(--ink-secondary)]">
                  Classics and practical modern manuals.
                </p>
                <div className="flex flex-wrap gap-4">
                  {bookCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setBookFilter(cat)}
                      className={`cursor-pointer border-b pb-0.5 text-[12px] transition-colors ${
                        bookFilter === cat
                          ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                          : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-x-8 divide-y divide-[var(--border)] sm:grid-cols-2">
                {filteredBooks.map((book) => (
                  <article
                    key={book.title}
                    className="flex flex-col justify-between py-5"
                  >
                    <div>
                      <span className="text-[12px] font-medium text-[var(--accent)]">
                        {book.category}
                      </span>
                      <h3 className="font-serif-display mt-1 text-[20px] leading-[1.3] text-[var(--ink)]">
                        {book.title}
                      </h3>
                      <p className="text-[13px] text-[var(--ink-muted)]">
                        {book.author}
                      </p>
                      <p className="mt-2 max-w-[54ch] text-pretty text-[13px] leading-[1.55] text-[var(--ink-secondary)]">
                        {book.why}
                      </p>
                    </div>
                    <p className="mt-2.5 text-[12px] text-[var(--ink-muted)]">
                      Best for: <span className="text-[var(--ink)]">{book.bestFor}</span>
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: EXERCISES & VIDEOS */}
          {tab === 'exercises' && (
            <div className="space-y-9">
              {/* Structured Exercises */}
              <section>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                  <h3 className="font-serif-display text-xl text-[var(--ink)]">
                    Structured art exercises
                  </h3>
                </div>
                <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
                  Pick one to load straight onto your active prompt card with the matching timer.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-x-8 divide-y divide-[var(--border)] border-t border-b border-[var(--border)] sm:grid-cols-2">
                  {STRUCTURED_EXERCISES.map((ex) => (
                    <article
                      key={ex.id}
                      className="flex flex-col justify-between py-5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[12px]">
                          <span className="text-[var(--ink-muted)] tabular-nums">
                            {ex.level}, {ex.minutes}m
                          </span>
                          <span className="text-[var(--accent)]">
                            {ex.focus}
                          </span>
                        </div>
                        <h4 className="font-serif-display mt-1.5 text-[20px] text-[var(--ink)]">
                          {ex.title}
                        </h4>
                        <ol className="mt-2.5 space-y-1.5 text-[13px] leading-[1.5] text-[var(--ink-secondary)]">
                          {ex.steps.map((step, i) => (
                            <li key={step} className="flex gap-2">
                              <span className="font-mono-meta shrink-0 text-[11px] tabular-nums text-[var(--accent)]">
                                {i + 1}.
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onStartExercise(ex);
                          onClose();
                        }}
                        className="mt-4 self-start cursor-pointer rounded-[3px] bg-[var(--ink)] px-4 py-1.5 text-[12px] font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
                      >
                        Try exercise ({ex.minutes}m)
                      </button>
                    </article>
                  ))}
                </div>
              </section>

              {/* Free Video Tutorials */}
              <section className="border-t border-[var(--border)] pt-7">
                <div className="flex items-center gap-2">
                  <PlayCircle className="h-4 w-4 text-[var(--accent)]" />
                  <h3 className="font-serif-display text-xl text-[var(--ink)]">
                    Free video tutorial channels
                  </h3>
                </div>
                <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
                  Free full-length video instructors.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-x-8 divide-y divide-[var(--border)] border-t border-b border-[var(--border)] sm:grid-cols-2">
                  {VIDEO_TUTORIALS.map((vid) => (
                    <article
                      key={vid.creator}
                      className="flex flex-col justify-between py-5"
                    >
                      <div>
                        <h4 className="font-serif-display text-[19px] text-[var(--ink)]">
                          {vid.creator}
                        </h4>
                        <p className="text-[12px] font-medium text-[var(--accent)]">
                          {vid.series}
                        </p>
                        <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                          {vid.bestFor}
                        </p>
                        <p className="mt-2 text-[11.5px] text-[var(--ink-muted)]">
                          Start with: <span className="text-[var(--ink)]">{vid.startHere}</span>
                        </p>
                      </div>
                      <a
                        href={`https://www.youtube.com/results?search_query=${encodeURIComponent(vid.searchQuery)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3.5 inline-flex items-center gap-1 self-start text-[12px] font-medium text-[var(--ink)] hover:text-[var(--accent)]"
                      >
                        <span>Watch on YouTube</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* TAB 3: ARTISTS (HISTORICAL + CURRENT) */}
          {tab === 'artists' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
                <p className="text-[13px] text-[var(--ink-secondary)]">
                  Historical masters and working artists to study.
                </p>
                <div className="flex items-center gap-4">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 'historical', label: 'Historical' },
                      { id: 'current', label: 'Current' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setArtistFilter(opt.id)}
                      className={`cursor-pointer border-b pb-0.5 text-[12px] transition-colors ${
                        artistFilter === opt.id
                          ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                          : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-x-8 divide-y divide-[var(--border)] sm:grid-cols-2 lg:grid-cols-3">
                {filteredArtists.map((artist) => (
                  <article
                    key={artist.name}
                    className="flex flex-col justify-between py-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[12px]">
                        <span
                          className={
                            artist.period === 'historical'
                              ? 'text-[var(--ink-muted)]'
                              : 'font-medium text-[var(--accent)]'
                          }
                        >
                          {artist.period === 'historical' ? 'Historical' : 'Current'}
                        </span>
                        <span className="text-[var(--ink-muted)]">
                          {artist.vibe}
                        </span>
                      </div>
                      <h3 className="font-serif-display mt-1.5 text-[20px] leading-[1.3] text-[var(--ink)]">
                        {artist.name}
                      </h3>
                      <p className="text-[12px] text-[var(--ink-muted)]">
                        {artist.eraOrLocation}, {artist.medium}
                      </p>
                      <p className="mt-2 text-pretty text-[13px] leading-[1.55] text-[var(--ink-secondary)]">
                        <span className="font-medium text-[var(--ink)]">Study for: </span>
                        {artist.studyFor}
                      </p>
                    </div>
                    <a
                      href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(`${artist.name} artwork`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3.5 inline-flex items-center gap-1 self-start text-[12px] font-medium text-[var(--ink)] hover:text-[var(--accent)]"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>Browse work</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: PIN BOARD, SUPPLIES & STYLE DEEP-DIVES */}
          {tab === 'supplies' && (
            <div className="space-y-9">
              {/* Artist Pin Board & Style Mixer — Tactile Studio Corkboard */}
              <section>
                <ArtistPinBoardView
                  onSendStyleMixToCard={(sentence, constraint, palette, styleDirection) => {
                    if (onSendStyleMixToCard) {
                      onSendStyleMixToCard(sentence, constraint, palette, styleDirection);
                      onClose();
                    }
                  }}
                />
              </section>

              {/* Art Supply Kits */}
              <section className="border-t border-[var(--border)] pt-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Wrench className="h-4 w-4 text-[var(--accent)]" />
                    <h3 className="font-serif-display text-xl text-[var(--ink)]">
                      Art supply suggestions
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {SUPPLY_KITS.map((kit) => (
                      <button
                        key={kit.tool}
                        type="button"
                        onClick={() => setSelectedSupplyTool(kit.tool)}
                        className={`cursor-pointer border-b pb-0.5 text-[12px] font-medium transition-colors ${
                          selectedSupplyTool === kit.tool
                            ? 'border-[var(--accent)] text-[var(--ink)]'
                            : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {TOOL_META[kit.tool].shortLabel}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="folio-sheet mt-4 p-5 sm:p-6">
                  <h4 className="font-serif-display text-[21px] text-[var(--ink)]">
                    {activeSupplyKit.title}
                  </h4>
                  <p className="mt-1 text-[13px] text-[var(--ink-muted)]">
                    {activeSupplyKit.note}
                  </p>

                  <div className="mt-5 grid grid-cols-1 gap-6 border-t border-[var(--border)] pt-4 sm:grid-cols-2 sm:divide-x sm:divide-[var(--border)]">
                    <div>
                      <span className="text-[12px] font-medium text-[var(--accent)]">
                        Start with (minimal)
                      </span>
                      <ul className="mt-2 space-y-1.5 text-[13px] leading-[1.5] text-[var(--ink)]">
                        {activeSupplyKit.startWith.map((item) => (
                          <li key={item} className="flex gap-2">
                            <span className="text-[var(--accent)]">–</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="sm:pl-6">
                      <span className="text-[12px] font-medium text-[var(--ink-muted)]">
                        Upgrade later (optional)
                      </span>
                      <ul className="mt-2 space-y-1.5 text-[13px] leading-[1.5] text-[var(--ink-secondary)]">
                        {activeSupplyKit.upgradeLater.map((item) => (
                          <li key={item} className="flex gap-2">
                            <span className="text-[var(--ink-muted)]">–</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </section>

              {/* Style Deep-Dives */}
              <section className="border-t border-[var(--border)] pt-7">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-[var(--accent)]" />
                  <h3 className="font-serif-display text-xl text-[var(--ink)]">
                    Style deep-dives
                  </h3>
                </div>

                <div className="mt-3 flex flex-wrap gap-3">
                  {ALL_VIBES.map((vibe) => (
                    <button
                      key={vibe}
                      type="button"
                      onClick={() => setSelectedStyleVibe(vibe)}
                      className={`cursor-pointer border-b pb-0.5 text-[12px] transition-colors ${
                        selectedStyleVibe === vibe
                          ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                          : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {vibe}
                    </button>
                  ))}
                </div>

                <div className="folio-sheet mt-4 p-5 sm:p-6">
                  <h4 className="font-serif-display text-[22px] text-[var(--ink)]">
                    {selectedStyleVibe}
                  </h4>
                  <p className="mt-1.5 max-w-[65ch] text-pretty text-[14px] leading-[1.55] text-[var(--ink-secondary)]">
                    {activeStyleGuide.summary}
                  </p>

                  <div className="mt-4 grid grid-cols-1 divide-y divide-[var(--border)] border-t border-b border-[var(--border)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                    {[
                      { label: 'Shapes', text: activeStyleGuide.breakdown.shapes },
                      { label: 'Colors', text: activeStyleGuide.breakdown.colors },
                      { label: 'Line weight', text: activeStyleGuide.breakdown.lineWeight },
                    ].map((row) => (
                      <div key={row.label} className="py-3.5 sm:px-4 sm:first:pl-0 sm:last:pr-0">
                        <span className="text-[12px] font-medium text-[var(--ink-muted)]">
                          {row.label}
                        </span>
                        <p className="mt-1 text-[13px] leading-[1.5] text-[var(--ink)]">
                          {row.text}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-l-2 border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-3">
                    <p className="max-w-lg text-[13px] leading-[1.5] text-[var(--ink)]">
                      <span className="mr-2 font-medium text-[var(--accent)]">
                        Drill:
                      </span>
                      {activeStyleGuide.drill}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onUseStyleDrill(activeStyleGuide.drill, selectedStyleVibe);
                        onClose();
                      }}
                      className="shrink-0 cursor-pointer rounded-[3px] bg-[var(--accent)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--accent-ink)] hover:opacity-90"
                    >
                      Load drill
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* TAB 5: CAREER & NETWORKING */}
          {tab === 'career' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-[var(--accent)]" />
                    <h3 className="font-serif-display text-xl text-[var(--ink)]">
                      Career-building &amp; networking
                    </h3>
                  </div>
                  <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
                    Saved locally in this browser.
                  </p>
                </div>
                <span className="font-mono-meta border-b border-[var(--border-strong)] pb-0.5 text-[12px] tabular-nums text-[var(--ink-secondary)]">
                  {completedCareerSteps.length} / {totalCareerSteps} checked
                </span>
              </div>

              <div className="grid grid-cols-1 gap-x-8 divide-y divide-[var(--border)] border-t border-b border-[var(--border)] sm:grid-cols-2">
                {CAREER_SECTIONS.map((section) => (
                  <article key={section.id} className="py-5">
                    <h4 className="font-serif-display text-[19px] text-[var(--ink)]">
                      {section.title}
                    </h4>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
                      {section.summary}
                    </p>

                    <ul className="mt-4 space-y-2.5">
                      {section.steps.map((step) => {
                        const checked = completedCareerSteps.includes(step.id);
                        return (
                          <li key={step.id}>
                            <button
                              type="button"
                              onClick={() => onToggleCareerStep(step.id)}
                              className="flex w-full cursor-pointer items-start gap-2.5 text-left"
                            >
                              <span
                                className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors ${
                                  checked
                                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                                    : 'border-[var(--border-strong)] bg-transparent'
                                }`}
                              >
                                {checked && <Check className="h-3 w-3" />}
                              </span>
                              <span
                                className={`text-[12.5px] leading-snug ${
                                  checked
                                    ? 'text-[var(--ink-muted)] line-through'
                                    : 'text-[var(--ink)]'
                                }`}
                              >
                                {step.text}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Quiet footer note */}
        <div
          className={`flex items-center justify-between border-t border-[var(--border)] text-[11.5px] text-[var(--ink-muted)] ${
            asPage ? 'mt-8 pt-4' : 'px-6 py-3 sm:px-8'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            All checklist progress stays private in your browser.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)]"
          >
            Back to prompt
          </button>
        </div>
      </div>
  );

  if (asPage) return inner;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-label="DIY Art School Library"
    >
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      {inner}
    </div>
  );
}
