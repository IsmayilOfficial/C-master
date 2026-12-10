import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { tokenizeCSharpLine, type HighlightTone } from '../utils/syntaxHighlight';

interface CodeBlockProps {
  code: string;
  title?: string;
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

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, title = 'Program.cs' }) => {
  const [copied, setCopied] = useState(false);
  const lines = code.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1324] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70">
        <span className="text-xs font-mono text-slate-600 dark:text-slate-400">{title}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors px-2 py-1 rounded-md hover:bg-slate-200/60 dark:hover:bg-slate-800/60 whitespace-nowrap shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div className="overflow-x-auto p-4 text-sm font-mono leading-relaxed">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => {
              const tokens = tokenizeCSharpLine(line);
              return (
                <tr key={idx} className="hover:bg-slate-200/40 dark:hover:bg-slate-800/30">
                  <td className="select-none pr-4 text-right text-xs text-slate-400 dark:text-slate-600 tabular-nums w-8 align-top">
                    {idx + 1}
                  </td>
                  <td className="whitespace-pre text-slate-800 dark:text-slate-200">
                    {tokens.length === 0 ? (
                      <span>&nbsp;</span>
                    ) : (
                      tokens.map((tok, tIdx) => (
                        <span key={tIdx} className={TONE_CLASSES[tok.tone]}>
                          {tok.text}
                        </span>
                      ))
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
