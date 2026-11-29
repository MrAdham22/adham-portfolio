import { describe, expect, it } from 'vitest';
import { en } from '../src/data/content/en';
import { parseChatRequest } from '../worker/src/domain/chat';
import { AllProvidersFailed, askWithFallback, type ChatProvider } from '../worker/src/domain/fallback';
import { DailyLimiter, type CounterStore } from '../worker/src/domain/limiter';
import { systemPrompt } from '../worker/src/domain/prompt';
import worker, { type Env } from '../worker/src/index';

describe('parseChatRequest', () => {
  it('accepts a valid request and trims text', () => {
    const r = parseChatRequest({ locale: 'en', turns: [{ role: 'user', text: '  hi  ' }], extra: 1 });
    expect(r).toEqual({ ok: true, value: { locale: 'en', turns: [{ role: 'user', text: 'hi' }] } });
  });
  it('rejects bad locales, roles and a conversation not ending with a question', () => {
    expect(parseChatRequest({ locale: 'fr', turns: [{ role: 'user', text: 'x' }] }).ok).toBe(false);
    expect(parseChatRequest({ locale: 'en', turns: [{ role: 'system', text: 'x' }] }).ok).toBe(false);
    expect(parseChatRequest({ locale: 'en', turns: [{ role: 'assistant', text: 'x' }] }).ok).toBe(false);
    expect(parseChatRequest(null).ok).toBe(false);
  });
  it('caps question length and number of turns', () => {
    const turns = Array.from({ length: 30 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', text: 'q'.repeat(800) }));
    turns.push({ role: 'user', text: 'last' });
    const r = parseChatRequest({ locale: 'ar', turns });
    expect(r.ok && r.value.turns.length).toBe(12);
    expect(r.ok && r.value.turns.every((t) => t.text.length <= 2000)).toBe(true);
  });
});

describe('askWithFallback', () => {
  const failing: ChatProvider = { name: 'a', chat: async () => { throw new Error('500'); } };
  const empty: ChatProvider = { name: 'b', chat: async () => '  ' };
  const good: ChatProvider = { name: 'c', chat: async () => 'answer' };
  it('returns the first good answer in order', async () => {
    expect(await askWithFallback([failing, empty, good], 's', [], 1000)).toEqual({ text: 'answer', provider: 'c' });
  });
  it('throws when every provider fails', async () => {
    await expect(askWithFallback([failing, empty], 's', [], 1000)).rejects.toBeInstanceOf(AllProvidersFailed);
  });
});

class MemoryStore implements CounterStore {
  map = new Map<string, string>();
  async get(k: string) { return this.map.get(k) ?? null; }
  async put(k: string, v: string) { this.map.set(k, v); }
}

describe('DailyLimiter', () => {
  it('allows the limit per day, per visitor, and never stores the IP', async () => {
    const store = new MemoryStore();
    const lim = new DailyLimiter(store, 2, 'salt');
    const day = new Date('2026-11-29T10:00:00Z');
    expect((await lim.take('1.2.3.4', day)).allowed).toBe(true);
    expect((await lim.take('1.2.3.4', day)).allowed).toBe(true);
    expect((await lim.take('1.2.3.4', day)).allowed).toBe(false);
    expect((await lim.take('5.6.7.8', day)).allowed).toBe(true);
    expect((await lim.take('1.2.3.4', new Date('2026-11-30T10:00:00Z'))).allowed).toBe(true);
    expect([...store.map.keys()].join()).not.toContain('1.2.3.4');
  });
});

describe('systemPrompt', () => {
  it('holds the facts and the guard rules', () => {
    const p = systemPrompt(en, 'ar');
    expect(p).toContain('NixUra');
    expect(p).toContain('Use ONLY the facts');
    expect(p).toContain('Answer in Arabic');
  });
});

describe('worker HTTP', () => {
  const env = (over: Partial<Env> = {}): Env => ({
    ALLOWED_ORIGINS: 'https://site.test',
    PROVIDER_ORDER: 'cloudflare',
    DAILY_LIMIT: '5',
    GEMINI_MODEL: 'g', GROQ_MODEL: 'q', OPENROUTER_MODEL: 'o', CF_MODEL: 'c',
    AI: { run: async () => ({ response: 'Adham builds Android apps.' }) },
    LIMITS: new MemoryStore(),
    ...over,
  });
  const req = (body: unknown, origin = 'https://site.test') =>
    new Request('https://w.test/chat', { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const good = { locale: 'en', turns: [{ role: 'user', text: 'Who is Adham?' }] };

  it('answers an allowed origin', async () => {
    const res = await worker.fetch(req(good), env());
    expect(res.status).toBe(200);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('https://site.test');
    expect(((await res.json()) as { text: string }).text).toContain('Android');
  });
  it('refuses other origins', async () => {
    expect((await worker.fetch(req(good, 'https://evil.test'), env())).status).toBe(403);
  });
  it('returns 400 for bad input and 429 over the limit', async () => {
    expect((await worker.fetch(req({ locale: 'en', turns: [] }), env())).status).toBe(400);
    const e = env({ DAILY_LIMIT: '1' });
    expect((await worker.fetch(req(good), e)).status).toBe(200);
    expect((await worker.fetch(req(good), e)).status).toBe(429);
  });
  it('returns 502 when every AI service fails', async () => {
    const res = await worker.fetch(req(good), env({ AI: { run: async () => { throw new Error('x'); } } }));
    expect(res.status).toBe(502);
  });
});
