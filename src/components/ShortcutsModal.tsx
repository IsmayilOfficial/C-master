import React from 'react';
import { Keyboard, X } from 'lucide-react';
import { KEYBOARD_SHORTCUTS } from '../utils/shortcuts';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const scopes: Array<'Global' | 'Code Execution' | 'Lesson View'> = [
    'Global',
    'Code Execution',
    'Lesson View',
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts reference"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A2E] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Keyboard className="w-4 h-4 text-indigo-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Keyboard Shortcuts
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
          {scopes.map((scope) => {
            const items = KEYBOARD_SHORTCUTS.filter((s) => s.scope === scope);
            return (
              <div key={scope} className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {scope}
                </h3>
                <ul className="space-y-2">
                  {items.map((shortcut) => (
                    <li
                      key={shortcut.label}
                      className="flex items-center justify-between gap-4 py-1.5 border-b border-slate-100 dark:border-slate-800/70 last:border-b-0"
                    >
                      <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        {shortcut.label}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {shortcut.keys.map((k, idx) =>
                          k === '–' ? (
                            <span key={idx} className="text-xs text-slate-400 px-0.5">
                              –
                            </span>
                          ) : (
                            <kbd
                              key={idx}
                              className="px-2 py-0.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-200"
                            >
                              {k}
                            </kbd>
                          )
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
