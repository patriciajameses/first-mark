import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  ImagePlus,
  Link2,
  Plus,
  Shapes,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  BOARD_ELEMENTS,
  MIXER_PRESETS,
  STARTER_PINNED_ARTISTS,
  type ArtistEra,
  type PinnedArtist,
  type PinnedArtwork,
  type SavedStyleMix,
  type StyleVisualCategory,
  type StyleVisualRef,
} from '../data/pinBoard';
import type { ColorPalette } from '../types';
import { CollageProp, MaskingTape, RealNotebookSheet, WoodPushpin } from './CorkboardProps';

// Subtle natural angles so cards look hand-pinned onto the corkboard without hurting readability
const CARD_TILTS = [-2.6, 2.1, -1.7, 2.5, -1.2, 1.9];
const CARD_OFFSETS = ['lg:mt-6', 'lg:-mt-2 lg:-ml-3', 'lg:mt-9 lg:-ml-2', 'lg:mt-1 lg:-ml-3', 'lg:mt-4', 'lg:-mt-1'];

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

function rgbToHex(r: number, g: number, b: number): string {
  const h = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

// Sample 3 distinct visual color swatches from an uploaded reference image
function extractPaletteFromDataUrl(dataUrl: string): Promise<[string, string, string]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => resolve(['#9eb8a7', '#b8aad0', '#e8d9e0']);
    img.onload = () => {
      try {
        const size = 24;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(['#9eb8a7', '#b8aad0', '#e8d9e0']);
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;
        const buckets = new Map<string, { r: number; g: number; b: number; count: number; sat: number }>();
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2];
          if (data[i + 3] < 180) continue;
          const qr = Math.round(r / 32) * 32;
          const qg = Math.round(g / 32) * 32;
          const qb = Math.round(b / 32) * 32;
          const key = `${qr},${qg},${qb}`;
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const sat = max === 0 ? 0 : (max - min) / max;
          const cur = buckets.get(key) ?? { r: 0, g: 0, b: 0, count: 0, sat };
          cur.r += r; cur.g += g; cur.b += b; cur.count += 1;
          buckets.set(key, cur);
        }
        const ranked = Array.from(buckets.values())
          .map((v) => ({
            r: v.r / v.count,
            g: v.g / v.count,
            b: v.b / v.count,
            score: v.count * (0.45 + v.sat),
          }))
          .sort((a, b) => b.score - a.score);
        const picked: string[] = [];
        for (const c of ranked) {
          if (picked.length >= 3) break;
          const hex = rgbToHex(c.r, c.g, c.b);
          if (!picked.includes(hex)) picked.push(hex);
        }
        while (picked.length < 3) picked.push('#cfc5b5');
        resolve([picked[0], picked[1], picked[2]]);
      } catch {
        resolve(['#9eb8a7', '#b8aad0', '#e8d9e0']);
      }
    };
    img.src = dataUrl;
  });
}

const REF_CATEGORIES: StyleVisualCategory[] = [
  'Art style',
  'Clothing',
  'Cinema',
  'Album cover',
  'Element',
  'Other',
];

const VISUAL_TILTS = [-2.4, 1.9, -1.5, 2.3, -2.8, 1.4];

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
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Backfill verified direct artwork URLs & tightened starter notes without overwriting user edits
          const starterMap = new Map<string, PinnedArtist>();
          const starterWorkMap = new Map<string, PinnedArtwork>();
          const oldDefaultNotes: Record<string, string> = {
            monet: 'Broken dappled brushstrokes, shimmering light over water, soft lost edges, lilac shadows instead of black.',
            mucha: 'Flowing whiplash ink lines, botanical halo frames, soft jewel pastels, decorative rhythm.',
            hokusai: 'Sweeping curving silhouettes, bold flat shapes, Prussian blue harmonies, dramatic scale contrast.',
            gurney: 'Compact outdoor gouache studies, crisp sunlit vs cool shadow temperature shifts, charming everyday scenes.',
          };
          for (const sa of STARTER_PINNED_ARTISTS) {
            starterMap.set(sa.id, sa);
            for (const sw of sa.artworks) starterWorkMap.set(sw.id, sw);
          }
          return parsed.map((a) => {
            const sa = starterMap.get(a.id);
            const refreshNote = sa && oldDefaultNotes[a.id] === a.styleNotes;
            return {
              ...a,
              discipline: sa && refreshNote ? sa.discipline : a.discipline,
              styleNotes: sa && refreshNote ? sa.styleNotes : a.styleNotes,
              artworks: a.artworks.map((w) => {
                const sw = starterWorkMap.get(w.id);
                if (sw && sw.imageUrl && !w.imageUrl) {
                  return { ...w, title: w.id === 'mucha-seasons' ? sw.title : w.title, imageUrl: sw.imageUrl };
                }
                return w;
              }),
            };
          });
        }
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
  const [mixVisuals, setMixVisuals] = useState<StyleVisualRef[]>([]);
  const [refCategory, setRefCategory] = useState<StyleVisualCategory>('Element');
  const [refLabel, setRefLabel] = useState('');
  const [refUrl, setRefUrl] = useState('');
  const [showUrlForm, setShowUrlForm] = useState(false);
  const [showBoardPicker, setShowBoardPicker] = useState(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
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
      setStorageWarning(null);
    } catch {
      setStorageWarning('Browser storage is full — remove a saved recipe or use smaller image URLs.');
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
    setMixVisuals([]);
    setRefLabel('');
    setRefUrl('');
    setShowUrlForm(false);
    setShowBoardPicker(false);
    setCustomInput('');
    setSavedNotice(false);
  };

  const handleUploadVisualRefs = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    for (const file of files) {
      try {
        const dataUrl = await compressImageFile(file);
        const colors = await extractPaletteFromDataUrl(dataUrl);
        setMixVisuals((prev) => [
          ...prev,
          {
            id: makeId('vref'),
            label: refLabel.trim() || file.name.replace(/\.[^.]+$/, '').slice(0, 26),
            category: refCategory,
            src: dataUrl,
            kind: 'image',
            tilt: VISUAL_TILTS[prev.length % VISUAL_TILTS.length],
            colors,
          },
        ]);
      } catch {
        // ignore bad image
      }
    }
    setRefLabel('');
    e.target.value = '';
  };

  const handleAddVisualUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const url = refUrl.trim();
    if (!url) return;
    setMixVisuals((prev) => [
      ...prev,
      {
        id: makeId('vref'),
        label: refLabel.trim() || refCategory,
        category: refCategory,
        src: url,
        kind: 'image',
        tilt: VISUAL_TILTS[prev.length % VISUAL_TILTS.length],
      },
    ]);
    setRefUrl('');
    setRefLabel('');
    setShowUrlForm(false);
  };

  const handleToggleBoardElement = (label: string, imgSrc: string, kind: 'sticker' | 'artwork', category: StyleVisualCategory, colors?: [string, string, string]) => {
    setMixVisuals((prev) => {
      const exists = prev.find((v) => v.src === imgSrc);
      if (exists) return prev.filter((v) => v.src !== imgSrc);
      return [
        ...prev,
        {
          id: makeId('vref'),
          label,
          category,
          src: imgSrc,
          kind,
          tilt: VISUAL_TILTS[prev.length % VISUAL_TILTS.length],
          colors,
        },
      ];
    });
  };

  const handleReopenSavedMix = (mix: SavedStyleMix) => {
    const targetArtist =
      artists.find((a) => a.id === mix.artistId) ||
      artists.find((a) => a.name === mix.artistName) ||
      artists[0];
    if (!targetArtist) return;
    const targetWork =
      targetArtist.artworks.find((w) => w.id === mix.artworkId) ||
      targetArtist.artworks.find((w) => w.title === mix.artworkTitle) ||
      targetArtist.artworks[0];
    if (!targetWork) return;
    setSelectedArtistId(targetArtist.id);
    setSelectedArtworkId(targetWork.id);
    setMixStyles(mix.artStyles ?? []);
    setMixClothing(mix.clothing ?? []);
    setMixCinema(mix.cinema ?? []);
    setMixAlbums(mix.albums ?? []);
    setMixCustom(mix.custom ?? []);
    setMixVisuals(mix.visualRefs ?? []);
    setShowBoardPicker(false);
    setShowUrlForm(false);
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
    const visualLabels = mixVisuals
      .map((v) => v.label)
      .filter((l) => l && !allMixTags.includes(l));
    const combined = [...allMixTags, ...visualLabels.slice(0, 4)];
    if (combined.length === 0) return `${base}.`;
    return `${base}, blended with ${combined.join(', ')}.`;
  };

  const handleSaveMix = () => {
    if (!selectedArtist || !selectedArtwork) return;
    const firstUploadedColor = mixVisuals.find((v) => v.colors?.[0])?.colors?.[0];
    const combinedPalette: [string, string, string] = firstUploadedColor
      ? [selectedArtwork.palette[0], firstUploadedColor, selectedArtwork.palette[1]]
      : selectedArtwork.palette;
    const item: SavedStyleMix = {
      id: makeId('mix'),
      artistId: selectedArtist.id,
      artworkId: selectedArtwork.id,
      artistName: selectedArtist.name,
      artworkTitle: selectedArtwork.title,
      artStyles: mixStyles,
      clothing: mixClothing,
      cinema: mixCinema,
      albums: mixAlbums,
      custom: mixCustom,
      visualRefs: mixVisuals,
      palette: combinedPalette,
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
      <div className="corkboard-frame p-4 sm:p-8">
        {/* Realistic collage ephemera pinned visibly around the mixer */}
        <CollageProp
          src="/pinboard/lilac-sprig.webp"
          tilt={-18}
          className="absolute left-2 top-14 z-[2] hidden w-28 opacity-95 lg:block"
        />
        <CollageProp
          src="/pinboard/user-gold-moon.webp"
          tilt={-8}
          className="absolute right-4 top-4 z-[2] hidden w-20 opacity-95 sm:block"
        />
        <CollageProp
          src="/pinboard/user-red-stars.webp"
          tilt={10}
          className="absolute bottom-6 right-5 z-[2] hidden w-20 opacity-95 lg:block"
        />

        <div className="relative z-10 space-y-6">
          <button
            type="button"
            onClick={() => setSelectedArtworkId(null)}
            className="cork-polaroid inline-flex cursor-pointer items-center gap-1.5 rounded-[1px] px-3 py-1.5 text-[12.5px] font-medium text-[#1f1916] transition-transform hover:-translate-y-0.5"
            style={{ transform: 'rotate(-1.2deg)' }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {selectedArtist.name}’s works
          </button>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(240px,300px)_1fr]">
            {/* Pinned Reference Artwork Polaroid */}
            <div
              className="cork-polaroid cork-pin-card relative mx-auto w-full max-w-[300px] p-3 pb-5"
              style={{ transform: 'rotate(-2.2deg)' }}
            >
              <WoodPushpin
                tone="walnut"
                className="absolute -top-3 left-1/2 z-20 h-7 w-7 -translate-x-1/2"
              />
              <ArtworkPlate
                artwork={selectedArtwork}
                className="aspect-[4/5] w-full rounded-[1px] border-[#d8cebd]"
              />
              <div className="pt-3">
                <p className="font-cork-hand cork-ink-soft text-[16px] leading-none">{selectedArtist.name}</p>
                <h3 className="font-cork-title cork-ink mt-0.5 text-[28px] leading-[1.05]">
                  {selectedArtwork.title}
                </h3>
                {selectedArtwork.medium && (
                  <p className="font-cork-hand cork-ink-soft mt-0.5 text-[15px]">
                    {selectedArtwork.medium}
                    {selectedArtwork.year ? `, ${selectedArtwork.year}` : ''}
                  </p>
                )}
                {selectedArtwork.note && (
                  <p className="font-cork-hand cork-ink-soft mt-2 text-[17px] leading-[1.28]">
                    “{selectedArtwork.note}”
                  </p>
                )}
              </div>
              <div className="mt-3 flex gap-1.5">
                {selectedArtwork.palette.map((hex) => (
                  <div
                    key={hex}
                    className="h-4 flex-1 rounded-[1px] border border-[#1f1916]/15"
                    style={{ backgroundColor: hex }}
                    title={hex}
                  />
                ))}
              </div>
              {/* Live blended swatches from any uploaded reference images */}
              {mixVisuals.some((v) => v.colors) && (
                <div className="mt-2.5 border-t border-[#ded4c3] pt-2">
                  <span className="font-cork-hand cork-ink-soft block text-[14px]">
                    mixed swatches from your refs
                  </span>
                  <div className="mt-1 flex gap-1">
                    {mixVisuals
                      .flatMap((v) => v.colors ?? [])
                      .slice(0, 6)
                      .map((hex, i) => (
                        <div
                          key={`${hex}-${i}`}
                          className="h-3.5 flex-1 rounded-[1px] border border-[#1f1916]/15"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: Visual Experiment Moodboard + Notebook Mixer */}
            <div className="space-y-6">
              {/* LIVE VISUAL EXPERIMENT BOARD — see your images & board elements right beside the artwork! */}
              <div className="space-y-3.5">
                <div className="cork-polaroid relative p-3.5 sm:p-4" style={{ transform: 'rotate(-0.4deg)' }}>
                  <MaskingTape angle={-2} className="absolute -top-2.5 left-8" />
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div>
                      <h4 className="font-cork-title cork-ink text-[28px] leading-[1.02]">
                        your visual moodboard
                      </h4>
                      <p className="font-cork-hand cork-ink-soft text-[16.5px] leading-[1.2]">
                        Pin your own photos, outfits, film stills, album covers &amp; board elements right here.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <label className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] bg-[#1f1916] px-2.5 py-1.5 text-[11.5px] font-medium text-[#faf6ee] hover:bg-[#3a2f29]">
                        <ImagePlus className="h-3.5 w-3.5" />
                        Upload image
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleUploadVisualRefs}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setShowUrlForm((v) => !v);
                          setShowBoardPicker(false);
                        }}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-[2px] border px-2.5 py-1.5 text-[11.5px] font-medium transition-colors ${
                          showUrlForm
                            ? 'border-[#6b5079] bg-[#efe6f4] text-[#4c345a]'
                            : 'border-[#1f1916]/25 bg-[#fffdf8] text-[#1f1916] hover:border-[#6b5079]'
                        }`}
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        Paste URL
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowBoardPicker((v) => !v);
                          setShowUrlForm(false);
                        }}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-[2px] border px-2.5 py-1.5 text-[11.5px] font-medium transition-colors ${
                          showBoardPicker
                            ? 'border-[#6b5079] bg-[#efe6f4] text-[#4c345a]'
                            : 'border-[#1f1916]/25 bg-[#fffdf8] text-[#1f1916] hover:border-[#6b5079]'
                        }`}
                      >
                        <Shapes className="h-3.5 w-3.5" />
                        From board ({mixVisuals.length})
                      </button>
                    </div>
                  </div>

                  {/* Quick category + optional caption bar when uploading */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-[#ded4c3] pt-2.5">
                    <select
                      aria-label="Reference category"
                      value={refCategory}
                      onChange={(e) => setRefCategory(e.target.value as StyleVisualCategory)}
                      className="rounded-[2px] border border-[#b9ad99] bg-[#fffdf8] px-2 py-1 text-base text-[#1f1916] sm:text-[12px]"
                    >
                      {REF_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={refLabel}
                      onChange={(e) => setRefLabel(e.target.value)}
                      placeholder="Optional note (e.g. lace collar, neon rain…)"
                      className="min-w-[180px] flex-1 border-b border-[#b9ad99] bg-transparent px-1 py-1 text-base text-[#1f1916] placeholder:text-[#7c7067] focus-visible:border-[#6b5079] focus-visible:outline-none sm:text-[12.5px]"
                    />
                  </div>

                  {showUrlForm && (
                    <form onSubmit={handleAddVisualUrl} className="mt-2.5 flex flex-wrap items-center gap-2">
                      <input
                        type="url"
                        required
                        value={refUrl}
                        onChange={(e) => setRefUrl(e.target.value)}
                        placeholder="https://… image link"
                        className="min-w-[200px] flex-1 border-b border-[#b9ad99] bg-transparent px-1 py-1 text-base text-[#1f1916] placeholder:text-[#7c7067] focus-visible:border-[#6b5079] focus-visible:outline-none sm:text-[12.5px]"
                      />
                      <button
                        type="submit"
                        className="cursor-pointer rounded-[2px] bg-[#1f1916] px-3 py-1 text-[11.5px] font-medium text-[#faf6ee]"
                      >
                        Pin it
                      </button>
                    </form>
                  )}

                  {storageWarning && (
                    <p className="mt-2 text-[11.5px] text-[#9b2c2c]">{storageWarning}</p>
                  )}

                  {/* One-click picker: ALL 18 board elements + other pinned artist artworks */}
                  {showBoardPicker && (
                    <div className="mt-3 space-y-3 border-t border-[#ded4c3] pt-3">
                      <div>
                        <span className="font-cork-hand cork-ink-soft mb-1.5 block text-[15px]">
                          Tap board elements to pin onto your experiment:
                        </span>
                        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                          {BOARD_ELEMENTS.map((el) => {
                            const selected = mixVisuals.some((v) => v.src === el.src);
                            return (
                              <button
                                key={el.id}
                                type="button"
                                onClick={() => handleToggleBoardElement(el.label, el.src, 'sticker', 'Element')}
                                className={`flex cursor-pointer flex-col items-center rounded-[2px] border p-1.5 text-center transition-colors ${
                                  selected
                                    ? 'border-[#6b5079] bg-[#efe6f4]'
                                    : 'border-[#ded4c3] bg-[#faf6ee] hover:border-[#6b5079]'
                                }`}
                                title={el.label}
                              >
                                <img
                                  src={el.src}
                                  alt={el.label}
                                  className="h-11 w-11 object-contain"
                                />
                                <span className="font-cork-hand mt-0.5 line-clamp-1 text-[11.5px] leading-tight text-[#211c19]">
                                  {el.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Also let user pull artworks from their other pinned artists */}
                      {artists.some((a) => a.artworks.some((w) => w.id !== selectedArtwork.id && w.imageUrl)) && (
                        <div>
                          <span className="font-cork-hand cork-ink-soft mb-1.5 block text-[15px]">
                            Or grab another pinned artwork:
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {artists.flatMap((a) =>
                              a.artworks
                                .filter((w) => w.id !== selectedArtwork.id && Boolean(w.imageUrl))
                                .map((w) => {
                                  const srcUrl = w.imageUrl as string;
                                  const selected = mixVisuals.some((v) => v.src === srcUrl);
                                  return (
                                    <button
                                      key={w.id}
                                      type="button"
                                      onClick={() =>
                                        handleToggleBoardElement(
                                          w.title,
                                          srcUrl,
                                          'artwork',
                                          'Art style',
                                          w.palette
                                        )
                                      }
                                      className={`flex cursor-pointer items-center gap-1.5 rounded-[2px] border p-1 pr-2 text-left transition-colors ${
                                        selected
                                          ? 'border-[#6b5079] bg-[#efe6f4]'
                                          : 'border-[#ded4c3] bg-[#faf6ee] hover:border-[#6b5079]'
                                      }`}
                                    >
                                      <img
                                        src={srcUrl}
                                        alt={w.title}
                                        className="h-9 w-9 rounded-[1px] object-cover"
                                      />
                                      <span className="font-cork-hand text-[13px] leading-tight text-[#211c19]">
                                        {w.title}
                                      </span>
                                    </button>
                                  );
                                })
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Live pinned visuals right on the corkboard */}
                {mixVisuals.length > 0 ? (
                  <div className="flex flex-wrap items-start gap-4 px-1 pt-2">
                    {mixVisuals.map((v, i) => (
                      <div
                        key={v.id}
                        className="group relative"
                        style={{ transform: `rotate(${v.tilt}deg)` }}
                      >
                        <button
                          type="button"
                          onClick={() => setMixVisuals((prev) => prev.filter((x) => x.id !== v.id))}
                          aria-label={`Remove ${v.label}`}
                          className="absolute -right-2 -top-2 z-30 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-[#1f1916] text-[#faf6ee] opacity-90 shadow hover:bg-[#9b2c2c]"
                        >
                          <X className="h-3 w-3" />
                        </button>
                        {v.kind === 'sticker' ? (
                          <div className="flex flex-col items-center p-1">
                            <img
                              src={v.src}
                              alt={v.label}
                              className="cork-sticker-shadow h-24 w-24 object-contain sm:h-28 sm:w-28"
                            />
                            <span className="cork-polaroid font-cork-hand mt-1 px-1.5 py-0.5 text-[12px] text-[#211c19]">
                              {v.label}
                            </span>
                          </div>
                        ) : (
                          <div className="cork-polaroid relative w-[124px] p-1.5 pb-2.5 sm:w-[140px]">
                            <WoodPushpin
                              tone={i % 2 === 0 ? 'walnut' : 'brass'}
                              className="absolute -top-2.5 left-1/2 z-20 h-5 w-5 -translate-x-1/2"
                            />
                            <img
                              src={v.src}
                              alt={v.label}
                              className="aspect-square w-full rounded-[1px] object-cover"
                            />
                            <span className="font-cork-hand cork-ink mt-1 block truncate text-[13.5px] leading-tight">
                              {v.label}
                            </span>
                            <span className="font-cork-hand cork-ink-soft block text-[11px] leading-none">
                              {v.category}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="font-cork-hand cork-polaroid inline-block px-3 py-1.5 text-[16px] text-[#463d36]">
                    Empty spot — upload a photo, paste a link, or tap “From board” to pin visuals next to {selectedArtist.name}.
                  </p>
                )}
              </div>

              {/* Interactive Style Mixer on Real Photographed Notebook Sheet */}
              <RealNotebookSheet tilt={0.4} className="w-full max-w-none">
              <div className="space-y-5">
                <div className="border-b border-[#d6ccb8] pb-3">
                  <h3 className="font-cork-title cork-ink text-[34px] leading-[1.02] sm:text-[38px]">
                    build a similar style
                  </h3>
                  <p className="font-cork-hand cork-ink-soft mt-1 text-[19px] leading-[1.25]">
                    Mix {selectedArtist.name} with clothing, cinema, album covers, or anything you love.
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
                    <span className="font-cork-hand mb-1.5 block text-[15px] font-medium text-[#5a4e46]">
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
                            className={`cursor-pointer rounded-[2px] border px-2.5 py-1 text-[12px] transition-colors ${
                              active
                                ? 'border-[#6b5079] bg-[#efe6f4] font-semibold text-[#4c345a]'
                                : 'border-[#d5cab8] bg-[#fffdf8]/85 text-[#403731] hover:border-[#6b5079]'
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
                  <span className="font-cork-hand mb-1.5 block text-[15px] text-[#5a4e46]">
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
                      className="flex-1 border-b border-[#b9ad99] bg-transparent px-1 py-1.5 text-base text-[#1f1916] placeholder:text-[#7c7067] focus-visible:border-[#6b5079] focus-visible:outline-none sm:text-[13px]"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomTag}
                      className="flex h-8 cursor-pointer items-center gap-1 rounded-[2px] border border-[#1f1916]/30 bg-[#fffdf8] px-3 text-[12px] font-medium text-[#1f1916] hover:border-[#6b5079]"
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
                          className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#6b5079] bg-[#efe6f4] px-2.5 py-0.5 text-[12px] text-[#4c345a]"
                        >
                          {t} <X className="h-3 w-3" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Live Combined Style Recipe */}
                <div className="cork-polaroid relative mt-3 border border-[#d6ccb8] p-4 pt-5">
                  <MaskingTape angle={-2} className="absolute -top-2.5 left-1/2 -translate-x-1/2" />
                  <span className="flex items-center gap-1.5 text-[12px] font-semibold text-[#6b5079]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Your style recipe
                  </span>
                  <p className="font-cork-hand mt-1.5 text-[21px] leading-[1.3] text-[#1f1916]">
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
                      className="cursor-pointer rounded-[2px] bg-[#1f1916] px-4 py-1.5 text-[12px] font-medium text-[#faf6ee] hover:bg-[#3a2f29]"
                    >
                      Send to prompt card
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveMix}
                      className="flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#1f1916]/25 bg-[#fffdf8] px-3.5 py-1.5 text-[12px] font-medium text-[#1f1916] hover:border-[#6b5079]"
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>{savedNotice ? 'Pinned to board!' : 'Save recipe'}</span>
                    </button>
                    {allMixTags.length > 0 && (
                      <button
                        type="button"
                        onClick={resetMixer}
                        className="cursor-pointer text-[12px] text-[#5a4e46] hover:text-[#1f1916]"
                      >
                        Clear picks
                      </button>
                    )}
                  </div>
                </div>
              </div>
              </RealNotebookSheet>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── LEVEL 2: ARTIST DETAIL & ALL ARTWORKS ─────────────────────────────────
  if (selectedArtist) {
    return (
      <div className="corkboard-frame px-4 pb-8 pt-4 sm:px-8 sm:pb-10 sm:pt-7">
        {/* Visible chosen elements flanking the artist's notebook sheet */}
        <CollageProp
          src="/pinboard/lilac-sprig.webp"
          tilt={-16}
          className="absolute left-2 top-16 z-[2] hidden w-28 sm:block lg:left-5 lg:top-14 lg:w-32"
        />
        <CollageProp
          src="/pinboard/user-gold-moon.webp"
          tilt={-8}
          className="absolute right-4 top-16 z-[2] hidden w-20 sm:block lg:right-8 lg:top-14 lg:w-24"
        />
        <CollageProp
          src="/pinboard/user-red-stars.webp"
          tilt={10}
          className="absolute right-24 top-28 z-[2] hidden w-14 lg:block"
        />

        <div className="relative z-10 space-y-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setSelectedArtistId(null)}
              className="cork-polaroid inline-flex cursor-pointer items-center gap-1.5 rounded-[1px] px-3 py-1.5 text-[12.5px] font-medium text-[#1f1916] transition-transform hover:-translate-y-0.5"
              style={{ transform: 'rotate(-1deg)' }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All pinned artists
            </button>

            <button
              type="button"
              onClick={() => setShowAddArt((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#1f1916]/15 bg-[#1f1916] px-3.5 py-1.5 text-[12px] font-medium text-[#faf6ee] shadow-md hover:bg-[#362c27]"
            >
              <Plus className="h-3.5 w-3.5" />
              Pin artwork
            </button>
          </div>

          <RealNotebookSheet tilt={-0.8} className="max-w-xl">
            {/* Subtle ochre hand-drawn star accent behind the marker title */}
            <svg
              aria-hidden="true"
              viewBox="0 0 60 60"
              className="pointer-events-none absolute -top-2 right-4 h-16 w-16 opacity-65 sm:right-6"
            >
              <path
                d="M30 4 L37 22 L56 23 L41 35 L46 54 L30 43 L14 54 L19 35 L4 23 L23 22 Z"
                fill="#d6a945"
                opacity="0.55"
              />
            </svg>
            <div className="relative flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <h3 className="font-cork-title cork-ink text-[44px] leading-[0.98] sm:text-[52px]">
                  {selectedArtist.name}
                </h3>
                <span className="font-cork-hand cork-ink-soft mt-1 block text-[19px]">
                  {selectedArtist.discipline}
                </span>
              </div>
              {selectedArtist.handle && (
                <a
                  href={selectedArtist.handle}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-cork-hand inline-flex items-center gap-1 border-b border-[#1f1916]/40 pb-0.5 text-[18px] font-semibold text-[#211c19] hover:border-[#6b5079] hover:text-[#6b5079]"
                >
                  Visit profile <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
            <p className="font-cork-hand cork-ink-soft mt-2.5 max-w-[56ch] text-[22px] leading-[1.28]">
              {selectedArtist.styleNotes}
            </p>
            <p className="font-cork-hand mt-3 text-[18px] font-semibold text-[#5a3f68]">
              Pick a piece to remix →
            </p>
          </RealNotebookSheet>

          {showAddArt && (
            <form
              onSubmit={handleCreateArtwork}
              className="cork-polaroid relative mx-auto max-w-2xl space-y-3 p-5 pt-7"
            >
              <WoodPushpin tone="walnut" className="absolute -top-3 left-6 h-6 w-6" />
              <WoodPushpin tone="oak" className="absolute -top-3 right-6 h-6 w-6" />
              <h4 className="font-serif-display text-[22px] text-[#1f1916]">
                Pin an artwork by {selectedArtist.name}
              </h4>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={artTitle}
                  onChange={(e) => setArtTitle(e.target.value)}
                  placeholder="Artwork title*"
                  className="border-b border-[#b9ad99] bg-transparent py-1.5 text-base text-[#1f1916] placeholder:text-[#7c7067] focus-visible:border-[#6b5079] focus-visible:outline-none sm:text-[13px]"
                />
                <input
                  type="text"
                  value={artYear}
                  onChange={(e) => setArtYear(e.target.value)}
                  placeholder="Year (optional)"
                  className="border-b border-[#b9ad99] bg-transparent py-1.5 text-base text-[#1f1916] placeholder:text-[#7c7067] focus-visible:border-[#6b5079] focus-visible:outline-none sm:text-[13px]"
                />
                <input
                  type="text"
                  value={artMedium}
                  onChange={(e) => setArtMedium(e.target.value)}
                  placeholder="Medium (e.g. Gouache)"
                  className="border-b border-[#b9ad99] bg-transparent py-1.5 text-base text-[#1f1916] placeholder:text-[#7c7067] focus-visible:border-[#6b5079] focus-visible:outline-none sm:text-[13px]"
                />
              </div>
              <input
                type="text"
                value={artNote}
                onChange={(e) => setArtNote(e.target.value)}
                placeholder="What caught your eye about this piece?"
                className="w-full border-b border-[#b9ad99] bg-transparent py-1.5 text-base text-[#1f1916] placeholder:text-[#7c7067] focus-visible:border-[#6b5079] focus-visible:outline-none sm:text-[13px]"
              />
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <input
                  type="text"
                  value={artImg}
                  onChange={(e) => setArtImg(e.target.value)}
                  placeholder="Paste image URL (or upload a screenshot →)"
                  className="min-w-[200px] flex-1 border-b border-[#b9ad99] bg-transparent py-1.5 text-base text-[#1f1916] placeholder:text-[#7c7067] focus-visible:border-[#6b5079] focus-visible:outline-none sm:text-[13px]"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#1f1916]/30 bg-[#fffdf8] px-3 py-1.5 text-[12px] text-[#1f1916] hover:border-[#6b5079]">
                  <ImagePlus className="h-3.5 w-3.5" />
                  Upload photo
                  <input type="file" accept="image/*" onChange={handleUploadArtImg} className="hidden" />
                </label>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddArt(false)}
                  className="cursor-pointer text-[12px] text-[#5a4e46]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-[2px] bg-[#1f1916] px-4 py-1.5 text-[12px] font-medium text-[#faf6ee]"
                >
                  Pin artwork
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-8 pt-2 sm:grid-cols-2 lg:grid-cols-3">
            {selectedArtist.artworks.map((work, idx) => {
              const tilt = CARD_TILTS[idx % CARD_TILTS.length];
              const isTorn = idx % 3 === 1;
              return (
                <div
                  key={work.id}
                  className={isTorn ? 'cork-torn-wrap relative' : 'cork-pin-card relative'}
                  style={{ transform: `rotate(${tilt}deg)` }}
                >
                  <WoodPushpin
                    tone={idx % 3 === 0 ? 'walnut' : idx % 3 === 1 ? 'oak' : 'brass'}
                    className="absolute -top-3 left-1/2 z-20 h-6 w-6 -translate-x-1/2"
                  />
                  <article className={isTorn ? 'cork-torn-scrap group p-4 pb-5' : 'cork-polaroid group p-3 pb-4'}>
                    <button
                      type="button"
                      onClick={() => {
                        resetMixer();
                        setSelectedArtworkId(work.id);
                      }}
                      className="flex w-full cursor-pointer flex-col text-left"
                    >
                      <ArtworkPlate
                        artwork={work}
                        className="aspect-[4/3] w-full rounded-[1px] border-[#d8cebd]"
                      />
                      <div className="pt-2.5">
                        <p className="font-cork-title cork-ink text-[26px] leading-[1.06] group-hover:text-[#5c3f6b]">
                          {work.title}
                        </p>
                        <p className="font-cork-hand cork-ink-soft text-[17px]">
                          {work.year || work.medium || 'Pick to remix'}
                        </p>
                      </div>
                    </button>
                    <div className="mt-2 flex items-center justify-between border-t border-[#ded4c3] pt-2 text-[11.5px]">
                      <button
                        type="button"
                        onClick={() => {
                          resetMixer();
                          setSelectedArtworkId(work.id);
                        }}
                        className="cursor-pointer border-b border-[#6b5079]/50 font-medium text-[#6b5079] hover:border-[#6b5079]"
                      >
                        Build similar style
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteArtwork(selectedArtist.id, work.id)}
                        aria-label={`Remove ${work.title}`}
                        className="cursor-pointer p-1 text-[#665950] hover:text-[#1f1916]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>

          {/* Visible pinned studio sticker strip along the lower corkboard */}
          <div
            aria-hidden="true"
            className="flex flex-wrap items-end justify-center gap-4 pt-4 sm:justify-between sm:gap-5 sm:px-2"
          >
            <CollageProp src="/pinboard/user-gnome.webp" tilt={-5} className="w-16 sm:w-20" />
            <CollageProp src="/pinboard/user-dancing-cats.webp" tilt={3} className="w-24 sm:w-28" />
            <CollageProp src="/pinboard/user-books.webp" tilt={-2} className="w-16 sm:w-[74px]" />
            <CollageProp src="/pinboard/folk-fish.webp" tilt={7} className="w-11 sm:w-14" />
            <CollageProp src="/pinboard/user-spotted-bunny.webp" tilt={-4} className="w-20 sm:w-24" />
            <CollageProp src="/pinboard/mushroom.webp" tilt={-9} className="w-14 sm:w-16" />
            <CollageProp src="/pinboard/user-leaping-rabbit.webp" tilt={4} className="w-20 sm:w-24" />
            <CollageProp src="/pinboard/user-sun-medallion.webp" tilt={-6} className="w-14 sm:w-[72px]" />
            <CollageProp src="/pinboard/user-red-kittens.webp" tilt={5} className="w-14 sm:w-16" />
            <CollageProp src="/pinboard/user-stretch-cat.webp" tilt={-5} className="hidden w-16 sm:block" />
            <CollageProp src="/pinboard/user-dotted-horse.webp" tilt={4} className="hidden w-20 md:block" />
          </div>
        </div>
      </div>
    );
  }

  // ── LEVEL 1: REALISTIC OVERLAPPING STUDIO CORKBOARD COLLAGE ───────────────
  return (
    <div className="corkboard-frame px-4 pb-8 pt-5 sm:px-7 sm:pb-10 sm:pt-7">
      {/* Visible flat-lay flowers & folk charms framing the hero notebook sheet */}
      <CollageProp
        src="/pinboard/lilac-sprig.webp"
        tilt={-20}
        className="absolute left-1 top-14 z-[2] hidden w-28 sm:block lg:left-4 lg:top-10 lg:w-36"
      />
      <CollageProp
        src="/pinboard/user-sun-medallion.webp"
        tilt={-10}
        className="absolute left-24 top-12 z-[2] hidden w-16 lg:left-40 lg:top-8 lg:block"
      />
      <CollageProp
        src="/pinboard/folk-horse.webp"
        tilt={5}
        className="absolute right-2 top-10 z-[2] hidden w-32 sm:block lg:right-5 lg:top-8 lg:w-40"
      />
      <CollageProp
        src="/pinboard/user-gold-moon.webp"
        tilt={-6}
        className="absolute right-4 top-48 z-[2] hidden w-20 lg:right-12 lg:block"
      />
      <CollageProp
        src="/pinboard/moon-star.webp"
        tilt={-10}
        className="absolute left-3 top-[230px] z-[2] hidden w-24 lg:left-8 lg:block"
      />

      <div className="relative z-10 space-y-9">
        {/* Hero Centerpiece: REAL Photographed Spiral-Bound Ruled Notebook Page + Pearl Bulldog Clip */}
        <RealNotebookSheet tilt={-1.1} className="max-w-[440px] text-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 60 60"
            className="pointer-events-none absolute left-4 top-5 h-12 w-12 opacity-60"
          >
            <path
              d="M30 4 L37 22 L56 23 L41 35 L46 54 L30 43 L14 54 L19 35 L4 23 L23 22 Z"
              fill="#d6a945"
              opacity="0.6"
            />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 60 60"
            className="pointer-events-none absolute bottom-10 right-3 h-10 w-10 opacity-55"
          >
            <path
              d="M30 4 L37 22 L56 23 L41 35 L46 54 L30 43 L14 54 L19 35 L4 23 L23 22 Z"
              fill="#d6a945"
              opacity="0.6"
            />
          </svg>
          <h3 className="font-cork-title cork-ink relative text-[42px] leading-[0.98] sm:text-[48px]">
            artist pin board
          </h3>
          <p className="font-cork-hand cork-ink-soft relative mx-auto mt-1.5 max-w-[34ch] text-[20px] leading-[1.24]">
            Pin the artists you love, then remix their work into your own style.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-[#d7ccb9] pt-3">
            <div className="flex items-center gap-3">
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
                  className={`cursor-pointer border-b pb-0.5 text-[12px] transition-colors ${
                    eraFilter === f.id
                      ? 'border-[#1a1512] font-semibold text-[#1a1512]'
                      : 'border-transparent text-[#5a4e46] hover:text-[#1a1512]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowAddArtist((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] bg-[#1f1916] px-3 py-1 text-[11.5px] font-medium text-[#faf6ee] hover:bg-[#3a2f29]"
            >
              <Plus className="h-3.5 w-3.5" />
              Pin artist
            </button>
          </div>
        </RealNotebookSheet>

        {showAddArtist && (
          <form
            onSubmit={handleCreateArtist}
            className="cork-polaroid relative mx-auto max-w-2xl space-y-3 p-5 pt-7"
            style={{ transform: 'rotate(0.5deg)' }}
          >
            <WoodPushpin tone="walnut" className="absolute -top-3 left-6 h-6 w-6" />
            <WoodPushpin tone="oak" className="absolute -top-3 right-6 h-6 w-6" />
            <h4 className="font-serif-display text-[22px] text-[#1f1916]">
              Pin a favorite artist to your wall
            </h4>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Artist name*"
                className="border-b border-[#b9ad99] bg-transparent py-1.5 text-base text-[#1f1916] placeholder:text-[#7c7067] focus-visible:border-[#6b5079] focus-visible:outline-none sm:text-[13px]"
              />
              <select
                value={newEra}
                onChange={(e) => setNewEra(e.target.value as ArtistEra)}
                className="rounded-[2px] border border-[#b9ad99] bg-[#fffdf8] px-2.5 py-1.5 text-base text-[#1f1916] sm:text-[13px]"
              >
                <option value="current">Current / Instagram artist</option>
                <option value="historical">Historical master</option>
              </select>
              <input
                type="text"
                value={newHandle}
                onChange={(e) => setNewHandle(e.target.value)}
                placeholder="Instagram @handle or website"
                className="border-b border-[#b9ad99] bg-transparent py-1.5 text-base text-[#1f1916] placeholder:text-[#7c7067] focus-visible:border-[#6b5079] focus-visible:outline-none sm:text-[13px]"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={newDiscipline}
                onChange={(e) => setNewDiscipline(e.target.value)}
                placeholder="Medium / vibe (e.g. Gouache landscapes)"
                className="border-b border-[#b9ad99] bg-transparent py-1.5 text-base text-[#1f1916] placeholder:text-[#7c7067] focus-visible:border-[#6b5079] focus-visible:outline-none sm:text-[13px]"
              />
              <input
                type="text"
                value={newFirstTitle}
                onChange={(e) => setNewFirstTitle(e.target.value)}
                placeholder="Favorite artwork title to pin"
                className="border-b border-[#b9ad99] bg-transparent py-1.5 text-base text-[#1f1916] placeholder:text-[#7c7067] focus-visible:border-[#6b5079] focus-visible:outline-none sm:text-[13px]"
              />
            </div>
            <input
              type="text"
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="Why do you love their style? (colors, lighting, linework…)"
              className="w-full border-b border-[#b9ad99] bg-transparent py-1.5 text-base text-[#1f1916] placeholder:text-[#7c7067] focus-visible:border-[#6b5079] focus-visible:outline-none sm:text-[13px]"
            />
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <input
                type="text"
                value={newFirstImg}
                onChange={(e) => setNewFirstImg(e.target.value)}
                placeholder="Paste artwork image URL (optional)"
                className="min-w-[200px] flex-1 border-b border-[#b9ad99] bg-transparent py-1.5 text-base text-[#1f1916] placeholder:text-[#7c7067] focus-visible:border-[#6b5079] focus-visible:outline-none sm:text-[13px]"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#1f1916]/30 bg-[#fffdf8] px-3 py-1.5 text-[12px] text-[#1f1916] hover:border-[#6b5079]">
                <ImagePlus className="h-3.5 w-3.5" />
                Upload photo
                <input type="file" accept="image/*" onChange={handleUploadArtistImg} className="hidden" />
              </label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddArtist(false)}
                className="cursor-pointer text-[12px] text-[#5a4e46]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-[2px] bg-[#1f1916] px-4 py-1.5 text-[12px] font-medium text-[#faf6ee]"
              >
                Save to pin board
              </button>
            </div>
          </form>
        )}

        {/* Dense, Overlapping, Mixed-Material Artist Collage (Pantone Swatch + Torn Scrap + Postcard + Polaroid) */}
        <div className="mx-auto grid max-w-[980px] grid-cols-1 items-start gap-8 px-1 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4 lg:px-6">
          {filteredArtists.map((artist, idx) => {
            const cover = artist.artworks[0];
            const tilt = CARD_TILTS[idx % CARD_TILTS.length];
            const offset = CARD_OFFSETS[idx % CARD_OFFSETS.length];
            const variant = idx % 4; // 0: Pantone Swatch, 1: Torn Clipping, 2: Postcard + Tape, 3: Polaroid

            const innerContent = (
              <>
                <button
                  type="button"
                  onClick={() => setSelectedArtistId(artist.id)}
                  className="flex flex-1 cursor-pointer flex-col text-left"
                >
                  {cover && (
                    <ArtworkPlate
                      artwork={cover}
                      className={`w-full rounded-[1px] ${
                        variant === 0
                          ? 'aspect-[4/4] border-[#1f1916]/10'
                          : variant === 3
                            ? 'aspect-square border-[#d8cebd]'
                            : 'aspect-[4/3.6] border-[#d8cebd]'
                      }`}
                    />
                  )}

                  {variant === 0 ? (
                    /* Pantone-style swatch footer */
                    <div className="mt-2 bg-[#f8f5ee] px-2.5 py-2">
                      <span className="font-mono-meta block text-[11px] font-medium text-[#2d2622]">
                        PALETTE · {artist.artworks.length} {artist.artworks.length === 1 ? 'work' : 'works'}
                      </span>
                      <h4 className="font-cork-title cork-ink mt-0.5 text-[24px] leading-[1.06] group-hover:text-[#5c3f6b]">
                        {artist.name}
                      </h4>
                      <div className="mt-1.5 flex gap-1">
                        {artist.palette.map((hex) => (
                          <span
                            key={hex}
                            className="h-2.5 flex-1 rounded-[1px] border border-[#1f1916]/10"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  ) : variant === 3 ? (
                    /* Instant Polaroid chin with handwriting */
                    <div className="px-1 pt-3 text-center">
                      <h4 className="font-cork-title cork-ink text-[27px] leading-[1.04] group-hover:text-[#5c3f6b]">
                        {artist.name}
                      </h4>
                      <span className="font-cork-hand cork-ink-soft block text-[16px]">
                        {artist.discipline}
                      </span>
                    </div>
                  ) : (
                    /* Torn clipping / museum postcard typography */
                    <div className="pt-2.5">
                      <span className="font-cork-hand cork-ink-soft text-[15.5px]">
                        {artist.discipline}
                      </span>
                      <h4 className="font-cork-title cork-ink mt-0.5 text-[27px] leading-[1.05] group-hover:text-[#5c3f6b]">
                        {artist.name}
                      </h4>
                      <p className="font-cork-hand cork-ink-soft mt-1 line-clamp-2 text-[17px] leading-[1.24]">
                        {artist.styleNotes}
                      </p>
                    </div>
                  )}
                </button>

                <div
                  className={`mt-2.5 flex items-center justify-between pt-2 text-[11.5px] ${
                    variant === 0 ? 'border-t border-[#1f1916]/15 px-1' : 'border-t border-[#ded4c3]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedArtistId(artist.id)}
                    className="cursor-pointer font-semibold text-[#1f1916] hover:text-[#6b5079]"
                  >
                    Open board →
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteArtist(artist.id)}
                    aria-label={`Unpin ${artist.name}`}
                    className="cursor-pointer text-[#5a4e46] hover:text-[#1f1916]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </>
            );

            return (
              <div
                key={artist.id}
                className={`relative ${offset} ${variant === 1 ? 'cork-torn-wrap' : 'cork-pin-card'}`}
                style={{ transform: `rotate(${tilt}deg)` }}
              >
                {variant === 2 ? (
                  <MaskingTape
                    angle={-4}
                    className="absolute -top-2.5 left-1/2 z-20 -translate-x-1/2"
                  />
                ) : (
                  <WoodPushpin
                    tone={variant === 0 ? 'walnut' : variant === 1 ? 'oak' : 'brass'}
                    className="absolute -top-3 left-1/2 z-20 h-6 w-6 -translate-x-1/2"
                  />
                )}

                <article
                  className={`group flex flex-col ${
                    variant === 0
                      ? 'cork-pantone p-2.5 pb-3'
                      : variant === 1
                        ? 'cork-torn-scrap p-4 pb-5'
                        : variant === 3
                          ? 'cork-polaroid p-3 pb-4'
                          : 'cork-polaroid p-2.5 pb-3.5'
                  }`}
                  style={variant === 0 ? { backgroundColor: `${artist.palette[0]}99` } : undefined}
                >
                  {innerContent}
                </article>
              </div>
            );
          })}
        </div>

        {/* Dense, Visible Curated Elements Strip from User's Reference Sheet */}
        <div
          aria-hidden="true"
          className="mx-auto flex max-w-[980px] flex-wrap items-end justify-center gap-4 pt-2 sm:justify-between sm:gap-5 sm:px-4"
        >
          <CollageProp src="/pinboard/user-gnome.webp" tilt={-6} className="w-16 sm:w-20" />
          <CollageProp src="/pinboard/user-star-cat.webp" tilt={4} className="w-16 sm:w-20" />
          <CollageProp src="/pinboard/user-dancing-cats.webp" tilt={-3} className="w-24 sm:w-28" />
          <CollageProp src="/pinboard/user-books.webp" tilt={2} className="w-16 sm:w-[76px]" />
          <CollageProp src="/pinboard/folk-fish.webp" tilt={7} className="w-12 sm:w-14" />
          <CollageProp src="/pinboard/user-spotted-bunny.webp" tilt={-4} className="w-20 sm:w-24" />
          <CollageProp src="/pinboard/mushroom.webp" tilt={-9} className="w-14 sm:w-16" />
          <CollageProp src="/pinboard/user-leaping-rabbit.webp" tilt={5} className="w-20 sm:w-24" />
          <CollageProp src="/pinboard/user-red-kittens.webp" tilt={-5} className="w-14 sm:w-16" />
          <CollageProp src="/pinboard/user-red-stars.webp" tilt={8} className="w-14 sm:w-16" />
          <CollageProp src="/pinboard/user-dotted-horse.webp" tilt={-4} className="w-20 sm:w-24" />
          <CollageProp src="/pinboard/user-stretch-cat.webp" tilt={4} className="w-14 sm:w-16" />
        </div>

        {/* Saved Style Recipes pinned like Taped Index Scraps */}
        {mixes.length > 0 && (
          <section className="mx-auto max-w-[920px] pt-4">
            <div
              className="cork-polaroid mb-4 inline-block px-3 py-1"
              style={{ transform: 'rotate(-1.2deg)' }}
            >
              <span className="font-mono-meta text-[12px] font-medium text-[#1f1916]">
                saved style recipes ({mixes.length})
              </span>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {mixes.map((mix, idx) => {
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
                    className="cork-ruled-paper cork-pin-card relative flex flex-col justify-between border border-[#d6ccb8] p-4 pt-5 shadow-md"
                    style={{ transform: `rotate(${idx % 2 === 0 ? -1.1 : 1.3}deg)` }}
                  >
                    <MaskingTape
                      angle={idx % 2 === 0 ? -3 : 3}
                      className="absolute -top-2.5 left-1/2 -translate-x-1/2"
                    />
                    <div>
                      <span className="font-mono-meta text-[11.5px] text-[#6b5079]">
                        {mix.artistName} — “{mix.artworkTitle}”
                      </span>
                      <p className="font-cork-hand mt-1 text-[18px] leading-[1.3] text-[#1f1916]">
                        {tags.length > 0 ? tags.join(' + ') : mix.visualRefs?.length ? 'Visual moodboard study' : 'Pure artist study'}
                      </p>
                      {mix.visualRefs && mix.visualRefs.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          {mix.visualRefs.slice(0, 6).map((v) => (
                            <img
                              key={v.id}
                              src={v.src}
                              alt={v.label}
                              title={`${v.label} (${v.category})`}
                              className={`h-10 w-10 rounded-[1px] border border-[#d6ccb8] bg-[#fffdf8] ${
                                v.kind === 'sticker' ? 'object-contain p-0.5' : 'object-cover'
                              }`}
                            />
                          ))}
                          {mix.visualRefs.length > 6 && (
                            <span className="font-cork-hand text-[13px] text-[#5a4e46]">
                              +{mix.visualRefs.length - 6} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleReopenSavedMix(mix)}
                          className="cursor-pointer border-b border-[#1f1916]/50 font-medium text-[#1f1916] hover:border-[#6b5079] hover:text-[#6b5079]"
                        >
                          Reopen &amp; tweak
                        </button>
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
                          className="cursor-pointer border-b border-[#6b5079]/60 font-medium text-[#6b5079] hover:border-[#6b5079]"
                        >
                          Try on prompt card
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMixes((prev) => prev.filter((m) => m.id !== mix.id))}
                        aria-label="Delete saved recipe"
                        className="cursor-pointer text-[#665950] hover:text-[#1f1916]"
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
    </div>
  );
}
