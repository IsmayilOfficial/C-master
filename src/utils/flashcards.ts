import type { FlashcardCategory, FlashcardItem } from '../data/flashcards';
import { getTodayDateString } from './progress';

export type FlashcardRating = 'again' | 'hard' | 'good' | 'easy';

export interface FlashcardReviewState {
  cardId: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  dueDate: string; // YYYY-MM-DD
  lastRating?: FlashcardRating;
  totalReviews: number;
}

export interface FlashcardDeckStats {
  total: number;
  dueCount: number;
  learningCount: number;
  masteredCount: number;
  totalReviews: number;
}

const DEFAULT_EASE = 2.5;
const MIN_EASE = 1.3;

export function addDaysToDateString(baseDateStr: string, days: number): string {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + Math.max(0, days));
  return getTodayDateString(dt);
}

export function createDefaultCardState(cardId: string, todayStr: string = getTodayDateString()): FlashcardReviewState {
  return {
    cardId,
    repetitions: 0,
    intervalDays: 0,
    easeFactor: DEFAULT_EASE,
    dueDate: todayStr,
    totalReviews: 0,
  };
}

export function isCardDue(
  state: FlashcardReviewState | undefined,
  todayStr: string = getTodayDateString()
): boolean {
  if (!state) return true;
  return state.dueDate <= todayStr;
}

export function isCardMastered(state: FlashcardReviewState | undefined): boolean {
  if (!state) return false;
  return state.repetitions >= 2 && state.intervalDays >= 6;
}

/**
 * SM-2 inspired spaced repetition scheduling update.
 */
export function scheduleFlashcardReview(
  prevState: FlashcardReviewState | undefined,
  cardId: string,
  rating: FlashcardRating,
  todayStr: string = getTodayDateString()
): { nextState: FlashcardReviewState; reQueueInSession: boolean; xpAwarded: number } {
  const current = prevState ?? createDefaultCardState(cardId, todayStr);
  const wasDue = isCardDue(prevState, todayStr);

  let repetitions = current.repetitions;
  let intervalDays = current.intervalDays;
  let easeFactor = current.easeFactor;
  let reQueueInSession = false;

  switch (rating) {
    case 'again': {
      repetitions = 0;
      intervalDays = 0;
      easeFactor = Math.max(MIN_EASE, Number((easeFactor - 0.2).toFixed(2)));
      reQueueInSession = true;
      break;
    }
    case 'hard': {
      repetitions = Math.max(1, repetitions + 1);
      intervalDays = current.intervalDays <= 0 ? 1 : Math.max(1, Math.round(current.intervalDays * 1.2));
      easeFactor = Math.max(MIN_EASE, Number((easeFactor - 0.15).toFixed(2)));
      break;
    }
    case 'good': {
      if (repetitions === 0) {
        intervalDays = 1;
      } else if (repetitions === 1) {
        intervalDays = 6;
      } else {
        intervalDays = Math.max(6, Math.round(current.intervalDays * easeFactor));
      }
      repetitions += 1;
      break;
    }
    case 'easy': {
      if (repetitions === 0) {
        intervalDays = 4;
      } else if (repetitions === 1) {
        intervalDays = 8;
      } else {
        intervalDays = Math.max(8, Math.round(current.intervalDays * easeFactor * 1.3));
      }
      repetitions += 1;
      easeFactor = Math.min(3.0, Number((easeFactor + 0.15).toFixed(2)));
      break;
    }
  }

  const dueDate = addDaysToDateString(todayStr, intervalDays);
  const xpAwarded = wasDue && rating !== 'again' ? 5 : 0;

  return {
    nextState: {
      cardId,
      repetitions,
      intervalDays,
      easeFactor,
      dueDate,
      lastRating: rating,
      totalReviews: current.totalReviews + 1,
    },
    reQueueInSession,
    xpAwarded,
  };
}

export function formatIntervalLabel(intervalDays: number): string {
  if (intervalDays <= 0) return 'Today';
  if (intervalDays === 1) return '1 day';
  return `${intervalDays} days`;
}

export function previewNextIntervals(
  prevState: FlashcardReviewState | undefined,
  cardId: string,
  todayStr: string = getTodayDateString()
): Record<FlashcardRating, string> {
  return {
    again: formatIntervalLabel(scheduleFlashcardReview(prevState, cardId, 'again', todayStr).nextState.intervalDays),
    hard: formatIntervalLabel(scheduleFlashcardReview(prevState, cardId, 'hard', todayStr).nextState.intervalDays),
    good: formatIntervalLabel(scheduleFlashcardReview(prevState, cardId, 'good', todayStr).nextState.intervalDays),
    easy: formatIntervalLabel(scheduleFlashcardReview(prevState, cardId, 'easy', todayStr).nextState.intervalDays),
  };
}

export function filterFlashcardsByCategory(
  cards: FlashcardItem[],
  category: 'all' | FlashcardCategory
): FlashcardItem[] {
  if (category === 'all') return cards;
  return cards.filter((c) => c.category === category);
}

export function buildStudyQueue(
  cards: FlashcardItem[],
  reviewMap: Record<string, FlashcardReviewState>,
  category: 'all' | FlashcardCategory,
  scope: 'due' | 'all',
  todayStr: string = getTodayDateString()
): FlashcardItem[] {
  const filtered = filterFlashcardsByCategory(cards, category);
  const pool =
    scope === 'all'
      ? [...filtered]
      : filtered.filter((c) => isCardDue(reviewMap[c.id], todayStr));

  // Prioritize overdue / "Again" cards first, then unseen cards, then upcoming cards
  return pool.sort((a, b) => {
    const sa = reviewMap[a.id];
    const sb = reviewMap[b.id];
    const aPriority = !sa ? 1 : sa.dueDate <= todayStr ? (sa.lastRating === 'again' ? 0 : 1) : 2;
    const bPriority = !sb ? 1 : sb.dueDate <= todayStr ? (sb.lastRating === 'again' ? 0 : 1) : 2;
    if (aPriority !== bPriority) return aPriority - bPriority;
    return (sa?.dueDate ?? '').localeCompare(sb?.dueDate ?? '');
  });
}

export function getDeckStats(
  cards: FlashcardItem[],
  reviewMap: Record<string, FlashcardReviewState>,
  todayStr: string = getTodayDateString()
): FlashcardDeckStats {
  let dueCount = 0;
  let learningCount = 0;
  let masteredCount = 0;
  let totalReviews = 0;

  for (const card of cards) {
    const state = reviewMap[card.id];
    if (isCardDue(state, todayStr)) {
      dueCount += 1;
    }
    if (isCardMastered(state)) {
      masteredCount += 1;
    } else if (state && state.totalReviews > 0) {
      learningCount += 1;
    }
    if (state) {
      totalReviews += state.totalReviews;
    }
  }

  return {
    total: cards.length,
    dueCount,
    learningCount,
    masteredCount,
    totalReviews,
  };
}
