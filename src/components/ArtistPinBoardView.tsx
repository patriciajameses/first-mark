import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  ImagePlus,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  MIXER_PRESETS,
  STARTER_PINNED_ARTISTS,
  type ArtistEra,
  type PinnedArtist,
  type PinnedArtwork,
  type SavedStyleMix,
} from '../data/pinBoard';
import type { ColorPalette } from '../types';

const STORAGE_ARTISTS = 'diy-art-school:pinboard-artists:v1';
const STORAGE_MIXES = 'diy-art-school:pinboard-mixes:v1';

// Gently compress uploaded local screenshots so localStorage stays healthy
function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const maxDim = 640;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const cw = Math.round(img.width * scale);
        const ch = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(String(reader.result));
        ctx.drawImage(img, 0, 0, cw, ch);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

// In-memory cache so switching between Pin Board wall and Artist Sheet never flickers or re-fetches
const WIKI_THUMB_CACHE = new Map<string, string | null>();

// Fetch public-domain preview thumbnail from Wikipedia when `wikiQuery` is set
function ArtworkPlate({
  artwork,
  className = '',
}: {
  artwork: PinnedArtwork;
  className?: string;
}) {
  const cached = artwork.wikiQuery ? WIKI_THUMB_CACHE.get(artwork.wikiQuery) : undefined;
  const [wikiImg, setWikiImg] = useState<string | null>(cached ?? null);

  useEffect(() => {
    if (artwork.imageUrl || !artwork.wikiQuery) return;
    if (WIKI_THUMB_CACHE.has(artwork.wikiQuery)) {
      setWikiImg(WIKI_THUMB_CACHE.get(artwork.wikiQuery) ?? null);
      return;
    }
    const query = artwork.wikiQuery;
    let cancelled = false;
    const controller = new AbortController();
    fetch(
      `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=4&prop=pageimages&pithumbsize=640&format=json&origin=*`,
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { query?: { pages?: Record<string, { index?: number; thumbnail?: { source?: string } }> } } | null) => {
        const pages = json?.query?.pages;
        const ranked = pages
          ? Object.values(pages).sort((a, b) => (a.index ?? 99) - (b.index ?? 99))
          : [];
        const found = ranked.find((p) => Boolean(p.thumbnail?.source))?.thumbnail?.source ?? null;
        WIKI_THUMB_CACHE.set(query, found);
        if (!cancelled && found) setWikiImg(found);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [artwork.imageUrl, artwork.wikiQuery]);

  const src = artwork.imageUrl || wikiImg;

  if (src) {
    return (
      <div className={`overflow-hidden border border-[var(--border)] bg-[var(--bg-subtle)] ${className}`}>
        <img
          src={src}
          alt={artwork.title}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col justify-between border border-[var(--border)] p-3.5 ${className}`}
      style={{
        background: `radial-gradient(circle at 20% 25%, ${artwork.palette[0]}66, transparent 62%), radial-gradient(circle at 80% 78%, ${artwork.palette[1]}66, transparent 65%), linear-gradient(145deg, ${artwork.palette[2]}60, ${artwork.palette[0]}24)`,
      }}
    >
      <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
        {artwork.year || 'Pinned plate'}
      </span>
      <span className="font-serif-display text-[17px] leading-[1.2] text-[var(--ink)]">
        {artwork.title}
      </span>
    </div>
  );
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

interface ArtistPinBoardViewProps {
  onSendStyleMixToCard: (
    sentence: string,
    constraint: string,
    palette: ColorPalette,
    styleDirection?: string
  ) => void;
}

export function ArtistPinBoardView({ onSendStyleMixToCard }: ArtistPinBoardViewProps) {
  const [artists, setArtists] = useState<PinnedArtist[]>(() => {
    try {
      const r = localStorage.getItem(STORAGE_ARTISTS);
      if (r) {
        const parsed = JSON.parse(r) as PinnedArtist[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return STARTER_PINNED_ARTISTS;
  });

  const [mixes, setMixes] = useState<SavedStyleMix[]>(() => {
    try {
      const r = localStorage.getItem(STORAGE_MIXES);
      return r ? (JSON.parse(r) as SavedStyleMix[]) : [];
    } catch {
      return [];
    }
  });

  const [eraFilter, setEraFilter] = useState<'all' | ArtistEra>('all');
  const [selectedArtistId, setSelectedArtistId] = useState<string | null>(null);
  const [selectedArtworkId, setSelectedArtworkId] = useState<string | null>(null);

  // Add Artist modal state
  const [showAddArtist, setShowAddArtist] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEra, setNewEra] = useState<ArtistEra>('current');
  const [newHandle, setNewHandle] = useState('');
  const [newDiscipline, setNewDiscipline] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [newFirstTitle, setNewFirstTitle] = useState('');
  const [newFirstImg, setNewFirstImg] = useState('');

  // Add Artwork modal state
  const [showAddArt, setShowAddArt] = useState(false);
  const [artTitle, setArtTitle] = useState('');
  const [artYear, setArtYear] = useState('');
  const [artMedium, setArtMedium] = useState('');
  const [artNote, setArtNote] = useState('');
  const [artImg, setArtImg] = useState('');

  // Style Mixer state
  const [mixStyles, setMixStyles] = useState<string[]>([]);
  const [mixClothing, setMixClothing] = useState<string[]>([]);
  const [mixCinema, setMixCinema] = useState<string[]>([]);
  const [mixAlbums, setMixAlbums] = useState<string[]>([]);
  const [mixCustom, setMixCustom] = useState<string[]>([]);
  const [customInput, setCustomInput] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ARTISTS, JSON.stringify(artists));
    } catch {
      // ignore
    }
  }, [artists]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MIXES, JSON.stringify(mixes));
    } catch {
      // ignore
    }
  }, [mixes]);

  const selectedArtist = artists.find((a) => a.id === selectedArtistId) ?? null;
  const selectedArtwork =
    selectedArtist?.artworks.find((w) => w.id === selectedArtworkId) ?? null;

  const filteredArtists =
    eraFilter === 'all' ? artists : artists.filter((a) => a.era === eraFilter);

  const toggleChip = (
    list: string[],
    setter: (next: string[]) => void,
    item: string
  ) => {
    setter(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const resetMixer = () => {
    setMixStyles([]);
    setMixClothing([]);
    setMixCinema([]);
    setMixAlbums([]);
    setMixCustom([]);
    setCustomInput('');
    setSavedNotice(false);
  };

  const handleUploadArtistImg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setNewFirstImg(dataUrl);
    } catch {
      // ignore
    }
  };

  const handleUploadArtImg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setArtImg(dataUrl);
    } catch {
      // ignore
    }
  };

  const handleCreateArtist = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    const palette: [string, string, string] =
      newEra === 'historical'
        ? ['#a9c1d4', '#b8aad0', '#efe1c4']
        : ['#d9b6c1', '#6b5079', '#9eb8a7'];
    const normalizedHandle = newHandle.trim()
      ? newHandle.trim().startsWith('http')
        ? newHandle.trim()
        : newHandle.trim().startsWith('@')
          ? `https://www.instagram.com/${newHandle.trim().slice(1)}/`
          : `https://www.instagram.com/${newHandle.trim()}/`
      : undefined;

    const firstWork: PinnedArtwork = {
      id: makeId('art'),
      title: newFirstTitle.trim() || `${name} study`,
      year: newEra === 'current' ? 'Contemporary' : '',
      medium: newDiscipline.trim() || 'Mixed media',
      imageUrl: newFirstImg.trim() || undefined,
      wikiQuery: newEra === 'historical' && !newFirstImg.trim() ? `${name} ${newFirstTitle.trim()}` : undefined,
      palette,
    };

    const created: PinnedArtist = {
      id: makeId('artist'),
      name,
      era: newEra,
      handle: normalizedHandle,
      discipline: newDiscipline.trim() || 'Visual artist',
      styleNotes: newNotes.trim() || 'Pinned for palette, brushwork, and mood.',
      palette,
      artworks: [firstWork],
    };

    setArtists((prev) => [created, ...prev]);
    setShowAddArtist(false);
    setNewName('');
    setNewHandle('');
    setNewDiscipline('');
    setNewNotes('');
    setNewFirstTitle('');
    setNewFirstImg('');
  };

  const handleCreateArtwork = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedArtist || !artTitle.trim()) return;
    const work: PinnedArtwork = {
      id: makeId('art'),
      title: artTitle.trim(),
      year: artYear.trim() || undefined,
      medium: artMedium.trim() || selectedArtist.discipline,
      note: artNote.trim() || undefined,
      imageUrl: artImg.trim() || undefined,
      wikiQuery:
        selectedArtist.era === 'historical' && !artImg.trim()
          ? `${artTitle.trim()} ${selectedArtist.name}`
          : undefined,
      palette: selectedArtist.palette,
    };
    setArtists((prev) =>
      prev.map((a) =>
        a.id === selectedArtist.id ? { ...a, artworks: [work, ...a.artworks] } : a
      )
    );
    setShowAddArt(false);
    setArtTitle('');
    setArtYear('');
    setArtMedium('');
    setArtNote('');
    setArtImg('');
  };

  const handleDeleteArtist = (id: string) => {
    setArtists((prev) => prev.filter((a) => a.id !== id));
    if (selectedArtistId === id) {
      setSelectedArtistId(null);
      setSelectedArtworkId(null);
    }
  };

  const handleDeleteArtwork = (artistId: string, artId: string) => {
    setArtists((prev) =>
      prev.map((a) =>
        a.id === artistId ? { ...a, artworks: a.artworks.filter((w) => w.id !== artId) } : a
      )
    );
    if (selectedArtworkId === artId) setSelectedArtworkId(null);
  };

  const allMixTags = [
    ...mixStyles,
    ...mixClothing,
    ...mixCinema,
    ...mixAlbums,
    ...mixCustom,
  ];

  const handleAddCustomTag = () => {
    const clean = customInput.trim();
    if (!clean) return;
    if (!mixCustom.includes(clean)) setMixCustom((prev) => [...prev, clean]);
    setCustomInput('');
  };

  const buildRecipeSentence = (artist: PinnedArtist, work: PinnedArtwork) => {
    const base = `Inspired by ${artist.name}'s "${work.title}"`;
    if (allMixTags.length === 0) return `${base}.`;
    return `${base}, blended with ${allMixTags.join(', ')}.`;
  };

  const handleSaveMix = () => {
    if (!selectedArtist || !selectedArtwork) return;
    const item: SavedStyleMix = {
      id: makeId('mix'),
      artistName: selectedArtist.name,
      artworkTitle: selectedArtwork.title,
      artStyles: mixStyles,
      clothing: mixClothing,
      cinema: mixCinema,
      albums: mixAlbums,
      custom: mixCustom,
      palette: selectedArtwork.palette,
      createdAt: Date.now(),
    };
    setMixes((prev) => [item, ...prev]);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  // ── LEVEL 3: BUILD A SIMILAR STYLE (STYLE MIXER) ──────────────────────────
  if (selectedArtist && selectedArtwork) {
    const recipe = buildRecipeSentence(selectedArtist, selectedArtwork);
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setSelectedArtworkId(null)}
          className="inline-flex cursor-pointer items-center gap-1.5 border-b border-transparent pb-0.5 text-[13px] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {selectedArtist.name}’s works
        </button>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(240px,310px)_1fr]">
          {/* Source Artwork Plate */}
          <div className="space-y-3">
            <ArtworkPlate
              artwork={selectedArtwork}
              className="aspect-[4/5] w-full rounded-[4px]"
            />
            <div>
              <p className="text-[12px] text-[var(--accent)]">{selectedArtist.name}</p>
              <h3 className="font-serif-display text-[22px] leading-[1.2] text-[var(--ink)]">
                {selectedArtwork.title}
              </h3>
              {selectedArtwork.medium && (
                <p className="text-[12px] text-[var(--ink-muted)]">
                  {selectedArtwork.medium}
                  {selectedArtwork.year ? `, ${selectedArtwork.year}` : ''}
                </p>
              )}
              {selectedArtwork.note && (
                <p className="mt-2 text-[13px] leading-[1.5] text-[var(--ink-secondary)]">
                  {selectedArtwork.note}
                </p>
              )}
            </div>
            <div className="flex gap-1.5">
              {selectedArtwork.palette.map((hex) => (
                <div
                  key={hex}
                  className="h-3.5 flex-1 rounded-[1px] border border-[var(--border)]"
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
            </div>
          </div>

          {/* Interactive Style Mixer */}
          <div className="space-y-5">
            <div className="border-b border-[var(--border)] pb-3">
              <h3 className="font-serif-display text-[24px] leading-[1.2] text-[var(--ink)]">
                Build a similar style
              </h3>
              <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
                Combine {selectedArtist.name}’s piece with art styles, clothing, cinema, album covers, or anything else you love.
              </p>
            </div>

            {(
              [
                { label: 'Art styles', items: MIXER_PRESETS.artStyles, state: mixStyles, setter: setMixStyles },
                { label: 'Clothing & fashion', items: MIXER_PRESETS.clothing, state: mixClothing, setter: setMixClothing },
                { label: 'Cinema & film mood', items: MIXER_PRESETS.cinema, state: mixCinema, setter: setMixCinema },
                { label: 'Album covers & music', items: MIXER_PRESETS.albums, state: mixAlbums, setter: setMixAlbums },
              ] as const
            ).map((group) => (
              <div key={group.label}>
                <span className="mb-2 block text-[12px] font-medium text-[var(--ink-muted)]">
                  {group.label}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => {
                    const active = group.state.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleChip(group.state, group.setter, item)}
                        className={`cursor-pointer rounded-[3px] border px-2.5 py-1 text-[12px] transition-colors ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Anything else custom input */}
            <div>
              <span className="mb-2 block text-[12px] font-medium text-[var(--ink-muted)]">
                Anything else (architecture, cafés, ceramics, books…)
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomTag();
                    }
                  }}
                  placeholder="Type any influence and press Enter…"
                  className="flex-1 border-b border-[var(--border-strong)] bg-transparent px-1 py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
                />
                <button
                  type="button"
                  onClick={handleAddCustomTag}
                  className="flex h-8 cursor-pointer items-center gap-1 rounded-[3px] border border-[var(--border-strong)] px-3 text-[12px] font-medium text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
              {mixCustom.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {mixCustom.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setMixCustom((prev) => prev.filter((x) => x !== t))}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[3px] border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-0.5 text-[12px] text-[var(--accent)]"
                    >
                      {t} <X className="h-3 w-3" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Live Combined Style Recipe */}
            <div className="border-l-2 border-[var(--accent)] bg-[var(--accent-soft)] p-4">
              <span className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--accent)]">
                <Sparkles className="h-3.5 w-3.5" />
                Your style recipe
              </span>
              <p className="font-serif-display mt-1.5 text-[20px] leading-[1.35] text-[var(--ink)]">
                {recipe}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onSendStyleMixToCard(
                      recipe,
                      allMixTags.length > 0
                        ? `Blend references from ${allMixTags.slice(0, 3).join(' + ')} in one cohesive piece.`
                        : `Study ${selectedArtist.name}’s core value & color balance.`,
                      {
                        name: `${selectedArtist.name} Mix`,
                        colors: selectedArtwork.palette,
                      },
                      allMixTags.length > 0
                        ? `${selectedArtist.name} (${selectedArtwork.title}) × ${allMixTags.slice(0, 2).join(' + ')}`
                        : `${selectedArtist.name} — ${selectedArtist.discipline}`
                    )
                  }
                  className="cursor-pointer rounded-[3px] bg-[var(--accent)] px-4 py-1.5 text-[12px] font-medium text-[var(--accent-ink)] hover:opacity-90"
                >
                  Send to prompt card
                </button>
                <button
                  type="button"
                  onClick={handleSaveMix}
                  className="flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  <span>{savedNotice ? 'Saved to board!' : 'Save recipe'}</span>
                </button>
                {allMixTags.length > 0 && (
                  <button
                    type="button"
                    onClick={resetMixer}
                    className="cursor-pointer text-[12px] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  >
                    Clear picks
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── LEVEL 2: ARTIST DETAIL & ALL ARTWORKS ─────────────────────────────────
  if (selectedArtist) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedArtistId(null)}
            className="inline-flex cursor-pointer items-center gap-1.5 border-b border-transparent pb-0.5 text-[13px] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All pinned artists
          </button>

          <button
            type="button"
            onClick={() => setShowAddArt((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-[var(--ink)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--bg)] hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            Pin artwork
          </button>
        </div>

        <div className="border-b border-[var(--border)] pb-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <span className="text-[12px] font-medium text-[var(--accent)]">
                {selectedArtist.era === 'historical' ? 'Historical master' : 'Current artist'} · {selectedArtist.discipline}
              </span>
              <h3 className="font-serif-display mt-0.5 text-[28px] leading-[1.2] text-[var(--ink)]">
                {selectedArtist.name}
              </h3>
            </div>
            {selectedArtist.handle && (
              <a
                href={selectedArtist.handle}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 border-b border-[var(--border-strong)] pb-0.5 text-[12.5px] font-medium text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                Visit profile <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
          <p className="mt-2 max-w-[65ch] text-[14px] leading-[1.55] text-[var(--ink-secondary)]">
            {selectedArtist.styleNotes}
          </p>
        </div>

        {showAddArt && (
          <form
            onSubmit={handleCreateArtwork}
            className="folio-sheet space-y-3 p-5"
          >
            <h4 className="font-serif-display text-[19px] text-[var(--ink)]">
              Pin an artwork by {selectedArtist.name}
            </h4>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={artTitle}
                onChange={(e) => setArtTitle(e.target.value)}
                placeholder="Artwork title*"
                className="border-b border-[var(--border-strong)] bg-transparent py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
              />
              <input
                type="text"
                value={artYear}
                onChange={(e) => setArtYear(e.target.value)}
                placeholder="Year (optional)"
                className="border-b border-[var(--border-strong)] bg-transparent py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
              />
              <input
                type="text"
                value={artMedium}
                onChange={(e) => setArtMedium(e.target.value)}
                placeholder="Medium (e.g. Gouache)"
                className="border-b border-[var(--border-strong)] bg-transparent py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
              />
            </div>
            <input
              type="text"
              value={artNote}
              onChange={(e) => setArtNote(e.target.value)}
              placeholder="What caught your eye about this piece?"
              className="w-full border-b border-[var(--border-strong)] bg-transparent py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
            />
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <input
                type="text"
                value={artImg}
                onChange={(e) => setArtImg(e.target.value)}
                placeholder="Paste image URL (or upload a screenshot →)"
                className="min-w-[200px] flex-1 border-b border-[var(--border-strong)] bg-transparent py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] px-3 py-1.5 text-[12px] text-[var(--ink)] hover:border-[var(--accent)]">
                <ImagePlus className="h-3.5 w-3.5" />
                Upload photo
                <input type="file" accept="image/*" onChange={handleUploadArtImg} className="hidden" />
              </label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddArt(false)}
                className="cursor-pointer text-[12px] text-[var(--ink-muted)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-[3px] bg-[var(--accent)] px-4 py-1.5 text-[12px] font-medium text-[var(--accent-ink)]"
              >
                Pin artwork
              </button>
            </div>
          </form>
        )}

        <p className="text-[12.5px] text-[var(--ink-muted)]">
          Click any artwork below to open the <strong className="font-medium text-[var(--ink)]">Style mixer</strong> and blend it with clothing, cinema, album covers, and other art styles.
        </p>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {selectedArtist.artworks.map((work) => (
            <div key={work.id} className="group flex flex-col">
              <button
                type="button"
                onClick={() => {
                  resetMixer();
                  setSelectedArtworkId(work.id);
                }}
                className="flex cursor-pointer flex-col text-left"
              >
                <ArtworkPlate
                  artwork={work}
                  className="aspect-[4/3] w-full rounded-[4px] transition-opacity group-hover:opacity-92"
                />
                <div className="pt-2.5">
                  <p className="font-serif-display text-[19px] leading-[1.25] text-[var(--ink)] group-hover:text-[var(--accent)]">
                    {work.title}
                  </p>
                  <p className="text-[12px] text-[var(--ink-muted)]">
                    {work.year || work.medium || 'Click to build a similar style'}
                  </p>
                </div>
              </button>
              <div className="mt-1.5 flex items-center justify-between text-[11.5px]">
                <button
                  type="button"
                  onClick={() => {
                    resetMixer();
                    setSelectedArtworkId(work.id);
                  }}
                  className="cursor-pointer border-b border-[var(--accent)]/40 text-[var(--accent)] hover:border-[var(--accent)]"
                >
                  Build similar style
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteArtwork(selectedArtist.id, work.id)}
                  aria-label={`Remove ${work.title}`}
                  className="cursor-pointer p-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── LEVEL 1: PIN BOARD WALL ───────────────────────────────────────────────
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
        <div className="flex items-center gap-4">
          {(
            [
              { id: 'all', label: `All (${artists.length})` },
              { id: 'historical', label: 'Historical' },
              { id: 'current', label: 'Current / IG' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setEraFilter(f.id)}
              className={`cursor-pointer border-b pb-0.5 text-[12.5px] transition-colors ${
                eraFilter === f.id
                  ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                  : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAddArtist((v) => !v)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-[var(--ink)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--bg)] hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Pin artist
        </button>
      </div>

      {showAddArtist && (
        <form onSubmit={handleCreateArtist} className="folio-sheet space-y-3 p-5">
          <h4 className="font-serif-display text-[20px] text-[var(--ink)]">
            Pin a favorite artist to your wall
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Artist name*"
              className="border-b border-[var(--border-strong)] bg-transparent py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
            />
            <select
              value={newEra}
              onChange={(e) => setNewEra(e.target.value as ArtistEra)}
              className="rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5 text-base text-[var(--ink)] sm:text-[13px]"
            >
              <option value="current">Current / Instagram artist</option>
              <option value="historical">Historical master</option>
            </select>
            <input
              type="text"
              value={newHandle}
              onChange={(e) => setNewHandle(e.target.value)}
              placeholder="Instagram @handle or website"
              className="border-b border-[var(--border-strong)] bg-transparent py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={newDiscipline}
              onChange={(e) => setNewDiscipline(e.target.value)}
              placeholder="Medium / vibe (e.g. Gouache landscapes)"
              className="border-b border-[var(--border-strong)] bg-transparent py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
            />
            <input
              type="text"
              value={newFirstTitle}
              onChange={(e) => setNewFirstTitle(e.target.value)}
              placeholder="Favorite artwork title to pin"
              className="border-b border-[var(--border-strong)] bg-transparent py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
            />
          </div>
          <input
            type="text"
            value={newNotes}
            onChange={(e) => setNewNotes(e.target.value)}
            placeholder="Why do you love their style? (colors, lighting, linework…)"
            className="w-full border-b border-[var(--border-strong)] bg-transparent py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
          />
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <input
              type="text"
              value={newFirstImg}
              onChange={(e) => setNewFirstImg(e.target.value)}
              placeholder="Paste artwork image URL (optional)"
              className="min-w-[200px] flex-1 border-b border-[var(--border-strong)] bg-transparent py-1.5 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
            />
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] px-3 py-1.5 text-[12px] text-[var(--ink)] hover:border-[var(--accent)]">
              <ImagePlus className="h-3.5 w-3.5" />
              Upload photo
              <input type="file" accept="image/*" onChange={handleUploadArtistImg} className="hidden" />
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAddArtist(false)}
              className="cursor-pointer text-[12px] text-[var(--ink-muted)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-[3px] bg-[var(--accent)] px-4 py-1.5 text-[12px] font-medium text-[var(--accent-ink)]"
            >
              Save to pin board
            </button>
          </div>
        </form>
      )}

      {/* Pinned Artist Postcards Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {filteredArtists.map((artist) => {
          const cover = artist.artworks[0];
          return (
            <article
              key={artist.id}
              className="group relative flex flex-col border border-[var(--border)] bg-[var(--surface-elevated)] p-3 transition-colors hover:border-[var(--accent)]"
            >
              {/* Tiny decorative brass/rose pin dot */}
              <span
                aria-hidden="true"
                className="mx-auto -mt-4.5 mb-2 h-2.5 w-2.5 rounded-full border border-[var(--border-strong)] bg-[var(--cedar)] shadow-sm"
              />
              <button
                type="button"
                onClick={() => setSelectedArtistId(artist.id)}
                className="flex flex-1 cursor-pointer flex-col text-left"
              >
                {cover && (
                  <ArtworkPlate
                    artwork={cover}
                    className="aspect-[4/3] w-full rounded-[2px]"
                  />
                )}
                <div className="flex-1 pt-3">
                  <span className="text-[11px] font-medium text-[var(--accent)]">
                    {artist.era === 'historical' ? 'Historical' : 'Current'} · {artist.artworks.length}{' '}
                    {artist.artworks.length === 1 ? 'work' : 'works'}
                  </span>
                  <h4 className="font-serif-display mt-0.5 text-[19px] leading-[1.2] text-[var(--ink)] group-hover:text-[var(--accent)]">
                    {artist.name}
                  </h4>
                  <p className="mt-1 line-clamp-2 text-[12px] leading-[1.45] text-[var(--ink-secondary)]">
                    {artist.styleNotes}
                  </p>
                </div>
              </button>

              <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border)] pt-2 text-[11.5px]">
                <button
                  type="button"
                  onClick={() => setSelectedArtistId(artist.id)}
                  className="cursor-pointer font-medium text-[var(--ink)] hover:text-[var(--accent)]"
                >
                  Open board
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteArtist(artist.id)}
                  aria-label={`Unpin ${artist.name}`}
                  className="cursor-pointer text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Saved Style Recipes Shelf */}
      {mixes.length > 0 && (
        <section className="border-t border-[var(--border)] pt-6">
          <span className="mb-3 block text-[12px] font-medium text-[var(--ink-muted)]">
            Saved style recipes ({mixes.length})
          </span>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {mixes.map((mix) => {
              const tags = [
                ...mix.artStyles,
                ...mix.clothing,
                ...mix.cinema,
                ...mix.albums,
                ...mix.custom,
              ];
              return (
                <div
                  key={mix.id}
                  className="flex flex-col justify-between border-l-2 border-[var(--accent)] bg-[var(--accent-soft)] p-4"
                >
                  <div>
                    <span className="text-[11.5px] font-medium text-[var(--accent)]">
                      {mix.artistName} — “{mix.artworkTitle}”
                    </span>
                    <p className="mt-1.5 text-[13px] leading-[1.5] text-[var(--ink)]">
                      {tags.length > 0 ? tags.join(' + ') : 'Pure artist study'}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[12px]">
                    <button
                      type="button"
                      onClick={() =>
                        onSendStyleMixToCard(
                          `Inspired by ${mix.artistName}'s "${mix.artworkTitle}"${tags.length ? `, blended with ${tags.join(', ')}` : ''}.`,
                          tags.length > 0
                            ? `Weave ${tags.slice(0, 3).join(' + ')} into one piece.`
                            : `Focus on ${mix.artistName}'s lighting & shapes.`,
                          { name: `${mix.artistName} Mix`, colors: mix.palette },
                          tags.length > 0
                            ? `${mix.artistName} (${mix.artworkTitle}) × ${tags.slice(0, 2).join(' + ')}`
                            : `${mix.artistName} — ${mix.artworkTitle}`
                        )
                      }
                      className="cursor-pointer border-b border-[var(--accent)]/60 font-medium text-[var(--accent)] hover:border-[var(--accent)]"
                    >
                      Try on prompt card
                    </button>
                    <button
                      type="button"
                      onClick={() => setMixes((prev) => prev.filter((m) => m.id !== mix.id))}
                      aria-label="Delete saved recipe"
                      className="cursor-pointer text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
