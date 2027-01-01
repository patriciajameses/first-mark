import {
  ArrowUpRight,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { playGentleChime } from '../../utils/chime';
import { ToolCredit } from './ToolCredit';

const ANIMAL_GROUPS = [
  'Big cats (lion, tiger, leopard)',
  'Wolves & foxes',
  'Domestic cats',
  'Dogs (different muzzle shapes)',
  'Deer & elk',
  'Bears',
  'Birds of prey & songbirds',
  'Reptiles & frogs',
  'Horses',
  'Marine life (whales, dolphins)',
] as const;

const ANGLES = [
  'low 3/4 view looking slightly left',
  'high angle looking down across the ears',
  'clean side profile mid-turn',
  'head tilted slightly up toward the sky',
  'straight-on foreshortened snout study',
  'back-3/4 view focusing on neck & cheek planes',
] as const;

const FOCUSES = [
  'Find the cranium sphere + muzzle box before drawing eyes',
  'Block the whole silhouette as 3–4 flat shapes first',
  'Trace the centerline wrapping over forehead and nose bridge',
  'Keep ears, cheekbones & jaw aligned on matching perspective arcs',
  'Leave fur/scales loose — draw shadow clusters, not single hairs',
] as const;

interface AnimalRefToolProps {
  onSendStudyToCard?: (promptText: string, constraint: string) => void;
}

export function AnimalRefTool({ onSendStudyToCard }: AnimalRefToolProps) {
  const [speciesIdx, setSpeciesIdx] = useState(1);
  const [angleIdx, setAngleIdx] = useState(0);
  const [focusIdx, setFocusIdx] = useState(0);

  // Quick gesture/study timer (2m / 5m / 10m)
  const [timerMinutes, setTimerMinutes] = useState<2 | 5 | 10>(5);
  const [remaining, setRemaining] = useState(5 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playGentleChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const species = ANIMAL_GROUPS[speciesIdx];
  const angle = ANGLES[angleIdx];
  const focus = FOCUSES[focusIdx];

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');

  const handleRandomDrill = () => {
    setSpeciesIdx((cur) => {
      const n = Math.floor(Math.random() * ANIMAL_GROUPS.length);
      return n === cur ? (n + 1) % ANIMAL_GROUPS.length : n;
    });
    setAngleIdx(Math.floor(Math.random() * ANGLES.length));
    setFocusIdx(Math.floor(Math.random() * FOCUSES.length));
  };

  const handleResetTimer = (mins: 2 | 5 | 10) => {
    setTimerMinutes(mins);
    setRemaining(mins * 60);
    setRunning(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <span className="text-[12px] font-medium text-[var(--accent)]">
            Animal practice · 3D angle reference search
          </span>
          <h2 className="font-serif-display mt-1 text-[26px] leading-[1.15] text-[var(--ink)]">
            Animal Lab
          </h2>
          <p className="mt-1 max-w-[65ch] text-[13.5px] leading-[1.5] text-[var(--ink-secondary)]">
            Rotate the 3D skull/head model to the exact angle you want to practice, pull matching animal photos, and run a timed sketch session.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRandomDrill}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-[var(--ink)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--bg)] hover:opacity-90"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Random animal drill</span>
          </button>
          <a
            href="https://x6ud.github.io/#/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-[3px] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <span>Open full tool</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Practice Session Challenge Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-l-2 border-[var(--accent)] bg-[var(--accent-soft)] p-4">
        <div className="min-w-0 flex-1">
          <span className="text-[11.5px] font-medium text-[var(--accent)]">
            Today’s animal practice drill
          </span>
          <p className="font-serif-display mt-0.5 text-[21px] leading-[1.25] text-[var(--ink)]">
            {species} — {angle}
          </p>
          <p className="mt-1 text-[12.5px] text-[var(--ink-secondary)]">{focus}</p>
        </div>
        {onSendStudyToCard && (
          <button
            type="button"
            onClick={() =>
              onSendStudyToCard(
                `Animal study: ${species} from a ${angle}`,
                focus
              )
            }
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[3px] bg-[var(--accent)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--accent-ink)] hover:opacity-90"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Send to prompt card</span>
          </button>
        )}
      </div>

      {/* Live embedded x6ud Animal Photo Reference Search */}
      <div className="space-y-2">
        <div className="overflow-hidden rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-subtle)]">
          <iframe
            src="https://x6ud.github.io/#/"
            title="Animal Photo Reference Search by x6ud"
            className="h-[520px] w-full bg-white sm:h-[600px]"
            loading="lazy"
            allowFullScreen
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--ink-muted)]">
          <span>
            Drag the 3D head inside the frame to match any tilt, then click any returned photo for reference.
          </span>
          <a
            href="https://x6ud.github.io/#/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline hover:text-[var(--ink)]"
          >
            <span>Open in new tab</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Timed Animal Session + 3-Step Checklist */}
      <div className="grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-5 md:grid-cols-2">
        <div className="border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
          <span className="text-[12px] font-medium text-[var(--ink-muted)]">
            Animal sketch timer
          </span>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono-meta text-[30px] font-medium tabular-nums text-[var(--ink)]">
              {mm}:{ss}
            </span>
            <div className="flex items-center gap-1.5">
              {([2, 5, 10] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleResetTimer(m)}
                  className={`cursor-pointer rounded-[2px] border px-2 py-1 text-[11.5px] tabular-nums ${
                    timerMinutes === m
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                      : 'border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (remaining === 0) setRemaining(timerMinutes * 60);
                setRunning((r) => !r);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-[var(--accent)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--accent-ink)]"
            >
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{running ? 'Pause' : 'Start session'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleResetTimer(timerMinutes)}
              aria-label="Reset timer"
              className="inline-flex cursor-pointer items-center gap-1 rounded-[3px] border border-[var(--border)] px-2.5 py-1.5 text-[12px] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
          <span className="text-[12px] font-medium text-[var(--ink-muted)]">
            Structure checklist
          </span>
          <ol className="mt-2 space-y-1.5 text-[13px] leading-[1.45] text-[var(--ink-secondary)]">
            <li><strong className="font-medium text-[var(--ink)]">1. Simple volumes:</strong> Cranium sphere + boxy snout before placing eyes or nose.</li>
            <li><strong className="font-medium text-[var(--ink)]">2. Centerline wrap:</strong> Curve the midline around the brow and bridge to lock the tilt.</li>
            <li><strong className="font-medium text-[var(--ink)]">3. Matching arcs:</strong> Place ears, eye sockets, and jaw hinge on parallel wrapping curves.</li>
          </ol>
        </div>
      </div>

      <ToolCredit
        name="Animal Photo Reference Search"
        creator="x6ud / x6udpngx"
        url="https://x6ud.github.io/#/"
        description="Open-source interactive 3D head-angle search tool for animal photo references (dogs, big cats, wolves, birds, reptiles, horses, marine life, and more). Click through individual photos on the tool for photographer credits & licenses."
      />
    </div>
  );
}
