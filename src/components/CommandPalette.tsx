import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Bookmark,
  Code2,
  CornerDownLeft,
  Home,
  Keyboard,
  Layers,
  Moon,
  Search,
  Sun,
  Terminal,
  Volume2,
  X,
} from 'lucide-react';
import { LESSONS } from '../data/lessons';
import type { AppView, UserProgress } from '../types/learning';

interface CommandItem {
  id: string;
  group: 'Navigation' | 'Actions' | 'Lessons';
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  isBookmarked?: boolean;
  onSelect: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  progress: UserProgress;
  onClose: () => void;
  onSelectLesson: (lessonId: number) => void;
  onNavigate: (view: AppView) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onOpenShortcuts: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  progress,
  onClose,
  onSelectLesson,
  onNavigate,
  onToggleTheme,
  onToggleSound,
  onOpenShortcuts,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const bookmarkedSet = useMemo(
    () => new Set(progress.bookmarkedLessonIds),
    [progress.bookmarkedLessonIds]
  );

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setSelectedIndex(0);
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [isOpen]);

  const allItems: CommandItem[] = useMemo(() => {
    const navItems: CommandItem[] = [
      {
        id: 'nav-dashboard',
        group: 'Navigation',
        title: 'Go to Dashboard',
        subtitle: 'Overview, XP level, Daily Challenge, Saved lessons',
        icon: <Home className="w-4 h-4 text-indigo-500" />,
        onSelect: () => onNavigate('dashboard'),
      },
      {
        id: 'nav-lesson',
        group: 'Navigation',
        title: 'Go to Active Lesson',
        subtitle: `Continue Lesson ${progress.lastLessonId}`,
        icon: <BookOpen className="w-4 h-4 text-indigo-500" />,
        onSelect: () => onNavigate('lesson'),
      },
      {
        id: 'nav-terminal',
        group: 'Navigation',
        title: 'Open .NET Terminal Simulator',
        subtitle: 'Practice dotnet new, build, run, and CLI commands',
        icon: <Terminal className="w-4 h-4 text-indigo-500" />,
        onSelect: () => onNavigate('terminal'),
      },
      {
        id: 'nav-playground',
        group: 'Navigation',
        title: 'Open C# Code Playground',
        subtitle: 'Write and execute custom C# code in browser',
        icon: <Code2 className="w-4 h-4 text-indigo-500" />,
        onSelect: () => onNavigate('playground'),
      },
      {
        id: 'nav-achievements',
        group: 'Navigation',
        title: 'View Badges & Achievements',
        subtitle: `${progress.unlockedAchievements.length} unlocked`,
        icon: <Award className="w-4 h-4 text-indigo-500" />,
        onSelect: () => onNavigate('achievements'),
      },
      {
        id: 'nav-flashcards',
        group: 'Navigation',
        title: 'Open Flashcards Study Mode',
        subtitle: 'Spaced repetition for C# keywords, LINQ & OOP',
        icon: <Layers className="w-4 h-4 text-indigo-500" />,
        onSelect: () => onNavigate('flashcards'),
      },
    ];

    const actionItems: CommandItem[] = [
      {
        id: 'action-theme',
        group: 'Actions',
        title: progress.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        subtitle: 'Toggle application color theme',
        icon:
          progress.theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-500" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-500" />
          ),
        onSelect: onToggleTheme,
      },
      {
        id: 'action-sound',
        group: 'Actions',
        title: progress.soundEnabled ? 'Mute Sound Effects' : 'Enable Sound Effects',
        subtitle: 'Shortcut: M',
        icon: <Volume2 className="w-4 h-4 text-emerald-500" />,
        onSelect: onToggleSound,
      },
      {
        id: 'action-shortcuts',
        group: 'Actions',
        title: 'Keyboard Shortcuts Reference',
        subtitle: 'Shortcut: ?',
        icon: <Keyboard className="w-4 h-4 text-violet-500" />,
        onSelect: onOpenShortcuts,
      },
    ];

    const lessonItems: CommandItem[] = LESSONS.map((lesson) => ({
      id: `lesson-${lesson.id}`,
      group: 'Lessons',
      title: `${lesson.id}. ${lesson.title}`,
      subtitle: `Module ${lesson.moduleId} (${lesson.moduleTitle}) · ${lesson.summary}`,
      icon: <BookOpen className="w-4 h-4 text-slate-400" />,
      isBookmarked: bookmarkedSet.has(lesson.id),
      onSelect: () => onSelectLesson(lesson.id),
    }));

    return [...navItems, ...lessonItems, ...actionItems];
  }, [
    progress.lastLessonId,
    progress.unlockedAchievements.length,
    progress.theme,
    progress.soundEnabled,
    bookmarkedSet,
    onNavigate,
    onSelectLesson,
    onToggleTheme,
    onToggleSound,
    onOpenShortcuts,
  ]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return allItems.slice(0, 12);
    }
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [allItems, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filteredItems.length === 0 ? 0 : (prev + 1) % filteredItems.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filteredItems.length === 0
          ? 0
          : (prev - 1 + filteredItems.length) % filteredItems.length
      );
    } else if (e.key === 'Enter' && filteredItems[selectedIndex]) {
      e.preventDefault();
      const chosen = filteredItems[selectedIndex];
      onClose();
      chosen.onSelect();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search and command palette"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
    >
      <div
        className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A2E] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-indigo-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search 30 C# lessons, views, or actions..."
            aria-label="Quick search lessons and commands"
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick search"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
              No lessons or commands matched "{query}".
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    onClose();
                    item.onSelect();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                    isSelected
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={isSelected ? 'text-white' : ''}>{item.icon}</span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold truncate flex items-center gap-1.5">
                        <span className="truncate">{item.title}</span>
                        {item.isBookmarked && (
                          <Bookmark
                            className={`w-3 h-3 shrink-0 fill-current ${
                              isSelected ? 'text-amber-200' : 'text-amber-500'
                            }`}
                          />
                        )}
                      </p>
                      <p
                        className={`text-xs truncate ${
                          isSelected ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-medium shrink-0 inline-flex items-center gap-1 ${
                      isSelected ? 'text-indigo-100' : 'text-slate-400'
                    }`}
                  >
                    <span>{item.group}</span>
                    {isSelected && <CornerDownLeft className="w-3 h-3" />}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0F1629] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>↑↓ Navigate · Enter Open · Esc Close</span>
          <span>Ctrl+K / ⌘K</span>
        </div>
      </div>
    </div>
  );
};
