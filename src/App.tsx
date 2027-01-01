import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  Check,
  Copy,
  GraduationCap,
  HelpCircle,
  MapPin,
  Moon,
  PenTool,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  ThumbsDown,
  Wrench,
  X,
} from 'lucide-react';
import type {
  ArtPrompt,
  ColorPalette,
  LockState,
  RerollSlot,
  SavedPrompt,
  SketchbookLogEntry,
  TasteProfile,
  ThemeMode,
  TimeEnergy,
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
import { SavedDrawer, type DrawerTab } from './components/SavedDrawer';
import { GoDeeperDrawer } from './components/GoDeeperDrawer';
import { SchoolModal, type SchoolTab } from './components/SchoolModal';
import { PracticeStudioModal, type StudioToolId } from './components/studio/PracticeStudioModal';
import { SketchbookLogModal } from './components/SketchbookLogModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import type { StructuredExercise } from './data/schoolLibrary';
import type { FundamentalDrill } from './data/fundamentals';
import { playGentleChime } from './utils/chime';

const STORAGE_PREFS = 'first-mark:prefs:v2';
const STORAGE_SAVED = 'first-mark:saved:v2';
const STORAGE_LOG = 'first-mark:log:v1';
const STORAGE_TASTE = 'first-mark:taste:v2';
const STORAGE_THEME = 'first-mark:theme:v1';
const STORAGE_SOUND = 'first-mark:sound:v1';
const STORAGE_CAREER = 'first-mark:career:v1';
const STORAGE_DRILLS = 'first-mark:drills:v1';

const EMPTY_LOCKS: LockState = {
  subject: false,
  style: false,
  constraint: false,
  palette: false,
};

function defaultTimerMinutesFor(time: TimeEnergy): 5 | 10 | 25 {
  if (time === '10m') return 10;
  return 25;
}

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

function loadLog(): SketchbookLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_LOG);
    return raw ? (JSON.parse(raw) as SketchbookLogEntry[]) : [];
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

function loadCareerSteps(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_CAREER);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function loadCompletedDrills(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_DRILLS);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(loadTheme);
  const [prefs, setPrefs] = useState<UserPreferences | null>(loadPrefs);
  const [showSetup, setShowSetup] = useState<boolean>(() => loadPrefs() === null);
  const [taste, setTaste] = useState<TasteProfile>(loadTaste);
  const [saved, setSaved] = useState<SavedPrompt[]>(loadSaved);
  const [logEntries, setLogEntries] = useState<SketchbookLogEntry[]>(loadLog);
  const [locks, setLocks] = useState<LockState>(EMPTY_LOCKS);
  const [focusMode, setFocusMode] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('saved');
  const [goDeeperOpen, setGoDeeperOpen] = useState(false);
  const [schoolOpen, setSchoolOpen] = useState(false);
  const [schoolTab, setSchoolTab] = useState<SchoolTab>('fundamentals');
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioTool, setStudioTool] = useState<StudioToolId>('color');
  const [careerSteps, setCareerSteps] = useState<string[]>(loadCareerSteps);
  const [completedDrills, setCompletedDrills] = useState<string[]>(loadCompletedDrills);
  const [logModalOpen, setLogModalOpen] = useState(false);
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

  // Built-in 5 / 10 / 25 minute "Just Start" timer
  const initialTimerSecs = defaultTimerMinutesFor(activePrefs.time) * 60;
  const [timerTotalSeconds, setTimerTotalSeconds] = useState(initialTimerSecs);
  const [timerRemaining, setTimerRemaining] = useState(initialTimerSecs);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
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
      localStorage.setItem(STORAGE_LOG, JSON.stringify(logEntries));
    } catch {
      // ignore
    }
  }, [logEntries]);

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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CAREER, JSON.stringify(careerSteps));
    } catch {
      // ignore
    }
  }, [careerSteps]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DRILLS, JSON.stringify(completedDrills));
    } catch {
      // ignore
    }
  }, [completedDrills]);

  // Timer countdown — opens Sketchbook Log modal softly on completion
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerFinished(true);
          if (soundEnabled) playGentleChime();
          setLogModalOpen(true);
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

  const currentTimerMinutes = Math.max(1, Math.round(timerTotalSeconds / 60));

  const elapsedMinutesForLog = useMemo(() => {
    if (timerFinished || timerRemaining === 0) return currentTimerMinutes;
    const elapsedSeconds = timerTotalSeconds - timerRemaining;
    if (elapsedSeconds >= 60) return Math.round(elapsedSeconds / 60);
    return currentTimerMinutes;
  }, [timerFinished, timerRemaining, timerTotalSeconds, currentTimerMinutes]);

  const handleCompleteSetup = useCallback(
    (nextPrefs: UserPreferences) => {
      setPrefs(nextPrefs);
      setShowSetup(false);
      setLocks(EMPTY_LOCKS);
      setSkipStreak(0);
      setNudgeDismissed(false);

      const seconds = defaultTimerMinutesFor(nextPrefs.time) * 60;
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
        slot === 'subject'
          ? `New ${INTENT_META[currentPrompt.intent].cardLabel.toLowerCase()}`
          : slot === 'style'
            ? 'New style direction'
            : slot === 'constraint'
              ? 'New mini constraint'
              : 'New palette';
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
    setTaste((prev) => ({
      ...prev,
      likedVibes: {
        ...prev.likedVibes,
        [currentPrompt.vibe]: (prev.likedVibes[currentPrompt.vibe] ?? 0) + 1,
      },
      likedStyles: {
        ...prev.likedStyles,
        [currentPrompt.style]: (prev.likedStyles[currentPrompt.style] ?? 0) + 1,
      },
      skippedVibes: prev.skippedVibes.filter((v) => v !== currentPrompt.vibe),
      skippedStyles: prev.skippedStyles.filter((s) => s !== currentPrompt.style),
      likedCount: prev.likedCount + 1,
    }));
    showToast(`Saved · boosted "${currentPrompt.vibe}"`);
  }, [saved, currentPrompt, showToast]);

  const handleSkipVibe = useCallback(() => {
    const vibe = currentPrompt.vibe;
    const style = currentPrompt.style;
    const nextTaste: TasteProfile = {
      ...taste,
      skippedVibes: taste.skippedVibes.includes(vibe)
        ? taste.skippedVibes
        : [...taste.skippedVibes, vibe],
      skippedStyles: taste.skippedStyles.includes(style)
        ? taste.skippedStyles
        : [...taste.skippedStyles.slice(-20), style],
      skippedPrompts: taste.skippedPrompts.includes(currentPrompt.subject)
        ? taste.skippedPrompts
        : [...taste.skippedPrompts.slice(-30), currentPrompt.subject],
      skippedCount: taste.skippedCount + 1,
    };
    setTaste(nextTaste);
    setLocks(EMPTY_LOCKS);
    showToast(`Not my vibe — skipped "${vibe}"`);
    handleRoll({ ignoreLocks: true, countAsSkip: false, nextTaste });
  }, [currentPrompt, taste, handleRoll, showToast]);

  const handleCopyPrompt = useCallback(async () => {
    const text = `${INTENT_META[currentPrompt.intent].cardLabel}: ${currentPrompt.subject}\nStyle direction: ${currentPrompt.style}\nMini constraint: ${currentPrompt.constraint}\nPalette: ${currentPrompt.palette.name} (${currentPrompt.palette.colors.join(', ')})`;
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

  const handleOpenLogModal = useCallback(() => {
    setTimerRunning(false);
    setLogModalOpen(true);
  }, []);

  const handleSaveLogEntry = useCallback(
    (skills: string[], note: string) => {
      const entry: SketchbookLogEntry = {
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        promptId: currentPrompt.id,
        sentence: currentPrompt.subject,
        intent: currentPrompt.intent,
        minutes: elapsedMinutesForLog,
        skills,
        note,
        completedAt: Date.now(),
      };
      setLogEntries((prev) => [entry, ...prev]);

      // Mark saved card as done if it exists
      setSaved((prev) =>
        prev.map((item) =>
          item.prompt.id === currentPrompt.id ? { ...item, done: true } : item
        )
      );

      // Completing a prompt teaches the taste profile that you enjoy this vibe & style
      setTaste((prev) => ({
        ...prev,
        likedVibes: {
          ...prev.likedVibes,
          [currentPrompt.vibe]: (prev.likedVibes[currentPrompt.vibe] ?? 0) + 1,
        },
        likedStyles: {
          ...prev.likedStyles,
          [currentPrompt.style]: (prev.likedStyles[currentPrompt.style] ?? 0) + 1,
        },
        likedCount: prev.likedCount + 1,
      }));

      setLogModalOpen(false);
      setFocusMode(false);
      setTimerRunning(false);
      setTimerFinished(false);
      setTimerRemaining(timerTotalSeconds);
      showToast('Added to My Sketchbook Log');
    },
    [currentPrompt, elapsedMinutesForLog, timerTotalSeconds, showToast]
  );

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

  const handleRestoreSkippedStyle = useCallback((style: string) => {
    setTaste((prev) => ({
      ...prev,
      skippedStyles: prev.skippedStyles.filter((s) => s !== style),
    }));
  }, []);

  const handleUseDrillFromGuide = useCallback(
    (drill: string) => {
      setHistory((prev) => [...prev.slice(-19), currentPrompt]);
      setCurrentPrompt((prev) => ({
        ...prev,
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        intent: 'practice',
        subject: drill,
        sentence: drill,
      }));
      setPromptKey((k) => k + 1);
      setLocks(EMPTY_LOCKS);
      showToast('Loaded style drill onto your card');
    },
    [currentPrompt, showToast]
  );

  const handleToggleCareerStep = useCallback((id: string) => {
    setCareerSteps((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleToggleDrillComplete = useCallback((id: string) => {
    setCompletedDrills((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handlePracticeFundamentalDrill = useCallback(
    (drill: FundamentalDrill) => {
      setHistory((prev) => [...prev.slice(-19), currentPrompt]);
      setCurrentPrompt((prev) => ({
        ...prev,
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        intent: 'practice',
        vibe: drill.vibe,
        subject: drill.promptText,
        constraint: drill.constraint,
        sentence: drill.promptText,
      }));
      setShowSetup(false);
      setPromptKey((k) => k + 1);
      setLocks(EMPTY_LOCKS);
      const secs = drill.minutes * 60;
      setTimerTotalSeconds(secs);
      setTimerRemaining(secs);
      setTimerRunning(false);
      setTimerFinished(false);
      showToast(`Loaded "${drill.title}" (${drill.minutes}m)`);
    },
    [currentPrompt, showToast]
  );

  const handleStartExercise = useCallback(
    (exercise: StructuredExercise) => {
      setHistory((prev) => [...prev.slice(-19), currentPrompt]);
      setCurrentPrompt((prev) => ({
        ...prev,
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        intent: 'practice',
        vibe: exercise.vibe,
        subject: exercise.promptText,
        sentence: exercise.promptText,
      }));
      setShowSetup(false);
      setPromptKey((k) => k + 1);
      setLocks(EMPTY_LOCKS);
      const secs = exercise.minutes * 60;
      setTimerTotalSeconds(secs);
      setTimerRemaining(secs);
      setTimerRunning(false);
      setTimerFinished(false);
      showToast(`Loaded "${exercise.title}" (${exercise.minutes}m)`);
    },
    [currentPrompt, showToast]
  );

  const handleUseStyleDrillFromLibrary = useCallback(
    (drill: string, vibe: VibeTag) => {
      setHistory((prev) => [...prev.slice(-19), currentPrompt]);
      setCurrentPrompt((prev) => ({
        ...prev,
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        intent: 'practice',
        vibe,
        subject: drill,
        sentence: drill,
      }));
      setShowSetup(false);
      setPromptKey((k) => k + 1);
      setLocks(EMPTY_LOCKS);
      showToast(`Loaded ${vibe} style drill`);
    },
    [currentPrompt, showToast]
  );

  const handleApplyStudioPalette = useCallback(
    (palette: ColorPalette) => {
      setCurrentPrompt((prev) => ({
        ...prev,
        palette,
      }));
      setLocks((prev) => ({ ...prev, palette: true }));
      showToast(`Applied "${palette.name}" palette (locked)`);
    },
    [showToast]
  );

  const handleSendCharacterToCard = useCallback(
    (promptText: string, constraint: string) => {
      setHistory((prev) => [...prev.slice(-19), currentPrompt]);
      setCurrentPrompt((prev) => ({
        ...prev,
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        intent: 'piece',
        vibe: 'Whimsical',
        subject: promptText,
        constraint,
        sentence: promptText,
      }));
      setShowSetup(false);
      setPromptKey((k) => k + 1);
      setLocks(EMPTY_LOCKS);
      showToast('Loaded character design brief onto card');
    },
    [currentPrompt, showToast]
  );

  const handleSendDailyStudyToCard = useCallback(
    (promptText: string, constraint: string, palette: ColorPalette, title: string) => {
      setHistory((prev) => [...prev.slice(-19), currentPrompt]);
      setCurrentPrompt((prev) => ({
        ...prev,
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        intent: 'piece',
        vibe: 'Atmospheric',
        subject: promptText,
        constraint,
        palette,
        sentence: promptText,
      }));
      setShowSetup(false);
      setPromptKey((k) => k + 1);
      setLocks(EMPTY_LOCKS);
      showToast(`Loaded "${title}" master study`);
    },
    [currentPrompt, showToast]
  );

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
        if (logModalOpen) setLogModalOpen(false);
        else if (shortcutsOpen) setShortcutsOpen(false);
        else if (studioOpen) setStudioOpen(false);
        else if (schoolOpen) setSchoolOpen(false);
        else if (goDeeperOpen) setGoDeeperOpen(false);
        else if (drawerOpen) setDrawerOpen(false);
        else if (focusMode) {
          setFocusMode(false);
          setTimerRunning(false);
        } else if (showSetup && prefs) {
          setShowSetup(false);
        }
        return;
      }

      if (logModalOpen || studioOpen || schoolOpen || goDeeperOpen || drawerOpen || shortcutsOpen || showSetup) return;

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
      } else if (e.key.toLowerCase() === 'g' && !focusMode) {
        e.preventDefault();
        setGoDeeperOpen(true);
      } else if (e.key.toLowerCase() === 'l' && !focusMode) {
        e.preventDefault();
        setSchoolTab('fundamentals');
        setSchoolOpen(true);
      } else if (e.key.toLowerCase() === 'p' && !focusMode) {
        e.preventDefault();
        setStudioTool('color');
        setStudioOpen(true);
      } else if (e.key.toLowerCase() === 'm' && !focusMode) {
        e.preventDefault();
        setStudioTool('local');
        setStudioOpen(true);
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
    logModalOpen,
    studioOpen,
    schoolOpen,
    goDeeperOpen,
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

  return (
    <div className="paper-grain relative flex min-h-screen flex-col">
      {/* Subtle top header */}
      <header className="relative z-20 mx-auto flex w-full max-w-4xl items-center justify-between px-6 pt-6 pb-2 transition-all duration-300">
        {focusMode ? (
          <>
            <span className="font-mono-meta text-[10.5px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
              Focus session · {INTENT_META[currentPrompt.intent].cardLabel}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleOpenLogModal}
                className="flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-1.5 text-xs text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Done</span>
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
              title="DIY Art School"
            >
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--accent)]"
              />
              <span className="font-serif-display text-[19px] tracking-tight text-[var(--ink)]">
                diy art school
              </span>
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setStudioTool('local');
                  setStudioOpen(true);
                }}
                aria-label="Art Around You — museums, galleries, workshops and local markets"
                title="Art Around You (M)"
                className="flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Near me</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStudioTool('dailyart');
                  setStudioOpen(true);
                }}
                aria-label="Interactive Practice Tools Studio"
                title="Practice Tools & Daily Art (P)"
                className="flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
              >
                <Wrench className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Tools</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSchoolTab('fundamentals');
                  setSchoolOpen(true);
                }}
                aria-label="DIY Art School Library & Fundamentals"
                title="Fundamentals, books, exercises, videos, artists, supplies & career (L)"
                className="flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Library</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerTab('log');
                  setDrawerOpen(true);
                }}
                aria-label="My Sketchbook Log"
                title="My Sketchbook Log"
                className="flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Log</span>
                {logEntries.length > 0 && (
                  <span className="font-mono-meta rounded-full bg-[var(--bg-subtle)] px-1.5 py-0.2 text-[10px] text-[var(--ink-muted)]">
                    {logEntries.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setDrawerTab('saved');
                  setDrawerOpen(true);
                }}
                aria-label="Saved prompts"
                title="Saved prompts"
                className="flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Saved</span>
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

      {/* Main Content */}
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
            focusMode ? 'py-4 sm:py-6' : 'py-5 sm:py-8'
          }`}
        >
          {/* Quiet Session Summary Pill */}
          {!focusMode && (
            <button
              type="button"
              onClick={() => setShowSetup(true)}
              className="mb-5 flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-[12px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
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

          {/* The ONE Tailored Card */}
          <section
            aria-live="polite"
            className={`relative w-full rounded-[28px] border border-[var(--border)] bg-[var(--surface-elevated)] px-6 transition-all duration-500 ${
              focusMode
                ? 'max-w-2xl border-transparent bg-transparent py-6 shadow-none sm:px-10 sm:py-8'
                : 'py-7 sm:px-11 sm:py-10'
            }`}
            style={{
              boxShadow: focusMode ? 'none' : 'var(--shadow-card)',
            }}
          >
            {/* Card top metadata + labeled Save / Not my vibe / Copy */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-meta text-[10.5px] tracking-[0.14em] text-[var(--ink-muted)] uppercase">
                <span className="whitespace-nowrap">
                  {INTENT_META[currentPrompt.intent].cardLabel} · {currentPrompt.vibe}
                </span>
                {anyLocked && !focusMode && (
                  <span className="ml-2 whitespace-nowrap text-[var(--accent)]">
                    · {Object.values(locks).filter(Boolean).length} locked
                  </span>
                )}
              </span>

              {!focusMode && (
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setGoDeeperOpen(true)}
                    aria-label="Go deeper — style breakdown, artists, books and supplies"
                    title="DIY Art School (G)"
                    className="flex h-7 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border)] px-2.5 text-[11.5px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)]/60 hover:text-[var(--accent)]"
                  >
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>Go deeper</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleSave}
                    aria-label={isSaved ? 'Remove saved prompt' : 'Save prompt'}
                    title={isSaved ? 'Saved (S)' : 'Save & boost this vibe (S)'}
                    className={`flex h-7 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-[11.5px] font-medium transition-colors ${
                      isSaved
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <Bookmark
                      className="h-3 w-3"
                      fill={isSaved ? 'currentColor' : 'none'}
                    />
                    <span>{isSaved ? 'Saved' : 'Save'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSkipVibe}
                    aria-label={`Not my vibe — skip ${currentPrompt.vibe}`}
                    title={`Teach the tool to skip "${currentPrompt.vibe}" and this style (V)`}
                    className="flex h-7 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border)] px-2.5 text-[11.5px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
                  >
                    <ThumbsDown className="h-3 w-3" />
                    <span>Not my vibe</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    aria-label="Copy prompt"
                    title="Copy prompt (C)"
                    className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
                  >
                    <Copy className="h-3.5 w-3.5" />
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
                    : 'text-[24px] leading-[1.32] sm:text-[32px]'
                }`}
              >
                {currentPrompt.sentence}
              </h1>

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
                <>
                  {/* 3-Part Lock & Swap cards (The What / Style Direction / Mini Constraint) + Palette */}
                  <ConstraintCards
                    prompt={currentPrompt}
                    locks={locks}
                    onToggleLock={handleToggleLock}
                    onRerollSlot={handleRerollSlot}
                    onCopyHex={handleCopyHex}
                  />

                  {/* Built-in "Just Start" 5 / 10 / 25-min Timer right on the card */}
                  <FocusTimer
                    variant="inline"
                    totalSeconds={timerTotalSeconds}
                    remainingSeconds={timerRemaining}
                    isRunning={timerRunning}
                    isFinished={timerFinished}
                    soundEnabled={soundEnabled}
                    onToggleRun={handleToggleTimerRun}
                    onReset={handleResetTimer}
                    onSelectMinutes={handleSelectMinutes}
                    onToggleSound={() => setSoundEnabled((s) => !s)}
                    onDone={handleOpenLogModal}
                    onExpandFocus={handleJustStart}
                  />
                </>
              )}
            </div>

            {/* Focus Mode expanded timer */}
            {focusMode && (
              <div className="mt-9 flex justify-center border-t border-[var(--border)] pt-8">
                <FocusTimer
                  variant="focus"
                  totalSeconds={timerTotalSeconds}
                  remainingSeconds={timerRemaining}
                  isRunning={timerRunning}
                  isFinished={timerFinished}
                  soundEnabled={soundEnabled}
                  onToggleRun={handleToggleTimerRun}
                  onReset={handleResetTimer}
                  onSelectMinutes={handleSelectMinutes}
                  onToggleSound={() => setSoundEnabled((s) => !s)}
                  onDone={handleOpenLogModal}
                />
              </div>
            )}
          </section>

          {/* Anti-paralysis gentle nudge */}
          {showNudge && (
            <div className="mt-4 flex w-full max-w-xl items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/25 bg-[var(--accent-soft)] px-4 py-3 text-[13px] text-[var(--ink)]">
              <div className="flex items-start gap-2.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                <p className="leading-snug text-[var(--ink-secondary)]">
                  Overthinking it?{' '}
                  <strong className="font-medium text-[var(--ink)]">Lock</strong> one part you like and tap{' '}
                  <strong className="font-medium text-[var(--ink)]">Swap</strong>, or hit{' '}
                  <button
                    type="button"
                    onClick={handleJustStart}
                    className="cursor-pointer font-medium text-[var(--ink)] underline decoration-[var(--accent)] underline-offset-2"
                  >
                    Just start ({currentTimerMinutes}m)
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

          {/* Bottom card actions */}
          {!focusMode && (
            <div className="mt-5 flex w-full flex-col items-center gap-3">
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={history.length === 0}
                  aria-label="Previous prompt"
                  title="Previous prompt (←)"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleRoll()}
                  className="group flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-5 text-[13.5px] font-medium text-[var(--ink)] transition-all hover:border-[var(--ink)] active:scale-[0.98]"
                >
                  <RefreshCw className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-180" />
                  <span>{anyLocked ? 'Swap unlocked' : 'New prompt'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleJustStart}
                  className="flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-[13.5px] font-medium text-[var(--bg)] transition-all hover:opacity-90 active:scale-[0.98]"
                >
                  <PenTool className="h-3.5 w-3.5" />
                  <span>Focus mode · {currentTimerMinutes}m</span>
                </button>
              </div>

              <p className="font-mono-meta hidden text-[11px] text-[var(--ink-muted)] sm:block">
                <span className="text-[var(--ink-secondary)]">space</span> new ·{' '}
                <span className="text-[var(--ink-secondary)]">g</span> go deeper ·{' '}
                <span className="text-[var(--ink-secondary)]">s</span> save ·{' '}
                <span className="text-[var(--ink-secondary)]">v</span> not my vibe ·{' '}
                <span className="text-[var(--ink-secondary)]">f</span> focus mode
              </p>
            </div>
          )}
        </main>
      )}

      {/* Quiet footer */}
      <footer
        className={`relative z-10 mx-auto w-full max-w-4xl px-6 pb-5 text-center transition-opacity duration-300 ${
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
          className="animate-toast-in fixed bottom-5 left-1/2 z-50 rounded-full bg-[var(--ink)] px-4 py-2 text-xs font-medium text-[var(--bg)] shadow-lg sm:top-5 sm:bottom-auto"
        >
          {toast}
        </div>
      )}

      {/* Saved / Log / Taste Profile Drawer */}
      <SavedDrawer
        open={drawerOpen}
        initialTab={drawerTab}
        items={saved}
        logEntries={logEntries}
        taste={taste}
        onClose={() => setDrawerOpen(false)}
        onLoadPrompt={(p) => {
          setHistory((prev) => [...prev.slice(-19), currentPrompt]);
          setCurrentPrompt(p);
          setPrefs({ intent: p.intent, time: p.time, tool: p.tool });
          setShowSetup(false);
          setPromptKey((k) => k + 1);
          const secs = defaultTimerMinutesFor(p.time) * 60;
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
        onRemoveLogEntry={(id) =>
          setLogEntries((prev) => prev.filter((entry) => entry.id !== id))
        }
        onToggleVibeLike={handleToggleVibeLike}
        onToggleVibeSkip={handleToggleVibeSkip}
        onRestoreSkippedStyle={handleRestoreSkippedStyle}
        onResetTaste={handleResetTaste}
      />

      {/* Version 2: DIY Art School "Go Deeper" Drawer */}
      <GoDeeperDrawer
        open={goDeeperOpen}
        prompt={currentPrompt}
        activeTool={activePrefs.tool}
        onClose={() => setGoDeeperOpen(false)}
        onUseDrill={handleUseDrillFromGuide}
        onOpenLibrary={() => {
          setSchoolTab('fundamentals');
          setSchoolOpen(true);
        }}
      />

      {/* Post-Version 2: Full DIY Art School Library */}
      <SchoolModal
        open={schoolOpen}
        initialTab={schoolTab}
        activeTool={activePrefs.tool}
        completedCareerSteps={careerSteps}
        completedDrills={completedDrills}
        onToggleCareerStep={handleToggleCareerStep}
        onToggleDrillComplete={handleToggleDrillComplete}
        onPracticeFundamentalDrill={handlePracticeFundamentalDrill}
        onStartExercise={handleStartExercise}
        onUseStyleDrill={handleUseStyleDrillFromLibrary}
        onClose={() => setSchoolOpen(false)}
      />

      {/* Interactive Practice Studio — native tools inspired by DailyArt, OpenStreetMap, Adobe Color, Sketchfab, Bodies in Motion, Vishopper, CDR, Drawabox & Ctrl+Paint */}
      <PracticeStudioModal
        open={studioOpen}
        initialTool={studioTool}
        onApplyPalette={handleApplyStudioPalette}
        onSendCharacterToCard={handleSendCharacterToCard}
        onSendDailyStudyToCard={handleSendDailyStudyToCard}
        onClose={() => setStudioOpen(false)}
      />

      {/* Sketchbook Log Modal (opens on timer end or tapping Done) */}
      <SketchbookLogModal
        open={logModalOpen}
        prompt={currentPrompt}
        minutesPracticed={elapsedMinutesForLog}
        timerFinished={timerFinished}
        onSave={handleSaveLogEntry}
        onClose={() => setLogModalOpen(false)}
      />

      <ShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
    </div>
  );
}
