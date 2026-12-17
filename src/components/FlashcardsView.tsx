import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  Layers,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  FLASHCARDS,
  FLASHCARD_CATEGORIES,
  type FlashcardCategory,
  type FlashcardItem,
} from '../data/flashcards';
import {
  type FlashcardRating,
  type FlashcardReviewState,
  buildStudyQueue,
  filterFlashcardsByCategory,
  formatIntervalLabel,
  getDeckStats,
  isCardDue,
  isCardMastered,
  previewNextIntervals,
  scheduleFlashcardReview,
} from '../utils/flashcards';
import { getTodayDateString } from '../utils/progress';
import { isEditableTagName } from '../utils/shortcuts';
import { CodeBlock } from './CodeBlock';

interface FlashcardsViewProps {
  reviews: Record<string, FlashcardReviewState>;
  onUpdateReviews: (
    nextReviews: Record<string, FlashcardReviewState>,
    xpAwarded: number,
    justClearedDueQueue: boolean
  ) => void;
  onResetReviews: () => void;
  onOpenLesson: (lessonId: number) => void;
}

function renderInlineCode(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 dark:bg-slate-800/90 text-indigo-700 dark:text-indigo-300 font-mono text-[0.9em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  reviews,
  onUpdateReviews,
  onResetReviews,
  onOpenLesson,
}) => {
  const todayStr = getTodayDateString();
  const [category, setCategory] = useState<'all' | FlashcardCategory>('all');
  const [studyScope, setStudyScope] = useState<'due' | 'all'>('due');
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [requeuedIds, setRequeuedIds] = useState<string[]>([]);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionReviewed, setSessionReviewed] = useState(0);
  const [sessionRecalled, setSessionRecalled] = useState(0);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const deckStats = useMemo(() => getDeckStats(FLASHCARDS, reviews, todayStr), [reviews, todayStr]);

  const categoryCounts = useMemo(
    () => ({
      all: FLASHCARDS.length,
      keywords: FLASHCARDS.filter((c) => c.category === 'keywords').length,
      linq: FLASHCARDS.filter((c) => c.category === 'linq').length,
      oop: FLASHCARDS.filter((c) => c.category === 'oop').length,
    }),
    []
  );

  const orderedQueue = useMemo(() => {
    const base = buildStudyQueue(FLASHCARDS, reviews, category, studyScope, todayStr);
    if (requeuedIds.length === 0) return base;
    // Move cards marked "Again" during this session after unseen/remaining cards
    const requeueSet = new Set(requeuedIds);
    const primary = base.filter((c) => !requeueSet.has(c.id));
    const deferred = requeuedIds
      .map((id) => base.find((c) => c.id === id))
      .filter((c): c is FlashcardItem => Boolean(c));
    return [...primary, ...deferred];
  }, [reviews, category, studyScope, todayStr, requeuedIds]);

  const currentCard: FlashcardItem | null = useMemo(() => {
    if (orderedQueue.length === 0) return null;
    if (activeCardId) {
      const found = orderedQueue.find((c) => c.id === activeCardId);
      if (found) return found;
    }
    return orderedQueue[0];
  }, [orderedQueue, activeCardId]);

  const currentIndex = currentCard
    ? Math.max(0, orderedQueue.findIndex((c) => c.id === currentCard.id))
    : 0;

  const currentCardState = currentCard ? reviews[currentCard.id] : undefined;
  const intervalPreviews = useMemo(
    () =>
      currentCard
        ? previewNextIntervals(currentCardState, currentCard.id, todayStr)
        : null,
    [currentCard, currentCardState, todayStr]
  );

  // Keep activeCardId valid when filter/scope changes
  useEffect(() => {
    if (orderedQueue.length === 0) {
      setActiveCardId(null);
      setIsFlipped(false);
      return;
    }
    if (!activeCardId || !orderedQueue.some((c) => c.id === activeCardId)) {
      setActiveCardId(orderedQueue[0].id);
      setIsFlipped(false);
    }
  }, [orderedQueue, activeCardId]);

  const handleCategoryChange = (nextCategory: 'all' | FlashcardCategory) => {
    setCategory(nextCategory);
    setActiveCardId(null);
    setIsFlipped(false);
  };

  const handleScopeChange = (nextScope: 'due' | 'all') => {
    setStudyScope(nextScope);
    setActiveCardId(null);
    setIsFlipped(false);
  };

  const handleRateCard = (rating: FlashcardRating) => {
    if (!currentCard) return;

    const { nextState, reQueueInSession, xpAwarded } = scheduleFlashcardReview(
      reviews[currentCard.id],
      currentCard.id,
      rating,
      todayStr
    );

    const nextReviews = {
      ...reviews,
      [currentCard.id]: nextState,
    };

    const remainingBefore = buildStudyQueue(FLASHCARDS, reviews, category, 'due', todayStr).length;
    const remainingAfter = buildStudyQueue(FLASHCARDS, nextReviews, category, 'due', todayStr).length;
    const justClearedDueQueue = remainingBefore > 0 && remainingAfter === 0;

    setSessionReviewed((n) => n + 1);
    if (rating !== 'again') {
      setSessionRecalled((n) => n + 1);
    }

    const nextRequeuedIds = reQueueInSession
      ? [...requeuedIds.filter((id) => id !== currentCard.id), currentCard.id]
      : requeuedIds.filter((id) => id !== currentCard.id);
    setRequeuedIds(nextRequeuedIds);

    // Advance cleanly using the same deferred-requeue ordering
    const rawNextQueue = buildStudyQueue(FLASHCARDS, nextReviews, category, studyScope, todayStr);
    const requeueSet = new Set(nextRequeuedIds);
    const nextOrderedQueue =
      nextRequeuedIds.length === 0
        ? rawNextQueue
        : [
            ...rawNextQueue.filter((c) => !requeueSet.has(c.id)),
            ...nextRequeuedIds
              .map((id) => rawNextQueue.find((c) => c.id === id))
              .filter((c): c is FlashcardItem => Boolean(c)),
          ];

    const nextIdx =
      studyScope === 'all'
        ? (currentIndex + 1) % Math.max(1, nextOrderedQueue.length)
        : 0;
    const nextCandidate =
      nextOrderedQueue.find((c) => c.id !== currentCard.id) ?? nextOrderedQueue[nextIdx] ?? null;

    setIsFlipped(false);
    setActiveCardId(nextCandidate ? nextCandidate.id : null);
    onUpdateReviews(nextReviews, xpAwarded, justClearedDueQueue);
  };

  const handleStepBrowseCard = (direction: -1 | 1) => {
    if (orderedQueue.length <= 1) return;
    const nextIdx = (currentIndex + direction + orderedQueue.length) % orderedQueue.length;
    setActiveCardId(orderedQueue[nextIdx].id);
    setIsFlipped(false);
  };

  const handleSelectFromDeck = (cardId: string) => {
    const isInCurrentQueue = orderedQueue.some((c) => c.id === cardId);
    if (!isInCurrentQueue) {
      setStudyScope('all');
    }
    setActiveCardId(cardId);
    setIsFlipped(false);
  };

  // Fresh refs for keyboard study shortcuts (Space to flip; A/H/G/E to rate)
  const shortcutRef = useRef({
    currentCard,
    isFlipped,
    handleRateCard,
  });
  shortcutRef.current = {
    currentCard,
    isFlipped,
    handleRateCard,
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (isEditableTagName(target?.tagName, Boolean(target?.isContentEditable))) return;

      const { currentCard: card, isFlipped: flipped, handleRateCard: rate } = shortcutRef.current;
      if (!card) return;

      if (e.code === 'Space' && target?.tagName !== 'BUTTON') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
        return;
      }

      if (!flipped) return;
      const key = e.key.toLowerCase();
      if (key === 'a') {
        e.preventDefault();
        rate('again');
      } else if (key === 'h') {
        e.preventDefault();
        rate('hard');
      } else if (key === 'g') {
        e.preventDefault();
        rate('good');
      } else if (key === 'e') {
        e.preventDefault();
        rate('easy');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredAllCards = useMemo(
    () => filterFlashcardsByCategory(FLASHCARDS, category),
    [category]
  );

  const getCardStatusLabel = (state: FlashcardReviewState | undefined) => {
    if (!state || state.totalReviews === 0) return 'New';
    if (isCardMastered(state)) return `Mastered (${formatIntervalLabel(state.intervalDays)})`;
    if (isCardDue(state, todayStr)) return 'Due Today';
    return `Next in ${formatIntervalLabel(state.intervalDays)}`;
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            SM-2 Spaced Repetition · {deckStats.total} Cards · +5 XP per recalled due card
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            Flashcards Study Mode
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Drill C# keywords, LINQ operators, and .NET OOP concepts with adaptive review intervals.
          </p>
        </div>

        {deckStats.totalReviews > 0 && (
          <div className="shrink-0">
            {!confirmResetOpen ? (
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Deck</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5">
                <span className="text-xs text-rose-700 dark:text-rose-200">Reset progress?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetReviews();
                    setRequeuedIds([]);
                    setSessionReviewed(0);
                    setSessionRecalled(0);
                    setActiveCardId(null);
                    setIsFlipped(false);
                    setConfirmResetOpen(false);
                  }}
                  className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(false)}
                  className="px-2 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* 4-Column Spaced Repetition Metrics Strip */}
      <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-3.5 sm:p-5 space-y-1 sm:space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Due Today</span>
            <Layers className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {deckStats.dueCount}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            of {deckStats.total} total cards
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-3.5 sm:p-5 space-y-1 sm:space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Mastered</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {deckStats.masteredCount}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Interval 6+ days reached
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-3.5 sm:p-5 space-y-1 sm:space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>In Learning</span>
            <TrendingUp className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {deckStats.learningCount}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Building recall streak
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-3.5 sm:p-5 space-y-1 sm:space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Total Reviews</span>
            <Sparkles className="w-4 h-4 text-violet-500" />
          </div>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {deckStats.totalReviews}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Session: {sessionReviewed} reviewed
          </p>
        </div>
      </section>

      {/* Filter & Study Mode Controls */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter flashcards by topic"
          className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        >
          {FLASHCARD_CATEGORIES.map((cat) => {
            const isActive = category === cat.id;
            const count = categoryCounts[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleCategoryChange(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  isActive
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>

        <div
          role="tablist"
          aria-label="Flashcard study queue mode"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        >
          <button
            type="button"
            role="tab"
            aria-selected={studyScope === 'due'}
            onClick={() => handleScopeChange('due')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              studyScope === 'due'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Due Queue
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studyScope === 'all'}
            onClick={() => handleScopeChange('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              studyScope === 'all'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Browse All
          </button>
        </div>
      </section>

      {/* Active Flashcard Stage */}
      <section aria-label="Flashcard review stage" className="w-full">
        {!currentCard ? (
          <div className="rounded-2xl border border-emerald-500/30 bg-white dark:bg-[#131A2E] p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                You're all caught up!
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No cards are currently due in this topic. Your spaced repetition schedule will bring cards back right before you forget them.
              </p>
              {sessionReviewed > 0 && (
                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 pt-1 tabular-nums">
                  Session summary: {sessionRecalled} / {sessionReviewed} cards recalled cleanly
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleScopeChange('all')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-colors whitespace-nowrap shrink-0"
              >
                <Layers className="w-4 h-4" />
                <span>Practice All Cards Anyway</span>
              </button>
              {category !== 'all' && (
                <button
                  type="button"
                  onClick={() => handleCategoryChange('all')}
                  className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  Show All Topics
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] overflow-hidden">
              {/* Card Metadata Header (zero pills, clean text separators) */}
              <div className="px-5 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                    {currentCard.categoryLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Card {currentIndex + 1} of {orderedQueue.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{getCardStatusLabel(currentCardState)}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenLesson(currentCard.relatedLessonId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Lesson {currentCard.relatedLessonId}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFlipped((f) => !f)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{isFlipped ? 'Show Prompt' : 'Reveal Answer'}</span>
                  </button>
                </div>
              </div>

              {/* Interactive Card Body */}
              {!isFlipped ? (
                <button
                  type="button"
                  onClick={() => setIsFlipped(true)}
                  data-testid="flashcard-front"
                  className="w-full text-left px-6 sm:px-10 py-12 sm:py-16 min-h-[280px] flex flex-col justify-between gap-6 hover:bg-slate-50/70 dark:hover:bg-slate-900/30 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500"
                >
                  <div className="space-y-3 max-w-2xl">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Prompt
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-mono">
                      {currentCard.term}
                    </h2>
                    <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                      {renderInlineCode(currentCard.prompt)}
                    </p>
                  </div>
                  <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                    Click anywhere on card or press Space to reveal answer
                  </p>
                </button>
              ) : (
                <motion.div
                  key={`${currentCard.id}-back`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  data-testid="flashcard-back"
                  className="px-6 sm:px-10 py-7 sm:py-8 space-y-5"
                >
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      Answer · {currentCard.term}
                    </p>
                    <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed max-w-3xl">
                      {renderInlineCode(currentCard.answer)}
                    </p>
                  </div>

                  <CodeBlock
                    code={currentCard.codeSnippet}
                    title={`${currentCard.term} · C# Example`}
                  />
                </motion.div>
              )}

              {/* Bottom Spaced Repetition Rating Bar */}
              <div className="px-5 sm:px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0F1629]/80 flex flex-wrap items-center justify-between gap-3">
                {!isFlipped ? (
                  <>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsFlipped(true)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Flip Card (Space)</span>
                      </button>
                    </div>
                    {orderedQueue.length > 1 && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStepBrowseCard(-1)}
                          aria-label="Previous flashcard"
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <ArrowLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStepBrowseCard(1)}
                          aria-label="Next flashcard"
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  intervalPreviews && (
                    <div className="w-full space-y-2">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        How well did you recall this? Choose a spaced repetition interval:
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleRateCard('again')}
                          className="px-3 py-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-left transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-rose-700 dark:text-rose-300">
                              Again
                            </span>
                            <kbd className="text-[10px] font-mono text-rose-500">A</kbd>
                          </div>
                          <p className="text-[11px] text-rose-600/80 dark:text-rose-300/80 tabular-nums">
                            {intervalPreviews.again} · Re-queue
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRateCard('hard')}
                          className="px-3 py-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-left transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-amber-700 dark:text-amber-300">
                              Hard
                            </span>
                            <kbd className="text-[10px] font-mono text-amber-500">H</kbd>
                          </div>
                          <p className="text-[11px] text-amber-700/80 dark:text-amber-300/80 tabular-nums">
                            {intervalPreviews.hard}
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRateCard('good')}
                          className="px-3 py-2.5 rounded-xl border border-indigo-500/40 bg-indigo-500/10 hover:bg-indigo-500/20 text-left transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                              Good
                            </span>
                            <kbd className="text-[10px] font-mono text-indigo-500">G</kbd>
                          </div>
                          <p className="text-[11px] text-indigo-700/80 dark:text-indigo-300/80 tabular-nums">
                            {intervalPreviews.good}
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRateCard('easy')}
                          className="px-3 py-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-left transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                              Easy
                            </span>
                            <kbd className="text-[10px] font-mono text-emerald-500">E</kbd>
                          </div>
                          <p className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80 tabular-nums">
                            {intervalPreviews.easy}
                          </p>
                        </button>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Deck Schedule Overview */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Deck Schedule ({filteredAllCards.length})
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Click any card to inspect
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filteredAllCards.map((card) => {
            const st = reviews[card.id];
            const isSelected = currentCard?.id === card.id;
            const mastered = isCardMastered(st);
            const due = isCardDue(st, todayStr);

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleSelectFromDeck(card.id)}
                className={`text-left rounded-xl border p-4 transition-colors space-y-1.5 ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] hover:border-indigo-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="truncate">{card.categoryLabel}</span>
                  <span
                    className={`font-medium shrink-0 tabular-nums ${
                      mastered
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : due
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {getCardStatusLabel(st)}
                  </span>
                </div>
                <p className="text-sm font-bold font-mono text-slate-900 dark:text-white truncate">
                  {card.term}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                  {card.prompt}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
