export type SnippetKind = 'snippet' | 'template';

export type SnippetCategory =
  | 'Output & Basics'
  | 'Control Flow'
  | 'Collections & LINQ'
  | 'Methods & OOP'
  | 'Starter Templates';

export interface CodeSnippetItem {
  id: string;
  kind: SnippetKind;
  category: SnippetCategory;
  prefix: string;
  title: string;
  description: string;
  code: string;
}

export const CODE_SNIPPETS: CodeSnippetItem[] = [
  // Reusable Snippets (Insert at cursor)
  {
    id: 'snippet-cw',
    kind: 'snippet',
    category: 'Output & Basics',
    prefix: 'cw',
    title: 'Console.WriteLine',
    description: 'Print a formatted interpolated string to the console.',
    code: 'Console.WriteLine($"Value: {1 + 1}");',
  },
  {
    id: 'snippet-vars',
    kind: 'snippet',
    category: 'Output & Basics',
    prefix: 'vars',
    title: 'Variables & String Interpolation',
    description: 'Declare strongly typed string, int, double, and bool variables.',
    code: [
      'string learnerName = "Alex";',
      'int level = 3;',
      'double accuracy = 96.5;',
      'bool isReady = true;',
      'Console.WriteLine($"{learnerName} · Level {level} · {accuracy}% · Ready: {isReady}");',
    ].join('\n'),
  },
  {
    id: 'snippet-ifelse',
    kind: 'snippet',
    category: 'Control Flow',
    prefix: 'if',
    title: 'If / Else If / Else Block',
    description: 'Branch execution based on a numeric score or condition.',
    code: [
      'int score = 85;',
      'if (score >= 90)',
      '{',
      '    Console.WriteLine("Grade: A");',
      '}',
      'else if (score >= 75)',
      '{',
      '    Console.WriteLine("Grade: B");',
      '}',
      'else',
      '{',
      '    Console.WriteLine("Grade: C");',
      '}',
    ].join('\n'),
  },
  {
    id: 'snippet-switch',
    kind: 'snippet',
    category: 'Control Flow',
    prefix: 'switch',
    title: 'Switch Statement',
    description: 'Match a variable cleanly against multiple discrete cases.',
    code: [
      'int day = 3;',
      'switch (day)',
      '{',
      '    case 1:',
      '        Console.WriteLine("Monday");',
      '        break;',
      '    case 2:',
      '        Console.WriteLine("Tuesday");',
      '        break;',
      '    case 3:',
      '        Console.WriteLine("Wednesday");',
      '        break;',
      '    default:',
      '        Console.WriteLine("Weekend or other day");',
      '        break;',
      '}',
    ].join('\n'),
  },
  {
    id: 'snippet-for',
    kind: 'snippet',
    category: 'Control Flow',
    prefix: 'for',
    title: 'For Loop',
    description: 'Repeat a block a fixed number of times with an index counter.',
    code: [
      'for (int i = 1; i <= 5; i++)',
      '{',
      '    Console.WriteLine($"Step {i}");',
      '}',
    ].join('\n'),
  },
  {
    id: 'snippet-foreach',
    kind: 'snippet',
    category: 'Control Flow',
    prefix: 'foreach',
    title: 'Foreach Loop',
    description: 'Iterate cleanly over every element in an array or list.',
    code: [
      'string[] languages = { "C#", "F#", "TypeScript" };',
      'foreach (string lang in languages)',
      '{',
      '    Console.WriteLine($"Learning: {lang}");',
      '}',
    ].join('\n'),
  },
  {
    id: 'snippet-list',
    kind: 'snippet',
    category: 'Collections & LINQ',
    prefix: 'list',
    title: 'List<T> Collection',
    description: 'Create a dynamic generic list, add items, sort, and print.',
    code: [
      'List<string> tasks = new List<string> { "Setup", "Code" };',
      'tasks.Add("Test");',
      'tasks.Sort();',
      'string summary = string.Join(", ", tasks);',
      'Console.WriteLine($"Tasks ({tasks.Count}): {summary}");',
    ].join('\n'),
  },
  {
    id: 'snippet-dict',
    kind: 'snippet',
    category: 'Collections & LINQ',
    prefix: 'dict',
    title: 'Dictionary<TKey, TValue>',
    description: 'Store and look up key-value pairs with ContainsKey.',
    code: [
      'Dictionary<string, int> xpByModule = new Dictionary<string, int>();',
      'xpByModule.Add("Basics", 250);',
      'xpByModule.Add("Loops", 300);',
      'if (xpByModule.ContainsKey("Basics"))',
      '{',
      '    int basicsXp = xpByModule["Basics"];',
      '    Console.WriteLine($"Basics XP: {basicsXp}");',
      '}',
    ].join('\n'),
  },
  {
    id: 'snippet-linq',
    kind: 'snippet',
    category: 'Collections & LINQ',
    prefix: 'linq',
    title: 'LINQ Where & Select',
    description: 'Filter and transform a list using lambda expressions.',
    code: [
      'List<int> nums = new List<int> { 1, 2, 3, 4, 5, 6 };',
      'var evensDoubled = nums.Where(n => n % 2 == 0).Select(n => n * 2);',
      'string result = string.Join(", ", evensDoubled);',
      'Console.WriteLine($"Evens doubled: {result}");',
    ].join('\n'),
  },
  {
    id: 'snippet-method',
    kind: 'snippet',
    category: 'Methods & OOP',
    prefix: 'method',
    title: 'Reusable Helper Method',
    description: 'Define a typed method with parameters and a return value.',
    code: [
      'int CalculateArea(int width, int height)',
      '{',
      '    return width * height;',
      '}',
      '',
      'Console.WriteLine($"Area: {CalculateArea(6, 4)}");',
    ].join('\n'),
  },
  {
    id: 'snippet-class',
    kind: 'snippet',
    category: 'Methods & OOP',
    prefix: 'class',
    title: 'Class & Constructor',
    description: 'Create a class with fields, constructor, and instance method.',
    code: [
      'public class Hero',
      '{',
      '    public string Name { get; set; }',
      '    public int Level { get; set; }',
      '',
      '    public Hero(string name, int level)',
      '    {',
      '        Name = name;',
      '        Level = level;',
      '    }',
      '',
      '    public void Greet()',
      '    {',
      '        Console.WriteLine($"{Name} (Lv.{Level}) entered the arena!");',
      '    }',
      '}',
      '',
      'Hero player = new Hero("Nova", 5);',
      'player.Greet();',
    ].join('\n'),
  },

  // Boilerplate Templates (Replace full editor program)
  {
    id: 'template-top-level',
    kind: 'template',
    category: 'Starter Templates',
    prefix: 'top-level',
    title: '.NET 8 Top-Level Program',
    description: 'Modern minimal C# starter template with variables and formatted output.',
    code: [
      'using System;',
      '',
      'string appName = "C# Master Sandbox";',
      'int version = 8;',
      '',
      'Console.WriteLine($"Welcome to {appName} (.NET {version})!");',
      'Console.WriteLine("Edit this starter template and press Ctrl+Enter to run.");',
    ].join('\n'),
  },
  {
    id: 'template-program-main',
    kind: 'template',
    category: 'Starter Templates',
    prefix: 'main',
    title: 'Classic Program.Main Boilerplate',
    description: 'Traditional namespace, class Program, and static void Main structure.',
    code: [
      'using System;',
      '',
      'namespace MyCSharpApp',
      '{',
      '    class Program',
      '    {',
      '        static void Main()',
      '        {',
      '            string greeting = "Hello from Program.Main!";',
      '            Console.WriteLine(greeting);',
      '        }',
      '    }',
      '}',
    ].join('\n'),
  },
  {
    id: 'template-oop-project',
    kind: 'template',
    category: 'Starter Templates',
    prefix: 'oop',
    title: 'OOP Class & Methods Template',
    description: 'Complete object-oriented boilerplate with custom class, list, and loop.',
    code: [
      'using System;',
      'using System.Collections.Generic;',
      '',
      'public class TaskItem',
      '{',
      '    public string Title { get; set; }',
      '    public int Points { get; set; }',
      '',
      '    public TaskItem(string title, int points)',
      '    {',
      '        Title = title;',
      '        Points = points;',
      '    }',
      '',
      '    public string Format()',
      '    {',
      '        return $"{Title} (+{Points} XP)";',
      '    }',
      '}',
      '',
      'List<TaskItem> sprint = new List<TaskItem>();',
      'sprint.Add(new TaskItem("Learn Classes", 50));',
      'sprint.Add(new TaskItem("Build Mini App", 100));',
      '',
      'foreach (TaskItem item in sprint)',
      '{',
      '    Console.WriteLine(item.Format());',
      '}',
    ].join('\n'),
  },
  {
    id: 'template-linq-pipeline',
    kind: 'template',
    category: 'Starter Templates',
    prefix: 'pipeline',
    title: 'Collections & LINQ Pipeline Template',
    description: 'Ready-to-run data filtering, mapping, and aggregation starter.',
    code: [
      'using System;',
      'using System.Collections.Generic;',
      '',
      'List<int> scores = new List<int> { 45, 72, 88, 95, 61, 83 };',
      'var passing = scores.Where(s => s >= 70);',
      'var curved = passing.Select(s => s + 5);',
      'string curvedText = string.Join(", ", curved);',
      '',
      'Console.WriteLine($"Passing count: {passing.Count}");',
      'Console.WriteLine($"Curved scores: {curvedText}");',
      'Console.WriteLine($"Total passing sum: {passing.Sum()}");',
    ].join('\n'),
  },
  {
    id: 'template-calculator',
    kind: 'template',
    category: 'Starter Templates',
    prefix: 'calc',
    title: 'Mini Calculator Boilerplate',
    description: 'Modular math helper methods with switch-based operator dispatch.',
    code: [
      'using System;',
      '',
      'double Compute(double a, double b, string op)',
      '{',
      '    switch (op)',
      '    {',
      '        case "+": return a + b;',
      '        case "-": return a - b;',
      '        case "*": return a * b;',
      '        case "/": return b != 0 ? a / b : 0;',
      '        default: return 0;',
      '    }',
      '}',
      '',
      'double sum = Compute(12, 8, "+");',
      'double product = Compute(12, 8, "*");',
      'double quotient = Compute(12, 5, "/");',
      'Console.WriteLine($"12 + 8 = {sum}");',
      'Console.WriteLine($"12 * 8 = {product}");',
      'Console.WriteLine($"12 / 5 = {quotient}");',
    ].join('\n'),
  },
];

export interface InsertSnippetResult {
  code: string;
  cursorPosition: number;
}

/**
 * Inserts a C# snippet into `currentCode` at [selectionStart, selectionEnd],
 * preserving indentation of the active line and returning the new caret offset.
 */
export function insertSnippetAtCursor(
  currentCode: string,
  snippetCode: string,
  selectionStart: number,
  selectionEnd: number
): InsertSnippetResult {
  const safeStart = Math.max(0, Math.min(selectionStart, currentCode.length));
  const safeEnd = Math.max(safeStart, Math.min(selectionEnd, currentCode.length));

  const before = currentCode.slice(0, safeStart);
  const after = currentCode.slice(safeEnd);

  const lineStartIdx = before.lastIndexOf('\n') + 1;
  const currentLineBeforeCursor = before.slice(lineStartIdx);
  const indentMatch = currentLineBeforeCursor.match(/^([ \t]*)/);
  const baseIndent = indentMatch ? indentMatch[1] : '';

  const snippetLines = snippetCode.split('\n');
  const hasSelection = safeEnd > safeStart;
  const currentLineHasCodeBeforeCursor = currentLineBeforeCursor.trim().length > 0;

  let prefix = '';
  if (!hasSelection && before.length > 0 && currentLineHasCodeBeforeCursor) {
    prefix = '\n' + baseIndent;
  }

  const formattedLines = snippetLines.map((line, index) => {
    if (index === 0) return line;
    return line.length > 0 ? baseIndent + line : '';
  });
  const indentedSnippet = formattedLines.join('\n');

  let suffix = '';
  if (after.length > 0 && !after.startsWith('\n')) {
    const firstAfterLine = after.split('\n')[0];
    if (firstAfterLine.trim().length > 0) {
      suffix = '\n' + baseIndent;
    }
  }

  const inserted = prefix + indentedSnippet;
  const code = before + inserted + suffix + after;
  const cursorPosition = before.length + inserted.length;

  return { code, cursorPosition };
}

export function filterCodeSnippets(
  items: CodeSnippetItem[],
  kindFilter: 'all' | SnippetKind,
  query: string
): CodeSnippetItem[] {
  const normalizedQuery = query.trim().toLowerCase();
  return items.filter((item) => {
    if (kindFilter !== 'all' && item.kind !== kindFilter) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.prefix.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery) ||
      item.code.toLowerCase().includes(normalizedQuery)
    );
  });
}
