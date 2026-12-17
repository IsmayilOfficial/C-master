import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, MODULES } from '../data/lessons';
import {
  applyDailyLoginStreak,
  completeLesson,
  createInitialProgress,
  getDailyChallengeForDate,
  getSkillLevel,
  toggleLessonBookmark,
} from './progress';
import { createInitialTerminalState, executeTerminalCommand } from './terminalEngine';
import { runCSharpCode } from './csharpRunner';
import { tokenizeCSharpLine } from './syntaxHighlight';
import {
  clearRecentSoundEffects,
  getRecentSoundEffects,
  getSoundPresetNotes,
  playSoundEffect,
} from './soundEffects';
import { isEditableTagName, matchGlobalShortcut } from './shortcuts';
import { buildSideBySideRows, computeLineDiff } from './codeDiff';
import {
  CODE_SNIPPETS,
  filterCodeSnippets,
  insertSnippetAtCursor,
} from './snippets';
import {
  buildAiTutorUserPrompt,
  parseAiTutorResponse,
  validateAiTutorPayload,
} from './aiAssistant';
import {
  CONFETTI_COLORS,
  createConfettiBurst,
  shouldPlayConfetti,
  stepConfettiParticles,
} from './confetti';
import { FLASHCARDS } from '../data/flashcards';
import {
  buildStudyQueue,
  getDeckStats,
  isCardMastered,
  previewNextIntervals,
  scheduleFlashcardReview,
} from './flashcards';
import {
  buildMonthlyHeatmap,
  getActivityScore,
  getActivitySummary,
  getHeatmapLevel,
  recordDailyActivity,
} from './activity';

test('curriculum has exactly 6 modules and 30 complete lessons with 3 quiz questions each', () => {
  assert.equal(MODULES.length, 6);
  assert.equal(LESSONS.length, 30);

  for (const lesson of LESSONS) {
    assert.ok(lesson.title.length > 0, `Lesson ${lesson.id} title missing`);
    assert.ok(lesson.theory.length >= 2, `Lesson ${lesson.id} theory missing`);
    assert.ok(lesson.codeExample.length > 0, `Lesson ${lesson.id} code missing`);
    assert.ok(lesson.expectedOutput.length > 0, `Lesson ${lesson.id} expected output missing`);
    assert.equal(lesson.quiz.length, 3, `Lesson ${lesson.id} must have 3 quiz questions`);
    for (const q of lesson.quiz) {
      assert.ok(q.options.length >= 2);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
    }
  }
});

test('all 30 lesson code examples execute cleanly in csharpRunner and match expectedOutput', () => {
  for (const lesson of LESSONS) {
    const result = runCSharpCode(lesson.codeExample);
    assert.equal(
      result.success,
      true,
      `Lesson ${lesson.id} (${lesson.title}) failed: ${result.error}`
    );
    assert.equal(
      result.output.trim(),
      lesson.expectedOutput.trim(),
      `Lesson ${lesson.id} (${lesson.title}) output mismatch`
    );
  }
});

test('csharpRunner executes custom user-modified code and catches syntax errors', () => {
  const custom = runCSharpCode(`
    int x = 6;
    int y = 7;
    Console.WriteLine($"Product = {x * y}");
  `);
  assert.equal(custom.success, true);
  assert.equal(custom.output, 'Product = 42');

  const err = runCSharpCode(`int a = 5`);
  assert.equal(err.success, false);
  assert.ok(err.error && err.error.includes(';'));
});

test('progress XP, levels (Beginner, Junior, Middle), streaks, and achievements work', () => {
  assert.equal(getSkillLevel(0).level, 'Beginner');
  assert.equal(getSkillLevel(499).level, 'Beginner');
  assert.equal(getSkillLevel(500).level, 'Junior');
  assert.equal(getSkillLevel(1199).level, 'Junior');
  assert.equal(getSkillLevel(1200).level, 'Middle');

  const start = createInitialProgress('2026-12-09');
  assert.equal(start.xp, 10);
  assert.equal(start.streakDays, 1);

  const nextDay = applyDailyLoginStreak(start, new Date(2026, 11, 10));
  assert.equal(nextDay.bonusAwarded, true);
  assert.equal(nextDay.progress.xp, 20);
  assert.equal(nextDay.progress.streakDays, 2);

  const sameDay = applyDailyLoginStreak(nextDay.progress, new Date(2026, 11, 10));
  assert.equal(sameDay.bonusAwarded, false);

  let prog = nextDay.progress;
  const c1 = completeLesson(prog, 3);
  assert.equal(c1.xpGained, 50);
  assert.ok(c1.newlyUnlocked.includes('first-program'));
  prog = c1.progress;

  // Completing the same lesson twice does not award duplicate XP
  const repeat = completeLesson(prog, 3);
  assert.equal(repeat.xpGained, 0);

  // Completing Module 2 unlocks Loop Master
  for (const id of [6, 7, 8, 9, 10]) {
    prog = completeLesson(prog, id).progress;
  }
  assert.ok(prog.unlockedAchievements.includes('loop-master'));

  // Completing Module 5 unlocks OOP Hero
  for (const id of [21, 22, 23, 24, 25]) {
    prog = completeLesson(prog, id).progress;
  }
  assert.ok(prog.unlockedAchievements.includes('oop-hero'));
});

test('daily challenge returns valid task whose starter solution runs cleanly', () => {
  const challenge = getDailyChallengeForDate(new Date(2026, 11, 10));
  assert.ok(challenge.title.length > 0);
  const res = runCSharpCode(challenge.starterCode);
  assert.equal(res.success, true);
  assert.ok(res.output.includes(challenge.expectedMatch));
});

test('terminalEngine handles dotnet workflow and gives friendly hint on wrong command', () => {
  let state = createInitialTerminalState();

  const ver = executeTerminalCommand(state, 'dotnet --version');
  state = ver.nextState;
  assert.equal(ver.entry?.lines[0].text, '8.0.404');

  const created = executeTerminalCommand(state, 'dotnet new console -n MyApp');
  state = created.nextState;
  assert.equal(created.createdProject, true);
  assert.ok('MyApp' in state.projects);

  const cd = executeTerminalCommand(state, 'cd MyApp');
  state = cd.nextState;
  assert.equal(state.cwd, '~/MyApp');

  const build = executeTerminalCommand(state, 'dotnet build');
  state = build.nextState;
  assert.ok(build.entry?.lines.some((l) => l.text.includes('Build succeeded.')));

  const run = executeTerminalCommand(state, 'dotnet run');
  state = run.nextState;
  assert.equal(run.entry?.lines[0].text, 'Hello, World!');

  const wrong = executeTerminalCommand(state, 'run my code');
  assert.ok(wrong.entry?.lines.some((l) => l.text.includes('Try: dotnet run')));
});

test('syntax tokenizer splits C# keywords, strings, numbers, and comments', () => {
  const tokens = tokenizeCSharpLine('int score = 10; // hello');
  assert.ok(tokens.some((t) => t.tone === 'type' && t.text === 'int'));
  assert.ok(tokens.some((t) => t.tone === 'number' && t.text === '10'));
  assert.ok(tokens.some((t) => t.tone === 'comment' && t.text === '// hello'));
});

test('toggleLessonBookmark adds, sorts, and removes favorite lesson IDs without mutation', () => {
  const start = createInitialProgress('2026-12-10');
  assert.deepEqual(start.bookmarkedLessonIds, []);

  const add12 = toggleLessonBookmark(start, 12);
  assert.equal(add12.bookmarked, true);
  assert.deepEqual(add12.progress.bookmarkedLessonIds, [12]);
  assert.deepEqual(start.bookmarkedLessonIds, []);

  const add3 = toggleLessonBookmark(add12.progress, 3);
  assert.equal(add3.bookmarked, true);
  assert.deepEqual(add3.progress.bookmarkedLessonIds, [3, 12]);

  const remove12 = toggleLessonBookmark(add3.progress, 12);
  assert.equal(remove12.bookmarked, false);
  assert.deepEqual(remove12.progress.bookmarkedLessonIds, [3]);
});

test('soundEffects presets are well-formed and playSoundEffect respects enabled flag', () => {
  clearRecentSoundEffects();

  for (const kind of ['quizCorrect', 'lessonComplete', 'achievementUnlock'] as const) {
    const notes = getSoundPresetNotes(kind);
    assert.ok(notes.length >= 2, `${kind} should contain at least 2 notes`);
    for (const note of notes) {
      assert.ok(note.frequency > 100 && note.frequency < 4000);
      assert.ok(note.durationMs > 0);
      assert.ok(note.gain > 0 && note.gain <= 0.25);
    }
  }

  // Disabled sound should not play or record
  assert.equal(playSoundEffect('quizCorrect', false), false);
  assert.deepEqual(getRecentSoundEffects(), []);
});

test('global shortcuts match Ctrl+K, Ctrl+Enter, navigation keys, and respect editable focus', () => {
  assert.equal(isEditableTagName('textarea'), true);
  assert.equal(isEditableTagName('INPUT'), true);
  assert.equal(isEditableTagName('div', false), false);
  assert.equal(isEditableTagName('div', true), true);

  // Ctrl+K works even when focused inside an input/textarea
  assert.deepEqual(
    matchGlobalShortcut(
      { key: 'k', ctrlKey: true, metaKey: false, altKey: false, shiftKey: false },
      { isEditable: true, activeView: 'playground', hasOpenModal: false }
    ),
    { type: 'open-search' }
  );

  // Cmd+Enter runs code inside playground textarea
  assert.deepEqual(
    matchGlobalShortcut(
      { key: 'Enter', ctrlKey: false, metaKey: true, altKey: false, shiftKey: false },
      { isEditable: true, activeView: 'playground', hasOpenModal: false }
    ),
    { type: 'run-code' }
  );

  // Single-key shortcuts are ignored when typing in an input/textarea
  assert.equal(
    matchGlobalShortcut(
      { key: '2', ctrlKey: false, metaKey: false, altKey: false, shiftKey: false },
      { isEditable: true, activeView: 'terminal', hasOpenModal: false }
    ),
    null
  );

  // Single-key shortcuts work outside editable elements
  assert.deepEqual(
    matchGlobalShortcut(
      { key: '4', ctrlKey: false, metaKey: false, altKey: false, shiftKey: false },
      { isEditable: false, activeView: 'dashboard', hasOpenModal: false }
    ),
    { type: 'navigate', view: 'playground' }
  );

  // Lesson-only shortcuts
  assert.deepEqual(
    matchGlobalShortcut(
      { key: 'b', ctrlKey: false, metaKey: false, altKey: false, shiftKey: false },
      { isEditable: false, activeView: 'lesson', hasOpenModal: false }
    ),
    { type: 'toggle-bookmark' }
  );
  assert.equal(
    matchGlobalShortcut(
      { key: ']', ctrlKey: false, metaKey: false, altKey: false, shiftKey: false },
      { isEditable: false, activeView: 'dashboard', hasOpenModal: false }
    ),
    null
  );
});

test('computeLineDiff and buildSideBySideRows accurately highlight starter vs solved code changes', () => {
  const starter = [
    'int x = 5;',
    'Console.WriteLine(x);',
  ].join('\n');

  const identical = computeLineDiff(starter, starter);
  assert.equal(identical.hasChanges, false);
  assert.equal(identical.addedCount, 0);
  assert.equal(identical.removedCount, 0);
  assert.equal(identical.unchangedCount, 2);

  const solved = [
    'int x = 10;',
    'int y = 2;',
    'Console.WriteLine(x + y);',
  ].join('\n');

  const diff = computeLineDiff(starter, solved);
  assert.equal(diff.hasChanges, true);
  assert.equal(diff.removedCount, 2);
  assert.equal(diff.addedCount, 3);
  assert.equal(diff.unchangedCount, 0);

  const rows = buildSideBySideRows(diff.lines);
  assert.equal(rows.length, 3);
  assert.equal(rows[0].left?.content, 'int x = 5;');
  assert.equal(rows[0].right?.content, 'int x = 10;');
  assert.equal(rows[2].left, null);
  assert.equal(rows[2].right?.content, 'Console.WriteLine(x + y);');
});

test('all C# code snippets and boilerplate templates execute cleanly and insertSnippetAtCursor preserves indentation', () => {
  const snippets = CODE_SNIPPETS.filter((s) => s.kind === 'snippet');
  const templates = CODE_SNIPPETS.filter((s) => s.kind === 'template');
  assert.ok(snippets.length >= 10);
  assert.ok(templates.length >= 5);

  for (const item of CODE_SNIPPETS) {
    const res = runCSharpCode(item.code);
    assert.equal(res.success, true, `Snippet/template "${item.title}" failed: ${res.error}`);
    assert.ok(
      res.output.trim().length > 0 && !res.output.includes('(Program finished with no console output)'),
      `Snippet/template "${item.title}" should produce console output`
    );
  }

  // Indented insertion inside an existing indented line
  const baseCode = [
    'if (true)',
    '{',
    '    ',
    '}',
  ].join('\n');
  const cursorOffset = baseCode.indexOf('    ') + 4;
  const inserted = insertSnippetAtCursor(
    baseCode,
    'for (int i = 0; i < 2; i++)\n{\n    Console.WriteLine(i);\n}',
    cursorOffset,
    cursorOffset
  );

  assert.ok(inserted.code.includes('    for (int i = 0; i < 2; i++)\n    {\n        Console.WriteLine(i);\n    }'));
  assert.equal(runCSharpCode(inserted.code).success, true);

  // Filtering by kind and query
  assert.equal(filterCodeSnippets(CODE_SNIPPETS, 'template', '').length, templates.length);
  assert.ok(filterCodeSnippets(CODE_SNIPPETS, 'snippet', 'linq').some((s) => s.id === 'snippet-linq'));
});

test('aiAssistant validates payloads, builds lesson/error prompts, and parses structured responses', () => {
  const invalid = validateAiTutorPayload({ mode: 'ask', lessonId: 1, lessonTitle: 'Test', question: '' });
  assert.equal(invalid.ok, false);

  const validDebug = validateAiTutorPayload({
    mode: 'debug',
    lessonId: 3,
    lessonTitle: 'Your First Program',
    lessonSummary: 'Print output with Console.WriteLine.',
    starterCode: 'Console.WriteLine("Hello");',
    userCode: 'Console.WriteLine("Hello")',
    compilationError: 'Syntax error: Missing ";" near Console.WriteLine',
  });
  assert.equal(validDebug.ok, true);
  if (validDebug.ok) {
    const prompt = buildAiTutorUserPrompt(validDebug.data);
    assert.ok(prompt.includes('Task Mode: DEBUG'));
    assert.ok(prompt.includes('Lesson 3: Your First Program'));
    assert.ok(prompt.includes('Syntax error: Missing ";"'));
  }

  const parsed = parseAiTutorResponse(
    '```json\n{"summary":"Missing semicolon at the end of line 1.","explanation":"In C#, statements must end with a semicolon.","issuesOrTips":["Add ; after the closing parenthesis."],"suggestedCode":"Console.WriteLine(\\"Hello\\");","nextStepHint":"Click Try it to verify."}\n```'
  );
  assert.equal(parsed.summary, 'Missing semicolon at the end of line 1.');
  assert.equal(parsed.issuesOrTips.length, 1);
  assert.equal(parsed.suggestedCode, 'Console.WriteLine("Hello");');
});

test('confetti burst spawns themed particles, advances physics, fades out, and respects reduced motion', () => {
  assert.equal(shouldPlayConfetti(false), true);
  assert.equal(shouldPlayConfetti(true), false);

  const particles = createConfettiBurst(1440, 900, {
    count: 48,
    rng: () => 0.5,
  });
  assert.equal(particles.length, 48);
  for (const p of particles) {
    assert.ok(CONFETTI_COLORS.includes(p.color as (typeof CONFETTI_COLORS)[number]));
    assert.ok(p.vy < 0, 'Initial confetti velocity should launch upward');
    assert.equal(p.opacity, 1);
  }

  const startY = particles[0].y;
  const early = stepConfettiParticles(particles, 16, 120, 2400);
  assert.equal(early.activeCount, 48);
  assert.ok(particles[0].y < startY, 'Particles should rise early in burst');
  assert.equal(particles[0].opacity, 1);

  const late = stepConfettiParticles(particles, 16, 2390, 2400);
  assert.ok(late.activeCount <= 48);
  assert.ok(particles[0].opacity < 0.1, 'Particles should fade out near end of duration');

  const done = stepConfettiParticles(particles, 16, 2400, 2400);
  assert.equal(done.activeCount, 0);
});

test('flashcards deck covers keywords, LINQ, and OOP with SM-2 spaced repetition scheduling', () => {
  assert.equal(FLASHCARDS.length, 24);
  assert.equal(FLASHCARDS.filter((c) => c.category === 'keywords').length, 8);
  assert.equal(FLASHCARDS.filter((c) => c.category === 'linq').length, 8);
  assert.equal(FLASHCARDS.filter((c) => c.category === 'oop').length, 8);

  const ids = new Set<string>();
  for (const card of FLASHCARDS) {
    assert.ok(!ids.has(card.id), `Duplicate flashcard id: ${card.id}`);
    ids.add(card.id);
    assert.ok(card.term.length > 0 && card.prompt.length > 0 && card.answer.length > 0);
    assert.ok(card.codeSnippet.length > 0);
    assert.ok(card.relatedLessonId >= 1 && card.relatedLessonId <= 30);
  }

  const today = '2026-12-17';
  const previews = previewNextIntervals(undefined, 'kw-var', today);
  assert.equal(previews.again, 'Today');
  assert.equal(previews.hard, '1 day');
  assert.equal(previews.good, '1 day');
  assert.equal(previews.easy, '4 days');

  // "Good" review twice reaches mastered state (repetitions >= 2, intervalDays === 6)
  const good1 = scheduleFlashcardReview(undefined, 'kw-var', 'good', today);
  assert.equal(good1.reQueueInSession, false);
  assert.equal(good1.xpAwarded, 5);
  assert.equal(good1.nextState.intervalDays, 1);
  assert.equal(good1.nextState.dueDate, '2026-12-18');
  assert.equal(isCardMastered(good1.nextState), false);

  const good2 = scheduleFlashcardReview(good1.nextState, 'kw-var', 'good', '2026-12-18');
  assert.equal(good2.nextState.intervalDays, 6);
  assert.equal(good2.nextState.dueDate, '2026-12-24');
  assert.equal(isCardMastered(good2.nextState), true);

  // "Again" resets interval, re-queues in session, lowers ease, and awards 0 XP
  const again = scheduleFlashcardReview(good2.nextState, 'kw-var', 'again', '2026-12-24');
  assert.equal(again.reQueueInSession, true);
  assert.equal(again.xpAwarded, 0);
  assert.equal(again.nextState.intervalDays, 0);
  assert.equal(again.nextState.repetitions, 0);
  assert.equal(again.nextState.dueDate, '2026-12-24');
  assert.ok(again.nextState.easeFactor < good2.nextState.easeFactor);

  // "Easy" progresses 4d -> 8d and achieves mastery
  const easy1 = scheduleFlashcardReview(undefined, 'linq-where', 'easy', today);
  assert.equal(easy1.nextState.intervalDays, 4);
  const easy2 = scheduleFlashcardReview(easy1.nextState, 'linq-where', 'easy', '2026-12-21');
  assert.equal(easy2.nextState.intervalDays, 8);
  assert.equal(isCardMastered(easy2.nextState), true);

  const reviewMap = {
    'kw-var': again.nextState,
    'linq-where': easy2.nextState,
  };
  const statsOnResetDay = getDeckStats(FLASHCARDS, reviewMap, '2026-12-24');
  assert.equal(statsOnResetDay.total, 24);
  assert.equal(statsOnResetDay.masteredCount, 1);
  assert.equal(statsOnResetDay.dueCount, 23); // linq-where due 2026-12-29 is not due on 2026-12-24

  const linqQueue = buildStudyQueue(FLASHCARDS, reviewMap, 'linq', 'due', '2026-12-24');
  assert.equal(linqQueue.length, 7); // linq-where deferred until 2026-12-29

  const allQueue = buildStudyQueue(FLASHCARDS, reviewMap, 'all', 'due', '2026-12-24');
  assert.equal(allQueue[0].id, 'kw-var'); // 'again' card is prioritized first
});

test('dailyActivity tracks code runs and builds an aligned 30-day calendar heatmap', () => {
  let activity = recordDailyActivity({}, '2026-12-17', { dailyLogin: true });
  activity = recordDailyActivity(activity, '2026-12-17', { codeRuns: 4, lessonsCompleted: 1 });
  activity = recordDailyActivity(activity, '2026-12-10', { codeRuns: 2, flashcardsReviewed: 3 });

  const todayEntry = activity['2026-12-17'];
  assert.equal(todayEntry.codeRuns, 4);
  assert.equal(todayEntry.lessonsCompleted, 1);
  assert.equal(todayEntry.dailyLogin, true);
  assert.equal(getActivityScore(todayEntry), 8); // 4 + 1*3 + 0 + 1
  assert.equal(getHeatmapLevel(0), 0);
  assert.equal(getHeatmapLevel(1), 1);
  assert.equal(getHeatmapLevel(4), 2);
  assert.equal(getHeatmapLevel(8), 3);
  assert.equal(getHeatmapLevel(12), 4);

  const heatmap = buildMonthlyHeatmap(activity, new Date(2026, 11, 17), 30);
  assert.equal(heatmap.todayStr, '2026-12-17');
  assert.equal(heatmap.startDateStr, '2026-11-18');
  assert.equal(heatmap.inRangeDays.length, 30);
  for (const week of heatmap.weeks) {
    assert.equal(week.length, 7);
  }

  const summary = getActivitySummary(heatmap.inRangeDays);
  assert.equal(summary.windowDays, 30);
  assert.equal(summary.activeDays, 2);
  assert.equal(summary.totalCodeRuns, 6);
  assert.equal(summary.totalLessonsCompleted, 1);
  assert.equal(summary.totalFlashcardsReviewed, 3);
  assert.equal(summary.peakDayDate, '2026-12-17');
});
