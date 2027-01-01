import { ChevronLeft, ChevronRight, Layers, Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ToolCredit } from './ToolCredit';

interface PoseFrame {
  head: [number, number];
  neck: [number, number];
  hip: [number, number];
  lElbow: [number, number];
  lHand: [number, number];
  rElbow: [number, number];
  rHand: [number, number];
  lKnee: [number, number];
  lFoot: [number, number];
  rKnee: [number, number];
  rFoot: [number, number];
}

interface Sequence {
  id: string;
  label: string;
  frames: PoseFrame[];
}

const SEQUENCES: Sequence[] = [
  {
    id: 'run',
    label: 'Sprint cycle',
    frames: [
      { head: [152, 42], neck: [148, 56], hip: [132, 108], lElbow: [164, 72], lHand: [184, 58], rElbow: [116, 78], rHand: [98, 92], lKnee: [164, 128], lFoot: [176, 166], rKnee: [108, 134], rFoot: [78, 152] },
      { head: [156, 38], neck: [152, 52], hip: [136, 102], lElbow: [170, 68], lHand: [188, 54], rElbow: [112, 74], rHand: [92, 86], lKnee: [172, 120], lFoot: [192, 146], rKnee: [100, 128], rFoot: [68, 140] },
      { head: [150, 44], neck: [146, 58], hip: [134, 110], lElbow: [148, 82], lHand: [164, 88], rElbow: [132, 84], rHand: [144, 92], lKnee: [146, 136], lFoot: [136, 174], rKnee: [128, 136], rFoot: [110, 162] },
      { head: [154, 40], neck: [150, 54], hip: [134, 106], lElbow: [118, 76], lHand: [98, 90], rElbow: [166, 70], rHand: [186, 56], lKnee: [106, 132], lFoot: [76, 148], rKnee: [166, 124], rFoot: [182, 158] },
      { head: [158, 36], neck: [154, 50], hip: [138, 100], lElbow: [110, 72], lHand: [90, 82], rElbow: [174, 66], rHand: [192, 50], lKnee: [96, 124], lFoot: [62, 136], rKnee: [176, 118], rFoot: [198, 144] },
      { head: [152, 43], neck: [148, 57], hip: [135, 109], lElbow: [134, 82], lHand: [148, 90], rElbow: [148, 82], rHand: [162, 86], lKnee: [126, 134], lFoot: [108, 162], rKnee: [148, 134], rFoot: [142, 174] },
    ],
  },
  {
    id: 'leap',
    label: 'Dynamic leap',
    frames: [
      { head: [128, 56], neck: [124, 70], hip: [118, 122], lElbow: [108, 90], lHand: [92, 104], rElbow: [142, 92], rHand: [156, 106], lKnee: [134, 146], lFoot: [126, 176], rKnee: [104, 148], rFoot: [96, 176] },
      { head: [138, 42], neck: [134, 56], hip: [128, 108], lElbow: [150, 44], lHand: [162, 26], rElbow: [114, 48], rHand: [98, 30], lKnee: [148, 128], lFoot: [150, 164], rKnee: [114, 134], rFoot: [106, 168] },
      { head: [152, 28], neck: [148, 42], hip: [138, 92], lElbow: [172, 28], lHand: [194, 20], rElbow: [124, 34], rHand: [102, 24], lKnee: [174, 96], lFoot: [194, 126], rKnee: [112, 108], rFoot: [78, 118] },
      { head: [166, 32], neck: [162, 46], hip: [148, 96], lElbow: [188, 36], lHand: [208, 42], rElbow: [132, 46], rHand: [110, 52], lKnee: [180, 112], lFoot: [202, 144], rKnee: [122, 116], rFoot: [90, 130] },
      { head: [176, 52], neck: [172, 66], hip: [162, 118], lElbow: [192, 78], lHand: [204, 92], rElbow: [146, 80], rHand: [134, 94], lKnee: [184, 142], lFoot: [180, 174], rKnee: [148, 144], rFoot: [140, 174] },
    ],
  },
  {
    id: 'reach',
    label: 'Overhead reach',
    frames: [
      { head: [148, 52], neck: [148, 66], hip: [148, 118], lElbow: [126, 88], lHand: [120, 112], rElbow: [170, 88], rHand: [176, 112], lKnee: [138, 146], lFoot: [136, 176], rKnee: [158, 146], rFoot: [160, 176] },
      { head: [152, 48], neck: [150, 62], hip: [146, 116], lElbow: [124, 84], lHand: [112, 102], rElbow: [172, 58], rHand: [186, 40], lKnee: [134, 146], lFoot: [132, 176], rKnee: [158, 146], rFoot: [164, 176] },
      { head: [156, 44], neck: [154, 58], hip: [144, 112], lElbow: [124, 72], lHand: [108, 60], rElbow: [168, 36], rHand: [174, 14], lKnee: [130, 144], lFoot: [124, 176], rKnee: [158, 142], rFoot: [166, 174] },
      { head: [144, 48], neck: [146, 62], hip: [150, 116], lElbow: [124, 44], lHand: [112, 22], rElbow: [174, 72], rHand: [190, 60], lKnee: [136, 144], lFoot: [128, 176], rKnee: [164, 146], rFoot: [170, 176] },
    ],
  },
];

function FigureSVG({ frame, ghost = false }: { frame: PoseFrame; ghost?: boolean }) {
  const stroke = ghost ? 'var(--accent)' : 'var(--ink)';
  const opacity = ghost ? 0.28 : 1;
  return (
    <g opacity={opacity} stroke={stroke} strokeWidth={ghost ? 2 : 3.2} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {/* Center torso line */}
      <line x1={frame.neck[0]} y1={frame.neck[1]} x2={frame.hip[0]} y2={frame.hip[1]} />
      {/* Ribcage & Pelvis gesture tilt ovals */}
      <line x1={frame.neck[0] - 12} y1={frame.neck[1] + 2} x2={frame.neck[0] + 12} y2={frame.neck[1] + 2} strokeWidth={ghost ? 2 : 4} />
      <line x1={frame.hip[0] - 10} y1={frame.hip[1]} x2={frame.hip[0] + 10} y2={frame.hip[1]} strokeWidth={ghost ? 2 : 4} />
      {/* Arms */}
      <polyline points={`${frame.neck[0] - 10},${frame.neck[1] + 2} ${frame.lElbow[0]},${frame.lElbow[1]} ${frame.lHand[0]},${frame.lHand[1]}`} />
      <polyline points={`${frame.neck[0] + 10},${frame.neck[1] + 2} ${frame.rElbow[0]},${frame.rElbow[1]} ${frame.rHand[0]},${frame.rHand[1]}`} />
      {/* Legs */}
      <polyline points={`${frame.hip[0] - 8},${frame.hip[1]} ${frame.lKnee[0]},${frame.lKnee[1]} ${frame.lFoot[0]},${frame.lFoot[1]}`} />
      <polyline points={`${frame.hip[0] + 8},${frame.hip[1]} ${frame.rKnee[0]},${frame.rKnee[1]} ${frame.rFoot[0]},${frame.rFoot[1]}`} />
      {/* Head */}
      <circle cx={frame.head[0]} cy={frame.head[1]} r={11} fill={ghost ? 'none' : 'var(--surface-elevated)'} />
    </g>
  );
}

const MODE_OPTIONS = [
  { id: 'fps6', label: '6 fps', ms: 167 },
  { id: 'fps1', label: '1 fps', ms: 1000 },
  { id: '30s', label: '30s', ms: 30000 },
  { id: '60s', label: '1m', ms: 60000 },
  { id: '120s', label: '2m', ms: 120000 },
  { id: '300s', label: '5m', ms: 300000 },
];

export function MotionSequenceTool() {
  const [seqId, setSeqId] = useState(SEQUENCES[0].id);
  const [frameIdx, setFrameIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [modeId, setModeId] = useState('30s');
  const [intervalSkip, setIntervalSkip] = useState(1);
  const [onionSkin, setOnionSkin] = useState(true);
  const [remainingSec, setRemainingSec] = useState(30);

  const seq = SEQUENCES.find((s) => s.id === seqId) ?? SEQUENCES[0];
  const mode = MODE_OPTIONS.find((m) => m.id === modeId) ?? MODE_OPTIONS[2];
  const isTimed = mode.ms >= 10000;

  useEffect(() => {
    setRemainingSec(Math.round(mode.ms / 1000));
  }, [mode.ms, seqId]);

  useEffect(() => {
    if (!playing) return;
    if (!isTimed) {
      const id = window.setInterval(() => {
        setFrameIdx((idx) => (idx + intervalSkip) % seq.frames.length);
      }, mode.ms);
      return () => window.clearInterval(id);
    }

    const id = window.setInterval(() => {
      setRemainingSec((sec) => {
        if (sec <= 1) {
          setFrameIdx((idx) => (idx + intervalSkip) % seq.frames.length);
          return Math.round(mode.ms / 1000);
        }
        return sec - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing, isTimed, mode.ms, intervalSkip, seq.frames.length]);

  const currentFrame = seq.frames[frameIdx % seq.frames.length];
  const prevFrame = seq.frames[(frameIdx - intervalSkip + seq.frames.length) % seq.frames.length];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {SEQUENCES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSeqId(s.id);
                setFrameIdx(0);
              }}
              className={`cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium ${
                seqId === s.id
                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setOnionSkin((v) => !v)}
          className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] font-medium ${
            onionSkin
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'border-[var(--border)] text-[var(--ink-secondary)]'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          Onion skin
        </button>
      </div>

      {/* MotionViewer stage */}
      <div className="relative rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-4">
        <div className="mb-2 flex items-center justify-between text-[11px]">
          <span className="font-mono-meta text-[var(--ink-muted)]">
            Frame {(frameIdx % seq.frames.length) + 1} / {seq.frames.length}
          </span>
          {isTimed && (
            <span className="font-mono-meta text-[var(--accent)] font-medium tabular-nums">
              {String(Math.floor(remainingSec / 60)).padStart(2, '0')}:
              {String(remainingSec % 60).padStart(2, '0')} until next pose
            </span>
          )}
        </div>

        <svg viewBox="0 0 300 192" className="mx-auto h-[230px] w-full max-w-md">
          {/* Ground line */}
          <line x1="20" y1="178" x2="280" y2="178" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="4 4" />
          {onionSkin && <FigureSVG frame={prevFrame} ghost />}
          <FigureSVG frame={currentFrame} />
        </svg>

        {/* Playback controls */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setFrameIdx((idx) => (idx - intervalSkip + seq.frames.length) % seq.frames.length)
              }
              aria-label="Previous pose"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 text-[12px] font-medium text-[var(--bg)]"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{playing ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={() => setFrameIdx((idx) => (idx + intervalSkip) % seq.frames.length)}
              aria-label="Next pose"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1">
              {MODE_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModeId(m.id)}
                  className={`font-mono-meta cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] tabular-nums ${
                    modeId === m.id
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-1 text-[11px] text-[var(--ink-muted)]">
              Skip
              <select
                value={intervalSkip}
                onChange={(e) => setIntervalSkip(Number(e.target.value))}
                className="rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 text-[var(--ink)]"
              >
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      <ToolCredit
        name="Bodies in Motion"
        creator="Scott Eaton"
        url="https://bodiesinmotion.photo/"
        description="Inspired by MotionViewer’s frame-rate/timed gesture countdowns, frame-interval skipping, and ghosted onion-skin overlay for studying dynamic human motion. Visit the original site for high-res photo sequences and 3D scans."
      />
    </div>
  );
}
