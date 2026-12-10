import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  buildAiTutorUserPrompt,
  parseAiTutorResponse,
  validateAiTutorPayload,
} from './src/utils/aiAssistant.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GEMINI_MODEL = 'gemini-4-hydrogen';

const SYSTEM_INSTRUCTION = [
  'You are a friendly, precise C# and .NET programming tutor inside an interactive learning app.',
  'Audience: beginners learning C# step by step.',
  'Always respond with concise, accurate, beginner-friendly explanations.',
  'When suggesting C# code fixes or examples in suggestedCode, provide clean runnable C# top-level statements or standard classes/methods compatible with Console.WriteLine, avoiding unsupported external NuGet packages.',
  'Keep summary to 1-2 clear sentences, explanation focused (2-5 short sentences or numbered points), and issuesOrTips to 1-4 actionable bullets.',
  'Only populate suggestedCode when a concrete fix or improved example genuinely helps the student.',
].join(' ');

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractFriendlyMessage(rawMessage: string): string {
  try {
    const parsed = JSON.parse(rawMessage) as { error?: { message?: string } };
    if (parsed?.error?.message) {
      return parsed.error.message;
    }
  } catch {
    // Not raw JSON
  }
  return rawMessage;
}

function classifyGeminiError(err: unknown): {
  status: number;
  message: string;
  retryable: boolean;
} {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const friendly = extractFriendlyMessage(rawMessage);
  const lower = rawMessage.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'Gemini API key is invalid or unauthorized. Please check Settings > Secrets.',
      retryable: false,
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'AI tutor rate limit or quota reached. Please wait a moment and try again.',
      retryable: true,
    };
  }
  if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
    return {
      status: 503,
      message: 'Gemini AI model is temporarily busy due to high demand. Please retry in a moment.',
      retryable: true,
    };
  }
  if (lower.includes('404') || lower.includes('not_found')) {
    return {
      status: 502,
      message: `Requested Gemini model (${GEMINI_MODEL}) was unavailable.`,
      retryable: false,
    };
  }
  return {
    status: 500,
    message: friendly || 'Failed to generate AI C# review response.',
    retryable: false,
  };
}

async function generateTutorContentWithRetry(ai: GoogleGenAI, prompt: string) {
  const delays = [600, 1400];
  let lastError: unknown;

  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      return await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: '1-2 sentence direct verdict, answer, or error root cause.',
              },
              explanation: {
                type: Type.STRING,
                description: 'Clear beginner-friendly walkthrough or explanation.',
              },
              issuesOrTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '1 to 4 specific code review findings, debugging clues, or tips.',
              },
              suggestedCode: {
                type: Type.STRING,
                description: 'Optional complete corrected or improved runnable C# code.',
              },
              nextStepHint: {
                type: Type.STRING,
                description: 'Short actionable next step for the student.',
              },
            },
            required: ['summary', 'explanation', 'issuesOrTips', 'nextStepHint'],
          },
        },
      });
    } catch (err) {
      lastError = err;
      const classified = classifyGeminiError(err);
      if (!classified.retryable || attempt === delays.length) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/ai/csharp-tutor', async (req: Request, res: Response) => {
    const validation = validateAiTutorPayload(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const prompt = buildAiTutorUserPrompt(validation.data);

    try {
      const response = await generateTutorContentWithRetry(ai, prompt);
      const structured = parseAiTutorResponse(response.text ?? '');
      res.json(structured);
    } catch (err) {
      const classified = classifyGeminiError(err);
      res.status(classified.status).json({ error: classified.message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`C# Master server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
