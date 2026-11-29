import type { ChatTurn } from '../../../src/domain/ports';
import type { ChatProvider } from '../domain/fallback';

type Fetch = typeof fetch;
const MAX_TOKENS = 450;
const TEMPERATURE = 0.4;

async function postJson(http: Fetch, name: string, url: string, headers: Record<string, string>, body: unknown, timeoutMs: number) {
  const res = await http(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`${name} HTTP ${res.status}`);
  return res.json() as Promise<any>;
}

/** Google Gemini (AI Studio key, free tier). */
export function gemini(apiKey: string, model: string, http: Fetch = fetch): ChatProvider {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  return {
    name: 'gemini',
    async chat(system, turns, timeoutMs) {
      const json = await postJson(http, 'gemini', url, { 'x-goog-api-key': apiKey }, {
        systemInstruction: { parts: [{ text: system }] },
        contents: turns.map((t) => ({ role: t.role === 'assistant' ? 'model' : 'user', parts: [{ text: t.text }] })),
        generationConfig: { maxOutputTokens: MAX_TOKENS * 3, temperature: TEMPERATURE },
      }, timeoutMs);
      return (json?.candidates?.[0]?.content?.parts ?? []).filter((p: any) => !p?.thought).map((p: any) => p?.text ?? '').join('');
    },
  };
}

/** Any service with the OpenAI chat format (Groq, OpenRouter, Mistral). */
export function openAiCompatible(name: string, baseUrl: string, apiKey: string, model: string, http: Fetch = fetch): ChatProvider {
  return {
    name,
    async chat(system, turns, timeoutMs) {
      const json = await postJson(http, name, `${baseUrl}/chat/completions`, { Authorization: `Bearer ${apiKey}` }, {
        model,
        messages: [{ role: 'system', content: system }, ...turns.map((t) => ({ role: t.role, content: t.text }))],
        max_tokens: MAX_TOKENS,
        temperature: TEMPERATURE,
      }, timeoutMs);
      return json?.choices?.[0]?.message?.content ?? '';
    },
  };
}

export interface AiBinding {
  run(model: string, input: unknown): Promise<unknown>;
}

/** Cloudflare Workers AI (no key: billed to the Cloudflare account's free daily allowance). */
export function workersAi(ai: AiBinding, model: string): ChatProvider {
  return {
    name: 'cloudflare',
    async chat(system, turns: ChatTurn[]) {
      const out = (await ai.run(model, {
        messages: [{ role: 'system', content: system }, ...turns.map((t) => ({ role: t.role, content: t.text }))],
        max_tokens: MAX_TOKENS,
        temperature: TEMPERATURE,
      })) as { response?: unknown };
      return typeof out?.response === 'string' ? out.response : '';
    },
  };
}
