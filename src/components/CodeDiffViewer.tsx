import React, { useMemo, useState } from 'react';
import { Columns2, GitCompareArrows, List, RotateCcw } from 'lucide-react';
import { buildSideBySideRows, computeLineDiff } from '../utils/codeDiff';

interface CodeDiffViewerProps {
  starterCode: string;
  userCode: string;
  title?: string;
  onReset?: () => void;
}

export const CodeDiffViewer: React.FC<CodeDiffViewerProps> = ({
  starterCode,
  userCode,
  title = 'Starter vs Your Version',
  onReset,
}) => {
  const [layout, setLayout] = useState<'unified' | 'split'>('unified');
  const diff = useMemo(() => computeLineDiff(starterCode, userCode), [starterCode, userCode]);
  const splitRows = useMemo(() => buildSideBySideRows(diff.lines), [diff.lines]);

  return (
    <div
      data-testid="code-diff-viewer"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1324] overflow-hidden"
    >
      {/* Diff Header */}
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <GitCompareArrows className="w-3.5 h-3.5 text-indigo-500" />
            <span>{title}</span>
          </span>

          {diff.hasChanges ? (
            <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                +{diff.addedCount} added
              </span>
              <span className="text-rose-600 dark:text-rose-400 font-semibold">
                -{diff.removedCount} removed
              </span>
            </div>
          ) : (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Identical to starter code
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div
            role="tablist"
            aria-label="Diff layout mode"
            className="inline-flex rounded-lg p-0.5 bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          >
            <button
              type="button"
              role="tab"
              aria-selected={layout === 'unified'}
              onClick={() => setLayout('unified')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                layout === 'unified'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Unified</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={layout === 'split'}
              onClick={() => setLayout('split')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                layout === 'split'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>Side-by-Side</span>
            </button>
          </div>

          {diff.hasChanges && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Diff Body */}
      {!diff.hasChanges ? (
        <div className="p-6 text-center space-y-1.5 bg-slate-50/50 dark:bg-[#0B1020]">
          <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
            No changes between starter code and your version yet.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Switch to Edit Code to customize or solve the example, then return here to inspect every line changed.
          </p>
        </div>
      ) : layout === 'unified' ? (
        <div className="overflow-x-auto font-mono text-xs sm:text-sm leading-6 bg-[#F8FAFC] dark:bg-[#0B1020]">
          {diff.lines.map((line, idx) => {
            const rowStyle =
              line.type === 'added'
                ? 'bg-emerald-500/12 text-emerald-800 dark:text-emerald-200 border-l-2 border-emerald-500'
                : line.type === 'removed'
                ? 'bg-rose-500/12 text-rose-800 dark:text-rose-200 border-l-2 border-rose-500'
                : 'text-slate-700 dark:text-slate-300 border-l-2 border-transparent';

            const marker = line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' ';

            return (
              <div key={idx} className={`flex items-stretch min-w-max ${rowStyle}`}>
                <span className="w-9 px-2 text-right select-none text-slate-400 dark:text-slate-600 tabular-nums shrink-0">
                  {line.oldLineNumber ?? ''}
                </span>
                <span className="w-9 px-2 text-right select-none text-slate-400 dark:text-slate-600 border-r border-slate-200 dark:border-slate-800 tabular-nums shrink-0">
                  {line.newLineNumber ?? ''}
                </span>
                <span className="w-6 text-center select-none font-bold shrink-0">{marker}</span>
                <pre className="pr-4 whitespace-pre">{line.content || ' '}</pre>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto font-mono text-xs leading-6 bg-[#F8FAFC] dark:bg-[#0B1020]">
          <div className="grid grid-cols-2 min-w-[640px] border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/60 text-[11px] font-sans font-semibold text-slate-500 dark:text-slate-400">
            <div className="px-3 py-1.5 border-r border-slate-200 dark:border-slate-800">
              Starter Code
            </div>
            <div className="px-3 py-1.5">Your Version</div>
          </div>

          {splitRows.map((row, idx) => (
            <div key={idx} className="grid grid-cols-2 min-w-[640px]">
              {/* Left (Starter / Removed) */}
              <div
                className={`flex items-stretch border-r border-slate-200 dark:border-slate-800 min-w-0 ${
                  row.left?.type === 'removed'
                    ? 'bg-rose-500/12 text-rose-800 dark:text-rose-200'
                    : row.left
                    ? 'text-slate-700 dark:text-slate-300'
                    : 'bg-slate-100/50 dark:bg-slate-900/40'
                }`}
              >
                <span className="w-9 px-2 text-right select-none text-slate-400 dark:text-slate-600 tabular-nums shrink-0">
                  {row.left?.oldLineNumber ?? ''}
                </span>
                <span className="w-5 text-center select-none font-bold shrink-0">
                  {row.left?.type === 'removed' ? '-' : ' '}
                </span>
                <pre className="pr-3 whitespace-pre overflow-x-auto">
                  {row.left ? row.left.content || ' ' : ''}
                </pre>
              </div>

              {/* Right (Your Version / Added) */}
              <div
                className={`flex items-stretch min-w-0 ${
                  row.right?.type === 'added'
                    ? 'bg-emerald-500/12 text-emerald-800 dark:text-emerald-200'
                    : row.right
                    ? 'text-slate-700 dark:text-slate-300'
                    : 'bg-slate-100/50 dark:bg-slate-900/40'
                }`}
              >
                <span className="w-9 px-2 text-right select-none text-slate-400 dark:text-slate-600 tabular-nums shrink-0">
                  {row.right?.newLineNumber ?? ''}
                </span>
                <span className="w-5 text-center select-none font-bold shrink-0">
                  {row.right?.type === 'added' ? '+' : ' '}
                </span>
                <pre className="pr-3 whitespace-pre overflow-x-auto">
                  {row.right ? row.right.content || ' ' : ''}
                </pre>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
