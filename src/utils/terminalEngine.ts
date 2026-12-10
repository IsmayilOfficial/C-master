import type { TerminalEntry, TerminalState } from '../types/learning';

export interface CheatSheetCommand {
  command: string;
  description: string;
  example: string;
}

export const COMMAND_CHEAT_SHEET: CheatSheetCommand[] = [
  {
    command: 'dotnet --version',
    description: 'Check which .NET SDK version is installed on your machine.',
    example: 'dotnet --version',
  },
  {
    command: 'dotnet new console -n MyApp',
    description: 'Create a brand new C# console application inside a folder named MyApp.',
    example: 'dotnet new console -n MyApp',
  },
  {
    command: 'cd MyApp',
    description: 'Move into your new project directory (use "cd .." to go back up).',
    example: 'cd MyApp',
  },
  {
    command: 'dotnet build',
    description: 'Compile your C# code and check for compiler errors without running it.',
    example: 'dotnet build',
  },
  {
    command: 'dotnet run',
    description: 'Build (if needed) and execute your C# program immediately.',
    example: 'dotnet run',
  },
  {
    command: 'dotnet test',
    description: 'Run automated unit tests in the current project.',
    example: 'dotnet test',
  },
  {
    command: 'ls / dir',
    description: 'List folders and files in the current directory.',
    example: 'ls',
  },
  {
    command: 'cat Program.cs',
    description: 'Inspect the source code inside Program.cs.',
    example: 'cat Program.cs',
  },
];

export function createInitialTerminalState(): TerminalState {
  return {
    cwd: '~',
    projects: {},
    commandCount: 0,
  };
}

function getCurrentProject(state: TerminalState) {
  if (state.cwd === '~') return null;
  const folderName = state.cwd.replace(/^~\//, '');
  return state.projects[folderName] ?? null;
}

export function suggestCommand(rawInput: string, state: TerminalState): string {
  const lower = rawInput.toLowerCase();
  if (lower.includes('ver') || lower.includes('sdk')) return 'dotnet --version';
  if (lower.includes('new') || lower.includes('create') || lower.includes('init')) {
    return 'dotnet new console -n MyApp';
  }
  if (lower.includes('cd')) {
    const firstProject = Object.keys(state.projects)[0] || 'MyApp';
    return `cd ${firstProject}`;
  }
  if (lower.includes('build') || lower.includes('compile')) return 'dotnet build';
  if (lower.includes('test')) return 'dotnet test';
  return 'dotnet run';
}

export function executeTerminalCommand(
  state: TerminalState,
  rawCommand: string
): {
  nextState: TerminalState;
  entry: TerminalEntry | null;
  cleared?: boolean;
  createdProject?: boolean;
} {
  const trimmed = rawCommand.trim();
  const id = `term-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  if (!trimmed) {
    return {
      nextState: state,
      entry: {
        id,
        cwd: state.cwd,
        command: '',
        lines: [],
      },
    };
  }

  const normalized = trimmed.replace(/\s+/g, ' ');
  const lower = normalized.toLowerCase();

  if (lower === 'clear' || lower === 'cls') {
    return {
      nextState: { ...state, commandCount: state.commandCount + 1 },
      entry: null,
      cleared: true,
    };
  }

  if (lower === 'help') {
    return {
      nextState: { ...state, commandCount: state.commandCount + 1 },
      entry: {
        id,
        cwd: state.cwd,
        command: trimmed,
        lines: [
          { text: 'Available commands:', tone: 'info' },
          { text: '  dotnet --version             Show installed .NET SDK version', tone: 'default' },
          { text: '  dotnet new console -n MyApp  Create a new C# console project', tone: 'default' },
          { text: '  cd <folder> / cd ..          Change directory', tone: 'default' },
          { text: '  dotnet build                 Compile the current C# project', tone: 'default' },
          { text: '  dotnet run                   Compile and run Program.cs', tone: 'default' },
          { text: '  ls  |  pwd  |  cat Program.cs  |  clear', tone: 'muted' },
        ],
      },
    };
  }

  if (lower === 'pwd') {
    const pathText = state.cwd === '~' ? '/home/dev/csharp-workspace' : `/home/dev/csharp-workspace/${state.cwd.slice(2)}`;
    return {
      nextState: { ...state, commandCount: state.commandCount + 1 },
      entry: {
        id,
        cwd: state.cwd,
        command: trimmed,
        lines: [{ text: pathText, tone: 'default' }],
      },
    };
  }

  if (lower === 'ls' || lower === 'dir') {
    const currentProject = getCurrentProject(state);
    if (currentProject) {
      return {
        nextState: { ...state, commandCount: state.commandCount + 1 },
        entry: {
          id,
          cwd: state.cwd,
          command: trimmed,
          lines: [
            {
              text: `${currentProject.name}.csproj   Program.cs${currentProject.built ? '   bin/   obj/' : ''}`,
              tone: 'info',
            },
          ],
        },
      };
    }

    const projectNames = Object.keys(state.projects);
    return {
      nextState: { ...state, commandCount: state.commandCount + 1 },
      entry: {
        id,
        cwd: state.cwd,
        command: trimmed,
        lines:
          projectNames.length > 0
            ? [{ text: projectNames.map((n) => `${n}/`).join('   '), tone: 'info' }]
            : [{ text: '(empty workspace) — Run "dotnet new console -n MyApp" to start.', tone: 'muted' }],
      },
    };
  }

  if (lower === 'dotnet --version' || lower === 'dotnet -v') {
    return {
      nextState: { ...state, commandCount: state.commandCount + 1 },
      entry: {
        id,
        cwd: state.cwd,
        command: trimmed,
        lines: [{ text: '8.0.404', tone: 'success' }],
      },
    };
  }

  if (lower === 'dotnet --info') {
    return {
      nextState: { ...state, commandCount: state.commandCount + 1 },
      entry: {
        id,
        cwd: state.cwd,
        command: trimmed,
        lines: [
          { text: '.NET SDK:', tone: 'info' },
          { text: ' Version:           8.0.404', tone: 'default' },
          { text: ' Commit:            890f32e10e', tone: 'muted' },
          { text: ' Runtime Env:       Linux / x64 (Simulated Sandbox)', tone: 'muted' },
        ],
      },
    };
  }

  // dotnet new console -n <Name>
  const newConsoleMatch = normalized.match(/^dotnet\s+new\s+console(?:\s+(?:-n|--name)\s+([A-Za-z0-9_-]+))?$/i);
  if (newConsoleMatch) {
    const projectName = newConsoleMatch[1] || 'ConsoleApp1';
    const nextProjects = {
      ...state.projects,
      [projectName]: {
        name: projectName,
        built: false,
        programCode: `// See https://aka.ms/new-console-template for more information\nConsole.WriteLine("Hello, World!");`,
        output: 'Hello, World!',
      },
    };

    return {
      nextState: {
        ...state,
        projects: nextProjects,
        commandCount: state.commandCount + 1,
      },
      createdProject: true,
      entry: {
        id,
        cwd: state.cwd,
        command: trimmed,
        lines: [
          { text: 'The template "Console App" was created successfully.', tone: 'success' },
          { text: '', tone: 'default' },
          { text: 'Processing post-creation actions...', tone: 'muted' },
          { text: `Restoring /home/dev/csharp-workspace/${projectName}/${projectName}.csproj:`, tone: 'muted' },
          { text: 'Restore succeeded.', tone: 'success' },
          { text: `Next step: run "cd ${projectName}" then "dotnet run".`, tone: 'info' },
        ],
      },
    };
  }

  // cd commands
  if (lower.startsWith('cd ')) {
    const target = normalized.slice(3).trim().replace(/\/$/, '');
    if (target === '..' || target === '~' || target === '/') {
      return {
        nextState: { ...state, cwd: '~', commandCount: state.commandCount + 1 },
        entry: {
          id,
          cwd: state.cwd,
          command: trimmed,
          lines: [],
        },
      };
    }

    if (state.cwd === '~' && state.projects[target]) {
      return {
        nextState: {
          ...state,
          cwd: `~/${target}`,
          commandCount: state.commandCount + 1,
        },
        entry: {
          id,
          cwd: state.cwd,
          command: trimmed,
          lines: [],
        },
      };
    }

    return {
      nextState: { ...state, commandCount: state.commandCount + 1 },
      entry: {
        id,
        cwd: state.cwd,
        command: trimmed,
        lines: [
          { text: `cd: ${target}: No such project folder in ${state.cwd}.`, tone: 'error' },
          {
            text:
              Object.keys(state.projects).length === 0
                ? 'Hint: Create a project first with: dotnet new console -n MyApp'
                : `Hint: Try: cd ${Object.keys(state.projects)[0]}`,
            tone: 'warning',
          },
        ],
      },
    };
  }

  if (lower === 'cat program.cs' || lower === 'type program.cs') {
    const project = getCurrentProject(state);
    if (!project) {
      return {
        nextState: { ...state, commandCount: state.commandCount + 1 },
        entry: {
          id,
          cwd: state.cwd,
          command: trimmed,
          lines: [
            { text: 'Program.cs not found in root workspace.', tone: 'error' },
            { text: 'Hint: Move into your project folder first (e.g. cd MyApp).', tone: 'warning' },
          ],
        },
      };
    }

    return {
      nextState: { ...state, commandCount: state.commandCount + 1 },
      entry: {
        id,
        cwd: state.cwd,
        command: trimmed,
        lines: project.programCode.split('\n').map((line) => ({ text: line, tone: 'default' })),
      },
    };
  }

  if (lower === 'dotnet build') {
    const project = getCurrentProject(state);
    if (!project) {
      return {
        nextState: { ...state, commandCount: state.commandCount + 1 },
        entry: {
          id,
          cwd: state.cwd,
          command: trimmed,
          lines: [
            { text: 'MSBUILD : error MSB1003: Specify a project or solution file. The current working directory does not contain one.', tone: 'error' },
            {
              text:
                Object.keys(state.projects).length > 0
                  ? `Try: cd ${Object.keys(state.projects)[0]} && then run dotnet build`
                  : 'Try: dotnet new console -n MyApp',
              tone: 'warning',
            },
          ],
        },
      };
    }

    const updatedProjects = {
      ...state.projects,
      [project.name]: { ...project, built: true },
    };

    return {
      nextState: {
        ...state,
        projects: updatedProjects,
        commandCount: state.commandCount + 1,
      },
      entry: {
        id,
        cwd: state.cwd,
        command: trimmed,
        lines: [
          { text: 'MSBuild version 17.11.9+a69bbaaf5 for .NET', tone: 'muted' },
          { text: '  Determining projects to restore...', tone: 'muted' },
          { text: `  All projects are up-to-date for restore.`, tone: 'muted' },
          { text: `  ${project.name} -> /home/dev/csharp-workspace/${project.name}/bin/Debug/net8.0/${project.name}.dll`, tone: 'info' },
          { text: '', tone: 'default' },
          { text: 'Build succeeded.', tone: 'success' },
          { text: '    0 Warning(s)', tone: 'default' },
          { text: '    0 Error(s)', tone: 'default' },
        ],
      },
    };
  }

  if (lower === 'dotnet run') {
    const project = getCurrentProject(state);
    if (!project) {
      return {
        nextState: { ...state, commandCount: state.commandCount + 1 },
        entry: {
          id,
          cwd: state.cwd,
          command: trimmed,
          lines: [
            { text: "Couldn't find a project to run. Ensure a project exists in the current directory.", tone: 'error' },
            {
              text:
                Object.keys(state.projects).length > 0
                  ? `Try: cd ${Object.keys(state.projects)[0]} then dotnet run`
                  : 'Try: dotnet new console -n MyApp',
              tone: 'warning',
            },
          ],
        },
      };
    }

    const updatedProjects = {
      ...state.projects,
      [project.name]: { ...project, built: true },
    };

    return {
      nextState: {
        ...state,
        projects: updatedProjects,
        commandCount: state.commandCount + 1,
      },
      entry: {
        id,
        cwd: state.cwd,
        command: trimmed,
        lines: [
          { text: project.output, tone: 'success' },
        ],
      },
    };
  }

  if (lower === 'dotnet test') {
    const project = getCurrentProject(state);
    if (!project) {
      return {
        nextState: { ...state, commandCount: state.commandCount + 1 },
        entry: {
          id,
          cwd: state.cwd,
          command: trimmed,
          lines: [
            { text: 'MSBUILD : error MSB1003: Specify a project or solution file.', tone: 'error' },
            { text: 'Try: dotnet run (inside a project folder)', tone: 'warning' },
          ],
        },
      };
    }

    return {
      nextState: { ...state, commandCount: state.commandCount + 1 },
      entry: {
        id,
        cwd: state.cwd,
        command: trimmed,
        lines: [
          { text: `Starting test execution for ${project.name}...`, tone: 'muted' },
          { text: 'Passed!  - Failed: 0, Passed: 3, Skipped: 0, Total: 3, Duration: 18 ms', tone: 'success' },
        ],
      },
    };
  }

  const suggestion = suggestCommand(trimmed, state);
  return {
    nextState: { ...state, commandCount: state.commandCount + 1 },
    entry: {
      id,
      cwd: state.cwd,
      command: trimmed,
      lines: [
        { text: `Command not recognized: "${trimmed}"`, tone: 'error' },
        { text: `Try: ${suggestion}`, tone: 'warning' },
      ],
    },
  };
}
