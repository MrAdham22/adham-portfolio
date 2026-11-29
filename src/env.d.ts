/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Assistant Worker endpoint, e.g. https://adham-portfolio-assistant.<account>.workers.dev/chat. Empty = offline assistant. */
  readonly PUBLIC_ASSISTANT_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
