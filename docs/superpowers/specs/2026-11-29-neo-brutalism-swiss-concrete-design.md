# Hostmagic — Swiss Concrete Ledger Design Specification

**Date:** 2026-11-29  
**Direction:** Swiss Concrete Ledger (*Concrete Signal* aesthetic movement)  
**Status:** Approved via interactive visual companion v3

## 1. Intent & Why

Transform every visual surface of Hostmagic from its former IBM Carbon / glowing purple-blue identity into a cohesive **Swiss Concrete Ledger** neo-brutalist system: zero rounded SaaS fluff, zero gradients, zero backdrop-blur glass, and zero resting drop shadows—replacing ornament with strict architectural grid geometry, heavy typographic contrast, and high-signal International Vermilion status markers.

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Unify all Hostmagic visual touchpoints under one coherent design system: [DESIGN.md](../../../DESIGN.md), [src/core/dashboard-template.ts](../../../src/core/dashboard-template.ts), [src/core/proxy.ts](../../../src/core/proxy.ts), [src/core/pwa-assets.ts](../../../src/core/pwa-assets.ts), CLI banners (`src/commands/start.ts`, `src/commands/run.ts`), brand artwork (`hostmagic-logo.png`, `magichost.webp`, `src/core/logo-base64.ts`), and [README.md](../../../README.md).
- Default to **Light Mode** (`#f4f3ee` warm concrete stone ground, `#ffffff` crisp ledger surface, `#66665f` architectural borders) with full parity in **Dark Mode** (`#2a2a2a` concrete slate ground, `#0b0b0a` matte basalt surface, `#161616` structural borders).
- Preserve 100% of existing API endpoints, JS handlers, DOM IDs, and test assertions in `test/proxy.test.ts`.

### Non-Goals
- Changing proxy routing behavior, OAuth bridge mechanics, process management, or CLI command semantics.
- Migrating away from zero-build inline HTML/CSS/JS templates (`dashboard-template.ts` and `proxy.ts`).

### Anti-Goals
- Soft rounded glassmorphism, blurred pill toasts, gradient backgrounds/buttons, resting box-shadows, neon-on-navy dark surfaces, or placeholder metrics.

## 3. Approaches Considered

1. **A. Concrete Signal (High-Voltage Neo-Brutalism):** Thick `2.5px` ink borders, `4px 4px 0` hard offset drop shadows with click-press physics, Acid Volt (`#d9ff00`) + Cobalt (`#1a4dff`). Trades away shadow-free restraint.
2. **B. Swiss Concrete Ledger (Selected):** Shadow-free architectural grid on `#f4f3ee` / `#ffffff` (Light, `#66665f` borders) and `#2a2a2a` / `#0b0b0a` (Dark, `#161616` borders), `Schibsted Grotesk` + `IBM Plex Mono`, and International Vermilion (`#d93200`) reserved strictly for the monolith mark, live port/gateway indicator, and urgent CTAs. Chosen because it delivers unmistakable brutalist structure while passing `design-taste-frontend` restraint and high-density legibility.
3. **C. Dark Voltage Rack:** Pitch-dark default with chalk-white borders and lime offset shadows. Rejected as dark-first and heavier than a print-ledger aesthetic.

## 4. Visual System & Surface Architecture

- **Typography:** `Schibsted Grotesk` (400, 500, 600, 700, 800; `font-variant-numeric: tabular-nums`) for all headings, labels, buttons, and numeric counts; `IBM Plex Mono` (400, 500, 600, 700) strictly for `.test` hostnames, `:port` tokens, paths, CLI snippets, and terminal log output.
- **Border Radius:** `0px` globally across frames, buttons, inputs, cards, modals, badges, and toast slabs (circles only for tiny live status indicators if needed, or crisp square dots).
- **Light Mode Tokens (`[data-theme="light"]`, default):** Ground `#f4f3ee`, Surface `#ffffff`, Surface Alt `#ebe9e1`, Ink `#0a0a0a`, Secondary `#4a4a45`, Muted `#66665f`, Border Strong `#66665f`, Border Rule `#d3d0c5`, Accent `#d93200`, Primary CTA `#0a0a0a` (`#ffffff` ink).
- **Dark Mode Tokens (`[data-theme="dark"]`):** Ground `#2a2a2a`, Surface `#0b0b0a`, Surface Alt `#111110`, Control `#121211`, Ink `#f4f3ee`, Secondary `#c2c0b6`, Muted `#9f9c92`, Border Strong `#161616`, Border Rule `#161616`, Hover Border `#2c2c29`, Accent `#d93200`, Primary CTA `#f4f3ee` (`#0a0a0a` ink).
- **Dashboard (`dashboard-template.ts`):**
  - Outer 2px ledger frame holding masthead (`H` monolith mark + `Hostmagic` `h1` + `hostmagic.settings` chip + `Dark`/`Light` switcher + `Start on Boot` square switch + action buttons), 4-column divided KPI strip (`Domains`, `Running`, `Gateway`, `OAuth Bridge`), toolbar (`Projects & Services`, `Expand / Collapse All`, boxed search), collapsible project ledger rows with 5px customizable left accent bar + clean vector icon + right-aligned tabular port cells, standalone custom routes frame, crisp 2px-bordered modals, and sharp rectangular ledger toast notices (preserving `window.sileo` API).
- **Gateway Auxiliary Pages (`proxy.ts`):**
  - `renderNotFoundHtml`: Light/dark theme-aware Swiss Concrete card (`localStorage.getItem('hostmagic_theme') || 'light'`), Vermilion `H` mark, status tag (`Route Inactive` / `Host Not Found`), prominent `.test` domain header, full-width primary/secondary action buttons, and 2px-bordered 2-column IDE/terminal grid.
  - `503 Service Starting` & `OAuth Bridge Redirect`: Matching Swiss Concrete HTML cards with zero gradients or emojis.
- **Brand Artwork (`canvas-design`):**
  - `hostmagic-logo.png` (`1600x840`): Museum-poster Swiss Concrete composition on `#f4f3ee` with `#66665f` architectural dividers, International Vermilion `H` signal monolith, systematic routing calibration marks, and `Schibsted Grotesk` 800 wordmark.
  - `magichost.webp` (`512x512`) & `src/core/logo-base64.ts`: Square Vermilion `H` monolith icon legible from 16px favicon to 512px PWA icon.
- **CLI & Docs:**
  - `src/commands/start.ts` & `src/commands/run.ts`: Sharp crisp monochrome/vermilion architectural terminal boxes replacing magenta/emoji chrome.
  - `src/core/pwa-assets.ts`, `DESIGN.md`, and `README.md` updated to reflect the Swiss Concrete Ledger system.

## 5. Verification Plan

- Run `design-taste-frontend` `lint.mjs --app` and `inspect.mjs --app` on rendered Light and Dark HTML snapshots across `1440px`, `768px`, and `390px` viewports and inspect screenshots visually.
- Visually inspect `hostmagic-logo.png` and `magichost.webp`.
- Run `npm run typecheck`, `npm run build`, and `npm test` after all edits.
