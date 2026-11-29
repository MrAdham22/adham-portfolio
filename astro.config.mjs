import { defineConfig } from 'astro/config';

// Static site: every page is plain HTML at build time; JavaScript only ships for the
// interactive islands (3D hero, theme/language controls, the AI assistant).
// Hosted on Cloudflare Pages as plain files (no adapter needed).
export default defineConfig({
  site: 'https://adham-elgendy.pages.dev',
  output: 'static',
  trailingSlash: 'ignore',
  // One small page: inline the CSS so there is no render-blocking stylesheet request.
  build: { inlineStylesheets: 'always' },
  vite: {
    build: { chunkSizeWarningLimit: 700 },
  },
});
