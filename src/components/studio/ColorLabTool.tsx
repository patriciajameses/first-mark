import { Check, Copy, Eye, ImagePlus } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { ColorPalette } from '../../types';
import { ToolCredit } from './ToolCredit';

type HarmonyRule =
  | 'analogous'
  | 'monochromatic'
  | 'complementary'
  | 'split'
  | 'triadic'
  | 'tetradic'
  | 'square';

type VisionMode = 'normal' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'grayscale';

interface ColorLabToolProps {
  onApplyPalette: (palette: ColorPalette) => void;
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hue = ((h % 360) + 360) % 360;
  const sat = s / 100;
  const lit = l / 100;
  const c = (1 - Math.abs(2 * lit - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lit - c / 2;
  let r = 0, g = 0, b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0').slice(0, 6);
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: string, b: string): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function simulateVision(hex: string, mode: VisionMode): string {
  if (mode === 'normal') return hex;
  const [r, g, b] = hexToRgb(hex);
  if (mode === 'grayscale') {
    const v = 0.299 * r + 0.587 * g + 0.114 * b;
    return rgbToHex(v, v, v);
  }
  if (mode === 'protanopia') {
    return rgbToHex(
      0.567 * r + 0.433 * g,
      0.558 * r + 0.442 * g,
      0.242 * g + 0.758 * b
    );
  }
  if (mode === 'deuteranopia') {
    return rgbToHex(
      0.625 * r + 0.375 * g,
      0.7 * r + 0.3 * g,
      0.3 * g + 0.7 * b
    );
  }
  // tritanopia
  return rgbToHex(
    0.95 * r + 0.05 * g,
    0.433 * g + 0.567 * b,
    0.475 * g + 0.525 * b
  );
}

function buildHarmony(h: number, s: number, l: number, rule: HarmonyRule): string[] {
  const mk = (dh: number, ds = 0, dl = 0) => {
    const [r, g, b] = hslToRgb(h + dh, clamp(s + ds, 8, 96), clamp(l + dl, 12, 90));
    return rgbToHex(r, g, b);
  };
  switch (rule) {
    case 'analogous':
      return [mk(-30, -4, 6), mk(-15, 0, 2), mk(0), mk(15, 0, -2), mk(30, -4, -6)];
    case 'monochromatic':
      return [mk(0, -18, 28), mk(0, -8, 14), mk(0), mk(0, 6, -14), mk(0, 10, -28)];
    case 'complementary':
      return [mk(0, -14, 20), mk(0), mk(0, 4, -18), mk(180, -10, 10), mk(180)];
    case 'split':
      return [mk(0), mk(0, -10, 18), mk(150), mk(210), mk(210, -12, -16)];
    case 'triadic':
      return [mk(0), mk(0, -10, 18), mk(120), mk(240), mk(240, -10, -14)];
    case 'tetradic':
      return [mk(0), mk(60), mk(180), mk(240), mk(0, -24, 26)];
    case 'square':
      return [mk(0), mk(90), mk(180), mk(270), mk(0, -30, 30)];
  }
}

const HARMONY_OPTIONS: Array<{ id: HarmonyRule; label: string }> = [
  { id: 'analogous', label: 'Analogous' },
  { id: 'monochromatic', label: 'Monochromatic' },
  { id: 'complementary', label: 'Complementary' },
  { id: 'split', label: 'Split-comp' },
  { id: 'triadic', label: 'Triadic' },
  { id: 'tetradic', label: 'Tetradic' },
  { id: 'square', label: 'Square' },
];

export function ColorLabTool({ onApplyPalette }: ColorLabToolProps) {
  const [hue, setHue] = useState(14);
  const [sat, setSat] = useState(54);
  const [light, setLight] = useState(54);
  const [rule, setRule] = useState<HarmonyRule>('split');
  const [vision, setVision] = useState<VisionMode>('normal');
  const [extracted, setExtracted] = useState<string[] | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [fgIdx, setFgIdx] = useState(0);
  const [bgIdx, setBgIdx] = useState(1);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const harmonyColors = useMemo(
    () => buildHarmony(hue, sat, light, rule),
    [hue, sat, light, rule]
  );

  const activeColors = extracted ?? harmonyColors;
  const fgHex = activeColors[fgIdx] ?? activeColors[0];
  const bgHex = activeColors[bgIdx] ?? activeColors[1] ?? '#FFFFFF';
  const ratio = contrastRatio(fgHex, bgHex);
  const aaPass = ratio >= 4.5;
  const aaaPass = ratio >= 7;

  const handleCopy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(hex);
      setTimeout(() => setCopied((c) => (c === hex ? null : c)), 1200);
    } catch {
      // ignore
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 40;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;

        // Quantize into buckets to pull 5 distinct dominant colors
        const buckets: Record<string, { r: number; g: number; b: number; n: number }> = {};
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const key = `${Math.round(r / 32)}-${Math.round(g / 32)}-${Math.round(b / 32)}`;
          if (!buckets[key]) buckets[key] = { r: 0, g: 0, b: 0, n: 0 };
          buckets[key].r += r;
          buckets[key].g += g;
          buckets[key].b += b;
          buckets[key].n += 1;
        }
        const sorted = Object.values(buckets)
          .sort((a, b) => b.n - a.n)
          .map((bucket) => rgbToHex(bucket.r / bucket.n, bucket.g / bucket.n, bucket.b / bucket.n));

        const picked: string[] = [];
        for (const c of sorted) {
          if (picked.length >= 5) break;
          if (!picked.some((p) => contrastRatio(p, c) < 1.18)) {
            picked.push(c);
          }
        }
        while (picked.length < 5 && sorted.length > picked.length) {
          picked.push(sorted[picked.length]);
        }
        if (picked.length > 0) setExtracted(picked);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      {/* Rule pills + image extract */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {HARMONY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setExtracted(null);
                setRule(opt.id);
              }}
              className={`cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium transition-colors ${
                !extracted && rule === opt.id
                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            <span>Extract from photo</span>
          </button>
        </div>
      </div>

      {/* Interactive 5-swatch palette */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {activeColors.map((hex, i) => {
          const shown = simulateVision(hex, vision);
          const [r, g, b] = hexToRgb(hex);
          return (
            <div
              key={`${hex}-${i}`}
              className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]"
            >
              <button
                type="button"
                onClick={() => handleCopy(hex)}
                title={`Copy ${hex}`}
                className="group relative flex h-24 w-full cursor-pointer items-end justify-end p-2"
                style={{ backgroundColor: shown }}
              >
                <span className="rounded-md bg-black/45 px-1.5 py-0.5 text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                  {copied === hex ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                </span>
              </button>
              <div className="px-2.5 py-2">
                <p className="font-mono-meta text-[11px] font-medium tabular-nums text-[var(--ink)]">
                  {hex}
                </p>
                <p className="font-mono-meta text-[11px] tabular-nums text-[var(--ink-muted)]">
                  rgb({r},{g},{b})
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sliders + Wheel bar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono-meta text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
              Base color wheel sliders
            </span>
            <button
              type="button"
              onClick={() =>
                onApplyPalette({
                  name: extracted
                    ? 'Extracted Theme'
                    : HARMONY_OPTIONS.find((o) => o.id === rule)?.label ?? 'Custom',
                  colors: [
                    activeColors[0],
                    activeColors[2] ?? activeColors[1],
                    activeColors[4] ?? activeColors[3] ?? activeColors[0],
                  ],
                })
              }
              className="cursor-pointer rounded-full bg-[var(--ink)] px-3 py-1 text-[11px] font-medium text-[var(--bg)] hover:opacity-90"
            >
              Use on my card
            </button>
          </div>

          <label className="block space-y-1">
            <div className="flex justify-between text-[11.5px]">
              <span className="text-[var(--ink-secondary)]">Hue</span>
              <span className="font-mono-meta tabular-nums text-[var(--ink)]">{hue}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              value={hue}
              onChange={(e) => {
                setExtracted(null);
                setHue(Number(e.target.value));
              }}
              className="h-2.5 w-full cursor-pointer appearance-none rounded-full"
              style={{
                background:
                  'linear-gradient(90deg, #ff4d4d, #ffbe3b, #4dff88, #3bd6ff, #6b5cff, #ff4dc4, #ff4d4d)',
              }}
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-[11.5px]">
              <span className="text-[var(--ink-secondary)]">Saturation (chroma)</span>
              <span className="font-mono-meta tabular-nums text-[var(--ink)]">{sat}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={95}
              value={sat}
              onChange={(e) => {
                setExtracted(null);
                setSat(Number(e.target.value));
              }}
              className="w-full cursor-pointer accent-[var(--accent)]"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-[11.5px]">
              <span className="text-[var(--ink-secondary)]">Lightness (value)</span>
              <span className="font-mono-meta tabular-nums text-[var(--ink)]">{light}%</span>
            </div>
            <input
              type="range"
              min={18}
              max={82}
              value={light}
              onChange={(e) => {
                setExtracted(null);
                setLight(Number(e.target.value));
              }}
              className="w-full cursor-pointer accent-[var(--accent)]"
            />
          </label>
        </div>

        {/* Contrast Checker + Color Blindness Simulator */}
        <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-meta text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
              WCAG Contrast Checker
            </span>
            <span className="font-mono-meta text-[13px] font-medium tabular-nums text-[var(--ink)]">
              {ratio.toFixed(2)}:1 ·{' '}
              <span className={aaPass ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--accent)]'}>
                {aaaPass ? 'AAA' : aaPass ? 'AA Pass' : 'Low'}
              </span>
            </span>
          </div>

          <div
            className="flex items-center justify-between rounded-lg border border-[var(--border)] px-4 py-3"
            style={{ backgroundColor: simulateVision(bgHex, vision), color: simulateVision(fgHex, vision) }}
          >
            <span className="font-serif-display text-lg">Sample value contrast</span>
            <span className="font-mono-meta text-[11px] tabular-nums">{fgHex} / {bgHex}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px]">
            <label className="flex items-center gap-1.5 text-[var(--ink-secondary)]">
              FG
              <select
                value={fgIdx}
                onChange={(e) => setFgIdx(Number(e.target.value))}
                className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[var(--ink)]"
              >
                {activeColors.map((c, i) => (
                  <option key={`fg-${i}`} value={i}>
                    #{i + 1} {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-1.5 text-[var(--ink-secondary)]">
              BG
              <select
                value={bgIdx}
                onChange={(e) => setBgIdx(Number(e.target.value))}
                className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[var(--ink)]"
              >
                {activeColors.map((c, i) => (
                  <option key={`bg-${i}`} value={i}>
                    #{i + 1} {c}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="border-t border-[var(--border)] pt-3">
            <span className="font-mono-meta mb-2 flex items-center gap-1.5 text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
              <Eye className="h-3 w-3" />
              Color vision &amp; value preview
            </span>
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'normal', label: 'Normal' },
                  { id: 'grayscale', label: 'Values' },
                  { id: 'protanopia', label: 'Protanopia' },
                  { id: 'deuteranopia', label: 'Deuteranopia' },
                  { id: 'tritanopia', label: 'Tritanopia' },
                ] as const
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVision(v.id)}
                  className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] ${
                    vision === v.id
                      ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ToolCredit
        name="Adobe Color"
        url="https://color.adobe.com/"
        description="Built on Adobe Color’s 7 harmony rules, local photo theme extraction, WCAG AA/AAA contrast checking, and color-vision deficiency preview."
      />
    </div>
  );
}
