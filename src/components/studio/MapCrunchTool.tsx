import {
  ArrowUpRight,
  Bookmark,
  Compass,
  EyeOff,
  ExternalLink,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { playGentleChime } from '../../utils/chime';
import { ToolCredit } from './ToolCredit';

type MapMode = 'anywhere' | 'urban' | 'indoor' | 'stealth';

interface CuratedSpot {
  id: string;
  place: string;
  region: string;
  focus: string;
  lighting: string;
  query: string;
  mapCrunchUrl: string;
}

const CURATED_SPOTS: CuratedSpot[] = [
  {
    id: 'kyoto-gion',
    place: 'Gion lantern alley, Kyoto',
    region: 'Japan',
    focus: '1-point wooden eaves & vertical signage',
    lighting: 'Warm dusk paper glow vs cool slate shadow',
    query: 'https://www.google.com/maps/@35.0037,135.7751,3a,75y,90h,90t/data=!3m6!1e1!3m4!1sAF1QipM!2e0!7i16384!8i8192',
    mapCrunchUrl: 'https://www.mapcrunch.com/p/35.0037_135.7751_90_0_0',
  },
  {
    id: 'paris-montmartre',
    place: 'Rue de l’Abreuvoir, Montmartre',
    region: 'France',
    focus: 'Curving cobblestone slope & ivy facade',
    lighting: 'Soft overcast Parisian limestone values',
    query: 'https://www.google.com/maps/search/?api=1&query=Rue+de+l%27Abreuvoir+Montmartre+Paris',
    mapCrunchUrl: 'https://www.mapcrunch.com/p/48.8878_2.3375_240_-5_0',
  },
  {
    id: 'lisbon-alfama',
    place: 'Alfama tram steps, Lisbon',
    region: 'Portugal',
    focus: 'Stacked terracotta roofs & sharp steep incline',
    lighting: 'Golden afternoon glare & cool tile shade',
    query: 'https://www.google.com/maps/search/?api=1&query=Alfama+Lisbon+Portugal',
    mapCrunchUrl: 'https://www.mapcrunch.com/p/38.7117_-9.1303_120_0_0',
  },
  {
    id: 'venice-dorsoduro',
    place: 'Canal bridge, Dorsoduro',
    region: 'Italy',
    focus: 'Mirror reflections & shutter rhythm',
    lighting: 'Muted ochre wall glow bouncing off emerald water',
    query: 'https://www.google.com/maps/search/?api=1&query=Dorsoduro+Venice+Italy',
    mapCrunchUrl: 'https://www.mapcrunch.com/p/45.4307_12.3266_60_0_0',
  },
  {
    id: 'chefchaouen',
    place: 'Blue stepped lane, Chefchaouen',
    region: 'Morocco',
    focus: 'Monochromatic blue value study & potted accents',
    lighting: 'Deep cobalt shadow pockets under bright archways',
    query: 'https://www.google.com/maps/search/?api=1&query=Chefchaouen+Morocco',
    mapCrunchUrl: 'https://www.mapcrunch.com/p/35.1688_-5.2636_35_5_0',
  },
  {
    id: 'reykjavik',
    place: 'Hallgrímur hillside street, Reykjavík',
    region: 'Iceland',
    focus: 'Clean Nordic gabled silhouettes & parked cars',
    lighting: 'Low pastel blue-hour light on painted corrugated iron',
    query: 'https://www.google.com/maps/search/?api=1&query=Skolavordustigur+Reykjavik+Iceland',
    mapCrunchUrl: 'https://www.mapcrunch.com/p/64.1436_-21.9296_150_0_0',
  },
  {
    id: 'prague-oldtown',
    place: 'Cobblestone corner, Prague',
    region: 'Czechia',
    focus: '2-point baroque corner & awning perspective',
    lighting: 'Crisp morning rim light across pale pastel plaster',
    query: 'https://www.google.com/maps/search/?api=1&query=Mala+Strana+Prague',
    mapCrunchUrl: 'https://www.mapcrunch.com/p/50.0878_14.4036_85_5_0',
  },
  {
    id: 'tokyo-yanaka',
    place: 'Yanaka Ginza shopping street, Tokyo',
    region: 'Japan',
    focus: 'Layered shopfronts, bicycles & overhead wires',
    lighting: 'Soft hazy afternoon light across receding awnings',
    query: 'https://www.google.com/maps/search/?api=1&query=Yanaka+Ginza+Tokyo',
    mapCrunchUrl: 'https://www.mapcrunch.com/p/35.7276_139.7658_270_0_0',
  },
  {
    id: 'amalfi-positano',
    place: 'Coastal switchback, Positano',
    region: 'Italy',
    focus: 'Atmospheric mountain depth & cliffside cubes',
    lighting: 'Warm limestone foreground vs hazy blue sea horizon',
    query: 'https://www.google.com/maps/search/?api=1&query=Positano+Amalfi+Coast+Italy',
    mapCrunchUrl: 'https://www.mapcrunch.com/p/40.6281_14.4850_190_0_0',
  },
  {
    id: 'edinburgh-victoria',
    place: 'Victoria Street curve, Edinburgh',
    region: 'Scotland',
    focus: 'Sweeping S-curve double-deck street & dark slate',
    lighting: 'Dramatic overcast clouds vs saturated shopfronts',
    query: 'https://www.google.com/maps/search/?api=1&query=Victoria+Street+Edinburgh',
    mapCrunchUrl: 'https://www.mapcrunch.com/p/55.9486_-3.1932_110_5_0',
  },
];

const MODE_OPTIONS: Array<{ id: MapMode; label: string; hint: string }> = [
  { id: 'anywhere', label: 'Anywhere', hint: 'Open worldwide random drops — great for sky & landscape thumbnails.' },
  { id: 'urban', label: 'Urban only', hint: 'Skip empty highways — focus on buildings, storefronts & 1-/2-point perspective.' },
  { id: 'indoor', label: 'Indoor only', hint: 'Cafés, galleries, shops & quiet interior lighting studies.' },
  { id: 'stealth', label: 'Stealth mode', hint: 'Hide the location label first — sketch the clues before revealing where you landed.' },
];

const STORAGE_SAVED = 'diy-art-school:mapcrunch-saved:v1';

interface SavedSpotNote {
  id: string;
  label: string;
  note: string;
  url: string;
  createdAt: number;
}

interface MapCrunchToolProps {
  onSendStudyToCard?: (promptText: string, constraint: string) => void;
}

export function MapCrunchTool({ onSendStudyToCard }: MapCrunchToolProps) {
  const [mode, setMode] = useState<MapMode>('urban');
  const [activeSpotIdx, setActiveSpotIdx] = useState(0);
  const [stealthHidden, setStealthHidden] = useState(false);
  const [iframeSrc, setIframeSrc] = useState('https://www.mapcrunch.com/');
  const [iframeKey, setIframeKey] = useState(0);
  const [viewMode, setViewMode] = useState<'embed' | 'atlas'>('embed');

  // Quick Virtual Plein Air timer
  const [timerMinutes, setTimerMinutes] = useState<5 | 10 | 20>(10);
  const [remaining, setRemaining] = useState(10 * 60);
  const [running, setRunning] = useState(false);

  // Saved personal favorite locations
  const [savedSpots, setSavedSpots] = useState<SavedSpotNote[]>(() => {
    try {
      const r = localStorage.getItem(STORAGE_SAVED);
      return r ? (JSON.parse(r) as SavedSpotNote[]) : [];
    } catch {
      return [];
    }
  });
  const [noteLabel, setNoteLabel] = useState('');
  const [noteUrl, setNoteUrl] = useState('');
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED, JSON.stringify(savedSpots));
    } catch {
      // ignore
    }
  }, [savedSpots]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playGentleChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const activeSpot = CURATED_SPOTS[activeSpotIdx];
  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');

  const handleSelectMode = (next: MapMode) => {
    setMode(next);
    setStealthHidden(next === 'stealth');
  };

  const handleRandomSpot = () => {
    const pool = CURATED_SPOTS.filter((_, i) => i !== activeSpotIdx);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const nextIdx = CURATED_SPOTS.findIndex((s) => s.id === chosen.id);
    setActiveSpotIdx(nextIdx);
    setStealthHidden(mode === 'stealth');
    setIframeSrc(chosen.mapCrunchUrl);
    setIframeKey((k) => k + 1);
  };

  const handleLoadSpotInFrame = (spot: CuratedSpot, idx: number) => {
    setActiveSpotIdx(idx);
    setStealthHidden(mode === 'stealth');
    setIframeSrc(spot.mapCrunchUrl);
    setIframeKey((k) => k + 1);
    setViewMode('embed');
  };

  const handleResetTimer = (mins: 5 | 10 | 20) => {
    setTimerMinutes(mins);
    setRemaining(mins * 60);
    setRunning(false);
  };

  const handleSaveSpotNote = (e: React.FormEvent) => {
    e.preventDefault();
    const label = noteLabel.trim() || activeSpot.place;
    const url = noteUrl.trim() || activeSpot.mapCrunchUrl;
    setSavedSpots((prev) => [
      {
        id: `mc-${Date.now().toString(36)}`,
        label,
        note: noteText.trim() || activeSpot.focus,
        url,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    setNoteLabel('');
    setNoteUrl('');
    setNoteText('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--accent)]">
            <Compass className="h-3.5 w-3.5" />
            <span>Virtual plein air · Random Street View</span>
          </div>
          <h2 className="font-serif-display mt-1 text-[26px] leading-[1.15] text-[var(--ink)]">
            Travel &amp; sketch with MapCrunch
          </h2>
          <p className="mt-1 max-w-[65ch] text-[13.5px] leading-[1.5] text-[var(--ink-secondary)]">
            Drop into a random corner of the world to practice perspective, architecture, light, and atmospheric depth — inspired directly by MapCrunch.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRandomSpot}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-[var(--ink)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--bg)] hover:opacity-90"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Random art spot</span>
          </button>
          <a
            href="https://www.mapcrunch.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-[3px] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <span>Open MapCrunch</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Mode filters mirroring MapCrunch's Stealth / Urban / Indoor / Anywhere */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {MODE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelectMode(opt.id)}
              className={`cursor-pointer rounded-[3px] border px-2.5 py-1 text-[12px] transition-colors ${
                mode === opt.id
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-[12px]">
          <button
            type="button"
            onClick={() => setViewMode('embed')}
            className={`cursor-pointer border-b pb-0.5 ${
              viewMode === 'embed'
                ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            Live MapCrunch
          </button>
          <button
            type="button"
            onClick={() => setViewMode('atlas')}
            className={`cursor-pointer border-b pb-0.5 ${
              viewMode === 'atlas'
                ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            Curated art spots ({CURATED_SPOTS.length})
          </button>
        </div>
      </div>

      <p className="text-[12.5px] text-[var(--ink-muted)]">
        {MODE_OPTIONS.find((m) => m.id === mode)?.hint}{' '}
        <span className="text-[var(--ink-secondary)]">
          (Inside the MapCrunch frame, open <strong>Options</strong> to toggle Urban, Indoor, Stealth, or Slideshow.)
        </span>
      </p>

      {/* Main workspace: Live embedded MapCrunch OR Curated Art Spots */}
      {viewMode === 'embed' ? (
        <div className="space-y-2.5">
          <div className="overflow-hidden rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-subtle)]">
            <iframe
              key={iframeKey}
              src={iframeSrc}
              title="MapCrunch random Street View virtual plein air explorer"
              className="h-[460px] w-full bg-white sm:h-[520px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--ink-muted)]">
            <span>
              Loaded view: <strong className="font-medium text-[var(--ink)]">{iframeSrc === 'https://www.mapcrunch.com/' ? 'MapCrunch homepage (tap Go!)' : stealthHidden ? 'Hidden (Stealth mode)' : activeSpot.place}</strong>
              {stealthHidden && iframeSrc !== 'https://www.mapcrunch.com/' && (
                <button
                  type="button"
                  onClick={() => setStealthHidden(false)}
                  className="ml-2 cursor-pointer underline hover:text-[var(--ink)]"
                >
                  Reveal location
                </button>
              )}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setIframeSrc('https://www.mapcrunch.com/');
                  setIframeKey((k) => k + 1);
                }}
                className="cursor-pointer underline hover:text-[var(--ink)]"
              >
                Reset to MapCrunch home
              </button>
              <a
                href={iframeSrc}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline hover:text-[var(--ink)]"
              >
                <span>Open in new tab</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {CURATED_SPOTS.map((spot, idx) => (
            <article
              key={spot.id}
              className={`flex flex-col justify-between border p-4 transition-colors ${
                idx === activeSpotIdx
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11.5px] font-medium text-[var(--accent)]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {stealthHidden ? 'Hidden region (Stealth)' : spot.region}
                  </span>
                  {stealthHidden && (
                    <EyeOff className="h-3 w-3 text-[var(--ink-muted)]" />
                  )}
                </div>
                <h3 className="font-serif-display mt-1 text-[20px] leading-[1.2] text-[var(--ink)]">
                  {stealthHidden ? `Mystery location #${idx + 1}` : spot.place}
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-[1.45] text-[var(--ink-secondary)]">
                  <strong className="font-medium text-[var(--ink)]">Study focus:</strong> {spot.focus}
                </p>
                <p className="mt-0.5 text-[12.5px] leading-[1.45] text-[var(--ink-secondary)]">
                  <strong className="font-medium text-[var(--ink)]">Light:</strong> {spot.lighting}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-2.5 text-[12px]">
                <button
                  type="button"
                  onClick={() => handleLoadSpotInFrame(spot, idx)}
                  className="cursor-pointer border-b border-[var(--accent)]/60 font-medium text-[var(--accent)] hover:border-[var(--accent)]"
                >
                  Open inside frame
                </button>
                <a
                  href={spot.mapCrunchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-[var(--ink-secondary)] hover:text-[var(--ink)]"
                >
                  <span>MapCrunch</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
                {onSendStudyToCard && (
                  <button
                    type="button"
                    onClick={() =>
                      onSendStudyToCard(
                        `Virtual plein-air study: ${spot.place} — ${spot.focus}`,
                        `Focus on ${spot.lighting.toLowerCase()}.`
                      )
                    }
                    className="ml-auto inline-flex cursor-pointer items-center gap-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>Send to card</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Plein-Air Sketch Timer + 3-Step Observation Checklist */}
      <div className="grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-5 md:grid-cols-2">
        <div className="border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
          <span className="text-[12px] font-medium text-[var(--ink-muted)]">
            Quick plein-air timer
          </span>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono-meta text-[30px] font-medium tabular-nums text-[var(--ink)]">
              {mm}:{ss}
            </span>
            <div className="flex items-center gap-1.5">
              {([5, 10, 20] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleResetTimer(m)}
                  className={`cursor-pointer rounded-[2px] border px-2 py-1 text-[11.5px] tabular-nums ${
                    timerMinutes === m
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                      : 'border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (remaining === 0) setRemaining(timerMinutes * 60);
                setRunning((r) => !r);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-[var(--accent)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--accent-ink)]"
            >
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{running ? 'Pause' : 'Start study'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleResetTimer(timerMinutes)}
              aria-label="Reset timer"
              className="inline-flex cursor-pointer items-center gap-1 rounded-[3px] border border-[var(--border)] px-2.5 py-1.5 text-[12px] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
          <span className="text-[12px] font-medium text-[var(--ink-muted)]">
            Before you draw, look for:
          </span>
          <ol className="mt-2 space-y-1.5 text-[13px] leading-[1.45] text-[var(--ink-secondary)]">
            <li><strong className="font-medium text-[var(--ink)]">1. Horizon line:</strong> Where do window sills &amp; roof edges converge?</li>
            <li><strong className="font-medium text-[var(--ink)]">2. Three big shapes:</strong> Squint and block sky, shadow mass, and lit wall.</li>
            <li><strong className="font-medium text-[var(--ink)]">3. Temperature shift:</strong> Warm sunlit planes vs cool shaded streets.</li>
          </ol>
        </div>
      </div>

      {/* Personal Saved MapCrunch Locations Log */}
      <section className="space-y-3 border-t border-[var(--border)] pt-5">
        <span className="block text-[12px] font-medium text-[var(--ink-muted)]">
          Save a location link you landed on
        </span>
        <form onSubmit={handleSaveSpotNote} className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <input
            type="text"
            value={noteLabel}
            onChange={(e) => setNoteLabel(e.target.value)}
            placeholder="Location name (e.g. Lisbon corner)"
            className="border-b border-[var(--border-strong)] bg-transparent py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
          />
          <input
            type="url"
            value={noteUrl}
            onChange={(e) => setNoteUrl(e.target.value)}
            placeholder="Paste MapCrunch share URL (optional)"
            className="border-b border-[var(--border-strong)] bg-transparent py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
          />
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="What caught your eye?"
              className="min-w-0 flex-1 border-b border-[var(--border-strong)] bg-transparent py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[3px] bg-[var(--ink)] px-3 py-1.5 text-[12px] font-medium text-[var(--bg)]"
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>Save</span>
            </button>
          </div>
        </form>

        {savedSpots.length > 0 && (
          <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2">
            {savedSpots.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-3 border-l-2 border-[var(--sage)] bg-[var(--surface-elevated)] p-3 text-[12.5px]"
              >
                <div className="min-w-0">
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[var(--ink)] hover:text-[var(--accent)]"
                  >
                    <span className="truncate">{s.label}</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" />
                  </a>
                  <p className="truncate text-[12px] text-[var(--ink-muted)]">{s.note}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSavedSpots((prev) => prev.filter((x) => x.id !== s.id))}
                  aria-label={`Remove ${s.label}`}
                  className="cursor-pointer p-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <ToolCredit
        name="MapCrunch"
        url="https://www.mapcrunch.com/"
        description="Random Google Street View explorer with Stealth Mode, Urban Only, Indoor Only, country filters, and slideshow controls — credited and linked here for virtual plein-air painting, urban sketching, and perspective practice."
      />
    </div>
  );
}
