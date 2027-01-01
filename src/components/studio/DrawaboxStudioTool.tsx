import { Check, Minus, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ToolCredit } from './ToolCredit';

const STORAGE_BOXES = 'diy-art-school:boxes:v1';
const STORAGE_LESSONS = 'diy-art-school:drawabox-lessons:v1';
const STORAGE_FIFTY = 'diy-art-school:fifty-rule:v1';

const DRAWABOX_LESSONS = [
  { id: 'l0', title: 'Lesson 0: Getting Started', focus: 'Tools, shoulder drawing & the 50% rule' },
  { id: 'l1', title: 'Lesson 1: Lines, Ellipses & Boxes', focus: 'Ghosted lines, planes & rough perspective' },
  { id: '250', title: '250 Box Challenge', focus: 'Freehand rotated boxes + line extensions' },
  { id: 'l2', title: 'Lesson 2: Organic Forms & Contours', focus: 'Wrapping contour curves & textures' },
  { id: 'l3', title: 'Lesson 3: Drawing Plants', focus: 'First organic construction in 3D space' },
  { id: 'l4', title: 'Lesson 4: Insects & Arachnids', focus: 'Sausage primitives & solid assembly' },
  { id: 'l5', title: 'Lesson 5: Animals', focus: 'Weight balance & quadruped anatomy' },
  { id: 'l6', title: 'Lesson 6: Everyday Objects', focus: 'Hard-surface perspective & ellipses' },
  { id: 'l7', title: 'Lesson 7: Vehicles', focus: 'Complex mechanical spatial construction' },
];

export function DrawaboxStudioTool() {
  const [boxCount, setBoxCount] = useState<number>(() => {
    try {
      return Math.min(250, Math.max(0, Number(localStorage.getItem(STORAGE_BOXES) ?? 0) || 0));
    } catch {
      return 0;
    }
  });
  const [doneLessons, setDoneLessons] = useState<string[]>(() => {
    try {
      const r = localStorage.getItem(STORAGE_LESSONS);
      return r ? (JSON.parse(r) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [fifty, setFifty] = useState<{ study: number; fun: number }>(() => {
    try {
      const r = localStorage.getItem(STORAGE_FIFTY);
      return r ? (JSON.parse(r) as { study: number; fun: number }) : { study: 0, fun: 0 };
    } catch {
      return { study: 0, fun: 0 };
    }
  });
  const [foreshortening, setForeshortening] = useState(0.55);
  const [showExtensions, setShowExtensions] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOXES, String(boxCount));
    } catch {
      // ignore
    }
  }, [boxCount]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LESSONS, JSON.stringify(doneLessons));
    } catch {
      // ignore
    }
  }, [doneLessons]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FIFTY, JSON.stringify(fifty));
    } catch {
      // ignore
    }
  }, [fifty]);

  const phase =
    boxCount < 50
      ? 'Phase 1 of 3 · First 50 (Dramatic foreshortening + marked VPs)'
      : boxCount < 100
        ? 'Phase 2 of 3 · Next 50 (Shallow convergence, no VPs)'
        : 'Phase 3 of 3 · Final 150 (Mixed angles & internalized convergence)';

  const totalFifty = fifty.study + fifty.fun;
  const funPct = totalFifty > 0 ? Math.round((fifty.fun / totalFifty) * 100) : 50;

  // Simple box convergence SVG coordinates
  const spread = 120 - foreshortening * 68;
  const leftVP = 210 - spread * 2.1;
  const rightVP = 210 + spread * 2.1;
  const cx = 210, topY = 48, botY = 128;

  return (
    <div className="space-y-5">
      {/* Top Grid: 250 Box Challenge + 50% Rule Tracker */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-mono-meta text-[11px] tracking-[0.12em] text-[var(--accent)] uppercase">
                250 Box Challenge
              </span>
              <p className="font-serif-display mt-1 text-3xl text-[var(--ink)] tabular-nums">
                {boxCount} <span className="text-lg text-[var(--ink-muted)]">/ 250</span>
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setBoxCount((c) => Math.max(0, c - 1))}
                aria-label="Remove 1 box"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setBoxCount((c) => Math.min(250, c + 1))}
                className="flex h-8 cursor-pointer items-center gap-1 rounded-full bg-[var(--ink)] px-3 text-[11.5px] font-medium text-[var(--bg)]"
              >
                <Plus className="h-3 w-3" />1
              </button>
              <button
                type="button"
                onClick={() => setBoxCount((c) => Math.min(250, c + 5))}
                className="flex h-8 cursor-pointer items-center rounded-full border border-[var(--border-strong)] px-2.5 text-[11.5px] font-medium text-[var(--ink)]"
              >
                +5
              </button>
            </div>
          </div>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-[width]"
              style={{ width: `${(boxCount / 250) * 100}%` }}
            />
          </div>
          <p className="mt-2 text-[11.5px] text-[var(--ink-secondary)]">{phase}</p>
        </div>

        {/* The 50% Rule Balance */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-mono-meta text-[11px] tracking-[0.12em] text-[var(--accent)] uppercase">
                The 50% Rule
              </span>
              <p className="font-serif-display mt-1 text-xl text-[var(--ink)]">
                {totalFifty === 0
                  ? 'Keep half your time just for fun'
                  : `${funPct}% play · ${100 - funPct}% study`}
              </p>
            </div>
            {totalFifty > 0 && (
              <button
                type="button"
                onClick={() => setFifty({ study: 0, fun: 0 })}
                className="cursor-pointer text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                Reset
              </button>
            )}
          </div>

          <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div className="bg-[var(--ink)] transition-[width]" style={{ width: `${100 - funPct}%` }} />
            <div className="bg-[var(--accent)] transition-[width]" style={{ width: `${funPct}%` }} />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-[var(--ink-muted)]">
            <span>Study: {fifty.study}m (max 50%)</span>
            <span>Fun: {fifty.fun}m (min 50%)</span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFifty((f) => ({ ...f, study: f.study + 15 }))}
              className="cursor-pointer rounded-full border border-[var(--border-strong)] px-3 py-1 text-[11.5px] font-medium text-[var(--ink)]"
            >
              +15m study
            </button>
            <button
              type="button"
              onClick={() => setFifty((f) => ({ ...f, fun: f.fun + 15 }))}
              className="cursor-pointer rounded-full bg-[var(--accent)] px-3 py-1 text-[11.5px] font-medium text-[var(--accent-ink)]"
            >
              +15m drawing for fun
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Box Line-Extension Sandbox */}
      <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-meta text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
            Box line-extension check (visualize convergence)
          </span>
          <div className="flex items-center gap-3 text-[11.5px]">
            <label className="flex items-center gap-1.5 text-[var(--ink-secondary)]">
              Foreshortening
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={foreshortening}
                onChange={(e) => setForeshortening(Number(e.target.value))}
                className="w-24 cursor-pointer accent-[var(--accent)]"
              />
            </label>
            <button
              type="button"
              onClick={() => setShowExtensions((v) => !v)}
              className={`cursor-pointer rounded-full border px-2.5 py-0.5 ${
                showExtensions
                  ? 'border-[var(--accent)] text-[var(--accent)]'
                  : 'border-[var(--border)] text-[var(--ink-secondary)]'
              }`}
            >
              Extensions
            </button>
          </div>
        </div>

        <svg viewBox="0 0 420 156" className="mx-auto h-[156px] w-full max-w-lg">
          {/* Horizon */}
          <line x1="0" y1="88" x2="420" y2="88" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="3 3" />
          {/* Line extensions to check convergence */}
          {showExtensions && (
            <g stroke="var(--accent)" strokeWidth="1" opacity="0.6" strokeDasharray="4 3">
              <line x1={cx} y1={topY} x2={leftVP} y2="88" />
              <line x1={cx} y1={botY} x2={leftVP} y2="88" />
              <line x1={cx} y1={topY} x2={rightVP} y2="88" />
              <line x1={cx} y1={botY} x2={rightVP} y2="88" />
            </g>
          )}
          {/* Crisp 2-point drawn box */}
          <g stroke="var(--ink)" strokeWidth="2" fill="none" strokeLinejoin="round">
            <line x1={cx} y1={topY} x2={cx} y2={botY} />
            <line x1={cx} y1={topY} x2={cx - 58} y2={topY + (88 - topY) * (58 / (cx - leftVP))} />
            <line x1={cx} y1={botY} x2={cx - 58} y2={botY - (botY - 88) * (58 / (cx - leftVP))} />
            <line x1={cx - 58} y1={topY + (88 - topY) * (58 / (cx - leftVP))} x2={cx - 58} y2={botY - (botY - 88) * (58 / (cx - leftVP))} />
            <line x1={cx} y1={topY} x2={cx + 58} y2={topY + (88 - topY) * (58 / (rightVP - cx))} />
            <line x1={cx} y1={botY} x2={cx + 58} y2={botY - (botY - 88) * (58 / (rightVP - cx))} />
            <line x1={cx + 58} y1={topY + (88 - topY) * (58 / (rightVP - cx))} x2={cx + 58} y2={botY - (botY - 88) * (58 / (rightVP - cx))} />
          </g>
        </svg>
      </div>

      {/* Lessons 0-7 Checklist */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {DRAWABOX_LESSONS.map((lesson) => {
          const checked = doneLessons.includes(lesson.id);
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() =>
                setDoneLessons((prev) =>
                  prev.includes(lesson.id) ? prev.filter((id) => id !== lesson.id) : [...prev, lesson.id]
                )
              }
              className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                checked
                  ? 'border-[var(--accent)]/50 bg-[var(--accent-soft)]/60'
                  : 'border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]'
              }`}
            >
              <span
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                  checked
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-strong)]'
                }`}
              >
                {checked && <Check className="h-2.5 w-2.5" />}
              </span>
              <div>
                <p className="text-[12px] font-medium text-[var(--ink)]">{lesson.title}</p>
                <p className="text-[11px] text-[var(--ink-muted)]">{lesson.focus}</p>
              </div>
            </button>
          );
        })}
      </div>

      <ToolCredit
        name="Drawabox"
        creator="Uncomfortable"
        url="https://drawabox.com/"
        description="Structured around Drawabox’s Lessons 0–7 roadmap, the 3-phase 250 Box Challenge with line-extension checks, and the 50% Rule for preventing art burnout."
      />
    </div>
  );
}
