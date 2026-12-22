import React, { useState } from 'react';
import { Award, CheckCircle2, Crown, Lock, Shield, Sparkles, Trophy, Zap } from 'lucide-react';
import { ACHIEVEMENTS, getSkillLevel } from '../utils/progress';
import type { UserProgress } from '../types/learning';

interface AchievementsViewProps {
  progress: UserProgress;
  onUpdateProfile: (title: string, avatar: string) => void;
  onOpenSpeedRun: () => void;
}

const AVATAR_OPTIONS = ['🛡️', '⚡', '💎', '🚀', '👑', '🔥', '🧙‍♂️', '💻'];

const TITLE_OPTIONS = [
  { id: 'Novice Coder', label: 'Novice Coder', requirement: 'Default' },
  { id: 'Junior .NET Developer', label: 'Junior .NET Developer', requirement: '100+ XP' },
  { id: 'LINQ Wizard', label: 'LINQ Wizard', requirement: 'Unlock Loop Master' },
  { id: 'OOP Hero', label: 'OOP Hero', requirement: 'Unlock OOP Hero' },
  { id: 'C# Master', label: 'C# Master', requirement: '1,000+ XP' },
  { id: 'Terminal Hacker', label: 'Terminal Hacker', requirement: 'Run CLI Commands' },
];

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  progress,
  onUpdateProfile,
  onOpenSpeedRun,
}) => {
  const unlockedSet = new Set(progress.unlockedAchievements);
  const levelInfo = getSkillLevel(progress.xp);
  const [selectedAvatar, setSelectedAvatar] = useState(progress.equippedAvatar || '🛡️');
  const [selectedTitle, setSelectedTitle] = useState(progress.equippedTitle || 'Novice Coder');

  const handleSaveProfile = (title: string, avatar: string) => {
    setSelectedTitle(title);
    setSelectedAvatar(avatar);
    onUpdateProfile(title, avatar);
  };

  return (
    <div className="space-y-8">
      {/* Profile & Coder Customizer Header */}
      <header className="rounded-2xl border border-indigo-500/30 bg-white dark:bg-[#131A2E] p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-3xl sm:text-4xl flex items-center justify-center shadow-lg border border-indigo-400/40">
              <span>{selectedAvatar}</span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
                  {selectedTitle}
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {levelInfo.level} Tier
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Coder Profile &amp; Trophy Shelf
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 tabular-nums">
                {progress.xp} XP total · {progress.unlockedAchievements.length} of {ACHIEVEMENTS.length} badges earned · Best speed run: {progress.speedRunBestScore || 0} correct
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenSpeedRun}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-sm transition-all"
            >
              <Zap className="w-4 h-4" />
              <span>Play Speed-Run Quiz</span>
            </button>
          </div>
        </div>

        {/* Customizer Sub-panel */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-slate-200 dark:border-slate-800">
          <div className="space-y-2.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              Choose Avatar Icon
            </label>
            <div className="flex flex-wrap gap-2">
              {AVATAR_OPTIONS.map((av) => (
                <button
                  key={av}
                  type="button"
                  onClick={() => handleSaveProfile(selectedTitle, av)}
                  className={`w-10 h-10 rounded-xl text-lg flex items-center justify-center border transition-all ${
                    selectedAvatar === av
                      ? 'border-indigo-500 bg-indigo-500/15 ring-2 ring-indigo-500/30'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] hover:border-indigo-400'
                  }`}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              Equipped Coder Title
            </label>
            <div className="flex flex-wrap gap-2">
              {TITLE_OPTIONS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSaveProfile(t.id, selectedAvatar)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                    selectedTitle === t.id
                      ? 'border-indigo-500 bg-indigo-600 text-white font-semibold shadow-xs'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Milestone Trophy Showcase Shelf */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Milestone Trophy Showcase
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {unlockedSet.size} Trophies Displayed
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
          {ACHIEVEMENTS.map((badge) => {
            const isUnlocked = unlockedSet.has(badge.id);
            return (
              <div
                key={`trophy-${badge.id}`}
                className={`rounded-xl border p-4 text-center space-y-3 flex flex-col items-center justify-between transition-all ${
                  isUnlocked
                    ? 'border-amber-500/40 bg-gradient-to-b from-amber-500/10 via-white to-white dark:via-[#131A2E] dark:to-[#131A2E] shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B1020]/50 opacity-40 grayscale'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  {isUnlocked ? <Crown className="w-6 h-6 fill-current" /> : <Lock className="w-5 h-5" />}
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                    {badge.title}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                    {badge.targetLabel}
                  </p>
                </div>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    isUnlocked
                      ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {isUnlocked ? 'Unlocked' : 'Locked'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* All Achievements List */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          All Badges &amp; Goals
        </h2>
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
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {badge.title}
                    </h3>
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
      </section>
    </div>
  );
};
