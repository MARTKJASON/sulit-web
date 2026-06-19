/**
 * Thin Groq client (server-only). Groq exposes an OpenAI-compatible Chat
 * Completions API, so we call it with plain fetch — no SDK dependency.
 * The API key stays server-side; never import this from a Client Component.
 */
import 'server-only';

const ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'llama-3.3-70b-versatile';

export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string };

/** Thrown when GROQ_API_KEY is absent — lets callers show a "not configured" hint. */
export class GroqNotConfiguredError extends Error {
  constructor() {
    super('GROQ_API_KEY is not set.');
    this.name = 'GroqNotConfiguredError';
  }
}

/**
 * Run a chat completion. When `json` is true, requests JSON mode and the model
 * is expected to return a single JSON object string. Returns the raw content.
 */
export async function chatComplete(
  messages: ChatMessage[],
  opts: { json?: boolean; temperature?: number } = {},
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new GroqNotConfiguredError();

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || DEFAULT_MODEL,
      messages,
      temperature: opts.temperature ?? 0.4,
      ...(opts.json ? { response_format: { type: 'json_object' } } : {}),
    }),
    // Groq is fast; cap the wait so the UI never hangs.
    signal: AbortSignal.timeout(20_000),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Groq request failed (${res.status}): ${detail.slice(0, 200)}`);
  }

  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('Groq returned an empty response.');
  return content;
}
