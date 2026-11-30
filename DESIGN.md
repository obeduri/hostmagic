# Concrete Signal — Hostmagic Swiss Neo-Brutalist Design System

## 1. Visual Philosophy: Concrete Signal

**Concrete Signal** treats a developer routing plane as an architectural ledger printed on warm mineral paper and obsidian slate. Nothing floats in space, nothing blurs behind frosted panes, and no surface begs for attention with simulated depth. Meaning lives entirely in rigid structural division, disciplined proportion, and typographic contrast—executed with painstaking precision so every horizontal rule and vertical seam reads as though drafted by a master Swiss typographer.

Form obeys strict orthogonality: every container, control, modal, and tag resolves to a zero-radius rectangle held inside `2px` outer boundaries and `1px` internal hairlines. In Light Mode, raw stone concrete (`#f4f3ee`) frames crisp white sheets (`#ffffff`) bounded by measured warm-graphite lines (`#66665f`), rejecting harsh ink cages in favor of calibrated architectural poise. In Dark Mode, deep slate-concrete (`#2a2a2a`) frames matte basalt planes (`#0b0b0a`) divided by `#161616` structural seams—an exact nocturnal inversion where restraint creates authority.

Color operates strictly as an instrument of state rather than decoration. Across pages dominated by neutral paper, basalt, and carbon ink, **International Vermilion** (`#d93200` in Light, `#e03a0a` in Dark) strikes once on the geometric `H` monolith mark, live port `:80` routing telemetry, and urgent recovery actions. Every hue earns its pixel through unmistakable operational signal, leaving supporting badges to quiet semantic tints that never shout over live routing data.

Scale and rhythm follow functional clarity: heavy `Schibsted Grotesk` headings (`800` weight, tight `-0.03em` tracking) anchor the ledger against tabular numerals and `IBM Plex Mono` reserved exclusively for literal `.test` hostnames, port bindings, filesystem paths, and terminal streams. Each panel is balanced edge-to-edge, every label aligns to shared grid axes, and every pixel is labored over with master-level craftsmanship so the interface behaves like a precision instrument rather than a decorated template.

---

## 2. Color Palette & Semantic Tokens

### Light Mode (Concrete Paper — Default)
| Token | Value | Role |
| :--- | :--- | :--- |
| `--hm-bg` | `#f4f3ee` | Page canvas (Warm Stone Concrete) |
| `--hm-surface` | `#ffffff` | Primary ledger sheet, cards, dialogs |
| `--hm-surface-alt` | `#ebe9e1` | Toolbar strips, path chips, secondary wells |
| `--hm-surface-hover` | `#e5e2d8` | Row & control hover surface |
| `--hm-control-bg` | `#ffffff` | Secondary button & input fill |
| `--hm-ink` | `#0a0a0a` | Primary headings, body copy, figures |
| `--hm-ink-secondary` | `#4a4a45` | Descriptions, paths, secondary labels |
| `--hm-ink-muted` | `#66665f` | Column headers, metadata, KPI captions |
| `--hm-border-strong` | `#66665f` | `2px` outer frames, section splits, control borders |
| `--hm-border-rule` | `#d3d0c5` | `1px` inner table row dividers |
| `--hm-border-hover` | `#0a0a0a` | Active hover/focus control border |
| `--hm-accent` | `#d93200` | International Vermilion (brand monolith, `:80` signal, urgent CTA) |
| `--hm-accent-hover` | `#b82a00` | Vermilion hover state |
| `--hm-primary-bg` | `#0a0a0a` | Primary CTA fill (`+ Add Project`, `Start`, `Save`) |
| `--hm-primary-ink` | `#ffffff` | Primary CTA label |

### Dark Mode (Obsidian Basalt)
| Token | Value | Role |
| :--- | :--- | :--- |
| `--hm-bg` | `#2a2a2a` | Page canvas (Concrete Slate) |
| `--hm-surface` | `#0b0b0a` | Primary ledger sheet, cards, dialogs |
| `--hm-surface-alt` | `#111110` | Toolbar strips, path chips, secondary wells |
| `--hm-surface-hover` | `#1c1c1a` | Row & control hover surface |
| `--hm-control-bg` | `#121211` | Secondary button & input fill |
| `--hm-ink` | `#f4f3ee` | Primary headings, body copy, figures |
| `--hm-ink-secondary` | `#c2c0b6` | Descriptions, paths, secondary labels |
| `--hm-ink-muted` | `#9f9c92` | Column headers, metadata, KPI captions |
| `--hm-border-strong` | `#161616` | `2px` outer frames, section splits, control borders |
| `--hm-border-rule` | `#161616` | `1px` inner table row dividers |
| `--hm-border-hover` | `#2c2c29` | Active hover/focus control border |
| `--hm-accent` | `#d93200` | International Vermilion (button fills, high-contrast AA white label) |
| `--hm-accent-text` | `#ff5d2e` | International Vermilion text-on-dark accent (`:80`, modal targets) |
| `--hm-accent-hover` | `#c02c00` | Vermilion hover state |
| `--hm-primary-bg` | `#f4f3ee` | Inverted primary CTA fill |
| `--hm-primary-ink` | `#0a0a0a` | Inverted primary CTA label |

### Semantic Status Pairs
| State | Light (`bg` / `ink` / `border`) | Dark (`bg` / `ink` / `border`) |
| :--- | :--- | :--- |
| **Live / Success** | `#dcfce7` / `#0a4a24` / `#0e6b3a` | `#0c2617` / `#6ee79d` / `#1e5c3a` |
| **Stopped / Neutral** | `#ebe9e1` / `#4a4a45` / `#66665f` | `#121211` / `#a6a49a` / `#161616` |
| **Warning / Inactive** | `#fef3c7` / `#78350f` / `#9a5200` | `#261d09` / `#fcd34d` / `#855b10` |
| **Danger / Error** | `#fee2e2` / `#c81e1e` / `#c81e1e` | `#2c1010` / `#f85149` / `#f85149` |
| **Role: Frontend** | `#e7efff` / `#0c3b99` | `#101b2e` / `#8bb8ff` |
| **Role: Backend** | `#f3ece6` / `#5c2d0c` | `#241810` / `#f4b07e` |

---

## 3. Typography Rules

- **Display & UI Face:** `Schibsted Grotesk` (weights `400`, `500`, `600`, `700`, `800`), fallbacks `system-ui, -apple-system, sans-serif`.
- **Technical & Code Face:** `IBM Plex Mono` (weights `400`, `500`, `600`, `700`), reserved strictly for `.test` domain URLs, `:port` values, filesystem paths, host badges, CLI snippets, and `<div class="terminal-container">` log streams.
- **Tabular Figures:** `font-variant-numeric: tabular-nums` enforced on every KPI figure, service count, port column, and clock/timestamp.

| Role | Size | Weight | Tracking | Notes |
| :--- | :--- | :--- | :--- | :--- |
| Page Title (`h1`) | `20px–24px` | `800` | `-0.03em` | App noun (`Hostmagic`), never a greeting |
| KPI Figure | `28px` | `800` | `-0.03em` | Tabular figures; Vermilion reserved for `:80` |
| Project Name | `16px` | `800` | `-0.02em` | Paired with `5px` custom left accent bar |
| Section Heading | `15px–16px` | `800` | `-0.01em` | Sentence case |
| Body / Table Cell | `13.5px–14px` | `400–600` | `0` | Full ink (`#0a0a0a` / `#f4f3ee`) |
| Table Header / Meta | `12px` | `600` | `0` | Sentence case, muted ink, right-aligned on numeric cols |
| Monospace Token | `12px–13px` | `600` | `0` | Domains, ports, host chips |

---

## 4. Layout & Component Architecture

- **Zero-Radius Discipline:** `border-radius: 0` across all frames, buttons, inputs, tables, tags, swatches, modals, and notification slabs.
- **Outer Ledger Container:** `max-width: 1360px` centered with equal `24px` desktop margins (`16px` mobile), enclosed in a `2px solid var(--hm-border-strong)` frame.
- **Divided KPI Strip:** A single 4-column horizontal band divided by `1px solid var(--hm-border-strong)` vertical rules (`2x2` on mobile, full-width single column on very narrow widths). Zero shadows, zero Sparklines, zero icons inside tinted circles.
- **Project Accordions:** Full-width rows separated by `1px solid var(--hm-border-strong)` with a `5px` solid left border driven by project custom color (defaulting to `--hm-accent` when running, `--hm-border-rule` when stopped). Tables inside feature sentence-case headers, `1px` row rules, no zebra striping, and right-aligned numeric port & action columns.
- **Buttons & Switches:** `30px` (`--sm`) and `34px–40px` heights, flat solid fills, crisp `1.5px solid var(--hm-border-strong)` outlines, high-contrast keyboard `:focus-visible` `2px` Vermilion outline.
- **Sharp Ledger Toasts (`window.sileo`):** Rectangular opaque slabs (`border: 2px solid var(--hm-border-strong)`, `6px` semantic left bar, sharp progress rule)—zero backdrop-blur, zero `9999px` pill geometry.
- **Native `<dialog>` Modals:** Sharp `2px` border, flat solid surface, `0px` radius, high-contrast `#050505` / `#0f0f0e` monospace terminal container for live service logs.

---

## 5. Do's and Don'ts

### Do
- Keep `#66665f` for structural borders in Light Mode and `#161616` for structural borders in Dark Mode.
- Use International Vermilion (`#d93200` / `#e03a0a`) sparingly on the `H` monolith, gateway `:80` readout, active domain underlines, and urgent Start/Recover controls.
- Maintain `4.5:1` minimum text contrast across every tier, tag, placeholder, and dark-mode caption.
- Right-align tabular numeric port columns and action columns.

### Don't
- Never use gradients, frosted-glass `backdrop-filter`, glow effects, or drop shadows on resting panels.
- Never use rounded pill corners (`border-radius > 0`), decorative index numbers (`01 / 02`), uppercase tracked eyebrows, or emoji icons in UI chrome.
- Never apply Carbon `--cds-*` blue `#0f62fe` or slate-purple `#0f172a` backgrounds on fallback pages.
