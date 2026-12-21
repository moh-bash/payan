import type { AIProviderConfig } from '../../types';
import { getSavedAIApiKey } from '../../stores/useAppStore';

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIResult {
  ok: true;
  text: string;
}

export interface AIError {
  ok: false;
  error: string;
}

const DEFAULT_TIMEOUT_MS = 25000;

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function checkServerGeminiStatus(): Promise<{ configured: boolean; model?: string }> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { configured: false };
  }
  try {
    const res = await fetchWithTimeout('/api/gemini/status', { method: 'GET' }, 8000);
    if (!res.ok) return { configured: false };
    const data = await res.json();
    return {
      configured: Boolean(data?.configured),
      model: typeof data?.model === 'string' ? data.model : undefined,
    };
  } catch {
    return { configured: false };
  }
}

export async function callAIProvider(
  config: AIProviderConfig,
  messages: AIMessage[],
  options?: { jsonMode?: boolean; temperature?: number; timeoutMs?: number }
): Promise<AIResult | AIError> {
  if (!config.enabled) {
    return { ok: false, error: 'AI integration is disabled. Enable it in Settings.' };
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, error: 'You appear to be offline. AI features require an internet connection.' };
  }

  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  try {
    if (config.provider === 'gemini') {
      const model = config.model.trim() || 'gemini-helium';
      const res = await fetchWithTimeout(
        '/api/gemini/generate',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model,
            messages,
            jsonMode: Boolean(options?.jsonMode),
          }),
        },
        timeoutMs
      );

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const message =
          data && typeof data.error === 'string'
            ? data.error
            : `Gemini server error (HTTP ${res.status}).`;
        return { ok: false, error: message };
      }

      const text = data?.text;
      if (!text || typeof text !== 'string') {
        return { ok: false, error: 'Provider returned an empty response.' };
      }
      return { ok: true, text };
    }

    // Optional BYOK OpenAI-compatible adapter
    const apiKey = getSavedAIApiKey(config.persistLocally).trim();
    if (!apiKey) {
      return { ok: false, error: 'No API key found for this session. Add your key in Settings.' };
    }

    const endpoint = (config.endpoint.trim() || 'https://api.openai.com/v1/chat/completions').replace(/\/$/, '');
    const model = config.model.trim() || 'gpt-4o-mini';
    const res = await fetchWithTimeout(
      endpoint,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: options?.temperature ?? 0.6,
          ...(options?.jsonMode ? { response_format: { type: 'json_object' } } : {}),
        }),
      },
      timeoutMs
    );

    if (!res.ok) {
      if (res.status === 429) return { ok: false, error: 'Rate limit reached (HTTP 429). Please wait and retry.' };
      if (res.status === 401 || res.status === 403) {
        return { ok: false, error: 'Unauthorized (HTTP 401/403). Verify your API key.' };
      }
      return { ok: false, error: `Provider error (HTTP ${res.status}).` };
    }
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text || typeof text !== 'string') {
      return { ok: false, error: 'Provider returned an empty response.' };
    }
    return { ok: true, text };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        ok: false,
        error: 'The AI provider took too long to respond (request timed out). Please try again.',
      };
    }
    return {
      ok: false,
      error: 'Network or CORS error while contacting the AI provider. Please try again.',
    };
  }
}

export function extractJsonFromText(raw: string): unknown {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) {
    return JSON.parse(fenceMatch[1].trim());
  }
  try {
    return JSON.parse(trimmed);
  } catch {
    // Attempt to locate the outermost JSON object or array if surrounded by prose
    const firstObj = trimmed.indexOf('{');
    const lastObj = trimmed.lastIndexOf('}');
    if (firstObj !== -1 && lastObj > firstObj) {
      return JSON.parse(trimmed.slice(firstObj, lastObj + 1));
    }
    const firstArr = trimmed.indexOf('[');
    const lastArr = trimmed.lastIndexOf(']');
    if (firstArr !== -1 && lastArr > firstArr) {
      return JSON.parse(trimmed.slice(firstArr, lastArr + 1));
    }
    throw new SyntaxError('No valid JSON payload found in AI response.');
  }
}
