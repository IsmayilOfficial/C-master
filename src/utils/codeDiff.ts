export type DiffLineType = 'unchanged' | 'added' | 'removed';

export interface DiffLine {
  type: DiffLineType;
  content: string;
  oldLineNumber: number | null;
  newLineNumber: number | null;
}

export interface DiffResult {
  lines: DiffLine[];
  addedCount: number;
  removedCount: number;
  unchangedCount: number;
  hasChanges: boolean;
}

export interface SideBySideRow {
  left: DiffLine | null;
  right: DiffLine | null;
}

function splitLines(text: string): string[] {
  const normalized = text.replace(/\r\n/g, '\n');
  if (normalized === '') return [];
  return normalized.split('\n');
}

export function computeLineDiff(starterCode: string, userCode: string): DiffResult {
  const oldLines = splitLines(starterCode);
  const newLines = splitLines(userCode);
  const m = oldLines.length;
  const n = newLines.length;

  // Build LCS length table
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (oldLines[i] === newLines[j]) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  let oldNum = 1;
  let newNum = 1;
  let addedCount = 0;
  let removedCount = 0;
  let unchangedCount = 0;

  while (i < m && j < n) {
    if (oldLines[i] === newLines[j]) {
      lines.push({
        type: 'unchanged',
        content: oldLines[i],
        oldLineNumber: oldNum++,
        newLineNumber: newNum++,
      });
      unchangedCount++;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      lines.push({
        type: 'removed',
        content: oldLines[i],
        oldLineNumber: oldNum++,
        newLineNumber: null,
      });
      removedCount++;
      i++;
    } else {
      lines.push({
        type: 'added',
        content: newLines[j],
        oldLineNumber: null,
        newLineNumber: newNum++,
      });
      addedCount++;
      j++;
    }
  }

  while (i < m) {
    lines.push({
      type: 'removed',
      content: oldLines[i],
      oldLineNumber: oldNum++,
      newLineNumber: null,
    });
    removedCount++;
    i++;
  }

  while (j < n) {
    lines.push({
      type: 'added',
      content: newLines[j],
      oldLineNumber: null,
      newLineNumber: newNum++,
    });
    addedCount++;
    j++;
  }

  return {
    lines,
    addedCount,
    removedCount,
    unchangedCount,
    hasChanges: addedCount > 0 || removedCount > 0,
  };
}

export function buildSideBySideRows(lines: DiffLine[]): SideBySideRow[] {
  const rows: SideBySideRow[] = [];
  let idx = 0;

  while (idx < lines.length) {
    const line = lines[idx];
    if (line.type === 'unchanged') {
      rows.push({ left: line, right: line });
      idx++;
      continue;
    }

    const removedBlock: DiffLine[] = [];
    const addedBlock: DiffLine[] = [];

    while (idx < lines.length && lines[idx].type === 'removed') {
      removedBlock.push(lines[idx]);
      idx++;
    }
    while (idx < lines.length && lines[idx].type === 'added') {
      addedBlock.push(lines[idx]);
      idx++;
    }

    const pairLen = Math.max(removedBlock.length, addedBlock.length);
    for (let k = 0; k < pairLen; k++) {
      rows.push({
        left: removedBlock[k] ?? null,
        right: addedBlock[k] ?? null,
      });
    }
  }

  return rows;
}
