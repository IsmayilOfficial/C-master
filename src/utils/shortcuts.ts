import type { AppView } from '../types/learning';

export type GlobalShortcutAction =
  | { type: 'open-search' }
  | { type: 'run-code' }
  | { type: 'toggle-help' }
  | { type: 'close-overlay' }
  | { type: 'navigate'; view: AppView }
  | { type: 'prev-lesson' }
  | { type: 'next-lesson' }
  | { type: 'toggle-bookmark' }
  | { type: 'toggle-sound' };

export interface ShortcutKeyInfo {
  keys: string[];
  label: string;
  scope: 'Global' | 'Lesson View' | 'Code Execution';
}

export const KEYBOARD_SHORTCUTS: ShortcutKeyInfo[] = [
  { keys: ['Ctrl / ⌘', 'K'], label: 'Open quick search & command palette', scope: 'Global' },
  { keys: ['?'], label: 'Show or hide keyboard shortcuts', scope: 'Global' },
  { keys: ['Esc'], label: 'Close open palette or modal', scope: 'Global' },
  { keys: ['1', '–', '6'], label: 'Switch between Dashboard, Lessons, Terminal, Playground, Badges, Flashcards', scope: 'Global' },
  { keys: ['M'], label: 'Mute or unmute sound effects', scope: 'Global' },
  { keys: ['Ctrl / ⌘', 'Enter'], label: 'Run Playground code, Lesson "Try it", or Daily Challenge', scope: 'Code Execution' },
  { keys: ['['], label: 'Go to previous lesson', scope: 'Lesson View' },
  { keys: [']'], label: 'Go to next lesson', scope: 'Lesson View' },
  { keys: ['B'], label: 'Bookmark or unbookmark current lesson', scope: 'Lesson View' },
];

export interface ShortcutKeyEventLike {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
}

export function isEditableTagName(tagName: string | undefined, isContentEditable = false): boolean {
  if (isContentEditable) return true;
  if (!tagName) return false;
  const upper = tagName.toUpperCase();
  return upper === 'INPUT' || upper === 'TEXTAREA' || upper === 'SELECT';
}

export function matchGlobalShortcut(
  e: ShortcutKeyEventLike,
  options: {
    isEditable: boolean;
    activeView: AppView;
    hasOpenModal: boolean;
  }
): GlobalShortcutAction | null {
  const keyLower = e.key.toLowerCase();
  const hasPrimaryModifier = e.ctrlKey || e.metaKey;

  if (e.key === 'Escape') {
    return { type: 'close-overlay' };
  }

  // Ctrl+K / Cmd+K always opens Quick Search (even from inside editors/inputs)
  if (hasPrimaryModifier && !e.altKey && keyLower === 'k') {
    return { type: 'open-search' };
  }

  // Ctrl+Enter / Cmd+Enter always executes code in Playground, Lesson, or Daily Challenge
  if (hasPrimaryModifier && !e.altKey && e.key === 'Enter') {
    if (
      options.activeView === 'playground' ||
      options.activeView === 'lesson' ||
      options.activeView === 'dashboard'
    ) {
      return { type: 'run-code' };
    }
    return null;
  }

  // Remaining single-key shortcuts are disabled while typing or holding modifiers
  if (options.isEditable || hasPrimaryModifier || e.altKey) {
    return null;
  }

  if (e.key === '?' || (e.shiftKey && e.key === '/')) {
    return { type: 'toggle-help' };
  }

  // Don't hijack navigation keys while a modal overlay is open
  if (options.hasOpenModal) {
    return null;
  }

  const viewMap: Record<string, AppView> = {
    '1': 'dashboard',
    '2': 'lesson',
    '3': 'terminal',
    '4': 'playground',
    '5': 'achievements',
    '6': 'flashcards',
  };
  if (e.key in viewMap) {
    return { type: 'navigate', view: viewMap[e.key] };
  }

  if (keyLower === 'm') {
    return { type: 'toggle-sound' };
  }

  if (options.activeView === 'lesson') {
    if (e.key === '[') return { type: 'prev-lesson' };
    if (e.key === ']') return { type: 'next-lesson' };
    if (keyLower === 'b') return { type: 'toggle-bookmark' };
  }

  return null;
}
