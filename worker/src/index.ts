/**
 * Portfolio assistant Worker: POST /chat { locale, turns } -> { text }.
 *
 * Layers: domain/ (validation, prompt, fallback order, daily limit: pure logic, tested)
 *         data/   (AI service clients)
 *         this file (HTTP: CORS, size limit, wiring; the composition root).
 * Keys live only here as Worker secrets; the browser never sees them.
 */
import { portfolioRepository } from '../../src/data/staticPortfolioRepository';
import { parseChatRequest } from './domain/chat';
import { AllProvidersFailed, askWithFallback, type ChatProvider } from './domain/fallback';
import { DailyLimiter, type CounterStore } from './domain/limiter';
import { systemPrompt } from './domain/prompt';
import { gemini, openAiCompatible, workersAi, type AiBinding } from './data/providers';

export interface Env {
  /** Comma-separated origins allowed to call the Worker, e.g. "https://adham-elgendy.pages.dev,http://localhost:4321". */
  ALLOWED_ORIGINS: string;
  /** Order to try the AI services in. A service without its key is skipped. */
  PROVIDER_ORDER: string;
  DAILY_LIMIT: string;
  LIMIT_SALT?: string;
  GEMINI_MODEL: string;
  GROQ_MODEL: string;
  OPENROUTER_MODEL: string;
  CF_MODEL: string;
  GEMINI_API_KEY?: string;
  GROQ_API_KEY?: string;
  OPENROUTER_API_KEY?: string;
  AI?: AiBinding;
  LIMITS: CounterStore;
}

const MAX_BODY_BYTES = 16_000;
const PROVIDER_TIMEOUT_MS = 12_000;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') ?? '';
    const allowed = env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean);
    const cors = allowed.includes(origin)
      ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' }
      : ({} as Record<string, string>);
    const json = (status: number, body: unknown) =>
      new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors } });

    const url = new URL(request.url);
    if (url.pathname !== '/chat') return json(404, { error: 'not found' });
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: { ...cors, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' },
      });
    }
    if (request.method !== 'POST') return json(405, { error: 'method not allowed' });
    if (!cors['Access-Control-Allow-Origin']) return json(403, { error: 'origin not allowed' });

    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return json(413, { error: 'too large' });
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return json(400, { error: 'invalid JSON' }); }
    const parsed = parseChatRequest(body);
    if (!parsed.ok) return json(400, { error: parsed.error });

    const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
    const limiter = new DailyLimiter(env.LIMITS, Number(env.DAILY_LIMIT) || 20, env.LIMIT_SALT ?? 'portfolio');
    const quota = await limiter.take(ip);
    if (!quota.allowed) return json(429, { error: 'daily limit reached' });

    const { locale, turns } = parsed.value;
    try {
      const answer = await askWithFallback(providers(env), systemPrompt(portfolioRepository.get(locale), locale), turns, PROVIDER_TIMEOUT_MS);
      return json(200, { text: answer.text, remaining: quota.remaining });
    } catch (e) {
      if (e instanceof AllProvidersFailed) console.warn(e.message);
      return json(502, { error: 'assistant unavailable' });
    }
  },
};

/** Builds the providers in PROVIDER_ORDER, skipping any without a key. Free services only. */
function providers(env: Env): ChatProvider[] {
  const make: Record<string, () => ChatProvider | null> = {
    gemini: () => (env.GEMINI_API_KEY ? gemini(env.GEMINI_API_KEY, env.GEMINI_MODEL) : null),
    groq: () => (env.GROQ_API_KEY ? openAiCompatible('groq', 'https://api.groq.com/openai/v1', env.GROQ_API_KEY, env.GROQ_MODEL) : null),
    openrouter: () => (env.OPENROUTER_API_KEY ? openAiCompatible('openrouter', 'https://openrouter.ai/api/v1', env.OPENROUTER_API_KEY, env.OPENROUTER_MODEL) : null),
    cloudflare: () => (env.AI ? workersAi(env.AI, env.CF_MODEL) : null),
  };
  return env.PROVIDER_ORDER.split(',')
    .map((n) => make[n.trim()]?.() ?? null)
    .filter((p): p is ChatProvider => p !== null);
}
