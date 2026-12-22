import type { FlashcardReviewState } from '../utils/flashcards';

export type AppView = 'dashboard' | 'lesson' | 'terminal' | 'playground' | 'achievements' | 'flashcards' | 'speedrun';

export type SkillLevel = 'Beginner' | 'Junior' | 'Middle';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TestCase {
  id: string;
  description: string;
  expectedSubstring?: string;
  mustNotContain?: string;
}

export interface Lesson {
  id: number;
  moduleId: number;
  moduleTitle: string;
  title: string;
  durationMinutes: number;
  summary: string;
  theory: string[];
  keyTakeaway: string;
  codeExample: string;
  expectedOutput: string;
  testCases?: TestCase[];
  quiz: [QuizQuestion, QuizQuestion, QuizQuestion];
}

export interface ModuleGroup {
  id: number;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface DailyChallenge {
  id: string;
  title: string;
  prompt: string;
  starterCode: string;
  expectedMatch: string;
  hint: string;
  xpReward: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'milestone' | 'mastery' | 'habit';
  targetLabel: string;
}

export interface DailyActivityEntry {
  codeRuns: number;
  lessonsCompleted: number;
  flashcardsReviewed: number;
  dailyLogin: boolean;
}

export interface UserProgress {
  xp: number;
  completedLessonIds: number[];
  lastLessonId: number;
  streakDays: number;
  lastLoginDate: string; // YYYY-MM-DD
  dailyLoginClaimedToday: boolean;
  unlockedAchievements: string[];
  terminalCommandsRun: number;
  terminalProjectsCreated: number;
  playgroundRuns: number;
  completedDailyChallengeIds: string[];
  bookmarkedLessonIds: number[];
  lessonCodeDrafts: Record<number, string>;
  flashcardReviews: Record<string, FlashcardReviewState>;
  dailyActivity: Record<string, DailyActivityEntry>;
  equippedTitle: string;
  equippedAvatar: string;
  speedRunBestScore: number;
  soundEnabled: boolean;
  theme: 'dark' | 'light';
}

export interface TerminalEntry {
  id: string;
  cwd: string;
  command?: string;
  lines: Array<{
    text: string;
    tone: 'default' | 'success' | 'info' | 'warning' | 'error' | 'muted';
  }>;
}

export interface TerminalState {
  cwd: string;
  projects: Record<
    string,
    {
      name: string;
      built: boolean;
      programCode: string;
      output: string;
    }
  >;
  commandCount: number;
}
