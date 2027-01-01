import { useState } from 'react';
import type { FundamentalId } from '../data/fundamentals';

interface FundamentalVisualProps {
  id: FundamentalId;
}

const VALUE_STEPS = [
  { step: 1, hex: '#F9F8F6', label: 'White' },
  { step: 2, hex: '#E1DDD6', label: 'High light' },
  { step: 3, hex: '#C6C0B7', label: 'Light' },
  { step: 4, hex: '#A7A097', label: 'Mid-light' },
  { step: 5, hex: '#867F76', label: 'Midtone' },
  { step: 6, hex: '#69625A', label: 'Mid-dark' },
  { step: 7, hex: '#4C4741', label: 'Shadow' },
  { step: 8, hex: '#332F2B', label: 'Deep' },
  { step: 9, hex: '#1C1A18', label: 'Black' },
];

const HARMONIES: Array<{
  id: string;
  label: string;
  colors: string[];
  note: string;
}> = [
  {
    id: 'comp',
    label: 'Complementary',
    colors: ['#C86D51', '#DF9C82', '#3D5D73', '#7A9CB0'],
    note: 'Opposites create bold focal contrast — keep one muted and dominant.',
  },
  {
    id: 'analog',
    label: 'Analogous',
    colors: ['#4D634C', '#7D9162', '#B5A960', '#C98F4B'],
    note: 'Neighbors share a calm mood and blend effortlessly across a scene.',
  },
  {
    id: 'split',
    label: 'Split-comp',
    colors: ['#2E4A6B', '#6D8AA8', '#D18745', '#C25F52'],
    note: 'Nearly as punchy as opposites, but softer and easier to balance.',
  },
  {
    id: 'triadic',
    label: 'Triadic',
    colors: ['#3C5B85', '#B9584A', '#C9A24B', '#E8E3D9'],
    note: 'Three balanced points around the wheel — let neutrals give breathing room.',
  },
  {
    id: 'mono',
    label: 'Monochrome',
    colors: ['#263038', '#4A5D6A', '#8DA0AB', '#E2E6E8'],
    note: 'One hue across light and dark — pure atmosphere with zero clash.',
  },
];

export function FundamentalVisual({ id }: FundamentalVisualProps) {
  const [selectedValue, setSelectedValue] = useState(4);
  const [harmonyId, setHarmonyId] = useState('comp');
  const [perspMode, setPerspMode] = useState<'1pt' | '2pt'>('1pt');

  if (id === 'line') {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
          <span className="font-mono-meta text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
            Visual guide · line weight &amp; confidence
          </span>
        </div>
        <svg viewBox="0 0 420 110" className="w-full max-w-md" role="img" aria-label="Line weight comparison">
          {/* Thin / Medium / Bold */}
          <path d="M 16 26 Q 90 10, 180 26" stroke="currentColor" strokeWidth="1" fill="none" strokeLinecap="round" className="text-[var(--ink-muted)]" />
          <text x="195" y="30" className="fill-[var(--ink-muted)] text-[10px]">Thin · lit edge</text>

          <path d="M 16 54 Q 90 38, 180 54" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" className="text-[var(--ink)]" />
          <text x="195" y="58" className="fill-[var(--ink-secondary)] text-[10px]">Medium · body form</text>

          <path d="M 16 84 Q 90 68, 180 84" stroke="currentColor" strokeWidth="4.6" fill="none" strokeLinecap="round" className="text-[var(--ink)]" />
          <text x="195" y="88" className="fill-[var(--ink)] text-[10px]">Bold · shadow &amp; overlap</text>

          {/* Curved hatching sample */}
          <circle cx="356" cy="56" r="34" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--ink)]" />
          <path d="M 332 36 Q 356 26, 380 38" fill="none" stroke="currentColor" strokeWidth="1" className="text-[var(--accent)]" />
          <path d="M 326 48 Q 356 38, 386 50" fill="none" stroke="currentColor" strokeWidth="1.2" className="text-[var(--accent)]" />
          <path d="M 324 62 Q 356 52, 388 64" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--accent)]" />
          <path d="M 328 74 Q 356 66, 384 76" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-[var(--accent)]" />
          <text x="356" y="104" textAnchor="middle" className="fill-[var(--ink-muted)] text-[9.5px]">Cross-contour</text>
        </svg>
      </div>
    );
  }

  if (id === 'shape') {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4">
        <span className="font-mono-meta block pb-2 text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
          Visual guide · big, medium, small &amp; silhouette
        </span>
        <svg viewBox="0 0 420 110" className="w-full max-w-md" role="img" aria-label="Shape hierarchy diagram">
          <rect x="24" y="20" width="90" height="72" rx="14" className="fill-[var(--ink)] opacity-85" />
          <circle cx="132" cy="40" r="18" className="fill-[var(--accent)] opacity-90" />
          <rect x="130" y="68" width="22" height="22" rx="4" className="fill-[var(--ink-muted)]" />
          <text x="90" y="105" textAnchor="middle" className="fill-[var(--ink-muted)] text-[9.5px]">Big (60%) · Medium · Small</text>

          {/* Straight vs Curve */}
          <path d="M 240 88 L 240 24 Q 305 24, 305 64 Q 305 88, 240 88 Z" className="fill-[var(--ink)] opacity-85" />
          <line x1="234" y1="22" x2="234" y2="90" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" className="text-[var(--accent)]" />
          <text x="276" y="105" textAnchor="middle" className="fill-[var(--ink-muted)] text-[9.5px]">Straight vs. curve</text>

          {/* Silhouette clarity */}
          <path d="M 358 84 L 358 58 Q 340 52, 344 36 Q 350 22, 366 26 Q 378 18, 386 30 Q 396 36, 388 52 Q 382 60, 376 62 L 376 84 Z" className="fill-[var(--ink)]" />
          <text x="368" y="105" textAnchor="middle" className="fill-[var(--ink-muted)] text-[9.5px]">Clear silhouette</text>
        </svg>
      </div>
    );
  }

  if (id === 'form') {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4">
        <span className="font-mono-meta block pb-2 text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
          Visual guide · 3D primitives &amp; cross-contours
        </span>
        <svg viewBox="0 0 420 112" className="w-full max-w-md" role="img" aria-label="Sphere cube and cylinder construction">
          {/* Sphere */}
          <circle cx="72" cy="54" r="32" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-[var(--ink)]" />
          <ellipse cx="72" cy="54" rx="32" ry="11" fill="none" stroke="currentColor" strokeWidth="1.1" className="text-[var(--accent)]" />
          <ellipse cx="72" cy="54" rx="12" ry="32" fill="none" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 2" className="text-[var(--ink-muted)]" />
          <text x="72" y="103" textAnchor="middle" className="fill-[var(--ink-muted)] text-[10px]">Sphere</text>

          {/* Box */}
          <polygon points="184,26 226,40 226,80 184,66" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-[var(--ink)]" />
          <polygon points="184,26 218,16 258,30 226,40" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-[var(--ink)]" />
          <polygon points="226,40 258,30 258,70 226,80" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-[var(--ink)]" />
          <line x1="184" y1="66" x2="218" y2="56" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" className="text-[var(--accent)]" />
          <line x1="218" y1="16" x2="218" y2="56" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" className="text-[var(--accent)]" />
          <line x1="218" y1="56" x2="258" y2="70" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" className="text-[var(--accent)]" />
          <text x="220" y="103" textAnchor="middle" className="fill-[var(--ink-muted)] text-[10px]">Box</text>

          {/* Cylinder */}
          <ellipse cx="348" cy="28" rx="26" ry="9" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-[var(--ink)]" />
          <line x1="322" y1="28" x2="322" y2="78" stroke="currentColor" strokeWidth="1.6" className="text-[var(--ink)]" />
          <line x1="374" y1="28" x2="374" y2="78" stroke="currentColor" strokeWidth="1.6" className="text-[var(--ink)]" />
          <path d="M 322 78 A 26 9 0 0 0 374 78" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-[var(--ink)]" />
          <path d="M 322 53 A 26 9 0 0 0 374 53" fill="none" stroke="currentColor" strokeWidth="1.1" className="text-[var(--accent)]" />
          <text x="348" y="103" textAnchor="middle" className="fill-[var(--ink-muted)] text-[10px]">Cylinder</text>
        </svg>
      </div>
    );
  }

  if (id === 'value') {
    const active = VALUE_STEPS[selectedValue];
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-meta text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
            Interactive 9-step value scale · tap any tone
          </span>
          <span className="font-mono-meta text-[11px] tabular-nums text-[var(--ink)]">
            Step {active.step} · {active.label}
          </span>
        </div>
        <div className="flex overflow-hidden rounded-lg border border-[var(--border-strong)]">
          {VALUE_STEPS.map((v, idx) => (
            <button
              key={v.step}
              type="button"
              onClick={() => setSelectedValue(idx)}
              aria-label={`Value step ${v.step}: ${v.label}`}
              className={`h-11 flex-1 cursor-pointer transition-transform ${
                selectedValue === idx ? 'ring-2 ring-inset ring-[var(--accent)]' : ''
              }`}
              style={{ backgroundColor: v.hex }}
            />
          ))}
        </div>
        <div className="flex justify-between text-[11px] text-[var(--ink-muted)]">
          <span>Light family (1–4)</span>
          <span>Mid (5)</span>
          <span>Shadow family (6–9)</span>
        </div>
      </div>
    );
  }

  if (id === 'color') {
    const current = HARMONIES.find((h) => h.id === harmonyId) ?? HARMONIES[0];
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-meta text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
            Interactive color harmonies
          </span>
          <div className="flex flex-wrap gap-1">
            {HARMONIES.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => setHarmonyId(h.id)}
                className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] transition-colors ${
                  harmonyId === h.id
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                {h.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {current.colors.map((hex) => (
            <div key={hex} className="space-y-1 text-center">
              <div
                className="h-10 rounded-lg border border-[var(--border-strong)]/40"
                style={{ backgroundColor: hex }}
              />
              <span className="font-mono-meta block text-[11px] tabular-nums text-[var(--ink-muted)]">
                {hex}
              </span>
            </div>
          ))}
        </div>
        <p className="text-[12px] text-[var(--ink-secondary)]">{current.note}</p>
      </div>
    );
  }

  if (id === 'perspective') {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-meta text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
            Interactive horizon diagram
          </span>
          <div className="flex gap-1">
            {(['1pt', '2pt'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setPerspMode(mode)}
                className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] ${
                  perspMode === mode
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                }`}
              >
                {mode === '1pt' ? '1-point' : '2-point'}
              </button>
            ))}
          </div>
        </div>
        <svg viewBox="0 0 420 118" className="w-full max-w-md" role="img" aria-label="Perspective diagram">
          <line x1="8" y1="54" x2="412" y2="54" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 3" className="text-[var(--accent)]" />
          <text x="14" y="48" className="fill-[var(--accent)] text-[9.5px]">Eye level / horizon</text>
          {perspMode === '1pt' ? (
            <>
              <circle cx="210" cy="54" r="3.5" className="fill-[var(--accent)]" />
              <line x1="210" y1="54" x2="60" y2="108" stroke="currentColor" strokeWidth="1" className="text-[var(--ink-muted)]" />
              <line x1="210" y1="54" x2="360" y2="108" stroke="currentColor" strokeWidth="1" className="text-[var(--ink-muted)]" />
              <line x1="210" y1="54" x2="60" y2="8" stroke="currentColor" strokeWidth="1" className="text-[var(--ink-muted)]" />
              <line x1="210" y1="54" x2="360" y2="8" stroke="currentColor" strokeWidth="1" className="text-[var(--ink-muted)]" />
              <rect x="172" y="39" width="76" height="32" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-[var(--ink)]" />
            </>
          ) : (
            <>
              <circle cx="38" cy="54" r="3.5" className="fill-[var(--accent)]" />
              <circle cx="382" cy="54" r="3.5" className="fill-[var(--accent)]" />
              <line x1="38" y1="54" x2="210" y2="26" stroke="currentColor" strokeWidth="1" className="text-[var(--ink-muted)]" />
              <line x1="38" y1="54" x2="210" y2="96" stroke="currentColor" strokeWidth="1" className="text-[var(--ink-muted)]" />
              <line x1="382" y1="54" x2="210" y2="26" stroke="currentColor" strokeWidth="1" className="text-[var(--ink-muted)]" />
              <line x1="382" y1="54" x2="210" y2="96" stroke="currentColor" strokeWidth="1" className="text-[var(--ink-muted)]" />
              <polygon points="210,26 210,96 154,79 154,35" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-[var(--ink)]" />
              <polygon points="210,26 266,35 266,79 210,96" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-[var(--ink)]" />
            </>
          )}
        </svg>
      </div>
    );
  }

  if (id === 'composition') {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4">
        <span className="font-mono-meta block pb-2 text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
          Visual guide · rule of thirds &amp; clean overlap
        </span>
        <svg viewBox="0 0 420 112" className="w-full max-w-md" role="img" aria-label="Rule of thirds and tangent comparison">
          {/* Rule of thirds */}
          <rect x="18" y="12" width="150" height="84" rx="4" fill="none" stroke="currentColor" strokeWidth="1.4" className="text-[var(--ink)]" />
          <line x1="68" y1="12" x2="68" y2="96" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 2" className="text-[var(--ink-muted)]" />
          <line x1="118" y1="12" x2="118" y2="96" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 2" className="text-[var(--ink-muted)]" />
          <line x1="18" y1="40" x2="168" y2="40" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 2" className="text-[var(--ink-muted)]" />
          <line x1="18" y1="68" x2="168" y2="68" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 2" className="text-[var(--ink-muted)]" />
          <circle cx="118" cy="40" r="8" className="fill-[var(--accent)]" />
          <text x="93" y="109" textAnchor="middle" className="fill-[var(--ink-muted)] text-[9.5px]">Off-center focal point</text>

          {/* Tangent vs overlap */}
          <circle cx="242" cy="54" r="24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--ink)]" />
          <circle cx="290" cy="54" r="24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--ink)]" />
          <text x="266" y="109" textAnchor="middle" className="fill-[var(--ink-muted)] text-[9.5px]">Tangent (flat)</text>

          <circle cx="348" cy="54" r="24" className="fill-[var(--bg)] stroke-[var(--ink)]" strokeWidth="1.5" />
          <circle cx="378" cy="54" r="24" className="fill-[var(--surface-elevated)] stroke-[var(--accent)]" strokeWidth="1.8" />
          <text x="364" y="109" textAnchor="middle" className="fill-[var(--ink-muted)] text-[9.5px]">Clear overlap</text>
        </svg>
      </div>
    );
  }

  if (id === 'figure') {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4">
        <span className="font-mono-meta block pb-2 text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
          Visual guide · line of action &amp; opposing tilts
        </span>
        <svg viewBox="0 0 420 112" className="w-full max-w-md" role="img" aria-label="Gesture line of action diagram">
          <path d="M 92 14 C 122 36, 62 66, 98 98" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="text-[var(--accent)]" />
          <circle cx="92" cy="18" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--ink)]" />
          <text x="95" y="110" textAnchor="middle" className="fill-[var(--ink-muted)] text-[9.5px]">Sweeping gesture</text>

          {/* Ribcage & Pelvis opposing tilt */}
          <circle cx="242" cy="18" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--ink)]" />
          <line x1="216" y1="34" x2="268" y2="42" stroke="currentColor" strokeWidth="2" className="text-[var(--accent)]" />
          <rect x="224" y="34" width="36" height="26" rx="10" transform="rotate(8 242 47)" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--ink)]" />
          <line x1="218" y1="78" x2="268" y2="68" stroke="currentColor" strokeWidth="2" className="text-[var(--accent)]" />
          <rect x="225" y="64" width="36" height="20" rx="8" transform="rotate(-10 243 74)" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[var(--ink)]" />
          <text x="242" y="110" textAnchor="middle" className="fill-[var(--ink-muted)] text-[9.5px]">Opposing tilts</text>

          {/* Weight balance */}
          <line x1="354" y1="16" x2="354" y2="96" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" className="text-[var(--ink-muted)]" />
          <circle cx="354" cy="20" r="6" className="fill-[var(--ink)]" />
          <ellipse cx="354" cy="94" rx="12" ry="4" className="fill-[var(--accent)] opacity-75" />
          <text x="354" y="110" textAnchor="middle" className="fill-[var(--ink-muted)] text-[9.5px]">Center of gravity</text>
        </svg>
      </div>
    );
  }

  // edges
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 p-4 space-y-2.5">
      <span className="font-mono-meta block text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
        Visual guide · the 4 edge types
      </span>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { label: 'Hard', bg: 'linear-gradient(90deg, #1f1d1a 50%, #f7f4ee 50%)', note: 'Focal & contact' },
          { label: 'Firm', bg: 'linear-gradient(90deg, #1f1d1a 46%, #f7f4ee 54%)', note: 'Tight turn' },
          { label: 'Soft', bg: 'linear-gradient(90deg, #1f1d1a 25%, #f7f4ee 75%)', note: 'Round form' },
          { label: 'Lost', bg: 'linear-gradient(90deg, #6b655d 0%, #726c64 100%)', note: 'Calm melt' },
        ].map((e) => (
          <div key={e.label} className="space-y-1">
            <div
              className="h-10 rounded-lg border border-[var(--border-strong)]/40"
              style={{ background: e.bg }}
            />
            <span className="block text-[12px] font-medium text-[var(--ink)]">{e.label}</span>
            <span className="block text-[11px] text-[var(--ink-muted)]">{e.note}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
