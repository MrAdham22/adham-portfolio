import { describe, expect, it } from 'vitest';
import { en } from '../src/data/content/en';
import { FallbackAssistantGateway, LimitReached, OfflineAssistantGateway } from '../src/data/assistantGateways';
import type { AssistantGateway } from '../src/domain/ports';
import { AssistantViewModel } from '../src/presentation/assistant/AssistantViewModel';

const ok: AssistantGateway = { ask: async () => ({ text: 'from AI', source: 'ai' }) };
const down: AssistantGateway = { ask: async () => { throw new Error('down'); } };
const limited: AssistantGateway = { ask: async () => { throw new LimitReached(); } };
const offline = new OfflineAssistantGateway(en);
const q = [{ role: 'user' as const, text: 'How can I contact him?' }];

describe('FallbackAssistantGateway', () => {
  it('uses the AI when it answers', async () => {
    expect(await new FallbackAssistantGateway(ok, offline).ask(q, 'en')).toEqual({ text: 'from AI', source: 'ai' });
  });
  it('falls back offline when the AI fails', async () => {
    const r = await new FallbackAssistantGateway(down, offline).ask(q, 'en');
    expect(r.source).toBe('offline');
    expect(r.text).toContain('adhamelgendydev@gmail.com');
  });
  it('marks answers given because of the daily limit', async () => {
    expect((await new FallbackAssistantGateway(limited, offline).ask(q, 'en')).source).toBe('limit');
  });
  it('works with no AI configured', async () => {
    expect((await new FallbackAssistantGateway(null, offline).ask(q, 'en')).source).toBe('offline');
  });
});

describe('AssistantViewModel', () => {
  it('starts with the greeting and sends only real turns', async () => {
    let seen: unknown;
    const spy: AssistantGateway = { ask: async (h) => { seen = h; return { text: 'hi', source: 'ai' }; } };
    const vm = new AssistantViewModel(spy, 'en', 'Hello!');
    await vm.send('  What is NixUra?  ');
    expect(seen).toEqual([{ role: 'user', text: 'What is NixUra?' }]);
    expect(vm.snapshot.messages.map((m) => m.text)).toEqual(['Hello!', 'What is NixUra?', 'hi']);
    expect(vm.snapshot.pending).toBe(false);
  });

  it('ignores empty input and a second question while one is pending', async () => {
    let calls = 0;
    let release!: () => void;
    const slow: AssistantGateway = { ask: () => { calls++; return new Promise((r) => { release = () => r({ text: 'x', source: 'ai' }); }); } };
    const vm = new AssistantViewModel(slow, 'en', 'Hello!');
    await vm.send('   ');
    const first = vm.send('one');
    await vm.send('two');
    release();
    await first;
    expect(calls).toBe(1);
  });

  it('caps question length', async () => {
    let seen = '';
    const spy: AssistantGateway = { ask: async (h) => { seen = h[0].text; return { text: 'ok', source: 'ai' }; } };
    await new AssistantViewModel(spy, 'en', 'Hi').send('a'.repeat(900));
    expect(seen).toHaveLength(500);
  });
});

import { assistantUrl, DEFAULT_ASSISTANT_URL } from '../src/data/config';

describe('assistantUrl', () => {
  it('uses the deployed Worker by default, an override when given, and nothing when turned off', () => {
    expect(assistantUrl(undefined)).toBe(DEFAULT_ASSISTANT_URL);
    expect(assistantUrl('  ')).toBe(DEFAULT_ASSISTANT_URL);
    expect(assistantUrl('https://example.test/chat')).toBe('https://example.test/chat');
    expect(assistantUrl('off')).toBe('');
  });
});
