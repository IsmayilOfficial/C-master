<p align="center">
  <img src="./src/assets/images/csharp_master_logo_1796919614987.jpg" alt="C# Master Logo" width="110" />
</p>

# C# Master — Learn C# from Zero to Hero

An interactive, gamified web-based C# and .NET learning platform built for complete beginners. **C# Master** takes learners from zero programming experience to building real console applications through 30 structured lessons, a live in-browser C# interpreter, an authentic VS Code-style `.NET` command-line simulator, daily coding challenges, and unlockable achievements.

<p align="center">
  <img src="./src/assets/images/csharp_master_banner_1796919617115.jpg" alt="C# Master Neon-Purple Branding Banner" width="760" />
</p>

---

## Visual Tour & Video Walkthroughs

### Dashboard (Dark & Light Themes)

Track total XP, developer tier (`Beginner`, `Junior`, `Middle`), daily login streaks, curriculum progress, and today's coding challenge from one unified home view.

| Dark Mode (Default) | Light Mode |
| :---: | :---: |
| ![Dashboard Dark Mode](./.aistudio/artifacts/computer_use/dashboard-dark.png) | ![Dashboard Light Mode](./.aistudio/artifacts/computer_use/dashboard-light.png) |

### Video Walkthroughs

> Click or download the `.webm` recordings below to watch the interactive workflows in action:

- **Lesson, Live Execution & Quiz Flow:** [Watch `walkthrough-lesson-and-quiz.webm`](./.aistudio/artifacts/computer_use/walkthrough-lesson-and-quiz.webm)  
  Demonstrates opening Lesson 1, running the syntax-highlighted C# snippet with **Try it**, answering all 3 quiz questions, claiming **+50 XP**, and checking Badges.
- **`.NET` Terminal Simulator & C# Code Playground:** [Watch `walkthrough-terminal-and-playground.webm`](./.aistudio/artifacts/computer_use/walkthrough-terminal-and-playground.webm)  
  Demonstrates scaffolding a project (`dotnet new console -n MyApp`), navigating into `MyApp`, building/running with `dotnet build` and `dotnet run`, seeing friendly command hints, and executing Lesson 30's Mini RPG Battle in the Code Playground.

### Feature Screenshots

| Interactive Lesson & Quiz | .NET Command Line Simulator |
| :---: | :---: |
| ![Lesson View](./.aistudio/artifacts/computer_use/lesson-view.png) | ![Terminal Simulator](./.aistudio/artifacts/computer_use/terminal-simulator.png) |

| C# Code Playground | Achievements & Milestones |
| :---: | :---: |
| ![Code Playground](./.aistudio/artifacts/computer_use/code-playground.png) | ![Achievements View](./.aistudio/artifacts/computer_use/achievements.png) |

### Mobile Responsive Layout

All 5 workspace views, lesson navigation drawer, code console, and top controls adapt cleanly to mobile screens (`390×844`).

<p align="center">
  <img src="./.aistudio/artifacts/computer_use/mobile-view.png" alt="C# Master Mobile View" width="320" />
</p>

---

## Core Features

### 1. Gamified Dashboard & Progression
- **XP & Developer Tiers:** Earn **+50 XP** per completed lesson, **+10 XP** daily login bonus, and **+25 XP** for solving the Daily Challenge.
  - **Beginner:** `0 – 499 XP`
  - **Junior:** `500 – 1199 XP`
  - **Middle:** `1200+ XP`
- **Streak System:** Tracks consecutive learning days and automatically awards `+10 XP` on each daily visit.
- **Continue Learning:** Quick CTA jumps directly to the learner's next incomplete lesson.
- **Persistent Progress:** All XP, completed lessons, streaks, unlocked badges, daily challenges, and theme preference persist automatically in `localStorage` (`csharp_master_progress_v1`).

### 2. Complete 30-Lesson Curriculum (6 Modules)
Every lesson includes concise beginner theory, a **Key Takeaway**, a syntax-highlighted C# example with a **Try it** execution button, an **Edit in Playground** shortcut, and **3 interactive quiz questions** with instant feedback and explanations:

| Module | Topic | Lessons |
| :--- | :--- | :--- |
| **Module 1** | **Basics** | 1. What is C#? · 2. Install .NET & SDK · 3. Your First Program · 4. Variables & Constants · 5. Data Types |
| **Module 2** | **Logic** | 6. If / Else Statements · 7. Comparison & Logical Operators · 8. Switch Statements · 9. For & While Loops · 10. Foreach & Loop Control |
| **Module 3** | **Collections** | 11. Arrays Basics · 12. Working with Lists · 13. Dictionaries · 14. Sorting & Reversing · 15. LINQ Basics (`Where` & `Select`) |
| **Module 4** | **Functions** | 16. Defining & Calling Methods · 17. Parameters & Arguments · 18. Return Values · 19. Helpers & Clean Composition · 20. Recursion |
| **Module 5** | **OOP** | 21. Classes & Objects · 22. Constructors & `this` · 23. Encapsulation & Properties · 24. Inheritance · 25. Polymorphism |
| **Module 6** | **Real Projects** | 26. Console Calculator · 27. To-Do List Manager · 28. Registration Validator · 29. Number Guessing Mini Game · 30. Mini RPG Battle |

### 3. VS Code-Style `.NET` Command Line Simulator
Practice real `.NET` CLI workflows safely in the browser with virtual directory state, command history (`ArrowUp` / `ArrowDown`), and a side-by-side **Command Cheat Sheet** with one-click **Run** buttons:
- `dotnet --version` & `dotnet --info` — Inspect the simulated `.NET 8.0.404` SDK.
- `dotnet new console -n MyApp` — Scaffold a new virtual C# console project (`Program.cs` + `.csproj`).
- `cd MyApp` / `cd ..` — Navigate between workspace folders (`~` and `~/MyApp`).
- `dotnet build` — Simulate MSBuild compilation with restore and warning/error summary.
- `dotnet run` — Execute `Program.cs` and print `Hello, World!`.
- `dotnet test`, `ls` / `dir`, `pwd`, `cat Program.cs`, `clear`, `help`
- **Friendly Hints:** Unrecognized commands suggest context-aware fixes (e.g., `Try: dotnet run`).

### 4. In-Browser C# Code Playground & Interpreter
Powered by a custom client-side C# subset evaluator (`src/utils/csharpRunner.ts`), the Playground genuinely executes edited C# code instead of returning canned text:
- Pre-loaded starter examples for **all 30 lessons** via the dropdown selector.
- Line-numbered editor with `Tab` indentation and a **Highlight View** toggle.
- Supports `Console.WriteLine` / `Console.Write`, variables (`int`, `double`, `string`, `bool`, `char`, `var`, `const`), string interpolation (`$"..."`), arithmetic & `Math.*`, `if / else if / else`, `switch`, `for`, `while`, `foreach`, `break` / `continue`, arrays, `List<T>`, `Dictionary<K, V>`, LINQ (`Where`, `Select`, `Sum`), static/recursive methods, and OOP classes (`new`, constructors, inheritance, method dispatch).

### 5. Extra Gamification & Productivity Features
- **Daily Challenge:** Deterministic daily C# coding task on the Dashboard with hint toggle and live verification.
- **Achievements / Badges:** Unlockable milestones including *First Program*, *Loop Master*, *OOP Hero*, *CLI Explorer*, *Consistent Coder*, and *Project Builder*.
- **Instant Lesson Search:** Live filter in the left sidebar across all 30 lesson titles, modules, and summaries.
- **Dark / Light Mode Toggle:** Smooth dual-theme support using Tailwind CSS v4 custom `.dark` variant.

---

## Architecture & File Structure

```text
├── index.html                  # App entry point, SEO metadata, Google Fonts (Plus Jakarta Sans, DM Sans, JetBrains Mono)
├── metadata.json               # AI Studio applet manifest
├── package.json                # Dependencies & npm scripts
└── src/
    ├── App.tsx                 # Top-level app shell, persistent localStorage state, theme sync, toast notifications
    ├── index.css               # Tailwind CSS v4 import, @custom-variant dark, font variables
    ├── types/
    │   └── learning.ts         # Shared TypeScript interfaces for lessons, progress, terminal, and achievements
    ├── data/
    │   └── lessons.ts          # Complete 30-lesson curriculum across 6 modules
    ├── utils/
    │   ├── csharpRunner.ts     # Client-side C# interpreter & evaluator
    │   ├── progress.ts         # XP, levels, daily login streaks, achievements, and daily challenge logic
    │   ├── syntaxHighlight.ts  # Tokenizer for C# keywords, types, strings, numbers, comments, and methods
    │   ├── terminalEngine.ts   # Virtual .NET CLI simulator & Command Cheat Sheet data
    │   └── learning.test.ts    # Automated unit tests (node:test) verifying all 30 lessons & core logic
    └── components/
        ├── AchievementsView.tsx
        ├── CodeBlock.tsx
        ├── DashboardView.tsx
        ├── LessonView.tsx
        ├── PlaygroundView.tsx
        ├── Sidebar.tsx
        └── TerminalView.tsx
```

---

## Getting Started Locally

### Prerequisites
- Node.js 20+ and npm

### Installation & Development
```bash
# Install dependencies
npm install

# Start the development server on http://localhost:3000
npm run dev
```

### Verification, Linting & Tests
```bash
# Run unit tests (verifies curriculum integrity, all 30 C# examples, XP/streaks, and CLI simulator)
npx tsx --test src/utils/learning.test.ts

# Type-check with TypeScript
npm run lint

# Build for production
npm run build
```
