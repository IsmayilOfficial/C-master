import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpenText,
  Bot,
  Bug,
  Check,
  FileSearch,
  RotateCcw,
  Send,
  Wand2,
} from 'lucide-react';
import type { Lesson } from '../types/learning';
import type {
  AiAssistMode,
  AiConversationTurn,
  AiTutorResponse,
} from '../utils/aiAssistant';
import { tokenizeCSharpLine, type HighlightTone } from '../utils/syntaxHighlight';

interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  mode?: AiAssistMode;
  promptLabel?: string;
  data?: AiTutorResponse;
}

interface LessonAiAssistantProps {
  lesson: Lesson;
  currentCode: string;
  consoleOutput: string | null;
  compilationError: string | null;
  debugTriggerSignal: number;
  onApplySuggestedCode: (code: string) => void;
}

const TONE_CLASSES: Record<HighlightTone, string> = {
  keyword: 'text-violet-600 dark:text-violet-400 font-medium',
  type: 'text-sky-600 dark:text-sky-400',
  string: 'text-emerald-600 dark:text-emerald-400',
  number: 'text-amber-600 dark:text-amber-300',
  comment: 'text-slate-400 dark:text-slate-500 italic',
  method: 'text-indigo-600 dark:text-indigo-300',
  plain: 'text-slate-800 dark:text-slate-200',
};

const STARTER_QUESTIONS = [
  'Why does this lesson use this syntax?',
  'What happens if I modify one of the values?',
  'How can I practice this concept further?',
];

export const LessonAiAssistant: React.FC<LessonAiAssistantProps> = ({
  lesson,
  currentCode,
  consoleOutput,
  compilationError,
  debugTriggerSignal,
  onApplySuggestedCode,
}) => {
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedAction, setLastFailedAction] = useState<{
    mode: AiAssistMode;
    promptText?: string;
    label: string;
  } | null>(null);
  const [appliedMessageId, setAppliedMessageId] = useState<string | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const threadRef = useRef<HTMLDivElement | null>(null);
  const lastDebugSignalRef = useRef<number>(debugTriggerSignal);

  useEffect(() => {
    if (threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
    }
  }, [messages.length, isLoading, errorMessage]);

  // Clear per-lesson conversation when switching lessons
  useEffect(() => {
    setMessages([]);
    setQuestion('');
    setIsLoading(false);
    setErrorMessage(null);
    setLastFailedAction(null);
    setAppliedMessageId(null);
  }, [lesson.id]);

  const sendTutorRequest = async (
    mode: AiAssistMode,
    label: string,
    customQuestion?: string,
    skipUserEcho = false
  ) => {
    if (isLoading) return;

    const cleanQuestion = customQuestion?.trim();
    if (mode === 'ask' && !cleanQuestion) return;

    setErrorMessage(null);
    setLastFailedAction({ mode, promptText: cleanQuestion, label });

    const history: AiConversationTurn[] = messages.slice(-6).map((m) => ({
      role: m.role,
      text:
        m.role === 'user'
          ? m.promptLabel ?? ''
          : m.data
            ? `${m.data.summary} ${m.data.explanation}`
            : '',
    }));

    if (!skipUserEcho) {
      setMessages((prev) => [
        ...prev,
        {
          id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: 'user',
          mode,
          promptLabel: cleanQuestion ?? label,
        },
      ]);
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/ai/csharp-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          lessonSummary: lesson.summary,
          starterCode: lesson.codeExample,
          userCode: currentCode,
          consoleOutput: compilationError ? null : consoleOutput,
          compilationError,
          question: cleanQuestion,
          history,
        }),
      });

      const payload = (await response.json()) as Partial<AiTutorResponse> & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          payload.error || `AI assistant request failed (HTTP ${response.status}).`
        );
      }

      if (typeof payload.summary !== 'string' || typeof payload.explanation !== 'string') {
        throw new Error('Unexpected response format from AI assistant.');
      }

      const structured: AiTutorResponse = {
        summary: payload.summary,
        explanation: payload.explanation,
        issuesOrTips: Array.isArray(payload.issuesOrTips) ? payload.issuesOrTips : [],
        suggestedCode: payload.suggestedCode,
        nextStepHint: payload.nextStepHint ?? 'Try running your updated code with "Try it".',
      };

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: 'assistant',
          mode,
          data: structured,
        },
      ]);
      setLastFailedAction(null);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to reach AI C# Tutor right now.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const sendTutorRequestRef = useRef(sendTutorRequest);
  sendTutorRequestRef.current = sendTutorRequest;

  useEffect(() => {
    if (debugTriggerSignal > 0 && debugTriggerSignal !== lastDebugSignalRef.current) {
      lastDebugSignalRef.current = debugTriggerSignal;
      panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      void sendTutorRequestRef.current(
        'debug',
        'Debug compilation error in my code'
      );
    }
  }, [debugTriggerSignal]);

  const handleSubmitQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || isLoading) return;
    setQuestion('');
    void sendTutorRequest('ask', trimmed, trimmed);
  };

  const handleApplyCode = (msgId: string, suggestedCode: string) => {
    onApplySuggestedCode(suggestedCode);
    setAppliedMessageId(msgId);
    window.setTimeout(() => {
      setAppliedMessageId((curr) => (curr === msgId ? null : curr));
    }, 1800);
  };

  return (
    <section
      ref={panelRef}
      data-testid="lesson-ai-assistant"
      aria-label="AI C# code review and explanation assistant"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-6 space-y-5"
    >
      {/* Panel Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5 text-indigo-500" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              C# AI Code Tutor
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Code review, line-by-line explanations, error debugging, and Lesson {lesson.id} Q&amp;A
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => void sendTutorRequest('review', 'Review my current code')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            <FileSearch className="w-3.5 h-3.5 text-indigo-500" />
            <span>Review Code</span>
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => void sendTutorRequest('explain', 'Explain this C# code')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpenText className="w-3.5 h-3.5 text-violet-500" />
            <span>Explain Code</span>
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={() =>
              void sendTutorRequest(
                'debug',
                compilationError ? 'Debug my compilation error' : 'Check my code for issues'
              )
            }
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
              compilationError
                ? 'border-rose-500/50 bg-rose-500/10 text-rose-600 dark:text-rose-300 hover:bg-rose-500/20'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Bug className={`w-3.5 h-3.5 ${compilationError ? 'text-rose-500' : 'text-amber-500'}`} />
            <span>{compilationError ? 'Debug Error' : 'Check Bugs'}</span>
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setErrorMessage(null);
                setLastFailedAction(null);
              }}
              aria-label="Clear assistant conversation"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Conversation / Empty Prompt State */}
      {messages.length === 0 && !isLoading && !errorMessage ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1020] p-4 space-y-3">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Use the quick actions above to get an instant code review, explanation, or error diagnosis—or pick a starter question:
          </p>
          <div className="flex flex-wrap gap-2">
            {STARTER_QUESTIONS.map((qText) => (
              <button
                key={qText}
                type="button"
                onClick={() => void sendTutorRequest('ask', qText, qText)}
                className="text-left px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A2E] text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors"
              >
                {qText}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div
          ref={threadRef}
          data-testid="ai-assistant-thread"
          className="space-y-4 max-h-[480px] overflow-y-auto pr-1"
        >
          {messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-xl rounded-xl bg-indigo-600 text-white px-4 py-2.5 text-xs sm:text-sm font-medium">
                    {msg.promptLabel}
                  </div>
                </div>
              );
            }

            const data = msg.data;
            if (!data) return null;
            const isApplied = appliedMessageId === msg.id;

            return (
              <article
                key={msg.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1020] p-4 space-y-3.5"
              >
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {msg.mode === 'debug'
                      ? 'Error Diagnosis'
                      : msg.mode === 'review'
                        ? 'Code Review'
                        : msg.mode === 'explain'
                          ? 'Code Explanation'
                          : 'Tutor Answer'}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {data.summary}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {data.explanation}
                </p>

                {data.issuesOrTips.length > 0 && (
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                    {data.issuesOrTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                )}

                {data.suggestedCode && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1324] overflow-hidden">
                    <div className="px-3.5 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70 flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        Suggested Fix
                      </span>
                      <button
                        type="button"
                        onClick={() => handleApplyCode(msg.id, data.suggestedCode!)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0"
                      >
                        {isApplied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Applied</span>
                          </>
                        ) : (
                          <>
                            <Wand2 className="w-3.5 h-3.5" />
                            <span>Apply to Editor</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed">
                      {data.suggestedCode.split('\n').map((line, lIdx) => {
                        const tokens = tokenizeCSharpLine(line);
                        return (
                          <div key={lIdx} className="whitespace-pre">
                            {tokens.length === 0
                              ? ' '
                              : tokens.map((tok, tIdx) => (
                                  <span key={tIdx} className={TONE_CLASSES[tok.tone]}>
                                    {tok.text}
                                  </span>
                                ))}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  Next step: {data.nextStepHint}
                </p>
              </article>
            );
          })}

          {isLoading && (
            <div
              role="status"
              aria-label="Analyzing C# code"
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1020] p-4 space-y-2.5"
            >
              <div className="h-3.5 w-36 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              <div className="h-3.5 w-full rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              <div className="h-3.5 w-4/5 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
              {lastFailedAction && (
                <button
                  type="button"
                  onClick={() =>
                    void sendTutorRequest(
                      lastFailedAction.mode,
                      lastFailedAction.label,
                      lastFailedAction.promptText,
                      true
                    )
                  }
                  className="px-3 py-1.5 rounded-lg border border-rose-500/40 text-xs font-semibold hover:bg-rose-500/20 transition-colors shrink-0"
                >
                  Retry
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Ask Question Input */}
      <form onSubmit={handleSubmitQuestion} className="flex items-center gap-2.5">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={isLoading}
          placeholder={`Ask a question about Lesson ${lesson.id} or your C# code...`}
          aria-label="Ask the C# AI tutor a question"
          className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1020] text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isLoading || !question.trim()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-45 disabled:cursor-not-allowed transition-all whitespace-nowrap shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Ask</span>
        </button>
      </form>
    </section>
  );
};
