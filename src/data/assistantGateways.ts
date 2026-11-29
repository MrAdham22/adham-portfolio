import type { Locale, Portfolio } from '../domain/models';
import { CHAT_LIMITS, type AssistantGateway, type AssistantReply, type ChatTurn } from '../domain/ports';
import { offlineAnswer } from '../domain/usecases';

/** Answers from the portfolio content only; never touches the network. */
export class OfflineAssistantGateway implements AssistantGateway {
  constructor(private readonly portfolio: Portfolio) {}

  async ask(history: ChatTurn[]): Promise<AssistantReply> {
    const last = [...history].reverse().find((t) => t.role === 'user');
    return { text: offlineAnswer(last?.text ?? '', this.portfolio), source: 'offline' };
  }
}

/** Calls the assistant Worker. Throws on any failure so the caller can fall back. */
export class HttpAssistantGateway implements AssistantGateway {
  constructor(private readonly url: string, private readonly timeoutMs = 20_000) {}

  async ask(history: ChatTurn[], locale: Locale): Promise<AssistantReply> {
    const res = await fetch(this.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale, turns: history.slice(-CHAT_LIMITS.maxTurns) }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    if (res.status === 429) throw new LimitReached();
    if (!res.ok) throw new Error(`assistant ${res.status}`);
    const json = (await res.json()) as { text?: unknown };
    if (typeof json.text !== 'string' || !json.text.trim()) throw new Error('assistant: empty answer');
    return { text: json.text, source: 'ai' };
  }
}

export class LimitReached extends Error {}

/**
 * Tries the AI first and falls back to the offline answer on any failure, so a visitor
 * always gets a useful reply (the same "never goes dark" idea as NixUra's coach).
 */
export class FallbackAssistantGateway implements AssistantGateway {
  constructor(private readonly primary: AssistantGateway | null, private readonly offline: AssistantGateway) {}

  async ask(history: ChatTurn[], locale: Locale): Promise<AssistantReply> {
    if (this.primary) {
      try {
        return await this.primary.ask(history, locale);
      } catch (e) {
        const reply = await this.offline.ask(history, locale);
        return e instanceof LimitReached ? { ...reply, source: 'limit' } : reply;
      }
    }
    return this.offline.ask(history, locale);
  }
}
