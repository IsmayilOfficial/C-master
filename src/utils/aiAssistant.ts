export type AiAssistMode = 'review' | 'explain' | 'debug' | 'ask';

export interface AiConversationTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface AiTutorRequest {
  mode: AiAssistMode;
  lessonId: number;
  lessonTitle: string;
  lessonSummary: string;
  starterCode: string;
  userCode: string;
  consoleOutput?: string | null;
  compilationError?: string | null;
  question?: string;
  history?: AiConversationTurn[];
}

export interface AiTutorResponse {
  summary: string;
  explanation: string;
  issuesOrTips: string[];
  suggestedCode?: string;
  nextStepHint: string;
}

const VALID_MODES: ReadonlySet<string> = new Set(['review', 'explain', 'debug', 'ask']);

function clampText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function validateAiTutorPayload(
  rawBody: unknown
): { ok: true; data: AiTutorRequest } | { ok: false; error: string } {
  if (!rawBody || typeof rawBody !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const body = rawBody as Record<string, unknown>;
  const mode = typeof body.mode === 'string' && VALID_MODES.has(body.mode)
    ? (body.mode as AiAssistMode)
    : null;
  if (!mode) {
    return { ok: false, error: 'Invalid mode. Expected review, explain, debug, or ask.' };
  }

  const lessonId = Number(body.lessonId);
  if (!Number.isInteger(lessonId) || lessonId < 1 || lessonId > 100) {
    return { ok: false, error: 'Valid lessonId is required.' };
  }

  const lessonTitle = clampText(body.lessonTitle, 160);
  if (!lessonTitle) {
    return { ok: false, error: 'lessonTitle is required.' };
  }

  const userCode = clampText(body.userCode, 8000);
  const starterCode = clampText(body.starterCode, 8000);
  const question = clampText(body.question, 1000);

  if (mode === 'ask' && !question) {
    return { ok: false, error: 'Please enter a question for the C# assistant.' };
  }
  if (!userCode && !starterCode && !question) {
    return { ok: false, error: 'Provide C# code or a question to analyze.' };
  }

  const history: AiConversationTurn[] = Array.isArray(body.history)
    ? body.history
        .filter(
          (item): item is { role: unknown; text: unknown } =>
            Boolean(item) && typeof item === 'object'
        )
        .slice(-6)
        .map((item) => ({
          role: (item.role === 'assistant' ? 'assistant' : 'user') as 'user' | 'assistant',
          text: clampText(item.text, 600),
        }))
        .filter((item) => item.text.length > 0)
    : [];

  return {
    ok: true,
    data: {
      mode,
      lessonId,
      lessonTitle,
      lessonSummary: clampText(body.lessonSummary, 400),
      starterCode,
      userCode,
      consoleOutput: clampText(body.consoleOutput, 1500) || null,
      compilationError: clampText(body.compilationError, 1000) || null,
      question: question || undefined,
      history,
    },
  };
}

export function buildAiTutorUserPrompt(req: AiTutorRequest): string {
  const modeDirective: Record<AiAssistMode, string> = {
    review:
      'Review the student code compared to the lesson goal and starter code. Highlight strengths, bugs, style tips, and any improvements.',
    explain:
      'Explain clearly what the current C# code does line by line for a complete beginner, connecting it to the lesson topic.',
    debug:
      'Diagnose the exact compilation or runtime error in the student code, explain why it happened in plain English, and provide the corrected runnable C# code in suggestedCode.',
    ask:
      'Answer the student question clearly using the current lesson and C# code as context.',
  };

  const parts: string[] = [
    `Task Mode: ${req.mode.toUpperCase()} — ${modeDirective[req.mode]}`,
    `Lesson ${req.lessonId}: ${req.lessonTitle}`,
  ];

  if (req.lessonSummary) {
    parts.push(`Lesson Summary: ${req.lessonSummary}`);
  }
  if (req.starterCode) {
    parts.push(`Starter Lesson Code:\n\`\`\`csharp\n${req.starterCode}\n\`\`\``);
  }
  if (req.userCode) {
    parts.push(`Student's Current Editor Code:\n\`\`\`csharp\n${req.userCode}\n\`\`\``);
  }
  if (req.compilationError) {
    parts.push(`Compilation / Runtime Error Observed:\n${req.compilationError}`);
  } else if (req.consoleOutput) {
    parts.push(`Recent Console Output:\n${req.consoleOutput}`);
  }
  if (req.history && req.history.length > 0) {
    const formattedHistory = req.history
      .map((turn) => `${turn.role === 'user' ? 'Student' : 'Tutor'}: ${turn.text}`)
      .join('\n');
    parts.push(`Recent Conversation Context:\n${formattedHistory}`);
  }
  if (req.question) {
    parts.push(`Student Question: ${req.question}`);
  }

  return parts.join('\n\n');
}

export function parseAiTutorResponse(rawText: string): AiTutorResponse {
  const trimmed = rawText.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  const parsed = JSON.parse(unfenced) as Partial<AiTutorResponse>;
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    typeof parsed.summary !== 'string' ||
    typeof parsed.explanation !== 'string'
  ) {
    throw new Error('Malformed AI response payload.');
  }

  const tips = Array.isArray(parsed.issuesOrTips)
    ? parsed.issuesOrTips
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .slice(0, 5)
    : [];

  const suggestedCode =
    typeof parsed.suggestedCode === 'string' && parsed.suggestedCode.trim().length > 0
      ? parsed.suggestedCode.trim()
      : undefined;

  return {
    summary: parsed.summary.trim(),
    explanation: parsed.explanation.trim(),
    issuesOrTips: tips,
    suggestedCode,
    nextStepHint:
      typeof parsed.nextStepHint === 'string' && parsed.nextStepHint.trim().length > 0
        ? parsed.nextStepHint.trim()
        : 'Try editing the code above and clicking "Try it" to verify the output.',
  };
}
