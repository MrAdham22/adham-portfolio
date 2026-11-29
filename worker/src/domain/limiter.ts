/** Key-value storage the limiter needs (Cloudflare KV in production, a Map in tests). */
export interface CounterStore {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
}

/**
 * Daily question limit per visitor. The visitor is identified by a salted SHA-256 hash of their IP
 * and the date, so no raw IP address is ever stored. KV is eventually consistent, so the limit is
 * approximate (a few extra questions can slip through); that is fine for abuse protection.
 */
export class DailyLimiter {
  constructor(private readonly store: CounterStore, private readonly limit: number, private readonly salt: string) {}

  async take(ip: string, now = new Date()): Promise<{ allowed: boolean; remaining: number }> {
    const day = now.toISOString().slice(0, 10);
    const key = `q:${day}:${await sha256(`${this.salt}|${day}|${ip}`)}`;
    const used = Number((await this.store.get(key)) ?? '0') || 0;
    if (used >= this.limit) return { allowed: false, remaining: 0 };
    await this.store.put(key, String(used + 1), { expirationTtl: 60 * 60 * 26 });
    return { allowed: true, remaining: this.limit - used - 1 };
  }
}

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}
