import React, { useMemo, useState } from 'react';
import { Calendar, Code2, Flame, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import {
  type HeatmapDayCell,
  type HeatmapIntensity,
  buildMonthlyHeatmap,
  formatHeatmapDateLabel,
  getActivitySummary,
} from '../utils/activity';
import type { DailyActivityEntry } from '../types/learning';

interface ActivityHeatmapProps {
  dailyActivity: Record<string, DailyActivityEntry>;
  streakDays: number;
  referenceDate?: Date;
}

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const LEVEL_CLASSES: Record<HeatmapIntensity, string> = {
  0: 'bg-slate-100 dark:bg-slate-800/75 border-slate-200 dark:border-slate-700/70 text-slate-400 dark:text-slate-500 hover:border-slate-300 dark:hover:border-slate-600',
  1: 'bg-emerald-100 dark:bg-emerald-950/90 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:border-emerald-400 dark:hover:border-emerald-600',
  2: 'bg-emerald-300 dark:bg-emerald-800/90 border-emerald-400 dark:border-emerald-600 text-emerald-950 dark:text-emerald-100 hover:border-emerald-500 dark:hover:border-emerald-500',
  3: 'bg-emerald-500 dark:bg-emerald-600 border-emerald-600 dark:border-emerald-500 text-white hover:border-emerald-700 dark:hover:border-emerald-400',
  4: 'bg-indigo-600 dark:bg-indigo-500 border-indigo-700 dark:border-indigo-400 text-white hover:border-indigo-500 dark:hover:border-indigo-300',
};

const LEGEND_LEVELS: Array<{ level: HeatmapIntensity; title: string }> = [
  { level: 0, title: 'No activity (0)' },
  { level: 1, title: 'Light: login or 1–2 runs' },
  { level: 2, title: 'Steady: 3–5 score' },
  { level: 3, title: 'Strong: 6–9 score' },
  { level: 4, title: 'Peak: 10+ score' },
];

export const ActivityHeatmap: React.FC<ActivityHeatmapProps> = ({
  dailyActivity,
  streakDays,
  referenceDate,
}) => {
  const { weeks, inRangeDays, todayStr } = useMemo(
    () => buildMonthlyHeatmap(dailyActivity, referenceDate, 30),
    [dailyActivity, referenceDate]
  );

  const summary = useMemo(() => getActivitySummary(inRangeDays), [inRangeDays]);
  const [selectedDateStr, setSelectedDateStr] = useState<string>(todayStr);

  const selectedDay: HeatmapDayCell = useMemo(() => {
    return (
      inRangeDays.find((d) => d.dateStr === selectedDateStr) ??
      inRangeDays[inRangeDays.length - 1]
    );
  }, [inRangeDays, selectedDateStr]);

  const recentFourteenDays = useMemo(() => inRangeDays.slice(-14), [inRangeDays]);
  const maxRecentScore = useMemo(
    () => Math.max(4, ...recentFourteenDays.map((d) => d.score)),
    [recentFourteenDays]
  );

  return (
    <section
      aria-label="30-day learning activity heatmap"
      data-testid="activity-heatmap"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-5 sm:p-6 space-y-5"
    >
      {/* Header + Legend */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-500 shrink-0" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Learning & Code Activity
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Past {summary.windowDays} days ({summary.rangeLabel}) · Tracks daily streaks, code runs, lessons & flashcards
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
          <span>Less</span>
          <div className="flex items-center gap-1" aria-label="Activity intensity scale">
            {LEGEND_LEVELS.map((item) => (
              <span
                key={item.level}
                title={item.title}
                className={`w-3.5 h-3.5 rounded-[4px] border ${LEVEL_CLASSES[item.level]}`}
              />
            ))}
          </div>
          <span>More</span>
        </div>
      </div>

      {/* Main Split: Calendar Heatmap Grid (Left) + Day Inspector & Breakdown (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 min-w-0 space-y-2.5">
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center">
            {WEEKDAY_LABELS.map((label) => (
              <span
                key={label}
                className="text-[11px] font-medium text-slate-500 dark:text-slate-400"
              >
                {label}
              </span>
            ))}
          </div>

          {/* Aligned Weekly Rows */}
          <div className="space-y-1.5 sm:space-y-2">
            {weeks.map((week, weekIdx) => (
              <div key={week[0]?.dateStr ?? weekIdx} className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {week.map((cell, dayIdx) => {
                  if (!cell.inRange) {
                    return (
                      <div
                        key={cell.dateStr}
                        aria-hidden="true"
                        className="h-9 sm:h-10 rounded-lg border border-dashed border-slate-200/60 dark:border-slate-800/60 bg-slate-50/40 dark:bg-slate-900/20 flex items-center justify-center text-[11px] text-slate-300 dark:text-slate-700 tabular-nums select-none"
                      >
                        {cell.dayNumber}
                      </div>
                    );
                  }

                  const isSelected = selectedDay?.dateStr === cell.dateStr;
                  const ariaDetails = `${formatHeatmapDateLabel(cell.dateStr)}: ${cell.entry.codeRuns} code runs, ${cell.entry.lessonsCompleted} lessons completed, ${cell.entry.flashcardsReviewed} flashcards reviewed`;

                  return (
                    <motion.button
                      key={cell.dateStr}
                      type="button"
                      data-testid={`heatmap-cell-${cell.dateStr}`}
                      data-level={cell.level}
                      aria-label={ariaDetails}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedDateStr(cell.dateStr)}
                      onMouseEnter={() => setSelectedDateStr(cell.dateStr)}
                      onFocus={() => setSelectedDateStr(cell.dateStr)}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      whileHover={{ scale: 1.07 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{
                        duration: 0.16,
                        delay: Math.min((weekIdx * 7 + dayIdx) * 0.008, 0.22),
                        ease: [0.16, 1, 0.3, 1],
                        scale: { duration: 0.12, ease: [0.16, 1, 0.3, 1] },
                      }}
                      className={`relative h-9 sm:h-10 rounded-lg border text-xs font-semibold tabular-nums flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500 ${
                        LEVEL_CLASSES[cell.level]
                      } ${
                        isSelected
                          ? 'ring-2 ring-indigo-500 ring-offset-1 ring-offset-white dark:ring-offset-[#131A2E]'
                          : ''
                      }`}
                    >
                      <span>{cell.dayNumber}</span>
                      {cell.isToday && (
                        <span className="sr-only"> (Today)</span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Right Breakdown: Summary Stats + Selected Day Detail + 14-Day Pulse */}
        <div className="lg:col-span-5 min-w-0 flex flex-col justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0F1629]/80 p-4 sm:p-5">
          <div className="space-y-4">
            {/* 30-day Summary Metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-3 space-y-0.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>Active Days</span>
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                  {summary.activeDays} / {summary.windowDays}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {streakDays}d current streak
                </p>
              </div>

              <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-3 space-y-0.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>Code Runs (30d)</span>
                  <Code2 className="w-3.5 h-3.5 text-emerald-500" />
                </div>
                <p
                  data-testid="heatmap-total-runs"
                  className="text-lg font-bold text-slate-900 dark:text-white tabular-nums"
                >
                  {summary.totalCodeRuns}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {summary.totalLessonsCompleted} lessons · {summary.totalFlashcardsReviewed} cards
                </p>
              </div>
            </div>

            {/* Selected Day Details */}
            {selectedDay && (
              <div
                data-testid="heatmap-selected-detail"
                className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                    {selectedDay.isToday ? 'Today · ' : ''}
                    {formatHeatmapDateLabel(selectedDay.dateStr)}
                  </span>
                  <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    {selectedDay.entry.dailyLogin
                      ? 'Streak active'
                      : selectedDay.score > 0
                      ? 'Activity logged'
                      : 'No activity'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  <span>{selectedDay.entry.codeRuns} code runs</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedDay.entry.lessonsCompleted} lessons</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedDay.entry.flashcardsReviewed} flashcards</span>
                </div>
              </div>
            )}
          </div>

          {/* 14-Day Velocity Sparkline Bars */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Layers className="w-3 h-3 text-indigo-500" />
                Last 14 days momentum
              </span>
              <span className="tabular-nums">
                {summary.peakDayDate
                  ? `Peak: ${summary.peakDayCodeRuns} runs (${formatHeatmapDateLabel(summary.peakDayDate).split(',')[0]})`
                  : 'Run code to build history'}
              </span>
            </div>

            <div className="h-10 flex items-end gap-1" aria-hidden="true">
              {recentFourteenDays.map((day) => {
                const heightPct =
                  day.score === 0 ? 12 : Math.max(24, Math.round((day.score / maxRecentScore) * 100));
                const barTone =
                  day.level === 0
                    ? 'bg-slate-200 dark:bg-slate-800'
                    : day.level === 1
                    ? 'bg-emerald-300 dark:bg-emerald-800'
                    : day.level === 2
                    ? 'bg-emerald-400 dark:bg-emerald-600'
                    : day.level === 3
                    ? 'bg-emerald-500 dark:bg-emerald-500'
                    : 'bg-indigo-500 dark:bg-indigo-400';

                return (
                  <div
                    key={day.dateStr}
                    className={`flex-1 rounded-t-sm transition-all duration-200 ${barTone} ${
                      selectedDay?.dateStr === day.dateStr ? 'opacity-100 ring-1 ring-indigo-500' : 'opacity-85'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
