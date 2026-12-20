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

export async function callAIProvider(
  config: AIProviderConfig,
  messages: AIMessage[],
  options?: { jsonMode?: boolean; temperature?: number }
): Promise<AIResult | AIError> {
  if (!config.enabled) {
    return { ok: false, error: 'AI integration is disabled. Enable it in Settings.' };
  }
  const apiKey = getSavedAIApiKey(config.persistLocally).trim();
  if (!apiKey) {
    return { ok: false, error: 'No API key found for this session. Add your key in Settings.' };
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, error: 'You appear to be offline. AI features require an internet connection.' };
  }

  try {
    if (config.provider === 'gemini') {
      const model = config.model.trim() || 'gemini-2.0-flash';
      const systemMsg = messages.find((m) => m.role === 'system')?.content;
      const contents = messages
        .filter((m) => m.role !== 'system')
        .map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        }));

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const body: Record<string, unknown> = {
        contents,
        generationConfig: {
          temperature: options?.temperature ?? 0.6,
          ...(options?.jsonMode ? { responseMimeType: 'application/json' } : {}),
        },
      };
      if (systemMsg) {
        body.systemInstruction = { parts: [{ text: systemMsg }] };
      }

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        if (res.status === 429) return { ok: false, error: 'Rate limit reached (HTTP 429). Please wait and try again.' };
        if (res.status === 401 || res.status === 403) return { ok: false, error: 'Authentication failed. Check your API key and model permissions.' };
        return { ok: false, error: `Gemini API error (HTTP ${res.status}). Check your model name and key.` };
      }
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text || typeof text !== 'string') {
        return { ok: false, error: 'Provider returned an empty response.' };
      }
      return { ok: true, text };
    }

    // OpenAI-compatible adapter
    const endpoint = (config.endpoint.trim() || 'https://api.openai.com/v1/chat/completions').replace(/\/$/, '');
    const model = config.model.trim() || 'gpt-4o-mini';
    const res = await fetch(endpoint, {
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
    });

    if (!res.ok) {
      if (res.status === 429) return { ok: false, error: 'Rate limit reached (HTTP 429).' };
      if (res.status === 401 || res.status === 403) return { ok: false, error: 'Unauthorized (HTTP 401/403). Verify your API key.' };
      return { ok: false, error: `Provider error (HTTP ${res.status}).` };
    }
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text || typeof text !== 'string') {
      return { ok: false, error: 'Provider returned an empty response.' };
    }
    return { ok: true, text };
  } catch {
    return {
      ok: false,
      error: 'Network or CORS error. Many AI providers block direct browser requests; try a browser-compatible endpoint or Gemini API.',
    };
  }
}

export function extractJsonFromText(raw: string): unknown {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  return JSON.parse(candidate);
}
