/** Public settings of the site. Nothing here is secret: the AI keys live only on the Worker. */

/** The assistant Worker (worker/). Override with PUBLIC_ASSISTANT_URL; set it to "off" to use offline answers only. */
export const DEFAULT_ASSISTANT_URL = 'https://adham-portfolio-assistant.nixura-notion-worker.workers.dev/chat';

export function assistantUrl(fromEnv: string | undefined): string {
  const v = (fromEnv ?? '').trim();
  if (v.toLowerCase() === 'off') return '';
  return v || DEFAULT_ASSISTANT_URL;
}
