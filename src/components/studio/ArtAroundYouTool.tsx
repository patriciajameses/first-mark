import { ArrowUpRight, Bookmark, Check, Compass, Loader2, MapPin, Navigation, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ToolCredit } from './ToolCredit';

const STORAGE_LOCAL_STATUS = 'diy-art-school:local-venues:v1';
type VenueStatus = 'want' | 'visited';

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
  const [venueStatus, setVenueStatus] = useState<Record<string, VenueStatus>>(() => {
    try {
      const r = localStorage.getItem(STORAGE_LOCAL_STATUS);
      return r ? (JSON.parse(r) as Record<string, VenueStatus>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LOCAL_STATUS, JSON.stringify(venueStatus));
    } catch {
      // ignore
    }
  }, [venueStatus]);

  const toggleVenueStatus = (id: string, next: VenueStatus) => {
    setVenueStatus((prev) => {
      if (prev[id] === next) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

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
    <div className="space-y-7">
      {/* Location input + GPS button */}
      <div className="folio-sheet p-5 sm:p-6">
        <h3 className="font-serif-display text-balance text-[22px] text-[var(--ink)]">
          Art around you
        </h3>
        <p className="mt-1 max-w-[65ch] text-pretty text-[13px] leading-[1.55] text-[var(--ink-secondary)]">
          Find nearby museums, galleries, workshops, studios, and local markets. Your location stays in this browser.
        </p>

        <form onSubmit={handleCitySearch} className="mt-4 flex flex-wrap items-end gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-1 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="City or neighborhood (e.g. Amsterdam, Austin)…"
              className="w-full border-b border-[var(--border-strong)] bg-transparent py-2 pr-2 pl-7 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13px]"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="cursor-pointer rounded-[3px] bg-[var(--ink)] px-4 py-2 text-[12px] font-medium text-[var(--bg)] hover:opacity-90 disabled:opacity-45"
          >
            Search area
          </button>
          <button
            type="button"
            onClick={handleUseLocation}
            disabled={loading}
            className="flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] px-3.5 py-2 text-[12px] font-medium text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-45"
          >
            <Navigation className="h-3.5 w-3.5" />
            Use my location
          </button>
        </form>

        {loading && (
          <div className="mt-4 flex items-center gap-2 text-[13px] text-[var(--ink-secondary)]">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
            <span>Looking up nearby museums, galleries, studios, and markets…</span>
          </div>
        )}

        {error && (
          <p className="mt-3 border-l-2 border-[var(--accent)] bg-[var(--accent-soft)] px-3.5 py-2 text-[13px] text-[var(--ink)]">
            {error}
          </p>
        )}
      </div>

      {/* Curated pop-up & weekend event discovery */}
      <div>
        <span className="mb-2 block text-[12px] font-medium text-[var(--ink-muted)]">
          Exhibitions, workshops, and market stalls{locationLabel ? ` near ${locationLabel}` : ''}
        </span>
        <div className="grid grid-cols-1 gap-x-6 divide-y divide-[var(--border)] border-t border-b border-[var(--border)] sm:grid-cols-2 lg:grid-cols-4">
          {eventShortcuts.map((s) => (
            <a
              key={s.label}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between py-4 transition-colors"
            >
              <div>
                <p className="text-[14px] font-medium text-[var(--ink)] group-hover:text-[var(--accent)]">
                  {s.label}
                </p>
                <p className="mt-1 text-[12px] leading-[1.45] text-[var(--ink-muted)]">
                  {s.desc}
                </p>
              </div>
              <span className="mt-2.5 inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent)]">
                Explore <ArrowUpRight className="h-3 w-3" />
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Live OpenStreetMap Results */}
      {places.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
            <span className="inline-flex items-center gap-1.5 text-[13px] text-[var(--ink-secondary)] tabular-nums">
              <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />
              <strong className="font-medium text-[var(--ink)]">{places.length}</strong> places within 5 km of{' '}
              <strong className="font-medium text-[var(--ink)]">{locationLabel}</strong>
            </span>
            <div className="flex flex-wrap gap-3">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'museum', label: 'Museums' },
                  { id: 'gallery', label: 'Galleries' },
                  { id: 'studio', label: 'Studios' },
                  { id: 'market', label: 'Markets' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilter(cat.id)}
                  className={`cursor-pointer border-b pb-0.5 text-[12px] transition-colors ${
                    filter === cat.id
                      ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                      : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-x-6 divide-y divide-[var(--border)] sm:grid-cols-2 lg:grid-cols-3">
            {visiblePlaces.map((place) => {
              const status = venueStatus[place.id];
              return (
                <article
                  key={place.id}
                  className="flex flex-col justify-between py-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="font-medium text-[var(--accent)]">
                        {place.categoryLabel}
                      </span>
                      <span className="font-mono-meta text-[11px] tabular-nums text-[var(--ink-muted)]">
                        {place.distanceKm < 1
                          ? `${Math.round(place.distanceKm * 1000)}m`
                          : `${place.distanceKm.toFixed(1)} km`}
                      </span>
                    </div>
                    <h4 className="font-serif-display mt-1.5 text-[18px] leading-[1.3] text-[var(--ink)]">
                      {place.name}
                    </h4>
                    {place.address && (
                      <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">{place.address}</p>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <div className="flex items-center gap-3">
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
                          Site <ArrowUpRight className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleVenueStatus(place.id, 'want')}
                        className={`inline-flex cursor-pointer items-center gap-1 border-b pb-0.5 text-[11px] transition-colors ${
                          status === 'want'
                            ? 'border-[var(--accent)] font-medium text-[var(--accent)]'
                            : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        <Bookmark className="h-3 w-3" fill={status === 'want' ? 'currentColor' : 'none'} />
                        Want
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleVenueStatus(place.id, 'visited')}
                        className={`inline-flex cursor-pointer items-center gap-1 border-b pb-0.5 text-[11px] transition-colors ${
                          status === 'visited'
                            ? 'border-sage font-medium text-sage-ink'
                            : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                        Visited
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      <ToolCredit
        name="OpenStreetMap"
        url="https://www.openstreetmap.org/"
        description="Open data from OpenStreetMap (Nominatim and Overpass API). No tracking or API keys."
      />
    </div>
  );
}
