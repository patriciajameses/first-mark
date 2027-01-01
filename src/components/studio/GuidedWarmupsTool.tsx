import {
  Check,
  Eraser,
  Pause,
  PenTool,
  Play,
  RotateCcw,
  Timer,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  GUIDED_EXERCISES,
  MEDIUM_FILTERS,
  WARMUP_CATEGORIES,
  type AnimationKind,
  type GuidedExercise,
  type MediumKind,
  type WarmupCategory,
} from '../../data/guidedWarmups';
import { playGentleChime } from '../../utils/chime';

const STORAGE_DONE = 'diy-art-school:guided-warmups-done:v1';

// Deterministic organic pseudo-random helper (never flickers between frames)
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Smooth 1D value noise for believable human wrist drift
function noise1D(x: number, seed = 0): number {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  const a = hash(i + seed * 31.7) * 2 - 1;
  const b = hash(i + 1 + seed * 31.7) * 2 - 1;
  return a + (b - a) * u;
}

// Convert hex + alpha to rgba string
function hexRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Build a realistic cold-press cotton sketchbook paper texture once (fast cached blit!)
function createPaperCanvas(w: number, h: number): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  // Warm slightly uneven rag tone
  const bg = ctx.createRadialGradient(w * 0.45, h * 0.42, 40, w * 0.5, h * 0.5, w * 0.72);
  bg.addColorStop(0, '#faf7f1');
  bg.addColorStop(1, '#efe9de');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Cold-press subtle mottled tooth dimples
  for (let i = 0; i < 4200; i++) {
    const x = hash(i * 1.13) * w;
    const y = hash(i * 2.37) * h;
    const rad = 0.6 + hash(i * 3.1) * 1.9;
    const dark = hash(i * 4.7) > 0.48;
    ctx.fillStyle = dark ? 'rgba(72, 58, 78, 0.032)' : 'rgba(255, 255, 255, 0.06)';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny scattered organic cotton fibers
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 110; i++) {
    const x = hash(i * 5.2 + 9) * w;
    const y = hash(i * 7.8 + 3) * h;
    const ang = hash(i * 1.9) * Math.PI * 2;
    const len = 3 + hash(i * 2.7) * 7;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(130, 108, 120, 0.075)' : 'rgba(180, 168, 152, 0.09)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(ang + 0.4) * len * 0.5,
      y + Math.sin(ang + 0.4) * len * 0.5,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len
    );
    ctx.stroke();
  }

  // Subtle laid-paper edge vignette
  ctx.strokeStyle = 'rgba(74, 62, 86, 0.06)';
  ctx.lineWidth = 12;
  ctx.strokeRect(0, 0, w, h);
  return off;
}

type TextureKind = 'graphite' | 'ink' | 'watercolor' | 'acrylic' | 'gouache';

interface StrokeOpts {
  color: string;
  width: number;
  alpha?: number;
  texture?: TextureKind;
  taper?: boolean;
  seed?: number;
  wobble?: number;
  bristles?: number;
}

/**
 * Stamps a genuinely organic, tooth-aware, human-feeling stroke along `pts`.
 * Returns the final `[x, y]` coordinate for positioning the live nib cursor.
 */
function drawOrganicStroke(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  frac: number,
  opts: StrokeOpts
): [number, number] {
  if (pts.length < 2 || frac <= 0) return pts[0] ?? [-100, -100];
  const {
    color,
    width,
    alpha = 0.88,
    texture = 'graphite',
    taper = true,
    seed = 1,
    wobble = 0.9,
    bristles = 0,
  } = opts;

  const endIdx = Math.max(1, Math.min(pts.length - 1, Math.floor((pts.length - 1) * frac)));
  ctx.save();

  if (texture === 'graphite' || texture === 'ink') {
    // Organic dual-pass toothy nib/pencil stamping (zero vector sterility!)
    const isGraphite = texture === 'graphite';
    const subCount = isGraphite ? 4 : 2;
    for (let i = 1; i <= endIdx; i++) {
      const t = i / (pts.length - 1);
      const prev = pts[i - 1];
      const curr = pts[i];
      const dx = curr[0] - prev[0];
      const dy = curr[1] - prev[1];
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.ceil(dist / 1.8));
      const pressureEnv = taper
        ? 0.42 + 0.58 * Math.pow(Math.sin(Math.min(1, t) * Math.PI), 0.48)
        : 1;
      const localW = width * pressureEnv * (0.88 + 0.24 * (noise1D(i * 0.25, seed) * 0.5 + 0.5));

      for (let s = 0; s < steps; s++) {
        const u = s / steps;
        const bx = prev[0] + dx * u + noise1D(i * 0.4 + u, seed) * wobble;
        const by = prev[1] + dy * u + noise1D(i * 0.4 + u, seed + 17) * wobble;

        for (let k = 0; k < subCount; k++) {
          const rnd = hash(i * 19.3 + s * 7.1 + k * 3.7 + seed);
          // Skip tiny specks for authentic paper-tooth break
          if (isGraphite && rnd > 0.72) continue;
          const ox = (hash(i * 5.7 + s * 2.3 + k + seed) - 0.5) * localW * (isGraphite ? 1.05 : 0.42);
          const oy = (hash(i * 8.1 + s * 4.9 + k * 2 + seed) - 0.5) * localW * (isGraphite ? 1.05 : 0.42);
          const dotR = isGraphite
            ? Math.max(0.45, localW * (0.26 + rnd * 0.28))
            : Math.max(0.45, localW * (0.38 + rnd * 0.22));
          ctx.fillStyle = hexRgba(color, alpha * (isGraphite ? 0.34 + rnd * 0.4 : 0.55 + rnd * 0.4));
          ctx.beginPath();
          ctx.arc(bx + ox, by + oy, dotR, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  } else {
    // Painterly multi-bristle brush stroke (watercolor / acrylic / gouache)
    const strandCount = bristles || Math.max(4, Math.min(10, Math.round(width * 0.42)));
    for (let b = 0; b < strandCount; b++) {
      const bf = strandCount === 1 ? 0 : (b / (strandCount - 1)) - 0.5;
      const offset = bf * width * 0.9;
      ctx.beginPath();
      for (let i = 0; i <= endIdx; i++) {
        const prev = pts[Math.max(0, i - 1)];
        const curr = pts[i];
        const ang = Math.atan2(curr[1] - prev[1], curr[0] - prev[0]) + Math.PI * 0.5;
        const j = noise1D(i * 0.32 + b * 2.1, seed + b) * wobble;
        const px = curr[0] + Math.cos(ang) * (offset + j);
        const py = curr[1] + Math.sin(ang) * (offset + j);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      const strandAlpha =
        texture === 'watercolor'
          ? alpha * (0.42 + hash(b * 3.1 + seed) * 0.36)
          : alpha * (0.65 + hash(b * 4.3 + seed) * 0.32);
      ctx.strokeStyle = hexRgba(color, strandAlpha);
      ctx.lineWidth = Math.max(1.2, (width / strandCount) * (texture === 'gouache' ? 2.1 : 1.75));
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  }

  ctx.restore();
  return pts[endIdx];
}

// Generate an organic slightly hand-drifting straight line between two anchor points
function makeHumanLine(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: number,
  bow = 2.6,
  jitter = 0.7
): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  const steps = 48;
  const ang = Math.atan2(y2 - y1, x2 - x1) + Math.PI * 0.5;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const drift =
      Math.sin(t * Math.PI) * bow * (noise1D(seed * 1.3, 4) * 1.2) +
      noise1D(t * 7, seed) * jitter;
    pts.push([
      x1 + (x2 - x1) * t + Math.cos(ang) * drift,
      y1 + (y2 - y1) * t + Math.sin(ang) * drift,
    ]);
  }
  return pts;
}

// Draw a soft irregular watercolor/gouache organic blob polygon (never a sterile fillRect!)
function drawOrganicBlob(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  rx: number,
  ry: number,
  seed: number,
  fill: string,
  edgeRim?: string
) {
  ctx.save();
  ctx.beginPath();
  const n = 44;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rMod = 1 + 0.09 * Math.sin(a * 3 + seed) + 0.06 * Math.cos(a * 5 + seed * 1.7) + noise1D(i * 0.5, seed) * 0.05;
    const x = ox + Math.cos(a) * rx * rMod;
    const y = oy + Math.sin(a) * ry * rMod;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (edgeRim) {
    ctx.strokeStyle = edgeRim;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();
}

// Draw subtle hand-inked brush/nib cursor indicator
function drawCursor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  ghost = false
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, ghost ? 11 : 7, 0, Math.PI * 2);
  ctx.fillStyle = ghost ? 'rgba(107, 80, 121, 0.14)' : 'rgba(107, 80, 121, 0.22)';
  ctx.fill();
  ctx.strokeStyle = ghost ? 'rgba(107, 80, 121, 0.48)' : '#6b5079';
  ctx.lineWidth = ghost ? 1.1 : 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = '#2a2431';
  ctx.fill();
  ctx.restore();
}

/**
 * Renders one frame of a human, textured, organic demonstration.
 */
function renderDemoFrame(
  ctx: CanvasRenderingContext2D,
  kind: AnimationKind,
  w: number,
  h: number,
  p: number,
  ghostOnly = false
): number {
  ctx.save();
  if (ghostOnly) ctx.globalAlpha = 0.3;

  let activeStep = 0;
  let cx = -100;
  let cy = -100;
  let cursorGhost = false;

  if (kind === 'ghosted-lines') {
    const pairs: Array<[number, number, number, number]> = [
      [w * 0.14, h * 0.29, w * 0.84, h * 0.23],
      [w * 0.15, h * 0.54, w * 0.85, h * 0.57],
      [w * 0.19, h * 0.78, w * 0.81, h * 0.73],
    ];
    pairs.forEach(([x1, y1, x2, y2], idx) => {
      const segStart = idx / 3;
      const seg = Math.max(0, Math.min(1, (p - segStart) * 3));
      // Hand-dabbed graphite anchor dots
      if (seg > 0.02 || idx === 0) {
        ctx.fillStyle = 'rgba(72, 54, 86, 0.85)';
        ctx.beginPath();
        ctx.arc(x1, y1, 2.8, 0, Math.PI * 2);
        ctx.arc(x2, y2, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      if (seg > 0 && seg < 0.62) {
        const sub = (seg / 0.62) * 2;
        const t = sub <= 1 ? sub : 2 - sub;
        const ghostPts = makeHumanLine(x1, y1, x2, y2, idx * 7 + 2, 4.5, 1.4);
        const gi = Math.floor(t * (ghostPts.length - 1));
        drawOrganicStroke(ctx, ghostPts, 1, {
          color: '#7a638a',
          width: 1.1,
          alpha: 0.22,
          texture: 'graphite',
          seed: idx + 11,
          wobble: 1.3,
        });
        cx = ghostPts[gi][0];
        cy = ghostPts[gi][1] - 4 * Math.sin(t * Math.PI);
        cursorGhost = true;
        activeStep = 1;
      } else if (seg >= 0.62) {
        const drawT = Math.min(1, (seg - 0.62) / 0.38);
        // Subtle human landing/exit miss of 1–2px
        const realPts = makeHumanLine(
          x1 + (hash(idx) - 0.5) * 3,
          y1 + (hash(idx + 3) - 0.5) * 3,
          x2 + (hash(idx + 7) - 0.5) * 5,
          y2 + (hash(idx + 9) - 0.5) * 4,
          idx * 13 + 5,
          2.8,
          0.95
        );
        const end = drawOrganicStroke(ctx, realPts, drawT, {
          color: '#2a2431',
          width: 2.3,
          alpha: 0.9,
          texture: 'graphite',
          seed: idx * 3,
          wobble: 0.75,
        });
        if (seg < 1) [cx, cy] = end;
        activeStep = 2;
      }
    });
  } else if (kind === 'ellipses') {
    const centers = [
      [w * 0.29, h * 0.5, w * 0.17, h * 0.24, -0.22],
      [w * 0.69, h * 0.49, w * 0.19, h * 0.16, 0.19],
    ];
    centers.forEach(([ox, oy, rx, ry, rot], idx) => {
      const seg = Math.max(0, Math.min(1, (p - idx * 0.48) * 2));
      if (seg <= 0) return;
      const pts: Array<[number, number]> = [];
      const total = 190;
      const laps = 2.85;
      for (let i = 0; i <= total; i++) {
        const t = (i / total) * Math.PI * 2 * laps;
        // Organic hand drift per lap — never stacks mechanically!
        const driftX = noise1D(i * 0.09, idx + 4) * 5.2 + Math.sin(t * 0.35) * 3.5;
        const driftY = noise1D(i * 0.09, idx + 19) * 4.2;
        const lx = Math.cos(t) * (rx + driftX);
        const ly = Math.sin(t) * (ry + driftY);
        pts.push([
          ox + lx * Math.cos(rot) - ly * Math.sin(rot),
          oy + lx * Math.sin(rot) + ly * Math.cos(rot),
        ]);
      }
      const end = drawOrganicStroke(ctx, pts, seg, {
        color: '#2e2736',
        width: 2.0,
        alpha: 0.72,
        texture: 'graphite',
        seed: idx * 9 + 1,
        wobble: 0.85,
      });
      if (seg < 1) {
        activeStep = seg < 0.22 ? 0 : seg < 0.82 ? 1 : 2;
        [cx, cy] = end;
      }
    });
  } else if (kind === 'scribble-loops') {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 230; i++) {
      const u = i / 229;
      const amp = 0.65 + 0.42 * noise1D(u * 6, 8);
      const x = w * 0.09 + u * w * 0.82 + Math.sin(u * Math.PI * 8.5) * (20 + noise1D(u * 10, 2) * 8);
      const y = h * 0.5 + Math.sin(u * Math.PI * 10.2) * h * 0.25 * amp + noise1D(u * 9, 14) * 14;
      pts.push([x, y]);
    }
    const end = drawOrganicStroke(ctx, pts, p, {
      color: '#6b5079',
      width: 2.6,
      alpha: 0.76,
      texture: 'graphite',
      seed: 12,
      wobble: 1.1,
    });
    [cx, cy] = end;
    activeStep = p < 0.3 ? 0 : p < 0.72 ? 1 : 2;
  } else if (kind === 'line-weight') {
    const segs = 95;
    const maxI = Math.floor(segs * p);
    let lastPt: [number, number] = [w * 0.12, h * 0.54];
    for (let i = 1; i <= maxI; i++) {
      const t0 = (i - 1) / segs;
      const t1 = i / segs;
      const p0: [number, number] = [
        w * 0.12 + t0 * w * 0.76,
        h * 0.54 - Math.sin(t0 * Math.PI * 1.38) * h * 0.24 + noise1D(t0 * 8, 3) * 3.2,
      ];
      const p1: [number, number] = [
        w * 0.12 + t1 * w * 0.76,
        h * 0.54 - Math.sin(t1 * Math.PI * 1.38) * h * 0.24 + noise1D(t1 * 8, 3) * 3.2,
      ];
      const weight = 0.9 + Math.pow(Math.sin(t1 * Math.PI), 1.45) * 6.8 + noise1D(t1 * 12, 9) * 0.45;
      drawOrganicStroke(ctx, [p0, p1], 1, {
        color: '#26202e',
        width: weight,
        alpha: 0.92,
        texture: 'ink',
        taper: false,
        seed: i,
        wobble: 0.45,
      });
      lastPt = p1;
    }
    if (p > 0.2) {
      ctx.save();
      ctx.fillStyle = '#8b5c6a';
      ctx.font = 'italic 14px "Cormorant Garamond", serif';
      ctx.fillText('light edge (feather)', w * 0.14, h * 0.22);
      ctx.fillText('shadow swell (lean in)', w * 0.4, h * 0.74);
      ctx.restore();
    }
    [cx, cy] = lastPt;
    activeStep = p < 0.3 ? 0 : p < 0.7 ? 1 : 2;
  } else if (kind === 'cross-contour') {
    const ox = w * 0.5;
    const oy = h * 0.5;
    const rx = Math.min(w, h) * 0.34;
    const ry = rx * 0.83;
    const outline: Array<[number, number]> = [];
    for (let i = 0; i <= 88; i++) {
      const a = (i / 88) * Math.PI * 2;
      const wob = 1 + noise1D(i * 0.18, 4) * 0.04;
      outline.push([
        ox + Math.cos(a - 0.12) * rx * wob,
        oy + Math.sin(a - 0.12) * ry * wob,
      ]);
    }
    drawOrganicStroke(ctx, outline, Math.min(1, p * 4), {
      color: '#342d3d',
      width: 1.9,
      alpha: 0.65,
      texture: 'graphite',
      seed: 2,
      wobble: 0.8,
    });
    activeStep = p < 0.25 ? 0 : p < 0.65 ? 1 : 2;
    if (p > 0.22) {
      const ribbons = 7;
      for (let r = 0; r < ribbons; r++) {
        const start = 0.22 + (r / ribbons) * 0.72;
        const frac = Math.max(0, Math.min(1, (p - start) * 7));
        if (frac <= 0) continue;
        const f = -0.82 + (r / (ribbons - 1)) * 1.64;
        const yOff = f * ry;
        const halfW = Math.sqrt(Math.max(0, 1 - f * f)) * rx;
        const bend = Math.cos(f * Math.PI * 0.5) * 28;
        const pts: Array<[number, number]> = [];
        for (let i = 0; i <= 34; i++) {
          const u = i / 34;
          pts.push([
            ox - halfW + u * halfW * 2 + noise1D(u * 6, r + 5) * 2,
            oy + yOff + Math.sin(u * Math.PI) * bend + noise1D(u * 5, r + 21) * 2.2,
          ]);
        }
        const end = drawOrganicStroke(ctx, pts, frac, {
          color: '#3f5f53',
          width: 1.4 + Math.cos(f) * 1.2,
          alpha: 0.85,
          texture: 'ink',
          seed: r * 7,
          wobble: 0.65,
        });
        if (frac < 1) [cx, cy] = end;
      }
    }
  } else if (kind === 'hatching') {
    const bx = w * 0.16;
    const by = h * 0.22;
    const bw = w * 0.68;
    const bh = h * 0.56;
    // Loose hand-drawn bounding box edges
    drawOrganicStroke(ctx, makeHumanLine(bx, by, bx + bw, by, 1, 1.5, 0.8), 1, { color: '#70657a', width: 1, alpha: 0.26, texture: 'graphite', taper: false });
    drawOrganicStroke(ctx, makeHumanLine(bx, by + bh, bx + bw, by + bh, 2, 1.5, 0.8), 1, { color: '#70657a', width: 1, alpha: 0.26, texture: 'graphite', taper: false });

    // Pass 1: organic flicked parallel strokes (subtle human tilt & spacing drift!)
    const count1 = 21;
    const p1 = Math.min(1, p * 2.4);
    for (let i = 0; i < Math.floor(count1 * p1); i++) {
      const jitterX = (hash(i * 3.1) - 0.5) * 5;
      const tilt = 13 + (hash(i * 5.7) - 0.5) * 9;
      const x = bx + (i / (count1 - 1)) * bw + jitterX;
      const pts = makeHumanLine(
        x - tilt,
        by + bh + (hash(i) - 0.5) * 6,
        x + tilt,
        by + (hash(i + 8) - 0.5) * 6,
        i * 3 + 1,
        1.8,
        0.9
      );
      const end = drawOrganicStroke(ctx, pts, 1, {
        color: '#2a2431',
        width: 1.45,
        alpha: 0.72,
        texture: 'graphite',
        seed: i,
        wobble: 0.65,
      });
      if (p < 0.42) [cx, cy] = end;
    }
    if (p > 0.38) {
      activeStep = 1;
      const p2 = Math.min(1, (p - 0.38) * 2.8);
      const count2 = 15;
      for (let i = 0; i < Math.floor(count2 * p2); i++) {
        const x = bx + bw * 0.32 + (i / (count2 - 1)) * bw * 0.68 + (hash(i * 2.2 + 40) - 0.5) * 5;
        const pts = makeHumanLine(
          x - 16 + (hash(i + 12) - 0.5) * 6,
          by + (hash(i + 20) - 0.5) * 5,
          x + 17 + (hash(i + 14) - 0.5) * 6,
          by + bh + (hash(i + 22) - 0.5) * 5,
          i * 5 + 33,
          1.7,
          0.95
        );
        const end = drawOrganicStroke(ctx, pts, 1, {
          color: '#2a2431',
          width: 1.4,
          alpha: 0.76,
          texture: 'ink',
          seed: i + 50,
          wobble: 0.55,
        });
        if (p < 0.74) [cx, cy] = end;
      }
    }
    if (p > 0.72) {
      activeStep = 2;
      const p3 = Math.min(1, (p - 0.72) * 3.6);
      const count3 = 11;
      for (let i = 0; i < Math.floor(count3 * p3); i++) {
        const y = by + (i / (count3 - 1)) * bh + (hash(i + 66) - 0.5) * 4;
        const pts = makeHumanLine(
          bx + bw * 0.66 + (hash(i) - 0.5) * 8,
          y,
          bx + bw + (hash(i + 4) - 0.5) * 6,
          y + (hash(i + 9) - 0.5) * 5,
          i * 7 + 80,
          1.5,
          0.8
        );
        const end = drawOrganicStroke(ctx, pts, 1, {
          color: '#231d29',
          width: 1.35,
          alpha: 0.85,
          texture: 'ink',
          seed: i + 90,
          wobble: 0.6,
        });
        [cx, cy] = end;
      }
    }
  } else if (kind === 'blind-contour') {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 190; i++) {
      const t = (i / 189) * Math.PI * 2;
      const wob = 1 + 0.14 * Math.sin(t * 5) + 0.09 * Math.cos(t * 11) + noise1D(i * 0.3, 6) * 0.11;
      pts.push([
        w * 0.5 + Math.cos(t) * w * 0.18 * wob + Math.sin(t * 3) * 26,
        h * 0.48 + Math.sin(t) * h * 0.27 * wob + Math.cos(t * 4) * 14,
      ]);
    }
    const end = drawOrganicStroke(ctx, pts, p, {
      color: '#6b5079',
      width: 2.3,
      alpha: 0.88,
      texture: 'ink',
      seed: 19,
      wobble: 1.35,
    });
    [cx, cy] = end;
    activeStep = p < 0.35 ? 0 : p < 0.78 ? 1 : 2;
    ctx.save();
    ctx.fillStyle = '#6b5079';
    ctx.globalAlpha = ghostOnly ? 0.2 : 0.55 + 0.3 * Math.sin(p * Math.PI * 7);
    ctx.font = 'italic 15px "Cormorant Garamond", serif';
    ctx.textAlign = 'center';
    ctx.fillText('eyes on your subject — let it wobble', w * 0.5, h * 0.9);
    ctx.restore();
  } else if (kind === 'one-line') {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i <= 185; i++) {
      const t = i / 185;
      let x = w * 0.5;
      let y = h * 0.82;
      if (t < 0.25) {
        const u = t / 0.25;
        x = w * 0.42 + u * w * 0.16;
        y = h * 0.8 - Math.sin(u * Math.PI) * 7;
      } else if (t < 0.52) {
        const u = (t - 0.25) / 0.27;
        x = w * 0.58 + Math.sin(u * Math.PI) * w * 0.08 - u * w * 0.05;
        y = h * 0.8 - u * h * 0.36;
      } else if (t < 0.68) {
        const u = (t - 0.52) / 0.16;
        x = w * 0.53 - u * w * 0.12 + Math.sin(u * Math.PI * 2) * 5;
        y = h * 0.44 - Math.sin(u * Math.PI) * 14;
      } else if (t < 0.84) {
        const u = (t - 0.68) / 0.16;
        const ang = u * Math.PI * 3.1;
        x = w * 0.47 + Math.sin(u * Math.PI) * 12 + Math.cos(ang) * 20;
        y = h * 0.36 - u * h * 0.16 + Math.sin(ang) * 16;
      } else {
        const u = (t - 0.84) / 0.16;
        x = w * 0.41 - Math.sin(u * Math.PI) * w * 0.07;
        y = h * 0.44 + u * h * 0.36;
      }
      pts.push([x + noise1D(i * 0.22, 4) * 2.1, y + noise1D(i * 0.22, 16) * 2.1]);
    }
    const end = drawOrganicStroke(ctx, pts, p, {
      color: '#2a2431',
      width: 2.3,
      alpha: 0.9,
      texture: 'ink',
      seed: 8,
      wobble: 0.95,
    });
    [cx, cy] = end;
    activeStep = p < 0.25 ? 0 : p < 0.78 ? 1 : 2;
  } else if (kind === 'non-dominant') {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 160; i++) {
      const t = (i / 159) * Math.PI * 2;
      const jit = noise1D(i * 0.45, 7) * 9 + (hash(i) - 0.5) * 6;
      pts.push([
        w * 0.48 + Math.cos(t) * w * 0.16 + jit,
        h * 0.52 + Math.sin(t) * h * 0.22 + noise1D(i * 0.42, 23) * 8,
      ]);
    }
    const end = drawOrganicStroke(ctx, pts, p, {
      color: '#966270',
      width: 3.1,
      alpha: 0.82,
      texture: 'graphite',
      seed: 22,
      wobble: 1.8,
    });
    [cx, cy] = end;
    if (p > 0.65) {
      const hPts: Array<[number, number]> = [];
      for (let i = 0; i < 36; i++) {
        const u = i / 35;
        hPts.push([
          w * 0.63 + Math.sin(u * Math.PI) * 44 + noise1D(i * 0.5, 41) * 7,
          h * 0.41 + u * h * 0.22 + noise1D(i * 0.5, 53) * 5,
        ]);
      }
      const end2 = drawOrganicStroke(ctx, hPts, (p - 0.65) / 0.35, {
        color: '#966270',
        width: 3.0,
        alpha: 0.82,
        texture: 'graphite',
        seed: 44,
        wobble: 1.5,
      });
      [cx, cy] = end2;
    }
    activeStep = p < 0.3 ? 0 : p < 0.75 ? 1 : 2;
  } else if (kind === 'messy-page') {
    const end1 = drawOrganicStroke(
      ctx,
      makeHumanLine(w * 0.08, h * 0.16, w * 0.9, h * 0.85, 5, 16, 4),
      Math.min(1, p * 2.8),
      { color: '#4d6d60', width: 15, alpha: 0.44, texture: 'acrylic', seed: 1, wobble: 2.2 }
    );
    if (p < 0.36) [cx, cy] = end1;
    if (p > 0.26) {
      const end2 = drawOrganicStroke(
        ctx,
        makeHumanLine(w * 0.88, h * 0.15, w * 0.14, h * 0.84, 14, -18, 4),
        Math.min(1, (p - 0.26) * 2.8),
        { color: '#966270', width: 16, alpha: 0.38, texture: 'watercolor', seed: 6, wobble: 2.4 }
      );
      if (p < 0.64) [cx, cy] = end2;
    }
    if (p > 0.55) {
      const loopPts: Array<[number, number]> = Array.from({ length: 75 }, (_, i) => {
        const u = i / 74;
        return [w * 0.18 + u * w * 0.64, h * 0.47 + Math.sin(u * Math.PI * 5.2) * h * 0.2 + noise1D(u * 8, 9) * 10] as [number, number];
      });
      const end3 = drawOrganicStroke(ctx, loopPts, Math.min(1, (p - 0.55) * 3.1), {
        color: '#6b5079',
        width: 3.6,
        alpha: 0.72,
        texture: 'graphite',
        seed: 19,
        wobble: 1.5,
      });
      if (p < 0.85) [cx, cy] = end3;
    }
    if (p > 0.72) {
      for (let i = 0; i < 14; i++) {
        if (i / 14 > (p - 0.72) * 3.6) break;
        drawOrganicBlob(
          ctx,
          w * (0.14 + hash(i) * 0.72),
          h * (0.16 + hash(i + 20) * 0.68),
          5 + hash(i + 5) * 10,
          4 + hash(i + 8) * 9,
          i,
          i % 2 === 0 ? 'rgba(104, 137, 163, 0.36)' : 'rgba(205, 178, 132, 0.42)'
        );
      }
    }
    activeStep = p < 0.32 ? 0 : p < 0.72 ? 1 : 2;
  } else if (kind === 'blob-in') {
    const s1 = Math.min(1, p * 3);
    drawOrganicBlob(ctx, w * 0.48, h * 0.5, w * 0.31 * s1, h * 0.33 * s1, 3, `rgba(104, 137, 163, ${0.3 * s1})`);
    activeStep = 0;
    if (p > 0.33) {
      activeStep = 1;
      const s2 = Math.min(1, (p - 0.33) * 3);
      drawOrganicBlob(ctx, w * 0.4, h * 0.58, w * 0.16 * s2, h * 0.19 * s2, 9, `rgba(77, 109, 96, ${0.5 * s2})`);
      drawOrganicBlob(ctx, w * 0.62, h * 0.42, w * 0.13 * s2, h * 0.17 * s2, 16, `rgba(150, 98, 112, ${0.46 * s2})`);
      cx = w * 0.62; cy = h * 0.42;
    }
    if (p > 0.68) {
      activeStep = 2;
      const s3 = Math.min(1, (p - 0.68) * 3.1);
      const acc: Array<[number, number]> = [
        [w * 0.33, h * 0.45],
        [w * 0.44, h * 0.37],
        [w * 0.53, h * 0.46],
        [w * 0.61, h * 0.32],
        [w * 0.71, h * 0.39],
      ];
      const end = drawOrganicStroke(ctx, acc, s3, {
        color: '#2a2431',
        width: 2.6,
        alpha: 0.9,
        texture: 'ink',
        seed: 4,
        wobble: 0.9,
      });
      [cx, cy] = end;
    }
  } else if (kind === 'speed-ladder') {
    const slots = [
      { x: w * 0.2, label: '10s', loops: 1.2, lw: 3.6, col: '#966270' },
      { x: w * 0.5, label: '30s', loops: 2.1, lw: 2.4, col: '#6b5079' },
      { x: w * 0.8, label: '60s', loops: 3.0, lw: 1.8, col: '#2a2431' },
    ];
    slots.forEach((s, idx) => {
      ctx.fillStyle = '#5d5368';
      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(s.label, s.x, h * 0.86);
      ctx.textAlign = 'start';
      const seg = Math.max(0, Math.min(1, (p - idx * 0.32) * 3.1));
      if (seg <= 0) return;
      activeStep = idx;
      const pts: Array<[number, number]> = [];
      const count = Math.floor(60 * s.loops);
      for (let i = 0; i < count; i++) {
        const u = i / (count - 1);
        const a = u * Math.PI * 2 * s.loops;
        pts.push([
          s.x + Math.cos(a) * (34 + noise1D(i * 0.2, idx) * 6),
          h * 0.45 + Math.sin(a) * (50 + noise1D(i * 0.2, idx + 8) * 7),
        ]);
      }
      const end = drawOrganicStroke(ctx, pts, seg, {
        color: s.col,
        width: s.lw,
        alpha: 0.8,
        texture: 'graphite',
        seed: idx * 6,
        wobble: 1.2,
      });
      if (seg < 1) [cx, cy] = end;
    });
  } else if (kind === 'wc-wet-on-wet') {
    const rBase = Math.min(w, h) * 0.38 * Math.min(1, p * 3.1);
    drawOrganicBlob(ctx, w * 0.5, h * 0.5, rBase * 1.15, rBase * 0.92, 2, 'rgba(182, 206, 224, 0.42)', 'rgba(162, 188, 210, 0.2)');
    activeStep = p < 0.3 ? 0 : p < 0.7 ? 1 : 2;
    const blooms = [
      { x: w * 0.38, y: h * 0.44, r: 94, rgb: '107, 80, 121', start: 0.22, seed: 4 },
      { x: w * 0.58, y: h * 0.52, r: 108, rgb: '104, 137, 163', start: 0.4, seed: 11 },
      { x: w * 0.48, y: h * 0.62, r: 80, rgb: '150, 98, 112', start: 0.58, seed: 18 },
    ];
    blooms.forEach((b) => {
      const bp = Math.max(0, Math.min(1, (p - b.start) / 0.42));
      if (bp <= 0) return;
      const rad = b.r * Math.pow(bp, 0.65);
      // Soft ragged multi-ring pigment feathering with capillary edge darkening!
      drawOrganicBlob(ctx, b.x, b.y, rad * 1.08, rad * 0.92, b.seed, `rgba(${b.rgb}, ${0.22 * bp})`, `rgba(${b.rgb}, ${0.24 * bp})`);
      drawOrganicBlob(ctx, b.x + 8, b.y - 6, rad * 0.72, rad * 0.68, b.seed + 3, `rgba(${b.rgb}, ${0.2 * bp})`);
      if (bp < 0.65) { cx = b.x; cy = b.y; }
    });
  } else if (kind === 'wc-glaze') {
    const shapes = [
      { x: w * 0.34, y: h * 0.46, rx: 98, ry: 78, col: 'rgba(104, 137, 163, 0.42)', rim: 'rgba(72, 102, 128, 0.32)', start: 0, seed: 1 },
      { x: w * 0.51, y: h * 0.54, rx: 92, ry: 72, col: 'rgba(196, 132, 148, 0.38)', rim: 'rgba(148, 86, 102, 0.32)', start: 0.36, seed: 8 },
      { x: w * 0.64, y: h * 0.4, rx: 84, ry: 66, col: 'rgba(106, 146, 126, 0.36)', rim: 'rgba(70, 104, 88, 0.32)', start: 0.68, seed: 15 },
    ];
    shapes.forEach((s, idx) => {
      const sp = Math.max(0, Math.min(1, (p - s.start) * 3.2));
      if (sp <= 0) return;
      activeStep = idx;
      drawOrganicBlob(ctx, s.x, s.y, s.rx * sp, s.ry, s.seed, s.col, s.rim);
      if (sp < 1) { cx = s.x + s.rx * sp * 0.6; cy = s.y; }
    });
  } else if (kind === 'wc-graded-wash') {
    const bands = 9;
    for (let i = 0; i < bands; i++) {
      const seg = Math.max(0, Math.min(1, (p - i / bands) * bands));
      if (seg <= 0) continue;
      const intensity = Math.max(0.05, 0.72 * (1 - i / (bands - 0.2)));
      const y = h * 0.16 + i * ((h * 0.7) / bands);
      const pts = makeHumanLine(w * 0.15, y, w * 0.85, y + (hash(i) - 0.5) * 3, i * 4, 2.2, 1.1);
      const end = drawOrganicStroke(ctx, pts, seg, {
        color: '#6b5079',
        width: 34,
        alpha: intensity,
        texture: 'watercolor',
        seed: i * 5,
        wobble: 1.9,
        bristles: 9,
      });
      if (seg < 1) [cx, cy] = end;
    }
    activeStep = p < 0.25 ? 0 : p < 0.65 ? 1 : 2;
  } else if (kind === 'wc-drybrush') {
    const rows = 5;
    for (let r = 0; r < rows; r++) {
      const seg = Math.max(0, Math.min(1, (p - r * 0.18) * 3.5));
      if (seg <= 0) continue;
      const y = h * (0.2 + r * 0.145);
      const maxX = w * (0.14 + seg * 0.72);
      for (let x = w * 0.14; x < maxX; x += 3.5) {
        if (hash(x * 0.17 + r * 19) > 0.42) {
          ctx.fillStyle = `rgba(77, 109, 96, ${0.28 + hash(x + r) * 0.46})`;
          ctx.fillRect(x, y + noise1D(x * 0.08, r) * 6, 2.8 + hash(x) * 6, 3 + hash(r + x) * 10);
        }
      }
      if (seg < 1) { cx = maxX; cy = y + 4; }
    }
    activeStep = p < 0.3 ? 0 : p < 0.6 ? 1 : 2;
  } else if (kind === 'ac-opaque-layer') {
    drawOrganicBlob(ctx, w * 0.5, h * 0.5, w * 0.4, h * 0.39, 3, '#332b3d');
    activeStep = 0;
    if (p > 0.25) {
      activeStep = 1;
      const s2 = Math.min(1, (p - 0.25) * 2.8);
      for (let i = 0; i < Math.floor(8 * s2); i++) {
        const x1 = w * (0.22 + i * 0.068);
        const y1 = h * (0.52 + (hash(i) - 0.5) * 0.2);
        const end = drawOrganicStroke(ctx, makeHumanLine(x1, y1 + 14, x1 + 38, y1 - 12, i, 3, 1.2), 1, {
          color: i % 2 === 0 ? '#7f6c92' : '#638679',
          width: 24,
          alpha: 0.9,
          texture: 'acrylic',
          seed: i,
          wobble: 1.5,
        });
        [cx, cy] = end;
      }
    }
    if (p > 0.64) {
      activeStep = 2;
      const s3 = Math.min(1, (p - 0.64) * 3);
      for (let i = 0; i < Math.floor(6 * s3); i++) {
        const x1 = w * (0.28 + i * 0.082);
        const y1 = h * (0.4 + (hash(i + 12) - 0.5) * 0.14);
        const end = drawOrganicStroke(ctx, makeHumanLine(x1, y1 + 6, x1 + 34, y1 - 8, i + 20, 2.5, 1), 1, {
          color: i % 2 === 0 ? '#f4e9d6' : '#e8cbd4',
          width: 14,
          alpha: 0.95,
          texture: 'acrylic',
          seed: i + 30,
          wobble: 1.1,
        });
        [cx, cy] = end;
      }
    }
  } else if (kind === 'ac-impasto') {
    const slabs = 11;
    const shown = Math.floor(slabs * p);
    const colors = ['#d9b6c1', '#a9c1d4', '#b8aad0', '#efe1c4', '#9eb8a7'];
    for (let i = 0; i < shown; i++) {
      const sx = w * (0.17 + (i % 5) * 0.135) + (hash(i * 3) - 0.5) * 14;
      const sy = h * (0.32 + Math.floor(i / 5) * 0.21) + (hash(i * 5) - 0.5) * 10;
      const ang = (hash(i) - 0.5) * 0.5;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgba(42, 36, 49, 0.22)';
      ctx.beginPath();
      ctx.moveTo(-4, 3);
      ctx.lineTo(64, 6);
      ctx.lineTo(68, 28);
      ctx.lineTo(-2, 24);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(62, 2 + noise1D(i, 2) * 3);
      ctx.lineTo(66, 22);
      ctx.lineTo(2, 20 + noise1D(i, 8) * 3);
      ctx.closePath();
      ctx.fill();
      // Textured knife drag ridges + sheen
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(3, 4);
      ctx.lineTo(60, 5);
      ctx.moveTo(6, 11);
      ctx.lineTo(54, 13);
      ctx.stroke();
      ctx.restore();
      cx = sx + 54; cy = sy + 12;
    }
    activeStep = p < 0.3 ? 0 : p < 0.7 ? 1 : 2;
  } else if (kind === 'ac-scumble') {
    drawOrganicBlob(ctx, w * 0.5, h * 0.5, w * 0.39, h * 0.37, 7, '#352e41');
    const puffs = 56;
    for (let i = 0; i < Math.floor(puffs * p); i++) {
      const x = w * (0.2 + hash(i) * 0.6);
      const y = h * (0.26 + hash(i + 30) * 0.48);
      drawOrganicBlob(
        ctx,
        x,
        y,
        16 + hash(i + 7) * 26,
        14 + hash(i + 9) * 20,
        i,
        i % 3 === 0 ? 'rgba(235, 226, 240, 0.12)' : 'rgba(218, 228, 236, 0.1)'
      );
      if (i === Math.floor(puffs * p) - 1) { cx = x; cy = y; }
    }
    activeStep = p < 0.25 ? 0 : p < 0.6 ? 1 : 2;
  } else if (kind === 'ac-blend') {
    for (let r = 0; r < 8; r++) {
      const y = h * (0.22 + r * 0.08);
      drawOrganicStroke(ctx, makeHumanLine(w * 0.14, y, w * 0.52, y, r, 3, 1.5), 1, { color: '#6889a3', width: 26, alpha: 0.9, texture: 'acrylic', seed: r });
      drawOrganicStroke(ctx, makeHumanLine(w * 0.48, y, w * 0.86, y, r + 20, 3, 1.5), 1, { color: '#d9b6c1', width: 26, alpha: 0.9, texture: 'acrylic', seed: r + 20 });
    }
    if (p > 0.2) {
      activeStep = p < 0.55 ? 1 : 2;
      const bp = Math.min(1, (p - 0.2) / 0.8);
      const count = Math.floor(18 * bp);
      for (let i = 0; i < count; i++) {
        const y = h * 0.22 + (i / 18) * h * 0.56;
        const pts = makeHumanLine(w * 0.42, y - 14, w * 0.58, y + 14, i * 4, 2.5, 1);
        const end = drawOrganicStroke(ctx, pts, 1, { color: '#b3a3c7', width: 22, alpha: 0.48, texture: 'acrylic', seed: i });
        [cx, cy] = end;
      }
    }
  } else if (kind === 'go-flat-matte') {
    const passes = 6;
    const bw = (w * 0.68) / passes;
    for (let i = 0; i < passes; i++) {
      const seg = Math.max(0, Math.min(1, (p - i / passes) * passes));
      if (seg <= 0) continue;
      const x = w * 0.16 + i * bw + bw * 0.5;
      const end = drawOrganicStroke(ctx, makeHumanLine(x, h * 0.18, x, h * 0.82, i * 6, 1.8, 0.8), seg, {
        color: '#6b5079',
        width: bw * 0.92,
        alpha: 0.95,
        texture: 'gouache',
        seed: i * 9,
        wobble: 1.1,
        bristles: 8,
      });
      if (seg < 1) [cx, cy] = end;
    }
    activeStep = p < 0.25 ? 0 : p < 0.75 ? 1 : 2;
  } else if (kind === 'go-light-over-dark') {
    drawOrganicBlob(ctx, w * 0.5, h * 0.5, w * 0.4, h * 0.39, 5, '#2d2538');
    activeStep = p < 0.25 ? 0 : p < 0.6 ? 1 : 2;
    const marks = [
      { x1: w * 0.24, y1: h * 0.44, x2: w * 0.36, y2: h * 0.39, col: '#f6efe4', lw: 16 },
      { x1: w * 0.46, y1: h * 0.38, x2: w * 0.55, y2: h * 0.32, col: '#e8c7d2', lw: 20 },
      { x1: w * 0.61, y1: h * 0.54, x2: w * 0.74, y2: h * 0.57, col: '#efe1c4', lw: 14 },
      { x1: w * 0.34, y1: h * 0.64, x2: w * 0.44, y2: h * 0.61, col: '#c7ddd3', lw: 12 },
    ];
    marks.forEach((m, i) => {
      const seg = Math.max(0, Math.min(1, (p - 0.2 - i * 0.16) * 4));
      if (seg <= 0) return;
      const end = drawOrganicStroke(ctx, makeHumanLine(m.x1, m.y1, m.x2, m.y2, i * 11, 2.5, 1), seg, {
        color: m.col,
        width: m.lw,
        alpha: 0.96,
        texture: 'gouache',
        seed: i * 5,
        wobble: 1.0,
      });
      if (seg < 1) [cx, cy] = end;
    });
  } else if (kind === 'go-consistency') {
    const swatches = [
      { x: w * 0.14, label: 'Tea (wash)', alpha: 0.24, tex: 'watercolor' as TextureKind },
      { x: w * 0.41, label: 'Milk (cream)', alpha: 0.64, tex: 'gouache' as TextureKind },
      { x: w * 0.68, label: 'Butter (opaque)', alpha: 0.98, tex: 'gouache' as TextureKind },
    ];
    swatches.forEach((sw, i) => {
      drawOrganicStroke(ctx, makeHumanLine(sw.x - 6, h * 0.46, sw.x + w * 0.21, h * 0.46, i, 1.4, 0.8), 1, {
        color: '#2a2431',
        width: 2.2,
        alpha: 0.62,
        texture: 'graphite',
        taper: false,
      });
      const seg = Math.max(0, Math.min(1, (p - i * 0.3) * 3.2));
      if (seg > 0) {
        activeStep = i;
        const end = drawOrganicStroke(
          ctx,
          makeHumanLine(sw.x, h * 0.46, sw.x + w * 0.2, h * 0.46, i + 10, 2, 1.2),
          seg,
          { color: '#4d6d60', width: 96, alpha: sw.alpha, texture: sw.tex, seed: i * 3, wobble: 1.6, bristles: 10 }
        );
        if (seg < 1) [cx, cy] = end;
      }
      ctx.fillStyle = '#5d5368';
      ctx.font = '12px "Hanken Grotesk", sans-serif';
      ctx.fillText(sw.label, sw.x, h * 0.8);
    });
  } else if (kind === 'go-rewet-edge') {
    drawOrganicStroke(ctx, makeHumanLine(w * 0.24, h * 0.5, w * 0.5, h * 0.5, 4, 2, 1), 1, {
      color: '#966270',
      width: 112,
      alpha: 0.95,
      texture: 'gouache',
      seed: 2,
      wobble: 1.2,
      bristles: 10,
    });
    activeStep = p < 0.3 ? 0 : p < 0.6 ? 1 : 2;
    if (p > 0.32) {
      const sp = Math.min(1, (p - 0.32) / 0.68);
      for (let i = 0; i < 6; i++) {
        drawOrganicBlob(
          ctx,
          w * (0.54 + sp * 0.16 * hash(i)),
          h * (0.28 + i * 0.088),
          28 * sp,
          24,
          i + 5,
          `rgba(150, 98, 112, ${0.22 * (1 - sp * 0.4)})`
        );
      }
      cx = w * 0.54 + sp * w * 0.14;
      cy = h * 0.5 + Math.sin(sp * Math.PI * 5) * 42;
    }
    ctx.fillStyle = '#5d5368';
    ctx.font = 'italic 14px "Cormorant Garamond", serif';
    ctx.fillText('crisp focal edge', w * 0.22, h * 0.85);
    ctx.fillText('melted damp edge', w * 0.54, h * 0.85);
  } else if (kind === 'gr-broad-side') {
    const strokes = 22;
    for (let i = 0; i < Math.floor(strokes * p); i++) {
      const u = i / (strokes - 1);
      const x = w * (0.14 + u * 0.68);
      const pts = makeHumanLine(x - 18, h * 0.72, x + 18, h * 0.28, i * 4, 2.2, 1.4);
      const end = drawOrganicStroke(ctx, pts, 1, {
        color: '#342e3b',
        width: 24,
        alpha: 0.1 + u * 0.34,
        texture: 'graphite',
        seed: i * 3,
        wobble: 1.6,
      });
      [cx, cy] = end;
    }
    activeStep = p < 0.3 ? 0 : p < 0.7 ? 1 : 2;
  } else if (kind === 'ink-stippling') {
    const dots = 300;
    const shown = Math.floor(dots * p);
    for (let i = 0; i < shown; i++) {
      const t = Math.pow(hash(i * 1.3), 1.65);
      const x = w * (0.15 + t * 0.7) + (hash(i * 3.9) - 0.5) * 6;
      const y = h * (0.2 + hash(i + 50) * 0.6);
      ctx.fillStyle = `rgba(38, 32, 46, ${0.65 + hash(i + 7) * 0.33})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.2 + hash(i + 9) * 1.05, 0, Math.PI * 2);
      ctx.fill();
      if (i === shown - 1) { cx = x; cy = y; }
    }
    activeStep = p < 0.3 ? 0 : p < 0.7 ? 1 : 2;
  } else if (kind === 'ink-scumble') {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 290; i++) {
      const u = i / 289;
      const r = 9 + (1 - u) * 26 + noise1D(i * 0.35, 3) * 6;
      const ang = i * 0.46 + noise1D(i * 0.18, 9) * 0.4;
      pts.push([
        w * (0.18 + u * 0.64) + Math.cos(ang) * r,
        h * 0.5 + Math.sin(ang * 1.15) * (r * 1.35) + Math.sin(u * 6) * 26,
      ]);
    }
    const end = drawOrganicStroke(ctx, pts, p, {
      color: '#2a2431',
      width: 1.5,
      alpha: 0.82,
      texture: 'ink',
      seed: 17,
      wobble: 1.05,
    });
    [cx, cy] = end;
    activeStep = p < 0.3 ? 0 : p < 0.7 ? 1 : 2;
  }

  ctx.restore();

  if (!ghostOnly && cx > -10 && cy > -10) {
    drawCursor(ctx, cx, cy, cursorGhost);
  }
  return activeStep;
}

export function GuidedWarmupsTool() {
  const [category, setCategory] = useState<WarmupCategory>('warmups');
  const [mediumFilter, setMediumFilter] = useState<'all' | MediumKind>('all');
  const [selectedId, setSelectedId] = useState<string>(GUIDED_EXERCISES[0].id);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [mode, setMode] = useState<'watch' | 'trace'>('watch');
  const [toolKind, setToolKind] = useState<'draw' | 'erase'>('draw');
  const [activeStep, setActiveStep] = useState(0);
  const [timerLeft, setTimerLeft] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);

  const [doneIds, setDoneIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_DONE);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DONE, JSON.stringify(doneIds));
    } catch {
      // ignore
    }
  }, [doneIds]);

  const filteredList = useMemo(() => {
    return GUIDED_EXERCISES.filter((ex) => {
      if (ex.category !== category) return false;
      if (category === 'mediums' && mediumFilter !== 'all' && ex.medium !== mediumFilter) {
        return false;
      }
      return true;
    });
  }, [category, mediumFilter]);

  const active: GuidedExercise =
    filteredList.find((e) => e.id === selectedId) ?? filteredList[0] ?? GUIDED_EXERCISES[0];

  useEffect(() => {
    if (!filteredList.some((e) => e.id === selectedId) && filteredList.length > 0) {
      setSelectedId(filteredList[0].id);
    }
  }, [filteredList, selectedId]);

  const demoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const paperCacheRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(0);
  const lastStepRef = useRef(-1);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  const clearDrawing = useCallback(() => {
    const dc = drawCanvasRef.current;
    if (!dc) return;
    const ctx = dc.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, dc.width, dc.height);
  }, []);

  useEffect(() => {
    progressRef.current = 0;
    lastStepRef.current = -1;
    setActiveStep(0);
    setTimerRunning(false);
    setTimerLeft(null);
    clearDrawing();
  }, [active.id, clearDrawing]);

  useEffect(() => {
    const canvas = demoCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 640;
    const h = 360;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!paperCacheRef.current) {
      paperCacheRef.current = createPaperCanvas(w, h);
    }
    const paper = paperCacheRef.current;

    if (mode === 'trace') {
      ctx.drawImage(paper, 0, 0, w, h);
      renderDemoFrame(ctx, active.animation, w, h, 1, true);
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();
    const cycleMs = 4800;

    const tick = (now: number) => {
      const dt = now - lastTs;
      lastTs = now;
      if (playing) {
        progressRef.current += (dt * speed) / cycleMs;
        if (progressRef.current > 1.2) progressRef.current = 0;
      }
      const p = Math.min(1, progressRef.current);
      ctx.drawImage(paper, 0, 0, w, h);
      const step = renderDemoFrame(ctx, active.animation, w, h, p, false);
      if (step !== lastStepRef.current) {
        lastStepRef.current = step;
        setActiveStep(step);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active.animation, playing, speed, mode]);

  useEffect(() => {
    if (!timerRunning || timerLeft === null) return;
    if (timerLeft <= 0) {
      setTimerRunning(false);
      playGentleChime();
      return;
    }
    const id = setInterval(() => {
      setTimerLeft((t) => (t === null ? null : Math.max(0, t - 1)));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, timerLeft]);

  const getLocalPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = e.currentTarget.width / rect.width;
    const scaleY = e.currentTarget.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  // Interactive drawing pad also uses toothy organic grain!
  const stampUserMark = (
    ctx: CanvasRenderingContext2D,
    from: { x: number; y: number },
    to: { x: number; y: number },
    pressure: number
  ) => {
    ctx.save();
    if (toolKind === 'erase') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 34;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    } else {
      const dist = Math.hypot(to.x - from.x, to.y - from.y);
      const steps = Math.max(1, Math.ceil(dist / 2));
      const baseSize = active.brushPreset.size * (pressure > 0 ? 0.55 + pressure : 1);
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const x = from.x + (to.x - from.x) * u;
        const y = from.y + (to.y - from.y) * u;
        for (let k = 0; k < 3; k++) {
          const jx = (Math.random() - 0.5) * baseSize * 0.7;
          const jy = (Math.random() - 0.5) * baseSize * 0.7;
          ctx.fillStyle = hexRgba(active.brushPreset.color, active.brushPreset.alpha * (0.4 + Math.random() * 0.45));
          ctx.beginPath();
          ctx.arc(x + jx, y + jy, Math.max(0.6, baseSize * (0.3 + Math.random() * 0.3)), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getLocalPt(e);
    lastPtRef.current = pt;
    const ctx = e.currentTarget.getContext('2d');
    if (ctx) stampUserMark(ctx, pt, pt, e.pressure);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPtRef.current) return;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    const pt = getLocalPt(e);
    stampUserMark(ctx, lastPtRef.current, pt, e.pressure);
    lastPtRef.current = pt;
  };

  const onPointerUp = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  const toggleDone = (id: string) => {
    setDoneIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const startTimer = (sec: number) => {
    setTimerLeft(sec);
    setTimerRunning(true);
  };

  const isDone = doneIds.includes(active.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
        <div className="flex flex-wrap items-center gap-5">
          {WARMUP_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`cursor-pointer border-b-2 pb-1 text-[13px] transition-colors ${
                category === cat.id
                  ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                  : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <span className="font-mono-meta text-[12px] tabular-nums text-[var(--ink-muted)]">
          {doneIds.length} / {GUIDED_EXERCISES.length} practiced
        </span>
      </div>

      {category === 'mediums' && (
        <div className="flex flex-wrap items-center gap-3 text-[12px]">
          {MEDIUM_FILTERS.map((mf) => (
            <button
              key={mf.id}
              type="button"
              onClick={() => setMediumFilter(mf.id)}
              className={`cursor-pointer border-b pb-0.5 transition-colors ${
                mediumFilter === mf.id
                  ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                  : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {mf.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {filteredList.map((ex) => {
          const selected = ex.id === active.id;
          const practiced = doneIds.includes(ex.id);
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => setSelectedId(ex.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border px-3 py-1.5 text-[12px] transition-colors ${
                selected
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--ink)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
              }`}
            >
              {practiced && <Check className="h-3 w-3 text-sage-ink" />}
              <span>{ex.title}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(320px,1.45fr)_1fr]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
            <div className="inline-flex overflow-hidden rounded-[3px] border border-[var(--border-strong)]">
              <button
                type="button"
                onClick={() => setMode('watch')}
                className={`cursor-pointer px-3 py-1 font-medium transition-colors ${
                  mode === 'watch'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                Watch movement
              </button>
              <button
                type="button"
                onClick={() => setMode('trace')}
                className={`cursor-pointer border-l border-[var(--border-strong)] px-3 py-1 font-medium transition-colors ${
                  mode === 'trace'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                Trace &amp; try
              </button>
            </div>

            {mode === 'watch' ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Pause animation' : 'Play animation'}
                  className="flex h-7 cursor-pointer items-center gap-1 rounded-[3px] border border-[var(--border-strong)] px-2.5 text-[12px] text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  <span>{playing ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    progressRef.current = 0;
                    setPlaying(true);
                  }}
                  aria-label="Replay movement"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[3px] border border-[var(--border-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
                <div className="flex items-center gap-1.5 pl-1">
                  {([0.5, 1, 1.5] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSpeed(s)}
                      className={`font-mono-meta cursor-pointer border-b pb-0.5 text-[11px] tabular-nums ${
                        speed === s
                          ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                          : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {s}×
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setToolKind('draw')}
                  className={`flex h-7 cursor-pointer items-center gap-1 rounded-[3px] border px-2.5 ${
                    toolKind === 'draw'
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]'
                      : 'border-[var(--border)] text-[var(--ink-secondary)]'
                  }`}
                >
                  <PenTool className="h-3 w-3" />
                  <span>Brush</span>
                </button>
                <button
                  type="button"
                  onClick={() => setToolKind('erase')}
                  className={`flex h-7 cursor-pointer items-center gap-1 rounded-[3px] border px-2.5 ${
                    toolKind === 'erase'
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]'
                      : 'border-[var(--border)] text-[var(--ink-secondary)]'
                  }`}
                >
                  <Eraser className="h-3 w-3" />
                  <span>Erase</span>
                </button>
                <button
                  type="button"
                  onClick={clearDrawing}
                  className="cursor-pointer border-b border-transparent px-1 text-[12px] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          <div className="reg-marks relative aspect-[16/9] w-full overflow-hidden rounded-[4px] border border-[var(--border-strong)] bg-[#f4efe5]">
            <canvas
              ref={demoCanvasRef}
              className="block h-full w-full"
              aria-label={`Animated hand-drawn demonstration of ${active.title}`}
            />
            <canvas
              ref={drawCanvasRef}
              width={640}
              height={360}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              className={`absolute inset-0 h-full w-full touch-none ${
                mode === 'trace' ? 'cursor-crosshair pointer-events-auto' : 'pointer-events-none'
              }`}
              aria-label={`Practice canvas for ${active.title}`}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12px]">
            <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
              <Timer className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>Practice timer:</span>
              {[
                { label: '30s', sec: 30 },
                { label: '1m', sec: 60 },
                { label: '2m', sec: 120 },
                { label: '3m', sec: 180 },
              ].map((t) => (
                <button
                  key={t.sec}
                  type="button"
                  onClick={() => startTimer(t.sec)}
                  className="font-mono-meta cursor-pointer border-b border-transparent pb-0.5 tabular-nums hover:border-[var(--accent)] hover:text-[var(--ink)]"
                >
                  {t.label}
                </button>
              ))}
            </div>

            {timerLeft !== null && (
              <div className="flex items-center gap-2">
                <span className="font-mono-meta text-[14px] font-medium tabular-nums text-[var(--accent)]">
                  {timerLeft === 0
                    ? 'Done!'
                    : `${Math.floor(timerLeft / 60)}:${String(timerLeft % 60).padStart(2, '0')}`}
                </span>
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="cursor-pointer border-b border-[var(--border-strong)] text-[12px] text-[var(--ink-secondary)]"
                >
                  {timerRunning ? 'Pause' : timerLeft === 0 ? 'Restart' : 'Resume'}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-5">
          <div className="border-b border-[var(--border)] pb-4">
            <span className="text-[12px] font-medium text-[var(--accent)]">
              {active.mediumLabel}
            </span>
            <h3 className="font-serif-display mt-0.5 text-balance text-[26px] leading-[1.2] text-[var(--ink)]">
              {active.title}
            </h3>
            <p className="mt-2 text-pretty text-[14px] leading-[1.55] text-[var(--ink-secondary)]">
              {active.summary}
            </p>
          </div>

          <div className="border-l-2 border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-3">
            <span className="block text-[12px] font-medium text-[var(--accent)]">
              What to feel
            </span>
            <p className="mt-0.5 text-[13px] leading-[1.5] text-[var(--ink)]">
              {active.feelCue}
            </p>
          </div>

          <div>
            <span className="mb-2 block text-[12px] font-medium text-[var(--ink-muted)]">
              Movement sequence
            </span>
            <ol className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
              {active.steps.map((stepText, idx) => {
                const isLive = mode === 'watch' && activeStep === idx;
                return (
                  <li
                    key={stepText}
                    className={`flex gap-3 py-2.5 text-[13px] leading-[1.5] transition-colors ${
                      isLive
                        ? 'bg-[var(--accent-soft)]/70 px-2.5 -mx-2.5 font-medium text-[var(--ink)]'
                        : 'text-[var(--ink-secondary)]'
                    }`}
                  >
                    <span className="font-mono-meta shrink-0 text-[12px] tabular-nums text-[var(--accent)]">
                      0{idx + 1}
                    </span>
                    <span>{stepText}</span>
                  </li>
                );
              })}
            </ol>
          </div>

          <p className="text-[12.5px] leading-[1.5] text-[var(--ink-secondary)]">
            <span className="font-medium text-[var(--ink)]">Common trap: </span>
            {active.trap}
          </p>

          <button
            type="button"
            onClick={() => toggleDone(active.id)}
            className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[3px] py-2 text-[12.5px] font-medium transition-colors ${
              isDone
                ? 'border border-sage bg-sage-soft text-sage-ink'
                : 'bg-[var(--ink)] text-[var(--bg)] hover:opacity-90'
            }`}
          >
            <Check className="h-3.5 w-3.5" />
            <span>{isDone ? 'Practiced' : 'Mark as practiced'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
