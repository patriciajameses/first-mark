import { RotateCcw, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ToolCredit } from './ToolCredit';

type MeshId = 'cube' | 'cylinder' | 'sphere' | 'loomis' | 'steps';
type ViewMode = 'shaded' | 'clay' | 'wireframe' | 'normals' | 'values';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Face {
  verts: number[];
  color?: [number, number, number];
}

interface Mesh {
  verts: Vec3[];
  faces: Face[];
}

function buildCube(): Mesh {
  return {
    verts: [
      { x: -1, y: -1, z: -1 }, { x: 1, y: -1, z: -1 },
      { x: 1, y: 1, z: -1 }, { x: -1, y: 1, z: -1 },
      { x: -1, y: -1, z: 1 }, { x: 1, y: -1, z: 1 },
      { x: 1, y: 1, z: 1 }, { x: -1, y: 1, z: 1 },
    ],
    faces: [
      { verts: [4, 5, 6, 7], color: [200, 109, 81] },
      { verts: [1, 0, 3, 2], color: [165, 92, 68] },
      { verts: [0, 4, 7, 3], color: [188, 128, 92] },
      { verts: [5, 1, 2, 6], color: [176, 118, 86] },
      { verts: [3, 7, 6, 2], color: [216, 178, 134] },
      { verts: [0, 1, 5, 4], color: [120, 86, 68] },
    ],
  };
}

function buildCylinder(segs = 18): Mesh {
  const verts: Vec3[] = [];
  const faces: Face[] = [];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    verts.push({ x: Math.cos(a) * 0.9, y: -1.1, z: Math.sin(a) * 0.9 });
    verts.push({ x: Math.cos(a) * 0.9, y: 1.1, z: Math.sin(a) * 0.9 });
  }
  const botCenter = verts.length;
  verts.push({ x: 0, y: -1.1, z: 0 });
  const topCenter = verts.length;
  verts.push({ x: 0, y: 1.1, z: 0 });

  for (let i = 0; i < segs; i++) {
    const n = (i + 1) % segs;
    faces.push({ verts: [i * 2, n * 2, n * 2 + 1, i * 2 + 1], color: [130, 152, 166] });
    faces.push({ verts: [topCenter, i * 2 + 1, n * 2 + 1], color: [195, 208, 212] });
    faces.push({ verts: [botCenter, n * 2, i * 2], color: [96, 112, 122] });
  }
  return { verts, faces };
}

function buildSphere(lat = 10, lon = 18): Mesh {
  const verts: Vec3[] = [];
  const faces: Face[] = [];
  const r = 1.25;
  for (let i = 0; i <= lat; i++) {
    const theta = (i / lat) * Math.PI;
    for (let j = 0; j < lon; j++) {
      const phi = (j / lon) * Math.PI * 2;
      verts.push({
        x: r * Math.sin(theta) * Math.cos(phi),
        y: r * Math.cos(theta),
        z: r * Math.sin(theta) * Math.sin(phi),
      });
    }
  }
  for (let i = 0; i < lat; i++) {
    for (let j = 0; j < lon; j++) {
      const n = (j + 1) % lon;
      const a = i * lon + j;
      const b = i * lon + n;
      const c = (i + 1) * lon + n;
      const d = (i + 1) * lon + j;
      faces.push({ verts: [a, b, c, d], color: [204, 174, 146] });
    }
  }
  return { verts, faces };
}

function buildLoomisHead(): Mesh {
  const sphere = buildSphere(10, 16);
  const verts = sphere.verts.map((v) => ({
    x: Math.abs(v.x) > 0.92 ? Math.sign(v.x) * 0.92 : v.x * 0.86,
    y: v.y < -0.35 ? v.y * 1.18 : v.y * 1.02,
    z: v.y < -0.25 && v.z > 0 ? v.z * 1.08 - (v.y + 0.25) * 0.14 : v.z * 0.96,
  }));
  // Slight chin taper
  for (const v of verts) {
    if (v.y < -0.35) {
      const t = Math.min(1, (-v.y - 0.35) / 1.1);
      v.x *= 1 - t * 0.42;
      if (v.z < 0) v.z *= 1 - t * 0.35;
    }
  }
  return {
    verts,
    faces: sphere.faces.map((f) => ({ ...f, color: [216, 186, 160] })),
  };
}

function buildSteppedBlock(): Mesh {
  const makeBox = (cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, col: [number, number, number], offset: number): Mesh => {
    const verts: Vec3[] = [
      { x: cx - sx, y: cy - sy, z: cz - sz }, { x: cx + sx, y: cy - sy, z: cz - sz },
      { x: cx + sx, y: cy + sy, z: cz - sz }, { x: cx - sx, y: cy + sy, z: cz - sz },
      { x: cx - sx, y: cy - sy, z: cz + sz }, { x: cx + sx, y: cy - sy, z: cz + sz },
      { x: cx + sx, y: cy + sy, z: cz + sz }, { x: cx - sx, y: cy + sy, z: cz + sz },
    ];
    const faces: Face[] = [
      [4, 5, 6, 7], [1, 0, 3, 2], [0, 4, 7, 3], [5, 1, 2, 6], [3, 7, 6, 2], [0, 1, 5, 4],
    ].map((f) => ({ verts: f.map((idx) => idx + offset), color: col }));
    return { verts, faces };
  };
  const b1 = makeBox(-0.2, -0.5, 0, 1.2, 0.5, 0.9, [138, 152, 134], 0);
  const b2 = makeBox(0.35, 0.35, -0.1, 0.55, 0.8, 0.6, [186, 156, 114], b1.verts.length);
  return { verts: [...b1.verts, ...b2.verts], faces: [...b1.faces, ...b2.faces] };
}

function rotatePoint(p: Vec3, yaw: number, pitch: number): Vec3 {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const x1 = p.x * cy - p.z * sy;
  const z1 = p.x * sy + p.z * cy;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const y2 = p.y * cp - z1 * sp;
  const z2 = p.y * sp + z1 * cp;
  return { x: x1, y: y2, z: z2 };
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function norm(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function FormViewer3DTool() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [meshId, setMeshId] = useState<MeshId>('loomis');
  const [mode, setMode] = useState<ViewMode>('shaded');
  const [yaw, setYaw] = useState(-0.45);
  const [pitch, setPitch] = useState(0.22);
  const [zoom, setZoom] = useState(1.0);
  const [lightAz, setLightAz] = useState(0.75);
  const [lightEl, setLightEl] = useState(0.6);
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mesh =
      meshId === 'cube'
        ? buildCube()
        : meshId === 'cylinder'
          ? buildCylinder()
          : meshId === 'sphere'
            ? buildSphere()
            : meshId === 'loomis'
              ? buildLoomisHead()
              : buildSteppedBlock();

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Light background studio gradient
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.44, 20, w * 0.5, h * 0.5, w * 0.65);
    bgGrad.addColorStop(0, '#3a3834');
    bgGrad.addColorStop(1, '#1d1b19');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    const rotated = mesh.verts.map((v) => rotatePoint(v, yaw, pitch));
    const camDist = 5.4;
    const scale = 175 * zoom;
    const project = (v: Vec3) => {
      const f = camDist / (camDist + v.z);
      return { x: w / 2 + v.x * f * scale, y: h / 2 - v.y * f * scale, z: v.z };
    };

    const lightDir = norm({
      x: Math.cos(lightEl) * Math.sin(lightAz),
      y: Math.sin(lightEl),
      z: Math.cos(lightEl) * Math.cos(lightAz),
    });

    const drawable = mesh.faces
      .map((face) => {
        const pts3 = face.verts.map((idx) => rotated[idx]);
        const avgZ = pts3.reduce((s, p) => s + p.z, 0) / pts3.length;
        const n = norm(cross(sub(pts3[1], pts3[0]), sub(pts3[2], pts3[0])));
        const pts2 = pts3.map(project);
        return { face, pts2, avgZ, n };
      })
      .sort((a, b) => b.avgZ - a.avgZ);

    for (const item of drawable) {
      const { pts2, n, face } = item;
      ctx.beginPath();
      pts2.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();

      if (mode === 'wireframe') {
        ctx.strokeStyle = 'rgba(239, 234, 225, 0.72)';
        ctx.lineWidth = 1;
        ctx.stroke();
        continue;
      }

      const diff = Math.max(0, dot(n, lightDir));
      const ambient = 0.24;
      let shade = ambient + diff * 0.76;

      if (mode === 'normals') {
        const r = Math.round((n.x * 0.5 + 0.5) * 255);
        const g = Math.round((n.y * 0.5 + 0.5) * 255);
        const b = Math.round((n.z * 0.5 + 0.5) * 255);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fill();
      } else if (mode === 'values') {
        const quantized = shade < 0.42 ? 0.2 : shade < 0.72 ? 0.54 : 0.88;
        const v = Math.round(quantized * 245);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fill();
      } else if (mode === 'clay') {
        const v = Math.round(shade * 224);
        ctx.fillStyle = `rgb(${v},${Math.round(v * 0.97)},${Math.round(v * 0.93)})`;
        ctx.fill();
      } else {
        const base = face.color ?? [200, 170, 145];
        const r = Math.round(base[0] * shade);
        const g = Math.round(base[1] * shade);
        const b = Math.round(base[2] * shade);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fill();
      }

      ctx.strokeStyle =
        mode === 'values' ? 'rgba(20,20,20,0.08)' : 'rgba(255,255,255,0.09)';
      ctx.lineWidth = 0.65;
      ctx.stroke();
    }
  }, [meshId, mode, yaw, pitch, zoom, lightAz, lightEl]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, y: e.clientY, yaw, pitch };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setYaw(dragRef.current.yaw + dx * 0.01);
    setPitch(Math.max(-1.4, Math.min(1.4, dragRef.current.pitch + dy * 0.01)));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'loomis', label: 'Head planes' },
              { id: 'cube', label: 'Box' },
              { id: 'cylinder', label: 'Cylinder' },
              { id: 'sphere', label: 'Sphere' },
              { id: 'steps', label: 'Architectural block' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMeshId(m.id)}
              className={`cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium ${
                meshId === m.id
                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setYaw(-0.45);
            setPitch(0.22);
            setZoom(1);
            setLightAz(0.75);
            setLightEl(0.6);
          }}
          className="flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
        >
          <RotateCcw className="h-3 w-3" />
          Reset view
        </button>
      </div>

      {/* Interactive 3D Viewport */}
      <div className="relative overflow-hidden rounded-2xl border border-[var(--border-strong)]">
        <canvas
          ref={canvasRef}
          width={680}
          height={340}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="h-[260px] w-full cursor-grab touch-none active:cursor-grabbing sm:h-[320px]"
        />
        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/50 px-2.5 py-1 text-[11px] text-white/90">
          Drag to orbit · study planes &amp; shadows
        </span>
      </div>

      {/* Inspector view modes + light rig */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
          <span className="font-mono-meta mb-2 block text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
            Model inspector mode
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'shaded', label: 'Shaded' },
                { id: 'clay', label: 'Clay / Untextured' },
                { id: 'values', label: '3-Value' },
                { id: 'normals', label: 'Planes' },
                { id: 'wireframe', label: 'Wireframe' },
              ] as const
            ).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setMode(v.id)}
                className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] ${
                  mode === v.id
                    ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <label className="mt-3 block space-y-1">
            <div className="flex justify-between text-[11.5px]">
              <span className="text-[var(--ink-secondary)]">Zoom</span>
              <span className="font-mono-meta tabular-nums text-[var(--ink)]">{Math.round(zoom * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.7}
              max={1.55}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full cursor-pointer accent-[var(--accent)]"
            />
          </label>
        </div>

        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
          <span className="font-mono-meta flex items-center gap-1.5 text-[11px] tracking-[0.12em] text-[var(--ink-muted)] uppercase">
            <Sun className="h-3 w-3" />
            Rotate light source
          </span>
          <label className="block space-y-1">
            <div className="flex justify-between text-[11.5px]">
              <span className="text-[var(--ink-secondary)]">Light direction (horizontal)</span>
              <span className="font-mono-meta tabular-nums text-[var(--ink)]">
                {Math.round((lightAz * 180) / Math.PI)}°
              </span>
            </div>
            <input
              type="range"
              min={-3.14}
              max={3.14}
              step={0.05}
              value={lightAz}
              onChange={(e) => setLightAz(Number(e.target.value))}
              className="w-full cursor-pointer accent-[var(--accent)]"
            />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between text-[11.5px]">
              <span className="text-[var(--ink-secondary)]">Light height</span>
              <span className="font-mono-meta tabular-nums text-[var(--ink)]">
                {Math.round((lightEl * 180) / Math.PI)}°
              </span>
            </div>
            <input
              type="range"
              min={-0.8}
              max={1.4}
              step={0.05}
              value={lightEl}
              onChange={(e) => setLightEl(Number(e.target.value))}
              className="w-full cursor-pointer accent-[var(--accent)]"
            />
          </label>
        </div>
      </div>

      <ToolCredit
        name="Sketchfab"
        url="https://sketchfab.com/"
        description="Inspired by Sketchfab’s interactive 3D orbit viewer, Model Inspector modes (clay, wireframe, normals/planes), and rotatable lighting for anatomy and hard-surface reference."
      />
    </div>
  );
}
