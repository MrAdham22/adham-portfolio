import type { Locale } from '../../domain/models';
import { CHAT_LIMITS, type AnswerSource, type AssistantGateway, type ChatTurn } from '../../domain/ports';

export interface Message extends ChatTurn {
  id: number;
  source?: AnswerSource;
}

export interface AssistantState {
  open: boolean;
  pending: boolean;
  messages: Message[];
}

type Listener = (s: AssistantState) => void;

/** Holds the chat state and the rules for sending; the view only renders what it is given. */
export class AssistantViewModel {
  private state: AssistantState = { open: false, pending: false, messages: [] };
  private listeners = new Set<Listener>();
  private nextId = 1;

  constructor(private readonly gateway: AssistantGateway, private readonly locale: Locale, greeting: string) {
    this.state.messages.push({ id: this.nextId++, role: 'assistant', text: greeting });
  }

  get snapshot(): AssistantState {
    return this.state;
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn(this.state);
    return () => this.listeners.delete(fn);
  }

  setOpen(open: boolean): void {
    this.update({ open });
  }

  /** Sends a question. Ignores empty input and new questions while one is pending. */
  async send(raw: string): Promise<void> {
    const text = raw.trim().slice(0, CHAT_LIMITS.maxQuestionChars);
    if (!text || this.state.pending) return;
    const user: Message = { id: this.nextId++, role: 'user', text };
    this.update({ pending: true, messages: [...this.state.messages, user] });

    // The greeting is UI, not conversation: only real turns go to the gateway.
    const history: ChatTurn[] = this.state.messages.slice(1).map(({ role, text: t }) => ({ role, text: t }));
    const reply = await this.gateway.ask(history, this.locale);
    this.update({
      pending: false,
      messages: [...this.state.messages, { id: this.nextId++, role: 'assistant', text: reply.text, source: reply.source }],
    });
  }

  private update(patch: Partial<AssistantState>): void {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((fn) => fn(this.state));
  }
}
