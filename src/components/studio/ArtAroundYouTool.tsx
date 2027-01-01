import { ArrowUpRight, Compass, Loader2, MapPin, Navigation, Search } from 'lucide-react';
import { useState } from 'react';
import { ToolCredit } from './ToolCredit';

type LocalCategory = 'all' | 'museum' | 'gallery' | 'studio' | 'market';

interface LocalPlace {
  id: string;
  name: string;
  category: Exclude<LocalCategory, 'all'>;
  categoryLabel: string;
  lat: number;
  lon: number;
  distanceKm: number;
  address?: string;
  website?: string;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function classifyTag(tags: Record<string, string>): {
  category: Exclude<LocalCategory, 'all'>;
  label: string;
} | null {
  if (tags.tourism === 'museum') return { category: 'museum', label: 'Museum' };
  if (tags.tourism === 'gallery') return { category: 'gallery', label: 'Gallery' };
  if (tags.amenity === 'arts_centre' || tags.craft || tags.studio === 'art') {
    return { category: 'studio', label: 'Workshop / studio' };
  }
  if (tags.amenity === 'marketplace' || tags.shop === 'art' || tags.shop === 'craft') {
    return {
      category: 'market',
      label: tags.amenity === 'marketplace' ? 'Local / farmers market' : 'Local art & craft shop',
    };
  }
  return null;
}

export function ArtAroundYouTool() {
  const [query, setQuery] = useState('');
  const [locationLabel, setLocationLabel] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [places, setPlaces] = useState<LocalPlace[]>([]);
  const [filter, setFilter] = useState<LocalCategory>('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNearbyArt = async (lat: number, lon: number, label: string) => {
    setLoading(true);
    setError(null);
    setCoords({ lat, lon });
    setLocationLabel(label);

    const radius = 5000; // 5 km
    const overpassQuery = `
      [out:json][timeout:15];
      (
        nwr["tourism"="museum"](around:${radius},${lat},${lon});
        nwr["tourism"="gallery"](around:${radius},${lat},${lon});
        nwr["amenity"="arts_centre"](around:${radius},${lat},${lon});
        nwr["amenity"="marketplace"](around:${radius},${lat},${lon});
        nwr["shop"="art"](around:${radius},${lat},${lon});
        nwr["shop"="craft"](around:${radius},${lat},${lon});
        nwr["studio"="art"](around:${radius},${lat},${lon});
      );
      out center tags 60;
    `;

    try {
      const res = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: `data=${encodeURIComponent(overpassQuery)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      });
      if (!res.ok) throw new Error('Map service busy right now — try again in a moment.');
      const data = (await res.json()) as {
        elements?: Array<{
          id: number;
          lat?: number;
          lon?: number;
          center?: { lat: number; lon: number };
          tags?: Record<string, string>;
        }>;
      };

      const seenNames = new Set<string>();
      const parsed: LocalPlace[] = [];

      for (const el of data.elements ?? []) {
        const tags = el.tags ?? {};
        const name = tags.name?.trim();
        if (!name || seenNames.has(name.toLowerCase())) continue;
        const info = classifyTag(tags);
        if (!info) continue;
        const pLat = el.lat ?? el.center?.lat;
        const pLon = el.lon ?? el.center?.lon;
        if (pLat === undefined || pLon === undefined) continue;

        seenNames.add(name.toLowerCase());
        const addrParts = [tags['addr:street'], tags['addr:housenumber'], tags['addr:city']].filter(Boolean);
        parsed.push({
          id: String(el.id),
          name,
          category: info.category,
          categoryLabel: info.label,
          lat: pLat,
          lon: pLon,
          distanceKm: haversineKm(lat, lon, pLat, pLon),
          address: addrParts.length > 0 ? addrParts.join(' ') : undefined,
          website: tags.website || tags['contact:website'] || undefined,
        });
      }

      parsed.sort((a, b) => a.distanceKm - b.distanceKm);
      setPlaces(parsed.slice(0, 36));
      if (parsed.length === 0) {
        setError('No mapped venues found within 5 km — use the live event searches below for pop-up shows & markets.');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not reach OpenStreetMap right now. You can still use the instant local search links below.'
      );
      setPlaces([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCitySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(trimmed)}`,
        { headers: { Accept: 'application/json' } }
      );
      if (!res.ok) throw new Error('Could not look up that location.');
      const results = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>;
      if (results.length === 0) {
        setError('Location not found — try a city or neighborhood name like "Amsterdam" or "Brooklyn".');
        setLoading(false);
        return;
      }
      const top = results[0];
      const shortName = top.display_name.split(',').slice(0, 2).join(', ');
      await fetchNearbyArt(parseFloat(top.lat), parseFloat(top.lon), shortName);
    } catch {
      setError('Could not look up that location right now. Try turning location on or using the quick links below.');
      setLoading(false);
    }
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setError('Your browser does not support location — enter a city or neighborhood instead.');
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchNearbyArt(pos.coords.latitude, pos.coords.longitude, 'Near your current location');
      },
      () => {
        setLoading(false);
        setError('Location access was declined — type a city or neighborhood above instead.');
      },
      { timeout: 10000 }
    );
  };

  const visiblePlaces =
    filter === 'all' ? places : places.filter((p) => p.category === filter);

  const searchTerm = locationLabel && locationLabel !== 'Near your current location' ? locationLabel : query.trim() || 'near me';

  const eventShortcuts = [
    {
      label: 'Art shows & exhibitions',
      desc: 'Opening nights, indie galleries, pop-up shows',
      url: `https://www.google.com/search?q=${encodeURIComponent(`art exhibitions shows ${searchTerm}`)}`,
    },
    {
      label: 'Art workshops & classes',
      desc: 'Life drawing, pottery, watercolor & printmaking',
      url: `https://www.google.com/search?q=${encodeURIComponent(`art workshops life drawing classes ${searchTerm}`)}`,
    },
    {
      label: 'Farmers markets & craft stalls',
      desc: 'Support local illustrators, ceramicists & printmakers',
      url: `https://www.google.com/search?q=${encodeURIComponent(`farmers market art craft stalls local artists ${searchTerm}`)}`,
    },
    {
      label: 'Sketchwalks & artist meetups',
      desc: 'Urban Sketchers groups & casual coffee drawing',
      url: `https://www.google.com/search?q=${encodeURIComponent(`urban sketchers meetup ${searchTerm}`)}`,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Location input + GPS button */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5">
        <h3 className="font-serif-display text-balance text-xl text-[var(--ink)]">
          Find art around you
        </h3>
        <p className="mt-1 text-pretty text-[13px] text-[var(--ink-secondary)]">
          Discover real nearby museums, galleries, workshops, studios, and local markets where you can support working artists. Your location never leaves your browser.
        </p>

        <form onSubmit={handleCitySearch} className="mt-4 flex flex-wrap gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter city or neighborhood (e.g. Amsterdam, Austin)…"
              className="w-full rounded-full border border-[var(--border-strong)] bg-[var(--bg)] py-2 pr-4 pl-9 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40 sm:text-[13px]"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="cursor-pointer rounded-full bg-[var(--ink)] px-5 py-2 text-[12.5px] font-medium text-[var(--bg)] hover:opacity-90 disabled:opacity-45"
          >
            Search area
          </button>
          <button
            type="button"
            onClick={handleUseLocation}
            disabled={loading}
            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-[12.5px] font-medium text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-45"
          >
            <Navigation className="h-3.5 w-3.5" />
            Use my location
          </button>
        </form>

        {loading && (
          <div className="mt-4 flex items-center gap-2 text-[12.5px] text-[var(--ink-secondary)]">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
            <span>Looking up real nearby museums, galleries, studios &amp; markets…</span>
          </div>
        )}

        {error && (
          <p className="mt-3 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-3.5 py-2 text-[12.5px] text-[var(--ink)]">
            {error}
          </p>
        )}
      </div>

      {/* Curated pop-up & weekend event discovery (always ready for your city) */}
      <div>
        <span className="font-mono-meta mb-2 block text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
          Live shows, workshops &amp; market stalls {locationLabel ? `· ${locationLabel}` : ''}
        </span>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {eventShortcuts.map((s) => (
            <a
              key={s.label}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3.5 transition-colors hover:border-[var(--accent)]"
            >
              <div>
                <p className="text-[13px] font-medium text-[var(--ink)] group-hover:text-[var(--accent)]">
                  {s.label}
                </p>
                <p className="mt-1 text-[11.5px] leading-snug text-[var(--ink-muted)]">
                  {s.desc}
                </p>
              </div>
              <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)]">
                Explore <ArrowUpRight className="h-3 w-3" />
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Live OpenStreetMap Results */}
      {places.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--ink-secondary)]">
              <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />
              Found <strong className="text-[var(--ink)]">{places.length}</strong> places within 5 km of{' '}
              <strong className="text-[var(--ink)]">{locationLabel}</strong>
            </span>
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'museum', label: 'Museums' },
                  { id: 'gallery', label: 'Galleries' },
                  { id: 'studio', label: 'Workshops & studios' },
                  { id: 'market', label: 'Markets & local shops' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilter(cat.id)}
                  className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium ${
                    filter === cat.id
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePlaces.map((place) => (
              <article
                key={place.id}
                className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent)]">
                      {place.categoryLabel}
                    </span>
                    <span className="font-mono-meta text-[11px] tabular-nums text-[var(--ink-muted)]">
                      {place.distanceKm < 1
                        ? `${Math.round(place.distanceKm * 1000)}m`
                        : `${place.distanceKm.toFixed(1)} km`}
                    </span>
                  </div>
                  <h4 className="font-serif-display mt-2 text-[17px] leading-snug text-[var(--ink)]">
                    {place.name}
                  </h4>
                  {place.address && (
                    <p className="mt-1 text-[11.5px] text-[var(--ink-muted)]">{place.address}</p>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-2.5 text-[11.5px]">
                  <a
                    href={
                      coords
                        ? `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lon}`
                        : `https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lon}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[var(--ink)] hover:text-[var(--accent)]"
                  >
                    <Compass className="h-3 w-3" />
                    Directions
                  </a>
                  {place.website && (
                    <a
                      href={place.website.startsWith('http') ? place.website : `https://${place.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--ink-secondary)] hover:text-[var(--accent)]"
                    >
                      Website <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      <ToolCredit
        name="OpenStreetMap"
        url="https://www.openstreetmap.org/"
        description="Live venue discovery powered by open-data OpenStreetMap (Nominatim & Overpass API) — zero tracking, zero API keys, and direct links to support real local artists, museums, and markets."
      />
    </div>
  );
}
