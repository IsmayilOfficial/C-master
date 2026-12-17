export type FlashcardCategory = 'keywords' | 'linq' | 'oop';

export interface FlashcardItem {
  id: string;
  category: FlashcardCategory;
  categoryLabel: string;
  term: string;
  prompt: string;
  answer: string;
  codeSnippet: string;
  relatedLessonId: number;
}

export const FLASHCARD_CATEGORIES: Array<{
  id: 'all' | FlashcardCategory;
  label: string;
}> = [
  { id: 'all', label: 'All Topics' },
  { id: 'keywords', label: 'C# Keywords' },
  { id: 'linq', label: 'LINQ Methods' },
  { id: 'oop', label: '.NET OOP Concepts' },
];

export const FLASHCARDS: FlashcardItem[] = [
  // C# Keywords (8)
  {
    id: 'kw-var',
    category: 'keywords',
    categoryLabel: 'C# Keywords',
    term: 'var',
    prompt: 'What does the `var` keyword do when declaring a local variable, and is it dynamically typed?',
    answer:
      '`var` asks the C# compiler to infer the strong static type from the right-hand initializer at compile time. Once inferred, the variable cannot change type later.',
    codeSnippet: `var score = 100;       // Inferred as int
var name = "Ada";      // Inferred as string
// score = "oops";     // Compile error: int cannot hold string`,
    relatedLessonId: 4,
  },
  {
    id: 'kw-const-readonly',
    category: 'keywords',
    categoryLabel: 'C# Keywords',
    term: 'const vs readonly',
    prompt: 'How does `const` differ from `readonly` for values that should not change?',
    answer:
      '`const` must be known at compile time (numbers, strings, bools) and is implicitly static. `readonly` fields can be assigned at declaration or inside a constructor at runtime.',
    codeSnippet: `public class AppConfig
{
    public const int MaxRetries = 3;
    public readonly DateTime StartedAt;

    public AppConfig() => StartedAt = DateTime.UtcNow;
}`,
    relatedLessonId: 4,
  },
  {
    id: 'kw-using',
    category: 'keywords',
    categoryLabel: 'C# Keywords',
    term: 'using (statement & directive)',
    prompt: 'What are the two roles of the `using` keyword in modern C#?',
    answer:
      'At the top of a file, `using` imports namespaces so you can omit full type prefixes. On an `IDisposable` variable, `using` guarantees `.Dispose()` runs automatically when leaving scope.',
    codeSnippet: `using System.IO;

using var reader = new StreamReader("notes.txt");
Console.WriteLine(reader.ReadToEnd());`,
    relatedLessonId: 2,
  },
  {
    id: 'kw-null-coalescing',
    category: 'keywords',
    categoryLabel: 'C# Keywords',
    term: '?? and ?. (Null Operators)',
    prompt: 'What do the null-conditional (`?.`) and null-coalescing (`??`) operators do?',
    answer:
      '`?.` safely accesses a member only if the object is non-null (otherwise returning `null`). `??` supplies a fallback value when the left side evaluates to `null`.',
    codeSnippet: `string? nickname = null;
int length = nickname?.Length ?? 0;
string display = nickname ?? "Guest";`,
    relatedLessonId: 7,
  },
  {
    id: 'kw-switch-expr',
    category: 'keywords',
    categoryLabel: 'C# Keywords',
    term: 'switch expression',
    prompt: 'How does a C# `switch` expression differ from a traditional `switch` statement?',
    answer:
      'A `switch` expression evaluates an input directly to a value using concise `=>` arms and `_` as the discard fallback, eliminating repetitive `case` and `break` boilerplate.',
    codeSnippet: `string label = score switch
{
    >= 90 => "Excellent",
    >= 70 => "Good",
    _ => "Keep practicing"
};`,
    relatedLessonId: 8,
  },
  {
    id: 'kw-foreach',
    category: 'keywords',
    categoryLabel: 'C# Keywords',
    term: 'foreach',
    prompt: 'When should you prefer `foreach` over a standard index-based `for` loop?',
    answer:
      'Use `foreach` whenever you want to visit every element in an array, `List<T>`, or `IEnumerable<T>` cleanly without managing loop indices or risking off-by-one errors.',
    codeSnippet: `string[] languages = { "C#", "F#", "SQL" };
foreach (string lang in languages)
{
    Console.WriteLine(lang);
}`,
    relatedLessonId: 10,
  },
  {
    id: 'kw-ref-out',
    category: 'keywords',
    categoryLabel: 'C# Keywords',
    term: 'out vs ref',
    prompt: 'What is the main requirement difference between `out` and `ref` method parameters?',
    answer:
      'A `ref` variable must be initialized before passing it into the method. An `out` variable can start uninitialized, and the called method is required to assign it before returning.',
    codeSnippet: `if (int.TryParse("42", out int parsed))
{
    Console.WriteLine(parsed * 2); // 84
}`,
    relatedLessonId: 17,
  },
  {
    id: 'kw-async-await',
    category: 'keywords',
    categoryLabel: 'C# Keywords',
    term: 'async & await',
    prompt: 'What happens when a method hits the `await` keyword on an asynchronous `Task`?',
    answer:
      '`await` pauses the current `async` method without blocking the calling thread, freeing it for UI or server work, and resumes execution once the awaited `Task` completes.',
    codeSnippet: `async Task<string> LoadGreetingAsync()
{
    await Task.Delay(200);
    return "Hello from async .NET!";
}`,
    relatedLessonId: 18,
  },

  // LINQ Methods (8)
  {
    id: 'linq-where',
    category: 'linq',
    categoryLabel: 'LINQ Methods',
    term: '.Where()',
    prompt: 'How does LINQ `.Where()` filter elements, and does it modify the source collection?',
    answer:
      '`.Where(predicate)` returns a new deferred sequence containing only elements where the lambda returns `true`. The original array or `List<T>` stays untouched.',
    codeSnippet: `var scores = new List<int> { 55, 82, 91, 64 };
var passing = scores.Where(s => s >= 70).ToList();
// passing = [82, 91]`,
    relatedLessonId: 15,
  },
  {
    id: 'linq-select',
    category: 'linq',
    categoryLabel: 'LINQ Methods',
    term: '.Select()',
    prompt: 'What transformation does LINQ `.Select()` perform on a sequence?',
    answer:
      '`.Select(selector)` projects each item in a sequence into a new shape or type (like mapping JavaScript `.map()`), preserving the element count.',
    codeSnippet: `var names = new[] { "ada", "linus" };
var upper = names.Select(n => n.ToUpper()).ToList();
// upper = ["ADA", "LINUS"]`,
    relatedLessonId: 15,
  },
  {
    id: 'linq-firstordefault',
    category: 'linq',
    categoryLabel: 'LINQ Methods',
    term: '.FirstOrDefault()',
    prompt: 'Why is `.FirstOrDefault()` often safer than `.First()` when searching collections?',
    answer:
      '`.First()` throws an `InvalidOperationException` if no element matches. `.FirstOrDefault()` safely returns the type default (`null` for reference types, `0` for `int`) instead of crashing.',
    codeSnippet: `var users = new[] { "Sam", "Maya" };
var match = users.FirstOrDefault(u => u.StartsWith("Z"));
Console.WriteLine(match ?? "Not found");`,
    relatedLessonId: 15,
  },
  {
    id: 'linq-any-all',
    category: 'linq',
    categoryLabel: 'LINQ Methods',
    term: '.Any() vs .All()',
    prompt: 'How do `.Any()` and `.All()` check conditions on a sequence, and why is `.Any()` preferred over `.Count() > 0`?',
    answer:
      '`.Any()` returns `true` as soon as one matching item exists (short-circuiting without counting the whole list). `.All()` returns `true` only if every element satisfies the predicate.',
    codeSnippet: `int[] nums = { 2, 4, 6 };
bool hasEven = nums.Any(n => n % 2 == 0); // true
bool allPositive = nums.All(n => n > 0);  // true`,
    relatedLessonId: 15,
  },
  {
    id: 'linq-orderby',
    category: 'linq',
    categoryLabel: 'LINQ Methods',
    term: '.OrderBy() & .ThenBy()',
    prompt: 'How do you sort a LINQ query by a primary key and then break ties by a secondary key?',
    answer:
      'Start with `.OrderBy()` or `.OrderByDescending()` for the primary sort key, then chain `.ThenBy()` or `.ThenByDescending()` for secondary tie-breakers.',
    codeSnippet: `var sorted = students
    .OrderByDescending(s => s.Score)
    .ThenBy(s => s.Name)
    .ToList();`,
    relatedLessonId: 14,
  },
  {
    id: 'linq-groupby',
    category: 'linq',
    categoryLabel: 'LINQ Methods',
    term: '.GroupBy()',
    prompt: 'What does `.GroupBy()` return when organizing elements by a shared key?',
    answer:
      '`.GroupBy(keySelector)` yields `IGrouping<TKey, TElement>` buckets where each group exposes `.Key` and can be enumerated or aggregated with `.Count()` or `.Sum()`.',
    codeSnippet: `var words = new[] { "cat", "car", "dog" };
foreach (var group in words.GroupBy(w => w[0]))
{
    Console.WriteLine($"{group.Key}: {group.Count()}");
}`,
    relatedLessonId: 13,
  },
  {
    id: 'linq-aggregate',
    category: 'linq',
    categoryLabel: 'LINQ Methods',
    term: '.Sum(), .Count(), & .Average()',
    prompt: 'How do LINQ numeric aggregation methods work on collections of numbers or objects?',
    answer:
      'Methods like `.Sum()`, `.Min()`, `.Max()`, and `.Average()` compute scalar statistics in one call and optionally accept a lambda selector to extract numeric properties.',
    codeSnippet: `int[] prices = { 10, 25, 15 };
int total = prices.Sum();          // 50
double avg = prices.Average();     // 16.67`,
    relatedLessonId: 12,
  },
  {
    id: 'linq-deferred',
    category: 'linq',
    categoryLabel: 'LINQ Methods',
    term: 'Deferred Execution (.ToList())',
    prompt: 'When does a `.Where()` or `.Select()` LINQ query actually execute?',
    answer:
      'Most LINQ operators use deferred execution: they build a query blueprint and only run when iterated (`foreach`) or materialized with `.ToList()` or `.ToArray()`.',
    codeSnippet: `var list = new List<int> { 1, 2 };
var query = list.Where(x => x > 1); // Not run yet
list.Add(5);
Console.WriteLine(query.Count());   // 2 (includes 5!)`,
    relatedLessonId: 15,
  },

  // .NET OOP Concepts (8)
  {
    id: 'oop-class-record',
    category: 'oop',
    categoryLabel: '.NET OOP Concepts',
    term: 'class vs record',
    prompt: 'When should you choose a C# `record` instead of a standard `class`?',
    answer:
      'Use `record` for immutable data models where value-based equality (`a == b` compares properties, not references) and concise positional syntax are desired. Use `class` for stateful behavior.',
    codeSnippet: `public record Point(int X, int Y);

var p1 = new Point(3, 4);
var p2 = new Point(3, 4);
Console.WriteLine(p1 == p2); // True (value equality)`,
    relatedLessonId: 21,
  },
  {
    id: 'oop-properties',
    category: 'oop',
    categoryLabel: '.NET OOP Concepts',
    term: 'Properties (get; set; init;)',
    prompt: 'Why does C# prefer properties over public fields, and what does `init` allow?',
    answer:
      'Properties encapsulate data access so validation or read/write visibility can change without breaking callers. `init` lets a property be set during object initialization and keeps it read-only afterward.',
    codeSnippet: `public class Hero
{
    public string Name { get; init; } = "";
    public int Health { get; private set; } = 100;
}`,
    relatedLessonId: 23,
  },
  {
    id: 'oop-constructor-base',
    category: 'oop',
    categoryLabel: '.NET OOP Concepts',
    term: 'Constructors & : base()',
    prompt: 'What is the purpose of `: base(...)` in a derived class constructor?',
    answer:
      '`: base(...)` explicitly invokes a parent class constructor before the child constructor body runs, ensuring inherited state is properly initialized first.',
    codeSnippet: `public class Animal(string name) { public string Name { get; } = name; }

public class Dog : Animal
{
    public Dog(string name) : base(name) { }
}`,
    relatedLessonId: 22,
  },
  {
    id: 'oop-virtual-override',
    category: 'oop',
    categoryLabel: '.NET OOP Concepts',
    term: 'virtual & override',
    prompt: 'How do `virtual` and `override` enable runtime polymorphism in C#?',
    answer:
      'Marking a base method `virtual` lets subclasses replace its implementation using `override`. Calling it through a base-type reference invokes the actual runtime object implementation.',
    codeSnippet: `public class Shape { public virtual double Area() => 0; }
public class Square(double s) : Shape
{
    public override double Area() => s * s;
}`,
    relatedLessonId: 25,
  },
  {
    id: 'oop-interface-abstract',
    category: 'oop',
    categoryLabel: '.NET OOP Concepts',
    term: 'interface vs abstract class',
    prompt: 'What is the key design difference between an `interface` and an `abstract` class in .NET?',
    answer:
      'A class can implement many interfaces (defining capability contracts like `IComparable`) but can inherit from only one `abstract` base class (sharing common state and partial code).',
    codeSnippet: `public interface IFlyable { void Fly(); }
public abstract class Bird { public string Species { get; init; } = ""; }
public class Eagle : Bird, IFlyable { public void Fly() => Console.WriteLine("Soaring"); }`,
    relatedLessonId: 24,
  },
  {
    id: 'oop-access-modifiers',
    category: 'oop',
    categoryLabel: '.NET OOP Concepts',
    term: 'Access Modifiers (public, private, protected)',
    prompt: 'Who can access a `protected` member compared to `private` and `public`?',
    answer:
      '`public` is accessible everywhere, `private` only inside the declaring class, and `protected` inside the declaring class plus any derived subclasses.',
    codeSnippet: `public class BankAccount
{
    private decimal _balance;
    protected void LogAudit() => Console.WriteLine(_balance);
    public decimal Balance => _balance;
}`,
    relatedLessonId: 23,
  },
  {
    id: 'oop-encapsulation',
    category: 'oop',
    categoryLabel: '.NET OOP Concepts',
    term: 'Encapsulation',
    prompt: 'Why is hiding internal fields behind methods or `private set` properties central to encapsulation?',
    answer:
      'Encapsulation protects object invariants—for example, preventing negative account balances or invalid states—by forcing changes through validated methods.',
    codeSnippet: `public class Wallet
{
    public decimal Balance { get; private set; }
    public void Deposit(decimal amount)
    {
        if (amount > 0) Balance += amount;
    }
}`,
    relatedLessonId: 23,
  },
  {
    id: 'oop-sealed',
    category: 'oop',
    categoryLabel: '.NET OOP Concepts',
    term: 'sealed class',
    prompt: 'What does marking a C# class or overridden method `sealed` accomplish?',
    answer:
      '`sealed` prevents any other class from inheriting from that class (or further overriding a method), tightening design boundaries and enabling .NET JIT devirtualization optimizations.',
    codeSnippet: `public sealed class FinalLogger
{
    public void Write(string msg) => Console.WriteLine(msg);
}`,
    relatedLessonId: 24,
  },
];
