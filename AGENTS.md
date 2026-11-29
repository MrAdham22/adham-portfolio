# Adham Elgendy Portfolio: Agent Instructions

Personal portfolio website for Adham Elgendy (Android developer, Alexandria, Egypt), in **English and Arabic**, dark theme by default with a light option, a 3D hero (a phone showing NixUra inside a particle orb) and an AI assistant that answers visitors from the portfolio content. Palette and visual language come from NixUra ("Night into Dawn"). Never put AI or assistant names in commits, PRs, code or docs (owner rule).

## Read these first

| File | Role |
|------|------|
| [docs/DEVELOPMENT_STATUS.md](docs/DEVELOPMENT_STATUS.md) | **Start here:** what is done, verified vs unverified, what is left |
| [docs/PROJECT_CONTEXT.md](docs/PROJECT_CONTEXT.md) | Architecture, decisions with dates |
| [README.md](README.md) | Features, stack, commands, structure |
| [DESIGN.md](DESIGN.md) | Tokens, type, components, motion and performance rules |

## Architecture (mandatory)

- `src/domain`: pure TypeScript. Entities (`models.ts`), ports (`ports.ts`: `PortfolioRepository`, `AssistantGateway`, `CHAT_LIMITS`), use cases (`usecases.ts`). No Astro, DOM or network.
- `src/data`: content (`content/en.ts`, `content/ar.ts`, `content/shared.ts`), `StaticPortfolioRepository`, assistant gateways (HTTP, offline, fallback).
- `src/presentation`: Astro components, UI strings (`i18n/ui.ts`), client scripts, the assistant (MVVM: `AssistantViewModel` + `assistantView`), global CSS.
- `worker/`: Cloudflare Worker for the AI assistant. `domain/` (validation, prompt, fallback, daily limit) and `data/` (AI clients). It imports the **same** content from `src/`, so the AI can only say what the page says.
- One fact lives in one place: portfolio facts go in `src/data/content/*`, interface words in `src/presentation/i18n/ui.ts`.

## Rules

- **Both languages in the same change.** Every content or UI string gets its Arabic version; `tests/domain.test.ts` fails if ids or keys differ. Use logical CSS (`inset-inline-*`, `margin-inline-*`), never left/right, and mirror directional icons.
- **Never publish the phone number.** The site CV is `public/Adham-Elgendy-CV.pdf` (phone removed). A test fails if a phone number appears in content.
- **Performance (measured, keep it):** Lighthouse mobile 100. Only ~4 KB JS loads with the page. three.js starts on the first interaction or ~3.5 s after load, never during first paint; weak devices and save-data keep the static phone. No reflection environments (PMREM) or physical materials in the 3D: they blocked slow phones for seconds. The hero headline and intro never start at opacity 0 (it delays LCP). Re-run Lighthouse after any hero or 3D change. Every looping animation respects `prefers-reduced-motion`; the moving tech strip has a pause button.
- **AI assistant:** keys only as Worker secrets; free services only (Gemini, Groq, Cloudflare Workers AI, OpenRouter, the owner's rule from NixUra); the site never sends names or emails to the AI; daily limit per visitor with a salted IP hash (no raw IPs stored). Deploying the Worker or changing secrets needs the owner's OK.
- Don't change major dependency versions silently. Astro 7 needs Node ≥ 22.23 (machine upgraded to 22.23.5 on 2026-11-29 with the owner's OK).

## Testing & verification

- `npm run verify` runs everything CI runs.
- `npm test` (vitest: domain, assistant view-model and gateways, Worker validation/limiter/fallback/HTTP).
- `npm run check` (types), `npm run build`, `npx tsc -p worker` (Worker types), `cd worker && npx wrangler deploy --dry-run`.
- Look at the page in a browser at 1440, 768 and 375 wide, in English and Arabic, dark and light, before claiming UI work is done. Never claim a check passed unless it ran.

## Git

Conventional Commits, no secrets (`.dev.vars`, `.env` are ignored), no force-push, no AI attribution lines. Update `docs/DEVELOPMENT_STATUS.md` with every change (docs auto-update rule).
