import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Braces,
  Bug,
  CheckCircle2,
  Code2,
  GitCompareArrows,
  Lightbulb,
  Pencil,
  Play,
  RotateCcw,
  TerminalSquare,
  XCircle,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';
import { CodeBlock } from './CodeBlock';
import { CodeDiffViewer } from './CodeDiffViewer';
import { ConfettiCanvas } from './ConfettiCanvas';
import { LessonAiAssistant } from './LessonAiAssistant';
import { SnippetPickerModal } from './SnippetPickerModal';
import { computeLineDiff } from '../utils/codeDiff';
import { TOTAL_LESSONS, XP_PER_LESSON } from '../utils/progress';
import { runCSharpCode } from '../utils/csharpRunner';
import { insertSnippetAtCursor, type CodeSnippetItem } from '../utils/snippets';
import type { Lesson } from '../types/learning';

interface LessonViewProps {
  lesson: Lesson;
  isCompleted: boolean;
  isBookmarked: boolean;
  savedUserCode?: string;
  runSignal?: number;
  onSaveUserCode?: (code: string) => void;
  onToggleBookmark: (lessonId: number) => void;
  onCompleteLesson: (lessonId: number) => void;
  onQuizCorrect?: () => void;
  onCodeRun?: () => void;
  onSelectLesson: (lessonId: number) => void;
  onOpenInPlayground: (lessonId: number) => void;
}

export const LessonView: React.FC<LessonViewProps> = ({
  lesson,
  isCompleted,
  isBookmarked,
  savedUserCode,
  runSignal = 0,
  onSaveUserCode,
  onToggleBookmark,
  onCompleteLesson,
  onQuizCorrect,
  onCodeRun,
  onSelectLesson,
  onOpenInPlayground,
}) => {
  const [tryOutput, setTryOutput] = useState<string | null>(null);
  const [tryHasError, setTryHasError] = useState(false);
  const [isRunningTry, setIsRunningTry] = useState(false);
  const [testResults, setTestResults] = useState<
    Array<{ id: string; description: string; passed: boolean; message: string }> | null
  >(null);
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [codeTab, setCodeTab] = useState<'highlight' | 'edit' | 'diff'>('highlight');
  const [editableCode, setEditableCode] = useState<string>(savedUserCode ?? lesson.codeExample);
  const [snippetPickerOpen, setSnippetPickerOpen] = useState(false);
  const [aiDebugSignal, setAiDebugSignal] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [confettiBurstKey, setConfettiBurstKey] = useState(0);
  const lastSignalRef = useRef<number>(runSignal);
  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const selectionRef = useRef<{ start: number; end: number }>({
    start: (savedUserCode ?? lesson.codeExample).length,
    end: (savedUserCode ?? lesson.codeExample).length,
  });

  // Reset local interactive state when switching lessons
  useEffect(() => {
    const nextCode = savedUserCode ?? lesson.codeExample;
    setTryOutput(null);
    setTryHasError(false);
    setIsRunningTry(false);
    setTestResults(null);
    setIsRunningTests(false);
    setCodeTab('highlight');
    setEditableCode(nextCode);
    setAiDebugSignal(0);
    selectionRef.current = { start: nextCode.length, end: nextCode.length };
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setConfettiBurstKey(0);
  }, [lesson.id, lesson.codeExample]);

  // Sync if user edited this lesson in full-screen Playground
  useEffect(() => {
    const nextCode = savedUserCode ?? lesson.codeExample;
    setEditableCode(nextCode);
    selectionRef.current = { start: nextCode.length, end: nextCode.length };
  }, [savedUserCode, lesson.codeExample]);

  const diffSummary = useMemo(
    () => computeLineDiff(lesson.codeExample, editableCode),
    [lesson.codeExample, editableCode]
  );

  const handleCodeChange = (next: string) => {
    setEditableCode(next);
    onSaveUserCode?.(next);
  };

  const syncSelection = (el: HTMLTextAreaElement) => {
    selectionRef.current = {
      start: el.selectionStart ?? el.value.length,
      end: el.selectionEnd ?? el.value.length,
    };
  };

  const handleInsertSnippetItem = (item: CodeSnippetItem) => {
    if (item.kind === 'template') {
      handleCodeChange(item.code);
      setCodeTab('edit');
      setTryOutput(null);
      setTryHasError(false);
      selectionRef.current = { start: item.code.length, end: item.code.length };
      window.requestAnimationFrame(() => {
        if (!editorRef.current) return;
        editorRef.current.focus();
        editorRef.current.setSelectionRange(item.code.length, item.code.length);
        editorRef.current.scrollTop = 0;
      });
      return;
    }

    const result = insertSnippetAtCursor(
      editableCode,
      item.code,
      selectionRef.current.start,
      selectionRef.current.end
    );
    handleCodeChange(result.code);
    setCodeTab('edit');
    selectionRef.current = { start: result.cursorPosition, end: result.cursorPosition };
    window.requestAnimationFrame(() => {
      if (!editorRef.current) return;
      editorRef.current.focus();
      editorRef.current.setSelectionRange(result.cursorPosition, result.cursorPosition);
      editorRef.current.scrollTop = 0;
    });
  };

  const handleResetCode = () => {
    setEditableCode(lesson.codeExample);
    onSaveUserCode?.(lesson.codeExample);
    selectionRef.current = {
      start: lesson.codeExample.length,
      end: lesson.codeExample.length,
    };
    setTryOutput(null);
    setTryHasError(false);
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = editableCode.slice(0, start) + '    ' + editableCode.slice(end);
      handleCodeChange(next);
      selectionRef.current = { start: start + 4, end: start + 4 };
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  const handleTryIt = () => {
    setIsRunningTry(true);
    const result = runCSharpCode(editableCode);
    onCodeRun?.();
    window.setTimeout(() => {
      if (result.success) {
        setTryHasError(false);
        setTryOutput(result.output);
      } else {
        setTryHasError(true);
        setTryOutput(`Error: ${result.error}`);
      }
      setIsRunningTry(false);
    }, 110);
  };

  const handleRunTests = () => {
    setIsRunningTests(true);
    const result = runCSharpCode(editableCode);
    onCodeRun?.();

    window.setTimeout(() => {
      const results: Array<{ id: string; description: string; passed: boolean; message: string }> = [];

      // Test 1: Compilation Success
      results.push({
        id: 't-compile',
        description: 'C# Code Compilation & Syntax Check',
        passed: result.success,
        message: result.success ? 'Compiled successfully with zero errors.' : `Compilation failed: ${result.error}`,
      });

      // Test 2: Expected Output Match
      const cleanOutput = (result.output || '').trim();
      const expectedClean = (lesson.expectedOutput || '').trim();
      const outputMatches = cleanOutput.includes(expectedClean) || expectedClean.includes(cleanOutput);
      results.push({
        id: 't-output',
        description: 'Expected Console Output Verification',
        passed: result.success && outputMatches,
        message: result.success
          ? outputMatches
            ? `Output correctly matched expected result ("${cleanOutput}")`
            : `Expected output to contain "${expectedClean}", but got "${cleanOutput}"`
          : 'Skipped due to compilation error.',
      });

      // Test 3: Custom or fallback test cases
      if (lesson.testCases && lesson.testCases.length > 0) {
        for (const tc of lesson.testCases) {
          const passSub = tc.expectedSubstring ? cleanOutput.includes(tc.expectedSubstring) || editableCode.includes(tc.expectedSubstring) : true;
          results.push({
            id: tc.id,
            description: tc.description,
            passed: result.success && passSub,
            message: result.success && passSub ? 'Assertion passed successfully.' : 'Assertion failed: expected pattern not met.',
          });
        }
      } else {
        results.push({
          id: 't-runtime',
          description: 'Runtime Execution & Safety Check',
          passed: result.success,
          message: result.success ? 'Executed safely without runtime exceptions.' : 'Runtime error encountered.',
        });
      }

      setTestResults(results);
      setTryHasError(!result.success);
      setTryOutput(result.success ? result.output : `Error: ${result.error}`);
      setIsRunningTests(false);

      const allTestsPassed = results.every((r) => r.passed);
      if (allTestsPassed) {
        setConfettiBurstKey((k) => k + 1);
        onCompleteLesson(lesson.id);
      }
    }, 150);
  };

  const handleTryItRef = useRef(handleTryIt);
  handleTryItRef.current = handleTryIt;

  useEffect(() => {
    if (runSignal > 0 && runSignal !== lastSignalRef.current) {
      lastSignalRef.current = runSignal;
      handleTryItRef.current();
    }
  }, [runSignal]);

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
      setConfettiBurstKey((k) => k + 1);
      onQuizCorrect?.();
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

      {/* Interactive Code Playground & Diff Comparison */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Lesson Code Playground
            </h2>
            {diffSummary.hasChanges && (
              <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                +{diffSummary.addedCount} / -{diffSummary.removedCount} vs starter
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode Tabs: Highlight | Edit Code | Compare Diff */}
            <div
              role="tablist"
              aria-label="Lesson code view mode"
              className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            >
              <button
                type="button"
                role="tab"
                aria-selected={codeTab === 'highlight'}
                onClick={() => setCodeTab('highlight')}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  codeTab === 'highlight'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Example
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={codeTab === 'edit'}
                onClick={() => setCodeTab('edit')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  codeTab === 'edit'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Pencil className="w-3 h-3" />
                <span>Edit Code</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={codeTab === 'diff'}
                onClick={() => setCodeTab('diff')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  codeTab === 'diff'
                    ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <GitCompareArrows className="w-3 h-3" />
                <span>Compare Diff</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSnippetPickerOpen(true)}
              aria-label="Insert C# snippet or boilerplate template"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Braces className="w-3.5 h-3.5 text-indigo-500" />
              <span>Snippets</span>
            </button>

            <button
              type="button"
              onClick={handleTryIt}
              title="Run Example (Ctrl+Enter)"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Try it</span>
            </button>
            <button
              type="button"
              onClick={handleRunTests}
              title="Run automated test assertions against expected output"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Run &amp; Verify Tests</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenInPlayground(lesson.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Code2 className="w-3.5 h-3.5 text-indigo-500" />
              <span>Full Playground</span>
            </button>
          </div>
        </div>

        {codeTab === 'highlight' && (
          <CodeBlock
            code={editableCode}
            title={`Lesson${lesson.id}.cs${diffSummary.hasChanges ? ' (Your Version)' : ''}`}
          />
        )}

        {codeTab === 'edit' && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1324] overflow-hidden">
            <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 flex items-center justify-between gap-2">
              <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
                Lesson{lesson.id}.cs · Editable Playground
              </span>
              {diffSummary.hasChanges && (
                <button
                  type="button"
                  onClick={handleResetCode}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset to Starter</span>
                </button>
              )}
            </div>
            <div className="max-h-[360px] overflow-y-auto">
              <div className="flex min-h-full items-stretch">
                <div
                  aria-hidden="true"
                  className="select-none py-3.5 px-3 text-right font-mono text-xs text-slate-400 dark:text-slate-600 bg-slate-50/70 dark:bg-[#0A0F1E] border-r border-slate-200 dark:border-slate-800/80 leading-6 tabular-nums shrink-0"
                >
                  {Array.from({ length: Math.max(editableCode.split('\n').length, 8) }, (_, idx) => (
                    <div key={idx}>{idx + 1}</div>
                  ))}
                </div>
                <textarea
                  ref={editorRef}
                  value={editableCode}
                  onChange={(e) => {
                    syncSelection(e.currentTarget);
                    handleCodeChange(e.target.value);
                  }}
                  onClick={(e) => syncSelection(e.currentTarget)}
                  onKeyUp={(e) => syncSelection(e.currentTarget)}
                  onSelect={(e) => syncSelection(e.currentTarget)}
                  onScroll={(e) => {
                    if (e.currentTarget.scrollTop !== 0) {
                      e.currentTarget.scrollTop = 0;
                    }
                  }}
                  onKeyDown={handleEditorKeyDown}
                  rows={Math.max(editableCode.split('\n').length + 1, 8)}
                  spellCheck={false}
                  aria-label={`Lesson ${lesson.id} inline C# code editor`}
                  className="code-editor flex-1 p-3.5 bg-transparent font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-6 resize-none focus:outline-none overflow-x-auto overflow-y-hidden"
                />
              </div>
            </div>
          </div>
        )}

        {codeTab === 'diff' && (
          <CodeDiffViewer
            starterCode={lesson.codeExample}
            userCode={editableCode}
            title={`Lesson ${lesson.id} · Starter vs Your Version`}
            onReset={handleResetCode}
          />
        )}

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
              <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between gap-2 text-xs font-mono text-slate-400">
                <div className="flex items-center gap-2">
                  <TerminalSquare
                    className={`w-3.5 h-3.5 ${tryHasError ? 'text-rose-400' : 'text-emerald-400'}`}
                  />
                  <span>{tryHasError ? 'Compilation / Runtime Error' : 'Console Output'}</span>
                </div>
                {tryHasError && (
                  <button
                    type="button"
                    onClick={() => setAiDebugSignal((n) => n + 1)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-500/15 border border-rose-500/40 text-rose-200 hover:bg-rose-500/25 font-sans text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <Bug className="w-3.5 h-3.5 text-rose-400" />
                    <span>Debug with AI</span>
                  </button>
                )}
              </div>
              <pre
                className={`p-4 text-xs sm:text-sm font-mono whitespace-pre-wrap leading-relaxed ${
                  tryHasError ? 'text-rose-300' : 'text-emerald-300'
                }`}
              >
                {tryOutput}
              </pre>
            </motion.div>
          )
        )}

        {testResults !== null && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-5 space-y-4 shadow-sm mt-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className={`w-5 h-5 ${
                    testResults.every((r) => r.passed) ? 'text-emerald-500' : 'text-amber-500'
                  }`}
                />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Automated Test Assertions Suite
                </h3>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  testResults.every((r) => r.passed)
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30'
                }`}
              >
                {testResults.filter((r) => r.passed).length} / {testResults.length} Tests Passed
              </span>
            </div>

            <div className="space-y-2.5">
              {testResults.map((t) => (
                <div
                  key={t.id}
                  className={`p-3 rounded-xl border flex items-start gap-3 text-xs sm:text-sm ${
                    t.passed
                      ? 'border-emerald-500/30 bg-emerald-500/5 text-slate-800 dark:text-slate-200'
                      : 'border-rose-500/30 bg-rose-500/5 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {t.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{t.description}</span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                          t.passed
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                            : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                        }`}
                      >
                        {t.passed ? 'PASS' : 'FAIL'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-mono">
                      {t.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </section>

      {/* AI Code Review, Explanation & Error Debugger */}
      <LessonAiAssistant
        lesson={lesson}
        currentCode={editableCode}
        consoleOutput={tryOutput}
        compilationError={tryHasError ? tryOutput : null}
        debugTriggerSignal={aiDebugSignal}
        onApplySuggestedCode={(suggested) => {
          handleCodeChange(suggested);
          setCodeTab('edit');
          setTryOutput(null);
          setTryHasError(false);
          selectionRef.current = { start: suggested.length, end: suggested.length };
        }}
      />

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
      <SnippetPickerModal
        isOpen={snippetPickerOpen}
        onClose={() => setSnippetPickerOpen(false)}
        onSelectItem={handleInsertSnippetItem}
      />
      <ConfettiCanvas burstKey={confettiBurstKey} />
    </div>
  );
};
