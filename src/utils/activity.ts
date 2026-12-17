import type { DailyActivityEntry } from '../types/learning';

export type HeatmapIntensity = 0 | 1 | 2 | 3 | 4;

export interface HeatmapDayCell {
  dateStr: string;
  dayNumber: number;
  monthShort: string;
  weekdayIndex: number; // 0 = Sun .. 6 = Sat
  inRange: boolean; // True when within the trailing N-day window ending today
  isToday: boolean;
  entry: DailyActivityEntry;
  score: number;
  level: HeatmapIntensity;
}

export interface HeatmapSummary {
  windowDays: number;
  activeDays: number;
  totalCodeRuns: number;
  totalLessonsCompleted: number;
  totalFlashcardsReviewed: number;
  peakDayDate: string | null;
  peakDayCodeRuns: number;
  peakDayScore: number;
  rangeLabel: string;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function createEmptyActivityEntry(): DailyActivityEntry {
  return {
    codeRuns: 0,
    lessonsCompleted: 0,
    flashcardsReviewed: 0,
    dailyLogin: false,
  };
}

export function formatDateToYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseYmdToLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatHeatmapDateLabel(dateStr: string): string {
  const dt = parseYmdToLocalDate(dateStr);
  const month = MONTH_NAMES[dt.getMonth()] ?? '';
  return `${month} ${dt.getDate()}, ${dt.getFullYear()}`;
}

export function recordDailyActivity(
  dailyActivity: Record<string, DailyActivityEntry>,
  dateStr: string,
  delta: {
    codeRuns?: number;
    lessonsCompleted?: number;
    flashcardsReviewed?: number;
    dailyLogin?: boolean;
  }
): Record<string, DailyActivityEntry> {
  const prev = dailyActivity[dateStr] ?? createEmptyActivityEntry();
  const next: DailyActivityEntry = {
    codeRuns: Math.max(0, prev.codeRuns + (delta.codeRuns ?? 0)),
    lessonsCompleted: Math.max(0, prev.lessonsCompleted + (delta.lessonsCompleted ?? 0)),
    flashcardsReviewed: Math.max(0, prev.flashcardsReviewed + (delta.flashcardsReviewed ?? 0)),
    dailyLogin: prev.dailyLogin || Boolean(delta.dailyLogin),
  };

  return {
    ...dailyActivity,
    [dateStr]: next,
  };
}

export function getActivityScore(entry: DailyActivityEntry | undefined): number {
  if (!entry) return 0;
  return (
    entry.codeRuns +
    entry.lessonsCompleted * 3 +
    entry.flashcardsReviewed +
    (entry.dailyLogin ? 1 : 0)
  );
}

export function getHeatmapLevel(score: number): HeatmapIntensity {
  if (score <= 0) return 0;
  if (score <= 2) return 1;
  if (score <= 5) return 2;
  if (score <= 9) return 3;
  return 4;
}

/**
 * Builds an aligned Sunday–Saturday weekly calendar matrix covering the trailing
 * `windowDays` (default 30 days) ending on `todayDate`.
 */
export function buildMonthlyHeatmap(
  dailyActivity: Record<string, DailyActivityEntry>,
  todayDate: Date = new Date(),
  windowDays = 30
): {
  weeks: HeatmapDayCell[][];
  inRangeDays: HeatmapDayCell[];
  todayStr: string;
  startDateStr: string;
} {
  const todayLocal = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
  const todayStr = formatDateToYmd(todayLocal);

  const windowStart = new Date(todayLocal.getTime());
  windowStart.setDate(windowStart.getDate() - (windowDays - 1));
  const startDateStr = formatDateToYmd(windowStart);

  // Align grid start backward to Sunday and grid end forward to Saturday
  const gridStart = new Date(windowStart.getTime());
  gridStart.setDate(gridStart.getDate() - gridStart.getDay());

  const gridEnd = new Date(todayLocal.getTime());
  gridEnd.setDate(gridEnd.getDate() + (6 - gridEnd.getDay()));

  const weeks: HeatmapDayCell[][] = [];
  const inRangeDays: HeatmapDayCell[] = [];

  const cursor = new Date(gridStart.getTime());
  while (cursor <= gridEnd) {
    const weekRow: HeatmapDayCell[] = [];
    for (let dow = 0; dow < 7; dow++) {
      const dateStr = formatDateToYmd(cursor);
      const inRange = dateStr >= startDateStr && dateStr <= todayStr;
      const entry = dailyActivity[dateStr] ?? createEmptyActivityEntry();
      const score = inRange ? getActivityScore(entry) : 0;
      const cell: HeatmapDayCell = {
        dateStr,
        dayNumber: cursor.getDate(),
        monthShort: MONTH_NAMES[cursor.getMonth()] ?? '',
        weekdayIndex: dow,
        inRange,
        isToday: dateStr === todayStr,
        entry,
        score,
        level: inRange ? getHeatmapLevel(score) : 0,
      };
      weekRow.push(cell);
      if (inRange) {
        inRangeDays.push(cell);
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(weekRow);
  }

  return {
    weeks,
    inRangeDays,
    todayStr,
    startDateStr,
  };
}

export function getActivitySummary(inRangeDays: HeatmapDayCell[]): HeatmapSummary {
  let activeDays = 0;
  let totalCodeRuns = 0;
  let totalLessonsCompleted = 0;
  let totalFlashcardsReviewed = 0;
  let peakDayDate: string | null = null;
  let peakDayCodeRuns = 0;
  let peakDayScore = 0;

  for (const day of inRangeDays) {
    if (day.score > 0) {
      activeDays += 1;
    }
    totalCodeRuns += day.entry.codeRuns;
    totalLessonsCompleted += day.entry.lessonsCompleted;
    totalFlashcardsReviewed += day.entry.flashcardsReviewed;

    if (day.score > peakDayScore) {
      peakDayScore = day.score;
      peakDayDate = day.dateStr;
      peakDayCodeRuns = day.entry.codeRuns;
    }
  }

  const first = inRangeDays[0];
  const last = inRangeDays[inRangeDays.length - 1];
  const rangeLabel =
    first && last
      ? `${first.monthShort} ${first.dayNumber} – ${last.monthShort} ${last.dayNumber}`
      : 'Past 30 days';

  return {
    windowDays: inRangeDays.length,
    activeDays,
    totalCodeRuns,
    totalLessonsCompleted,
    totalFlashcardsReviewed,
    peakDayDate,
    peakDayCodeRuns,
    peakDayScore,
    rangeLabel,
  };
}
