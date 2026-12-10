import type { Lesson, ModuleGroup } from '../types/learning';

export const LESSONS: Lesson[] = [
  // ============================================================================
  // MODULE 1: BASICS
  // ============================================================================
  {
    id: 1,
    moduleId: 1,
    moduleTitle: 'Basics',
    title: 'What is C#?',
    durationMinutes: 4,
    summary: 'Meet C#, understand where it runs, and see why millions of developers use it.',
    theory: [
      'C# (pronounced "C-Sharp") is a modern, strongly-typed programming language created by Microsoft. It runs on the .NET platform and is designed to be readable, safe, and fast.',
      'You can use C# to build almost anything: web APIs with ASP.NET Core, desktop software, cloud services, mobile apps with .NET MAUI, and 2D/3D video games in the Unity engine.',
      'Every C# program starts by executing instructions line by line. Even a single line using Console.WriteLine() is a complete C# program in modern .NET.'
    ],
    keyTakeaway: 'C# is a modern, versatile language powered by .NET—used for games, websites, and desktop apps.',
    codeExample: `// Your very first look at C# code!
string language = "C#";
int yearCreated = 2000;

Console.WriteLine($"Welcome to {language} Master!");
Console.WriteLine($"C# was introduced in {yearCreated} and keeps getting better.");`,
    expectedOutput: `Welcome to C# Master!\nC# was introduced in 2000 and keeps getting better.`,
    quiz: [
      {
        id: 'q1-1',
        question: 'How is "C#" pronounced?',
        options: ['C-Hash', 'C-Sharp', 'C-Plus', 'C-Dot'],
        correctIndex: 1,
        explanation: 'The "#" symbol comes from musical notation (sharp), so C# is pronounced "C-Sharp".'
      },
      {
        id: 'q1-2',
        question: 'Which platform powers C# applications?',
        options: ['.NET', 'JVM Only', 'RubyGems', 'Flash'],
        correctIndex: 0,
        explanation: 'C# compiles and runs on the cross-platform .NET runtime.'
      },
      {
        id: 'q1-3',
        question: 'Which popular game engine uses C# as its primary scripting language?',
        options: ['Godot GDScript', 'Unity', 'Scratch', 'Construct'],
        correctIndex: 1,
        explanation: 'Unity uses C# for gameplay scripting across PC, mobile, and console games.'
      }
    ]
  },
  {
    id: 2,
    moduleId: 1,
    moduleTitle: 'Basics',
    title: 'Install .NET & SDK',
    durationMinutes: 5,
    summary: 'Learn what the .NET SDK does and how developers create projects from the terminal.',
    theory: [
      'To write and run C# on your own computer, you install the .NET SDK (Software Development Kit). It includes the C# compiler, libraries, and the "dotnet" command-line tool.',
      'Once installed, you can open a terminal (like VS Code Terminal) and verify it with "dotnet --version". To create a new app, you run "dotnet new console -n MyApp".',
      'Inside the new folder, Program.cs holds your code and MyApp.csproj holds your project settings. Running "dotnet run" compiles and executes your app.'
    ],
    keyTakeaway: 'The .NET SDK gives you the "dotnet" CLI tool to create, build, and run C# projects anywhere.',
    codeExample: `// Simulating what Program.cs prints after "dotnet new console"
string sdkVersion = "8.0.404";
string projectName = "MyApp";

Console.WriteLine($"Checking .NET SDK {sdkVersion}...");
Console.WriteLine($"Project '{projectName}' is ready to run!");`,
    expectedOutput: `Checking .NET SDK 8.0.404...\nProject 'MyApp' is ready to run!`,
    quiz: [
      {
        id: 'q2-1',
        question: 'Which command checks your installed .NET SDK version?',
        options: ['dotnet --check', 'dotnet --version', 'csharp -v', 'sdk version'],
        correctIndex: 1,
        explanation: '"dotnet --version" prints the exact SDK version installed on your machine.'
      },
      {
        id: 'q2-2',
        question: 'Which command creates a new console app named "HelloApp"?',
        options: ['dotnet make HelloApp', 'dotnet new console -n HelloApp', 'dotnet init HelloApp', 'new csharp HelloApp'],
        correctIndex: 1,
        explanation: 'The "dotnet new console -n <Name>" command scaffolds a starter C# console project.'
      },
      {
        id: 'q2-3',
        question: 'Which file contains your main C# starter code?',
        options: ['index.html', 'Program.cs', 'main.py', 'App.java'],
        correctIndex: 1,
        explanation: 'C# source files use the .cs extension, and console templates start with Program.cs.'
      }
    ]
  },
  {
    id: 3,
    moduleId: 1,
    moduleTitle: 'Basics',
    title: 'Your First Program',
    durationMinutes: 5,
    summary: 'Print text to the console, end statements with semicolons, and write comments.',
    theory: [
      'In C#, Console.WriteLine() sends text to the terminal and moves to a new line. Console.Write() prints text without moving to a new line.',
      'Every statement in C# ends with a semicolon (;). Think of it like a period at the end of an English sentence.',
      'Lines starting with // are comments. The compiler ignores comments completely—they exist solely to help humans understand the code.'
    ],
    keyTakeaway: 'Use Console.WriteLine("...") to print output, and end every C# statement with a semicolon (;).',
    codeExample: `// Prints a greeting to the console
Console.WriteLine("Hello, World!");
Console.Write("Score: ");
Console.WriteLine(100);`,
    expectedOutput: `Hello, World!\nScore: 100`,
    quiz: [
      {
        id: 'q3-1',
        question: 'Which character must end every regular C# statement?',
        options: ['Colon (:)', 'Semicolon (;)', 'Period (.)', 'Comma (,)'],
        correctIndex: 1,
        explanation: 'C# requires a semicolon (;) at the end of statements.'
      },
      {
        id: 'q3-2',
        question: 'What is the difference between Console.WriteLine and Console.Write?',
        options: ['WriteLine adds a new line after printing', 'Write only accepts numbers', 'WriteLine is only for errors', 'There is no difference'],
        correctIndex: 0,
        explanation: 'Console.WriteLine appends a newline character at the end; Console.Write stays on the same line.'
      },
      {
        id: 'q3-3',
        question: 'How do you write a single-line comment in C#?',
        options: ['# comment', '-- comment', '// comment', '<!-- comment -->'],
        correctIndex: 2,
        explanation: 'Two forward slashes (//) start a single-line comment in C#.'
      }
    ]
  },
  {
    id: 4,
    moduleId: 1,
    moduleTitle: 'Basics',
    title: 'Variables & Constants',
    durationMinutes: 6,
    summary: 'Store and update information in named boxes using variables and constants.',
    theory: [
      'A variable is a labeled container in memory that stores a value you can read and change later. To declare one, write the type, a name, an equals sign, and a value: int coins = 10;',
      'You can also let C# infer the type automatically with the "var" keyword: var playerName = "Sam"; once assigned, C# knows playerName is text.',
      'If a value should never change while the program runs (like MaxLives = 3), mark it with "const" so the compiler protects it from accidental edits.'
    ],
    keyTakeaway: 'Use variables for changing data, "var" for concise type inference, and "const" for fixed values.',
    codeExample: `const int MaxHealth = 100;
int health = 80;
var playerName = "Maya";

health = health + 15; // Healed by a potion!

Console.WriteLine($"Player: {playerName}");
Console.WriteLine($"Health: {health} / {MaxHealth}");`,
    expectedOutput: `Player: Maya\nHealth: 95 / 100`,
    quiz: [
      {
        id: 'q4-1',
        question: 'Which keyword creates a value that cannot be changed later?',
        options: ['var', 'static', 'const', 'fixed'],
        correctIndex: 2,
        explanation: 'const declares a compile-time constant whose value cannot be reassigned.'
      },
      {
        id: 'q4-2',
        question: 'What does "var count = 5;" do in C#?',
        options: ['Creates a variable without any type', 'Infers the type int from 5', 'Creates a constant', 'Causes a syntax error'],
        correctIndex: 1,
        explanation: 'The var keyword instructs the compiler to infer the exact type (int) from the right-hand value.'
      },
      {
        id: 'q4-3',
        question: 'If int score = 10; and then score = score + 5;, what is score?',
        options: ['10', '5', '15', '105'],
        correctIndex: 2,
        explanation: 'score is updated to 10 + 5, which equals 15.'
      }
    ]
  },
  {
    id: 5,
    moduleId: 1,
    moduleTitle: 'Basics',
    title: 'Data Types',
    durationMinutes: 6,
    summary: 'Master C# core types: int, double, string, bool, and char.',
    theory: [
      'C# is strongly typed, meaning every variable has a clear type. Using the right type keeps your program accurate and bug-free.',
      'Use int for whole numbers (42), double for decimal numbers (19.99), string for text inside double quotes ("Hello"), char for a single character (\'A\'), and bool for true or false flags.',
      'You can join values into text cleanly using string interpolation: prefix a string with $ and put variables inside {curly braces}.'
    ],
    keyTakeaway: 'Pick the right tool for the job: int (whole), double (decimal), string (text), bool (true/false).',
    codeExample: `int level = 7;
double winRate = 84.5;
string rank = "Junior";
bool isOnline = true;
char grade = 'A';

Console.WriteLine($"Rank: {rank} (Level {level})");
Console.WriteLine($"Win Rate: {winRate}% | Grade: {grade} | Online: {isOnline}");`,
    expectedOutput: `Rank: Junior (Level 7)\nWin Rate: 84.5% | Grade: A | Online: True`,
    quiz: [
      {
        id: 'q5-1',
        question: 'Which data type stores a true or false value?',
        options: ['int', 'bool', 'char', 'string'],
        correctIndex: 1,
        explanation: 'bool (Boolean) stores only true or false.'
      },
      {
        id: 'q5-2',
        question: 'Which syntax is correct for a char literal in C#?',
        options: ['"A"', "'A'", '`A`', 'char(A)'],
        correctIndex: 1,
        explanation: 'Single characters (char) use single quotes like \'A\', while strings use double quotes.'
      },
      {
        id: 'q5-3',
        question: 'Which type should you choose for storing a price like 24.95?',
        options: ['int', 'bool', 'double', 'char'],
        correctIndex: 2,
        explanation: 'int drops decimals; double (or decimal for money) stores fractional numbers like 24.95.'
      }
    ]
  },

  // ============================================================================
  // MODULE 2: LOGIC
  // ============================================================================
  {
    id: 6,
    moduleId: 2,
    moduleTitle: 'Logic',
    title: 'If / Else Statements',
    durationMinutes: 6,
    summary: 'Teach your program how to make decisions based on conditions.',
    theory: [
      'Programs become smart when they can take different paths depending on data. An "if" statement checks a boolean condition inside parentheses ().',
      'If the condition is true, the code inside the { } block runs. You can chain "else if" to test backup conditions and "else" as the final fallback.',
      'Always keep your conditions clear and readable so anyone scanning your code knows what each branch handles.'
    ],
    keyTakeaway: 'if / else if / else evaluates conditions from top to bottom and runs the first matching branch.',
    codeExample: `int battery = 18;

if (battery >= 50)
{
    Console.WriteLine("Battery is healthy.");
}
else if (battery >= 20)
{
    Console.WriteLine("Battery is getting low.");
}
else
{
    Console.WriteLine("Low battery! Plug in charger.");
}`,
    expectedOutput: `Low battery! Plug in charger.`,
    quiz: [
      {
        id: 'q6-1',
        question: 'What happens if the "if" condition is false and there is no "else"?',
        options: ['The program crashes', 'The block is skipped and execution continues', 'It repeats the if check', 'It runs anyway'],
        correctIndex: 1,
        explanation: 'If no condition matches and there is no else block, C# simply skips the block.'
      },
      {
        id: 'q6-2',
        question: 'If int x = 10, which branch runs: if (x > 10) ... else if (x == 10) ... else ...?',
        options: ['The if branch', 'The else if branch', 'The else branch', 'All three branches'],
        correctIndex: 1,
        explanation: '10 > 10 is false, so C# checks x == 10 which is true and runs the else if branch.'
      },
      {
        id: 'q6-3',
        question: 'How many "else" fallback blocks can a single if-chain have at the end?',
        options: ['Unlimited', 'At most one', 'Exactly two', 'None'],
        correctIndex: 1,
        explanation: 'An if / else if chain can end with at most one final else block.'
      }
    ]
  },
  {
    id: 7,
    moduleId: 2,
    moduleTitle: 'Logic',
    title: 'Comparison & Logical Operators',
    durationMinutes: 6,
    summary: 'Combine rules with ==, !=, <, >, && (AND), || (OR), and ! (NOT).',
    theory: [
      'Comparison operators compare two values and return a bool (true or false): == checks equality, != checks not equal, and <, >, <=, >= compare sizes.',
      'Logical operators combine multiple conditions: && (AND) is true only if BOTH sides are true. || (OR) is true if AT LEAST ONE side is true.',
      'The ! (NOT) operator flips a boolean: !true becomes false, and !false becomes true.'
    ],
    keyTakeaway: 'Use == to compare values (not =), && when all rules must pass, and || when any rule suffices.',
    codeExample: `int age = 21;
bool hasTicket = true;
bool isBanned = false;

if (age >= 18 && hasTicket && !isBanned)
{
    Console.WriteLine("Access granted: Welcome to the event!");
}
else
{
    Console.WriteLine("Access denied.");
}`,
    expectedOutput: `Access granted: Welcome to the event!`,
    quiz: [
      {
        id: 'q7-1',
        question: 'Which operator checks whether two values are equal in C#?',
        options: ['=', '==', ':=', 'equals'],
        correctIndex: 1,
        explanation: '= assigns a value, while == compares two values for equality.'
      },
      {
        id: 'q7-2',
        question: 'What does (true && false) evaluate to?',
        options: ['true', 'false', 'null', '1'],
        correctIndex: 1,
        explanation: 'With && (AND), both sides must be true; since one side is false, the result is false.'
      },
      {
        id: 'q7-3',
        question: 'What does (false || true) evaluate to?',
        options: ['true', 'false', 'error', '0'],
        correctIndex: 0,
        explanation: 'With || (OR), only one side needs to be true for the whole expression to be true.'
      }
    ]
  },
  {
    id: 8,
    moduleId: 2,
    moduleTitle: 'Logic',
    title: 'Switch Statements',
    durationMinutes: 5,
    summary: 'Cleanly match one value against multiple fixed cases using switch.',
    theory: [
      'When you are checking the same variable against many exact values (like menu choices 1, 2, 3 or day names), long if / else if chains get noisy.',
      'A switch statement inspects a single expression and jumps straight to the matching "case" label. Each case ends with "break;" to exit the switch.',
      'Include a "default:" case at the end to handle any unexpected value safely.'
    ],
    keyTakeaway: 'Use switch when matching one variable against several discrete options, and end each case with break.',
    codeExample: `int day = 3;

switch (day)
{
    case 1:
        Console.WriteLine("Monday - Start strong!");
        break;
    case 2:
        Console.WriteLine("Tuesday - Keep building!");
        break;
    case 3:
        Console.WriteLine("Wednesday - Midweek momentum!");
        break;
    default:
        Console.WriteLine("Another great coding day!");
        break;
}`,
    expectedOutput: `Wednesday - Midweek momentum!`,
    quiz: [
      {
        id: 'q8-1',
        question: 'What keyword prevents a switch case from falling through to the next one?',
        options: ['stop', 'exit', 'break', 'end'],
        correctIndex: 2,
        explanation: 'C# requires break (or return) at the end of each non-empty switch case.'
      },
      {
        id: 'q8-2',
        question: 'Which label runs in a switch when none of the cases match?',
        options: ['else:', 'fallback:', 'default:', 'other:'],
        correctIndex: 2,
        explanation: 'The default: branch acts as the fallback if no case value matches.'
      },
      {
        id: 'q8-3',
        question: 'When is a switch statement usually cleaner than if/else?',
        options: ['When comparing one variable to many exact values', 'When comparing ranges like > 90', 'When looping 100 times', 'When declaring classes'],
        correctIndex: 0,
        explanation: 'Classic switch shines when matching a single variable against discrete constant values.'
      }
    ]
  },
  {
    id: 9,
    moduleId: 2,
    moduleTitle: 'Logic',
    title: 'For & While Loops',
    durationMinutes: 7,
    summary: 'Repeat actions automatically with counted for loops and condition-based while loops.',
    theory: [
      'Loops save you from copy-pasting code. A "for" loop is ideal when you know how many times to repeat: it has an initializer (int i = 1), a condition (i <= 3), and an increment (i++).',
      'A "while" loop repeats as long as a condition remains true. It is great when you do not know the exact step count ahead of time.',
      'Always make sure a while loop changes something inside its body so the condition eventually becomes false—otherwise you create an infinite loop!'
    ],
    keyTakeaway: 'Use "for" when you know the count; use "while" when looping until a condition changes.',
    codeExample: `for (int i = 1; i <= 3; i++)
{
    Console.WriteLine($"Lap {i} complete!");
}

int countdown = 3;
while (countdown > 0)
{
    Console.WriteLine($"T-minus {countdown}...");
    countdown--;
}
Console.WriteLine("Liftoff!");`,
    expectedOutput: `Lap 1 complete!\nLap 2 complete!\nLap 3 complete!\nT-minus 3...\nT-minus 2...\nT-minus 1...\nLiftoff!`,
    quiz: [
      {
        id: 'q9-1',
        question: 'How many times does for (int i = 0; i < 4; i++) execute?',
        options: ['3 times', '4 times', '5 times', '0 times'],
        correctIndex: 1,
        explanation: 'i takes values 0, 1, 2, 3—four iterations total before i reaches 4 and stops.'
      },
      {
        id: 'q9-2',
        question: 'What happens if a while loop condition never becomes false?',
        options: ['C# stops it after 10 steps', 'It becomes an infinite loop', 'It converts to an if statement', 'It skips automatically'],
        correctIndex: 1,
        explanation: 'If the condition remains true forever, the loop repeats indefinitely.'
      },
      {
        id: 'q9-3',
        question: 'What does i++ do at the end of each for-loop step?',
        options: ['Doubles i', 'Adds 1 to i', 'Resets i to 0', 'Subtracts 1 from i'],
        correctIndex: 1,
        explanation: '++ is the increment operator, adding 1 to the variable.'
      }
    ]
  },
  {
    id: 10,
    moduleId: 2,
    moduleTitle: 'Logic',
    title: 'Foreach & Loop Control',
    durationMinutes: 6,
    summary: 'Loop smoothly over items with foreach, and control flow with break and continue.',
    theory: [
      'A "foreach" loop visits every element in a collection one by one without needing an index counter like i.',
      'Inside any loop, "break;" exits the loop immediately, which is useful when you find what you were searching for.',
      '"continue;" skips the rest of the current iteration and jumps straight to the next item.'
    ],
    keyTakeaway: 'Use foreach for clean collection iteration, continue to skip an item, and break to exit early.',
    codeExample: `int[] numbers = { 1, 2, 3, 4, 5, 6 };

foreach (int n in numbers)
{
    if (n == 2)
    {
        continue; // Skip 2
    }
    if (n == 5)
    {
        break; // Stop at 5
    }
    Console.WriteLine($"Processing #{n}");
}`,
    expectedOutput: `Processing #1\nProcessing #3\nProcessing #4`,
    quiz: [
      {
        id: 'q10-1',
        question: 'What does "continue;" do inside a loop?',
        options: ['Exits the entire program', 'Exits the loop completely', 'Skips to the next iteration', 'Restarts from index 0'],
        correctIndex: 2,
        explanation: 'continue skips remaining code in the current iteration and advances to the next step.'
      },
      {
        id: 'q10-2',
        question: 'What does "break;" do inside a loop?',
        options: ['Pauses for 1 second', 'Immediately exits the loop', 'Skips one item', 'Throws an error'],
        correctIndex: 1,
        explanation: 'break terminates the innermost loop right away.'
      },
      {
        id: 'q10-3',
        question: 'Why do developers prefer foreach when reading an array?',
        options: ['It avoids manual index tracking and off-by-one bugs', 'It runs 100x faster than for', 'It only works with numbers', 'It modifies items automatically'],
        correctIndex: 0,
        explanation: 'foreach gives you each item directly without worrying about index bounds.'
      }
    ]
  },

  // ============================================================================
  // MODULE 3: COLLECTIONS
  // ============================================================================
  {
    id: 11,
    moduleId: 3,
    moduleTitle: 'Collections',
    title: 'Arrays Basics',
    durationMinutes: 6,
    summary: 'Store fixed-size lists of values and access elements by zero-based index.',
    theory: [
      'An array stores multiple values of the same type in a single variable. You declare an array using square brackets: string[] skills = { "C#", "SQL", "Git" };',
      'Arrays are zero-indexed! That means the first item is at index 0 (skills[0]), the second is at index 1, and the last is at skills.Length - 1.',
      'Arrays have a fixed size once created, making them super fast and memory-efficient when you know how many items you need.'
    ],
    keyTakeaway: 'Arrays hold a fixed number of items of the same type, starting at index 0.',
    codeExample: `string[] languages = { "C#", "Python", "TypeScript" };
Console.WriteLine($"First: {languages[0]}");
Console.WriteLine($"Count: {languages.Length}");

languages[1] = "F#";
Console.WriteLine($"Updated second: {languages[1]}");`,
    expectedOutput: `First: C#\nCount: 3\nUpdated second: F#`,
    quiz: [
      {
        id: 'q11-1',
        question: 'What is the index of the FIRST element in a C# array?',
        options: ['1', '0', '-1', 'first'],
        correctIndex: 1,
        explanation: 'C# arrays are zero-indexed, so the first item is always at [0].'
      },
      {
        id: 'q11-2',
        question: 'Which property tells you how many items are in an array named scores?',
        options: ['scores.Size', 'scores.Length', 'scores.Total', 'scores.Items'],
        correctIndex: 1,
        explanation: 'Arrays expose the .Length property.'
      },
      {
        id: 'q11-3',
        question: 'Can you change the length of an existing array after creating it?',
        options: ['Yes, with array.Add()', 'No, arrays have a fixed size', 'Only for string arrays', 'Only inside a loop'],
        correctIndex: 1,
        explanation: 'Arrays have a fixed size; if you need a growing collection, use List<T>.'
      }
    ]
  },
  {
    id: 12,
    moduleId: 3,
    moduleTitle: 'Collections',
    title: 'Working with Lists',
    durationMinutes: 6,
    summary: 'Grow and shrink dynamic collections effortlessly with List<T>.',
    theory: [
      'In real apps, you rarely know in advance how many items a user will add. List<T> is a dynamic collection that grows and shrinks automatically.',
      'Use .Add(item) to append to the end, .Remove(item) to delete an item, .Contains(item) to check membership, and .Count to see how many items are inside.',
      'Just like arrays, List<T> uses zero-based indexing like tasks[0].'
    ],
    keyTakeaway: 'Prefer List<T> over arrays whenever your collection needs to add or remove items dynamically.',
    codeExample: `var quests = new List<string> { "Install .NET", "Write Hello World" };
quests.Add("Master Lists");

Console.WriteLine($"Total quests: {quests.Count}");
Console.WriteLine($"Has Master Lists? {quests.Contains("Master Lists")}");

foreach (var q in quests)
{
    Console.WriteLine($"- {q}");
}`,
    expectedOutput: `Total quests: 3\nHas Master Lists? True\n- Install .NET\n- Write Hello World\n- Master Lists`,
    quiz: [
      {
        id: 'q12-1',
        question: 'Which method adds a new element to a List<string>?',
        options: ['.Push()', '.AppendItem()', '.Add()', '.InsertEnd()'],
        correctIndex: 2,
        explanation: 'List<T> uses .Add(value) to append an item to the end of the list.'
      },
      {
        id: 'q12-2',
        question: 'Which property gives the number of items inside a List<T>?',
        options: ['.Length', '.Count', '.Size', '.Sum'],
        correctIndex: 1,
        explanation: 'Arrays use .Length, while List<T> and Dictionary<K,V> use .Count.'
      },
      {
        id: 'q12-3',
        question: 'What does list.Contains("Apple") return?',
        options: ['An integer index', 'A bool (true or false)', 'The string "Apple"', 'A new list'],
        correctIndex: 1,
        explanation: 'Contains returns true if the element exists in the list, otherwise false.'
      }
    ]
  },
  {
    id: 13,
    moduleId: 3,
    moduleTitle: 'Collections',
    title: 'Dictionaries',
    durationMinutes: 7,
    summary: 'Store fast key-value pairs using Dictionary<TKey, TValue>.',
    theory: [
      'A Dictionary stores pairs of Keys and Values—like a phonebook where a person\'s name (the key) lets you instantly look up their number (the value).',
      'Declare one with two types: Dictionary<string, int> scores = new Dictionary<string, int>();. Keys must be unique!',
      'Look up or update values using square brackets: scores["Ada"] = 99;. Always check .ContainsKey(key) before reading an unknown key to stay safe.'
    ],
    keyTakeaway: 'Use Dictionary<TKey, TValue> when you need instant lookups by a unique key instead of a number index.',
    codeExample: `var prices = new Dictionary<string, double>();
prices["Coffee"] = 3.50;
prices["Croissant"] = 4.25;

if (prices.ContainsKey("Coffee"))
{
    Console.WriteLine($"Coffee costs \${prices["Coffee"]}");
}
Console.WriteLine($"Menu items: {prices.Count}");`,
    expectedOutput: `Coffee costs $3.5\nMenu items: 2`,
    quiz: [
      {
        id: 'q13-1',
        question: 'How are items organized inside a Dictionary<string, int>?',
        options: ['By numeric position only', 'As unique Key -> Value pairs', 'Always sorted alphabetically', 'As a single string'],
        correctIndex: 1,
        explanation: 'A Dictionary maps unique keys (here, string) to values (here, int).'
      },
      {
        id: 'q13-2',
        question: 'Which method safely checks if a key exists before accessing it?',
        options: ['.HasIndex()', '.ContainsKey()', '.ExistsValue()', '.FindKey()'],
        correctIndex: 1,
        explanation: 'ContainsKey(key) returns true if the key is present in the dictionary.'
      },
      {
        id: 'q13-3',
        question: 'What happens if you assign dict["Mana"] = 50; when "Mana" already exists?',
        options: ['It creates a duplicate key', 'It overwrites the existing value with 50', 'It throws an error', 'It ignores the assignment'],
        correctIndex: 1,
        explanation: 'Indexer assignment dict[key] = value adds a new key or updates the existing key\'s value.'
      }
    ]
  },
  {
    id: 14,
    moduleId: 3,
    moduleTitle: 'Collections',
    title: 'Sorting & Reversing',
    durationMinutes: 5,
    summary: 'Organize lists alphabetically or numerically with Sort() and Reverse().',
    theory: [
      'Sorted data is easier to read and faster to search. On a List<T>, calling .Sort() arranges numbers from smallest to largest, or strings in alphabetical order.',
      'Calling .Reverse() flips the current order of items in place—great for turning an ascending sort into descending order (highest first)!',
      'With string.Join(", ", list), you can quickly format an entire collection into a clean comma-separated string.'
    ],
    keyTakeaway: 'Call .Sort() to order a List in ascending order, and .Reverse() to flip it to descending.',
    codeExample: `var scores = new List<int> { 45, 92, 18, 76 };
scores.Sort();
Console.WriteLine("Ascending: " + string.Join(", ", scores));

scores.Reverse();
Console.WriteLine("Leaderboard: " + string.Join(", ", scores));`,
    expectedOutput: `Ascending: 18, 45, 76, 92\nLeaderboard: 92, 76, 45, 18`,
    quiz: [
      {
        id: 'q14-1',
        question: 'What does scores.Sort() do to a List<int>?',
        options: ['Shuffles items randomly', 'Orders items from smallest to largest', 'Removes duplicates', 'Prints the list'],
        correctIndex: 1,
        explanation: 'Sort() arranges elements in ascending order in place.'
      },
      {
        id: 'q14-2',
        question: 'How can you sort a List<int> from highest to lowest?',
        options: ['Call .Sort() then .Reverse()', 'Call .Reverse() only', 'Call .Add(0)', 'Call .Contains()'],
        correctIndex: 0,
        explanation: 'Sorting ascending first and then reversing puts the largest values at the front.'
      },
      {
        id: 'q14-3',
        question: 'What does string.Join(" | ", items) return?',
        options: ['A single string joining all items with " | "', 'A new List<string>', 'An integer count', 'A boolean'],
        correctIndex: 0,
        explanation: 'string.Join concatenates every element of a collection using the separator you pass.'
      }
    ]
  },
  {
    id: 15,
    moduleId: 3,
    moduleTitle: 'Collections',
    title: 'LINQ Basics (Where & Select)',
    durationMinutes: 7,
    summary: 'Filter and transform collections in one expressive line using LINQ.',
    theory: [
      'LINQ (Language Integrated Query) is one of C#\'s most loved features. It lets you query lists and arrays cleanly without writing manual loops.',
      'Use .Where(x => condition) to keep only items that match a rule. The => arrow is called a lambda expression.',
      'Use .Select(x => newValue) to transform every item into something new, and .Sum() to add numbers together.'
    ],
    keyTakeaway: 'LINQ methods like Where() and Select() filter and transform data with crystal-clear, concise code.',
    codeExample: `var numbers = new List<int> { 1, 2, 3, 4, 5, 6 };

var evens = numbers.Where(n => n % 2 == 0).ToList();
var doubled = evens.Select(n => n * 2).ToList();

Console.WriteLine("Evens: " + string.Join(", ", evens));
Console.WriteLine("Doubled: " + string.Join(", ", doubled));
Console.WriteLine($"Sum of doubled: {doubled.Sum()}");`,
    expectedOutput: `Evens: 2, 4, 6\nDoubled: 4, 8, 12\nSum of doubled: 24`,
    quiz: [
      {
        id: 'q15-1',
        question: 'Which LINQ method filters a collection based on a condition?',
        options: ['.Select()', '.Where()', '.Sort()', '.Join()'],
        correctIndex: 1,
        explanation: 'Where(x => condition) keeps only elements where the condition returns true.'
      },
      {
        id: 'q15-2',
        question: 'Which LINQ method transforms each element into a new value?',
        options: ['.Select()', '.Where()', '.Break()', '.Clear()'],
        correctIndex: 0,
        explanation: 'Select(x => transform) projects each element to a new value.'
      },
      {
        id: 'q15-3',
        question: 'What is "n => n > 5" called in C#?',
        options: ['A lambda expression', 'A switch case', 'A constructor', 'A namespace'],
        correctIndex: 0,
        explanation: 'The => syntax defines an inline anonymous function known as a lambda expression.'
      }
    ]
  },

  // ============================================================================
  // MODULE 4: FUNCTIONS
  // ============================================================================
  {
    id: 16,
    moduleId: 4,
    moduleTitle: 'Functions',
    title: 'Defining & Calling Methods',
    durationMinutes: 6,
    summary: 'Break large programs into reusable building blocks called methods.',
    theory: [
      'A method (often called a function) is a named block of code that performs one clear task. Instead of repeating the same logic ten times, write a method once and call it anywhere.',
      'If a method performs an action without sending a value back, its return type is "void".',
      'To run the method, call it by name followed by parentheses: ShowBanner();'
    ],
    keyTakeaway: 'Methods organize your code into reusable, easy-to-read building blocks.',
    codeExample: `static void ShowWelcome()
{
    Console.WriteLine("=== C# Quest Started ===");
    Console.WriteLine("Tip: Practice a little every day!");
}

ShowWelcome();
ShowWelcome();`,
    expectedOutput: `=== C# Quest Started ===\nTip: Practice a little every day!\n=== C# Quest Started ===\nTip: Practice a little every day!`,
    quiz: [
      {
        id: 'q16-1',
        question: 'What return type indicates a method does NOT return a value?',
        options: ['empty', 'null', 'void', 'none'],
        correctIndex: 2,
        explanation: 'void means the method executes its statements without returning a value.'
      },
      {
        id: 'q16-2',
        question: 'How do you execute a method named PrintMenu?',
        options: ['call PrintMenu', 'PrintMenu();', 'run PrintMenu', 'void PrintMenu'],
        correctIndex: 1,
        explanation: 'You invoke a method by writing its name followed by parentheses and a semicolon.'
      },
      {
        id: 'q16-3',
        question: 'Why are methods helpful in software development?',
        options: ['They prevent code duplication and improve readability', 'They are required for int variables', 'They replace semicolons', 'They only run once'],
        correctIndex: 0,
        explanation: 'Methods let you reuse logic, name actions clearly, and keep programs modular.'
      }
    ]
  },
  {
    id: 17,
    moduleId: 4,
    moduleTitle: 'Functions',
    title: 'Parameters & Arguments',
    durationMinutes: 6,
    summary: 'Pass dynamic input data into your methods using parameters.',
    theory: [
      'Methods become far more useful when you pass inputs into them. Inside the method signature, you define parameters with a type and name: static void Greet(string name).',
      'When you call the method, the actual value you pass in is called an argument: Greet("Elena");.',
      'You can accept multiple parameters separated by commas, such as PrintScore(string player, int points).'
    ],
    keyTakeaway: 'Parameters act like input slots on a method, letting one function handle different data.',
    codeExample: `static void AwardXp(string student, int xp)
{
    Console.WriteLine($"{student} earned +{xp} XP!");
}

AwardXp("Leo", 50);
AwardXp("Nadia", 100);`,
    expectedOutput: `Leo earned +50 XP!\nNadia earned +100 XP!`,
    quiz: [
      {
        id: 'q17-1',
        question: 'In static void SayHi(string name), what is "string name"?',
        options: ['A return value', 'A parameter', 'A loop counter', 'A constant'],
        correctIndex: 1,
        explanation: 'Variables declared in a method\'s parentheses are parameters.'
      },
      {
        id: 'q17-2',
        question: 'How do you separate multiple parameters in a method definition?',
        options: ['Semicolons (;)', 'Commas (,)', 'Pipes (|)', 'Colons (:)'],
        correctIndex: 1,
        explanation: 'Multiple parameters are separated by commas, e.g., (string name, int age).'
      },
      {
        id: 'q17-3',
        question: 'What happens if a method expects (string, int) and you pass (int, string)?',
        options: ['C# swaps them automatically', 'Compile error: argument types must match', 'It prints 0', 'It ignores the second argument'],
        correctIndex: 1,
        explanation: 'C# checks argument types and order strictly at compile time.'
      }
    ]
  },
  {
    id: 18,
    moduleId: 4,
    moduleTitle: 'Functions',
    title: 'Return Values',
    durationMinutes: 6,
    summary: 'Compute results inside methods and hand them back using the return keyword.',
    theory: [
      'Instead of printing directly inside every method, real-world methods calculate a result and send it back using the "return" keyword.',
      'Replace "void" with the type of data you return—such as int, double, string, or bool.',
      'Once a return statement runs, the method exits immediately and hands the value back to the caller.'
    ],
    keyTakeaway: 'Methods with a return type produce reusable values you can store in variables or pass to other methods.',
    codeExample: `static int AddTax(int price, int taxPercent)
{
    return price + (price * taxPercent / 100);
}

int total = AddTax(200, 10);
Console.WriteLine($"Total with 10% tax: {total}");`,
    expectedOutput: `Total with 10% tax: 220`,
    quiz: [
      {
        id: 'q18-1',
        question: 'Which keyword sends a value back from a method?',
        options: ['output', 'send', 'return', 'yield'],
        correctIndex: 2,
        explanation: 'The return keyword exits the method and delivers its value back to the caller.'
      },
      {
        id: 'q18-2',
        question: 'What return type should a method use if it returns true or false?',
        options: ['void', 'int', 'bool', 'string'],
        correctIndex: 2,
        explanation: 'A method returning true or false must declare bool as its return type.'
      },
      {
        id: 'q18-3',
        question: 'Does code placed after a "return" statement in the same block execute?',
        options: ['Yes, always', 'No, return exits the method immediately', 'Only if inside a comment', 'Only on the second call'],
        correctIndex: 1,
        explanation: 'return immediately stops executing the current method.'
      }
    ]
  },
  {
    id: 19,
    moduleId: 4,
    moduleTitle: 'Functions',
    title: 'Helpers & Clean Composition',
    durationMinutes: 6,
    summary: 'Combine small single-purpose methods to solve bigger problems cleanly.',
    theory: [
      'Great C# developers write small, focused methods and compose them together. One method calculates an area; another formats the receipt.',
      'You can also write helper methods that validate rules (like IsPassingScore) and return a bool, making your if-statements read like plain English.',
      'In modern C#, you can also provide default parameter values like Greet(string name = "Guest") so callers can omit optional arguments.'
    ],
    keyTakeaway: 'Build complex behavior by composing small, well-named helper methods.',
    codeExample: `static double RectangleArea(double width, double height)
{
    return width * height;
}

static bool IsLargeRoom(double area)
{
    return area >= 100;
}

double room = RectangleArea(12, 10);
Console.WriteLine($"Room area: {room} sq ft | Large? {IsLargeRoom(room)}");`,
    expectedOutput: `Room area: 120 sq ft | Large? True`,
    quiz: [
      {
        id: 'q19-1',
        question: 'What is a "predicate" or boolean helper method like IsLargeRoom() great for?',
        options: ['Making if-conditions readable like English', 'Slowing down loops', 'Replacing classes', 'Creating syntax errors'],
        correctIndex: 0,
        explanation: 'Naming boolean methods Is... or Has... makes conditional code self-documenting.'
      },
      {
        id: 'q19-2',
        question: 'Can one method call another method in C#?',
        options: ['No, never', 'Yes, methods freely call other methods', 'Only inside Module 1', 'Only twice'],
        correctIndex: 1,
        explanation: 'Method composition—methods calling helper methods—is core to clean software design.'
      },
      {
        id: 'q19-3',
        question: 'What does RectangleArea(12, 10) return in the example?',
        options: ['22', '120', '2', 'True'],
        correctIndex: 1,
        explanation: '12 * 10 = 120.'
      }
    ]
  },
  {
    id: 20,
    moduleId: 4,
    moduleTitle: 'Functions',
    title: 'Recursion',
    durationMinutes: 7,
    summary: 'Solve self-similar problems like factorials by having a method call itself.',
    theory: [
      'Recursion happens when a method calls itself to break a problem down into a smaller version of the same problem.',
      'Every recursive method MUST have two parts: a Base Case (the stopping condition so it does not run forever) and a Recursive Step (calling itself with a smaller input).',
      'Classic examples include factorial (5! = 5 * 4 * 3 * 2 * 1), Fibonacci numbers, and walking nested folders.'
    ],
    keyTakeaway: 'Always write the stopping Base Case first when creating a recursive method.',
    codeExample: `static int Factorial(int n)
{
    if (n <= 1)
    {
        return 1; // Base case stops recursion
    }
    return n * Factorial(n - 1);
}

Console.WriteLine($"5! = {Factorial(5)}");
Console.WriteLine($"4! = {Factorial(4)}");`,
    expectedOutput: `5! = 120\n4! = 24`,
    quiz: [
      {
        id: 'q20-1',
        question: 'What is the stopping condition in a recursive method called?',
        options: ['Loop break', 'Base case', 'Static void', 'Constructor'],
        correctIndex: 1,
        explanation: 'The base case returns directly without making another recursive call.'
      },
      {
        id: 'q20-2',
        question: 'What happens if you forget the base case in a recursive method?',
        options: ['It returns 0', 'It causes a StackOverflowException', 'It compiles as a for loop', 'Nothing happens'],
        correctIndex: 1,
        explanation: 'Infinite recursion fills up the call stack and triggers a StackOverflowException.'
      },
      {
        id: 'q20-3',
        question: 'What does Factorial(3) evaluate to?',
        options: ['3', '6', '9', '1'],
        correctIndex: 1,
        explanation: '3 * 2 * 1 = 6.'
      }
    ]
  },

  // ============================================================================
  // MODULE 5: OOP (OBJECT-ORIENTED PROGRAMMING)
  // ============================================================================
  {
    id: 21,
    moduleId: 5,
    moduleTitle: 'OOP',
    title: 'Classes & Objects',
    durationMinutes: 7,
    summary: 'Model real-world entities using blueprints (classes) and instances (objects).',
    theory: [
      'Object-Oriented Programming (OOP) lets you group related data and behavior together. A "class" is like a blueprint for a house; an "object" is an actual house built from that blueprint.',
      'Inside a class, variables are called fields or properties, and functions are called methods.',
      'You create an object from a class using the "new" keyword: Dog buddy = new Dog();'
    ],
    keyTakeaway: 'A class is the blueprint; "new ClassName()" creates a real object you can interact with.',
    codeExample: `class Car
{
    public string Brand;
    public int Speed;

    public void Drive()
    {
        Console.WriteLine($"{Brand} is driving at {Speed} km/h!");
    }
}

Car myCar = new Car();
myCar.Brand = "Honda";
myCar.Speed = 80;
myCar.Drive();`,
    expectedOutput: `Honda is driving at 80 km/h!`,
    quiz: [
      {
        id: 'q21-1',
        question: 'Which keyword creates a new object instance from a class?',
        options: ['create', 'make', 'new', 'class'],
        correctIndex: 2,
        explanation: 'The "new" operator allocates and constructs an object instance.'
      },
      {
        id: 'q21-2',
        question: 'In OOP, what is the difference between a class and an object?',
        options: ['A class is the blueprint; an object is an instance created from it', 'They are identical', 'Objects cannot have methods', 'Classes only hold integers'],
        correctIndex: 0,
        explanation: 'You define one class blueprint and can create many independent objects from it.'
      },
      {
        id: 'q21-3',
        question: 'How do you access a public method Drive() on an object named myCar?',
        options: ['myCar->Drive()', 'myCar.Drive()', 'Drive(myCar)', 'Car::Drive()'],
        correctIndex: 1,
        explanation: 'C# uses dot notation (object.Member) to access fields, properties, and methods.'
      }
    ]
  },
  {
    id: 22,
    moduleId: 5,
    moduleTitle: 'OOP',
    title: 'Constructors & this',
    durationMinutes: 6,
    summary: 'Initialize objects cleanly at creation time with constructors.',
    theory: [
      'Setting properties line by line after "new" is tedious and easy to forget. A constructor is a special method that runs automatically when "new" creates an object.',
      'A constructor has the exact same name as the class and NO return type (not even void).',
      'Inside a constructor, you can use parameters to guarantee every object starts in a valid state.'
    ],
    keyTakeaway: 'Constructors share the class name and set up initial object values automatically on creation.',
    codeExample: `class Hero
{
    public string Name;
    public int Level;

    public Hero(string heroName, int startLevel)
    {
        Name = heroName;
        Level = startLevel;
    }

    public void Introduce()
    {
        Console.WriteLine($"I am {Name}, Level {Level}!");
    }
}

var knight = new Hero("Arthur", 5);
knight.Introduce();`,
    expectedOutput: `I am Arthur, Level 5!`,
    quiz: [
      {
        id: 'q22-1',
        question: 'When does a constructor run?',
        options: ['When the program closes', 'Automatically when an object is created with "new"', 'Only when called manually like obj.Hero()', 'Never'],
        correctIndex: 1,
        explanation: 'Constructors execute immediately during "new ClassName(...)".'
      },
      {
        id: 'q22-2',
        question: 'What return type does a C# constructor specify?',
        options: ['void', 'int', 'string', 'No return type at all'],
        correctIndex: 3,
        explanation: 'Constructors have no return type—not even void—and share the exact name of their class.'
      },
      {
        id: 'q22-3',
        question: 'Why are constructors useful?',
        options: ['They enforce required setup data when creating objects', 'They delete unused files', 'They replace loops', 'They convert strings to ints'],
        correctIndex: 0,
        explanation: 'Constructors ensure every new object starts with valid initial values.'
      }
    ]
  },
  {
    id: 23,
    moduleId: 5,
    moduleTitle: 'OOP',
    title: 'Encapsulation & Properties',
    durationMinutes: 7,
    summary: 'Protect object state using private fields, public properties, and controlled methods.',
    theory: [
      'Encapsulation means hiding internal details and only exposing safe ways to read or change data. For example, a bank balance shouldn\'t be set directly to -9999!',
      'In C#, fields marked "private" can only be touched inside the class. Public properties ({ get; set; }) or methods like Deposit() enforce validation rules.',
      'This keeps your objects trustworthy even in huge codebases.'
    ],
    keyTakeaway: 'Keep sensitive data private and expose safe methods or properties so invalid states are impossible.',
    codeExample: `class BankAccount
{
    private double balance;

    public BankAccount(double initial)
    {
        balance = initial;
    }

    public void Deposit(double amount)
    {
        if (amount > 0)
        {
            balance += amount;
            Console.WriteLine($"Deposited \${amount}. Balance: \${balance}");
        }
    }
}

var account = new BankAccount(100);
account.Deposit(50);`,
    expectedOutput: `Deposited $50. Balance: $150`,
    quiz: [
      {
        id: 'q23-1',
        question: 'What does the "private" access modifier do?',
        options: ['Allows access from any file', 'Restricts access to inside the same class only', 'Makes a variable constant', 'Deletes the variable after 1 run'],
        correctIndex: 1,
        explanation: 'private members cannot be accessed directly from outside their declaring class.'
      },
      {
        id: 'q23-2',
        question: 'What is the main goal of encapsulation?',
        options: ['Protecting internal state and enforcing valid rules', 'Writing all code in Program.cs', 'Making every field public', 'Avoiding methods'],
        correctIndex: 0,
        explanation: 'Encapsulation hides raw data behind controlled properties and methods.'
      },
      {
        id: 'q23-3',
        question: 'What do "get;" and "set;" define on a C# property?',
        options: ['Loop bounds', 'Read and write accessors', 'Inheritance parents', 'Console commands'],
        correctIndex: 1,
        explanation: 'get controls reading a property value, and set controls assigning to it.'
      }
    ]
  },
  {
    id: 24,
    moduleId: 5,
    moduleTitle: 'OOP',
    title: 'Inheritance',
    durationMinutes: 7,
    summary: 'Reuse shared properties and methods across related classes using ": BaseClass".',
    theory: [
      'Inheritance lets a child class (derived class) inherit fields and methods from a parent class (base class). In C#, use a colon: class Dog : Animal.',
      'For instance, both Dog and Cat are Animals—so Name and Eat() live once in Animal, while Bark() lives in Dog.',
      'Inheritance avoids duplicating common code across similar types.'
    ],
    keyTakeaway: 'Use ": ParentClass" when one class is a specialized version of another (e.g., Dog is an Animal).',
    codeExample: `class Animal
{
    public string Name;
    public void Eat()
    {
        Console.WriteLine($"{Name} is eating.");
    }
}

class Dog : Animal
{
    public void Bark()
    {
        Console.WriteLine($"{Name} says: Woof!");
    }
}

var pup = new Dog();
pup.Name = "Biscuit";
pup.Eat();
pup.Bark();`,
    expectedOutput: `Biscuit is eating.\nBiscuit says: Woof!`,
    quiz: [
      {
        id: 'q24-1',
        question: 'Which symbol declares that Dog inherits from Animal in C#?',
        options: ['extends', 'inherits', ': (colon)', '->'],
        correctIndex: 2,
        explanation: 'C# uses a colon: class Dog : Animal.'
      },
      {
        id: 'q24-2',
        question: 'Can a Dog object call Eat() if Eat() is public on Animal?',
        options: ['Yes, it inherits public methods from Animal', 'No, unless copied into Dog', 'Only if Eat is private', 'Only in static classes'],
        correctIndex: 0,
        explanation: 'Derived classes automatically inherit accessible members from their base class.'
      },
      {
        id: 'q24-3',
        question: 'How many direct base classes can a C# class inherit from?',
        options: ['Up to 5', 'Only 1', 'Unlimited', '0'],
        correctIndex: 1,
        explanation: 'C# supports single class inheritance (though a class can implement multiple interfaces).'
      }
    ]
  },
  {
    id: 25,
    moduleId: 5,
    moduleTitle: 'OOP',
    title: 'Polymorphism',
    durationMinutes: 7,
    summary: 'Let different classes respond to the same method call in their own specialized way.',
    theory: [
      'Polymorphism means "many forms". It allows a child class to customize a method inherited from its parent class.',
      'Mark the parent method as "virtual" to allow customization, and mark the child method as "override" to provide specialized behavior.',
      'That way, calling Speak() on a Dog barks, while calling Speak() on a Cat meows—using the exact same method name!'
    ],
    keyTakeaway: 'Pair "virtual" on the parent method with "override" on the child method for clean polymorphism.',
    codeExample: `class Notification
{
    public virtual void Send(string msg)
    {
        Console.WriteLine($"General alert: {msg}");
    }
}

class EmailNotification : Notification
{
    public override void Send(string msg)
    {
        Console.WriteLine($"[Email Sent] {msg}");
    }
}

var email = new EmailNotification();
email.Send("Welcome to C# Master!");`,
    expectedOutput: `[Email Sent] Welcome to C# Master!`,
    quiz: [
      {
        id: 'q25-1',
        question: 'Which keyword on a base class method allows child classes to customize it?',
        options: ['override', 'virtual', 'new', 'sealed'],
        correctIndex: 1,
        explanation: 'The base method must be marked virtual (or abstract) to be overridden.'
      },
      {
        id: 'q25-2',
        question: 'Which keyword does the child class use to replace a virtual method?',
        options: ['virtual', 'override', 'replace', 'super'],
        correctIndex: 1,
        explanation: 'The derived class uses the override keyword.'
      },
      {
        id: 'q25-3',
        question: 'What does "polymorphism" mean?',
        options: ['Single file only', 'Many forms (same interface, specialized behavior)', 'Hiding private fields', 'Compiling without .NET'],
        correctIndex: 1,
        explanation: 'Polymorphism lets different types share a common method name while running type-specific behavior.'
      }
    ]
  },

  // ============================================================================
  // MODULE 6: REAL PROJECTS
  // ============================================================================
  {
    id: 26,
    moduleId: 6,
    moduleTitle: 'Real Projects',
    title: 'Project 1: Console Calculator',
    durationMinutes: 8,
    summary: 'Build a reusable Calculator method using switch logic and safe division checks.',
    theory: [
      'Let\'s combine variables, methods, switch statements, and defensive error checking into a working Console Calculator!',
      'Notice the safety check for division by zero: before dividing a / b, we check if b == 0 so the program prints a friendly warning instead of crashing.',
      'Try tweaking the numbers or operator in the Playground after testing this!'
    ],
    keyTakeaway: 'Always guard edge cases like dividing by zero inside your calculation methods.',
    codeExample: `static double Calculate(double a, string op, double b)
{
    switch (op)
    {
        case "+": return a + b;
        case "-": return a - b;
        case "*": return a * b;
        case "/":
            if (b == 0)
            {
                Console.WriteLine("Warning: Cannot divide by zero!");
                return 0;
            }
            return a / b;
        default:
            Console.WriteLine("Unknown operator");
            return 0;
    }
}

Console.WriteLine($"12 + 8 = {Calculate(12, "+", 8)}");
Console.WriteLine($"15 * 3 = {Calculate(15, "*", 3)}");
Console.WriteLine($"20 / 4 = {Calculate(20, "/", 4)}");`,
    expectedOutput: `12 + 8 = 20\n15 * 3 = 45\n20 / 4 = 5`,
    quiz: [
      {
        id: 'q26-1',
        question: 'Why did we check if (b == 0) before performing a / b?',
        options: ['To speed up addition', 'To prevent a DivideByZeroException crash', 'Because switch requires an if', 'To round decimals'],
        correctIndex: 1,
        explanation: 'Dividing by zero throws an error in C#, so guarding b == 0 prevents a crash.'
      },
      {
        id: 'q26-2',
        question: 'Why does Calculate return double instead of int?',
        options: ['So division like 5 / 2 preserves decimals (2.5)', 'Because strings need double', 'Because switch only returns double', 'No reason'],
        correctIndex: 0,
        explanation: 'Using double preserves fractional results for division and decimal inputs.'
      },
      {
        id: 'q26-3',
        question: 'What does Calculate(10, "-", 3) return?',
        options: ['13', '7', '30', '0'],
        correctIndex: 1,
        explanation: '10 - 3 evaluates to 7.'
      }
    ]
  },
  {
    id: 27,
    moduleId: 6,
    moduleTitle: 'Real Projects',
    title: 'Project 2: To-Do List Manager',
    durationMinutes: 8,
    summary: 'Manage tasks dynamically with a List<string>, adding, removing, and numbering items.',
    theory: [
      'A To-Do manager is a classic CRUD (Create, Read, Update, Delete) exercise. Here we use a List<string> to hold tasks.',
      'We add tasks with .Add(), remove completed tasks with .Remove(), and print a clean numbered list with a for loop using i + 1 so humans see 1, 2, 3 instead of 0, 1, 2.',
      'Look how naturally collections and loops work together.'
    ],
    keyTakeaway: 'Display i + 1 to users while indexing collections at [i] under the hood.',
    codeExample: `var todos = new List<string>();
todos.Add("Learn C# Variables");
todos.Add("Build Console App");
todos.Add("Practice OOP");

todos.Remove("Learn C# Variables"); // Completed!
todos.Add("Deploy Project");

Console.WriteLine($"Remaining Tasks ({todos.Count}):");
for (int i = 0; i < todos.Count; i++)
{
    Console.WriteLine($"{i + 1}. [ ] {todos[i]}");
}`,
    expectedOutput: `Remaining Tasks (3):\n1. [ ] Build Console App\n2. [ ] Practice OOP\n3. [ ] Deploy Project`,
    quiz: [
      {
        id: 'q27-1',
        question: 'Why does the display print {i + 1} instead of {i}?',
        options: ['List indexes start at 0, while human lists start at 1', 'C# loops start at -1', 'To skip the first task', 'To double the count'],
        correctIndex: 0,
        explanation: 'Users expect 1-based numbering (1, 2, 3), even though List<T> is 0-indexed.'
      },
      {
        id: 'q27-2',
        question: 'After adding 3 items, removing 1, and adding 1 more, what is todos.Count?',
        options: ['2', '3', '4', '5'],
        correctIndex: 1,
        explanation: '3 - 1 + 1 = 3 items.'
      },
      {
        id: 'q27-3',
        question: 'Which collection type makes adding and removing tasks easiest?',
        options: ['Fixed array string[]', 'List<string>', 'int', 'bool'],
        correctIndex: 1,
        explanation: 'List<string> natively supports Add() and Remove().'
      }
    ]
  },
  {
    id: 28,
    moduleId: 6,
    moduleTitle: 'Real Projects',
    title: 'Project 3: Registration Validator',
    durationMinutes: 8,
    summary: 'Validate user registration fields—username length, email format, and password strength.',
    theory: [
      'Every login and sign-up form relies on validation logic to keep bad data out of your database.',
      'Using string properties like .Length and methods like .Contains("@"), we can write a clean ValidateRegistration method that checks multiple rules.',
      'Notice how returning a bool or printing clear validation errors helps users fix mistakes immediately.'
    ],
    keyTakeaway: 'Combine string methods (.Length, .Contains) and boolean checks to validate real user input.',
    codeExample: `static bool RegisterUser(string username, string email, string password)
{
    if (username.Length < 3)
    {
        Console.WriteLine("Error: Username must be at least 3 characters.");
        return false;
    }
    if (!email.Contains("@") || !email.Contains("."))
    {
        Console.WriteLine("Error: Please enter a valid email address.");
        return false;
    }
    if (password.Length < 6)
    {
        Console.WriteLine("Error: Password must be 6+ characters.");
        return false;
    }
    Console.WriteLine($"Account created for {username} ({email})!");
    return true;
}

RegisterUser("al", "alex@mail.com", "secret123");
RegisterUser("alex_dev", "alex@mail.com", "secret123");`,
    expectedOutput: `Error: Username must be at least 3 characters.\nAccount created for alex_dev (alex@mail.com)!`,
    quiz: [
      {
        id: 'q28-1',
        question: 'Why is early "return false;" helpful inside validation methods?',
        options: ['It stops immediately on the first invalid field', 'It deletes the email', 'It forces a loop', 'It skips password checks permanently'],
        correctIndex: 0,
        explanation: 'Early returns keep validation flat and avoid deeply nested if-else blocks.'
      },
      {
        id: 'q28-2',
        question: 'What does !email.Contains("@") evaluate to if email is "bob.com"?',
        options: ['false', 'true', '0', 'null'],
        correctIndex: 1,
        explanation: '"bob.com".Contains("@") is false, and ! flips false to true—triggering the error!'
      },
      {
        id: 'q28-3',
        question: 'What is the minimum valid password length in the code above?',
        options: ['3', '5', '6', '8'],
        correctIndex: 2,
        explanation: 'password.Length < 6 rejects passwords shorter than 6 characters.'
      }
    ]
  },
  {
    id: 29,
    moduleId: 6,
    moduleTitle: 'Real Projects',
    title: 'Project 4: Number Guessing Mini Game',
    durationMinutes: 8,
    summary: 'Simulate a guessing game loop with high/low feedback and attempt tracking.',
    theory: [
      'Games are built around a core Game Loop: take a guess, compare it to the secret target, give feedback ("Too high!" or "Too low!"), and track attempts.',
      'Here we test a list of guesses against a secret number using foreach and break as soon as the player guesses right.',
      'Try changing the secret number or guesses array in the Playground to play different rounds!'
    ],
    keyTakeaway: 'A game loop checks state each turn, gives clear feedback, and breaks cleanly on win.',
    codeExample: `int secret = 42;
int[] guesses = { 20, 60, 42, 50 };
int attempts = 0;

foreach (int guess in guesses)
{
    attempts++;
    if (guess < secret)
    {
        Console.WriteLine($"Guess {guess}: Too low!");
    }
    else if (guess > secret)
    {
        Console.WriteLine($"Guess {guess}: Too high!");
    }
    else
    {
        Console.WriteLine($"Guess {guess}: Jackpot! Won in {attempts} tries.");
        break;
    }
}`,
    expectedOutput: `Guess 20: Too low!\nGuess 60: Too high!\nGuess 42: Jackpot! Won in 3 tries.`,
    quiz: [
      {
        id: 'q29-1',
        question: 'Why did the loop NOT print anything for guess 50?',
        options: ['50 is invalid', 'The break statement exited the loop when 42 matched', 'attempts hit 0', 'foreach skips the last item'],
        correctIndex: 1,
        explanation: 'As soon as 42 matched secret, break terminated the loop before reaching 50.'
      },
      {
        id: 'q29-2',
        question: 'How many attempts were counted when 42 was guessed?',
        options: ['2', '3', '4', '1'],
        correctIndex: 1,
        explanation: 'attempts++ ran for 20 (1), 60 (2), and 42 (3).'
      },
      {
        id: 'q29-3',
        question: 'In a real console app, which built-in C# class generates a random secret number?',
        options: ['Math', 'Random', 'Console', 'Dictionary'],
        correctIndex: 1,
        explanation: 'new Random().Next(1, 101) picks a random number from 1 to 100.'
      }
    ]
  },
  {
    id: 30,
    moduleId: 6,
    moduleTitle: 'Real Projects',
    title: 'Project 5: Mini RPG Battle',
    durationMinutes: 10,
    summary: 'Combine Classes, Constructors, Encapsulation, and Loops in your capstone C# project.',
    theory: [
      'Congratulations on reaching Lesson 30! For your capstone project, you will combine OOP classes, constructors, methods, and a while loop into a turn-based Mini RPG Battle.',
      'Our Fighter class encapsulates Name, Hp, and AttackPower. Each turn inside the while loop, the fighters trade blows until one reaches 0 HP.',
      'You now know the fundamentals of C#: variables, logic, collections, methods, and object-oriented programming. Keep building!'
    ],
    keyTakeaway: 'Real C# software brings classes, methods, state, and control flow together into clean, readable systems.',
    codeExample: `class Fighter
{
    public string Name;
    public int Hp;
    public int Power;

    public Fighter(string name, int hp, int power)
    {
        Name = name;
        Hp = hp;
        Power = power;
    }

    public void Attack(Fighter target)
    {
        target.Hp = Math.Max(0, target.Hp - Power);
        Console.WriteLine($"{Name} hits {target.Name} for {Power} dmg! ({target.Name} HP: {target.Hp})");
    }
}

var hero = new Fighter("Knight", 100, 35);
var slime = new Fighter("King Slime", 90, 20);

int round = 1;
while (hero.Hp > 0 && slime.Hp > 0)
{
    Console.WriteLine($"-- Round {round} --");
    hero.Attack(slime);
    if (slime.Hp > 0)
    {
        slime.Attack(hero);
    }
    round++;
}
Console.WriteLine(hero.Hp > 0 ? $"{hero.Name} wins the battle!" : $"{slime.Name} wins!");`,
    expectedOutput: `-- Round 1 --\nKnight hits King Slime for 35 dmg! (King Slime HP: 55)\nKing Slime hits Knight for 20 dmg! (Knight HP: 80)\n-- Round 2 --\nKnight hits King Slime for 35 dmg! (King Slime HP: 20)\nKing Slime hits Knight for 20 dmg! (Knight HP: 60)\n-- Round 3 --\nKnight hits King Slime for 35 dmg! (King Slime HP: 0)\nKnight wins the battle!`,
    quiz: [
      {
        id: 'q30-1',
        question: 'Why do we use Math.Max(0, target.Hp - Power) when dealing damage?',
        options: ['To heal the target', 'To clamp HP so it never drops below 0', 'To double the damage', 'To round decimals'],
        correctIndex: 1,
        explanation: 'Math.Max(0, value) ensures HP stops cleanly at 0 instead of showing negative HP.'
      },
      {
        id: 'q30-2',
        question: 'Why is "if (slime.Hp > 0)" checked before the slime counter-attacks?',
        options: ['A defeated enemy should not attack back', 'Otherwise the round skips', 'Constructors require it', 'To reset round to 1'],
        correctIndex: 0,
        explanation: 'If the hero\'s strike drops slime.Hp to 0, the slime is defeated and shouldn\'t get a turn.'
      },
      {
        id: 'q30-3',
        question: 'Which C# features are combined in this capstone project?',
        options: ['Classes, constructors, methods, Math, and while loops', 'Only comments', 'Only dictionaries', 'Only switch cases'],
        correctIndex: 0,
        explanation: 'This capstone brings together OOP classes, constructors, methods, built-in Math, loops, and conditionals.'
      }
    ]
  }
];

export const MODULES: ModuleGroup[] = [
  {
    id: 1,
    title: 'Basics',
    description: 'C# essentials, .NET SDK setup, variables, and core data types',
    lessons: LESSONS.filter((l) => l.moduleId === 1),
  },
  {
    id: 2,
    title: 'Logic',
    description: 'Conditionals, boolean logic, switch cases, and loops',
    lessons: LESSONS.filter((l) => l.moduleId === 2),
  },
  {
    id: 3,
    title: 'Collections',
    description: 'Arrays, dynamic Lists, Dictionaries, sorting, and LINQ',
    lessons: LESSONS.filter((l) => l.moduleId === 3),
  },
  {
    id: 4,
    title: 'Functions',
    description: 'Reusable methods, parameters, return values, and recursion',
    lessons: LESSONS.filter((l) => l.moduleId === 4),
  },
  {
    id: 5,
    title: 'OOP',
    description: 'Classes, objects, constructors, encapsulation, inheritance, polymorphism',
    lessons: LESSONS.filter((l) => l.moduleId === 5),
  },
  {
    id: 6,
    title: 'Real Projects',
    description: 'Guided mini-apps applying everything you learned from zero to hero',
    lessons: LESSONS.filter((l) => l.moduleId === 6),
  },
];

export function getLessonById(id: number): Lesson {
  return LESSONS.find((l) => l.id === id) ?? LESSONS[0];
}
