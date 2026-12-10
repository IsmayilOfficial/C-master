export type HighlightTone =
  | 'keyword'
  | 'type'
  | 'string'
  | 'number'
  | 'comment'
  | 'method'
  | 'plain';

export interface CodeToken {
  text: string;
  tone: HighlightTone;
}

const KEYWORDS = new Set([
  'using',
  'namespace',
  'class',
  'public',
  'private',
  'protected',
  'static',
  'void',
  'return',
  'if',
  'else',
  'switch',
  'case',
  'break',
  'continue',
  'default',
  'for',
  'foreach',
  'while',
  'in',
  'new',
  'const',
  'var',
  'true',
  'false',
  'null',
  'this',
  'base',
  'virtual',
  'override',
  'get',
  'set',
]);

const TYPES = new Set([
  'int',
  'double',
  'float',
  'decimal',
  'string',
  'bool',
  'char',
  'List',
  'Dictionary',
  'Console',
  'Math',
  'Random',
  'Enumerable',
  'Exception',
]);

export function tokenizeCSharpLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let i = 0;

  while (i < line.length) {
    // Line comment
    if (line[i] === '/' && line[i + 1] === '/') {
      tokens.push({ text: line.slice(i), tone: 'comment' });
      break;
    }

    // Interpolated string or normal string
    if ((line[i] === '$' && line[i + 1] === '"') || line[i] === '"') {
      const start = i;
      i += line[i] === '$' ? 2 : 1;
      while (i < line.length) {
        if (line[i] === '\\' && i + 1 < line.length) {
          i += 2;
          continue;
        }
        if (line[i] === '"') {
          i += 1;
          break;
        }
        i += 1;
      }
      tokens.push({ text: line.slice(start, i), tone: 'string' });
      continue;
    }

    // Char literal
    if (line[i] === "'") {
      const start = i;
      i += 1;
      while (i < line.length) {
        if (line[i] === '\\' && i + 1 < line.length) {
          i += 2;
          continue;
        }
        if (line[i] === "'") {
          i += 1;
          break;
        }
        i += 1;
      }
      tokens.push({ text: line.slice(start, i), tone: 'string' });
      continue;
    }

    // Numbers
    if (/[0-9]/.test(line[i]) && (i === 0 || !/[A-Za-z_]/.test(line[i - 1]))) {
      const start = i;
      while (i < line.length && /[0-9._fmd]/.test(line[i])) {
        i += 1;
      }
      tokens.push({ text: line.slice(start, i), tone: 'number' });
      continue;
    }

    // Identifiers / keywords / types / methods
    if (/[A-Za-z_]/.test(line[i])) {
      const start = i;
      while (i < line.length && /[A-Za-z0-9_]/.test(line[i])) {
        i += 1;
      }
      const word = line.slice(start, i);
      if (KEYWORDS.has(word)) {
        tokens.push({ text: word, tone: 'keyword' });
      } else if (TYPES.has(word)) {
        tokens.push({ text: word, tone: 'type' });
      } else if (line[i] === '(') {
        tokens.push({ text: word, tone: 'method' });
      } else {
        tokens.push({ text: word, tone: 'plain' });
      }
      continue;
    }

    // Plain characters
    const start = i;
    i += 1;
    while (
      i < line.length &&
      !/[A-Za-z0-9_"'/]/.test(line[i]) &&
      !(line[i] === '$' && line[i + 1] === '"')
    ) {
      i += 1;
    }
    tokens.push({ text: line.slice(start, i), tone: 'plain' });
  }

  return tokens;
}
