import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Code2,
  Home,
  Keyboard,
  Layers,
  Menu,
  Moon,
  Search,
  Sun,
  Terminal,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { getLessonById } from './data/lessons';
import {
  ACHIEVEMENTS,
  TOTAL_LESSONS,
  XP_DAILY_LOGIN,
  applyDailyLoginStreak,
  completeLesson,
  createInitialProgress,
  evaluateAchievements,
  getTodayDateString,
  toggleLessonBookmark,
} from './utils/progress';
import { recordDailyActivity } from './utils/activity';
import { playSoundEffect } from './utils/soundEffects';
import { isEditableTagName, matchGlobalShortcut } from './utils/shortcuts';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { LessonView } from './components/LessonView';
import { TerminalView } from './components/TerminalView';
import { PlaygroundView } from './components/PlaygroundView';
import { AchievementsView } from './components/AchievementsView';
import { SpeedRunView } from './components/SpeedRunView';
import { FlashcardsView } from './components/FlashcardsView';
import { ViewSkeleton } from './components/ViewSkeletons';
import { CommandPalette } from './components/CommandPalette';
import { ShortcutsModal } from './components/ShortcutsModal';
import type { FlashcardReviewState } from './utils/flashcards';
import type { AppView, UserProgress } from './types/learning';

const STORAGE_KEY = 'csharp_master_progress_v1';

function loadInitialProgress(): { progress: UserProgress; streakBonusNotice: string | null } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        progress: createInitialProgress(),
        streakBonusNotice: `Daily login streak started: +${XP_DAILY_LOGIN} XP!`,
      };
    }
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const base = createInitialProgress();
    const merged: UserProgress = {
      ...base,
      ...parsed,
      completedLessonIds: Array.isArray(parsed.completedLessonIds) ? parsed.completedLessonIds : [],
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements) ? parsed.unlockedAchievements : [],
      completedDailyChallengeIds: Array.isArray(parsed.completedDailyChallengeIds)
        ? parsed.completedDailyChallengeIds
        : [],
      bookmarkedLessonIds: Array.isArray(parsed.bookmarkedLessonIds)
        ? parsed.bookmarkedLessonIds.filter((id) => typeof id === 'number' && id >= 1 && id <= 30)
        : [],
      lessonCodeDrafts:
        parsed.lessonCodeDrafts && typeof parsed.lessonCodeDrafts === 'object'
          ? parsed.lessonCodeDrafts
          : {},
      flashcardReviews:
        parsed.flashcardReviews && typeof parsed.flashcardReviews === 'object'
          ? (parsed.flashcardReviews as Record<string, FlashcardReviewState>)
          : {},
      dailyActivity:
        parsed.dailyActivity && typeof parsed.dailyActivity === 'object'
          ? parsed.dailyActivity
          : base.dailyActivity,
      soundEnabled: parsed.soundEnabled !== false,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
    };
    const streakRes = applyDailyLoginStreak(merged);
    return {
      progress: streakRes.progress,
      streakBonusNotice: streakRes.bonusAwarded
        ? `Daily login streak (${streakRes.progress.streakDays}d): +${XP_DAILY_LOGIN} XP!`
        : null,
    };
  } catch {
    return {
      progress: createInitialProgress(),
      streakBonusNotice: null,
    };
  }
}

export default function App() {
  const [{ progress: initialProgress, streakBonusNotice }] = useState(loadInitialProgress);
  const [progress, setProgress] = useState<UserProgress>(initialProgress);
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [activeLessonId, setActiveLessonId] = useState<number>(initialProgress.lastLessonId || 1);
  const [playgroundLessonId, setPlaygroundLessonId] = useState<number>(initialProgress.lastLessonId || 1);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [runCodeSignal, setRunCodeSignal] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(streakBonusNotice);
  const [isViewLoading, setIsViewLoading] = useState(false);
  const transitionTimerRef = useRef<number | null>(null);
  const progressRef = useRef<UserProgress>(progress);
  progressRef.current = progress;

  const navigateWithTransition = (
    targetView: AppView,
    options?: { lessonId?: number; playgroundId?: number }
  ) => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    if (options?.lessonId !== undefined) {
      setActiveLessonId(options.lessonId);
    }
    if (options?.playgroundId !== undefined) {
      setPlaygroundLessonId(options.playgroundId);
    }
    setActiveView(targetView);
    setIsViewLoading(true);
    transitionTimerRef.current = window.setTimeout(() => {
      setIsViewLoading(false);
      transitionTimerRef.current = null;
    }, 140);
  };

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (progress.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [progress.theme]);

  // Persist progress in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  // Auto-dismiss reward toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const showNotice = (msg: string) => {
    setToastMessage(msg);
  };

  const handleSelectLesson = (lessonId: number) => {
    setProgress((prev) => ({ ...prev, lastLessonId: lessonId }));
    navigateWithTransition('lesson', { lessonId });
  };

  const handleCompleteLesson = (lessonId: number) => {
    const prev = progressRef.current;
    const result = completeLesson(prev, lessonId);
    progressRef.current = result.progress;
    setProgress(result.progress);

    if (result.xpGained > 0) {
      const badgeNames = result.newlyUnlocked
        .map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.title)
        .filter(Boolean);
      showNotice(
        badgeNames.length > 0
          ? `Lesson ${lessonId} completed (+${result.xpGained} XP) · Unlocked: ${badgeNames.join(', ')}`
          : `Lesson ${lessonId} completed! +${result.xpGained} XP`
      );
      window.setTimeout(() => {
        playSoundEffect('lessonComplete', progressRef.current.soundEnabled);
      }, 220);
      if (result.newlyUnlocked.length > 0) {
        window.setTimeout(() => {
          playSoundEffect('achievementUnlock', progressRef.current.soundEnabled);
        }, 680);
      }
    }
  };

  const handleQuizCorrect = () => {
    playSoundEffect('quizCorrect', progressRef.current.soundEnabled);
  };

  const handleOpenInPlayground = (lessonId: number) => {
    navigateWithTransition('playground', { playgroundId: lessonId });
  };

  const handleTerminalCommandExecuted = (createdProject: boolean) => {
    const prev = progressRef.current;
    const today = getTodayDateString();
    const next: UserProgress = {
      ...prev,
      terminalCommandsRun: prev.terminalCommandsRun + 1,
      terminalProjectsCreated: prev.terminalProjectsCreated + (createdProject ? 1 : 0),
      dailyActivity: recordDailyActivity(prev.dailyActivity, today, {
        codeRuns: 1,
        dailyLogin: true,
      }),
    };
    const unlocked = evaluateAchievements(next);
    const newly = unlocked.filter((id) => !prev.unlockedAchievements.includes(id));
    const updated = { ...next, unlockedAchievements: unlocked };
    progressRef.current = updated;
    setProgress(updated);

    if (newly.length > 0) {
      const names = newly.map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.title).filter(Boolean);
      showNotice(`Badge unlocked: ${names.join(', ')}`);
      playSoundEffect('achievementUnlock', updated.soundEnabled);
    }
  };

  const handleRecordCodeRun = () => {
    const prev = progressRef.current;
    const today = getTodayDateString();
    const updated: UserProgress = {
      ...prev,
      dailyActivity: recordDailyActivity(prev.dailyActivity, today, {
        codeRuns: 1,
        dailyLogin: true,
      }),
    };
    progressRef.current = updated;
    setProgress(updated);
  };

  const handlePlaygroundRun = () => {
    const prev = progressRef.current;
    const today = getTodayDateString();
    const next: UserProgress = {
      ...prev,
      playgroundRuns: prev.playgroundRuns + 1,
      dailyActivity: recordDailyActivity(prev.dailyActivity, today, {
        codeRuns: 1,
        dailyLogin: true,
      }),
    };
    const unlocked = evaluateAchievements(next);
    const newly = unlocked.filter((id) => !prev.unlockedAchievements.includes(id));
    const updated = { ...next, unlockedAchievements: unlocked };
    progressRef.current = updated;
    setProgress(updated);

    if (newly.length > 0) {
      const names = newly.map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.title).filter(Boolean);
      showNotice(`Badge unlocked: ${names.join(', ')}`);
      playSoundEffect('achievementUnlock', updated.soundEnabled);
    }
  };

  const handleCompleteDailyChallenge = (challengeId: string, xpReward: number) => {
    const prev = progressRef.current;
    if (prev.completedDailyChallengeIds.includes(challengeId)) return;
    const next: UserProgress = {
      ...prev,
      xp: prev.xp + xpReward,
      completedDailyChallengeIds: [...prev.completedDailyChallengeIds, challengeId],
    };
    const unlocked = evaluateAchievements(next);
    const newly = unlocked.filter((id) => !prev.unlockedAchievements.includes(id));
    const updated = { ...next, unlockedAchievements: unlocked };
    progressRef.current = updated;
    setProgress(updated);

    showNotice(`Daily Challenge solved! +${xpReward} XP`);
    playSoundEffect('quizCorrect', updated.soundEnabled);
    if (newly.length > 0) {
      window.setTimeout(() => {
        playSoundEffect('achievementUnlock', progressRef.current.soundEnabled);
      }, 280);
    }
  };

  const handleToggleBookmark = (lessonId: number) => {
    const prev = progressRef.current;
    const res = toggleLessonBookmark(prev, lessonId);
    progressRef.current = res.progress;
    setProgress(res.progress);
    showNotice(
      res.bookmarked
        ? `Lesson ${lessonId} saved to bookmarks`
        : `Removed Lesson ${lessonId} from bookmarks`
    );
  };

  const handleUpdateProfile = (equippedTitle: string, equippedAvatar: string) => {
    const prev = progressRef.current;
    const updated: UserProgress = {
      ...prev,
      equippedTitle,
      equippedAvatar,
    };
    progressRef.current = updated;
    setProgress(updated);
    showNotice('Coder profile updated!');
  };

  const handleUpdateSpeedRunBestScore = (score: number, xpEarned: number) => {
    const prev = progressRef.current;
    const best = Math.max(prev.speedRunBestScore || 0, score);
    const next: UserProgress = {
      ...prev,
      xp: prev.xp + xpEarned,
      speedRunBestScore: best,
    };
    const unlocked = evaluateAchievements(next);
    const newly = unlocked.filter((id) => !prev.unlockedAchievements.includes(id));
    const updated = { ...next, unlockedAchievements: unlocked };
    progressRef.current = updated;
    setProgress(updated);

    if (xpEarned > 0) {
      showNotice(`Speed-Run finished! Score: ${score} · +${xpEarned} XP`);
    }
    if (newly.length > 0) {
      const names = newly.map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.title).filter(Boolean);
      window.setTimeout(() => {
        showNotice(`Badge unlocked: ${names.join(', ')}`);
        playSoundEffect('achievementUnlock', updated.soundEnabled);
      }, 350);
    }
  };

  const handleSaveLessonCode = (lessonId: number, code: string) => {
    const prev = progressRef.current;
    const starter = getLessonById(lessonId).codeExample;
    const nextDrafts = { ...prev.lessonCodeDrafts };
    if (code === starter) {
      delete nextDrafts[lessonId];
    } else {
      nextDrafts[lessonId] = code;
    }
    const updated: UserProgress = { ...prev, lessonCodeDrafts: nextDrafts };
    progressRef.current = updated;
    setProgress(updated);
  };

  const handleUpdateFlashcardReviews = (
    nextReviews: Record<string, FlashcardReviewState>,
    xpAwarded: number,
    justClearedDueQueue: boolean
  ) => {
    const prev = progressRef.current;
    const today = getTodayDateString();
    const updated: UserProgress = {
      ...prev,
      xp: prev.xp + xpAwarded,
      flashcardReviews: nextReviews,
      dailyActivity: recordDailyActivity(prev.dailyActivity, today, {
        flashcardsReviewed: 1,
        dailyLogin: true,
      }),
    };
    progressRef.current = updated;
    setProgress(updated);

    if (justClearedDueQueue) {
      showNotice(
        xpAwarded > 0
          ? `Flashcard queue cleared! +${xpAwarded} XP`
          : 'Flashcard due queue cleared!'
      );
      playSoundEffect('lessonComplete', updated.soundEnabled);
    } else if (xpAwarded > 0) {
      playSoundEffect('quizCorrect', updated.soundEnabled);
    }
  };

  const handleResetFlashcardReviews = () => {
    const prev = progressRef.current;
    const updated: UserProgress = {
      ...prev,
      flashcardReviews: {},
    };
    progressRef.current = updated;
    setProgress(updated);
    showNotice('Flashcards review schedule reset');
  };

  const toggleSound = () => {
    const prev = progressRef.current;
    const nextEnabled = !prev.soundEnabled;
    const updated = { ...prev, soundEnabled: nextEnabled };
    progressRef.current = updated;
    setProgress(updated);
    if (nextEnabled) {
      playSoundEffect('quizCorrect', true);
    }
  };

  const toggleTheme = () => {
    setProgress((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  // Keep fresh state/handlers in ref for global keydown listener
  const shortcutStateRef = useRef({
    activeView,
    activeLessonId,
    commandPaletteOpen,
    shortcutsModalOpen,
    mobileSidebarOpen,
    navigateWithTransition,
    handleSelectLesson,
    handleToggleBookmark,
    toggleSound,
  });
  shortcutStateRef.current = {
    activeView,
    activeLessonId,
    commandPaletteOpen,
    shortcutsModalOpen,
    mobileSidebarOpen,
    navigateWithTransition,
    handleSelectLesson,
    handleToggleBookmark,
    toggleSound,
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const state = shortcutStateRef.current;
      const target = e.target as HTMLElement | null;
      const isEditable = isEditableTagName(target?.tagName, Boolean(target?.isContentEditable));
      const hasOpenModal = state.commandPaletteOpen || state.shortcutsModalOpen;

      const action = matchGlobalShortcut(
        {
          key: e.key,
          ctrlKey: e.ctrlKey,
          metaKey: e.metaKey,
          altKey: e.altKey,
          shiftKey: e.shiftKey,
        },
        {
          isEditable,
          activeView: state.activeView,
          hasOpenModal,
        }
      );

      if (!action) return;

      switch (action.type) {
        case 'open-search':
          e.preventDefault();
          setShortcutsModalOpen(false);
          setCommandPaletteOpen((open) => !open);
          break;
        case 'toggle-help':
          e.preventDefault();
          setCommandPaletteOpen(false);
          setShortcutsModalOpen((open) => !open);
          break;
        case 'close-overlay':
          if (state.commandPaletteOpen || state.shortcutsModalOpen || state.mobileSidebarOpen) {
            e.preventDefault();
            setCommandPaletteOpen(false);
            setShortcutsModalOpen(false);
            setMobileSidebarOpen(false);
          }
          break;
        case 'run-code':
          e.preventDefault();
          setRunCodeSignal((n) => n + 1);
          break;
        case 'navigate':
          e.preventDefault();
          state.navigateWithTransition(action.view);
          break;
        case 'prev-lesson':
          if (state.activeLessonId > 1) {
            e.preventDefault();
            state.handleSelectLesson(state.activeLessonId - 1);
          }
          break;
        case 'next-lesson':
          if (state.activeLessonId < TOTAL_LESSONS) {
            e.preventDefault();
            state.handleSelectLesson(state.activeLessonId + 1);
          }
          break;
        case 'toggle-bookmark':
          e.preventDefault();
          state.handleToggleBookmark(state.activeLessonId);
          break;
        case 'toggle-sound':
          e.preventDefault();
          state.toggleSound();
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentLesson = getLessonById(activeLessonId);

  const navItems: Array<{
    id: AppView;
    label: string;
    mobileLabel?: string;
    icon: React.ReactNode;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <Home className="w-3.5 h-3.5" /> },
    { id: 'lesson', label: 'Lessons', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'terminal', label: 'Terminal', icon: <Terminal className="w-3.5 h-3.5" /> },
    { id: 'playground', label: 'Playground', icon: <Code2 className="w-3.5 h-3.5" /> },
    { id: 'flashcards', label: 'Flashcards', mobileLabel: 'Cards', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'achievements', label: 'Badges', icon: <Award className="w-3.5 h-3.5" /> },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col overflow-x-clip bg-slate-50 text-slate-900 dark:bg-[#0B1020] dark:text-slate-100">
        {/* Top Navigation Bar (3-Zone Contract) */}
        <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0F1629]/95 backdrop-blur-sm">
          <div className="h-14 md:h-15 px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
            {/* Zone 1: Mobile drawer button + Brand wordmark */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open lessons sidebar"
                className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Menu className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => navigateWithTransition('dashboard')}
                className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
              >
                <span className="w-8 h-8 rounded-lg overflow-hidden border border-indigo-500/40 bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shrink-0">
                  <img
                    src="/src/assets/images/csharp_master_logo_1796919614987.jpg"
                    alt="C# Master logo"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="w-full h-full object-cover"
                  />
                </span>
                <span>C# Master</span>
              </button>
            </div>

            {/* Zone 2: Primary navigation links (desktop) */}
            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-3 lg:gap-5">
              {navItems.map((item) => {
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateWithTransition(item.id)}
                    className={`relative inline-flex items-center gap-1.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="desktop-nav-underline"
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-x-0 -bottom-px h-0.5 bg-indigo-500 rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Primary action / Quick Search, Shortcuts, Sound, Theme & XP */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setCommandPaletteOpen(true)}
                aria-label="Quick search (Ctrl+K)"
                title="Quick search (Ctrl+K)"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              >
                <Search className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Search</span>
                <kbd className="hidden sm:inline px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  Ctrl K
                </kbd>
              </button>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums whitespace-nowrap px-1">
                <Zap className="w-3.5 h-3.5" />
                {progress.xp} XP
              </span>
              <button
                type="button"
                onClick={() => setShortcutsModalOpen(true)}
                aria-label="Keyboard shortcuts (?)"
                title="Keyboard shortcuts (?)"
                className="hidden sm:inline-flex p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              >
                <Keyboard className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={progress.soundEnabled}
                aria-label={progress.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                title={progress.soundEnabled ? 'Sound effects on (M)' : 'Sound effects muted (M)'}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              >
                {progress.soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                )}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={progress.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              >
                {progress.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Mobile compact sub-nav row */}
          <nav
            aria-label="Mobile navigation"
            className="md:hidden flex items-center justify-between gap-1 px-2 py-1.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1629] overflow-x-auto"
          >
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateWithTransition(item.id)}
                  className={`flex-1 inline-flex items-center justify-center px-1.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{item.mobileLabel ?? item.label}</span>
                </button>
              );
            })}
          </nav>
        </header>

      {/* Main Layout: Sidebar + Content Viewport */}
      <div className="flex-1 flex">
        <Sidebar
          progress={progress}
          activeLessonId={activeLessonId}
          isOpenMobile={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onSelectLesson={handleSelectLesson}
          onToggleBookmark={handleToggleBookmark}
        />

        <main className="flex-1 min-w-0 px-4 sm:px-8 py-6 sm:py-8">
          <div className="max-w-6xl mx-auto">
            {isViewLoading ? (
              <motion.div
                key={`skeleton-${activeView}-${activeLessonId}`}
                initial={{ opacity: 0.45 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.08 }}
              >
                <ViewSkeleton view={activeView} />
              </motion.div>
            ) : (
              <motion.div
                key={`${activeView}-${activeView === 'lesson' ? activeLessonId : 'view'}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              >
                {activeView === 'dashboard' && (
                  <DashboardView
                    progress={progress}
                    runSignal={runCodeSignal}
                    onContinueLesson={handleSelectLesson}
                    onNavigate={(view) => navigateWithTransition(view)}
                    onCompleteDailyChallenge={handleCompleteDailyChallenge}
                    onToggleBookmark={handleToggleBookmark}
                    onCodeRun={handleRecordCodeRun}
                  />
                )}

                {activeView === 'lesson' && (
                  <LessonView
                    lesson={currentLesson}
                    isCompleted={progress.completedLessonIds.includes(currentLesson.id)}
                    isBookmarked={progress.bookmarkedLessonIds.includes(currentLesson.id)}
                    savedUserCode={progress.lessonCodeDrafts[currentLesson.id]}
                    runSignal={runCodeSignal}
                    onSaveUserCode={(code) => handleSaveLessonCode(currentLesson.id, code)}
                    onToggleBookmark={handleToggleBookmark}
                    onCompleteLesson={handleCompleteLesson}
                    onQuizCorrect={handleQuizCorrect}
                    onCodeRun={handleRecordCodeRun}
                    onSelectLesson={handleSelectLesson}
                    onOpenInPlayground={handleOpenInPlayground}
                  />
                )}

                {activeView === 'terminal' && (
                  <TerminalView onCommandExecuted={handleTerminalCommandExecuted} />
                )}

                {activeView === 'playground' && (
                  <PlaygroundView
                    initialLessonId={playgroundLessonId}
                    savedCodeDrafts={progress.lessonCodeDrafts}
                    runSignal={runCodeSignal}
                    onSaveLessonCode={handleSaveLessonCode}
                    onCodeRun={handlePlaygroundRun}
                  />
                )}

                {activeView === 'achievements' && (
                  <AchievementsView
                    progress={progress}
                    onUpdateProfile={handleUpdateProfile}
                    onOpenSpeedRun={() => navigateWithTransition('speedrun')}
                  />
                )}

                {activeView === 'speedrun' && (
                  <SpeedRunView
                    bestScore={progress.speedRunBestScore || 0}
                    soundEnabled={progress.soundEnabled}
                    onUpdateBestScore={handleUpdateSpeedRunBestScore}
                    onOpenLesson={handleSelectLesson}
                  />
                )}

                {activeView === 'flashcards' && (
                  <FlashcardsView
                    reviews={progress.flashcardReviews}
                    onUpdateReviews={handleUpdateFlashcardReviews}
                    onResetReviews={handleResetFlashcardReviews}
                    onOpenLesson={handleSelectLesson}
                  />
                )}
              </motion.div>
            )}
          </div>
        </main>
      </div>

      {/* Non-blocking XP / Badge Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key={toastMessage}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border border-indigo-500/40 bg-slate-900 text-white pl-4 pr-2.5 py-2.5 shadow-lg flex items-center gap-3 text-xs sm:text-sm font-medium"
          >
            <Zap className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              aria-label="Dismiss notification"
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <CommandPalette
        isOpen={commandPaletteOpen}
        progress={progress}
        onClose={() => setCommandPaletteOpen(false)}
        onSelectLesson={handleSelectLesson}
        onNavigate={(view) => navigateWithTransition(view)}
        onToggleTheme={toggleTheme}
        onToggleSound={toggleSound}
        onOpenShortcuts={() => setShortcutsModalOpen(true)}
      />

      <ShortcutsModal
        isOpen={shortcutsModalOpen}
        onClose={() => setShortcutsModalOpen(false)}
      />
      </div>
    </MotionConfig>
  );
}
