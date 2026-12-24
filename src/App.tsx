import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Copy,
  HelpCircle,
  Moon,
  PenTool,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  ThumbsDown,
  X,
} from 'lucide-react';
import type {
  ArtPrompt,
  LockState,
  RerollSlot,
  SavedPrompt,
  TasteProfile,
  ThemeMode,
  UserPreferences,
  VibeTag,
} from './types';
import {
  INTENT_META,
  TIME_META,
  TOOL_META,
  createInitialTasteProfile,
  generatePrompt,
  rerollPromptSlot,
} from './data/prompts';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ConstraintCards } from './components/ConstraintCards';
import { FocusTimer } from './components/FocusTimer';
import { SavedDrawer } from './components/SavedDrawer';
import { ShortcutsModal } from './components/ShortcutsModal';
import { playGentleChime } from './utils/chime';

const STORAGE_PREFS = 'first-mark:prefs:v2';
const STORAGE_SAVED = 'first-mark:saved:v2';
const STORAGE_TASTE = 'first-mark:taste:v2';
const STORAGE_THEME = 'first-mark:theme:v1';
const STORAGE_SOUND = 'first-mark:sound:v1';

const EMPTY_LOCKS: LockState = {
  subject: false,
  style: false,
  constraint: false,
  palette: false,
};

function loadPrefs(): UserPreferences | null {
  try {
    const raw = localStorage.getItem(STORAGE_PREFS);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserPreferences;
    if (parsed.intent && parsed.time && parsed.tool) return parsed;
    return null;
  } catch {
    return null;
  }
}

function loadSaved(): SavedPrompt[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED);
    return raw ? (JSON.parse(raw) as SavedPrompt[]) : [];
  } catch {
    return [];
  }
}

function loadTaste(): TasteProfile {
  try {
    const raw = localStorage.getItem(STORAGE_TASTE);
    if (!raw) return createInitialTasteProfile();
    return { ...createInitialTasteProfile(), ...(JSON.parse(raw) as Partial<TasteProfile>) };
  } catch {
    return createInitialTasteProfile();
  }
}

function loadTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(STORAGE_THEME);
    if (raw === 'paper' || raw === 'night') return raw;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches
      ? 'night'
      : 'paper';
  } catch {
    return 'paper';
  }
}

function loadSound(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_SOUND);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(loadTheme);
  const [prefs, setPrefs] = useState<UserPreferences | null>(loadPrefs);
  const [showSetup, setShowSetup] = useState<boolean>(() => loadPrefs() === null);
  const [taste, setTaste] = useState<TasteProfile>(loadTaste);
  const [saved, setSaved] = useState<SavedPrompt[]>(loadSaved);
  const [locks, setLocks] = useState<LockState>(EMPTY_LOCKS);
  const [focusMode, setFocusMode] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'saved' | 'taste'>('saved');
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(loadSound);
  const [toast, setToast] = useState<string | null>(null);
  const [skipStreak, setSkipStreak] = useState(0);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);
  const [promptKey, setPromptKey] = useState(0);

  const activePrefs: UserPreferences = prefs ?? {
    intent: 'practice',
    time: '10m',
    tool: 'pencil',
  };

  const [currentPrompt, setCurrentPrompt] = useState<ArtPrompt>(() =>
    generatePrompt({ prefs: activePrefs, taste: loadTaste() })
  );
  const [history, setHistory] = useState<ArtPrompt[]>([]);
  const recentRef = useRef<string[]>([currentPrompt.sentence]);

  // Timer state synced with energy/time choice
  const [timerTotalSeconds, setTimerTotalSeconds] = useState(
    TIME_META[activePrefs.time].minutes * 60
  );
  const [timerRemaining, setTimerRemaining] = useState(
    TIME_META[activePrefs.time].minutes * 60
  );
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2000);
  }, []);

  // Theme sync
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_THEME, theme);
    } catch {
      // ignore
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        theme === 'night' ? '#171614' : '#F7F4EE'
      );
    }
  }, [theme]);

  // Persist user data locally
  useEffect(() => {
    if (!prefs) return;
    try {
      localStorage.setItem(STORAGE_PREFS, JSON.stringify(prefs));
    } catch {
      // ignore
    }
  }, [prefs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED, JSON.stringify(saved));
    } catch {
      // ignore
    }
  }, [saved]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TASTE, JSON.stringify(taste));
    } catch {
      // ignore
    }
  }, [taste]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SOUND, String(soundEnabled));
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  // Timer countdown
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerFinished(true);
          if (soundEnabled) playGentleChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, soundEnabled]);

  const anyLocked = useMemo(
    () => Object.values(locks).some(Boolean),
    [locks]
  );

  const isSaved = useMemo(
    () => saved.some((item) => item.prompt.id === currentPrompt.id),
    [saved, currentPrompt.id]
  );

  const currentSavedEntry = useMemo(
    () => saved.find((item) => item.prompt.id === currentPrompt.id),
    [saved, currentPrompt.id]
  );

  const handleCompleteSetup = useCallback(
    (nextPrefs: UserPreferences) => {
      setPrefs(nextPrefs);
      setShowSetup(false);
      setLocks(EMPTY_LOCKS);
      setSkipStreak(0);
      setNudgeDismissed(false);

      const seconds = TIME_META[nextPrefs.time].minutes * 60;
      setTimerTotalSeconds(seconds);
      setTimerRemaining(seconds);
      setTimerRunning(false);
      setTimerFinished(false);

      const next = generatePrompt({
        prefs: nextPrefs,
        taste,
        recentSentences: recentRef.current,
      });
      setCurrentPrompt(next);
      setPromptKey((k) => k + 1);
      recentRef.current = [...recentRef.current.slice(-10), next.sentence];
    },
    [taste]
  );

  const handleRoll = useCallback(
    (opts?: { ignoreLocks?: boolean; countAsSkip?: boolean; nextTaste?: TasteProfile }) => {
      const activeLocks = opts?.ignoreLocks ? EMPTY_LOCKS : locks;
      const effectiveTaste = opts?.nextTaste ?? taste;
      const next = generatePrompt({
        prefs: activePrefs,
        taste: effectiveTaste,
        current: currentPrompt,
        locks: activeLocks,
        recentSentences: recentRef.current,
      });

      setHistory((prev) => [...prev.slice(-19), currentPrompt]);
      setCurrentPrompt(next);
      setPromptKey((k) => k + 1);
      recentRef.current = [...recentRef.current.slice(-10), next.sentence];

      if (opts?.countAsSkip !== false) {
        setSkipStreak((s) => s + 1);
      } else {
        setSkipStreak(0);
        setNudgeDismissed(false);
      }
    },
    [activePrefs, taste, currentPrompt, locks]
  );

  const handleRerollSlot = useCallback(
    (slot: RerollSlot) => {
      const updated = rerollPromptSlot(currentPrompt, slot, activePrefs, taste);
      setHistory((prev) => [...prev.slice(-19), currentPrompt]);
      setCurrentPrompt(updated);
      if (slot === 'subject' || slot === 'style') {
        setPromptKey((k) => k + 1);
      }
      setLocks((prev) => ({ ...prev, [slot]: false }));
      const label =
        slot === 'constraint'
          ? 'New mini constraint'
          : `New ${slot}`;
      showToast(label);
    },
    [currentPrompt, activePrefs, taste, showToast]
  );

  const handleBack = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setCurrentPrompt(prev);
    setPromptKey((k) => k + 1);
    setSkipStreak((s) => Math.max(0, s - 1));
  }, [history]);

  const handleToggleLock = useCallback((key: RerollSlot) => {
    setLocks((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleToggleSave = useCallback(() => {
    const exists = saved.some((i) => i.prompt.id === currentPrompt.id);
    if (exists) {
      setSaved((prev) => prev.filter((i) => i.prompt.id !== currentPrompt.id));
      showToast('Removed from saved');
      return;
    }

    setSaved((prev) => [
      { prompt: currentPrompt, savedAt: Date.now(), note: '', done: false },
      ...prev,
    ]);
    // Quietly teach Taste Profile when the user saves a prompt
    setTaste((prev) => ({
      ...prev,
      likedVibes: {
        ...prev.likedVibes,
        [currentPrompt.vibe]: (prev.likedVibes[currentPrompt.vibe] ?? 0) + 1,
      },
      skippedVibes: prev.skippedVibes.filter((v) => v !== currentPrompt.vibe),
      likedCount: prev.likedCount + 1,
    }));
    showToast(`Saved · boosted "${currentPrompt.vibe}"`);
  }, [saved, currentPrompt, showToast]);

  const handleSkipVibe = useCallback(() => {
    const vibe = currentPrompt.vibe;
    const nextTaste: TasteProfile = {
      ...taste,
      skippedVibes: taste.skippedVibes.includes(vibe)
        ? taste.skippedVibes
        : [...taste.skippedVibes, vibe],
      skippedPrompts: taste.skippedPrompts.includes(currentPrompt.subject)
        ? taste.skippedPrompts
        : [...taste.skippedPrompts.slice(-30), currentPrompt.subject],
      skippedCount: taste.skippedCount + 1,
    };
    setTaste(nextTaste);
    setLocks(EMPTY_LOCKS);
    showToast(`Skipped "${vibe}" vibe — undo in Your taste`);
    handleRoll({ ignoreLocks: true, countAsSkip: false, nextTaste });
  }, [currentPrompt, taste, handleRoll, showToast]);

  const handleCopyPrompt = useCallback(async () => {
    const text = `${currentPrompt.sentence}\n\nMini constraint: ${currentPrompt.constraint}\nPalette: ${currentPrompt.palette.name} (${currentPrompt.palette.colors.join(', ')})`;
    try {
      await navigator.clipboard.writeText(text);
      showToast('Prompt copied');
    } catch {
      showToast('Could not copy');
    }
  }, [currentPrompt, showToast]);

  const handleCopyHex = useCallback(
    async (hex: string) => {
      try {
        await navigator.clipboard.writeText(hex);
        showToast(`Copied ${hex}`);
      } catch {
        // ignore
      }
    },
    [showToast]
  );

  const handleJustStart = useCallback(() => {
    setFocusMode(true);
    setSkipStreak(0);
    setNudgeDismissed(false);
    if (timerFinished || timerRemaining === 0) {
      setTimerRemaining(timerTotalSeconds);
      setTimerFinished(false);
    }
    setTimerRunning(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [timerFinished, timerRemaining, timerTotalSeconds]);

  const handleMarkMade = useCallback(() => {
    setSaved((prev) => {
      const exists = prev.some((i) => i.prompt.id === currentPrompt.id);
      if (exists) {
        return prev.map((i) =>
          i.prompt.id === currentPrompt.id ? { ...i, done: true } : i
        );
      }
      return [
        { prompt: currentPrompt, savedAt: Date.now(), note: '', done: true },
        ...prev,
      ];
    });
    setTaste((prev) => ({
      ...prev,
      likedVibes: {
        ...prev.likedVibes,
        [currentPrompt.vibe]: (prev.likedVibes[currentPrompt.vibe] ?? 0) + 1,
      },
      likedCount: prev.likedCount + 1,
    }));
    setTimerRunning(false);
    showToast('Marked as made — nice work');
  }, [currentPrompt, showToast]);

  const handleSelectMinutes = useCallback((minutes: number) => {
    const secs = minutes * 60;
    setTimerTotalSeconds(secs);
    setTimerRemaining(secs);
    setTimerRunning(false);
    setTimerFinished(false);
  }, []);

  const handleToggleTimerRun = useCallback(() => {
    if (timerFinished || timerRemaining === 0) {
      setTimerRemaining(timerTotalSeconds);
      setTimerFinished(false);
      setTimerRunning(true);
      return;
    }
    setTimerRunning((r) => !r);
  }, [timerFinished, timerRemaining, timerTotalSeconds]);

  const handleResetTimer = useCallback(() => {
    setTimerRunning(false);
    setTimerFinished(false);
    setTimerRemaining(timerTotalSeconds);
  }, [timerTotalSeconds]);

  const handleToggleVibeLike = useCallback((vibe: VibeTag) => {
    setTaste((prev) => {
      const curr = prev.likedVibes[vibe] ?? 0;
      const nextLiked = { ...prev.likedVibes };
      if (curr > 0) {
        delete nextLiked[vibe];
      } else {
        nextLiked[vibe] = 1;
      }
      return {
        ...prev,
        likedVibes: nextLiked,
        skippedVibes: prev.skippedVibes.filter((v) => v !== vibe),
      };
    });
  }, []);

  const handleToggleVibeSkip = useCallback((vibe: VibeTag) => {
    setTaste((prev) => {
      const isSkipped = prev.skippedVibes.includes(vibe);
      return {
        ...prev,
        skippedVibes: isSkipped
          ? prev.skippedVibes.filter((v) => v !== vibe)
          : [...prev.skippedVibes, vibe],
      };
    });
  }, []);

  const handleResetTaste = useCallback(() => {
    setTaste(createInitialTasteProfile());
    showToast('Taste profile reset');
  }, [showToast]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (inInput) return;

      if (e.key === 'Escape') {
        if (shortcutsOpen) setShortcutsOpen(false);
        else if (drawerOpen) setDrawerOpen(false);
        else if (focusMode) {
          setFocusMode(false);
          setTimerRunning(false);
        } else if (showSetup && prefs) {
          setShowSetup(false);
        }
        return;
      }

      if (drawerOpen || shortcutsOpen || showSetup) return;

      if (e.code === 'Space' && !focusMode) {
        e.preventDefault();
        handleRoll();
      } else if (e.key === 'ArrowLeft' && !focusMode) {
        e.preventDefault();
        handleBack();
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        if (focusMode) {
          setFocusMode(false);
          setTimerRunning(false);
        } else {
          handleJustStart();
        }
      } else if (e.key.toLowerCase() === 't') {
        e.preventDefault();
        handleToggleTimerRun();
      } else if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleToggleSave();
      } else if (e.key.toLowerCase() === 'v' && !focusMode) {
        e.preventDefault();
        handleSkipVibe();
      } else if (e.key.toLowerCase() === 'c') {
        e.preventDefault();
        handleCopyPrompt();
      } else if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    drawerOpen,
    shortcutsOpen,
    showSetup,
    prefs,
    focusMode,
    handleRoll,
    handleBack,
    handleJustStart,
    handleToggleTimerRun,
    handleToggleSave,
    handleSkipVibe,
    handleCopyPrompt,
  ]);

  const showNudge = !showSetup && !focusMode && !nudgeDismissed && skipStreak >= 5;
  const sessionMinutes = TIME_META[activePrefs.time].minutes;

  return (
    <div className="paper-grain relative flex min-h-screen flex-col">
      {/* Subtle top header */}
      <header className="relative z-20 mx-auto flex w-full max-w-4xl items-center justify-between px-6 pt-6 pb-2 transition-all duration-300">
        {focusMode ? (
          <>
            <span className="font-mono-meta text-[10.5px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
              Focus session · {INTENT_META[currentPrompt.intent].label}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleMarkMade}
                className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-1.5 text-xs text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{currentSavedEntry?.done ? 'Made' : 'Mark made'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFocusMode(false);
                  setTimerRunning(false);
                }}
                className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/80 px-3.5 py-1.5 text-xs text-[var(--ink-secondary)] backdrop-blur-sm transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
              >
                <X className="h-3.5 w-3.5" />
                <span>Exit focus</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => !showSetup && setShowSetup(true)}
              className="flex cursor-pointer items-center gap-2.5 text-left"
              title="First Mark"
            >
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--accent)]"
              />
              <span className="font-serif-display text-[19px] tracking-tight text-[var(--ink)]">
                first mark
              </span>
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setDrawerTab('saved');
                  setDrawerOpen(true);
                }}
                className="flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>Saved</span>
                {saved.length > 0 && (
                  <span className="font-mono-meta rounded-full bg-[var(--bg-subtle)] px-1.5 py-0.2 text-[10px] text-[var(--ink-muted)]">
                    {saved.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerTab('taste');
                  setDrawerOpen(true);
                }}
                className="hidden cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] sm:flex"
              >
                <span>Taste</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'paper' ? 'night' : 'paper'))}
                aria-label={
                  theme === 'paper' ? 'Switch to night mode' : 'Switch to paper mode'
                }
                title={theme === 'paper' ? 'Studio night' : 'Warm paper'}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
              >
                {theme === 'paper' ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setShortcutsOpen(true)}
                aria-label="Keyboard shortcuts"
                title="Shortcuts (?)"
                className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] sm:flex"
              >
                <HelpCircle className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
      </header>

      {/* Main Content: Either Calm 3-Step Setup OR Single Prompt Card */}
      {showSetup ? (
        <main className="relative z-10 flex flex-1 items-center justify-center">
          <OnboardingFlow
            initial={prefs}
            onComplete={handleCompleteSetup}
            onCancel={prefs ? () => setShowSetup(false) : undefined}
          />
        </main>
      ) : (
        <main
          className={`relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 ${
            focusMode ? 'py-4 sm:py-6' : 'py-6 sm:py-10'
          }`}
        >
          {/* Quiet Session Summary Pill — click to retune your 3 choices */}
          {!focusMode && (
            <button
              type="button"
              onClick={() => setShowSetup(true)}
              className="mb-6 flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-[12px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
              title="Change intent, time, or tools"
            >
              <span>{INTENT_META[activePrefs.intent].label}</span>
              <span className="text-[var(--ink-muted)]">·</span>
              <span>{TIME_META[activePrefs.time].label}</span>
              <span className="text-[var(--ink-muted)]">·</span>
              <span>{TOOL_META[activePrefs.tool].shortLabel}</span>
              <SlidersHorizontal className="ml-1 h-3 w-3 text-[var(--ink-muted)]" />
            </button>
          )}

          {/* The ONE Prompt Card */}
          <section
            aria-live="polite"
            className={`relative w-full rounded-[28px] border border-[var(--border)] bg-[var(--surface-elevated)] px-6 transition-all duration-500 ${
              focusMode
                ? 'max-w-2xl border-transparent bg-transparent py-6 shadow-none sm:px-10 sm:py-8'
                : 'py-8 sm:px-12 sm:py-11'
            }`}
            style={{
              boxShadow: focusMode ? 'none' : 'var(--shadow-card)',
            }}
          >
            {/* Card top metadata + Save / Skip Vibe / Copy */}
            <div className="mb-5 flex items-center justify-between gap-3">
              <span className="font-mono-meta text-[10.5px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                <span className="whitespace-nowrap">
                  {currentPrompt.vibe} · {TIME_META[currentPrompt.time].shortLabel}
                </span>
                {anyLocked && !focusMode && (
                  <span className="ml-2 whitespace-nowrap text-[var(--accent)]">
                    · {Object.values(locks).filter(Boolean).length} locked
                  </span>
                )}
              </span>

              {!focusMode && (
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={handleToggleSave}
                    aria-label={isSaved ? 'Remove bookmark' : 'Save & like prompt'}
                    title={isSaved ? 'Saved (S)' : 'Save & boost this vibe (S)'}
                    className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors ${
                      isSaved
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <Bookmark
                      className="h-4 w-4"
                      fill={isSaved ? 'currentColor' : 'none'}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={handleSkipVibe}
                    aria-label={`Skip ${currentPrompt.vibe} vibe`}
                    title={`Not my vibe — hide "${currentPrompt.vibe}" (V)`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)]"
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    aria-label="Copy prompt"
                    title="Copy prompt (C)"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Prompt Headline */}
            <div key={promptKey} className="animate-prompt-reveal">
              <h1
                className={`font-serif-display font-normal tracking-[-0.015em] text-[var(--ink)] ${
                  focusMode
                    ? 'text-center text-[28px] leading-[1.3] sm:text-[38px]'
                    : 'text-[25px] leading-[1.32] sm:text-[33px]'
                }`}
              >
                {currentPrompt.sentence}
              </h1>

              {/* In Focus Mode, highlight ONLY the Mini Constraint + Palette */}
              {focusMode ? (
                <div className="mt-7 flex flex-col items-center gap-4">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-4 py-1.5 text-[13px] text-[var(--ink)]">
                    <span className="font-mono-meta text-[10px] tracking-[0.12em] text-[var(--accent)] uppercase">
                      Constraint
                    </span>
                    <span>{currentPrompt.constraint}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {currentPrompt.palette.colors.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => handleCopyHex(hex)}
                        title={`Copy ${hex}`}
                        className="h-5 w-5 cursor-pointer rounded-full border border-[var(--border-strong)] transition-transform hover:scale-110"
                        style={{ backgroundColor: hex }}
                      >
                        <span className="sr-only">Copy {hex}</span>
                      </button>
                    ))}
                    <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                      {currentPrompt.palette.name}
                    </span>
                  </div>
                </div>
              ) : (
                /* Smart Reroll modular pieces — reroll just ONE slot in one click */
                <ConstraintCards
                  prompt={currentPrompt}
                  locks={locks}
                  onToggleLock={handleToggleLock}
                  onRerollSlot={handleRerollSlot}
                  onCopyHex={handleCopyHex}
                />
              )}
            </div>

            {/* Focus Mode timer */}
            {focusMode && (
              <div className="mt-9 flex justify-center border-t border-[var(--border)] pt-8">
                <FocusTimer
                  totalSeconds={timerTotalSeconds}
                  remainingSeconds={timerRemaining}
                  isRunning={timerRunning}
                  isFinished={timerFinished}
                  soundEnabled={soundEnabled}
                  onToggleRun={handleToggleTimerRun}
                  onReset={handleResetTimer}
                  onSelectMinutes={handleSelectMinutes}
                  onToggleSound={() => setSoundEnabled((s) => !s)}
                  compact
                />
              </div>
            )}
          </section>

          {/* Anti-paralysis gentle nudge */}
          {showNudge && (
            <div className="mt-5 flex w-full max-w-xl items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/25 bg-[var(--accent-soft)] px-4 py-3 text-[13px] text-[var(--ink)]">
              <div className="flex items-start gap-2.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                <p className="leading-snug text-[var(--ink-secondary)]">
                  Overthinking it? Try hitting{' '}
                  <strong className="font-medium text-[var(--ink)]">↻</strong> on just the style, or{' '}
                  <button
                    type="button"
                    onClick={handleJustStart}
                    className="cursor-pointer font-medium text-[var(--ink)] underline decoration-[var(--accent)] underline-offset-2"
                  >
                    just start for {sessionMinutes}m
                  </button>
                  .
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNudgeDismissed(true)}
                aria-label="Dismiss tip"
                className="shrink-0 cursor-pointer rounded-full p-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Action Bar */}
          {!focusMode && (
            <div className="mt-6 flex w-full flex-col items-center gap-3.5">
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={history.length === 0}
                  aria-label="Previous prompt"
                  title="Previous prompt (←)"
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleRoll()}
                  className="group flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-5 text-[14px] font-medium text-[var(--ink)] transition-all hover:border-[var(--ink)] active:scale-[0.98]"
                >
                  <RefreshCw className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-180" />
                  <span>{anyLocked ? 'Reroll unlocked' : 'New prompt'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleJustStart}
                  className="flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[var(--ink)] px-6 text-[14px] font-medium text-[var(--bg)] transition-all hover:opacity-90 active:scale-[0.98]"
                >
                  <PenTool className="h-3.5 w-3.5" />
                  <span>Just start · {sessionMinutes}m</span>
                </button>
              </div>

              <p className="font-mono-meta hidden text-[11px] text-[var(--ink-muted)] sm:block">
                <span className="text-[var(--ink-secondary)]">space</span> new ·{' '}
                <span className="text-[var(--ink-secondary)]">s</span> save ·{' '}
                <span className="text-[var(--ink-secondary)]">v</span> skip vibe ·{' '}
                <span className="text-[var(--ink-secondary)]">f</span> just start
              </p>
            </div>
          )}
        </main>
      )}

      {/* Quiet footer */}
      <footer
        className={`relative z-10 mx-auto w-full max-w-4xl px-6 pb-6 text-center transition-opacity duration-300 ${
          focusMode ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <p className="text-[12px] text-[var(--ink-muted)]">
          {showSetup
            ? 'One card at a time. No endless scrolling.'
            : INTENT_META[activePrefs.intent].hint}
        </p>
      </footer>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="animate-toast-in fixed top-5 left-1/2 z-50 rounded-full bg-[var(--ink)] px-4 py-2 text-xs font-medium text-[var(--bg)] shadow-lg"
        >
          {toast}
        </div>
      )}

      {/* Saved & Taste Profile Drawer */}
      <SavedDrawer
        open={drawerOpen}
        initialTab={drawerTab}
        items={saved}
        taste={taste}
        onClose={() => setDrawerOpen(false)}
        onLoadPrompt={(p) => {
          setHistory((prev) => [...prev.slice(-19), currentPrompt]);
          setCurrentPrompt(p);
          setPrefs({ intent: p.intent, time: p.time, tool: p.tool });
          setShowSetup(false);
          setPromptKey((k) => k + 1);
          const secs = TIME_META[p.time].minutes * 60;
          setTimerTotalSeconds(secs);
          setTimerRemaining(secs);
          setTimerRunning(false);
          setTimerFinished(false);
        }}
        onToggleDone={(id) =>
          setSaved((prev) =>
            prev.map((item) =>
              item.prompt.id === id ? { ...item, done: !item.done } : item
            )
          )
        }
        onUpdateNote={(id, note) =>
          setSaved((prev) =>
            prev.map((item) =>
              item.prompt.id === id ? { ...item, note } : item
            )
          )
        }
        onRemove={(id) =>
          setSaved((prev) => prev.filter((item) => item.prompt.id !== id))
        }
        onToggleVibeLike={handleToggleVibeLike}
        onToggleVibeSkip={handleToggleVibeSkip}
        onResetTaste={handleResetTaste}
      />

      <ShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
    </div>
  );
}
