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

// Deterministic pseudo-random helper so animations look organic & never flicker frame-to-frame
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Draw live brush/nib cursor indicator so the user sees exact hand movement
function drawCursor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  ghost = false
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, ghost ? 11 : 7, 0, Math.PI * 2);
  ctx.fillStyle = ghost ? 'rgba(107, 80, 121, 0.16)' : 'rgba(107, 80, 121, 0.25)';
  ctx.fill();
  ctx.strokeStyle = ghost ? 'rgba(107, 80, 121, 0.5)' : '#6b5079';
  ctx.lineWidth = ghost ? 1.2 : 1.8;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x, y, ghost ? 2.2 : 2.6, 0, Math.PI * 2);
  ctx.fillStyle = ghost ? 'rgba(107, 80, 121, 0.55)' : '#2a2431';
  ctx.fill();
  ctx.restore();
}

// Subtle warm woven canvas background inside the live practice stage
function paintPaperBase(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#f8f5f0';
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.strokeStyle = 'rgba(74, 62, 86, 0.032)';
  ctx.lineWidth = 1;
  for (let y = 0; y < h; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Renders one frame of a live procedural movement / technique demo.
 * `p` runs from `0` to `1` representing normalized animation progress.
 */
function renderDemoFrame(
  ctx: CanvasRenderingContext2D,
  kind: AnimationKind,
  w: number,
  h: number,
  p: number,
  ghostOnly = false
): number {
  const alphaMul = ghostOnly ? 0.28 : 1;
  ctx.save();
  ctx.globalAlpha = alphaMul;

  let activeStep = 0;
  let cx = -100;
  let cy = -100;
  let cursorGhost = false;

  const drawCurvePartial = (
    pts: Array<[number, number]>,
    frac: number,
    stroke: string,
    lw: number,
    lineCap: CanvasLineCap = 'round',
    dash: number[] = []
  ) => {
    const count = Math.max(2, Math.floor(pts.length * Math.min(1, Math.max(0, frac))));
    if (frac <= 0) return pts[0];
    ctx.save();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineCap = lineCap;
    ctx.lineJoin = 'round';
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < count; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
    ctx.restore();
    return pts[count - 1];
  };

  if (kind === 'ghosted-lines') {
    const pairs: Array<[number, number, number, number]> = [
      [w * 0.14, h * 0.28, w * 0.84, h * 0.24],
      [w * 0.16, h * 0.54, w * 0.86, h * 0.56],
      [w * 0.18, h * 0.78, w * 0.82, h * 0.74],
    ];
    pairs.forEach(([x1, y1, x2, y2], idx) => {
      const segStart = idx / 3;
      const seg = Math.max(0, Math.min(1, (p - segStart) * 3));
      // Dots always subtly show once segment begins
      if (seg > 0.02 || idx === 0) {
        ctx.fillStyle = '#6b5079';
        ctx.beginPath();
        ctx.arc(x1, y1, 3.2, 0, Math.PI * 2);
        ctx.arc(x2, y2, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (seg > 0 && seg < 0.65) {
        // Ghosting hovering twice
        const sub = (seg / 0.65) * 2;
        const t = sub <= 1 ? sub : 2 - sub;
        activeStep = 1;
        cx = x1 + (x2 - x1) * t;
        cy = y1 + (y2 - y1) * t - 5 * Math.sin(t * Math.PI);
        cursorGhost = true;
        ctx.save();
        ctx.strokeStyle = 'rgba(107, 80, 121, 0.35)';
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      } else if (seg >= 0.65) {
        const drawT = Math.min(1, (seg - 0.65) / 0.35);
        activeStep = 2;
        ctx.save();
        ctx.strokeStyle = '#2a2431';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + (x2 - x1) * drawT, y1 + (y2 - y1) * drawT);
        ctx.stroke();
        ctx.restore();
        if (seg < 1) {
          cx = x1 + (x2 - x1) * drawT;
          cy = y1 + (y2 - y1) * drawT;
        }
      } else if (idx === 0) {
        activeStep = 0;
      }
    });
  } else if (kind === 'ellipses') {
    const centers = [
      [w * 0.28, h * 0.5, w * 0.17, h * 0.24, -0.18],
      [w * 0.67, h * 0.5, w * 0.2, h * 0.16, 0.2],
    ];
    centers.forEach(([ox, oy, rx, ry, rot], idx) => {
      const seg = Math.max(0, Math.min(1, (p - idx * 0.5) * 2));
      if (seg <= 0) return;
      const totalPts = 180;
      const laps = 2.6;
      const maxI = Math.floor(totalPts * seg);
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(rot);
      ctx.beginPath();
      for (let i = 0; i <= maxI; i++) {
        const t = (i / totalPts) * Math.PI * 2 * laps;
        const wobble = 1 + 0.03 * Math.sin(t * 2 + idx);
        const x = Math.cos(t) * rx * wobble;
        const y = Math.sin(t) * ry * wobble;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(42, 36, 49, 0.62)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
      if (seg < 1) {
        activeStep = seg < 0.25 ? 0 : seg < 0.8 ? 1 : 2;
        const t = seg * Math.PI * 2 * laps;
        const lx = Math.cos(t) * rx;
        const ly = Math.sin(t) * ry;
        cx = ox + lx * Math.cos(rot) - ly * Math.sin(rot);
        cy = oy + lx * Math.sin(rot) + ly * Math.cos(rot);
      }
    });
  } else if (kind === 'scribble-loops') {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 240; i++) {
      const u = i / 239;
      const x = w * 0.1 + u * w * 0.8 + Math.sin(u * Math.PI * 8) * 18;
      const y = h * 0.5 + Math.sin(u * Math.PI * 10) * h * 0.26 * (0.7 + 0.35 * Math.sin(u * 4));
      pts.push([x, y]);
    }
    const end = drawCurvePartial(pts, p, 'rgba(107, 80, 121, 0.68)', 2.4);
    [cx, cy] = end;
    activeStep = p < 0.3 ? 0 : p < 0.72 ? 1 : 2;
  } else if (kind === 'line-weight') {
    const segs = 120;
    const maxI = Math.floor(segs * p);
    for (let i = 1; i <= maxI; i++) {
      const t0 = (i - 1) / segs;
      const t1 = i / segs;
      const x0 = w * 0.12 + t0 * w * 0.76;
      const y0 = h * 0.54 - Math.sin(t0 * Math.PI * 1.35) * h * 0.24;
      const x1 = w * 0.12 + t1 * w * 0.76;
      const y1 = h * 0.54 - Math.sin(t1 * Math.PI * 1.35) * h * 0.24;
      const weight = 0.8 + Math.pow(Math.sin(t1 * Math.PI), 1.4) * 6.5;
      ctx.strokeStyle = '#2a2431';
      ctx.lineWidth = weight;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      cx = x1;
      cy = y1;
    }
    // Companion soft shadow hint line
    if (p > 0.2) {
      ctx.save();
      ctx.strokeStyle = 'rgba(150, 98, 112, 0.35)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(w * 0.28, h * 0.24);
      ctx.lineTo(w * 0.42, h * 0.36);
      ctx.stroke();
      ctx.fillStyle = '#966270';
      ctx.font = '11px "Hanken Grotesk", sans-serif';
      ctx.fillText('light side', w * 0.16, h * 0.22);
      ctx.fillText('shadow / overlap swell', w * 0.4, h * 0.72);
      ctx.restore();
    }
    activeStep = p < 0.3 ? 0 : p < 0.7 ? 1 : 2;
  } else if (kind === 'cross-contour') {
    const ox = w * 0.5;
    const oy = h * 0.5;
    const rx = Math.min(w, h) * 0.34;
    const ry = rx * 0.82;
    ctx.strokeStyle = 'rgba(42, 36, 49, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(ox, oy, rx, ry, -0.08, 0, Math.PI * 2 * Math.min(1, p * 4));
    ctx.stroke();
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
        const bend = Math.cos(f * Math.PI * 0.5) * 26;
        const pts: Array<[number, number]> = [];
        for (let i = 0; i <= 36; i++) {
          const u = i / 36;
          const x = ox - halfW + u * halfW * 2;
          const y = oy + yOff + Math.sin(u * Math.PI) * bend;
          pts.push([x, y]);
        }
        const end = drawCurvePartial(pts, frac, '#4d6d60', 1.2 + Math.cos(f) * 1.1);
        if (frac < 1) [cx, cy] = end;
      }
    }
  } else if (kind === 'hatching') {
    const bx = w * 0.16;
    const by = h * 0.22;
    const bw = w * 0.68;
    const bh = h * 0.56;
    ctx.strokeStyle = 'rgba(74, 62, 86, 0.22)';
    ctx.strokeRect(bx, by, bw, bh);
    // Pass 1: full parallel diagonals
    const count1 = 18;
    const p1 = Math.min(1, p * 2.4);
    for (let i = 0; i < Math.floor(count1 * p1); i++) {
      const x = bx + (i / (count1 - 1)) * bw;
      ctx.strokeStyle = 'rgba(42, 36, 49, 0.72)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x - 14, by + bh);
      ctx.lineTo(x + 14, by);
      ctx.stroke();
      if (p < 0.42) { cx = x + 14; cy = by; }
    }
    // Pass 2: cross-hatch on right 2/3
    if (p > 0.38) {
      activeStep = 1;
      const p2 = Math.min(1, (p - 0.38) * 2.8);
      const count2 = 13;
      for (let i = 0; i < Math.floor(count2 * p2); i++) {
        const x = bx + bw * 0.33 + (i / (count2 - 1)) * bw * 0.67;
        ctx.strokeStyle = 'rgba(42, 36, 49, 0.78)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(x - 16, by);
        ctx.lineTo(x + 16, by + bh);
        ctx.stroke();
        if (p < 0.74) { cx = x + 16; cy = by + bh; }
      }
    }
    // Pass 3: dense shadow core right 1/3
    if (p > 0.72) {
      activeStep = 2;
      const p3 = Math.min(1, (p - 0.72) * 3.6);
      const count3 = 10;
      for (let i = 0; i < Math.floor(count3 * p3); i++) {
        const y = by + (i / (count3 - 1)) * bh;
        ctx.strokeStyle = 'rgba(42, 36, 49, 0.85)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(bx + bw * 0.68, y);
        ctx.lineTo(bx + bw, y);
        ctx.stroke();
        cx = bx + bw; cy = y;
      }
    }
  } else if (kind === 'blind-contour') {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 200; i++) {
      const t = (i / 199) * Math.PI * 2;
      const wob = 1 + 0.14 * Math.sin(t * 5) + 0.09 * Math.cos(t * 11) + 0.06 * Math.sin(t * 17);
      const x = w * 0.5 + Math.cos(t) * w * 0.18 * wob + Math.sin(t * 3) * 28;
      const y = h * 0.5 + Math.sin(t) * h * 0.28 * wob + Math.cos(t * 4) * 14;
      pts.push([x, y]);
    }
    const end = drawCurvePartial(pts, p, '#6b5079', 2.2);
    [cx, cy] = end;
    activeStep = p < 0.35 ? 0 : p < 0.78 ? 1 : 2;
    ctx.save();
    ctx.fillStyle = '#6b5079';
    ctx.globalAlpha = alphaMul * (0.45 + 0.35 * Math.sin(p * Math.PI * 8));
    ctx.font = 'italic 14px "Cormorant Garamond", serif';
    ctx.fillText('eyes on your subject — do not peek', w * 0.5 - 92, h * 0.9);
    ctx.restore();
  } else if (kind === 'one-line') {
    // Graceful continuous-line botanical vase
    const pts: Array<[number, number]> = [];
    for (let i = 0; i <= 180; i++) {
      const t = i / 180;
      let x = w * 0.5;
      let y = h * 0.82;
      if (t < 0.25) {
        const u = t / 0.25;
        x = w * 0.42 + u * w * 0.16;
        y = h * 0.8 - Math.sin(u * Math.PI) * 6;
      } else if (t < 0.52) {
        const u = (t - 0.25) / 0.27;
        x = w * 0.58 + Math.sin(u * Math.PI) * w * 0.08 - u * w * 0.05;
        y = h * 0.8 - u * h * 0.36;
      } else if (t < 0.68) {
        const u = (t - 0.52) / 0.16;
        x = w * 0.53 - u * w * 0.12 + Math.sin(u * Math.PI * 2) * 5;
        y = h * 0.44 - Math.sin(u * Math.PI) * 14;
      } else if (t < 0.84) {
        // Stem + flower loop
        const u = (t - 0.68) / 0.16;
        const ang = u * Math.PI * 3.2;
        x = w * 0.47 + Math.sin(u * Math.PI) * 12 + Math.cos(ang) * 20;
        y = h * 0.36 - u * h * 0.16 + Math.sin(ang) * 16;
      } else {
        const u = (t - 0.84) / 0.16;
        x = w * 0.41 - Math.sin(u * Math.PI) * w * 0.07;
        y = h * 0.44 + u * h * 0.36;
      }
      pts.push([x, y]);
    }
    const end = drawCurvePartial(pts, p, '#2a2431', 2.2);
    [cx, cy] = end;
    activeStep = p < 0.25 ? 0 : p < 0.78 ? 1 : 2;
  } else if (kind === 'non-dominant') {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 160; i++) {
      const t = (i / 159) * Math.PI * 2;
      const jitter = (hash(i) - 0.5) * 10;
      const x = w * 0.48 + Math.cos(t) * w * 0.16 + jitter;
      const y = h * 0.52 + Math.sin(t) * h * 0.22 + (hash(i + 44) - 0.5) * 9;
      pts.push([x, y]);
    }
    const end = drawCurvePartial(pts, p, '#966270', 2.8);
    [cx, cy] = end;
    // Playful handle wobble
    if (p > 0.65) {
      const hPts: Array<[number, number]> = [];
      for (let i = 0; i < 36; i++) {
        const u = i / 35;
        hPts.push([
          w * 0.63 + Math.sin(u * Math.PI) * 42 + (hash(i + 99) - 0.5) * 7,
          h * 0.41 + u * h * 0.22 + (hash(i + 15) - 0.5) * 6,
        ]);
      }
      const end2 = drawCurvePartial(hPts, (p - 0.65) / 0.35, '#966270', 2.8);
      [cx, cy] = end2;
    }
    activeStep = p < 0.3 ? 0 : p < 0.75 ? 1 : 2;
  } else if (kind === 'messy-page') {
    const strokes: Array<{ pts: Array<[number, number]>; col: string; lw: number }> = [
      { pts: [[w * 0.08, h * 0.14], [w * 0.45, h * 0.52], [w * 0.9, h * 0.86]], col: 'rgba(77, 109, 96, 0.38)', lw: 10 },
      { pts: [[w * 0.88, h * 0.16], [w * 0.52, h * 0.44], [w * 0.14, h * 0.84]], col: 'rgba(150, 98, 112, 0.32)', lw: 12 },
      {
        pts: Array.from({ length: 70 }, (_, i) => {
          const u = i / 69;
          return [w * 0.2 + u * w * 0.6, h * 0.45 + Math.sin(u * Math.PI * 5) * h * 0.2] as [number, number];
        }),
        col: 'rgba(107, 80, 121, 0.5)',
        lw: 3.5,
      },
    ];
    strokes.forEach((s, idx) => {
      const seg = Math.max(0, Math.min(1, (p - idx * 0.28) * 3));
      if (seg <= 0) return;
      const end = drawCurvePartial(s.pts, seg, s.col, s.lw);
      if (seg < 1) [cx, cy] = end;
    });
    if (p > 0.72) {
      for (let i = 0; i < 12; i++) {
        if ((i / 12) > (p - 0.72) * 3.8) break;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(104, 137, 163, 0.42)' : 'rgba(205, 178, 132, 0.48)';
        ctx.beginPath();
        ctx.arc(w * (0.14 + hash(i) * 0.72), h * (0.16 + hash(i + 20) * 0.68), 4 + hash(i + 5) * 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    activeStep = p < 0.32 ? 0 : p < 0.72 ? 1 : 2;
  } else if (kind === 'blob-in') {
    // Phase 1: big airy wash blob
    const s1 = Math.min(1, p * 3);
    ctx.fillStyle = `rgba(104, 137, 163, ${0.32 * s1})`;
    ctx.beginPath();
    ctx.ellipse(w * 0.48, h * 0.5, w * 0.32 * s1, h * 0.34 * s1, -0.15, 0, Math.PI * 2);
    ctx.fill();
    activeStep = 0;
    if (p > 0.33) {
      activeStep = 1;
      const s2 = Math.min(1, (p - 0.33) * 3);
      ctx.fillStyle = `rgba(77, 109, 96, ${0.52 * s2})`;
      ctx.beginPath();
      ctx.ellipse(w * 0.4, h * 0.58, w * 0.17 * s2, h * 0.2 * s2, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(150, 98, 112, ${0.46 * s2})`;
      ctx.beginPath();
      ctx.ellipse(w * 0.62, h * 0.42, w * 0.13 * s2, h * 0.18 * s2, -0.25, 0, Math.PI * 2);
      ctx.fill();
      cx = w * 0.62; cy = h * 0.42;
    }
    if (p > 0.68) {
      activeStep = 2;
      const s3 = Math.min(1, (p - 0.68) * 3.1);
      ctx.strokeStyle = `rgba(42, 36, 49, ${0.88 * s3})`;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.34, h * 0.44);
      ctx.quadraticCurveTo(w * 0.45, h * 0.36, w * 0.52, h * 0.46);
      ctx.moveTo(w * 0.58, h * 0.32);
      ctx.quadraticCurveTo(w * 0.64, h * 0.28, w * 0.7, h * 0.38);
      ctx.stroke();
      cx = w * 0.7; cy = h * 0.38;
    }
  } else if (kind === 'speed-ladder') {
    const slots = [
      { x: w * 0.2, label: '10s', loops: 1, lw: 3.4, col: 'rgba(150, 98, 112, 0.65)' },
      { x: w * 0.5, label: '30s', loops: 2, lw: 2.2, col: 'rgba(107, 80, 121, 0.78)' },
      { x: w * 0.8, label: '60s', loops: 3, lw: 1.7, col: 'rgba(42, 36, 49, 0.9)' },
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
      for (let i = 0; i < 60 * s.loops; i++) {
        const u = i / (60 * s.loops - 1);
        const a = u * Math.PI * 2 * s.loops;
        pts.push([s.x + Math.cos(a) * 34 * (1 - 0.15 * Math.sin(a * 2)), h * 0.45 + Math.sin(a) * 52]);
      }
      const end = drawCurvePartial(pts, seg, s.col, s.lw);
      if (seg < 1) [cx, cy] = end;
    });
  } else if (kind === 'wc-wet-on-wet') {
    // Damp puddle base
    const rBase = Math.min(w, h) * 0.38;
    const dampGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, rBase);
    dampGrad.addColorStop(0, 'rgba(195, 214, 228, 0.52)');
    dampGrad.addColorStop(0.88, 'rgba(182, 204, 222, 0.32)');
    dampGrad.addColorStop(1, 'rgba(182, 204, 222, 0)');
    ctx.fillStyle = dampGrad;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, rBase * Math.min(1, p * 3.2), 0, Math.PI * 2);
    ctx.fill();
    activeStep = p < 0.3 ? 0 : p < 0.7 ? 1 : 2;
    // Soft feathering blooms
    const blooms = [
      { x: w * 0.39, y: h * 0.44, r: 96, rgb: '107, 80, 121', start: 0.25 },
      { x: w * 0.58, y: h * 0.52, r: 108, rgb: '104, 137, 163', start: 0.42 },
      { x: w * 0.48, y: h * 0.62, r: 82, rgb: '150, 98, 112', start: 0.6 },
    ];
    blooms.forEach((b) => {
      const bp = Math.max(0, Math.min(1, (p - b.start) / 0.4));
      if (bp <= 0) return;
      const rad = b.r * Math.pow(bp, 0.65);
      const g = ctx.createRadialGradient(b.x, b.y, 4, b.x, b.y, Math.max(5, rad));
      g.addColorStop(0, `rgba(${b.rgb}, ${0.38 * bp})`);
      g.addColorStop(0.75, `rgba(${b.rgb}, ${0.22 * bp})`);
      g.addColorStop(0.95, `rgba(${b.rgb}, ${0.32 * bp})`);
      g.addColorStop(1, `rgba(${b.rgb}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, rad, 0, Math.PI * 2);
      ctx.fill();
      if (bp < 0.65) { cx = b.x; cy = b.y; }
    });
  } else if (kind === 'wc-glaze') {
    const shapes = [
      { x: w * 0.24, y: h * 0.24, rw: w * 0.3, rh: h * 0.48, col: 'rgba(104, 137, 163, 0.45)', start: 0 },
      { x: w * 0.4, y: h * 0.32, rw: w * 0.3, rh: h * 0.44, col: 'rgba(196, 138, 152, 0.42)', start: 0.38 },
      { x: w * 0.56, y: h * 0.2, rw: w * 0.26, rh: h * 0.42, col: 'rgba(116, 152, 134, 0.38)', start: 0.7 },
    ];
    shapes.forEach((s, idx) => {
      const sp = Math.max(0, Math.min(1, (p - s.start) * 3.2));
      if (sp <= 0) return;
      activeStep = idx;
      ctx.fillStyle = s.col;
      ctx.fillRect(s.x, s.y, s.rw * sp, s.rh);
      if (sp < 1) { cx = s.x + s.rw * sp; cy = s.y + s.rh * 0.5; }
    });
  } else if (kind === 'wc-graded-wash') {
    const bands = 10;
    const x0 = w * 0.14;
    const bw = w * 0.72;
    const bh = (h * 0.72) / bands;
    for (let i = 0; i < bands; i++) {
      const seg = Math.max(0, Math.min(1, (p - i / bands) * bands));
      if (seg <= 0) continue;
      const intensity = Math.max(0.04, 0.78 * (1 - i / (bands - 0.3)));
      ctx.fillStyle = `rgba(107, 80, 121, ${intensity})`;
      ctx.fillRect(x0, h * 0.14 + i * bh, bw * seg, bh + 1);
      if (seg < 1) { cx = x0 + bw * seg; cy = h * 0.14 + i * bh + bh * 0.5; }
    }
    activeStep = p < 0.25 ? 0 : p < 0.65 ? 1 : 2;
  } else if (kind === 'wc-drybrush') {
    const rows = 5;
    for (let r = 0; r < rows; r++) {
      const seg = Math.max(0, Math.min(1, (p - r * 0.18) * 3.5));
      if (seg <= 0) continue;
      const y = h * (0.2 + r * 0.14);
      const maxX = w * (0.14 + seg * 0.72);
      for (let x = w * 0.14; x < maxX; x += 4) {
        if (hash(x * 0.13 + r * 17) > 0.38) {
          ctx.fillStyle = `rgba(77, 109, 96, ${0.3 + hash(x + r) * 0.45})`;
          ctx.fillRect(x, y + (hash(x * 0.3) - 0.5) * 7, 3.6 + hash(x) * 6, 4 + hash(r + x) * 11);
        }
      }
      if (seg < 1) { cx = maxX; cy = y + 4; }
    }
    activeStep = p < 0.3 ? 0 : p < 0.6 ? 1 : 2;
  } else if (kind === 'ac-opaque-layer') {
    // Rich dark plum ground
    ctx.fillStyle = '#332b3d';
    ctx.fillRect(w * 0.12, h * 0.14, w * 0.76, h * 0.72);
    activeStep = 0;
    if (p > 0.25) {
      activeStep = 1;
      const s2 = Math.min(1, (p - 0.25) * 2.8);
      for (let i = 0; i < Math.floor(8 * s2); i++) {
        ctx.fillStyle = i % 2 === 0 ? '#79688a' : '#5e7e72';
        ctx.beginPath();
        ctx.ellipse(w * (0.25 + i * 0.072), h * (0.48 + (hash(i) - 0.5) * 0.18), 38, 18, (hash(i + 2) - 0.5) * 0.5, 0, Math.PI * 2);
        ctx.fill();
        cx = w * (0.25 + i * 0.072); cy = h * 0.48;
      }
    }
    if (p > 0.65) {
      activeStep = 2;
      const s3 = Math.min(1, (p - 0.65) * 3);
      for (let i = 0; i < Math.floor(5 * s3); i++) {
        ctx.fillStyle = i % 2 === 0 ? '#f0e5d1' : '#e2c5ce';
        ctx.beginPath();
        ctx.ellipse(w * (0.32 + i * 0.09), h * (0.38 + (hash(i + 10) - 0.5) * 0.12), 26, 9, -0.25, 0, Math.PI * 2);
        ctx.fill();
        cx = w * (0.32 + i * 0.09); cy = h * 0.38;
      }
    }
  } else if (kind === 'ac-impasto') {
    const slabs = 10;
    const shown = Math.floor(slabs * p);
    for (let i = 0; i < shown; i++) {
      const sx = w * (0.18 + (i % 5) * 0.13);
      const sy = h * (0.36 + Math.floor(i / 5) * 0.22);
      const ang = (hash(i) - 0.5) * 0.4;
      const colors = ['#d9b6c1', '#a9c1d4', '#b8aad0', '#efe1c4', '#9eb8a7'];
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang);
      // Raised shadow edge under thick paint
      ctx.fillStyle = 'rgba(42, 36, 49, 0.24)';
      ctx.fillRect(-3, 3, 66, 24);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(0, 0, 66, 24);
      // Glossy ridge highlight on top
      ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.fillRect(2, 1, 62, 3.5);
      ctx.restore();
      cx = sx + 55; cy = sy + 12;
    }
    activeStep = p < 0.3 ? 0 : p < 0.7 ? 1 : 2;
  } else if (kind === 'ac-scumble') {
    ctx.fillStyle = '#383044';
    ctx.fillRect(w * 0.12, h * 0.14, w * 0.76, h * 0.72);
    const puffs = 45;
    for (let i = 0; i < Math.floor(puffs * p); i++) {
      const x = w * (0.2 + hash(i) * 0.58);
      const y = h * (0.28 + hash(i + 30) * 0.44);
      const r = 18 + hash(i + 7) * 28;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(235, 226, 240, 0.14)' : 'rgba(218, 228, 236, 0.12)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      if (i === Math.floor(puffs * p) - 1) { cx = x; cy = y; }
    }
    activeStep = p < 0.25 ? 0 : p < 0.6 ? 1 : 2;
  } else if (kind === 'ac-blend') {
    const bw = w * 0.72;
    const bx = w * 0.14;
    const by = h * 0.2;
    const bh = h * 0.6;
    ctx.fillStyle = '#6889a3';
    ctx.fillRect(bx, by, bw * 0.5, bh);
    ctx.fillStyle = '#d9b6c1';
    ctx.fillRect(bx + bw * 0.5, by, bw * 0.5, bh);
    if (p > 0.22) {
      activeStep = p < 0.55 ? 1 : 2;
      const bp = Math.min(1, (p - 0.22) / 0.78);
      const grad = ctx.createLinearGradient(bx + bw * 0.22, 0, bx + bw * 0.78, 0);
      grad.addColorStop(0, '#6889a3');
      grad.addColorStop(0.5, '#b8aad0');
      grad.addColorStop(1, '#d9b6c1');
      ctx.save();
      ctx.globalAlpha = alphaMul * bp;
      ctx.fillStyle = grad;
      ctx.fillRect(bx + bw * 0.22, by, bw * 0.56, bh);
      ctx.restore();
      const yPos = by + bp * bh;
      cx = bx + bw * 0.5 + Math.sin(bp * Math.PI * 10) * 30;
      cy = yPos;
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy - 8);
      ctx.lineTo(cx + 12, cy + 8);
      ctx.stroke();
    }
  } else if (kind === 'go-flat-matte') {
    const passes = 6;
    const bw = (w * 0.68) / passes;
    for (let i = 0; i < passes; i++) {
      const seg = Math.max(0, Math.min(1, (p - i / passes) * passes));
      if (seg <= 0) continue;
      ctx.fillStyle = '#6b5079';
      ctx.fillRect(w * 0.16 + i * bw, h * 0.18, bw + 1.5, h * 0.64 * seg);
      if (seg < 1) { cx = w * 0.16 + i * bw + bw * 0.5; cy = h * 0.18 + h * 0.64 * seg; }
    }
    activeStep = p < 0.25 ? 0 : p < 0.75 ? 1 : 2;
  } else if (kind === 'go-light-over-dark') {
    ctx.fillStyle = '#2d2538';
    ctx.fillRect(w * 0.12, h * 0.14, w * 0.76, h * 0.72);
    activeStep = p < 0.25 ? 0 : p < 0.6 ? 1 : 2;
    const marks = [
      { x: w * 0.3, y: h * 0.42, rx: 32, ry: 12, col: '#f6efe4', rot: -0.3 },
      { x: w * 0.5, y: h * 0.36, rx: 24, ry: 22, col: '#e8c7d2', rot: 0.2 },
      { x: w * 0.67, y: h * 0.54, rx: 36, ry: 10, col: '#efe1c4', rot: 0.15 },
      { x: w * 0.38, y: h * 0.64, rx: 20, ry: 8, col: '#c7ddd3', rot: -0.2 },
      { x: w * 0.6, y: h * 0.3, rx: 7, ry: 7, col: '#fffdf8', rot: 0 },
    ];
    marks.forEach((m, i) => {
      const seg = Math.max(0, Math.min(1, (p - 0.2 - i * 0.15) * 4));
      if (seg <= 0) return;
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.rot);
      ctx.fillStyle = m.col;
      ctx.beginPath();
      ctx.ellipse(0, 0, m.rx * seg, m.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (seg < 1) { cx = m.x + m.rx * seg; cy = m.y; }
    });
  } else if (kind === 'go-consistency') {
    const swatches = [
      { x: w * 0.14, label: 'Tea (wash)', alpha: 0.26 },
      { x: w * 0.41, label: 'Milk (cream)', alpha: 0.62 },
      { x: w * 0.68, label: 'Butter (opaque)', alpha: 0.98 },
    ];
    swatches.forEach((sw, i) => {
      const seg = Math.max(0, Math.min(1, (p - i * 0.3) * 3.2));
      // Draw underlying pencil line to prove opacity!
      ctx.strokeStyle = 'rgba(42, 36, 49, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sw.x - 4, h * 0.46);
      ctx.lineTo(sw.x + w * 0.2 + 4, h * 0.46);
      ctx.stroke();

      if (seg > 0) {
        activeStep = i;
        ctx.fillStyle = `rgba(77, 109, 96, ${sw.alpha})`;
        ctx.fillRect(sw.x, h * 0.22, w * 0.2 * seg, h * 0.48);
        if (seg < 1) { cx = sw.x + w * 0.2 * seg; cy = h * 0.46; }
      }
      ctx.fillStyle = '#5d5368';
      ctx.font = '11px "Hanken Grotesk", sans-serif';
      ctx.fillText(sw.label, sw.x, h * 0.8);
    });
  } else if (kind === 'go-rewet-edge') {
    ctx.fillStyle = '#966270';
    ctx.fillRect(w * 0.22, h * 0.24, w * 0.32, h * 0.52);
    activeStep = p < 0.3 ? 0 : p < 0.6 ? 1 : 2;
    if (p > 0.32) {
      const sp = Math.min(1, (p - 0.32) / 0.68);
      const grad = ctx.createLinearGradient(w * 0.53, 0, w * (0.54 + sp * 0.28), 0);
      grad.addColorStop(0, 'rgba(150, 98, 112, 0.92)');
      grad.addColorStop(1, 'rgba(150, 98, 112, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(w * 0.53, h * 0.22, w * 0.3 * sp, h * 0.56);
      cx = w * 0.54 + sp * w * 0.2;
      cy = h * 0.5 + Math.sin(sp * Math.PI * 5) * 40;
    }
    ctx.fillStyle = '#5d5368';
    ctx.font = '11px "Hanken Grotesk", sans-serif';
    ctx.fillText('crisp edge', w * 0.22, h * 0.85);
    ctx.fillText('softened edge', w * 0.55, h * 0.85);
  } else if (kind === 'gr-broad-side') {
    const strokes = 18;
    for (let i = 0; i < Math.floor(strokes * p); i++) {
      const u = i / (strokes - 1);
      const x = w * (0.14 + u * 0.68);
      ctx.fillStyle = `rgba(42, 36, 49, ${0.08 + u * 0.28})`;
      ctx.save();
      ctx.translate(x, h * 0.5);
      ctx.rotate(0.28);
      ctx.fillRect(-16, -h * 0.28, 30, h * 0.56);
      ctx.restore();
      cx = x; cy = h * 0.5;
    }
    activeStep = p < 0.3 ? 0 : p < 0.7 ? 1 : 2;
  } else if (kind === 'ink-stippling') {
    const dots = 240;
    const shown = Math.floor(dots * p);
    for (let i = 0; i < shown; i++) {
      // Skew density toward left/bottom shadow
      const t = Math.pow(hash(i), 1.6);
      const x = w * (0.16 + t * 0.68);
      const y = h * (0.2 + hash(i + 50) * 0.6);
      ctx.fillStyle = '#2a2431';
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + hash(i + 9) * 0.9, 0, Math.PI * 2);
      ctx.fill();
      if (i === shown - 1) { cx = x; cy = y; }
    }
    activeStep = p < 0.3 ? 0 : p < 0.7 ? 1 : 2;
  } else if (kind === 'ink-scumble') {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 280; i++) {
      const u = i / 279;
      const r = 10 + (1 - u) * 24;
      const ang = i * 0.48;
      pts.push([
        w * (0.18 + u * 0.64) + Math.cos(ang) * r,
        h * 0.5 + Math.sin(ang * 1.15) * (r * 1.4) + Math.sin(u * 6) * 28,
      ]);
    }
    const end = drawCurvePartial(pts, p, 'rgba(42, 36, 49, 0.78)', 1.4);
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

  // Keep selectedId valid when switching category/medium
  useEffect(() => {
    if (!filteredList.some((e) => e.id === selectedId) && filteredList.length > 0) {
      setSelectedId(filteredList[0].id);
    }
  }, [filteredList, selectedId]);

  const demoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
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

  // Reset animation progress + drawing pad when switching exercises
  useEffect(() => {
    progressRef.current = 0;
    lastStepRef.current = -1;
    setActiveStep(0);
    setTimerRunning(false);
    setTimerLeft(null);
    clearDrawing();
  }, [active.id, clearDrawing]);

  // Live animation loop for Watch mode (and static faint ghost in Trace mode)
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

    if (mode === 'trace') {
      paintPaperBase(ctx, w, h);
      renderDemoFrame(ctx, active.animation, w, h, 1, true);
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();
    const cycleMs = 4600;

    const tick = (now: number) => {
      const dt = now - lastTs;
      lastTs = now;
      if (playing) {
        progressRef.current += (dt * speed) / cycleMs;
        if (progressRef.current > 1.18) progressRef.current = 0;
      }
      const p = Math.min(1, progressRef.current);
      paintPaperBase(ctx, w, h);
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

  // Built-in optional practice timer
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

  // Pointer drawing handlers for interactive Trace & Try pad
  const getLocalPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = e.currentTarget.width / rect.width;
    const scaleY = e.currentTarget.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getLocalPt(e);
    lastPtRef.current = pt;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    ctx.save();
    if (toolKind === 'erase') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 18, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.globalAlpha = active.brushPreset.alpha;
      ctx.fillStyle = active.brushPreset.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, active.brushPreset.size * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPtRef.current) return;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    const pt = getLocalPt(e);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (toolKind === 'erase') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 36;
    } else {
      ctx.globalAlpha = active.brushPreset.alpha;
      ctx.strokeStyle = active.brushPreset.color;
      ctx.lineWidth = active.brushPreset.size * (e.pressure > 0 ? 0.6 + e.pressure : 1);
    }
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();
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
      {/* Category switcher */}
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

      {/* Medium sub-filter when browsing Paint & sketch techniques */}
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

      {/* Exercise selector strip */}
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

      {/* Live Demo Stage + Movement Guide */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-[minmax(320px,1.45fr)_1fr]">
        <div className="space-y-3">
          {/* Watch / Trace toggle bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
            <div className="inline-flex border border-[var(--border-strong)] rounded-[3px] overflow-hidden">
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

          {/* Stacked Canvas Stage (animated guide below + interactive trace canvas on top in Trace mode) */}
          <div className="reg-marks relative aspect-[16/9] w-full overflow-hidden rounded-[4px] border border-[var(--border-strong)] bg-[#f8f5f0]">
            <canvas
              ref={demoCanvasRef}
              className="block h-full w-full"
              aria-label={`Animated demonstration of ${active.title}`}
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

          {/* Live timer strip */}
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

        {/* Right column: Movement cues synced to animation */}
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
