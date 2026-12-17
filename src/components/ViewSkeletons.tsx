import React from 'react';
import type { AppView } from '../types/learning';

const Bone: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`rounded-md bg-slate-200/80 dark:bg-slate-800/80 animate-pulse ${className}`}
  />
);

export const DashboardSkeleton: React.FC = () => (
  <div role="status" aria-label="Loading dashboard view" className="space-y-8">
    {/* Hero Banner Skeleton */}
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-6 sm:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <Bone className="h-3.5 w-48" />
            <Bone className="h-8 w-5/6" />
            <Bone className="h-8 w-2/3" />
            <Bone className="h-4 w-full max-w-md" />
          </div>
          <div className="flex gap-3">
            <Bone className="h-11 w-36 rounded-xl" />
            <Bone className="h-11 w-40 rounded-xl" />
          </div>
        </div>
        <Bone className="lg:col-span-5 min-h-[190px] rounded-xl" />
      </div>
    </div>

    {/* 4-Column Metrics Skeleton */}
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {[0, 1, 2, 3].map((idx) => (
        <div
          key={idx}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-5 space-y-3"
        >
          <Bone className="h-3.5 w-24" />
          <Bone className="h-7 w-20" />
          <Bone className="h-3 w-32" />
        </div>
      ))}
    </div>

    {/* Daily Challenge & Achievements Split Skeleton */}
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div className="xl:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-6 space-y-4">
        <Bone className="h-3.5 w-32" />
        <Bone className="h-6 w-48" />
        <Bone className="h-4 w-4/5" />
        <Bone className="h-44 w-full rounded-lg" />
        <Bone className="h-9 w-32 rounded-lg" />
      </div>
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-6 space-y-4">
        <Bone className="h-6 w-32" />
        {[0, 1, 2, 3].map((i) => (
          <Bone key={i} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    </div>
  </div>
);

export const LessonSkeleton: React.FC = () => (
  <div role="status" aria-label="Loading lesson view" className="space-y-8 max-w-4xl">
    <div className="space-y-3 pb-6 border-b border-slate-200 dark:border-slate-800">
      <div className="flex justify-between">
        <Bone className="h-3.5 w-56" />
        <Bone className="h-3.5 w-24" />
      </div>
      <Bone className="h-8 w-72" />
      <Bone className="h-4 w-96 max-w-full" />
    </div>

    <div className="space-y-3">
      <Bone className="h-6 w-40" />
      <Bone className="h-4 w-full max-w-3xl" />
      <Bone className="h-4 w-11/12 max-w-3xl" />
      <Bone className="h-4 w-4/5 max-w-3xl" />
      <Bone className="h-16 w-full rounded-xl mt-2" />
    </div>

    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <Bone className="h-6 w-44" />
        <div className="flex gap-2">
          <Bone className="h-8 w-20 rounded-lg" />
          <Bone className="h-8 w-36 rounded-lg" />
        </div>
      </div>
      <Bone className="h-48 w-full rounded-xl" />
    </div>
  </div>
);

export const TerminalSkeleton: React.FC = () => (
  <div role="status" aria-label="Loading terminal simulator" className="space-y-6">
    <div className="flex justify-between items-center">
      <div className="space-y-2">
        <Bone className="h-7 w-64" />
        <Bone className="h-4 w-80 max-w-full" />
      </div>
      <Bone className="h-9 w-36 rounded-lg" />
    </div>
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <Bone className="xl:col-span-2 h-[460px] rounded-xl" />
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-5 space-y-3">
        <Bone className="h-5 w-44" />
        <Bone className="h-3.5 w-full" />
        {[0, 1, 2, 3, 4].map((i) => (
          <Bone key={i} className="h-20 w-full rounded-lg" />
        ))}
      </div>
    </div>
  </div>
);

export const PlaygroundSkeleton: React.FC = () => (
  <div role="status" aria-label="Loading code playground" className="space-y-6">
    <div className="flex flex-wrap justify-between items-center gap-4">
      <div className="space-y-2">
        <Bone className="h-7 w-52" />
        <Bone className="h-4 w-80 max-w-full" />
      </div>
      <div className="flex gap-2">
        <Bone className="h-9 w-48 rounded-lg" />
        <Bone className="h-9 w-24 rounded-lg" />
        <Bone className="h-9 w-28 rounded-lg" />
      </div>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Bone className="h-[420px] rounded-xl" />
      <Bone className="h-[420px] rounded-xl" />
    </div>
  </div>
);

export const AchievementsSkeleton: React.FC = () => (
  <div role="status" aria-label="Loading achievements view" className="space-y-6">
    <div className="space-y-2">
      <Bone className="h-3.5 w-36" />
      <Bone className="h-7 w-64" />
      <Bone className="h-4 w-96 max-w-full" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-5 space-y-4"
        >
          <div className="flex justify-between items-center">
            <Bone className="h-10 w-10 rounded-xl" />
            <Bone className="h-4 w-16" />
          </div>
          <Bone className="h-5 w-36" />
          <Bone className="h-8 w-full" />
          <Bone className="h-3.5 w-2/3" />
        </div>
      ))}
    </div>
  </div>
);

export const FlashcardsSkeleton: React.FC = () => (
  <div role="status" aria-label="Loading flashcards view" className="space-y-8">
    <div className="space-y-2">
      <Bone className="h-3.5 w-60" />
      <Bone className="h-8 w-64" />
      <Bone className="h-4 w-96 max-w-full" />
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {[0, 1, 2, 3].map((idx) => (
        <div
          key={idx}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-5 space-y-3"
        >
          <Bone className="h-3.5 w-24" />
          <Bone className="h-7 w-16" />
          <Bone className="h-3 w-32" />
        </div>
      ))}
    </div>
    <Bone className="h-72 max-w-4xl rounded-2xl" />
  </div>
);

export const ViewSkeleton: React.FC<{ view: AppView }> = ({ view }) => {
  switch (view) {
    case 'dashboard':
      return <DashboardSkeleton />;
    case 'lesson':
      return <LessonSkeleton />;
    case 'flashcards':
      return <FlashcardsSkeleton />;
    case 'terminal':
      return <TerminalSkeleton />;
    case 'playground':
      return <PlaygroundSkeleton />;
    case 'achievements':
      return <AchievementsSkeleton />;
  }
};
