import { Lock, RefreshCw, Unlock } from 'lucide-react';
import { useState } from 'react';
import { ToolCredit } from './ToolCredit';

type ShapeLang = 'circle' | 'square' | 'triangle';
type Proportion = 'tall' | 'compact' | 'top-heavy' | 'pear';

interface CharState {
  shape: ShapeLang;
  proportion: Proportion;
  archetype: string;
  expression: string;
  prop: string;
}

const ARCHETYPES = [
  'Sleepy lighthouse keeper',
  'Overcaffeinated bicycle courier',
  'Retired clockwork repairer',
  'Anxious rooftop botanist',
  'Dignified wandering baker',
  'Mischievous library ghost',
  'Quiet deep-sea diver',
  'Fast-talking night-market chef',
];

const EXPRESSIONS = [
  'Raised skeptical eyebrow',
  'Half-asleep gentle smirk',
  'Wide-eyed sudden realization',
  'Calm unbothered poker face',
  'Wry sideways glance',
  'Quiet determined squint',
];

const PROPS = [
  'Oversized brass teapot',
  'Tangled bundle of wildflowers',
  'Battered canvas satchel',
  'Long wooden walking umbrella',
  'Glowing paper lantern',
  'Cracked pocket binoculars',
];

const SHAPE_INFO: Record<ShapeLang, { label: string; feel: string }> = {
  circle: { label: 'Circle', feel: 'Warm, approachable, soft, gentle' },
  square: { label: 'Square', feel: 'Grounded, dependable, steady, stubborn' },
  triangle: { label: 'Triangle', feel: 'Sharp, nimble, unpredictable, dynamic' },
};

function pick<T>(items: T[], current?: T): T {
  const f = current !== undefined ? items.filter((i) => i !== current) : items;
  return f[Math.floor(Math.random() * f.length)] ?? items[0];
}

interface CharacterLabToolProps {
  onSendToCard: (promptText: string, constraint: string) => void;
}

export function CharacterLabTool({ onSendToCard }: CharacterLabToolProps) {
  const [char, setChar] = useState<CharState>({
    shape: 'circle',
    proportion: 'top-heavy',
    archetype: ARCHETYPES[0],
    expression: EXPRESSIONS[1],
    prop: PROPS[4],
  });
  const [locks, setLocks] = useState<Record<keyof CharState, boolean>>({
    shape: false,
    proportion: false,
    archetype: false,
    expression: false,
    prop: false,
  });

  const rerollAll = () => {
    setChar((prev) => ({
      shape: locks.shape ? prev.shape : pick(['circle', 'square', 'triangle'] as ShapeLang[], prev.shape),
      proportion: locks.proportion ? prev.proportion : pick(['tall', 'compact', 'top-heavy', 'pear'] as Proportion[], prev.proportion),
      archetype: locks.archetype ? prev.archetype : pick(ARCHETYPES, prev.archetype),
      expression: locks.expression ? prev.expression : pick(EXPRESSIONS, prev.expression),
      prop: locks.prop ? prev.prop : pick(PROPS, prev.prop),
    }));
  };

  const toggleLock = (k: keyof CharState) =>
    setLocks((prev) => ({ ...prev, [k]: !prev[k] }));

  // Dynamic shape-language silhouette preview
  const headSize = char.proportion === 'compact' ? 24 : char.proportion === 'tall' ? 16 : 20;
  const torsoW = char.proportion === 'top-heavy' ? 68 : char.proportion === 'pear' ? 40 : char.proportion === 'tall' ? 36 : 56;
  const torsoH = char.proportion === 'tall' ? 68 : char.proportion === 'compact' ? 42 : 52;
  const legH = char.proportion === 'tall' ? 60 : char.proportion === 'compact' ? 32 : 46;
  const hipW = char.proportion === 'pear' ? 64 : char.proportion === 'top-heavy' ? 34 : torsoW - 4;

  const headY = 200 - legH - torsoH - headSize * 1.4;
  const torsoY = 200 - legH - torsoH;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[240px_1fr]">
        {/* Live Shape Language Silhouette Preview */}
        <div className="flex flex-col items-center justify-between rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-4">
          <span className="font-mono-meta text-[10px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
            Silhouette preview
          </span>
          <svg viewBox="0 0 180 220" className="h-[220px] w-full">
            <line x1="20" y1="202" x2="160" y2="202" stroke="var(--border-strong)" strokeWidth="1" />
            {/* Legs */}
            <rect x={90 - hipW * 0.34} y={200 - legH} width={11} height={legH} rx="4" fill="var(--ink)" />
            <rect x={90 + hipW * 0.34 - 11} y={200 - legH} width={11} height={legH} rx="4" fill="var(--ink)" />
            {/* Torso built from active shape language */}
            {char.shape === 'circle' && (
              <ellipse cx={90} cy={torsoY + torsoH / 2} rx={Math.max(torsoW, hipW) / 2} ry={torsoH / 2 + 4} fill="var(--ink)" />
            )}
            {char.shape === 'square' && (
              <rect x={90 - Math.max(torsoW, hipW) / 2} y={torsoY} width={Math.max(torsoW, hipW)} height={torsoH} rx="8" fill="var(--ink)" />
            )}
            {char.shape === 'triangle' && (
              <polygon
                points={
                  char.proportion === 'pear'
                    ? `90,${torsoY - 4} ${90 + hipW / 2 + 6},${torsoY + torsoH} ${90 - hipW / 2 - 6},${torsoY + torsoH}`
                    : `${90 - torsoW / 2 - 6},${torsoY} ${90 + torsoW / 2 + 6},${torsoY} 90,${torsoY + torsoH + 8}`
                }
                fill="var(--ink)"
              />
            )}
            {/* Head */}
            {char.shape === 'square' ? (
              <rect x={90 - headSize} y={headY} width={headSize * 2} height={headSize * 1.9} rx="6" fill="var(--accent)" />
            ) : char.shape === 'triangle' ? (
              <polygon points={`90,${headY - 4} ${90 + headSize},${headY + headSize * 1.8} ${90 - headSize},${headY + headSize * 1.8}`} fill="var(--accent)" />
            ) : (
              <circle cx={90} cy={headY + headSize} r={headSize} fill="var(--accent)" />
            )}
          </svg>
          <p className="text-center text-[11.5px] text-[var(--ink-secondary)]">
            <strong className="text-[var(--ink)]">{SHAPE_INFO[char.shape].label}:</strong>{' '}
            {SHAPE_INFO[char.shape].feel}
          </p>
        </div>

        {/* Modular Trait Lock & Reroll Deck */}
        <div className="space-y-2.5">
          {(
            [
              { key: 'shape', label: 'Shape language', value: `${SHAPE_INFO[char.shape].label} (${SHAPE_INFO[char.shape].feel})` },
              { key: 'proportion', label: 'Silhouette proportion', value: char.proportion },
              { key: 'archetype', label: 'Character archetype', value: char.archetype },
              { key: 'expression', label: 'Expression / mood', value: char.expression },
              { key: 'prop', label: 'Signature prop', value: char.prop },
            ] as Array<{ key: keyof CharState; label: string; value: string }>
          ).map(({ key, label, value }) => (
            <div
              key={key}
              className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                locks[key]
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border)] bg-[var(--surface-elevated)]'
              }`}
            >
              <div>
                <span className="font-mono-meta block text-[9.5px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
                  {label}
                </span>
                <span className="text-[13px] capitalize text-[var(--ink)]">{value}</span>
              </div>
              <button
                type="button"
                onClick={() => toggleLock(key)}
                aria-label={locks[key] ? `Unlock ${label}` : `Lock ${label}`}
                className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md ${
                  locks[key] ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {locks[key] ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              </button>
            </div>
          ))}

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={rerollAll}
              className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-2 text-[12.5px] font-medium text-[var(--ink)] hover:border-[var(--ink)]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reroll unlocked
            </button>
            <button
              type="button"
              onClick={() =>
                onSendToCard(
                  `${char.archetype} holding ${char.prop.toLowerCase()} — ${char.expression.toLowerCase()}`,
                  `Build the entire silhouette from dominant ${char.shape}s (${char.proportion} proportions)`
                )
              }
              className="cursor-pointer rounded-full bg-[var(--ink)] px-4 py-2 text-[12.5px] font-medium text-[var(--bg)] hover:opacity-90"
            >
              Send to my prompt card
            </button>
          </div>
        </div>
      </div>

      <ToolCredit
        name="Character Design References"
        url="https://characterdesignreferences.com/"
        description="Inspired by CDR’s shape-language studies, proportion silhouettes, archetypes, and expression sheets. Visit CDR for curated animation art libraries, tutorials, and artist interviews."
      />
    </div>
  );
}
