import {
  ArrowRight,
  Bookmark,
  Lock,
  Plus,
  RefreshCw,
  Shuffle,
  Sparkles,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  ANALYSIS_ELEMENTS,
  REFLECTIVE_PROMPTS,
  SEED_WORD_SUGGESTIONS,
  SPARK_MOODS,
  SPARK_SUBJECTS,
  SPARK_TWISTS,
  type SavedBrainstormItem,
} from '../data/brainstorming';

const STORAGE_KEY = 'diy-art-school:brainstorm:v1';

interface BrainstormingViewProps {
  onSendIdeaToCard: (sentence: string, constraint: string) => void;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function pickRandom<T>(arr: readonly T[], exclude?: T): T {
  const pool = exclude && arr.length > 1 ? arr.filter((x) => x !== exclude) : arr;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function BrainstormingView({ onSendIdeaToCard }: BrainstormingViewProps) {
  // 1. Learning by Looking (reflective card from Image 2)
  const [promptIdx, setPromptIdx] = useState(0);
  const [chosenElements, setChosenElements] = useState<string[]>([
    'Composition',
    'Color palette',
    'Values & light',
  ]);
  const [reflectionText, setReflectionText] = useState('');
  const [savedToast, setSavedToast] = useState<string | null>(null);

  // 2. Creative Spark Playground (lock & shuffle mashups)
  const [sparkSubject, setSparkSubject] = useState<string>(SPARK_SUBJECTS[0]);
  const [sparkMood, setSparkMood] = useState<string>(SPARK_MOODS[0]);
  const [sparkTwist, setSparkTwist] = useState<string>(SPARK_TWISTS[0]);
  const [lockedSlots, setLockedSlots] = useState({
    subject: false,
    mood: false,
    twist: false,
  });

  // 3. Free-Association Word Web
  const [seedWord, setSeedWord] = useState<string>('rainy bakery');
  const [branchInput, setBranchInput] = useState('');
  const [branches, setBranches] = useState<string[]>([
    'fogged window',
    'warm croissant glow',
    'striped awning',
    'stray cat watching',
  ]);

  // Saved ideas persisted locally
  const [saved, setSaved] = useState<SavedBrainstormItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedBrainstormItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // ignore
    }
  }, [saved]);

  const activePrompt = REFLECTIVE_PROMPTS[promptIdx];

  const flashSaved = (label: string) => {
    setSavedToast(label);
    setTimeout(() => setSavedToast(null), 1800);
  };

  const toggleElement = (el: string) => {
    setChosenElements((prev) =>
      prev.includes(el) ? prev.filter((x) => x !== el) : prev.length < 5 ? [...prev, el] : prev
    );
  };

  const handleSaveReflection = () => {
    const body = reflectionText.trim();
    if (!body) return;
    setSaved((prev) => [
      {
        id: makeId('ref'),
        kind: 'reflection',
        title: activePrompt.question,
        body,
        elements: chosenElements,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    setReflectionText('');
    flashSaved('Reflection saved');
  };

  const handleShuffleSpark = () => {
    if (!lockedSlots.subject) setSparkSubject((cur) => pickRandom(SPARK_SUBJECTS, cur));
    if (!lockedSlots.mood) setSparkMood((cur) => pickRandom(SPARK_MOODS, cur));
    if (!lockedSlots.twist) setSparkTwist((cur) => pickRandom(SPARK_TWISTS, cur));
  };

  const sparkSentence = `${sparkSubject} ${sparkMood}`;

  const handleSaveSpark = () => {
    setSaved((prev) => [
      {
        id: makeId('spark'),
        kind: 'spark',
        title: sparkSentence,
        body: sparkTwist,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    flashSaved('Spark saved');
  };

  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = branchInput.trim();
    if (!clean) return;
    if (!branches.includes(clean)) setBranches((prev) => [...prev, clean]);
    setBranchInput('');
  };

  const handleSaveWeb = () => {
    if (!seedWord.trim() || branches.length === 0) return;
    setSaved((prev) => [
      {
        id: makeId('web'),
        kind: 'web',
        title: `Word web: ${seedWord.trim()}`,
        body: branches.join(' · '),
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    flashSaved('Word web saved');
  };

  return (
    <div className="space-y-9">
      {/* Intro */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div>
          <h3 className="font-serif-display text-[26px] leading-[1.15] text-[var(--ink)]">
            Brainstorming playground
          </h3>
          <p className="mt-1 max-w-[62ch] text-[13.5px] leading-[1.5] text-[var(--ink-secondary)]">
            A calm space to unstick your head, look closer at what draws your eye, and play with loose ideas you can turn into drawings throughout the day.
          </p>
        </div>
        {savedToast && (
          <span className="rounded-[2px] border border-[var(--sage)] bg-[var(--sage-soft)] px-3 py-1 text-[12px] font-medium text-[var(--sage)]">
            {savedToast}
          </span>
        )}
      </div>

      {/* 1. LEARNING BY LOOKING — inspired by the user's ART 103 card */}
      <section className="grid grid-cols-1 overflow-hidden border border-[var(--border)] lg:grid-cols-[1.08fr_0.92fr]">
        {/* Left pond-sage editorial panel */}
        <div
          className="flex flex-col justify-between p-6 text-[#f8f6f0] sm:p-7"
          style={{
            background:
              'linear-gradient(155deg, rgba(72, 108, 93, 0.94) 0%, rgba(58, 90, 79, 0.96) 100%)',
          }}
        >
          <div>
            <span className="font-mono-meta text-[11px] text-[#e7d48f]">
              {activePrompt.tag}
            </span>
            <h4 className="font-serif-display mt-2 text-[26px] leading-[1.15] text-[#fbfaf6]">
              Learning by looking
            </h4>
            <p className="mt-3 max-w-[44ch] text-[13.5px] leading-[1.6] text-[#eef2ef]">
              Train your eyes and mind to see more deeply — in your own work and in the work of others. Learn to give yourself kind, constructive notes and spot why a piece works.
            </p>
            <p className="mt-3 text-[12.5px] text-[#f0dca0]">
              Pick 3–5 elements of your medium to notice today ({chosenElements.length}/5):
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {ANALYSIS_ELEMENTS.map((el) => {
                const active = chosenElements.includes(el);
                return (
                  <button
                    key={el}
                    type="button"
                    onClick={() => toggleElement(el)}
                    className={`cursor-pointer rounded-[2px] border px-2.5 py-1 text-[11.5px] transition-colors ${
                      active
                        ? 'border-[#f0dca0] bg-[#f0dca0]/20 font-medium text-[#fff9e6]'
                        : 'border-white/25 bg-white/5 text-[#e6ece8] hover:border-white/60'
                    }`}
                  >
                    {el}
                  </button>
                );
              })}
            </div>
          </div>
          <p className="mt-5 border-t border-white/20 pt-3 text-[12px] leading-[1.45] text-[#dbe5df]">
            {activePrompt.courseNote}
          </p>
        </div>

        {/* Right crisp ivory Brainstorming Prompt card */}
        <div className="flex flex-col justify-between bg-[var(--surface-elevated)] p-6 sm:p-7">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-[var(--accent)]">
                Brainstorming prompt
              </span>
              <button
                type="button"
                onClick={() => setPromptIdx((i) => (i + 1) % REFLECTIVE_PROMPTS.length)}
                className="inline-flex cursor-pointer items-center gap-1 text-[12px] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Next question
              </button>
            </div>
            <p className="font-serif-display mt-3 text-[23px] leading-[1.28] text-[var(--ink)]">
              {activePrompt.question}
            </p>
            <textarea
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
              rows={4}
              placeholder="Write a messy honest thought here — no one else sees this…"
              className="mt-4 w-full resize-none border border-[var(--border)] bg-[var(--bg)] p-3 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13.5px]"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11.5px] text-[var(--ink-muted)]">
              {chosenElements.length > 0 ? chosenElements.join(' · ') : 'Pick elements on the left'}
            </span>
            <button
              type="button"
              onClick={handleSaveReflection}
              disabled={!reflectionText.trim()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-[var(--ink)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--bg)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Bookmark className="h-3.5 w-3.5" />
              Save note
            </button>
          </div>
        </div>
      </section>

      {/* 2. CREATIVE SPARK PLAYGROUND (Lock & Shuffle Mashups) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-serif-display text-[22px] text-[var(--ink)]">
              Spark playground
            </h4>
            <p className="text-[13px] text-[var(--ink-secondary)]">
              Lock what excites you and shuffle the rest until something sparks.
            </p>
          </div>
          <button
            type="button"
            onClick={handleShuffleSpark}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Shuffle unlocked
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {(
            [
              {
                key: 'subject',
                label: 'Who / What',
                value: sparkSubject,
                locked: lockedSlots.subject,
                shuffle: () => setSparkSubject((c) => pickRandom(SPARK_SUBJECTS, c)),
              },
              {
                key: 'mood',
                label: 'Mood / Light',
                value: sparkMood,
                locked: lockedSlots.mood,
                shuffle: () => setSparkMood((c) => pickRandom(SPARK_MOODS, c)),
              },
              {
                key: 'twist',
                label: 'Playful twist',
                value: sparkTwist,
                locked: lockedSlots.twist,
                shuffle: () => setSparkTwist((c) => pickRandom(SPARK_TWISTS, c)),
              },
            ] as const
          ).map((slot) => (
            <div
              key={slot.key}
              className={`flex flex-col justify-between border p-4 transition-colors ${
                slot.locked
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border)] bg-[var(--surface-elevated)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-medium text-[var(--ink-muted)]">
                  {slot.label}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setLockedSlots((prev) => ({ ...prev, [slot.key]: !prev[slot.key] }))
                    }
                    aria-label={slot.locked ? `Unlock ${slot.label}` : `Lock ${slot.label}`}
                    className="cursor-pointer rounded-[2px] p-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  >
                    {slot.locked ? (
                      <Lock className="h-3.5 w-3.5 text-[var(--accent)]" />
                    ) : (
                      <Unlock className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={slot.shuffle}
                    aria-label={`Shuffle ${slot.label}`}
                    className="cursor-pointer rounded-[2px] p-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="font-serif-display mt-2.5 text-[20px] leading-[1.28] text-[var(--ink)]">
                {slot.value}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onSendIdeaToCard(sparkSentence, sparkTwist)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-[var(--accent)] px-4 py-1.5 text-[12px] font-medium text-[var(--accent-ink)] hover:opacity-90"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Send to prompt card
          </button>
          <button
            type="button"
            onClick={handleSaveSpark}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:border-[var(--accent)]"
          >
            <Bookmark className="h-3.5 w-3.5" />
            Save idea
          </button>
        </div>
      </section>

      {/* 3. WORD-ASSOCIATION BRAIN DUMP */}
      <section className="space-y-3 border-t border-[var(--border)] pt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h4 className="font-serif-display text-[22px] text-[var(--ink)]">
              Word-association web
            </h4>
            <p className="text-[13px] text-[var(--ink-secondary)]">
              Drop one seed word and tumble every visual detail that pops into your head.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SEED_WORD_SUGGESTIONS.slice(0, 4).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => {
                  setSeedWord(w);
                  setBranches([]);
                }}
                className="cursor-pointer rounded-[2px] border border-[var(--border)] px-2 py-0.5 text-[11.5px] text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-[var(--ink-muted)]">Seed:</span>
            <input
              type="text"
              value={seedWord}
              onChange={(e) => setSeedWord(e.target.value)}
              placeholder="e.g. foggy pier"
              className="w-40 border-b border-[var(--border-strong)] bg-transparent py-1 text-base font-medium text-[var(--ink)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13.5px]"
            />
          </div>

          <form onSubmit={handleAddBranch} className="flex min-w-[200px] flex-1 items-center gap-2">
            <input
              type="text"
              value={branchInput}
              onChange={(e) => setBranchInput(e.target.value)}
              placeholder="Add an image, color, sound, or detail…"
              className="flex-1 border-b border-[var(--border-strong)] bg-transparent py-1 text-base text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus-visible:border-[var(--accent)] focus-visible:outline-none sm:text-[13.5px]"
            />
            <button
              type="submit"
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[3px] border border-[var(--border-strong)] px-3 text-[12px] font-medium text-[var(--ink)] hover:border-[var(--accent)]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </form>
        </div>

        {branches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {branches.map((b) => (
              <span
                key={b}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2.5 py-1 text-[12.5px] text-[var(--ink)]"
              >
                <button
                  type="button"
                  onClick={() =>
                    onSendIdeaToCard(
                      `${seedWord.trim() || 'A scene'} featuring ${b}`,
                      `Anchor the piece around “${b}” and keep surrounding details soft.`
                    )
                  }
                  className="cursor-pointer hover:text-[var(--accent)]"
                  title="Send this spark to your prompt card"
                >
                  {b}
                </button>
                <button
                  type="button"
                  onClick={() => setBranches((prev) => prev.filter((x) => x !== b))}
                  aria-label={`Remove ${b}`}
                  className="cursor-pointer text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={handleSaveWeb}
              className="ml-auto inline-flex cursor-pointer items-center gap-1 text-[12px] font-medium text-[var(--accent)] hover:underline"
            >
              Save word web
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        )}
      </section>

      {/* 4. SAVED IDEAS & REFLECTIONS */}
      {saved.length > 0 && (
        <section className="space-y-3 border-t border-[var(--border)] pt-7">
          <span className="block text-[12px] font-medium text-[var(--ink-muted)]">
            Saved ideas &amp; notes ({saved.length})
          </span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {saved.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between border-l-2 border-[var(--sage)] bg-[var(--surface-elevated)] p-4"
              >
                <div>
                  <span className="text-[11px] font-medium text-[var(--sage)]">
                    {item.kind === 'reflection'
                      ? 'Reflection'
                      : item.kind === 'web'
                        ? 'Word web'
                        : 'Idea spark'}
                  </span>
                  <h5 className="font-serif-display mt-0.5 text-[18px] leading-[1.25] text-[var(--ink)]">
                    {item.title}
                  </h5>
                  <p className="mt-1 text-[13px] leading-[1.5] text-[var(--ink-secondary)]">
                    {item.body}
                  </p>
                  {item.elements && item.elements.length > 0 && (
                    <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
                      {item.elements.join(' · ')}
                    </p>
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between text-[12px]">
                  <button
                    type="button"
                    onClick={() =>
                      onSendIdeaToCard(
                        item.kind === 'spark' ? item.title : item.body,
                        item.kind === 'spark'
                          ? item.body
                          : 'Keep it loose — treat this as a quick playful exploration.'
                      )
                    }
                    className="cursor-pointer border-b border-[var(--accent)]/50 font-medium text-[var(--accent)] hover:border-[var(--accent)]"
                  >
                    Try on prompt card
                  </button>
                  <button
                    type="button"
                    onClick={() => setSaved((prev) => prev.filter((x) => x.id !== item.id))}
                    aria-label="Delete saved item"
                    className="cursor-pointer text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
