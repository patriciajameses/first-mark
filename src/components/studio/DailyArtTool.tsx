import { Check, Eye, Heart, Maximize2, RefreshCw, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DAILY_ARTWORKS, getDailyArtworkIndex, type DailyArtwork } from '../../data/dailyArtWorks';
import type { ColorPalette } from '../../types';
import { ToolCredit } from './ToolCredit';

const STORAGE_FAV = 'diy-art-school:dailyart-favs:v1';
const STORAGE_SEEN = 'diy-art-school:dailyart-seen:v1';
const STORAGE_NOTES = 'diy-art-school:dailyart-notes:v1';

interface DailyArtToolProps {
  onSendStudyToCard: (prompt: string, constraint: string, palette: ColorPalette, title: string) => void;
}

export function DailyArtTool({ onSendStudyToCard }: DailyArtToolProps) {
  const todayIdx = getDailyArtworkIndex();
  const [index, setIndex] = useState(todayIdx);
  const [view, setView] = useState<'today' | 'archive'>('today');
  const [archiveFilter, setArchiveFilter] = useState<'all' | 'favs' | 'seen'>('all');
  const [selectedQuiz, setSelectedQuiz] = useState<number | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [apiLoading, setApiLoading] = useState(true);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const zoomTriggerRef = useRef<HTMLButtonElement | null>(null);
  const wasLightboxOpenRef = useRef(false);

  const [favs, setFavs] = useState<string[]>(() => {
    try {
      const r = localStorage.getItem(STORAGE_FAV);
      return r ? (JSON.parse(r) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [seen, setSeen] = useState<string[]>(() => {
    try {
      const r = localStorage.getItem(STORAGE_SEEN);
      return r ? (JSON.parse(r) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [notes, setNotes] = useState<Record<string, string>>(() => {
    try {
      const r = localStorage.getItem(STORAGE_NOTES);
      return r ? (JSON.parse(r) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try { localStorage.setItem(STORAGE_FAV, JSON.stringify(favs)); } catch { /* ignore */ }
  }, [favs]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_SEEN, JSON.stringify(seen)); } catch { /* ignore */ }
  }, [seen]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_NOTES, JSON.stringify(notes)); } catch { /* ignore */ }
  }, [notes]);

  const art: DailyArtwork = DAILY_ARTWORKS[index % DAILY_ARTWORKS.length];
  const plateNum = String((index % DAILY_ARTWORKS.length) + 1).padStart(2, '0');

  // Fetch genuine public-domain artwork thumbnail via Wikipedia API (origin=* enables clean CORS)
  useEffect(() => {
    let cancelled = false;
    setImageUrl(null);
    setApiLoading(true);
    setImgLoaded(false);
    setSelectedQuiz(null);
    setLightboxOpen(false);

    const controller = new AbortController();
    const wikiQuery = `${art.title} ${art.artist}`;
    fetch(
      `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(wikiQuery)}&gsrlimit=1&prop=pageimages&pithumbsize=960&format=json&origin=*`,
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { query?: { pages?: Record<string, { thumbnail?: { source?: string } }> } } | null) => {
        const pages = json?.query?.pages;
        const first = pages ? Object.values(pages)[0] : undefined;
        const src = first?.thumbnail?.source;
        if (!cancelled) {
          setImageUrl(src ?? null);
          setApiLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setApiLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [art.id, art.title, art.artist]);

  useEffect(() => {
    if (lightboxOpen) {
      wasLightboxOpenRef.current = true;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopImmediatePropagation();
          setLightboxOpen(false);
        }
      };
      window.addEventListener('keydown', onKey, true);
      return () => window.removeEventListener('keydown', onKey, true);
    }
    if (wasLightboxOpenRef.current) {
      wasLightboxOpenRef.current = false;
      zoomTriggerRef.current?.focus();
    }
  }, [lightboxOpen]);

  const isFav = favs.includes(art.id);
  const isSeen = seen.includes(art.id);
  const isToday = index === todayIdx;

  const filteredArchive = DAILY_ARTWORKS.filter((item) => {
    if (archiveFilter === 'favs') return favs.includes(item.id);
    if (archiveFilter === 'seen') return seen.includes(item.id);
    return true;
  });

  const handleShuffle = () => {
    setView('today');
    let next = Math.floor(Math.random() * DAILY_ARTWORKS.length);
    if (next === index) next = (index + 1) % DAILY_ARTWORKS.length;
    setIndex(next);
  };

  return (
    <div className="space-y-6">
      {/* Underlined top switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => setView('today')}
            className={`cursor-pointer border-b pb-0.5 text-[13px] transition-colors ${
              view === 'today'
                ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            {isToday ? 'Today’s plate' : 'Featured plate'}
          </button>
          <button
            type="button"
            onClick={() => setView('archive')}
            className={`cursor-pointer border-b pb-0.5 text-[13px] tabular-nums transition-colors ${
              view === 'archive'
                ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            Archive ({DAILY_ARTWORKS.length})
          </button>
        </div>

        <div className="flex items-center gap-3 text-[12px]">
          {!isToday && view === 'today' && (
            <button
              type="button"
              onClick={() => setIndex(todayIdx)}
              className="cursor-pointer border-b border-transparent pb-0.5 text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
            >
              Back to today
            </button>
          )}
          <button
            type="button"
            onClick={handleShuffle}
            className="flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-1.5 font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <RefreshCw className="h-3 w-3" />
            Shuffle plate
          </button>
        </div>
      </div>

      {view === 'today' ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(280px,400px)_1fr]">
          {/* Museum plate mat with registration marks */}
          <div className="space-y-3">
            <div className="reg-marks group relative flex min-h-[260px] items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-subtle)] p-4 sm:p-6">
              {(apiLoading || (imageUrl && !imgLoaded)) && (
                <div className="absolute inset-5 flex animate-pulse flex-col items-center justify-center bg-[var(--border)]/40 text-center">
                  <span className="text-[12px] text-[var(--ink-muted)]">
                    Loading plate…
                  </span>
                </div>
              )}
              {imageUrl ? (
                <button
                  ref={zoomTriggerRef}
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={`Inspect ${art.title} fullscreen`}
                  className={`relative flex w-full cursor-zoom-in items-center justify-center transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-subtle)] ${
                    imgLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <img
                    src={imageUrl}
                    alt={`${art.title} by ${art.artist}`}
                    onLoad={() => setImgLoaded(true)}
                    onError={() => {
                      setImageUrl(null);
                      setImgLoaded(false);
                    }}
                    className="max-h-[420px] w-auto max-w-full rounded-[2px] border border-[var(--border)] object-contain shadow-[0_8px_24px_-12px_rgba(0,0,0,0.3)]"
                  />
                </button>
              ) : !apiLoading ? (
                <div
                  className="flex aspect-[4/3] w-full flex-col justify-between p-5 text-white"
                  style={{
                    background: `linear-gradient(155deg, ${art.palette.colors[0]} 0%, ${art.palette.colors[2]} 70%, ${art.palette.colors[1]} 135%)`,
                  }}
                >
                  <span className="text-[12px] opacity-85">{art.movement}</span>
                  <div>
                    <p className="font-serif-display text-[24px] leading-[1.2]">{art.title}</p>
                    <p className="mt-1 text-[12px] opacity-85">
                      {art.artist}, {art.year}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Quiet plate caption & actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <span className="font-mono-meta tabular-nums text-[var(--ink-muted)]">
                pl. {plateNum}
                {imageUrl && (
                  <>
                    {' '}
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      className="ml-2 inline-flex cursor-pointer items-center gap-1 font-sans text-[12px] text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] hover:text-[var(--accent)]"
                    >
                      <Maximize2 className="h-3 w-3" />
                      Inspect
                    </button>
                  </>
                )}
              </span>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    setFavs((prev) =>
                      prev.includes(art.id) ? prev.filter((id) => id !== art.id) : [...prev, art.id]
                    )
                  }
                  className={`flex cursor-pointer items-center gap-1 border-b pb-0.5 font-medium transition-colors ${
                    isFav
                      ? 'border-[var(--accent)] text-[var(--accent)]'
                      : 'border-transparent text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Heart className="h-3.5 w-3.5" fill={isFav ? 'currentColor' : 'none'} />
                  <span>{isFav ? 'Saved' : 'Save'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSeen((prev) =>
                      prev.includes(art.id) ? prev.filter((id) => id !== art.id) : [...prev, art.id]
                    )
                  }
                  className={`flex cursor-pointer items-center gap-1 border-b pb-0.5 font-medium transition-colors ${
                    isSeen
                      ? 'border-[var(--ink)] text-[var(--ink)]'
                      : 'border-transparent text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{isSeen ? 'Seen IRL' : 'Mark seen'}</span>
                </button>
              </div>
            </div>

            {/* Extracted pigment strip for this plate */}
            <div className="flex items-center gap-1.5 border-t border-[var(--border)] pt-3">
              {art.palette.colors.map((hex) => (
                <div key={hex} className="flex-1">
                  <div
                    className="h-4 w-full rounded-[1px] border border-[var(--border)]"
                    style={{ backgroundColor: hex }}
                  />
                  <span className="font-mono-meta mt-1 block text-[11px] tabular-nums text-[var(--ink-muted)]">
                    {hex.toLowerCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Museum Tombstone Label, Story, Study Cue, Quiz & Field Note */}
          <div className="space-y-6">
            <div className="border-b border-[var(--border)] pb-4">
              <p className="text-[13px] font-medium text-[var(--ink-secondary)]">
                {art.artist}
              </p>
              <h3 className="font-serif-display mt-0.5 text-balance text-[26px] leading-[1.2] text-[var(--ink)] sm:text-[30px]">
                {art.title}
                <span className="ml-2 font-mono-meta text-[15px] font-normal tabular-nums text-[var(--ink-muted)]">
                  {art.year}
                </span>
              </h3>
              <dl className="mt-2 space-y-0.5 text-[12px] text-[var(--ink-muted)]">
                <div>{art.medium}</div>
                <div>{art.movement}</div>
                <div>{art.museum}</div>
              </dl>
            </div>

            <p className="max-w-[65ch] text-pretty text-[15px] leading-[1.6] text-[var(--ink)]">
              {art.story}
            </p>

            {/* Single left-ruled Study Note */}
            <div className="border-l-2 border-[var(--accent)] bg-[var(--accent-soft)] p-4">
              <span className="block text-[12px] font-medium text-[var(--accent)]">
                Look closer (what to study)
              </span>
              <p className="mt-1 text-pretty text-[13px] leading-[1.55] text-[var(--ink)]">
                {art.whatToStudy}
              </p>
              <button
                type="button"
                onClick={() =>
                  onSendStudyToCard(art.studyPrompt, art.studyConstraint, art.palette, art.title)
                }
                className="mt-3 cursor-pointer rounded-[3px] bg-[var(--accent)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--accent-ink)] hover:opacity-90"
              >
                Load master study on card
              </button>
            </div>

            {/* Open pamphlet quiz (uses theme sage tokens, zero hardcoded emerald!) */}
            <div className="border-t border-[var(--border)] pt-4">
              <span className="block text-[12px] font-medium text-[var(--ink-muted)]">
                Quick check
              </span>
              <p className="mt-1 text-[14px] font-medium text-[var(--ink)]">
                {art.quiz.question}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {art.quiz.options.map((opt, idx) => {
                  const chosen = selectedQuiz === idx;
                  const correct = idx === art.quiz.correctIndex;
                  const style =
                    selectedQuiz === null
                      ? 'border-[var(--border-strong)] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                      : correct
                        ? 'border-sage bg-sage-soft font-medium text-sage-ink'
                        : chosen
                          ? 'border-[var(--cedar)] bg-[var(--bg-subtle)] text-[var(--ink)]'
                          : 'border-[var(--border)] opacity-55';
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedQuiz(idx)}
                      className={`cursor-pointer rounded-[2px] border px-3 py-1.5 text-[12px] transition-colors ${style}`}
                    >
                      {selectedQuiz !== null && correct && (
                        <Check className="mr-1 inline h-3 w-3" />
                      )}
                      {opt}
                    </button>
                  );
                })}
              </div>
              {selectedQuiz !== null && (
                <p className="mt-2.5 text-[13px] leading-[1.5] text-[var(--ink-secondary)]">
                  {art.quiz.fact}
                </p>
              )}
            </div>

            {/* Bottom-ruled field note */}
            <div className="pt-1">
              <label
                htmlFor="daily-art-note"
                className="block text-[12px] font-medium text-[var(--ink-muted)]"
              >
                Field note
              </label>
              <input
                id="daily-art-note"
                type="text"
                value={notes[art.id] ?? ''}
                onChange={(e) => setNotes((prev) => ({ ...prev, [art.id]: e.target.value }))}
                placeholder="Write a personal note or gallery visit plan…"
                className="mt-1 w-full border-b border-[var(--border-strong)] bg-transparent px-0.5 py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
              />
            </div>
          </div>
        </div>
      ) : (
        /* Archive pigment-plate ledger */
        <div className="space-y-4">
          <div className="flex items-center gap-4 border-b border-[var(--border)] pb-2.5">
            {(
              [
                { id: 'all', label: `All (${DAILY_ARTWORKS.length})` },
                { id: 'favs', label: `Saved (${favs.length})` },
                { id: 'seen', label: `Seen IRL (${seen.length})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setArchiveFilter(f.id)}
                className={`cursor-pointer border-b pb-0.5 text-[12px] tabular-nums transition-colors ${
                  archiveFilter === f.id
                    ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                    : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredArchive.length === 0 ? (
            <p className="border border-dashed border-[var(--border-strong)] p-6 text-center text-[13px] text-[var(--ink-muted)]">
              Nothing saved here yet. Mark a plate as Saved or Seen IRL.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredArchive.map((item) => {
                const origIdx = DAILY_ARTWORKS.findIndex((a) => a.id === item.id);
                const pNo = String(origIdx + 1).padStart(2, '0');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setIndex(origIdx);
                      setView('today');
                    }}
                    className="group flex cursor-pointer flex-col border-b border-[var(--border)] pb-4 text-left transition-colors hover:border-[var(--accent)]"
                  >
                    <div className="flex h-12 w-full overflow-hidden border border-[var(--border)]">
                      {item.palette.colors.map((hex) => (
                        <div
                          key={hex}
                          className="h-full flex-1"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    <div className="pt-2.5">
                      <span className="font-mono-meta text-[11px] tabular-nums text-[var(--ink-muted)]">
                        pl. {pNo}, {item.year}
                      </span>
                      <p className="font-serif-display mt-0.5 text-[17px] leading-[1.3] text-[var(--ink)] group-hover:text-[var(--accent)]">
                        {item.title}
                      </p>
                      <p className="text-[12px] text-[var(--ink-secondary)]">{item.artist}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <ToolCredit
        name="DailyArt"
        url="https://www.getdailyart.com/"
        description="Inspired by DailyArt’s daily artwork stories, archive browsing, favorites, seen-in-real-life tracking, and quick quizzes. Public-domain artwork previews courtesy of Wikimedia / Wikipedia."
      />

      {/* Fullscreen gallery lightbox */}
      {lightboxOpen && imageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Fullscreen view of ${art.title}`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-auto overscroll-contain bg-[#101311]/94 p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close fullscreen view"
            className="absolute top-5 right-5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-[3px] border border-white/25 bg-white/5 text-white hover:bg-white/15"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={imageUrl}
            alt={`${art.title} by ${art.artist}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-[92vw] rounded-[2px] object-contain shadow-2xl"
          />
          <p className="mt-4 text-center text-[13px] text-white/80">
            <span className="font-serif-display text-[17px] text-white">{art.title}</span>, {art.artist} ({art.year})
          </p>
        </div>
      )}
    </div>
  );
}
