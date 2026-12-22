import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Flame, Play, RotateCcw, Timer, Trophy, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { LESSONS } from '../data/lessons';
import type { QuizQuestion } from '../types/learning';
import { playSoundEffect } from '../utils/soundEffects';

interface SpeedRunViewProps {
  bestScore: number;
  soundEnabled: boolean;
  onUpdateBestScore: (score: number, xpEarned: number) => void;
  onOpenLesson: (lessonId: number) => void;
}

interface SpeedRunQuestion {
  id: string;
  lessonId: number;
  lessonTitle: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const GAME_DURATION_SECONDS = 60;
const XP_PER_CORRECT = 10;

export const SpeedRunView: React.FC<SpeedRunViewProps> = ({
  bestScore,
  soundEnabled,
  onUpdateBestScore,
  onOpenLesson,
}) => {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover'>('idle');
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION_SECONDS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [questions, setQuestions] = useState<SpeedRunQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [sessionXpEarned, setSessionXpEarned] = useState(0);
  const timerRef = useRef<number | null>(null);

  const pool = useMemo(() => {
    const list: SpeedRunQuestion[] = [];
    for (const lesson of LESSONS) {
      for (const q of lesson.quiz) {
        list.push({
          id: `${lesson.id}-${q.id}`,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          prompt: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
        });
      }
    }
    // Shuffle pool deterministically or randomly
    return list.sort(() => Math.random() - 0.5);
  }, []);

  const startGame = () => {
    const freshPool = [...pool].sort(() => Math.random() - 0.5);
    setQuestions(freshPool);
    setCurrentIndex(0);
    setScore(0);
    setStreak(0);
    setTimeLeft(GAME_DURATION_SECONDS);
    setGameState('playing');
    setSelectedIndex(null);
    setIsAnswered(false);
    setSessionXpEarned(0);
  };

  useEffect(() => {
    if (gameState !== 'playing') return;
    if (timeLeft <= 0) {
      setGameState('gameover');
      playSoundEffect('lessonComplete', soundEnabled);
      if (score > bestScore) {
        onUpdateBestScore(score, sessionXpEarned);
      }
      return;
    }

    timerRef.current = window.setTimeout(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [gameState, timeLeft, score, bestScore, sessionXpEarned, soundEnabled, onUpdateBestScore]);

  const currentQ = questions[currentIndex] ?? null;

  const handleSelectAnswer = (optionIdx: number) => {
    if (isAnswered || gameState !== 'playing' || !currentQ) return;
    setSelectedIndex(optionIdx);
    setIsAnswered(true);

    const isCorrect = optionIdx === currentQ.correctIndex;
    if (isCorrect) {
      playSoundEffect('quizCorrect', soundEnabled);
      const nextScore = score + 1;
      const nextStreak = streak + 1;
      const xpGained = XP_PER_CORRECT + (nextStreak >= 3 ? 5 : 0);
      setScore(nextScore);
      setStreak(nextStreak);
      setSessionXpEarned((prev) => prev + xpGained);

      if (nextScore > bestScore) {
        onUpdateBestScore(nextScore, xpGained);
      }
    } else {
      setStreak(0);
    }

    window.setTimeout(() => {
      if (currentIndex + 1 < questions.length) {
        setCurrentIndex((i) => i + 1);
        setSelectedIndex(null);
        setIsAnswered(false);
      } else {
        setGameState('gameover');
        playSoundEffect('lessonComplete', soundEnabled);
      }
    }, 900);
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            Timed Syntax Sprint · {GAME_DURATION_SECONDS}s Countdown · +10 XP per correct answer
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Speed-Run Quiz Mode
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Answer as many C# syntax and OOP questions as you can before the clock runs out!
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] px-4 py-3 text-center space-y-0.5 shrink-0">
          <p className="text-xs text-slate-500 dark:text-slate-400">Personal Best</p>
          <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
            {Math.max(score, bestScore)} correct
          </p>
        </div>
      </header>

      {gameState === 'idle' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-8 text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mx-auto">
            <Timer className="w-7 h-7" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Ready for the 60-Second Challenge?
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Test your C# reflexes under pressure. Build a streak of 3+ correct answers to earn bonus XP per question!
            </p>
          </div>
          <button
            type="button"
            onClick={startGame}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-sm transition-all"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start Speed Run</span>
          </button>
        </div>
      )}

      {gameState === 'playing' && currentQ && (
        <div className="space-y-6">
          {/* HUD Bar */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-4 text-center space-y-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">Time Left</span>
              <p
                className={`text-2xl font-bold tabular-nums ${
                  timeLeft <= 10 ? 'text-rose-500 animate-pulse' : 'text-slate-900 dark:text-white'
                }`}
              >
                {timeLeft}s
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-4 text-center space-y-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">Score</span>
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {score}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-4 text-center space-y-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">Streak</span>
              <p className="text-2xl font-bold text-amber-500 tabular-nums flex items-center justify-center gap-1">
                <Flame className="w-5 h-5 fill-current" />
                <span>{streak}</span>
              </p>
            </div>
          </div>

          {/* Question Card */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  Lesson {currentQ.lessonId}: {currentQ.lessonTitle}
                </span>
                <span>Question {currentIndex + 1}</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {currentQ.prompt}
              </h2>
            </div>

            <div className="space-y-3">
              {currentQ.options.map((opt, oIdx) => {
                let btnStyle = 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-slate-800 dark:text-slate-200 hover:border-indigo-400';
                if (isAnswered) {
                  if (oIdx === currentQ.correctIndex) {
                    btnStyle = 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-semibold';
                  } else if (oIdx === selectedIndex) {
                    btnStyle = 'border-rose-500 bg-rose-500/10 text-rose-800 dark:text-rose-200';
                  } else {
                    btnStyle = 'border-slate-200 dark:border-slate-800 opacity-50';
                  }
                }

                return (
                  <button
                    key={oIdx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleSelectAnswer(oIdx)}
                    className={`w-full text-left p-4 rounded-xl border text-xs sm:text-sm transition-all ${btnStyle}`}
                  >
                    <span className="font-semibold mr-2">{String.fromCharCode(65 + oIdx)}.</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {gameState === 'gameover' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl border border-indigo-500/40 bg-white dark:bg-[#131A2E] p-8 text-center space-y-6"
        >
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mx-auto">
            <Trophy className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Speed Run Complete!
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              You answered <span className="font-bold text-indigo-600 dark:text-indigo-400">{score}</span> questions correctly in 60 seconds.
            </p>
            {sessionXpEarned > 0 && (
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1 justify-center pt-1 tabular-nums">
                <Zap className="w-3.5 h-3.5" />
                <span>+{sessionXpEarned} XP earned</span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-sm transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenLesson(1)}
              className="px-5 py-3 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Return to Lessons
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};
