# Adham Elgendy · Portfolio

Personal portfolio of Adham Elgendy, Android developer (Kotlin, Jetpack Compose, Kotlin Multiplatform), in English and Arabic.

## Features (built)

| Feature | Notes |
|---|---|
| 3D hero | A three.js phone cycling real NixUra screens inside a dawn-coloured particle cloud that never crosses the phone; follows the pointer; three highlight tags (AI coach + voice notes, 850+ unit tests, Android + iOS one codebase); static phone until it loads or if WebGL is off |
| English / Arabic | `/` and `/ar/`, full right-to-left layout, Arabic font (IBM Plex Sans Arabic), `hreflang` links |
| Dark / light theme | Dark default, follows the system the first time, choice saved; no flash on load |
| NixUra case study | Story, six highlights, clean-architecture diagram, AI fallback-chain diagram, live data-flow diagram (tap → ViewModel → Repository → Room, Flow back to the screen, Room ⇄ SyncEngine ⇄ Firestore) |
| Inside the app | Full-width row of 11 real NixUra screens (big phones sized to the screen height; the top bar steps aside while it is pinned) that slides sideways as you scroll down (the section pins while it slides); swipeable row without the script or under reduced motion |
| More projects | Autimate (Best Capstone award), E-Commerce KMP, course apps, with GitHub links |
| AI in my work | Four ways AI is used in Adham's work |
| Skills, journey, certificates | Grouped skills, a work/education timeline whose line fills as you scroll (steps light up when reached), certificates and awards |
| Constellation background | Faint dots across the whole page that link up, draw lines to the cursor and drift away from it; mouse/trackpad only, off under reduced motion, starts after first paint, 60 fps while moving and 30 fps at rest, stops in background tabs |
| Contact | Email (copy button), LinkedIn, GitHub, CV download (phone number removed) |
| AI assistant | Real AI chat that answers from the portfolio content, through the deployed Worker `adham-portfolio-assistant` (Gemini → Groq → Cloudflare Workers AI → OpenRouter; services without a key are skipped). 20 questions per visitor per day; if the AI is down or over the limit it answers offline from the content |
| Share preview | Open Graph image `public/og.png` (1200×627) for LinkedIn, WhatsApp, X; JSON-LD `Person` |
| Production basics | Security headers and cache rules (`public/_headers`), `robots.txt`, `sitemap.xml` with hreflang, bilingual 404 page |
| Quality gate | GitHub Actions CI runs tests, type checks and the build on every push (`.github/workflows/ci.yml`) |
| Speed | Lighthouse 100/100/100/100 on mobile and desktop (local production build, 2026-11-29) |

**Planned / not done:** custom domain, credential links for certificates (waiting for the links), Gemini/Groq keys on the Worker (it runs on Cloudflare Workers AI until then).

## Stack

Astro 7.4 (static output) · TypeScript · three.js 0.187 · plain CSS with design tokens · Fontsource fonts (Space Grotesk, Inter, JetBrains Mono, IBM Plex Sans Arabic) · Vitest 5 · Cloudflare Workers + Wrangler 4 (assistant) · Node ≥ 22.23.

## Commands

```bash
npm install
npm run dev            # http://localhost:4321
npm run build          # static site in dist/
npm test               # unit tests
npm run check          # type check
npm run verify         # everything CI runs: tests, type checks (site + Worker), build
npx tsc -p worker      # type check the Worker
node tools/optimize-images.mjs   # assets-src/*.png -> public/img/*.webp (portrait background removed)
node tools/make-og.mjs           # rebuild public/og.png
```

**Live:** https://adham-elgendy.nixura-notion-worker.workers.dev (Cloudflare Workers static assets; the `@astrojs/cloudflare` adapter and the root `wrangler.jsonc` were added by `wrangler` on the first deploy, the site is still fully static).

```bash
npm run deploy             # build the site and deploy it
npm run deploy:assistant   # deploy the AI Worker (worker/wrangler.jsonc)
```

AI assistant Worker (deploy only with the owner's OK):

```bash
cd worker
npx wrangler kv namespace create LIMITS      # paste the id into wrangler.jsonc
npx wrangler secret put GEMINI_API_KEY       # also GROQ_API_KEY, OPENROUTER_API_KEY (optional), LIMIT_SALT
npx wrangler deploy
```

The site uses the deployed Worker by default (`src/data/config.ts`); `PUBLIC_ASSISTANT_URL` overrides it (`off` = offline answers only).

## Structure

```
src/
  domain/         models, ports, use cases (pure TS)
  data/           content (en, ar, shared), repository, assistant gateways
  presentation/   components, i18n strings, scripts (header, hero 3D), assistant (MVVM), styles
  layouts/ pages/ Astro shell and routes (/ and /ar/)
worker/           AI assistant Worker (domain/, data/, index.ts)
tests/            Vitest tests
tools/            image and share-card generators
assets-src/       source images (not shipped)
public/           shipped images, CV, favicon, og.png
```
