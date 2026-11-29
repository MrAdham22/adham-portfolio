import type { ChatTurn } from '../../../src/domain/ports';

export interface ChatProvider {
  name: string;
  chat(system: string, turns: ChatTurn[], timeoutMs: number): Promise<string>;
}

export class AllProvidersFailed extends Error {
  constructor(readonly failures: string[]) {
    super(`all AI providers failed: ${failures.join('; ')}`);
  }
}

/** Tries each provider in order and returns the first good answer (the NixUra coach pattern). */
export async function askWithFallback(
  providers: ChatProvider[],
  system: string,
  turns: ChatTurn[],
  timeoutMs: number,
): Promise<{ text: string; provider: string }> {
  const failures: string[] = [];
  for (const p of providers) {
    try {
      const text = (await p.chat(system, turns, timeoutMs)).trim();
      if (text) return { text, provider: p.name };
      failures.push(`${p.name}: empty`);
    } catch (e) {
      failures.push(`${p.name}: ${e instanceof Error ? e.message : 'error'}`);
    }
  }
  throw new AllProvidersFailed(failures);
}
