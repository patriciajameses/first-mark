import { FlipHorizontal2 } from 'lucide-react';
import { useState } from 'react';
import { ToolCredit } from './ToolCredit';

type PoseType = 'standing' | 'walking' | 'sitting' | 'leaning' | 'running';
type ViewAngle = 'eye-level' | 'above' | 'below';
type LightingType = 'frontlit' | 'sidelit' | 'backlit' | 'ambient';
type AnchorType = 'doorway' | 'bench' | 'lamp';

const SILHOUETTE_PATHS: Record<PoseType, string> = {
  standing: 'M26 10 a6 6 0 1 1 0 12 a6 6 0 1 1 0 -12 M20 24 L32 24 L35 56 L30 56 L29 88 L23 88 L22 56 L17 56 Z',
  walking: 'M26 10 a6 6 0 1 1 0 12 a6 6 0 1 1 0 -12 M20 24 L33 25 L36 52 L31 54 L40 88 L33 88 L26 60 L15 88 L8 86 L20 52 Z',
  sitting: 'M20 20 a6 6 0 1 1 0 12 a6 6 0 1 1 0 -12 M15 34 L27 34 L30 54 L44 58 L46 88 L39 88 L37 64 L16 62 Z',
  leaning: 'M32 12 a6 6 0 1 1 0 12 a6 6 0 1 1 0 -12 M26 26 L36 28 L30 56 L33 88 L26 88 L23 60 L14 88 L8 85 L19 52 Z',
  running: 'M32 12 a6 6 0 1 1 0 12 a6 6 0 1 1 0 -12 M25 25 L37 29 L31 50 L47 70 L42 75 L26 57 L12 82 L6 78 L19 49 Z',
};

export function ScaleComposerTool() {
  const [pose, setPose] = useState<PoseType>('walking');
  const [angle, setAngle] = useState<ViewAngle>('eye-level');
  const [lighting, setLighting] = useState<LightingType>('sidelit');
  const [anchor, setAnchor] = useState<AnchorType>('doorway');
  const [scale, setScale] = useState(1.0);
  const [flipped, setFlipped] = useState(false);
  const [posX, setPosX] = useState(62);
  const [showHorizon, setShowHorizon] = useState(true);

  const horizonY = angle === 'above' ? 38 : angle === 'below' ? 148 : 112;
  const shadowSkew =
    lighting === 'sidelit' ? 38 : lighting === 'backlit' ? 0 : lighting === 'frontlit' ? -8 : 0;
  const shadowScaleY = lighting === 'backlit' ? 0.55 : lighting === 'ambient' ? 0.14 : 0.28;
  const figFill =
    lighting === 'backlit' ? '#1c1a18' : lighting === 'ambient' ? '#4f555c' : '#2f2d2a';

  return (
    <div className="space-y-4">
      {/* Granular Vishopper-style filter strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3">
          <span className="font-mono-meta mb-1.5 block text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
            Pose &amp; activity
          </span>
          <div className="flex flex-wrap gap-1">
            {(['standing', 'walking', 'sitting', 'leaning', 'running'] as PoseType[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPose(p)}
                className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] capitalize ${
                  pose === p
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3">
          <span className="font-mono-meta mb-1.5 block text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
            View angle
          </span>
          <div className="flex flex-wrap gap-1">
            {(['eye-level', 'above', 'below'] as ViewAngle[]).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAngle(a)}
                className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] capitalize ${
                  angle === a
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3">
          <span className="font-mono-meta mb-1.5 block text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
            Lighting direction
          </span>
          <div className="flex flex-wrap gap-1">
            {(['frontlit', 'sidelit', 'backlit', 'ambient'] as LightingType[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLighting(l)}
                className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] capitalize ${
                  lighting === l
                    ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Architectural Scale Stage */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-elevated)]">
        <svg viewBox="0 0 420 200" className="h-[240px] w-full">
          {/* Sky/ground split */}
          <rect x="0" y="0" width="420" height={horizonY} fill="var(--bg)" />
          <rect x="0" y={horizonY} width="420" height={200 - horizonY} fill="var(--bg-subtle)" />
          {showHorizon && (
            <>
              <line x1="0" y1={horizonY} x2="420" y2={horizonY} stroke="var(--accent)" strokeWidth="1" strokeDasharray="5 4" />
              <text x="10" y={horizonY - 5} className="fill-[var(--accent)] text-[9.5px]">
                Eye level ({angle})
              </text>
            </>
          )}

          {/* Architectural Scale Anchor (real-world proportions) */}
          {anchor === 'doorway' && (
            <g transform="translate(116, 60)">
              <rect x="0" y="0" width="58" height="110" fill="none" stroke="var(--ink-muted)" strokeWidth="2" />
              <rect x="8" y="8" width="42" height="102" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="1" />
              <circle cx="44" cy="60" r="2.2" fill="var(--ink-muted)" />
              <text x="29" y="-6" textAnchor="middle" className="fill-[var(--ink-muted)] text-[9px]">Doorway · 2.1m</text>
            </g>
          )}
          {anchor === 'bench' && (
            <g transform="translate(104, 134)">
              <rect x="0" y="0" width="90" height="10" rx="2" fill="var(--ink-muted)" opacity="0.55" />
              <rect x="8" y="10" width="6" height="26" fill="var(--ink-muted)" />
              <rect x="76" y="10" width="6" height="26" fill="var(--ink-muted)" />
              <text x="45" y="-6" textAnchor="middle" className="fill-[var(--ink-muted)] text-[9px]">Bench · 0.45m high</text>
            </g>
          )}
          {anchor === 'lamp' && (
            <g transform="translate(132, 26)">
              <line x1="0" y1="0" x2="0" y2="144" stroke="var(--ink-muted)" strokeWidth="3.5" />
              <circle cx="0" cy="0" r="8" fill="var(--accent)" opacity="0.8" />
              <text x="16" y="12" className="fill-[var(--ink-muted)] text-[9px]">Streetlamp · 3.2m</text>
            </g>
          )}

          {/* Grounded figure + cast shadow matching lighting filter */}
          <g transform={`translate(${(posX / 100) * 340 + 40}, ${170 - 88 * scale})`}>
            {/* Shadow */}
            <g
              transform={`translate(26, ${88 * scale}) skewX(${shadowSkew}) scale(${flipped ? -scale : scale}, ${-shadowScaleY * scale}) translate(-26, -88)`}
              opacity={lighting === 'ambient' ? 0.14 : 0.22}
            >
              <path d={SILHOUETTE_PATHS[pose]} fill="#000" />
            </g>
            {/* Figure */}
            <g transform={`translate(26, 0) scale(${flipped ? -scale : scale}, ${scale}) translate(-26, 0)`}>
              <path d={SILHOUETTE_PATHS[pose]} fill={figFill} />
              {lighting === 'sidelit' && (
                <line x1="34" y1="24" x2="36" y2="56" stroke="#f7e5c6" strokeWidth="1.5" opacity="0.85" />
              )}
              {lighting === 'backlit' && (
                <path d={SILHOUETTE_PATHS[pose]} fill="none" stroke="#f7e5c6" strokeWidth="1.3" opacity="0.7" />
              )}
            </g>
          </g>
        </svg>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] px-4 py-3 text-[11.5px]">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5 text-[var(--ink-secondary)]">
              Anchor
              <select
                value={anchor}
                onChange={(e) => setAnchor(e.target.value as AnchorType)}
                className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[var(--ink)]"
              >
                <option value="doorway">Doorway (2.1m)</option>
                <option value="bench">Bench (0.45m)</option>
                <option value="lamp">Streetlamp (3.2m)</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-[var(--ink-secondary)]">
              Depth
              <input
                type="range"
                min={0.55}
                max={1.2}
                step={0.05}
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="w-20 cursor-pointer accent-[var(--accent)]"
              />
            </label>
            <label className="flex items-center gap-2 text-[var(--ink-secondary)]">
              Position
              <input
                type="range"
                min={10}
                max={90}
                value={posX}
                onChange={(e) => setPosX(Number(e.target.value))}
                className="w-20 cursor-pointer accent-[var(--accent)]"
              />
            </label>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border)] px-2.5 py-1 text-[var(--ink-secondary)] hover:text-[var(--ink)]"
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
              Flip
            </button>
            <button
              type="button"
              onClick={() => setShowHorizon((h) => !h)}
              className={`cursor-pointer rounded-full border px-2.5 py-1 ${
                showHorizon
                  ? 'border-[var(--accent)] text-[var(--accent)]'
                  : 'border-[var(--border)] text-[var(--ink-secondary)]'
              }`}
            >
              Horizon
            </button>
          </div>
        </div>
      </div>

      <ToolCredit
        name="Vishopper"
        url="https://www.vishopper.com/"
        description="Inspired by Vishopper’s granular pose, view-angle, and lighting filters paired with realistic architectural scale anchors. Visit Vishopper for full photographic cut-out people, trees, and textures."
      />
    </div>
  );
}
