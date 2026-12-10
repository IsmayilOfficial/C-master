import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Code2,
  Lightbulb,
  Play,
  RotateCcw,
  TerminalSquare,
  XCircle,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';
import { CodeBlock } from './CodeBlock';
import { TOTAL_LESSONS, XP_PER_LESSON } from '../utils/progress';
import { runCSharpCode } from '../utils/csharpRunner';
import type { Lesson } from '../types/learning';

interface LessonViewProps {
  lesson: Lesson;
  isCompleted: boolean;
  isBookmarked: boolean;
  onToggleBookmark: (lessonId: number) => void;
  onCompleteLesson: (lessonId: number) => void;
  onSelectLesson: (lessonId: number) => void;
  onOpenInPlayground: (lessonId: number) => void;
}

export const LessonView: React.FC<LessonViewProps> = ({
  lesson,
  isCompleted,
  isBookmarked,
  onToggleBookmark,
  onCompleteLesson,
  onSelectLesson,
  onOpenInPlayground,
}) => {
  const [tryOutput, setTryOutput] = useState<string | null>(null);
  const [isRunningTry, setIsRunningTry] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Reset local interactive state when switching lessons
  useEffect(() => {
    setTryOutput(null);
    setIsRunningTry(false);
    setSelectedAnswers({});
    setQuizSubmitted(false);
  }, [lesson.id]);

  const handleTryIt = () => {
    setIsRunningTry(true);
    const result = runCSharpCode(lesson.codeExample);
    window.setTimeout(() => {
      setTryOutput(result.success ? result.output : `Error: ${result.error}`);
      setIsRunningTry(false);
    }, 110);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    if (quizSubmitted) {
      setQuizSubmitted(false);
    }
  };

  const allAnswered = lesson.quiz.every((q) => selectedAnswers[q.id] !== undefined);
  const correctCount = lesson.quiz.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex
  ).length;
  const allCorrect = correctCount === lesson.quiz.length;

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    if (allCorrect) {
      onCompleteLesson(lesson.id);
    }
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Lesson Header */}
      <header className="space-y-3 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 tabular-nums">
            Module {lesson.moduleId} · {lesson.moduleTitle} · Lesson {lesson.id} of {TOTAL_LESSONS} · {lesson.durationMinutes} min read
          </p>
          <div className="flex items-center gap-3">
            {isCompleted ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                Completed (+{XP_PER_LESSON} XP earned)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                <Zap className="w-3.5 h-3.5 text-indigo-500" />
                Reward: +{XP_PER_LESSON} XP
              </span>
            )}
            <button
              type="button"
              onClick={() => onToggleBookmark(lesson.id)}
              aria-pressed={isBookmarked}
              aria-label={
                isBookmarked
                  ? `Remove bookmark for Lesson ${lesson.id}`
                  : `Bookmark Lesson ${lesson.id}`
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isBookmarked
                  ? 'border-amber-500/50 bg-amber-500/10 text-amber-600 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              <span>{isBookmarked ? 'Saved' : 'Bookmark'}</span>
            </button>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
          {lesson.id}. {lesson.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {lesson.summary}
        </p>
      </header>

      {/* Theory Section */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Concept Overview</h2>
        <div className="space-y-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
          {lesson.theory.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        <div className="rounded-xl border border-indigo-500/30 bg-indigo-50/60 dark:bg-indigo-950/25 p-4 flex items-start gap-3">
          <Lightbulb className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
          <div className="text-sm text-slate-800 dark:text-slate-200">
            <span className="font-semibold">Key Takeaway: </span>
            {lesson.keyTakeaway}
          </div>
        </div>
      </section>

      {/* Interactive Code Example & Simulated Output */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Interactive Example</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTryIt}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Try it</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenInPlayground(lesson.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Code2 className="w-3.5 h-3.5 text-indigo-500" />
              <span>Edit in Playground</span>
            </button>
          </div>
        </div>

        <CodeBlock code={lesson.codeExample} title={`Lesson${lesson.id}.cs`} />

        {isRunningTry ? (
          <motion.div
            key="try-skeleton"
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.08 }}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-[#070B16] p-4 space-y-2"
          >
            <div className="h-3.5 w-32 rounded bg-slate-800 animate-pulse" />
            <div className="h-3.5 w-64 rounded bg-slate-800 animate-pulse" />
          </motion.div>
        ) : (
          tryOutput !== null && (
            <motion.div
              key="try-output"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              data-testid="lesson-try-output"
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-[#070B16] text-slate-100 overflow-hidden"
            >
              <div className="px-4 py-2 border-b border-slate-800 flex items-center gap-2 text-xs font-mono text-slate-400">
                <TerminalSquare className="w-3.5 h-3.5 text-emerald-400" />
                <span>Console Output</span>
              </div>
              <pre className="p-4 text-xs sm:text-sm font-mono text-emerald-300 whitespace-pre-wrap leading-relaxed">
                {tryOutput}
              </pre>
            </motion.div>
          )
        )}
      </section>

      {/* 3-Question Quiz */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Lesson Check · 3 Questions
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Answer all 3 questions correctly to complete the lesson and claim +{XP_PER_LESSON} XP.
            </p>
          </div>
          {quizSubmitted && (
            <span
              className={`text-xs font-semibold tabular-nums ${
                allCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'
              }`}
            >
              Score: {correctCount} / {lesson.quiz.length}
            </span>
          )}
        </div>

        <div className="space-y-6">
          {lesson.quiz.map((q, qIdx) => {
            const chosen = selectedAnswers[q.id];
            const isCorrect = chosen === q.correctIndex;

            return (
              <div key={q.id} className="space-y-2.5">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {qIdx + 1}. {q.question}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, oIdx) => {
                    const isSelected = chosen === oIdx;
                    let optionStyle =
                      'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] text-slate-700 dark:text-slate-300 hover:border-indigo-400';

                    if (quizSubmitted && isSelected) {
                      optionStyle = isCorrect
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-medium'
                        : 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300 font-medium';
                    } else if (isSelected) {
                      optionStyle =
                        'border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-medium';
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => handleSelectOption(q.id, oIdx)}
                        className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors flex items-center justify-between gap-2 ${optionStyle}`}
                      >
                        <span>{opt}</span>
                        {quizSubmitted && isSelected && (
                          isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                          )
                        )}
                      </button>
                    );
                  })}
                </div>

                {quizSubmitted && chosen !== undefined && (
                  <p
                    className={`text-xs leading-relaxed ${
                      isCorrect
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isCorrect ? 'Correct: ' : 'Not quite: '}
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleSubmitQuiz}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-45 disabled:cursor-not-allowed transition-all whitespace-nowrap shrink-0"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isCompleted ? 'Check Answers' : `Submit & Claim +${XP_PER_LESSON} XP`}
              </span>
            </button>
            {quizSubmitted && !allCorrect && (
              <button
                type="button"
                onClick={handleResetQuiz}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            )}
          </div>

          {quizSubmitted && allCorrect && (
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Lesson complete! Well done.
            </span>
          )}
        </div>
      </section>

      {/* Prev / Next Navigation Footer */}
      <nav
        aria-label="Lesson sequence navigation"
        className="flex items-center justify-between gap-4 pt-2"
      >
        <button
          type="button"
          disabled={lesson.id <= 1}
          onClick={() => onSelectLesson(lesson.id - 1)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous Lesson</span>
        </button>

        <button
          type="button"
          disabled={lesson.id >= TOTAL_LESSONS}
          onClick={() => onSelectLesson(lesson.id + 1)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs sm:text-sm font-medium hover:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
        >
          <span>Next Lesson</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </nav>
    </div>
  );
};
