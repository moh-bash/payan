import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const DEFAULT_GEMINI_MODEL = 'gemini-helium';

const ALLOWED_GEMINI_MODELS = new Set([
  'gemini-helium',
  'gemini-4-hydrogen',
  'gemini-3.5-flash-lite',
  'gemini-4-neon',
  'gemini-4-carbon',
  'gemini-4-argon',
]);

function resolveSafeModel(requested?: string): string {
  const trimmed = requested?.trim();
  if (!trimmed) return DEFAULT_GEMINI_MODEL;
  if (ALLOWED_GEMINI_MODELS.has(trimmed)) return trimmed;
  // Route deprecated or unrecognized names to the default text model
  return DEFAULT_GEMINI_MODEL;
}

const MessageSchema = z.object({
  role: z.enum(['system', 'user', 'assistant']),
  content: z.string().min(1).max(20000),
});

const GenerateRequestSchema = z.object({
  model: z.string().max(120).optional(),
  messages: z.array(MessageSchema).min(1).max(40),
  jsonMode: z.boolean().optional(),
});

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function extractUpstreamError(err: unknown): { status: number; message: string } {
  const fallback = { status: 500, message: 'Failed to generate response from Gemini API.' };
  if (!err || typeof err !== 'object') return fallback;

  const anyErr = err as { status?: number; code?: number; message?: string };
  const status =
    typeof anyErr.status === 'number' && anyErr.status >= 400 && anyErr.status < 600
      ? anyErr.status
      : typeof anyErr.code === 'number' && anyErr.code >= 400 && anyErr.code < 600
        ? anyErr.code
        : 500;
  const rawMessage = typeof anyErr.message === 'string' ? anyErr.message : '';

  if (status === 429 || /RESOURCE_EXHAUSTED|quota|rate/i.test(rawMessage)) {
    return {
      status: 429,
      message: 'Rate limit or quota reached. Please wait a moment and try again.',
    };
  }
  if (status === 401 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(rawMessage)) {
    return {
      status: 403,
      message: 'Gemini API authentication failed. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (status === 404 || /NOT_FOUND/i.test(rawMessage)) {
    return {
      status: 404,
      message: 'The requested Gemini model was not found.',
    };
  }
  if (status === 400) {
    return {
      status: 400,
      message: 'Invalid request sent to Gemini API.',
    };
  }
  return fallback;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/gemini/status', (_req: Request, res: Response) => {
    const configured = Boolean(process.env.GEMINI_API_KEY?.trim());
    res.json({ configured, model: DEFAULT_GEMINI_MODEL });
  });

  app.post('/api/gemini/generate', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API is not configured on the server. Set GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const parsed = GenerateRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const { messages, jsonMode } = parsed.data;
    const model = resolveSafeModel(parsed.data.model);

    const systemParts = messages
      .filter((m) => m.role === 'system')
      .map((m) => m.content.trim())
      .filter(Boolean);
    const systemInstruction = systemParts.length ? systemParts.join('\n\n') : undefined;

    const conversation = messages.filter((m) => m.role !== 'system');
    if (conversation.length === 0) {
      res.status(400).json({ error: 'At least one user message is required.' });
      return;
    }

    const input =
      conversation.length === 1 && conversation[0].role === 'user'
        ? conversation[0].content
        : conversation.map((m) =>
            m.role === 'assistant'
              ? { type: 'model_output' as const, content: [{ type: 'text' as const, text: m.content }] }
              : { type: 'user_input' as const, content: [{ type: 'text' as const, text: m.content }] }
          );

    try {
      const interaction = await ai.interactions.create({
        model,
        input,
        ...(systemInstruction ? { system_instruction: systemInstruction } : {}),
        ...(jsonMode
          ? {
              response_format: {
                type: 'text',
                mime_type: 'application/json',
              },
            }
          : {}),
        store: false,
      });

      const text = interaction.output_text;
      if (!text || typeof text !== 'string') {
        res.status(502).json({ error: 'Gemini returned an empty response.' });
        return;
      }

      res.json({ text, model });
    } catch (err) {
      const mapped = extractUpstreamError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.use((req: Request, res: Response, next) => {
        if (req.method !== 'GET' || req.path.startsWith('/api/')) {
          next();
          return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, HOST, () => {
    console.log(`Bayān server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
