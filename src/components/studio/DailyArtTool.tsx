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
    <div className="space-y-5">
      {/* Top toggle strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] p-1">
          <button
            type="button"
            onClick={() => setView('today')}
            className={`cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium ${
              view === 'today'
                ? 'bg-[var(--surface-elevated)] text-[var(--ink)] shadow-sm'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            {isToday ? 'Today’s masterpiece' : 'Featured work'}
          </button>
          <button
            type="button"
            onClick={() => setView('archive')}
            className={`cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium ${
              view === 'archive'
                ? 'bg-[var(--surface-elevated)] text-[var(--ink)] shadow-sm'
                : 'text-[var(--ink-secondary)]'
            }`}
          >
            Archive ({DAILY_ARTWORKS.length})
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {!isToday && view === 'today' && (
            <button
              type="button"
              onClick={() => setIndex(todayIdx)}
              className="cursor-pointer rounded-full border border-[var(--border)] px-3 py-1 text-[11.5px] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
            >
              Back to today
            </button>
          )}
          <button
            type="button"
            onClick={handleShuffle}
            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-1 text-[11.5px] font-medium text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <RefreshCw className="h-3 w-3" />
            Shuffle work
          </button>
        </div>
      </div>

      {view === 'today' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(280px,380px)_1fr]">
          {/* Artwork framed intact on a calm gallery mat + tap-to-zoom lightbox */}
          <div className="space-y-3">
            <div className="group relative flex min-h-[260px] items-center justify-center overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4 sm:p-5">
              {(apiLoading || (imageUrl && !imgLoaded)) && (
                <div className="absolute inset-4 flex animate-pulse flex-col items-center justify-center rounded-lg bg-[var(--border)]/50 text-center sm:inset-5">
                  <span className="font-mono-meta text-[11px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                    Loading plate…
                  </span>
                </div>
              )}
              {imageUrl ? (
                <button
                  ref={zoomTriggerRef}
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={`Zoom into ${art.title}`}
                  className={`relative flex w-full cursor-zoom-in items-center justify-center rounded-[4px] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-subtle)] ${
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
                    className="max-h-[420px] w-auto max-w-full rounded-[3px] border border-[var(--border)] object-contain shadow-[0_12px_32px_-12px_rgba(0,0,0,0.32)]"
                  />
                  <span className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white opacity-90 backdrop-blur-sm transition-opacity [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:opacity-100">
                    <Maximize2 className="h-3 w-3" />
                    Zoom
                  </span>
                </button>
              ) : !apiLoading ? (
                <div
                  className="flex aspect-[4/3] w-full flex-col justify-between rounded-lg p-5 text-white"
                  style={{
                    background: `linear-gradient(155deg, ${art.palette.colors[0]} 0%, ${art.palette.colors[2]} 70%, ${art.palette.colors[1]} 135%)`,
                  }}
                >
                  <span className="font-mono-meta text-[11px] tracking-[0.14em] uppercase opacity-80">
                    {art.movement}
                  </span>
                  <div>
                    <p className="font-serif-display text-2xl leading-tight">{art.title}</p>
                    <p className="mt-1 text-xs opacity-85">
                      {art.artist}, {art.year}
                    </p>
                    <div className="mt-4 flex gap-1.5">
                      {art.palette.colors.map((hex) => (
                        <span
                          key={hex}
                          className="h-4 w-4 rounded-full border border-white/40"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  setFavs((prev) =>
                    prev.includes(art.id) ? prev.filter((id) => id !== art.id) : [...prev, art.id]
                  )
                }
                className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border py-1.5 text-[11.5px] font-medium ${
                  isFav
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                <Heart className="h-3.5 w-3.5" fill={isFav ? 'currentColor' : 'none'} />
                <span>{isFav ? 'Favorited' : 'Favorite'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setSeen((prev) =>
                    prev.includes(art.id) ? prev.filter((id) => id !== art.id) : [...prev, art.id]
                  )
                }
                className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border py-1.5 text-[11.5px] font-medium ${
                  isSeen
                    ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]'
                    : 'border-[var(--border)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{isSeen ? 'Seen IRL' : 'Mark seen'}</span>
              </button>
            </div>
          </div>

          {/* Story, Artist Study Takeaway, Quiz, Note & Study Prompt */}
          <div className="space-y-4">
            <div>
              <span className="font-mono-meta text-[11px] tracking-[0.14em] text-[var(--accent)] uppercase">
                {art.movement} · {art.year}
              </span>
              <h3 className="font-serif-display mt-1 text-balance text-2xl text-[var(--ink)]">
                {art.title}
              </h3>
              <p className="text-[13px] text-[var(--ink-secondary)]">
                {art.artist} · {art.medium} · <span className="text-[var(--ink-muted)]">{art.museum}</span>
              </p>
            </div>

            <p className="text-pretty text-[13.5px] leading-relaxed text-[var(--ink)]">{art.story}</p>

            <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-4">
              <span className="font-mono-meta block text-[11px] tracking-[0.12em] text-[var(--accent)] uppercase">
                What to study as an artist
              </span>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--ink)]">
                {art.whatToStudy}
              </p>
              <button
                type="button"
                onClick={() =>
                  onSendStudyToCard(art.studyPrompt, art.studyConstraint, art.palette, art.title)
                }
                className="mt-3 cursor-pointer rounded-full bg-[var(--ink)] px-3.5 py-1.5 text-[11.5px] font-medium text-[var(--bg)] hover:opacity-90"
              >
                Do a master study on my card
              </button>
            </div>

            {/* Bite-sized DailyArt Quiz */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
              <span className="font-mono-meta block text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                Quick art history quiz
              </span>
              <p className="mt-1 text-[13px] font-medium text-[var(--ink)]">
                {art.quiz.question}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {art.quiz.options.map((opt, idx) => {
                  const chosen = selectedQuiz === idx;
                  const correct = idx === art.quiz.correctIndex;
                  const style =
                    selectedQuiz === null
                      ? 'border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                      : correct
                        ? 'border-emerald-600/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : chosen
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border)] opacity-55';
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedQuiz(idx)}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-[11.5px] transition-colors ${style}`}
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
                <p className="mt-2 text-[12px] text-[var(--ink-secondary)]">{art.quiz.fact}</p>
              )}
            </div>

            {/* Personal note */}
            <input
              type="text"
              value={notes[art.id] ?? ''}
              onChange={(e) => setNotes((prev) => ({ ...prev, [art.id]: e.target.value }))}
              placeholder="Write a personal note or gallery visit plan…"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40 sm:text-[12.5px]"
            />
          </div>
        </div>
      ) : (
        /* Archive view */
        <div className="space-y-4">
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: `All (${DAILY_ARTWORKS.length})` },
                { id: 'favs', label: `Favorites (${favs.length})` },
                { id: 'seen', label: `Seen IRL (${seen.length})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setArchiveFilter(f.id)}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium ${
                  archiveFilter === f.id
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredArchive.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--border-strong)] p-6 text-center text-[13px] text-[var(--ink-muted)]">
              Nothing saved here yet — tap Favorite or Mark seen on any masterpiece.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredArchive.map((item) => {
                const origIdx = DAILY_ARTWORKS.findIndex((a) => a.id === item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setIndex(origIdx);
                      setView('today');
                    }}
                    className="flex cursor-pointer flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] text-left transition-colors hover:border-[var(--accent)]"
                  >
                    <div
                      className="h-16 w-full"
                      style={{
                        background: `linear-gradient(120deg, ${item.palette.colors[0]}, ${item.palette.colors[2]}, ${item.palette.colors[1]})`,
                      }}
                    />
                    <div className="p-3.5">
                      <span className="font-mono-meta text-[11px] tracking-[0.1em] text-[var(--ink-muted)] uppercase">
                        {item.movement} · {item.year}
                      </span>
                      <p className="font-serif-display mt-0.5 text-[16px] text-[var(--ink)]">
                        {item.title}
                      </p>
                      <p className="text-[11.5px] text-[var(--ink-secondary)]">{item.artist}</p>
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
        description="Inspired by DailyArt’s Masterpiece of the Day, bite-sized art history stories, favorites & seen-in-real-life tracking, archive browser, and quick quizzes. Public-domain artwork previews courtesy of Wikimedia / Wikipedia where available."
      />

      {/* Fullscreen gallery lightbox for close brushwork & value inspection */}
      {lightboxOpen && imageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Fullscreen view of ${art.title}`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-auto overscroll-contain bg-[#100f0e]/92 p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close fullscreen view"
            className="absolute top-5 right-5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={imageUrl}
            alt={`${art.title} by ${art.artist}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-[92vw] rounded-[3px] object-contain shadow-2xl"
          />
          <p className="mt-4 text-center text-[13px] text-white/80">
            <span className="font-serif-display text-base text-white">{art.title}</span> — {art.artist} ({art.year})
          </p>
        </div>
      )}
    </div>
  );
}
