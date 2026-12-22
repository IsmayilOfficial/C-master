import type { Achievement, DailyChallenge, SkillLevel, UserProgress } from '../types/learning';
import { recordDailyActivity } from './activity';

export const XP_PER_LESSON = 50;
export const XP_DAILY_LOGIN = 10;
export const TOTAL_LESSONS = 30;

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-program',
    title: 'First Program',
    description: 'Complete Lesson 3 (Your First C# Program) or run your first program in the Playground.',
    category: 'milestone',
    targetLabel: 'Complete Lesson 3 or run code',
  },
  {
    id: 'loop-master',
    title: 'Loop Master',
    description: 'Complete all Logic & Loops lessons in Module 2 (Lessons 6–10).',
    category: 'mastery',
    targetLabel: 'Finish Module 2',
  },
  {
    id: 'oop-hero',
    title: 'OOP Hero',
    description: 'Complete all Object-Oriented Programming lessons in Module 5 (Lessons 21–25).',
    category: 'mastery',
    targetLabel: 'Finish Module 5',
  },
  {
    id: 'cli-explorer',
    title: 'CLI Explorer',
    description: 'Create and run a .NET console project inside the Command Line Simulator.',
    category: 'milestone',
    targetLabel: 'Run dotnet new & dotnet run',
  },
  {
    id: 'streak-starter',
    title: 'Consistent Coder',
    description: 'Earn your daily login streak bonus and complete at least 1 Daily Challenge.',
    category: 'habit',
    targetLabel: 'Complete 1 Daily Challenge',
  },
  {
    id: 'project-builder',
    title: 'Project Builder',
    description: 'Complete all 5 Real Projects in Module 6 (Lessons 26–30).',
    category: 'mastery',
    targetLabel: 'Finish Module 6',
  },
];

export const DAILY_CHALLENGES: DailyChallenge[] = [
  {
    id: 'dc-greet',
    title: 'Personalized Greeting',
    prompt: 'Declare a string variable named hero with your favorite name and print "Hello, <hero>!" using Console.WriteLine.',
    starterCode: `string hero = "Alex";\n// Print "Hello, Alex!" below:\nConsole.WriteLine("Hello, " + hero + "!");`,
    expectedMatch: 'Hello,',
    hint: 'Use Console.WriteLine($"Hello, {hero}!"); or string concatenation with +.',
    xpReward: 25,
  },
  {
    id: 'dc-sum-loop',
    title: 'Sum 1 to 5',
    prompt: 'Write a for loop that adds numbers 1 through 5 into a variable called total, then print total (expected: 15).',
    starterCode: `int total = 0;\nfor (int i = 1; i <= 5; i++)\n{\n    total += i;\n}\nConsole.WriteLine(total);`,
    expectedMatch: '15',
    hint: 'Start total at 0, loop i from 1 to 5 inclusive (i <= 5), and add i each step.',
    xpReward: 25,
  },
  {
    id: 'dc-even-check',
    title: 'Even or Odd Gate',
    prompt: 'Check if int score = 42; is even using % 2 == 0 and print "Even" if true, or "Odd" otherwise.',
    starterCode: `int score = 42;\nif (score % 2 == 0)\n{\n    Console.WriteLine("Even");\n}\nelse\n{\n    Console.WriteLine("Odd");\n}`,
    expectedMatch: 'Even',
    hint: 'The modulo operator % returns the remainder of division.',
    xpReward: 25,
  },
  {
    id: 'dc-list-count',
    title: 'Inventory Counter',
    prompt: 'Create a List<string> with 3 items ("Sword", "Shield", "Potion") and print the Count (expected: 3).',
    starterCode: `var bag = new List<string> { "Sword", "Shield", "Potion" };\nConsole.WriteLine(bag.Count);`,
    expectedMatch: '3',
    hint: 'Use bag.Count to check how many elements are inside a List<T>.',
    xpReward: 25,
  },
  {
    id: 'dc-method-double',
    title: 'Double It Method',
    prompt: 'Write a static int DoubleIt(int n) method that returns n * 2 and print DoubleIt(9) (expected: 18).',
    starterCode: `static int DoubleIt(int n)\n{\n    return n * 2;\n}\n\nConsole.WriteLine(DoubleIt(9));`,
    expectedMatch: '18',
    hint: 'Define static int DoubleIt(int n) { return n * 2; } and call it inside Console.WriteLine.',
    xpReward: 25,
  },
];

export function getTodayDateString(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateString(now: Date = new Date()): string {
  const copy = new Date(now.getTime());
  copy.setDate(copy.getDate() - 1);
  return getTodayDateString(copy);
}

export function getSkillLevel(xp: number): {
  level: SkillLevel;
  nextLevel: SkillLevel | null;
  minXp: number;
  nextThreshold: number | null;
  progressPercent: number;
} {
  if (xp < 500) {
    return {
      level: 'Beginner',
      nextLevel: 'Junior',
      minXp: 0,
      nextThreshold: 500,
      progressPercent: Math.min(100, Math.round((xp / 500) * 100)),
    };
  }
  if (xp < 1200) {
    return {
      level: 'Junior',
      nextLevel: 'Middle',
      minXp: 500,
      nextThreshold: 1200,
      progressPercent: Math.min(100, Math.round(((xp - 500) / (1200 - 500)) * 100)),
    };
  }
  return {
    level: 'Middle',
    nextLevel: null,
    minXp: 1200,
    nextThreshold: null,
    progressPercent: 100,
  };
}

export function createInitialProgress(today: string = getTodayDateString()): UserProgress {
  return {
    xp: XP_DAILY_LOGIN,
    completedLessonIds: [],
    lastLessonId: 1,
    streakDays: 1,
    lastLoginDate: today,
    dailyLoginClaimedToday: true,
    unlockedAchievements: [],
    terminalCommandsRun: 0,
    terminalProjectsCreated: 0,
    playgroundRuns: 0,
    completedDailyChallengeIds: [],
    bookmarkedLessonIds: [],
    lessonCodeDrafts: {},
    flashcardReviews: {},
    dailyActivity: {
      [today]: {
        codeRuns: 0,
        lessonsCompleted: 0,
        flashcardsReviewed: 0,
        dailyLogin: true,
      },
    },
    equippedTitle: 'Novice Coder',
    equippedAvatar: '🛡️',
    speedRunBestScore: 0,
    soundEnabled: true,
    theme: 'dark',
  };
}

export function applyDailyLoginStreak(
  progress: UserProgress,
  now: Date = new Date()
): { progress: UserProgress; bonusAwarded: boolean } {
  const today = getTodayDateString(now);
  const existingToday = progress.dailyActivity[today];
  if (progress.lastLoginDate === today) {
    if (existingToday?.dailyLogin) {
      return { progress, bonusAwarded: false };
    }
    return {
      progress: {
        ...progress,
        dailyActivity: recordDailyActivity(progress.dailyActivity, today, { dailyLogin: true }),
      },
      bonusAwarded: false,
    };
  }
  const yesterday = getYesterdayDateString(now);
  const nextStreak = progress.lastLoginDate === yesterday ? progress.streakDays + 1 : 1;
  return {
    progress: {
      ...progress,
      xp: progress.xp + XP_DAILY_LOGIN,
      streakDays: nextStreak,
      lastLoginDate: today,
      dailyLoginClaimedToday: true,
      dailyActivity: recordDailyActivity(progress.dailyActivity, today, { dailyLogin: true }),
    },
    bonusAwarded: true,
  };
}

export function evaluateAchievements(progress: UserProgress): string[] {
  const unlocked = new Set(progress.unlockedAchievements);

  if (progress.completedLessonIds.includes(3) || progress.playgroundRuns > 0) {
    unlocked.add('first-program');
  }

  const mod2Lessons = [6, 7, 8, 9, 10];
  if (mod2Lessons.every((id) => progress.completedLessonIds.includes(id))) {
    unlocked.add('loop-master');
  }

  const mod5Lessons = [21, 22, 23, 24, 25];
  if (mod5Lessons.every((id) => progress.completedLessonIds.includes(id))) {
    unlocked.add('oop-hero');
  }

  if (progress.terminalProjectsCreated > 0 && progress.terminalCommandsRun >= 2) {
    unlocked.add('cli-explorer');
  }

  if (progress.completedDailyChallengeIds.length > 0) {
    unlocked.add('streak-starter');
  }

  const mod6Lessons = [26, 27, 28, 29, 30];
  if (mod6Lessons.every((id) => progress.completedLessonIds.includes(id))) {
    unlocked.add('project-builder');
  }

  return Array.from(unlocked);
}

export function completeLesson(
  progress: UserProgress,
  lessonId: number
): { progress: UserProgress; xpGained: number; newlyUnlocked: string[] } {
  const alreadyCompleted = progress.completedLessonIds.includes(lessonId);
  const completedLessonIds = alreadyCompleted
    ? progress.completedLessonIds
    : [...progress.completedLessonIds, lessonId].sort((a, b) => a - b);

  const xpGained = alreadyCompleted ? 0 : XP_PER_LESSON;
  const nextLessonId = lessonId < TOTAL_LESSONS ? lessonId + 1 : lessonId;
  const today = getTodayDateString();

  const updated: UserProgress = {
    ...progress,
    xp: progress.xp + xpGained,
    completedLessonIds,
    lastLessonId: nextLessonId,
    dailyActivity: alreadyCompleted
      ? progress.dailyActivity
      : recordDailyActivity(progress.dailyActivity, today, {
          lessonsCompleted: 1,
          dailyLogin: true,
        }),
  };

  const nextUnlocked = evaluateAchievements(updated);
  const newlyUnlocked = nextUnlocked.filter((id) => !progress.unlockedAchievements.includes(id));

  return {
    progress: {
      ...updated,
      unlockedAchievements: nextUnlocked,
    },
    xpGained,
    newlyUnlocked,
  };
}

export function toggleLessonBookmark(
  progress: UserProgress,
  lessonId: number
): { progress: UserProgress; bookmarked: boolean } {
  const exists = progress.bookmarkedLessonIds.includes(lessonId);
  const bookmarkedLessonIds = exists
    ? progress.bookmarkedLessonIds.filter((id) => id !== lessonId)
    : [...progress.bookmarkedLessonIds, lessonId].sort((a, b) => a - b);

  return {
    progress: {
      ...progress,
      bookmarkedLessonIds,
    },
    bookmarked: !exists,
  };
}

export function getDailyChallengeForDate(now: Date = new Date()): DailyChallenge {
  const daySeed = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / (1000 * 60 * 60 * 24)
  );
  const index = Math.abs(daySeed) % DAILY_CHALLENGES.length;
  return DAILY_CHALLENGES[index];
}
