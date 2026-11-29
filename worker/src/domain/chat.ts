import type { Locale } from '../../../src/domain/models';
import { CHAT_LIMITS, type ChatTurn } from '../../../src/domain/ports';

export interface ChatRequest {
  locale: Locale;
  turns: ChatTurn[];
}

export type Parsed = { ok: true; value: ChatRequest } | { ok: false; error: string };

/**
 * Validates a visitor's request. Nothing from the browser is trusted: unknown fields are dropped,
 * text is trimmed and capped, and the conversation must end with the visitor's question.
 */
export function parseChatRequest(body: unknown): Parsed {
  if (typeof body !== 'object' || body === null) return { ok: false, error: 'body must be an object' };
  const { locale, turns } = body as Record<string, unknown>;
  if (locale !== 'en' && locale !== 'ar') return { ok: false, error: 'locale must be en or ar' };
  if (!Array.isArray(turns) || turns.length === 0) return { ok: false, error: 'turns must be a non-empty array' };

  const clean: ChatTurn[] = [];
  for (const t of turns.slice(-CHAT_LIMITS.maxTurns)) {
    if (typeof t !== 'object' || t === null) return { ok: false, error: 'bad turn' };
    const { role, text } = t as Record<string, unknown>;
    if ((role !== 'user' && role !== 'assistant') || typeof text !== 'string') return { ok: false, error: 'bad turn' };
    const trimmed = text.trim().slice(0, role === 'user' ? CHAT_LIMITS.maxQuestionChars : 2000);
    if (trimmed) clean.push({ role, text: trimmed });
  }
  if (clean.length === 0 || clean[clean.length - 1].role !== 'user') return { ok: false, error: 'last turn must be the question' };
  return { ok: true, value: { locale, turns: clean } };
}
