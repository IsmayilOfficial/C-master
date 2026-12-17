import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Flame,
  Play,
  Terminal,
  Trophy,
  Zap,
} from 'lucide-react';
import { MODULES, getLessonById } from '../data/lessons';
import { motion } from 'motion/react';
import { runCSharpCode } from '../utils/csharpRunner';
import {
  ACHIEVEMENTS,
  TOTAL_LESSONS,
  getDailyChallengeForDate,
  getSkillLevel,
} from '../utils/progress';
import { ActivityHeatmap } from './ActivityHeatmap';
import type { AppView, UserProgress } from '../types/learning';

interface DashboardViewProps {
  progress: UserProgress;
  runSignal?: number;
  onContinueLesson: (lessonId: number) => void;
  onNavigate: (view: AppView) => void;
  onCompleteDailyChallenge: (challengeId: string, xpReward: number) => void;
  onToggleBookmark: (lessonId: number) => void;
  onCodeRun?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  runSignal = 0,
  onContinueLesson,
  onNavigate,
  onCompleteDailyChallenge,
  onToggleBookmark,
  onCodeRun,
}) => {
  const levelInfo = getSkillLevel(progress.xp);
  const nextLesson = getLessonById(progress.lastLessonId);
  const completedCount = progress.completedLessonIds.length;
  const completedSet = new Set(progress.completedLessonIds);
  const bookmarkedLessons = progress.bookmarkedLessonIds.map((id) => getLessonById(id));

  const dailyChallenge = getDailyChallengeForDate();
  const isChallengeDone = progress.completedDailyChallengeIds.includes(dailyChallenge.id);
  const [challengeCode, setChallengeCode] = useState(dailyChallenge.starterCode);
  const [challengeOutput, setChallengeOutput] = useState<string | null>(null);
  const [challengeError, setChallengeError] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const lastSignalRef = useRef<number>(runSignal);

  const handleRunDailyChallenge = () => {
    const res = runCSharpCode(challengeCode);
    onCodeRun?.();
    if (!res.success) {
      setChallengeError(res.error || 'Compilation error');
      setChallengeOutput(null);
      return;
    }
    setChallengeError(null);
    setChallengeOutput(res.output);

    if (res.output.includes(dailyChallenge.expectedMatch) && !isChallengeDone) {
      onCompleteDailyChallenge(dailyChallenge.id, dailyChallenge.xpReward);
    }
  };

  const handleRunDailyRef = useRef(handleRunDailyChallenge);
  handleRunDailyRef.current = handleRunDailyChallenge;

  useEffect(() => {
    if (runSignal > 0 && runSignal !== lastSignalRef.current) {
      lastSignalRef.current = runSignal;
      handleRunDailyRef.current();
    }
  }, [runSignal]);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                C# Master · {levelInfo.level} Track · {completedCount} of {TOTAL_LESSONS} lessons done
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                Learn C# step by step, from your first line to real projects
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                Practice C# fundamentals with instant console execution, interactive quizzes, and a built-in .NET terminal simulator.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onContinueLesson(nextLesson.id)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-all shadow-sm whitespace-nowrap shrink-0"
              >
                <span>
                  {completedCount === 0
                    ? 'Start Lesson 1'
                    : `Continue: Lesson ${nextLesson.id}`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('terminal')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Terminal className="w-4 h-4 text-indigo-500" />
                <span>Open CLI Simulator</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0B1020] min-h-[190px] flex items-center justify-center">
            <img
              src="/src/assets/images/csharp_master_banner_1796919617115.jpg"
              alt="C# Master neon-purple geometric branding artwork"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 4-Column Metrics Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-5 space-y-2 transition-transform duration-150 hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Total XP</span>
            <Zap className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {progress.xp} XP
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">+50 XP per lesson · +10 XP daily</p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-5 space-y-2 transition-transform duration-150 hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Developer Level</span>
            <Trophy className="w-4 h-4 text-violet-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{levelInfo.level}</p>
          <div className="space-y-1">
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {levelInfo.nextLevel
                ? `${levelInfo.nextThreshold! - progress.xp} XP to ${levelInfo.nextLevel}`
                : 'Top tier reached'}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-5 space-y-2 transition-transform duration-150 hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Daily Streak</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {progress.streakDays} {progress.streakDays === 1 ? 'Day' : 'Days'}
          </p>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            +10 XP daily bonus active
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-5 space-y-2 transition-transform duration-150 hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Lessons Completed</span>
            <BookOpen className="w-4 h-4 text-sky-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {completedCount} / {TOTAL_LESSONS}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {progress.unlockedAchievements.length} / {ACHIEVEMENTS.length} badges unlocked
          </p>
        </div>
      </section>

      {/* 30-Day Activity Heatmap */}
      <ActivityHeatmap
        dailyActivity={progress.dailyActivity}
        streakDays={progress.streakDays}
      />

      {/* Daily Challenge & Badges Split */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                Daily Challenge · +{dailyChallenge.xpReward} XP
              </p>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {dailyChallenge.title}
              </h2>
            </div>
            {isChallengeDone && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                Completed today
              </span>
            )}
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-400">{dailyChallenge.prompt}</p>

          <textarea
            value={challengeCode}
            onChange={(e) => setChallengeCode(e.target.value)}
            rows={8}
            spellCheck={false}
            aria-label="Daily challenge C# code editor"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] p-3 text-xs sm:text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRunDailyChallenge}
                title="Run & Verify (Ctrl+Enter)"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Run & Verify</span>
              </button>
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                {showHint ? 'Hide Hint' : 'Show Hint'}
              </button>
            </div>

            {challengeOutput !== null && (
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                Output: {challengeOutput}
              </span>
            )}
            {challengeError && (
              <span className="text-xs font-mono text-rose-500">{challengeError}</span>
            )}
          </div>

          {showHint && (
            <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900/70 rounded-lg p-3 border border-slate-200 dark:border-slate-800">
              Hint: {dailyChallenge.hint}
            </p>
          )}
        </div>

        {/* Recent Badges Preview */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Achievements</h2>
              <button
                type="button"
                onClick={() => onNavigate('achievements')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
              >
                View all
              </button>
            </div>
            <ul className="space-y-3">
              {ACHIEVEMENTS.slice(0, 4).map((badge) => {
                const unlocked = progress.unlockedAchievements.includes(badge.id);
                return (
                  <li
                    key={badge.id}
                    className={`flex items-start gap-3 p-2.5 rounded-lg border ${
                      unlocked
                        ? 'border-indigo-500/40 bg-indigo-50/50 dark:bg-indigo-950/20'
                        : 'border-slate-200 dark:border-slate-800/80 opacity-70'
                    }`}
                  >
                    <Award
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        unlocked ? 'text-indigo-500' : 'text-slate-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        {badge.title} {unlocked ? '· Unlocked' : ''}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {badge.targetLabel}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('playground')}
            className="w-full py-2.5 px-4 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Jump to Code Playground
          </button>
        </div>
      </section>

      {/* Saved Lessons for Quick Review */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-amber-500" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Saved for Quick Review
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {bookmarkedLessons.length} {bookmarkedLessons.length === 1 ? 'lesson' : 'lessons'} saved
          </span>
        </div>

        {bookmarkedLessons.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-[#131A2E]/60 p-5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Bookmark favorite lessons while learning to pin them here and in the sidebar for quick review.
            </p>
            <button
              type="button"
              onClick={() => onContinueLesson(nextLesson.id)}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors whitespace-nowrap"
            >
              Open Lesson {nextLesson.id}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {bookmarkedLessons.map((lesson, idx) => (
              <motion.div
                key={lesson.id}
                initial={{ opacity: 0, y: 10, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                whileHover={{ scale: 1.018, y: -2 }}
                whileTap={{ scale: 0.995 }}
                transition={{
                  duration: 0.18,
                  delay: Math.min(idx * 0.04, 0.2),
                  ease: [0.16, 1, 0.3, 1],
                  scale: { duration: 0.15, ease: [0.16, 1, 0.3, 1] },
                  y: { duration: 0.15, ease: [0.16, 1, 0.3, 1] },
                }}
                className="rounded-xl border border-amber-500/30 hover:border-amber-400/70 bg-white dark:bg-[#131A2E] p-4 flex flex-col justify-between space-y-3 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 tabular-nums">
                      Module {lesson.moduleId} · Lesson {lesson.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(lesson.id)}
                      aria-label={`Remove bookmark for Lesson ${lesson.id}`}
                      className="p-1 rounded-md text-amber-500 hover:bg-amber-500/10 transition-colors"
                    >
                      <Bookmark className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {lesson.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {lesson.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onContinueLesson(lesson.id)}
                  className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 transition-colors"
                >
                  Review Lesson {lesson.id}
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Curriculum Roadmap (6 Modules) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Curriculum Roadmap
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            6 Modules · 30 Lessons
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {MODULES.map((mod, idx) => {
            const doneInMod = mod.lessons.filter((l) => completedSet.has(l.id)).length;
            const modPct = Math.round((doneInMod / mod.lessons.length) * 100);
            const firstIncomplete =
              mod.lessons.find((l) => !completedSet.has(l.id)) ?? mod.lessons[0];

            return (
              <motion.div
                key={mod.id}
                initial={{ opacity: 0, y: 12, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                whileHover={{ scale: 1.018, y: -2 }}
                whileTap={{ scale: 0.995 }}
                transition={{
                  duration: 0.19,
                  delay: 0.05 + idx * 0.04,
                  ease: [0.16, 1, 0.3, 1],
                  scale: { duration: 0.15, ease: [0.16, 1, 0.3, 1] },
                  y: { duration: 0.15, ease: [0.16, 1, 0.3, 1] },
                }}
                className="rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400/70 dark:hover:border-indigo-500/50 bg-white dark:bg-[#131A2E] p-5 flex flex-col justify-between space-y-4 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>Module {mod.id}</span>
                    <span>
                      {doneInMod} / {mod.lessons.length} complete
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {mod.description}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                      style={{ width: `${modPct}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onContinueLesson(firstIncomplete.id)}
                    className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
                  >
                    {doneInMod === mod.lessons.length
                      ? `Review ${mod.title}`
                      : `Start Lesson ${firstIncomplete.id}: ${firstIncomplete.title}`}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
