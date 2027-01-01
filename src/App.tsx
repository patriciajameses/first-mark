import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Copy,
  GraduationCap,
  HelpCircle,
  Moon,
  RefreshCw,
  SlidersHorizontal,
  Sun,
  ThumbsDown,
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
import { MediumsView } from './components/MediumsView';
import { PracticeStudioModal, type StudioToolId } from './components/studio/PracticeStudioModal';
import { SketchbookLogModal } from './components/SketchbookLogModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import type { StructuredExercise } from './data/schoolLibrary';
import type { FundamentalDrill } from './data/fundamentals';
import type { MediumGuide } from './data/mediums';
import { playGentleChime } from './utils/chime';

type AppRoute = 'prompt' | 'learn' | 'mediums' | 'studio';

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

function parseRouteFromHash(): AppRoute {
  const hash = window.location.hash.replace(/^#/, '').toLowerCase();
  if (hash === 'learn' || hash === 'mediums' || hash === 'studio' || hash === 'prompt') return hash;
  return 'prompt';
}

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
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromHash());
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
  const [schoolTab, setSchoolTab] = useState<SchoolTab>('plan');
  const [studioTool, setStudioTool] = useState<StudioToolId>('warmups');
  const [careerSteps, setCareerSteps] = useState<string[]>(loadCareerSteps);
  const [completedDrills, setCompletedDrills] = useState<string[]>(loadCompletedDrills);
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(loadSound);
  const [toast, setToast] = useState<string | null>(null);
  const [skipStreak, setSkipStreak] = useState(0);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);
  const [promptKey, setPromptKey] = useState(0);

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    if (nextRoute !== 'prompt') setFocusMode(false);
    const targetHash = `#${nextRoute}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Keep route synced with browser Back/Forward & unknown hashes
  useEffect(() => {
    const syncHash = () => {
      const parsed = parseRouteFromHash();
      setRoute(parsed);
      if (parsed !== 'prompt') setFocusMode(false);
      const raw = window.location.hash.replace(/^#/, '').toLowerCase();
      if (raw && raw !== 'prompt' && raw !== 'learn' && raw !== 'mediums' && raw !== 'studio') {
        window.history.replaceState(null, '', '#prompt');
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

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
    showToast(`Saved. Showing more “${currentPrompt.vibe}”.`);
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
    showToast(`Skipped “${vibe}” prompts`);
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
    navigate('prompt');
    setFocusMode(true);
    setSkipStreak(0);
    setNudgeDismissed(false);
    if (timerFinished || timerRemaining === 0) {
      setTimerRemaining(timerTotalSeconds);
      setTimerFinished(false);
    }
    setTimerRunning(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [navigate, timerFinished, timerRemaining, timerTotalSeconds]);

  const handleOpenLogModal = useCallback(() => {
    setTimerRunning(false);
    setLogModalOpen(true);
  }, []);

  const handleSaveLogEntry = useCallback(
    (skills: string[], note: string, sessionKind: 'study' | 'play' = 'study') => {
      const entry: SketchbookLogEntry = {
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        promptId: currentPrompt.id,
        sentence: currentPrompt.subject,
        intent: currentPrompt.intent,
        minutes: elapsedMinutesForLog,
        skills,
        note,
        sessionKind,
        completedAt: Date.now(),
      };
      setLogEntries((prev) => [entry, ...prev]);

      setSaved((prev) =>
        prev.map((item) =>
          item.prompt.id === currentPrompt.id ? { ...item, done: true } : item
        )
      );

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
      navigate('prompt');
      showToast(`Loaded "${drill.title}" (${drill.minutes}m)`);
    },
    [currentPrompt, navigate, showToast]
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
      navigate('prompt');
      showToast(`Loaded "${exercise.title}" (${exercise.minutes}m)`);
    },
    [currentPrompt, navigate, showToast]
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
      navigate('prompt');
      showToast(`Loaded ${vibe} style drill`);
    },
    [currentPrompt, navigate, showToast]
  );

  const handleApplyStudioPalette = useCallback(
    (palette: ColorPalette) => {
      setCurrentPrompt((prev) => ({
        ...prev,
        palette,
      }));
      setLocks((prev) => ({ ...prev, palette: true }));
      navigate('prompt');
      showToast(`Applied "${palette.name}" palette (locked)`);
    },
    [navigate, showToast]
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
      navigate('prompt');
      showToast('Loaded character design brief onto card');
    },
    [currentPrompt, navigate, showToast]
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
      navigate('prompt');
      showToast(`Loaded "${title}" master study`);
    },
    [currentPrompt, navigate, showToast]
  );

  const handlePracticeMediumExercise = useCallback(
    (guide: MediumGuide) => {
      setHistory((prev) => [...prev.slice(-19), currentPrompt]);
      setCurrentPrompt((prev) => ({
        ...prev,
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        intent: 'practice',
        tool: guide.promptTool,
        subject: guide.starterExercise.instructions,
        style: `${guide.name} study`,
        constraint: guide.starterExercise.constraint,
        palette: {
          name: `${guide.name} Study`,
          colors: guide.platePalette,
        },
        sentence: guide.starterExercise.title,
      }));
      const secs = guide.starterExercise.minutes * 60;
      setTimerTotalSeconds(secs);
      setTimerRemaining(secs);
      setTimerRunning(false);
      setTimerFinished(false);
      setShowSetup(false);
      setPromptKey((k) => k + 1);
      setLocks(EMPTY_LOCKS);
      navigate('prompt');
      showToast(`Loaded ${guide.name} starter exercise`);
    },
    [currentPrompt, navigate, showToast]
  );

  const handleResetTaste = useCallback(() => {
    setTaste(createInitialTasteProfile());
    showToast('Taste profile reset');
  }, [showToast]);

  // Keyboard shortcuts — strictly scoped so non-prompt pages never mutate hidden card state
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (inInput) return;

      // Esc only closes true overlays & focus mode — never yanks you out of Learn/Studio pages
      if (e.key === 'Escape') {
        if (logModalOpen) setLogModalOpen(false);
        else if (shortcutsOpen) setShortcutsOpen(false);
        else if (goDeeperOpen) setGoDeeperOpen(false);
        else if (drawerOpen) setDrawerOpen(false);
        else if (focusMode) {
          setFocusMode(false);
          setTimerRunning(false);
        } else if (route === 'prompt' && showSetup && prefs) {
          setShowSetup(false);
        }
        return;
      }

      if (logModalOpen || goDeeperOpen || drawerOpen || shortcutsOpen) return;

      const key = e.key.toLowerCase();

      // Global navigation shortcuts
      if (key === 'l') {
        e.preventDefault();
        setSchoolTab('plan');
        navigate('learn');
        return;
      }
      if (key === 'p') {
        e.preventDefault();
        setStudioTool('warmups');
        navigate('studio');
        return;
      }
      if (key === 'm') {
        e.preventDefault();
        setStudioTool('local');
        navigate('studio');
        return;
      }
      if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen(true);
        return;
      }

      // Prompt-page-only shortcuts
      if (route !== 'prompt' || showSetup) return;

      if (e.code === 'Space' && !focusMode) {
        e.preventDefault();
        handleRoll();
      } else if (e.key === 'ArrowLeft' && !focusMode) {
        e.preventDefault();
        handleBack();
      } else if (key === 'f') {
        e.preventDefault();
        if (focusMode) {
          setFocusMode(false);
          setTimerRunning(false);
        } else {
          handleJustStart();
        }
      } else if (key === 't') {
        e.preventDefault();
        handleToggleTimerRun();
      } else if (key === 's') {
        e.preventDefault();
        handleToggleSave();
      } else if (key === 'v' && !focusMode) {
        e.preventDefault();
        handleSkipVibe();
      } else if (key === 'g' && !focusMode) {
        e.preventDefault();
        setGoDeeperOpen(true);
      } else if (key === 'c') {
        e.preventDefault();
        handleCopyPrompt();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    route,
    logModalOpen,
    goDeeperOpen,
    drawerOpen,
    shortcutsOpen,
    showSetup,
    prefs,
    focusMode,
    navigate,
    handleRoll,
    handleBack,
    handleJustStart,
    handleToggleTimerRun,
    handleToggleSave,
    handleSkipVibe,
    handleCopyPrompt,
  ]);

  const showNudge =
    route === 'prompt' && !showSetup && !focusMode && !nudgeDismissed && skipStreak >= 5;

  const journalCount = saved.length + logEntries.length;

  return (
    <div className="paper-grain relative flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      {/* Calm editorial masthead with soft frosted veil so text reads crisply over painted corners */}
      <header className="relative z-20 mx-auto w-full max-w-5xl border-b border-[var(--border)] bg-[var(--surface)]/55 px-5 pt-4 pb-0 backdrop-blur-[6px] sm:mt-3 sm:rounded-t-[6px] sm:px-6 sm:pt-4">
        {focusMode && route === 'prompt' ? (
          <div className="flex items-center justify-between gap-3 pb-3.5">
            <span className="text-[12px] font-medium text-[var(--ink-muted)]">
              Focus timer, {INTENT_META[currentPrompt.intent].cardLabel.toLowerCase()}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleOpenLogModal}
                className="flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-[var(--accent)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--accent-ink)] transition-opacity hover:opacity-90"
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
                className="flex cursor-pointer items-center gap-1.5 border-b border-transparent px-2 py-1.5 text-[12px] font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
              >
                <X className="h-3.5 w-3.5" />
                <span>Exit</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-center justify-between pb-3 sm:pb-3.5">
              <button
                type="button"
                onClick={() => navigate('prompt')}
                className="group flex cursor-pointer items-center gap-2.5 text-left"
                title="DIY Art School, home"
              >
                {/* Delicate 4-petal botanical water-lily emblem */}
                <svg
                  aria-hidden="true"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  className="shrink-0"
                >
                  <path
                    d="M12 3c2.2 3.2 2.2 5.8 0 9-2.2-3.2-2.2-5.8 0-9Zm0 18c-2.2-3.2-2.2-5.8 0-9 2.2 3.2 2.2 5.8 0 9ZM3 12c3.2-2.2 5.8-2.2 9 0-3.2 2.2-5.8 2.2-9 0Zm18 0c-3.2 2.2-5.8 2.2-9 0 3.2-2.2 5.8-2.2 9 0Z"
                    fill="var(--accent-soft)"
                    stroke="var(--accent)"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                  <circle cx="12" cy="12" r="1.5" fill="var(--cedar)" />
                </svg>
                <span className="font-serif-display text-[22px] font-medium italic tracking-[-0.01em] text-[var(--ink)]">
                  DIY Art School
                </span>
              </button>

              <div className="flex items-center gap-1 sm:hidden">
                <button
                  type="button"
                  onClick={() => setTheme((t) => (t === 'paper' ? 'night' : 'paper'))}
                  aria-label={
                    theme === 'paper' ? 'Switch to night mode' : 'Switch to paper mode'
                  }
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
                >
                  {theme === 'paper' ? (
                    <Moon className="h-4 w-4" />
                  ) : (
                    <Sun className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <nav
              aria-label="Primary navigation"
              className="flex items-center justify-between border-t border-[var(--border)] sm:justify-end sm:gap-5 sm:border-t-0"
            >
              <div className="flex items-center gap-3 sm:gap-5">
                {(
                  [
                    { id: 'prompt', label: 'Prompt' },
                    { id: 'learn', label: 'Learn' },
                    { id: 'mediums', label: 'Mediums' },
                    { id: 'studio', label: 'Studio' },
                  ] as const
                ).map((item) => {
                  const active = route === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => navigate(item.id)}
                      className={`-mb-px cursor-pointer rounded-[3px] border-b-2 px-1.5 pt-2.5 pb-3 text-[13px] transition-colors focus-visible:outline-offset-2 sm:pt-1 sm:pb-3.5 ${
                        active
                          ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                          : 'border-transparent text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    setDrawerTab(logEntries.length > 0 ? 'log' : 'saved');
                    setDrawerOpen(true);
                  }}
                  aria-label="Journal: saved prompts, sketchbook log, and preferences"
                  className="-mb-px cursor-pointer rounded-[3px] border-b-2 border-transparent px-1.5 pt-2.5 pb-3 text-[13px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] focus-visible:outline-offset-2 sm:pt-1 sm:pb-3.5"
                >
                  <span>Journal</span>
                  {journalCount > 0 && (
                    <sup className="font-mono-meta ml-0.5 text-[11px] tabular-nums text-[var(--accent)]">
                      {journalCount}
                    </sup>
                  )}
                </button>
              </div>

              <div className="hidden items-center gap-1 pb-2.5 sm:flex sm:pl-2">
                <button
                  type="button"
                  onClick={() => setTheme((t) => (t === 'paper' ? 'night' : 'paper'))}
                  aria-label={
                    theme === 'paper' ? 'Switch to night mode' : 'Switch to paper mode'
                  }
                  title={theme === 'paper' ? 'Evening desk (dark)' : 'Kozo paper (light)'}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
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
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
                >
                  <HelpCircle className="h-4 w-4" />
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content — True Full-Page Views */}
      {route === 'learn' ? (
        <main id="main-content" className="relative z-10 flex flex-1 flex-col">
          <SchoolModal
            asPage
            open
            initialTab={schoolTab}
            activeTool={activePrefs.tool}
            completedCareerSteps={careerSteps}
            completedDrills={completedDrills}
            onToggleCareerStep={handleToggleCareerStep}
            onToggleDrillComplete={handleToggleDrillComplete}
            onPracticeFundamentalDrill={handlePracticeFundamentalDrill}
            onStartExercise={handleStartExercise}
            onUseStyleDrill={handleUseStyleDrillFromLibrary}
            onSendStyleMixToCard={(sentence, constraint, palette, styleDirection) => {
              setHistory((prev) => [...prev.slice(-19), currentPrompt]);
              setCurrentPrompt((prev) => ({
                ...prev,
                id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
                intent: 'piece',
                subject: sentence,
                style: styleDirection || prev.style,
                constraint,
                palette,
                sentence,
              }));
              setShowSetup(false);
              setPromptKey((k) => k + 1);
              setLocks(EMPTY_LOCKS);
              navigate('prompt');
              showToast('Loaded your custom style recipe');
            }}
            onOpenStudio={() => navigate('studio')}
            onClose={() => navigate('prompt')}
          />
        </main>
      ) : route === 'mediums' ? (
        <main id="main-content" className="relative z-10 flex flex-1 flex-col">
          <MediumsView
            onPracticeExercise={handlePracticeMediumExercise}
            onOpenWarmups={() => {
              setStudioTool('warmups');
              navigate('studio');
            }}
          />
        </main>
      ) : route === 'studio' ? (
        <main id="main-content" className="relative z-10 flex flex-1 flex-col">
          <PracticeStudioModal
            asPage
            open
            initialTool={studioTool}
            onApplyPalette={handleApplyStudioPalette}
            onSendCharacterToCard={handleSendCharacterToCard}
            onSendDailyStudyToCard={handleSendDailyStudyToCard}
            onClose={() => navigate('prompt')}
          />
        </main>
      ) : showSetup ? (
        <main id="main-content" className="relative z-10 flex flex-1 items-center justify-center">
          <OnboardingFlow
            initial={prefs}
            onComplete={handleCompleteSetup}
            onCancel={prefs ? () => setShowSetup(false) : undefined}
          />
        </main>
      ) : (
        <main
          id="main-content"
          className={`relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-5 sm:px-8 ${
            focusMode ? 'py-4 sm:py-6' : 'py-5 sm:py-8'
          }`}
        >
          {/* Quiet session line + quick jump to live Guided Warmups */}
          {!focusMode && (
            <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setShowSetup(true)}
                className="flex cursor-pointer items-center gap-2 rounded-[4px] border border-[var(--border)] bg-[var(--surface)]/72 px-3.5 py-1.5 text-[13px] text-[var(--ink-secondary)] backdrop-blur-[6px] transition-colors hover:border-[var(--accent)] hover:text-[var(--ink)]"
                title="Change intent, time, or tools"
              >
                <span>
                  {INTENT_META[activePrefs.intent].label}, {TIME_META[activePrefs.time].label},{' '}
                  {TOOL_META[activePrefs.tool].shortLabel}
                </span>
                <SlidersHorizontal className="h-3 w-3 text-[var(--ink-muted)]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setStudioTool('warmups');
                  navigate('studio');
                }}
                className="flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-3 py-1.5 text-[13px] font-medium text-[var(--accent)] backdrop-blur-[6px] transition-colors hover:border-[var(--accent)]"
                title="Open live animated line warmups, perfection-breaking drills & paint techniques"
              >
                <span>Live warmups &amp; techniques</span>
              </button>
            </div>
          )}

          {/* Open Folio Sheet (with registration crop-marks in normal view) */}
          <section
            aria-live="polite"
            className={`relative w-full transition-[max-width,padding,background-color,border-color] duration-300 ${
              focusMode
                ? 'max-w-2xl border-transparent bg-transparent py-6 sm:px-8 sm:py-8'
                : 'folio-sheet reg-marks px-5 py-6 sm:px-10 sm:py-9'
            }`}
          >
            {/* Card top metadata + plain underlined studio actions */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3.5">
              <div className="flex flex-wrap items-baseline gap-2.5 text-[12px]">
                <span className="font-medium text-[var(--ink)]">
                  {INTENT_META[currentPrompt.intent].cardLabel}
                </span>
                <span className="text-[var(--ink-muted)]">{currentPrompt.vibe}</span>
                {anyLocked && !focusMode && (
                  <span className="tabular-nums text-[var(--accent)]">
                    {Object.values(locks).filter(Boolean).length} locked
                  </span>
                )}
              </div>

              {!focusMode && (
                <div className="flex flex-wrap items-center gap-4 text-[12px]">
                  <button
                    type="button"
                    onClick={() => setGoDeeperOpen(true)}
                    aria-label="Study notes for this prompt"
                    title="Study notes (G)"
                    className="flex cursor-pointer items-center gap-1.5 border-b border-transparent pb-0.5 font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>Study notes</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleSave}
                    aria-label={isSaved ? 'Remove saved prompt' : 'Save prompt'}
                    title={isSaved ? 'Saved (S)' : 'Save prompt (S)'}
                    className={`flex cursor-pointer items-center gap-1 border-b pb-0.5 font-medium transition-colors ${
                      isSaved
                        ? 'border-[var(--accent)] text-[var(--accent)]'
                        : 'border-transparent text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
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
                    aria-label={`Skip this style: ${currentPrompt.vibe}`}
                    title={`Skip "${currentPrompt.vibe}" prompts (V)`}
                    className="flex cursor-pointer items-center gap-1 border-b border-transparent pb-0.5 font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                  >
                    <ThumbsDown className="h-3 w-3" />
                    <span>Skip style</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    aria-label="Copy prompt"
                    title="Copy prompt (C)"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[3px] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Prompt Headline (Shippori Mincho, balanced, zero decorative italics) */}
            <div key={promptKey} className="animate-prompt-reveal">
              <h1
                className={`font-serif-display text-balance font-normal tracking-[-0.01em] text-[var(--ink)] ${
                  focusMode
                    ? 'text-center text-[32px] leading-[1.24] sm:text-[42px]'
                    : 'max-w-[34ch] text-[29px] leading-[1.26] sm:text-[38px]'
                }`}
              >
                {currentPrompt.sentence}
              </h1>

              {focusMode ? (
                <div className="mt-7 flex flex-col items-center gap-4">
                  <div className="border-l-2 border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-2 text-[14px] text-[var(--ink)]">
                    <span className="mr-2 text-[12px] font-medium text-[var(--accent)]">
                      Constraint:
                    </span>
                    <span>{currentPrompt.constraint}</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    {currentPrompt.palette.colors.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => handleCopyHex(hex)}
                        title={`Copy ${hex}`}
                        className="h-5 w-8 cursor-pointer rounded-[2px] border border-[var(--border-strong)] transition-opacity hover:opacity-85"
                        style={{ backgroundColor: hex }}
                      >
                        <span className="sr-only">Copy {hex}</span>
                      </button>
                    ))}
                    <span className="text-[12px] text-[var(--ink-muted)]">
                      {currentPrompt.palette.name}
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  <ConstraintCards
                    prompt={currentPrompt}
                    locks={locks}
                    onToggleLock={handleToggleLock}
                    onRerollSlot={handleRerollSlot}
                    onCopyHex={handleCopyHex}
                  />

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

          {/* Anti-paralysis gentle note */}
          {showNudge && (
            <div className="mt-5 flex w-full max-w-2xl items-center justify-between gap-3 border-l-2 border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-3 text-[13px] text-[var(--ink)]">
              <p className="leading-[1.45] text-[var(--ink-secondary)]">
                Lock a part you like and swap the rest, or{' '}
                <button
                  type="button"
                  onClick={handleJustStart}
                  className="cursor-pointer font-medium text-[var(--ink)] underline decoration-[var(--accent)] underline-offset-2"
                >
                  start a {currentTimerMinutes}-minute study
                </button>
                .
              </p>
              <button
                type="button"
                onClick={() => setNudgeDismissed(true)}
                aria-label="Dismiss tip"
                className="shrink-0 cursor-pointer rounded-[3px] p-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Crisp flat bottom action row + real keycaps */}
          {!focusMode && (
            <div className="mt-6 flex w-full flex-col items-center gap-3.5">
              <div className="flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={history.length === 0}
                  aria-label="Previous prompt"
                  title="Previous prompt (←)"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-[3px] border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)] transition-[background-color,border-color,color,opacity] hover:border-[var(--ink)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleRoll()}
                  className="flex h-10 cursor-pointer items-center gap-2 rounded-[3px] bg-[var(--ink)] px-6 text-[13px] font-medium text-[var(--bg)] transition-opacity hover:opacity-90 active:scale-[0.985]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{anyLocked ? 'Swap unlocked' : 'New prompt'}</span>
                </button>
              </div>

              <div className="hidden items-center gap-4 text-[12px] text-[var(--ink-muted)] sm:flex">
                <span>
                  <kbd className="font-mono-meta mr-1 rounded-[2px] border border-[var(--border-strong)] px-1.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">Space</kbd>
                  new
                </span>
                <span>
                  <kbd className="font-mono-meta mr-1 rounded-[2px] border border-[var(--border-strong)] px-1.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">G</kbd>
                  notes
                </span>
                <span>
                  <kbd className="font-mono-meta mr-1 rounded-[2px] border border-[var(--border-strong)] px-1.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">S</kbd>
                  save
                </span>
                <span>
                  <kbd className="font-mono-meta mr-1 rounded-[2px] border border-[var(--border-strong)] px-1.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">L</kbd>
                  learn
                </span>
                <span>
                  <kbd className="font-mono-meta mr-1 rounded-[2px] border border-[var(--border-strong)] px-1.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">P</kbd>
                  studio
                </span>
              </div>
            </div>
          )}
        </main>
      )}

      {/* Quiet footer (only show when on prompt setup or with plain hint) */}
      <footer
        className={`relative z-10 mx-auto w-full max-w-5xl px-6 pb-5 text-center transition-opacity duration-200 ${
          focusMode && route === 'prompt' ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <p className="text-[12px] text-[var(--ink-muted)]">
          {route === 'prompt' && !showSetup ? INTENT_META[activePrefs.intent].hint : ''}
        </p>
      </footer>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-in fixed bottom-5 left-1/2 z-50 rounded-[3px] bg-[var(--ink)] px-4 py-2 text-[12px] font-medium text-[var(--bg)] sm:top-5 sm:bottom-auto"
        >
          {toast}
        </div>
      )}

      {/* Journal Slide-Over Drawer (Saved / Log / Your taste) */}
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
          navigate('prompt');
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

      {/* Go Deeper Drawer */}
      <GoDeeperDrawer
        open={goDeeperOpen}
        prompt={currentPrompt}
        activeTool={activePrefs.tool}
        onClose={() => setGoDeeperOpen(false)}
        onUseDrill={handleUseDrillFromGuide}
        onOpenLibrary={() => {
          setSchoolTab('plan');
          navigate('learn');
        }}
      />

      {/* Sketchbook Log Modal */}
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
