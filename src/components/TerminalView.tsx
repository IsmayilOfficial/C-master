import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, CornerDownLeft, Play, RotateCcw, Terminal as TerminalIcon } from 'lucide-react';
import {
  COMMAND_CHEAT_SHEET,
  createInitialTerminalState,
  executeTerminalCommand,
} from '../utils/terminalEngine';
import type { TerminalEntry, TerminalState } from '../types/learning';

interface TerminalViewProps {
  onCommandExecuted: (createdProject: boolean) => void;
}

const WELCOME_ENTRY: TerminalEntry = {
  id: 'welcome',
  cwd: '~',
  lines: [
    { text: '.NET Interactive CLI Simulator — Ready', tone: 'info' },
    { text: 'Practice real dotnet commands safely in your browser. Type "help" or click a command from the Cheat Sheet.', tone: 'muted' },
  ],
};

export const TerminalView: React.FC<TerminalViewProps> = ({ onCommandExecuted }) => {
  const [termState, setTermState] = useState<TerminalState>(createInitialTerminalState);
  const [entries, setEntries] = useState<TerminalEntry[]>([WELCOME_ENTRY]);
  const [inputValue, setInputValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [entries]);

  const runCommand = (cmdText: string) => {
    const result = executeTerminalCommand(termState, cmdText);
    setTermState(result.nextState);

    if (result.cleared) {
      setEntries([WELCOME_ENTRY]);
    } else if (result.entry) {
      setEntries((prev) => [...prev, result.entry!]);
    }

    if (cmdText.trim()) {
      setHistory((prev) => [cmdText.trim(), ...prev]);
      setHistoryIdx(-1);
      onCommandExecuted(Boolean(result.createdProject));
    }
    setInputValue('');
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCommand(inputValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const nextIdx = Math.min(historyIdx + 1, history.length - 1);
        setHistoryIdx(nextIdx);
        setInputValue(history[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx > 0) {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInputValue(history[nextIdx]);
      } else if (historyIdx === 0) {
        setHistoryIdx(-1);
        setInputValue('');
      }
    }
  };

  const handleReset = () => {
    setTermState(createInitialTerminalState());
    setEntries([WELCOME_ENTRY]);
    setInputValue('');
  };

  const toneClass = (tone: TerminalEntry['lines'][number]['tone']) => {
    switch (tone) {
      case 'success':
        return 'text-emerald-400';
      case 'info':
        return 'text-sky-400';
      case 'warning':
        return 'text-amber-300';
      case 'error':
        return 'text-rose-400';
      case 'muted':
        return 'text-slate-400';
      default:
        return 'text-slate-200';
    }
  };

  const projectNames = Object.keys(termState.projects);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            .NET Command Line Simulator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Practice creating, building, and running C# apps like you would in VS Code Terminal.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Workspace</span>
        </button>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* VS Code Style Terminal Panel */}
        <section className="xl:col-span-2 rounded-xl border border-slate-800 bg-[#0A0F1E] text-slate-100 overflow-hidden shadow-sm">
          {/* Terminal Title Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#12192D] border-b border-slate-800">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
              <TerminalIcon className="w-4 h-4 text-indigo-400" />
              <span>bash · dotnet-cli</span>
              <span className="text-slate-500">·</span>
              <span className="text-sky-400">{termState.cwd}</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="tabular-nums">
                Projects: {projectNames.length > 0 ? projectNames.join(', ') : 'None yet'}
              </span>
              <button
                type="button"
                onClick={() => runCommand('clear')}
                className="text-xs text-slate-400 hover:text-white transition-colors"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Terminal Output Log */}
          <div
            ref={outputRef}
            onClick={() => inputRef.current?.focus()}
            data-testid="terminal-output"
            className="p-4 h-[380px] overflow-y-auto font-mono text-xs sm:text-sm space-y-3 cursor-text"
          >
            {entries.map((entry) => (
              <div key={entry.id} className="space-y-1">
                {entry.command !== undefined && (
                  <div className="flex items-center gap-2">
                    <span className="text-indigo-400 shrink-0">{entry.cwd} $</span>
                    <span className="text-white font-medium">{entry.command}</span>
                  </div>
                )}
                {entry.lines.map((line, i) => (
                  <div key={i} className={`whitespace-pre-wrap leading-relaxed ${toneClass(line.tone)}`}>
                    {line.text || '\u00A0'}
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Active Prompt Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 px-4 py-3 border-t border-slate-800 bg-[#0D1326]"
          >
            <label htmlFor="terminal-command-input" className="font-mono text-xs sm:text-sm text-indigo-400 shrink-0">
              {termState.cwd} $
            </label>
            <input
              id="terminal-command-input"
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a command (e.g. dotnet --version)"
              autoComplete="off"
              spellCheck={false}
              className="flex-1 bg-transparent font-mono text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Execute terminal command"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <span>Enter</span>
              <CornerDownLeft className="w-3 h-3" />
            </button>
          </form>
        </section>

        {/* Command Cheat Sheet Panel */}
        <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131A2E] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Command Cheat Sheet
            </h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Follow steps 1–5 in order to scaffold and run your first .NET console app.
          </p>

          <ul className="space-y-3">
            {COMMAND_CHEAT_SHEET.map((item) => (
              <li
                key={item.command}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1020] p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <code className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400 break-all">
                    {item.command}
                  </code>
                  <button
                    type="button"
                    onClick={() => runCommand(item.example)}
                    aria-label={`Run ${item.command}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3 h-3" />
                    <span>Run</span>
                  </button>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
};
