# Development status

## NixUra screenshots refreshed (2026-12-14)

- All 21 NixUra screens in `assets-src/nixura/` replaced with NixUra's newest set (`docs/screenshots/` on NixUra master, taken 2026-12-13 on version 1.3; welcome and widgets are still the November pictures there). WebP files rebuilt with `node tools/optimize-images.mjs`; the portrait output was left unchanged. Same screens, same order, same sizes.
- Unit-test count changed from 850+ to 1,000+ (owner's figure, 2026-12-14) in the stats row, hero tag and NixUra highlight, English and Arabic.
- Checked: 40 tests pass, `astro check` 0 errors, build passes, built pages carry the new count and images. Not looked at in a browser (none available in this session).

## Moved to adham-elgendy.pages.dev (2026-11-29)

- Owner chose `adham-elgendy.pages.dev` (the workers.dev address carried the account name `nixura-notion-worker`). Current wrangler delegates Pages commands to Workers; the classic Pages project was created once with `wrangler pages project create --force` (only needed that one time), and the site is deployed with `wrangler pages deploy` (`npm run deploy`).
- Removed the Workers-only setup (`@astrojs/cloudflare`, the Worker `wrangler.jsonc`, `public/.assetsignore`); root `wrangler.jsonc` is now the Pages config. Site address, sitemap, robots and share tags use the pages.dev URL; the AI Worker allows it.
- Old Worker copy `adham-elgendy` (at the `nixura-notion-worker` workers.dev address) deleted on the owner's OK; that address now returns 404 and its origin was removed from the AI Worker's `ALLOWED_ORIGINS` (the AI Worker was redeployed; requests from the old origin get `origin not allowed`).
- **Checked live:** all pages 200, 404 page, headers, canonical/og:image, AI answers from the new origin (curl and on the page), no console errors.

## Site live (2026-11-29)

- *(Superseded: the site moved to adham-elgendy.pages.dev and this Worker copy was deleted.)* First went live at the `adham-elgendy` workers.dev address (owner asked to make it live). `wrangler pages project create` did not create a classic Pages project: the current wrangler auto-configured the repo for Cloudflare Workers static assets (added `@astrojs/cloudflare`, root `wrangler.jsonc`, `public/.assetsignore`, scripts) and deployed it. Kept, with the worker name set to `adham-elgendy` so redeploys update the same site.
- Site address switched to that URL everywhere (Astro `site`, canonical/Open Graph, sitemap, robots) and added to the AI Worker's `ALLOWED_ORIGINS`.
- The build now leaves `.wrangler/deploy/config.json`, so the AI Worker deploys with `--config worker/wrangler.jsonc` (`npm run deploy:assistant`).
- CSP `font-src` now allows `data:` (small font subsets are inlined by the build and were blocked).
- **Checked live:** `/`, `/ar/`, CV, share image, sitemap 200, unknown page 404; security headers present; canonical and og:image point to the live URL; the chat answered in English (curl from the live origin) and in Arabic on the live `/ar/` page with real AI. No auto-deploy on push yet (would need a GitHub Action with a Cloudflare API token).
- **Open:** the `nixura-notion-worker` part of the address comes from the account's workers.dev subdomain; a custom domain or a classic Pages project (`adham-elgendy.pages.dev`) would read better (owner to decide).

## AI assistant deployed (2026-11-29)

- Worker `adham-portfolio-assistant` deployed with the owner's OK: `https://adham-portfolio-assistant.nixura-notion-worker.workers.dev/chat`. KV namespace `LIMITS` created (id in `worker/wrangler.jsonc`, not secret). Allowed origins: `adham-elgendy.pages.dev`, `localhost:4321`, `localhost:4400`.
- No API keys yet: Gemini, Groq and OpenRouter are skipped, so answers come from **Cloudflare Workers AI** (no key needed). Checked live: an English question got an accurate answer from the portfolio facts; an Arabic question got a correct Arabic answer; a request from another website got 403. The chat on the page answered a two-part question through the Worker (no offline note).
- The site uses the deployed Worker by default (`src/data/config.ts`, `assistantUrl`, tested); `PUBLIC_ASSISTANT_URL` overrides it.
- **Next (owner):** add free Gemini and Groq keys with `npx wrangler secret put` (better English and Arabic). If the Pages project gets a different name than `adham-elgendy`, add its address to `ALLOWED_ORIGINS` and redeploy.

## Where we are now (2026-11-29)

The site is built and runs locally in English and Arabic, dark and light. Code is on GitHub (public): https://github.com/MrAdham22/adham-portfolio. First CI run passed (tests, type checks, build). Not deployed yet (no Cloudflare Pages project, no Worker).

### Verified (run in this session)

- `npm run build`: passes (2 pages). Only ~4 KB gzipped JavaScript loads with the page; three.js (~135 KB gzipped) loads after idle.
- `npm test`: 26 tests pass (content parity EN/AR, no phone number, use cases, assistant fallback and view-model, Worker validation, limiter, fallback order, HTTP status codes).
- `npm run check`: 0 errors. `npx tsc -p worker`: 0 errors. `wrangler deploy --dry-run`: bundles.
- Looked at in the browser at 1440×900, 768×1024 and 375×812; English and Arabic; dark and light; mobile menu; offline assistant answers; no console errors.
- CV copy: phone number removed by real redaction (text no longer in the PDF).

### Senior review pass (2026-11-29)

Measured first, then fixed. Lighthouse, mobile, local production build (`astro preview`):

| | Before | After (2 runs) |
|---|---|---|
| Performance | 50 | **100** |
| Largest Contentful Paint | 5.8 s | 1.2 s |
| Total Blocking Time | 2,940 ms | 0 ms |
| Accessibility / Best practices / SEO | 100 / 100 / 100 | 100 / 100 / 100 |

Desktop after: 100 in all four categories for `/` and `/ar/` (LCP 0.5 s / 0.6 s).

Causes and fixes: the 3D scene built a reflection environment and physical-material shaders in one long task → three lights + standard material, startup split across frames, shaders compiled before the first frame, and the scene now starts on first interaction or ~3.5 s after load (checked: live 1.45 s after a pointer move; live after idle with no input). Headline faded in from opacity 0 → it only rises now. Render-blocking CSS → inlined. 600 px screenshots on phones → 300 px variants via `srcset`. Logo and language link names did not match visible text → fixed. Added `_headers` (CSP, cache), `robots.txt`, `sitemap.xml`, 404 page, CI workflow, typed env, `.nvmrc`, `npm run verify`.

### Pinned screen gallery (2026-11-29)

Round 3 (owner): screens reordered to follow the app (welcome, home, quit, quit details, build, prayer details, events, coach, Arabic home, light theme, widgets, settings); Settings added (12 screens); the Arabic list uses Arabic screenshots where they exist (home, quit, build, events, coach, settings). Then (owner chose demo data on the emulator): backed up the Pixel 9 emulator's NixUra data, loaded English demo data into a copy of its Room v10 database, captured the quit-milestones screen and the current widgets (event countdown, quit counter, prayer, water), and restored the original data from the backup. 13 screens now. Round 4: the prayer widget widened to the water widget's size and the widgets retaken; an event details screen added (the event edit screen, Trip to Dahab; notifications were allowed only during the capture so the 'notifications are off' box does not show, then revoked). 14 screens. Emulator data restored again from a fresh backup. Round 5: support-after-a-slip screen added after the milestones (15 screens); the widgets retaken after fixing a NixUra bug found here (widgets planned with the landscape height on Pixel-style launchers, NixUra PR #35), so the prayer widget shows its five prayers like on the owner's phone.

Round 2 (owner: 1.3x bigger, two more screens): heading moved into the row as its first card, the top bar slides away while the gallery is pinned, phones sized by full screen height. Measured: 375 px at 1440×900 (1.31x), 317 px at 1366×768 (1.3x), 323 px at 375×812 (1.27x, phone width limit); all fit fully on screen. 11 screens (added welcome and prayer detail). Images now start loading when the gallery is near (a phone showed blank for a moment before). Lighthouse mobile 99/100/100/100, CLS 0.

"Inside the app" moved out of the case-study card into `ScreenGallery.astro`: full width, phones about 15% bigger (286 px at 1440×900, up to 360 px), 9 real screenshots (added quit detail, light theme, widgets). Scrolling down slides the row (`scripts/pinnedGallery.ts`, `pinnedProgress` in `domain/timeline.ts`, 3 tests). Checked at 1440×900 (starts at the left margin, ends exactly at the right margin) and 375×812 Arabic (slides right-to-left, no sideways overflow). Lighthouse mobile 100/100/100/100, CLS 0. 39 tests pass.

### Constellation background (2026-11-29)

Owner picked option 2 from `demos/cursor-options.html`. Built as `scripts/constellation.ts` (renderer) and `scripts/constellationModel.ts` (math, 6 tests). Lighthouse desktop after: 100/100/100/100, TBT 0 ms. 36 tests pass. First version was invisible: `body` had its own background, which paints over fixed layers at z-index -1 (this also hid the ambient grid since the start). Fixed by moving the page colour to `<html>` only; confirmed visible in a headless Chrome screenshot. 3D hero particles are now round (soft disc texture instead of square points). The cloud looked square because the canvas edges cut it: the canvas is now 1.2x the stage (camera 1.2x further, same phone size) with a circular edge fade; the centre glow is about 60% weaker (owner request). That first squeezed the phone sideways (the global `canvas { max-width: 100% }` capped the width but not the height); fixed with `max-width: none` on the hero canvas and checked in a close-up screenshot. Lesson: check aspect ratio in a close-up after changing a canvas size.

### Owner feedback round 2 (2026-11-29)

- Particles crossed the phone: the cloud was a rotating 3D shell. Now dots in front of the phone exist only outside a circle larger than the phone, and the cloud spins around the camera axis, so the space in front of the phone stays clear (checked in the browser).
- Hero tags are now the owner's picks (content `heroTags`, EN/AR): AI coach + voice notes, 850+ unit tests, Android + iOS one codebase. Moved to the corners so they never cover the phone. The numbers row under the name shows the other stats (`Stat.hero`).
- Test count: 850 `@Test` functions counted in NixUra `shared/src` on master `fa2158b` (103 files); the site says 850+. Counted, not run. The CV PDF still says 460+ and should be updated.
- Data diagram reworded in plain language (EN/AR); the return line now ends in an arrowhead at the first box.
- Cursor ring removed (owner). Glow kept until the owner picks an effect; live options in `demos/cursor-options.html` (not shipped).

### Owner feedback round (2026-11-29)

- Assistant button covered the footer icons at the bottom: footer bottom padding now clears it (checked: links end at 796 px, button starts at 822 px, 1440×900).
- The g and y of the gradient name were cut off: `background-clip: text` only paints inside the box; extra bottom padding fixes it (checked in a screenshot).
- Journey line now fills with scroll and lights each step (`domain/timeline.ts`, 4 tests; `scripts/timelineProgress.ts`). First version faded unreached cards to 35% and Lighthouse accessibility fell to 97 (contrast); text now never fades.
- New live data-flow diagram under NixUra (`DataFlowDiagram.astro`), EN/AR, stacks on phones. Facts taken from NixUra's PROJECT_CONTEXT (Room v10 source of truth, Flow, SyncEngine, Firestore, newest edit wins, soft deletes).
- Cursor follower (`scripts/cursor.ts`): checked that it appears and grows over a button with a mouse pointer.
- After: Lighthouse 100/100/100/100 mobile and desktop, and mobile `/ar/`. 30 tests pass.

### Laptop and desktop pass (2026-11-29)

Checked with real-size headless Chrome screenshots and measurements at 1024×768, 1280×720, 1366×768, 1440×900, 1536×864, 1920×1080 and 2560×1440.

- 1280×720: the hero was too tall (facts row cut off, scroll cue on top of it). Fix: on screens 860 px tall or less, the name, intro and facts size by screen height too. Now the whole hero fits at every size above, with no sideways scroll.
- 1920 and 2560 wide: content sat in a narrow 1200 px column. Fix: layout widens to 1360 px from 1600 px wide, and to 1560 px with slightly larger type from 2200 px wide.
- Keyboard: the skip link is the first Tab stop; every control shows an orange focus ring.

### Fixed during the build

- Assistant panel and suggestions showed on load (`display` beat `hidden`): global `[hidden] { display: none !important }`.
- Icon state classes were scoped and never applied: moved to global CSS.
- Mobile menu was trapped inside the header (a `backdrop-filter` parent makes `position: fixed` relative to it): menu moved outside `<header>`.
- Arabic tech strip slid off screen (RTL overflow goes left): RTL uses its own keyframes.
- NixUra phone fan too large on tablets: capped width.

### Unverified / not done

- **AI Worker not deployed** (needs the owner's OK, a KV namespace and API keys). Until then the assistant answers offline.
- Not tested on a real phone or in Safari/Firefox. Lighthouse numbers are from a local build, not the live URL. `_headers` only take effect on Cloudflare Pages (not checked live).
- Certificate credential links missing (cards say "Credential on request").
- No Cloudflare Pages project yet.

## Next steps

1. Owner: send certificate credential links or images.
2. With the owner's OK: connect Cloudflare Pages to the GitHub repo (build `npm run build`, output `dist`, Node 22.23+).
3. With the owner's OK: deploy the Worker (README), set `PUBLIC_ASSISTANT_URL`, add the Pages URL to `ALLOWED_ORIGINS`.
4. Run Lighthouse on the live URL; test on the owner's phone.
5. Add the link to LinkedIn (Contact info website, Featured section, launch post).

## Risks

- Free AI tiers can rate-limit; the offline fallback covers it.
- KV daily limits are approximate (eventual consistency); fine for abuse protection.
