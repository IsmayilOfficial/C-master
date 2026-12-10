import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Braces, FileCode2, Plus, Search, X } from 'lucide-react';
import {
  CODE_SNIPPETS,
  filterCodeSnippets,
  type CodeSnippetItem,
  type SnippetKind,
} from '../utils/snippets';
import { tokenizeCSharpLine, type HighlightTone } from '../utils/syntaxHighlight';

interface SnippetPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectItem: (item: CodeSnippetItem) => void;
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

export const SnippetPickerModal: React.FC<SnippetPickerModalProps> = ({
  isOpen,
  onClose,
  onSelectItem,
}) => {
  const [kindFilter, setKindFilter] = useState<'all' | SnippetKind>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(CODE_SNIPPETS[0].id);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const filteredItems = useMemo(
    () => filterCodeSnippets(CODE_SNIPPETS, kindFilter, query),
    [kindFilter, query]
  );

  const activeItem = useMemo(() => {
    return (
      filteredItems.find((item) => item.id === selectedId) ??
      filteredItems[0] ??
      null
    );
  }, [filteredItems, selectedId]);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setKindFilter('all');
    setSelectedId(CODE_SNIPPETS[0].id);
    const frame = window.requestAnimationFrame(() => {
      searchRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filteredItems.length === 0) return;
    const currentIndex = activeItem
      ? filteredItems.findIndex((i) => i.id === activeItem.id)
      : 0;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = filteredItems[(currentIndex + 1) % filteredItems.length];
      setSelectedId(next.id);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev =
        filteredItems[(currentIndex - 1 + filteredItems.length) % filteredItems.length];
      setSelectedId(prev.id);
    } else if (e.key === 'Enter' && activeItem) {
      e.preventDefault();
      onSelectItem(activeItem);
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="C# snippets and boilerplate templates"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-4xl max-h-[85vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131A2E] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <Braces className="w-5 h-5 text-indigo-500 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                C# Snippets & Templates
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Insert reusable syntax blocks at cursor or load a complete starter program
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close snippets picker"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search + Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0F1629]">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Search snippets (for, foreach, linq, class, template...)"
              aria-label="Search C# snippets and templates"
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1020] text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter by snippet or boilerplate template"
            className="inline-flex rounded-lg p-0.5 bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'snippet', label: 'Snippets' },
                { id: 'template', label: 'Templates' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={kindFilter === tab.id}
                onClick={() => setKindFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  kindFilter === tab.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Two-Pane Picker Body */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          {/* Left: Curated List */}
          <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 overflow-y-auto max-h-56 md:max-h-[420px] divide-y divide-slate-100 dark:divide-slate-800/70">
            {filteredItems.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No snippets or templates matched "{query}".
              </div>
            ) : (
              filteredItems.map((item) => {
                const isSelected = activeItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    onDoubleClick={() => {
                      onSelectItem(item);
                      onClose();
                    }}
                    className={`w-full text-left px-4 py-3 transition-colors flex items-start justify-between gap-2 ${
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-950/40'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-900/50'
                    }`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p
                        className={`text-xs sm:text-sm font-semibold truncate ${
                          isSelected
                            ? 'text-indigo-700 dark:text-indigo-300'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {item.kind === 'template' ? 'Boilerplate Template' : 'Code Snippet'} · {item.category}
                      </p>
                    </div>
                    <code className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0 pt-0.5">
                      {item.prefix}
                    </code>
                  </button>
                );
              })
            )}
          </div>

          {/* Right: Preview & Action */}
          <div className="md:col-span-7 flex flex-col min-h-0 bg-slate-50/40 dark:bg-[#0D1324]">
            {activeItem ? (
              <>
                <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {activeItem.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {activeItem.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectItem(activeItem);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-all whitespace-nowrap shrink-0"
                  >
                    {activeItem.kind === 'template' ? (
                      <>
                        <FileCode2 className="w-3.5 h-3.5" />
                        <span>Use Boilerplate Template</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Insert at Cursor</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex-1 overflow-auto p-5 font-mono text-xs sm:text-sm leading-relaxed">
                  {activeItem.code.split('\n').map((line, idx) => {
                    const tokens = tokenizeCSharpLine(line);
                    return (
                      <div key={idx} className="flex">
                        <span className="select-none w-7 pr-3 text-right text-xs text-slate-400 dark:text-slate-600 tabular-nums shrink-0">
                          {idx + 1}
                        </span>
                        <span className="whitespace-pre text-slate-800 dark:text-slate-200">
                          {tokens.length === 0
                            ? ' '
                            : tokens.map((tok, tIdx) => (
                                <span key={tIdx} className={TONE_CLASSES[tok.tone]}>
                                  {tok.text}
                                </span>
                              ))}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="px-5 py-2.5 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2">
                  <span>
                    {activeItem.kind === 'template'
                      ? 'Replaces editor contents with this runnable starter template (Compare Diff & Reset remain available).'
                      : 'Inserts at your current cursor position and matches line indentation.'}
                  </span>
                  <span className="hidden sm:inline shrink-0">↑↓ Preview · Enter Insert</span>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-8 text-xs text-slate-500 dark:text-slate-400">
                Select a snippet or template to preview its C# code.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
