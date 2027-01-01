import { Download, Eraser, FlipHorizontal2, RotateCcw, Undo2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ToolCredit } from './ToolCredit';

type BrushType = 'opaque' | 'glaze' | 'hard' | 'eraser';

const EXERCISES = [
  {
    id: 'edges',
    label: 'Edge control gradient',
    goal: 'Paint one smooth soft gradient beside one razor-hard edge block.',
  },
  {
    id: 'values',
    label: '5-step value strip',
    goal: 'Lay down 5 even horizontal swatches from paper white to charcoal dark.',
  },
  {
    id: 'gesture',
    label: 'Warm-up brush lines',
    goal: 'Draw 10 fast parallel curves adjusting pen size and opacity smoothly.',
  },
  {
    id: 'cylinder',
    label: 'Simple cylinder shading',
    goal: 'Block a cylinder with one opaque midtone, then glaze a darker shadow side.',
  },
];

const SWATCHES = ['#1F1D1A', '#5E5951', '#A69E92', '#C86D51', '#4A5D6A', '#E8E4DC'];

export function BrushPadTool() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [brush, setBrush] = useState<BrushType>('opaque');
  const [color, setColor] = useState(SWATCHES[0]);
  const [size, setSize] = useState(18);
  const [opacity, setOpacity] = useState(0.85);
  const [flipped, setFlipped] = useState(false);
  const [grayscale, setGrayscale] = useState(false);
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const undoRef = useRef<string[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#F7F4EE';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const saveSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    undoRef.current = [...undoRef.current.slice(-14), canvas.toDataURL()];
  };

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    let x = (e.clientX - rect.left) * scaleX;
    if (flipped) x = canvas.width - x;
    return { x, y: (e.clientY - rect.top) * scaleY };
  };

  const stamp = (x: number, y: number, prev: { x: number; y: number } | null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const strokeColor = brush === 'eraser' ? '#F7F4EE' : color;
    const effectiveAlpha =
      brush === 'glaze' ? Math.min(0.28, opacity * 0.35) : brush === 'eraser' ? 1 : opacity;

    ctx.save();
    ctx.globalAlpha = effectiveAlpha;
    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = strokeColor;
    ctx.lineCap = brush === 'hard' ? 'butt' : 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = size;

    if (brush === 'glaze') {
      ctx.shadowColor = strokeColor;
      ctx.shadowBlur = Math.max(4, size * 0.5);
    }

    ctx.beginPath();
    if (prev) {
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.arc(x, y, size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    saveSnapshot();
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getCoords(e);
    stamp(pt.x, pt.y, null);
    lastRef.current = pt;
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const pt = getCoords(e);
    stamp(pt.x, pt.y, lastRef.current);
    lastRef.current = pt;
  };

  const handleUp = () => {
    drawingRef.current = false;
    lastRef.current = null;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const prev = undoRef.current.pop();
    if (!canvas || !prev) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = prev;
  };

  const handleClear = () => {
    saveSnapshot();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#F7F4EE';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.download = 'diy-art-school-practice.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  const activeEx = EXERCISES[exerciseIdx];

  return (
    <div className="space-y-4">
      {/* Guided exercise switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {EXERCISES.map((ex, i) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => setExerciseIdx(i)}
              className={`cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium ${
                exerciseIdx === i
                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              {ex.label}
            </button>
          ))}
        </div>
        <p className="text-[12px] text-[var(--accent)]">{activeEx.goal}</p>
      </div>

      {/* Live Canvas */}
      <div className="overflow-hidden rounded-[6px] border border-[var(--border-strong)] bg-[#F7F4F0]">
        <canvas
          ref={canvasRef}
          width={760}
          height={320}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
          className="h-[250px] w-full cursor-crosshair touch-none sm:h-[300px]"
          style={{
            transform: flipped ? 'scaleX(-1)' : undefined,
            filter: grayscale ? 'grayscale(1)' : undefined,
          }}
        />
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3.5 text-[11.5px]">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'opaque', label: 'Opaque round' },
              { id: 'glaze', label: 'Soft glaze' },
              { id: 'hard', label: 'Hard flat' },
              { id: 'eraser', label: 'Eraser' },
            ] as const
          ).map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBrush(b.id)}
              className={`flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 font-medium ${
                brush === b.id
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
              }`}
            >
              {b.id === 'eraser' && <Eraser className="h-3 w-3" />}
              {b.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1">
            {SWATCHES.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => {
                  setColor(hex);
                  if (brush === 'eraser') setBrush('opaque');
                }}
                aria-label={`Select color ${hex}`}
                className={`h-5 w-5 cursor-pointer rounded-full border ${
                  color === hex && brush !== 'eraser'
                    ? 'scale-110 border-[var(--accent)] ring-2 ring-[var(--accent)]/40'
                    : 'border-black/20'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>

          <label className="flex items-center gap-1.5 text-[var(--ink-secondary)]">
            Size
            <input
              type="range"
              min={3}
              max={64}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-16 cursor-pointer accent-[var(--accent)]"
            />
          </label>
          <label className="flex items-center gap-1.5 text-[var(--ink-secondary)]">
            Flow
            <input
              type="range"
              min={0.15}
              max={1}
              step={0.05}
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="w-16 cursor-pointer accent-[var(--accent)]"
            />
          </label>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            title="Flip canvas horizontally (check balance)"
            className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border ${
              flipped
                ? 'border-[var(--accent)] text-[var(--accent)]'
                : 'border-[var(--border)] text-[var(--ink-secondary)]'
            }`}
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setGrayscale((g) => !g)}
            title="Toggle grayscale value check"
            className={`cursor-pointer rounded-full border px-2.5 py-1 ${
              grayscale
                ? 'border-[var(--accent)] text-[var(--accent)]'
                : 'border-[var(--border)] text-[var(--ink-secondary)]'
            }`}
          >
            Values
          </button>
          <button
            type="button"
            onClick={handleUndo}
            title="Undo stroke"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            title="Clear pad"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleExport}
            title="Save practice PNG"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <ToolCredit
        name="Ctrl+Paint"
        creator="Matt Kohr"
        url="https://www.ctrlpaint.com/"
        description="Inspired by Ctrl+Paint’s brush-control basics (opaque vs. glaze strokes), edge-control drills, horizontal flip check, and unplugged foundational exercises."
      />
    </div>
  );
}
