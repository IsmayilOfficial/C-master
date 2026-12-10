import React from 'react';
import { Award, CheckCircle2, Lock } from 'lucide-react';
import { ACHIEVEMENTS } from '../utils/progress';
import type { UserProgress } from '../types/learning';

interface AchievementsViewProps {
  progress: UserProgress;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({ progress }) => {
  const unlockedSet = new Set(progress.unlockedAchievements);

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 tabular-nums">
          {progress.unlockedAchievements.length} of {ACHIEVEMENTS.length} Badges Earned
        </p>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Achievements & Milestones
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Unlock badges by writing your first program, mastering loops, conquering OOP, and practicing in the .NET terminal.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {ACHIEVEMENTS.map((badge) => {
          const isUnlocked = unlockedSet.has(badge.id);

          return (
            <div
              key={badge.id}
              className={`rounded-xl border p-5 flex flex-col justify-between space-y-4 transition-colors ${
                isUnlocked
                  ? 'border-indigo-500/50 bg-white dark:bg-[#131A2E]'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0F1629] opacity-80'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isUnlocked
                        ? 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {isUnlocked ? <Award className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${
                      isUnlocked
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {isUnlocked && <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>{isUnlocked ? 'Unlocked' : 'Locked'}</span>
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {badge.title}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                Goal: {badge.targetLabel}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
