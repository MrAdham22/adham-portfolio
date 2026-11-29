# Project context

## Product

A portfolio for Adham Elgendy aimed at both employers (Android / mobile roles, local, remote or with relocation) and freelance clients. Goals: show real engineering (NixUra), show how he uses AI, and be easy to share on LinkedIn.

## Architecture

Clean Architecture adapted to a static site plus an edge API:

- **Domain** (`src/domain`): entities (`Portfolio`, `Project`, `Certificate`…), ports (`PortfolioRepository`, `AssistantGateway`), use cases (`featuredProject`, `knowledgeText`, `offlineAnswer`).
- **Data** (`src/data`): bilingual content behind `StaticPortfolioRepository`; assistant gateways: `HttpAssistantGateway` (Worker), `OfflineAssistantGateway` (content only), `FallbackAssistantGateway` (AI first, offline on any failure).
- **Presentation** (`src/presentation`): Astro components render static HTML; small client scripts add behaviour. The chat is MVVM: `AssistantViewModel` holds state and rules, `assistantView` renders it.
- **Worker** (`worker/`): validates input, applies a daily limit, builds the system prompt from the same content, tries AI services in order.

### Assistant flow

Browser → `POST /chat {locale, turns}` → Worker: CORS allowlist → 16 KB body cap → validation (roles, lengths, ≤12 turns, last turn is the question) → daily limit (KV, salted IP hash, 20/day default) → Gemini → Groq → Cloudflare Workers AI → OpenRouter → `{text}`. Any failure or 429 → the site answers offline from the content and says so.

## Decisions

| Date | Decision |
|---|---|
| 2026-11-29 | Separate repository from NixUra; hosting on Cloudflare Pages (`adham-elgendy.pages.dev`), no custom domain for now |
| 2026-11-29 | One 3D hero scene (phone + particle orb), not three scenes or a 3D avatar: lighter on phones, the real photo goes in About |
| 2026-11-29 | AI helper on a new, separate Worker (not NixUra's), free AI services only |
| 2026-11-29 | Site CV is a copy without the phone number; email is adhamelgendydev@gmail.com |
| 2026-11-29 | Dark default with light option; EN/AR switch; "bold but professional" motion |
| 2026-11-29 | Node upgraded to 22.23.5 on the dev machine so the site can use Astro 7 |
| 2026-11-29 | Performance budget: Lighthouse mobile ≥ 95; 3D starts on interaction or idle; lights instead of an environment map; CSS inlined |
| 2026-11-29 | Security headers via Cloudflare Pages `_headers` (CSP, nosniff, no framing); CI on GitHub Actions |
