import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Flame,
  Search,
  X,
  Zap,
} from 'lucide-react';
import { MODULES } from '../data/lessons';
import { TOTAL_LESSONS, getSkillLevel } from '../utils/progress';
import { motion } from 'motion/react';
import type { UserProgress } from '../types/learning';

interface SidebarProps {
  progress: UserProgress;
  activeLessonId: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onSelectLesson: (lessonId: number) => void;
  onToggleBookmark: (lessonId: number) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  progress,
  activeLessonId,
  isOpenMobile,
  onCloseMobile,
  onSelectLesson,
  onToggleBookmark,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'saved'>('all');
  const [expandedModules, setExpandedModules] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: true,
    4: true,
    5: true,
    6: true,
  });

  const completedSet = useMemo(
    () => new Set(progress.completedLessonIds),
    [progress.completedLessonIds]
  );

  const bookmarkedSet = useMemo(
    () => new Set(progress.bookmarkedLessonIds),
    [progress.bookmarkedLessonIds]
  );

  const completionPercent = Math.round(
    (progress.completedLessonIds.length / TOTAL_LESSONS) * 100
  );
  const levelInfo = getSkillLevel(progress.xp);

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MODULES.map((mod) => ({
      ...mod,
      lessons: mod.lessons.filter((lesson) => {
        if (filterMode === 'saved' && !bookmarkedSet.has(lesson.id)) {
          return false;
        }
        if (!q) return true;
        return (
          lesson.title.toLowerCase().includes(q) ||
          lesson.moduleTitle.toLowerCase().includes(q) ||
          lesson.summary.toLowerCase().includes(q) ||
          String(lesson.id) === q
        );
      }),
    })).filter((mod) => mod.lessons.length > 0);
  }, [searchQuery, filterMode, bookmarkedSet]);

  const toggleModule = (modId: number) => {
    setExpandedModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const handleLessonClick = (lessonId: number) => {
    onSelectLesson(lessonId);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#0F1629] border-r border-slate-200 dark:border-slate-800">
      {/* Progress & XP Summary */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Course Progress</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {progress.completedLessonIds.length} / {TOTAL_LESSONS} lessons ({completionPercent}%)
            </p>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close lesson navigation"
            className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
            style={{ width: `${completionPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-0.5">
          <span className="inline-flex items-center gap-1 font-medium tabular-nums">
            <Zap className="w-3.5 h-3.5 text-indigo-500" />
            {progress.xp} XP · {levelInfo.level}
          </span>
          <span className="inline-flex items-center gap-1 font-medium tabular-nums">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            {progress.streakDays}d streak
          </span>
        </div>

        {/* Lesson Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search 30 lessons..."
            aria-label="Search lessons"
            className="w-full pl-8 pr-3 py-2 text-xs rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* All vs Saved Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter curriculum lessons"
          className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'all'}
            onClick={() => setFilterMode('all')}
            className={`px-2 py-1.5 rounded-md text-xs font-medium transition-colors tabular-nums ${
              filterMode === 'all'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            All ({TOTAL_LESSONS})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'saved'}
            onClick={() => setFilterMode('saved')}
            className={`inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-xs font-medium transition-colors tabular-nums ${
              filterMode === 'saved'
                ? 'bg-white dark:bg-slate-800 text-amber-600 dark:text-amber-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Bookmark className="w-3 h-3" />
            <span>Saved ({progress.bookmarkedLessonIds.length})</span>
          </button>
        </div>
      </div>

      {/* Lessons Accordion List */}
      <nav aria-label="Lessons curriculum" className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredModules.length === 0 ? (
          <div className="py-8 px-3 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
            {filterMode === 'saved' && !searchQuery.trim() ? (
              <>
                <p>No saved lessons yet. Bookmark any lesson to pin it here for quick review.</p>
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className="text-indigo-500 hover:underline font-medium"
                >
                  Browse all lessons
                </button>
              </>
            ) : (
              <>
                <p>No lessons matched "{searchQuery}".</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setFilterMode('all');
                  }}
                  className="text-indigo-500 hover:underline font-medium"
                >
                  Clear filters
                </button>
              </>
            )}
          </div>
        ) : (
          filteredModules.map((mod) => {
            const isExpanded =
              searchQuery.trim() || filterMode === 'saved'
                ? true
                : (expandedModules[mod.id] ?? true);
            const modDoneCount = mod.lessons.filter((l) => completedSet.has(l.id)).length;

            return (
              <div key={mod.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => toggleModule(mod.id)}
                  aria-expanded={isExpanded}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <span className="truncate">
                    Module {mod.id}: {mod.title}
                  </span>
                  <span className="inline-flex items-center gap-1.5 shrink-0 text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>
                      {modDoneCount}/{mod.lessons.length}
                    </span>
                    {isExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>

                {isExpanded && (
                  <ul key={`${mod.id}-${filterMode}`} className="space-y-0.5 px-1">
                    {mod.lessons.map((lesson, lessonIdx) => {
                      const isDone = completedSet.has(lesson.id);
                      const isSaved = bookmarkedSet.has(lesson.id);
                      const isActive = lesson.id === activeLessonId;
                      return (
                        <motion.li
                          key={lesson.id}
                          initial={{ opacity: 0, x: -6, scale: 0.985 }}
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          whileHover={{ scale: 1.015 }}
                          whileTap={{ scale: 0.99 }}
                          transition={{
                            duration: 0.16,
                            delay: Math.min(lessonIdx * 0.03, 0.15),
                            ease: [0.16, 1, 0.3, 1],
                            scale: { duration: 0.14, ease: [0.16, 1, 0.3, 1] },
                          }}
                          className="group flex items-center gap-1 origin-center"
                        >
                          <button
                            type="button"
                            onClick={() => handleLessonClick(lesson.id)}
                            className={`flex-1 min-w-0 flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-xs transition-colors ${
                              isActive
                                ? 'bg-indigo-600 text-white font-medium shadow-xs'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                            }`}
                          >
                            {isDone ? (
                              <CheckCircle2
                                className={`w-4 h-4 shrink-0 ${
                                  isActive ? 'text-emerald-200' : 'text-emerald-500'
                                }`}
                              />
                            ) : (
                              <Circle
                                className={`w-4 h-4 shrink-0 ${
                                  isActive ? 'text-indigo-200' : 'text-slate-400 dark:text-slate-600'
                                }`}
                              />
                            )}
                            <span className="truncate tabular-nums">
                              {lesson.id}. {lesson.title}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleBookmark(lesson.id)}
                            aria-pressed={isSaved}
                            aria-label={
                              isSaved
                                ? `Remove bookmark for Lesson ${lesson.id}`
                                : `Bookmark Lesson ${lesson.id}`
                            }
                            className={`p-1.5 rounded-md transition-opacity shrink-0 ${
                              isSaved
                                ? 'text-amber-500 opacity-100 hover:bg-amber-500/10'
                                : 'text-slate-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                          </button>
                        </motion.li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })
        )}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 h-[calc(100vh-3.75rem)] sticky top-[3.75rem]">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-80 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
