import React, { useEffect, useRef, useState } from 'react';
import { Braces, GitCompareArrows, Play, RotateCcw, TerminalSquare } from 'lucide-react';
import { motion } from 'motion/react';
import { LESSONS, getLessonById } from '../data/lessons';
import { runCSharpCode } from '../utils/csharpRunner';
import { insertSnippetAtCursor, type CodeSnippetItem } from '../utils/snippets';
import { CodeBlock } from './CodeBlock';
import { CodeDiffViewer } from './CodeDiffViewer';
import { SnippetPickerModal } from './SnippetPickerModal';

interface PlaygroundViewProps {
  initialLessonId: number;
  savedCodeDrafts?: Record<number, string>;
  runSignal?: number;
  onSaveLessonCode?: (lessonId: number, code: string) => void;
  onCodeRun: () => void;
}

export const PlaygroundView: React.FC<PlaygroundViewProps> = ({
  initialLessonId,
  savedCodeDrafts = {},
  runSignal = 0,
  onSaveLessonCode,
  onCodeRun,
}) => {
  const [selectedLessonId, setSelectedLessonId] = useState<number>(initialLessonId);
  const [code, setCode] = useState<string>(
    savedCodeDrafts[initialLessonId] ?? getLessonById(initialLessonId).codeExample
  );
  const [output, setOutput] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [viewMode, setViewMode] = useState<'edit' | 'highlight' | 'diff'>('edit');
  const [snippetPickerOpen, setSnippetPickerOpen] = useState(false);
  const lastSignalRef = useRef<number>(runSignal);
  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const selectionRef = useRef<{ start: number; end: number }>({
    start: code.length,
    end: code.length,
  });

  useEffect(() => {
    const lesson = getLessonById(initialLessonId);
    const nextCode = savedCodeDrafts[initialLessonId] ?? lesson.codeExample;
    setSelectedLessonId(initialLessonId);
    setCode(nextCode);
    selectionRef.current = { start: nextCode.length, end: nextCode.length };
    setOutput('');
    setError(null);
    setIsRunning(false);
  }, [initialLessonId]);

  const handleSelectExample = (id: number) => {
    const lesson = getLessonById(id);
    const nextCode = savedCodeDrafts[id] ?? lesson.codeExample;
    setSelectedLessonId(id);
    setCode(nextCode);
    selectionRef.current = { start: nextCode.length, end: nextCode.length };
    setOutput('');
    setError(null);
  };

  const handleCodeChange = (next: string) => {
    setCode(next);
    onSaveLessonCode?.(selectedLessonId, next);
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
      setViewMode('edit');
      setOutput('');
      setError(null);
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
      code,
      item.code,
      selectionRef.current.start,
      selectionRef.current.end
    );
    handleCodeChange(result.code);
    setViewMode('edit');
    selectionRef.current = { start: result.cursorPosition, end: result.cursorPosition };
    window.requestAnimationFrame(() => {
      if (!editorRef.current) return;
      editorRef.current.focus();
      editorRef.current.setSelectionRange(result.cursorPosition, result.cursorPosition);
      editorRef.current.scrollTop = 0;
    });
  };

  const handleRun = () => {
    setIsRunning(true);
    const res = runCSharpCode(code);
    onCodeRun();
    window.setTimeout(() => {
      if (res.success) {
        setError(null);
        setOutput(res.output);
      } else {
        setError(res.error || 'Compilation error');
        setOutput(res.output);
      }
      setIsRunning(false);
    }, 120);
  };

  const handleRunRef = useRef(handleRun);
  handleRunRef.current = handleRun;

  useEffect(() => {
    if (runSignal > 0 && runSignal !== lastSignalRef.current) {
      lastSignalRef.current = runSignal;
      handleRunRef.current();
    }
  }, [runSignal]);

  const handleReset = () => {
    const lesson = getLessonById(selectedLessonId);
    setCode(lesson.codeExample);
    onSaveLessonCode?.(selectedLessonId, lesson.codeExample);
    selectionRef.current = {
      start: lesson.codeExample.length,
      end: lesson.codeExample.length,
    };
    setOutput('');
    setError(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.slice(0, start) + '    ' + code.slice(end);
      handleCodeChange(next);
      selectionRef.current = { start: start + 4, end: start + 4 };
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  const lineCount = code.split('\n').length;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            C# Code Playground
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Experiment freely with C# variables, loops, LINQ, methods, and classes—and see Console.WriteLine results instantly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="playground-lesson-select" className="sr-only">
            Load example from lesson
          </label>
          <select
            id="playground-lesson-select"
            value={selectedLessonId}
            onChange={(e) => handleSelectExample(Number(e.target.value))}
            className="px-3 py-2 rounded-lg text-xs sm:text-sm bg-white dark:bg-[#131A2E] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 max-w-[260px]"
          >
            {LESSONS.map((lesson) => (
              <option key={lesson.id} value={lesson.id}>
                Lesson {lesson.id}: {lesson.title}
              </option>
            ))}
          </select>

          <div
            role="tablist"
            aria-label="Playground editor mode"
            className="inline-flex rounded-lg p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'edit'}
              onClick={() => setViewMode('edit')}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'edit'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Edit
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'highlight'}
              onClick={() => setViewMode('highlight')}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'highlight'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Highlight
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'diff'}
              onClick={() => setViewMode('diff')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'diff'
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <GitCompareArrows className="w-3 h-3" />
              <span>Diff</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSnippetPickerOpen(true)}
            aria-label="Insert C# snippet or boilerplate template"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Braces className="w-3.5 h-3.5 text-indigo-500" />
            <span>Snippets</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleRun}
            title="Run Code (Ctrl+Enter)"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-all whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4" />
            <span>Run Code</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Editor Pane */}
        <section className="flex flex-col">
          {viewMode === 'highlight' ? (
            <CodeBlock code={code} title="Playground.cs" />
          ) : viewMode === 'diff' ? (
            <CodeDiffViewer
              starterCode={getLessonById(selectedLessonId).codeExample}
              userCode={code}
              title={`Lesson ${selectedLessonId} · Starter vs Your Version`}
              onReset={handleReset}
            />
          ) : (
            <div className="flex-1 flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1324] overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 flex items-center justify-between">
                <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
                  Playground.cs
                </span>
                <span className="text-xs text-slate-400 tabular-nums">{lineCount} lines</span>
              </div>
              <div className="flex-1 min-h-[380px] max-h-[540px] overflow-y-auto">
                <div className="flex min-h-full items-stretch">
                  <div
                    aria-hidden="true"
                    className="select-none py-4 px-3 text-right font-mono text-xs text-slate-400 dark:text-slate-600 bg-slate-50/70 dark:bg-[#0A0F1E] border-r border-slate-200 dark:border-slate-800/80 leading-6 tabular-nums shrink-0"
                  >
                    {Array.from({ length: Math.max(lineCount, 14) }, (_, idx) => (
                      <div key={idx}>{idx + 1}</div>
                    ))}
                  </div>
                  <textarea
                    ref={editorRef}
                    value={code}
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
                    onKeyDown={handleKeyDown}
                    rows={Math.max(lineCount + 1, 14)}
                    spellCheck={false}
                    aria-label="C# code editor"
                    className="code-editor flex-1 p-4 bg-transparent font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-6 resize-none focus:outline-none overflow-x-auto overflow-y-hidden"
                  />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Output Console Pane */}
        <section className="rounded-xl border border-slate-800 bg-[#0A0F1E] text-slate-100 flex flex-col min-h-[380px] overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-800 bg-[#12192D] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
              <TerminalSquare className="w-4 h-4 text-emerald-400" />
              <span>Output Console</span>
            </div>
            <span className="text-xs text-slate-400">
              {isRunning ? 'Running...' : error ? 'Build failed' : output ? 'Execution complete' : 'Ready'}
            </span>
          </div>

          <div
            data-testid="playground-output"
            className="p-4 flex-1 font-mono text-xs sm:text-sm overflow-y-auto whitespace-pre-wrap leading-relaxed"
          >
            {isRunning ? (
              <motion.div
                key="pg-skeleton"
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.08 }}
                className="space-y-2.5"
              >
                <div className="h-3.5 w-44 rounded bg-slate-800 animate-pulse" />
                <div className="h-3.5 w-64 rounded bg-slate-800 animate-pulse" />
                <div className="h-3.5 w-36 rounded bg-slate-800 animate-pulse" />
              </motion.div>
            ) : !output && !error ? (
              <motion.p
                key="pg-empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-slate-500"
              >
                Click "Run Code" to execute your C# program and inspect Console.WriteLine output here.
              </motion.p>
            ) : (
              <motion.div
                key={`pg-result-${output}-${error ?? ''}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
              >
                {output && <div className="text-emerald-300">{output}</div>}
                {error && (
                  <div className="mt-2 p-3 rounded-lg bg-rose-950/50 border border-rose-500/40 text-rose-300">
                    {error}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </section>
      </div>

      <SnippetPickerModal
        isOpen={snippetPickerOpen}
        onClose={() => setSnippetPickerOpen(false)}
        onSelectItem={handleInsertSnippetItem}
      />
    </div>
  );
};
