import type { Locale, Portfolio } from './models';

/** Where portfolio content comes from. Today: static files; later it could be a CMS without touching the UI. */
export interface PortfolioRepository {
  get(locale: Locale): Portfolio;
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

/** How an answer was produced, so the UI can say so honestly. */
export type AnswerSource = 'ai' | 'offline' | 'limit';

export interface AssistantReply {
  text: string;
  source: AnswerSource;
}

/** Answers visitors' questions about the portfolio. */
export interface AssistantGateway {
  ask(history: ChatTurn[], locale: Locale): Promise<AssistantReply>;
}

/** Limits shared by the site and the Worker, so both sides agree. */
export const CHAT_LIMITS = {
  maxQuestionChars: 500,
  maxTurns: 12,
} as const;
