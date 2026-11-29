# Design system: Night into Dawn

Shared with NixUra. Tokens live in `src/presentation/styles/global.css`.

## Colour

| Token | Dark | Light |
|---|---|---|
| `--bg` | `#15132b` | `#fbf5f2` |
| `--bg-2` | `#1d1a39` (navy) | `#f4e9e6` |
| `--ink` / `--ink-2` / `--muted` | `#f7eeec` / `#cdbccb` / `#9d8ca3` | `#1d1a39` / `#463a57` / `#6c5d72` |
| `--accent` | `#f39f5a` (dawn) | `#b9542d` (darker for contrast) |
| `--grad` | rose `#ae445a` → dawn `#f39f5a` | same |
| glows | wine `#862549`, plum `#451952` | dawn and blush, soft |

Green `--ok` is used only for "open to work" and "coming soon" states.

## Type

Display: Space Grotesk (tight tracking, 0.92 line height on the hero name). Body: Inter. Labels: JetBrains Mono, uppercase, tracked. Arabic: IBM Plex Sans Arabic everywhere, no tracking, taller line height. Fluid sizes `--step--1` … `--step-5` with `clamp()`.

## Screen sizes

Phones (≤600), tablets (≤960), laptops, and big monitors. Short laptop screens (≤860 px tall) size the hero by height so it fits on the first screen. From 1600 px wide the layout is 1360 px; from 2200 px wide it is 1560 px with type scaled to 118.75%.

## Components

Pill buttons (`.btn-primary` gradient, `.btn-ghost` glass), glass cards (`.card`, 18px radius; 28px for feature panels), chips, eyebrows with a leading rule, phone frames for screenshots, 44px minimum touch targets.

## Motion

- The hero enters once on load (staggered rise). The headline and intro only rise (never start invisible, for LCP). No fade-in on scroll.
- Hover: buttons lift 2px and press on click, linked cards lift 2px, underlines draw, the NixUra phone fan opens.
- Scroll: the Journey line fills with scroll and lights each step (text never fades, for readability). "Inside the app" pins and slides its row sideways with the scroll (1 px down = 1 px sideways, RTL slides the other way). Those are the only scroll-linked effects.
- Background: a constellation (owner's choice from four live options, 2026-11-29). Dots in dawn colours, links under 110 px, lines to the cursor under 170 px, a gentle push away within 120 px, slight drift with scroll. Fine pointers only; 60/30 fps; darker colours in light mode.
- Loops: the hero 3D, the data-flow diagram pulses (4 s), floating tags, the fallback-chain pulse (3 s), the tech strip (pause button). All stop under `prefers-reduced-motion`.
- 3D: starts on first interaction or ~3.5 s after load, ≤60 fps, stops off screen and in background tabs, pixel ratio ≤1.75 (≤1.5 on small screens), fewer particles on phones.
