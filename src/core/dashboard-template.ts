/**
 * Hostmagic Settings & Gateway Hub Dashboard Template
 * Design System: Concrete Signal (Swiss Neo-Brutalist Ledger)
 */

import { getFaviconHtmlLinks, getLogoDataUri } from './pwa-assets.js';

export function getDefaultDashboardTemplate(): string {
  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hostmagic Gateway &amp; Settings</title>
  <link rel="manifest" href="/__hostmagic/manifest.json" />
  ${getFaviconHtmlLinks()}
  <meta name="theme-color" content="#f4f3ee" id="metaThemeColor" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="Hostmagic" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Schibsted+Grotesk:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    /* Concrete Signal — Swiss Neo-Brutalist Ledger Tokens */
    :root, [data-theme="light"] {
      --hm-bg: #f4f3ee;
      --hm-surface: #ffffff;
      --hm-surface-alt: #ebe9e1;
      --hm-surface-hover: #e5e2d8;
      --hm-control-bg: #ffffff;

      --hm-ink: #0a0a0a;
      --hm-ink-secondary: #4a4a45;
      --hm-ink-muted: #66665f;

      --hm-border-strong: #66665f;
      --hm-border-rule: #d3d0c5;
      --hm-border-hover: #0a0a0a;

      --hm-accent: #d93200;
      --hm-accent-hover: #b82a00;
      --hm-accent-ink: #ffffff;
      --hm-accent-text: #b82a00;

      --hm-primary-bg: #0a0a0a;
      --hm-primary-ink: #ffffff;
      --hm-primary-hover: #262624;

      --hm-live-bg: #dcfce7;
      --hm-live-ink: #0a4a24;
      --hm-live-border: #0e6b3a;

      --hm-stop-bg: #ebe9e1;
      --hm-stop-ink: #4a4a45;
      --hm-stop-border: #66665f;

      --hm-fe-bg: #e7efff;
      --hm-fe-ink: #0c3b99;
      --hm-be-bg: #f3ece6;
      --hm-be-ink: #5c2d0c;
      --hm-custom-bg: #ebe9e1;
      --hm-custom-ink: #383834;

      --hm-warn-bg: #fef3c7;
      --hm-warn-ink: #78350f;
      --hm-warn-border: #9a5200;

      --hm-danger: #c81e1e;
      --hm-danger-hover: #9b1616;
      --hm-danger-bg: #fee2e2;

      --hm-info-bg: #e7efff;
      --hm-info-ink: #0c3b99;
      --hm-info-border: #1442a6;

      --hm-term-bg: #0f0f0e;
      --hm-term-ink: #f4f3ee;
      --hm-term-border: #66665f;

      --hm-overlay-backdrop: rgba(10, 10, 10, 0.58);
    }

    [data-theme="dark"] {
      --hm-bg: #2a2a2a;
      --hm-surface: #0b0b0a;
      --hm-surface-alt: #111110;
      --hm-surface-hover: #1c1c1a;
      --hm-control-bg: #121211;

      --hm-ink: #f4f3ee;
      --hm-ink-secondary: #c2c0b6;
      --hm-ink-muted: #9f9c92;

      --hm-border-strong: #161616;
      --hm-border-rule: #161616;
      --hm-border-hover: #2c2c29;

      --hm-accent: #d93200;
      --hm-accent-hover: #c02c00;
      --hm-accent-ink: #ffffff;
      --hm-accent-text: #ff5d2e;

      --hm-primary-bg: #f4f3ee;
      --hm-primary-ink: #0a0a0a;
      --hm-primary-hover: #dcdad0;

      --hm-live-bg: #0c2617;
      --hm-live-ink: #6ee79d;
      --hm-live-border: #1e5c3a;

      --hm-stop-bg: #121211;
      --hm-stop-ink: #a6a49a;
      --hm-stop-border: #161616;

      --hm-fe-bg: #101b2e;
      --hm-fe-ink: #8bb8ff;
      --hm-be-bg: #241810;
      --hm-be-ink: #f4b07e;
      --hm-custom-bg: #161614;
      --hm-custom-ink: #c2c0b6;

      --hm-warn-bg: #261d09;
      --hm-warn-ink: #fcd34d;
      --hm-warn-border: #855b10;

      --hm-danger: #f85149;
      --hm-danger-hover: #da3633;
      --hm-danger-bg: #2c1010;

      --hm-info-bg: #101b2e;
      --hm-info-ink: #8bb8ff;
      --hm-info-border: #3869c9;

      --hm-term-bg: #050505;
      --hm-term-ink: #f4f3ee;
      --hm-term-border: #161616;

      --hm-overlay-backdrop: rgba(0, 0, 0, 0.78);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html {
      background-color: var(--hm-bg);
    }

    body {
      font-family: 'Schibsted Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background-color: var(--hm-bg);
      color: var(--hm-ink);
      min-height: 100dvh;
      line-height: 1.45;
      font-size: 14px;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    .num {
      font-variant-numeric: tabular-nums;
    }

    code, pre {
      font-family: 'IBM Plex Mono', monospace;
    }

    .icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      vertical-align: -0.15em;
      flex-shrink: 0;
    }

    .icon svg {
      width: 1em;
      height: 1em;
    }

    /* Main Workspace Container */
    .main-container {
      max-width: 1360px;
      margin: 0 auto;
      padding: 28px 24px 64px;
    }

    .ledger-frame {
      background-color: var(--hm-surface);
      border: 2px solid var(--hm-border-strong);
      border-radius: 0;
    }

    /* Masthead Bar inside Ledger Frame */
    .carbon-masthead {
      padding: 16px 20px;
      border-bottom: 2px solid var(--hm-border-strong);
      background-color: var(--hm-surface);
      display: flex;
      align-items: center;
    }

    .masthead-container {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .masthead-left {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }

    .brand-mark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      background: var(--hm-accent);
      color: var(--hm-accent-ink);
      border: 1.5px solid var(--hm-border-strong);
      border-radius: 0;
      flex-shrink: 0;
      overflow: hidden;
    }

    .brand-mark img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .masthead-title-group {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .brand-name-row {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    h1.brand-name {
      font-size: 22px;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--hm-ink);
      line-height: 1.1;
      margin: 0;
    }

    .brand-subtitle {
      font-size: 12.5px;
      font-weight: 500;
      color: var(--hm-ink-muted);
      line-height: 1.3;
    }

    .domain-badge {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 11.5px;
      font-weight: 600;
      padding: 2px 7px;
      background: var(--hm-surface-alt);
      color: var(--hm-ink);
      border: 1px solid var(--hm-border-strong);
      border-radius: 0;
    }

    .masthead-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .pwa-install-btn {
      background: var(--hm-accent) !important;
      color: var(--hm-accent-ink) !important;
      border-color: var(--hm-accent) !important;
      font-weight: 700 !important;
    }

    .pwa-install-btn:hover {
      background: var(--hm-accent-hover) !important;
      border-color: var(--hm-accent-hover) !important;
    }

    /* Controls & Buttons (Strict 0px radius, zero shadow) */
    .masthead-btn,
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      height: 34px;
      padding: 0 13px;
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      border: 1.5px solid var(--hm-border-strong);
      border-radius: 0;
      background-color: var(--hm-control-bg);
      color: var(--hm-ink);
      text-decoration: none;
      white-space: nowrap;
      transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease;
    }

    .masthead-btn:hover,
    .btn:hover {
      background-color: var(--hm-surface-hover);
      border-color: var(--hm-border-hover);
    }

    .masthead-btn:focus-visible,
    .btn:focus-visible {
      outline: 2px solid var(--hm-accent);
      outline-offset: 2px;
    }

    .btn-primary {
      background-color: var(--hm-primary-bg);
      color: var(--hm-primary-ink);
      border-color: var(--hm-primary-bg);
      font-weight: 700;
    }
    .btn-primary:hover {
      background-color: var(--hm-primary-hover);
      border-color: var(--hm-primary-hover);
    }

    .btn-secondary {
      background-color: var(--hm-control-bg);
      color: var(--hm-ink);
      border-color: var(--hm-border-strong);
    }
    .btn-secondary:hover {
      background-color: var(--hm-surface-hover);
      border-color: var(--hm-border-hover);
    }

    .btn-tertiary {
      background-color: transparent;
      border-color: var(--hm-border-strong);
      color: var(--hm-ink);
    }
    .btn-tertiary:hover {
      background-color: var(--hm-surface-hover);
      border-color: var(--hm-border-hover);
    }

    .btn-ghost {
      background-color: transparent;
      border-color: var(--hm-border-rule);
      color: var(--hm-ink-secondary);
    }
    .btn-ghost:hover {
      background-color: var(--hm-surface-hover);
      border-color: var(--hm-border-hover);
      color: var(--hm-ink);
    }

    .btn-accent {
      background-color: var(--hm-accent);
      color: var(--hm-accent-ink);
      border-color: var(--hm-accent);
      font-weight: 700;
    }
    .btn-accent:hover {
      background-color: var(--hm-accent-hover);
      border-color: var(--hm-accent-hover);
    }

    .btn-danger,
    .btn-danger-outline {
      background-color: transparent;
      border: 1.5px solid var(--hm-danger);
      color: var(--hm-danger);
    }
    .btn-danger:hover,
    .btn-danger-outline:hover {
      background-color: var(--hm-danger);
      color: #ffffff;
      border-color: var(--hm-danger);
    }
    .btn-danger-outline:disabled,
    .btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .btn-sm {
      height: 30px;
      padding: 0 10px;
      font-size: 12px;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    .spin {
      display: inline-block;
      animation: spin 0.8s linear infinite;
    }

    /* Architectural Start-on-Boot Switch */
    .carbon-toggle-wrapper {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 0 10px;
      height: 34px;
      border: 1.5px solid var(--hm-border-strong);
      background: var(--hm-control-bg);
      user-select: none;
      cursor: pointer;
      transition: background-color 0.12s ease, border-color 0.12s ease;
    }

    .carbon-toggle-wrapper:hover {
      background-color: var(--hm-surface-hover);
      border-color: var(--hm-border-hover);
    }

    .toggle-label-text {
      font-size: 12px;
      font-weight: 600;
      color: var(--hm-ink);
    }

    .carbon-toggle-switch {
      background: transparent;
      border: none;
      padding: 0;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      pointer-events: none;
    }

    .carbon-toggle-status {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 11px;
      font-weight: 700;
      padding: 1px 6px;
      background-color: var(--hm-surface-alt);
      border: 1px solid var(--hm-border-strong);
      color: var(--hm-ink-secondary);
      text-transform: uppercase;
      min-width: 30px;
      text-align: center;
    }

    .carbon-toggle-switch[aria-checked="true"] .carbon-toggle-status {
      background-color: var(--hm-accent);
      border-color: var(--hm-accent);
      color: var(--hm-accent-ink);
    }

    /* Divided 4-Column KPI Ledger Strip */
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      border-bottom: 2px solid var(--hm-border-strong);
      background-color: var(--hm-surface);
    }

    .metric-tile {
      padding: 16px 20px;
      border-right: 1px solid var(--hm-border-strong);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 6px;
      min-width: 0;
    }

    .metric-tile:last-child {
      border-right: none;
    }

    .metric-tile-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--hm-ink-muted);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .metric-tile-value {
      font-size: 28px;
      font-weight: 800;
      letter-spacing: -0.03em;
      line-height: 1.05;
      color: var(--hm-ink);
      font-variant-numeric: tabular-nums;
      display: flex;
      align-items: baseline;
      gap: 8px;
      flex-wrap: wrap;
    }

    .metric-tile-value.accent {
      color: var(--hm-accent-text);
    }

    .metric-tile-sub {
      font-size: 13px;
      font-weight: 500;
      color: var(--hm-ink-muted);
    }

    .status-dot-live {
      width: 8px;
      height: 8px;
      background-color: var(--hm-live-border);
      display: inline-block;
      flex-shrink: 0;
    }

    .status-dot-stopped {
      width: 8px;
      height: 8px;
      background-color: var(--hm-ink-muted);
      display: inline-block;
      flex-shrink: 0;
    }

    /* Section Toolbar inside Ledger */
    .toolbar-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      padding: 14px 20px;
      background-color: var(--hm-surface-alt);
      border-bottom: 1px solid var(--hm-border-strong);
    }

    .toolbar-title {
      font-size: 15px;
      font-weight: 800;
      letter-spacing: -0.01em;
      color: var(--hm-ink);
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .toolbar-count {
      font-size: 12px;
      font-weight: 600;
      color: var(--hm-ink-muted);
    }

    .toolbar-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    /* Boxed Search Input */
    .carbon-search-box {
      position: relative;
      width: 280px;
      max-width: 100%;
    }

    .carbon-input {
      width: 100%;
      height: 32px;
      background-color: var(--hm-surface);
      color: var(--hm-ink);
      border: 1.5px solid var(--hm-border-strong);
      border-radius: 0;
      padding: 0 10px 0 32px;
      font-family: inherit;
      font-size: 13px;
      transition: border-color 0.12s ease;
    }

    .carbon-search-icon {
      position: absolute;
      left: 10px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--hm-ink-muted);
      pointer-events: none;
    }

    .carbon-input::placeholder {
      color: var(--hm-ink-muted);
    }

    .carbon-input:hover {
      border-color: var(--hm-border-hover);
    }

    .carbon-input:focus {
      outline: 2px solid var(--hm-accent);
      outline-offset: -1px;
    }

    /* Projects List inside Ledger */
    .projects-list {
      display: flex;
      flex-direction: column;
    }

    .project-card {
      background-color: var(--hm-surface);
      border-bottom: 1px solid var(--hm-border-strong);
      border-left: 5px solid var(--project-border, var(--hm-border-rule));
      border-radius: 0;
      overflow: hidden;
    }

    .project-card:last-child {
      border-bottom: none;
    }

    .project-card.running {
      border-left-color: var(--project-border, var(--hm-accent));
    }

    .project-card.stopped {
      border-left-color: var(--project-border, var(--hm-border-rule));
    }

    .project-card-header {
      padding: 14px 18px;
      background-color: var(--hm-surface);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      cursor: pointer;
      user-select: none;
      transition: background-color 0.12s ease;
    }

    .project-card-header:hover {
      background-color: var(--hm-surface-alt);
    }

    .accordion-chevron {
      color: var(--hm-ink-secondary);
      transition: transform 0.15s ease;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .project-card.collapsed .accordion-chevron {
      transform: rotate(-90deg);
    }

    .project-card-body {
      display: block;
      border-top: 1px solid var(--hm-border-rule);
    }

    .project-card.collapsed .project-card-body {
      display: none;
    }

    .project-meta {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      min-width: 0;
      flex: 1 1 280px;
    }

    .project-color-sq {
      width: 10px;
      height: 10px;
      display: inline-block;
      flex-shrink: 0;
      background-color: var(--project-border, var(--hm-accent));
    }

    .project-card.stopped .project-color-sq {
      background-color: var(--project-border, var(--hm-ink-muted));
    }

    .project-name {
      font-size: 16px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: var(--hm-ink);
      display: inline-flex;
      align-items: center;
      gap: 7px;
      cursor: pointer;
    }

    .project-name:hover {
      color: var(--hm-accent-text);
    }

    .project-status-inline {
      font-size: 12px;
      font-weight: 700;
      color: var(--hm-live-ink);
    }

    .project-card.stopped .project-status-inline {
      color: var(--hm-ink-muted);
      font-weight: 600;
    }

    .project-path {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 12px;
      color: var(--hm-ink-secondary);
      background-color: var(--hm-surface-alt);
      border: 1px solid var(--hm-border-rule);
      padding: 2px 7px;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .btn-link-folder {
      background: transparent;
      border: 1.5px dashed var(--hm-border-strong);
      color: var(--hm-ink);
      padding: 3px 8px;
      border-radius: 0;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: inherit;
    }

    .btn-link-folder:hover {
      background-color: var(--hm-surface-hover);
      border-color: var(--hm-border-hover);
    }

    .project-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    /* Project Autostart Inline Toggle */
    .project-autostart-toggle {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 0 9px;
      height: 30px;
      border: 1px solid var(--hm-border-rule);
      background: transparent;
      user-select: none;
      cursor: pointer;
      font-size: 12px;
      font-weight: 600;
      color: var(--hm-ink-secondary);
      transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease;
    }

    .project-autostart-toggle:hover {
      background-color: var(--hm-surface-hover);
      border-color: var(--hm-border-hover);
      color: var(--hm-ink);
    }

    .project-autostart-toggle.active {
      border-color: var(--hm-accent);
      color: var(--hm-accent-text);
      background-color: var(--hm-surface-alt);
    }

    .autostart-state-tag {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 11px;
      font-weight: 700;
    }

    /* Data Table */
    .table-responsive {
      overflow-x: auto;
      max-width: 100%;
      background-color: var(--hm-surface);
    }

    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 13.5px;
    }

    thead th {
      background-color: var(--hm-surface);
      color: var(--hm-ink-muted);
      font-size: 12px;
      font-weight: 600;
      padding: 10px 18px;
      border-bottom: 1px solid var(--hm-border-strong);
      white-space: nowrap;
    }

    thead th.num,
    tbody td.num {
      text-align: right;
    }

    tbody td {
      padding: 11px 18px;
      border-bottom: 1px solid var(--hm-border-rule);
      vertical-align: middle;
      color: var(--hm-ink);
    }

    tbody tr:last-child td {
      border-bottom: none;
    }

    tbody tr:hover td {
      background-color: var(--hm-surface-alt);
    }

    /* Sharp Rectangular Tags */
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 2px 8px;
      border-radius: 0;
      font-size: 11.5px;
      font-weight: 700;
      border: 1px solid transparent;
      white-space: nowrap;
    }

    .badge-status-live {
      background-color: var(--hm-live-bg);
      color: var(--hm-live-ink);
      border-color: var(--hm-live-border);
    }

    .badge-status-stopped {
      background-color: var(--hm-stop-bg);
      color: var(--hm-stop-ink);
      border-color: var(--hm-stop-border);
    }

    .badge-frontend {
      background-color: var(--hm-fe-bg);
      color: var(--hm-fe-ink);
    }

    .badge-backend {
      background-color: var(--hm-be-bg);
      color: var(--hm-be-ink);
    }

    .badge-custom {
      background-color: var(--hm-custom-bg);
      color: var(--hm-custom-ink);
    }

    .domain-link {
      color: var(--hm-ink);
      text-decoration: none;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 13px;
      border-bottom: 1.5px solid var(--hm-accent);
      padding-bottom: 1px;
    }

    .domain-link:hover {
      color: var(--hm-accent-text);
    }

    .domain-link.stopped {
      color: var(--hm-ink-muted);
      border-bottom-color: transparent;
      cursor: default;
    }

    .port-tag {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 13px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--hm-ink);
    }

    .btn-action {
      height: 30px;
      padding: 0 10px;
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      border-radius: 0;
      border: 1.5px solid var(--hm-border-strong);
      background-color: var(--hm-control-bg);
      color: var(--hm-ink);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease;
    }

    .btn-action:hover {
      background-color: var(--hm-surface-hover);
      border-color: var(--hm-border-hover);
    }

    .btn-action-delete {
      background-color: transparent;
      border-color: var(--hm-danger);
      color: var(--hm-danger);
    }

    .btn-action-delete:hover {
      background-color: var(--hm-danger);
      color: #ffffff;
    }

    /* Standalone Routes Frame */
    .standalone-section {
      margin-top: 20px;
      background-color: var(--hm-surface);
      border: 2px solid var(--hm-border-strong);
    }

    /* Project Customization Modal Styles */
    .customize-preview-box {
      background-color: var(--hm-surface-alt);
      border: 1.5px solid var(--hm-border-strong);
      border-left: 5px solid var(--hm-accent);
      padding: 14px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      border-radius: 0;
    }

    .color-swatches {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 8px;
    }

    .color-swatch {
      width: 28px;
      height: 28px;
      border: 1.5px solid var(--hm-border-strong);
      cursor: pointer;
      border-radius: 0;
      transition: transform 0.1s ease;
    }

    .color-swatch:hover {
      transform: scale(1.1);
    }

    .color-swatch.active {
      outline: 2px solid var(--hm-ink);
      outline-offset: 2px;
    }

    .icon-quick-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(38px, 1fr));
      gap: 6px;
      margin-top: 10px;
      max-height: 140px;
      overflow-y: auto;
      padding: 8px;
      background: var(--hm-surface-alt);
      border: 1.5px solid var(--hm-border-strong);
    }

    .icon-quick-btn {
      height: 36px;
      background: var(--hm-control-bg);
      border: 1px solid var(--hm-border-rule);
      color: var(--hm-ink);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 0;
    }

    .icon-quick-btn:hover {
      background: var(--hm-surface-hover);
      border-color: var(--hm-border-hover);
    }

    .icon-quick-btn.active {
      background: var(--hm-accent);
      color: #ffffff;
      border-color: var(--hm-accent);
    }

    /* Native Dialog / Modal */
    dialog {
      background-color: var(--hm-surface);
      color: var(--hm-ink);
      border: 2px solid var(--hm-border-strong);
      border-radius: 0;
      max-width: 820px;
      width: 92vw;
      margin: auto;
      padding: 0;
      position: fixed;
      inset: 0;
      overflow: hidden;
    }

    dialog#logModal {
      max-width: 1360px;
      width: 94vw;
    }

    dialog#projectIdeModal {
      max-width: 780px;
    }

    dialog#decisionModal {
      max-width: 480px;
      border-top: 4px solid var(--hm-danger);
    }

    dialog#decisionModal[data-variant="warning"] {
      border-top-color: var(--hm-warn-border);
    }

    dialog#decisionModal[data-variant="primary"] {
      border-top-color: var(--hm-info-border);
    }

    dialog#decisionModal[open] {
      animation: decisionDialogIn 0.14s cubic-bezier(0.2, 0, 0.38, 0.9);
    }

    @keyframes decisionDialogIn {
      from {
        opacity: 0;
        transform: translateY(-6px) scale(0.98);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .decision-header-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--hm-danger);
    }

    dialog#decisionModal[data-variant="warning"] .decision-header-icon {
      color: var(--hm-warn-ink);
    }

    dialog#decisionModal[data-variant="primary"] .decision-header-icon {
      color: var(--hm-info-ink);
    }

    .decision-body-content {
      display: flex;
      align-items: flex-start;
      gap: 14px;
    }

    .decision-icon-badge {
      width: 36px;
      height: 36px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: var(--hm-danger-bg);
      color: var(--hm-danger);
      border: 1.5px solid var(--hm-danger);
    }

    dialog#decisionModal[data-variant="warning"] .decision-icon-badge {
      background-color: var(--hm-warn-bg);
      color: var(--hm-warn-ink);
      border-color: var(--hm-warn-border);
    }

    dialog#decisionModal[data-variant="primary"] .decision-icon-badge {
      background-color: var(--hm-info-bg);
      color: var(--hm-info-ink);
      border-color: var(--hm-info-border);
    }

    .decision-text-group {
      flex: 1;
      min-width: 0;
    }

    .decision-message {
      font-size: 14px;
      font-weight: 600;
      line-height: 1.5;
      color: var(--hm-ink);
      word-break: break-word;
    }

    .decision-note {
      margin-top: 8px;
      font-size: 12px;
      line-height: 1.45;
      color: var(--hm-ink-muted);
    }

    dialog::backdrop {
      background-color: var(--hm-overlay-backdrop);
    }

    .dialog-header {
      padding: 14px 20px;
      background-color: var(--hm-surface-alt);
      border-bottom: 2px solid var(--hm-border-strong);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }

    .dialog-header h3 {
      font-size: 16px;
      font-weight: 800;
      letter-spacing: -0.01em;
      color: var(--hm-ink);
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .dialog-controls {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .dialog-close-btn {
      background: var(--hm-control-bg);
      border: 1.5px solid var(--hm-border-strong);
      color: var(--hm-ink);
      cursor: pointer;
      width: 32px;
      height: 32px;
      border-radius: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .dialog-close-btn:hover {
      background-color: var(--hm-ink);
      color: var(--hm-bg);
    }

    .dialog-body {
      padding: 20px;
      background-color: var(--hm-surface);
      max-height: 75vh;
      overflow-y: auto;
    }

    .dialog-footer {
      padding: 14px 20px;
      background-color: var(--hm-surface-alt);
      border-top: 2px solid var(--hm-border-strong);
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      flex-wrap: wrap;
    }

    /* IDE Grid inside Modal */
    .dashboard-ide-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
      border-top: 1px solid var(--hm-border-strong);
      border-left: 1px solid var(--hm-border-strong);
      margin-top: 12px;
      max-height: 400px;
      overflow-y: auto;
    }

    .btn-dashboard-ide {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      height: 40px;
      padding: 0 14px;
      background: var(--hm-control-bg);
      border: none;
      border-right: 1px solid var(--hm-border-strong);
      border-bottom: 1px solid var(--hm-border-strong);
      color: var(--hm-ink);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      border-radius: 0;
      text-align: left;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .btn-dashboard-ide:hover {
      background: var(--hm-ink);
      color: var(--hm-bg);
    }

    .btn-dashboard-ide.primary {
      font-weight: 700;
    }

    /* Terminal Output in IBM Plex Mono */
    .terminal-container {
      background-color: var(--hm-term-bg);
      border: 2px solid var(--hm-term-border);
      border-radius: 0;
      height: 460px;
      overflow-y: auto;
      padding: 16px;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 13px;
      line-height: 1.55;
      color: var(--hm-term-ink);
      white-space: pre-wrap;
      word-break: break-all;
    }

    .terminal-empty {
      color: #939087;
      text-align: center;
      margin-top: 180px;
    }

    /* Form Layouts */
    .form-group {
      margin-bottom: 18px;
    }

    .form-group label {
      display: block;
      margin-bottom: 7px;
      font-size: 13px;
      font-weight: 600;
      color: var(--hm-ink);
    }

    .form-control {
      width: 100%;
      height: 38px;
      background-color: var(--hm-control-bg);
      border: 1.5px solid var(--hm-border-strong);
      border-radius: 0;
      padding: 0 12px;
      color: var(--hm-ink);
      font-family: inherit;
      font-size: 14px;
    }

    .form-control:focus {
      outline: 2px solid var(--hm-accent);
      outline-offset: -1px;
    }

    .input-group-row {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    /* Sharp Brutalist Ledger Toast Notifications (preserves window.sileo API) */
    #sileo-toaster {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 99999;
      display: flex;
      flex-direction: column;
      gap: 8px;
      pointer-events: none;
      max-width: 400px;
      width: calc(100vw - 40px);
    }

    .sileo-toast {
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 11px 14px;
      background: var(--hm-surface);
      color: var(--hm-ink);
      border: 2px solid var(--hm-border-strong);
      border-left: 6px solid var(--hm-accent);
      border-radius: 0;
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      user-select: none;
      position: relative;
      overflow: hidden;
      animation: ledgerToastIn 0.16s ease-out forwards;
    }

    .sileo-toast.success { border-left-color: var(--hm-live-border); }
    .sileo-toast.error { border-left-color: var(--hm-danger); }
    .sileo-toast.warning { border-left-color: var(--hm-warn-border); }
    .sileo-toast.info { border-left-color: var(--hm-accent); }

    .sileo-toast.sileo-dismissing {
      animation: ledgerToastOut 0.14s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    .sileo-icon-capsule {
      width: 10px;
      height: 10px;
      min-width: 10px;
      border-radius: 0;
      display: inline-block;
    }

    .sileo-icon-capsule.success { background: var(--hm-live-border); }
    .sileo-icon-capsule.error { background: var(--hm-danger); }
    .sileo-icon-capsule.warning { background: var(--hm-warn-border); }
    .sileo-icon-capsule.info { background: var(--hm-accent); }

    .sileo-content {
      flex: 1;
      line-height: 1.35;
    }

    .sileo-close-btn {
      background: transparent;
      border: none;
      color: var(--hm-ink-muted);
      cursor: pointer;
      padding: 2px 4px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .sileo-close-btn:hover {
      color: var(--hm-ink);
    }

    .sileo-progress {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: var(--hm-border-rule);
    }

    .sileo-progress-bar {
      height: 100%;
      width: 100%;
      transform-origin: left;
      animation: sileoProgress linear forwards;
    }

    .sileo-toast.success .sileo-progress-bar { background: var(--hm-live-border); }
    .sileo-toast.error .sileo-progress-bar { background: var(--hm-danger); }
    .sileo-toast.warning .sileo-progress-bar { background: var(--hm-warn-border); }
    .sileo-toast.info .sileo-progress-bar { background: var(--hm-accent); }

    @keyframes ledgerToastIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes ledgerToastOut {
      from { opacity: 1; transform: translateY(0); }
      to { opacity: 0; transform: translateY(6px); }
    }

    @keyframes sileoProgress {
      from { transform: scaleX(1); }
      to { transform: scaleX(0); }
    }

    @media (prefers-reduced-motion: reduce) {
      .spin,
      .sileo-toast,
      .sileo-toast.sileo-dismissing,
      .sileo-progress-bar {
        animation: none !important;
      }
      * {
        transition: none !important;
      }
    }

    /* Empty state */
    .empty-state {
      background-color: var(--hm-surface);
      padding: 44px 24px;
      text-align: center;
      color: var(--hm-ink-secondary);
    }

    .empty-state h3 {
      color: var(--hm-ink);
      font-size: 16px;
      font-weight: 800;
      margin-bottom: 8px;
    }

    .empty-state code {
      font-family: 'IBM Plex Mono', monospace;
      background-color: var(--hm-surface-alt);
      border: 1px solid var(--hm-border-rule);
      padding: 2px 6px;
    }

    /* Responsive Breakpoints */
    @media (max-width: 900px) {
      .metrics-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .metric-tile:nth-child(2n) {
        border-right: none;
      }
      .metric-tile:nth-child(-n+2) {
        border-bottom: 1px solid var(--hm-border-strong);
      }
    }

    @media (max-width: 672px) {
      .main-container {
        padding: 16px 16px 48px;
      }
      .carbon-masthead {
        padding: 14px 16px;
      }
      .metric-tile {
        padding: 14px 16px;
      }
      .metric-tile-value {
        font-size: 24px;
      }
      .toolbar-bar {
        padding: 12px 16px;
      }
      .carbon-search-box {
        width: 100%;
      }
      .project-card-header {
        padding: 12px 14px;
      }
      #projectsContainer table,
      #projectsContainer tbody,
      #projectsContainer tr,
      #projectsContainer td,
      #standaloneRoutesSection table,
      #standaloneRoutesSection tbody,
      #standaloneRoutesSection tr,
      #standaloneRoutesSection td {
        display: block;
        width: 100%;
      }
      #projectsContainer thead,
      #standaloneRoutesSection thead {
        display: none;
      }
      #projectsContainer tbody tr,
      #standaloneRoutesSection tbody tr {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px 10px;
        padding: 12px 14px;
        border-bottom: 1px solid var(--hm-border-rule);
      }
      #projectsContainer tbody tr:last-child,
      #standaloneRoutesSection tbody tr:last-child {
        border-bottom: none;
      }
      #projectsContainer tbody td,
      #standaloneRoutesSection tbody td {
        width: auto;
        padding: 0;
        border-bottom: none;
        min-width: 0;
      }
      #projectsContainer tbody td:nth-child(1) {
        order: 1;
        flex: 1 1 auto;
      }
      #projectsContainer tbody td:nth-child(3) {
        order: 2;
        margin-left: auto;
      }
      #projectsContainer tbody td:nth-child(2) {
        order: 3;
        flex: 0 0 100%;
      }
      #projectsContainer tbody td:nth-child(4) {
        order: 4;
      }
      #projectsContainer tbody td:nth-child(5) {
        order: 5;
      }
      #projectsContainer tbody td:nth-child(6) {
        order: 6;
        margin-left: auto;
      }
      #standaloneRoutesSection tbody td:nth-child(1) {
        flex: 1 1 auto;
      }
      #standaloneRoutesSection tbody td:nth-child(2),
      #standaloneRoutesSection tbody td:nth-child(5) {
        margin-left: auto;
      }
      .domain-link {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  </style>
</head>
<body>
  <main class="main-container">
    <div class="ledger-frame">
      <!-- Swiss Concrete Masthead Header -->
      <header class="carbon-masthead">
        <div class="masthead-container">
          <div class="masthead-left">
            <div class="brand-mark" title="Hostmagic Gateway">
              <img src="${getLogoDataUri()}" alt="Hostmagic" onerror="this.onerror=null; this.src='/__hostmagic/magichost.webp?v=1.2.0';" />
            </div>
            <div class="masthead-title-group">
              <div class="brand-name-row">
                <h1 class="brand-name">Hostmagic</h1>
                <span class="domain-badge">hostmagic.settings</span>
              </div>
              <div class="brand-subtitle">
                Hostmagic Gateway &middot; Local Reverse Proxy &amp; OAuth 2.0 Bridge
              </div>
            </div>
          </div>
          <div class="masthead-right">
            <button class="masthead-btn pwa-install-btn" id="pwaInstallBtn" onclick="installPwaApp()" title="Install Hostmagic PWA" style="display: none;">
              <span class="icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
              </span>
              <span>Install App</span>
            </button>
            <button class="masthead-btn btn-ghost" id="themeToggleBtn" onclick="toggleTheme()" title="Switch Light / Dark theme">
              <span class="icon" id="themeToggleIcon"></span>
              <span id="themeToggleText">Dark</span>
            </button>
            <div class="carbon-toggle-wrapper" id="autostartToggleWrapper" title="Automatically start Hostmagic Gateway when operating system boots" onclick="toggleAutostartSetting()">
              <span class="toggle-label-text">Start on Boot</span>
              <button type="button" class="carbon-toggle-switch" id="autostartToggleBtn" role="switch" aria-checked="false">
                <span class="carbon-toggle-status" id="autostartStatusText">OFF</span>
              </button>
            </div>
            <button class="masthead-btn" onclick="loadDashboard(true)" title="Refresh data">
              <span class="icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="23 4 23 10 17 10"></polyline>
                  <polyline points="1 20 1 14 7 14"></polyline>
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
                </svg>
              </span>
              <span>Refresh</span>
            </button>
            <button class="masthead-btn" id="btnRestartMasthead" onclick="restartFromMasthead()" title="Restart running projects">
              <span class="icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5A10 10 0 0 1 18.8 4.2M22 12.5a10 10 0 0 1-18.8 4.2"></path>
                </svg>
              </span>
              <span>Restart</span>
            </button>
            <button class="btn btn-secondary" onclick="openAddRouteModal()" title="Add Custom Route">
              <span>Custom Route</span>
            </button>
            <button class="btn btn-primary" onclick="openAddProjectModal()" title="Import Project">
              <span>+ Add Project</span>
            </button>
          </div>
        </div>
      </header>

      <!-- Divided 4-Column KPI Ledger -->
      <div class="metrics-grid">
        <div class="metric-tile">
          <div class="metric-tile-label"><span>Domains</span></div>
          <div class="metric-tile-value">
            <span id="metricDomains">{{DOMAIN_COUNT}}</span>
            <span class="metric-tile-sub">routing</span>
          </div>
        </div>
        <div class="metric-tile">
          <div class="metric-tile-label"><span>Running</span></div>
          <div class="metric-tile-value">
            <span id="metricRunningProjects">{{PROJECT_COUNT}}</span>
            <span class="metric-tile-sub" id="metricTotalProjects"></span>
          </div>
        </div>
        <div class="metric-tile">
          <div class="metric-tile-label"><span>Gateway</span></div>
          <div class="metric-tile-value accent">
            <span>:80</span>
            <span class="metric-tile-sub">active</span>
          </div>
        </div>
        <div class="metric-tile">
          <div class="metric-tile-label"><span>OAuth Bridge</span></div>
          <div class="metric-tile-value" style="font-size: clamp(14px, 1.5vw, 18px); font-family: 'IBM Plex Mono', monospace;">
            localhost:3000
          </div>
        </div>
      </div>

      <!-- Projects Section Toolbar -->
      <div class="toolbar-bar">
        <div class="toolbar-title">
          <span>Projects &amp; Services</span>
          <span class="toolbar-count" id="projectsTotalBadge"></span>
        </div>
        <div class="toolbar-actions">
          <button type="button" class="btn btn-tertiary btn-sm" onclick="toggleAllAccordions()" title="Expand or collapse all project cards">
            <span id="toggleAllIcon">&#9656;</span> <span id="toggleAllText">Expand All</span>
          </button>
          <div class="carbon-search-box">
            <span class="icon carbon-search-icon">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </span>
            <input
              type="text"
              id="searchInput"
              class="carbon-input"
              placeholder="Filter projects, domains, ports..."
              oninput="filterDashboard()"
            />
          </div>
        </div>
      </div>

      <!-- Projects List Ledger Rows -->
      <div id="projectsContainer" class="projects-list">
        <!-- Dynamically rendered project cards -->
      </div>
    </div>

    <!-- Standalone Routes Ledger (if any) -->
    <div id="standaloneContainer" class="standalone-section" style="display: none;">
      <div class="toolbar-bar" style="background-color: var(--hm-surface);">
        <div class="toolbar-title">
          <span>Standalone Custom Routes</span>
        </div>
      </div>
      <div class="table-responsive">
        <table>
          <thead>
            <tr>
              <th>Domain</th>
              <th class="num">Target Port</th>
              <th>Service</th>
              <th>Role</th>
              <th class="num">Actions</th>
            </tr>
          </thead>
          <tbody id="standaloneTableBody">
            <!-- Dynamically populated -->
          </tbody>
        </table>
      </div>
    </div>
  </main>

  <!-- Native Dialog for Logs -->
  <dialog id="logModal">
    <div class="dialog-header">
      <h3>
        <span class="icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="4 17 10 11 4 5"></polyline>
            <line x1="12" y1="19" x2="20" y2="19"></line>
          </svg>
        </span>
        <span>Logs: <span id="logModalTarget" style="font-family: 'IBM Plex Mono', monospace; color: var(--hm-accent-text);">service</span></span>
        <span class="badge badge-status-live" style="margin-left: 6px;">
          <span class="status-dot-live"></span> Live
        </span>
      </h3>
      <div class="dialog-controls">
        <label style="font-size: 12px; color: var(--hm-ink-secondary); display: flex; align-items: center; gap: 6px; cursor: pointer;">
          <input type="checkbox" id="autoScrollToggle" checked /> Auto-scroll
        </label>
        <button id="copyLogsBtn" class="btn btn-tertiary btn-sm" onclick="copyLogsToClipboard()">
          <span>Copy</span>
        </button>
        <button class="btn btn-tertiary btn-sm" onclick="clearTerminalView()">
          <span>Clear</span>
        </button>
        <button class="dialog-close-btn" onclick="closeLogModal()" title="Close dialog" aria-label="Close">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>
    <div class="dialog-body">
      <div id="terminalOutput" class="terminal-container"></div>
    </div>
  </dialog>

  <!-- Native Dialog for Adding Project -->
  <dialog id="addProjectModal">
    <div class="dialog-header">
      <h3>
        <span>Import Project into Dashboard</span>
      </h3>
      <button class="dialog-close-btn" onclick="closeAddProjectModal()" title="Close dialog" aria-label="Close">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
    <div class="dialog-body">
      <div class="form-group" style="margin-bottom: 0;">
        <label for="projectFolderPath">Project Directory Path</label>
        <div class="input-group-row">
          <input type="text" id="projectFolderPath" class="form-control" placeholder="e.g. C:\\Users\\dev\\projects\\my-app" />
          <button type="button" class="btn btn-secondary" id="btnBrowseFolder" onclick="browseFolderForImport()">
            <span>Browse Folder...</span>
          </button>
        </div>
        <p id="browseStatusMsg" style="font-size: 12.5px; color: var(--hm-ink-secondary); margin-top: 8px;">
          Select or enter the folder path containing a <code>.hostmagic.json</code> configuration file.
        </p>
      </div>
    </div>
    <div class="dialog-footer">
      <button class="btn btn-secondary" onclick="closeAddProjectModal()">Cancel</button>
      <button class="btn btn-primary" id="btnSubmitImport" onclick="submitNewProject()">Import Project</button>
    </div>
  </dialog>

  <!-- Native Dialog for Adding Custom Route -->
  <dialog id="addModal">
    <div class="dialog-header">
      <h3>
        <span>Register Custom Domain / Route</span>
      </h3>
      <button class="dialog-close-btn" onclick="closeAddModal()" title="Close dialog" aria-label="Close">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
    <div class="dialog-body">
      <div class="form-group">
        <label for="addProject">Project Identifier</label>
        <input type="text" id="addProject" class="form-control" placeholder="e.g. custom" />
      </div>
      <div class="form-group">
        <label for="addService">Service Name</label>
        <input type="text" id="addService" class="form-control" placeholder="e.g. web, api, docs" />
      </div>
      <div class="form-group">
        <label for="addDomain">Domain Name (resolves to port 80)</label>
        <input type="text" id="addDomain" class="form-control" placeholder="e.g. custom-app.test" />
      </div>
      <div class="form-group">
        <label for="addPort">Internal Target Port</label>
        <input type="number" id="addPort" class="form-control" placeholder="e.g. 5173, 4000" />
      </div>
      <div class="form-group" style="margin-bottom: 0;">
        <label for="addType">Service Role</label>
        <select id="addType" class="form-control">
          <option value="frontend">Frontend Application</option>
          <option value="backend">Backend API</option>
          <option value="custom" selected>Custom Service</option>
        </select>
      </div>
    </div>
    <div class="dialog-footer">
      <button class="btn btn-secondary" onclick="closeAddModal()">Cancel</button>
      <button class="btn btn-primary" onclick="submitNewRoute()">Register Route</button>
    </div>
  </dialog>

  <!-- Native Dialog for Customizing Project Appearance -->
  <dialog id="customizeModal">
    <div class="dialog-header">
      <h3>
        <span>Project Config: <span id="customizeProjectTitle" style="color: var(--hm-accent-text);">project</span></span>
      </h3>
      <button class="dialog-close-btn" onclick="closeCustomizeModal()" title="Close dialog" aria-label="Close">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
    <div class="dialog-body">
      <div class="form-group">
        <label>Live Card Border &amp; Icon Preview</label>
        <div id="customizePreviewCard" class="customize-preview-box">
          <span style="color: var(--hm-ink-secondary); font-size: 11px;">&#9656;</span>
          <span id="customizePreviewIcon" style="font-size: 16px;"></span>
          <span id="customizePreviewName" style="font-weight: 800; font-size: 15px;">project</span>
          <span class="badge badge-status-live" style="margin-left: 8px;">Live</span>
          <span style="font-size: 12px; color: var(--hm-ink-muted); margin-left: auto;">Preview</span>
        </div>
      </div>

      <div class="form-group">
        <label for="customizeIconSelect">Project Icon</label>
        <select id="customizeIconSelect" class="form-control" onchange="onIconSelectChange(this.value)">
        </select>
        <div id="customizeIconQuickGrid" class="icon-quick-grid">
        </div>
      </div>

      <div class="form-group">
        <label>Project Left Border Color</label>
        <div class="color-swatches" id="colorSwatchesContainer">
        </div>
        <div style="display: flex; align-items: center; gap: 8px; margin-top: 10px;">
          <input type="color" id="customizeColorPicker" oninput="onColorPickerInput(this.value)" style="width: 42px; height: 38px; padding: 2px; border: 1.5px solid var(--hm-border-strong); background: var(--hm-control-bg); cursor: pointer; border-radius: 0;" />
          <input type="text" id="customizeColorInput" class="form-control" placeholder="Hex color e.g. #d93200 or blank for status default" oninput="onColorTextInput(this.value)" style="font-family: 'IBM Plex Mono', monospace; font-size: 13px;" />
          <button type="button" class="btn btn-secondary" onclick="resetCustomizeColor()">Reset</button>
        </div>
        <p style="font-size: 12px; color: var(--hm-ink-muted); margin-top: 6px;">
          Choose a swatch, enter a hex value, or reset to follow running/stopped state.
        </p>
      </div>

      <div class="form-group" style="margin-bottom: 0; padding-top: 14px; border-top: 1px solid var(--hm-border-rule);">
        <label style="display: flex; align-items: center; justify-content: space-between; cursor: pointer; margin-bottom: 0;">
          <div>
            <div style="font-weight: 700; color: var(--hm-ink);">Auto-start on Gateway Launch</div>
            <div style="font-size: 12px; color: var(--hm-ink-muted); font-weight: normal; margin-top: 2px;">
              Automatically start this project whenever <code>hm start</code> is run.
            </div>
          </div>
          <input type="checkbox" id="customizeAutostartCheckbox" style="width: 18px; height: 18px; accent-color: var(--hm-accent); cursor: pointer;" />
        </label>
      </div>
    </div>
    <div class="dialog-footer">
      <button type="button" class="btn btn-danger-outline" id="customizeDeleteBtn" onclick="deleteCurrentProject()" style="margin-right: auto;" title="Delete project from dashboard, registry &amp; hosts file (files on disk remain untouched)">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: -2px; margin-right: 4px;"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
        Delete Project
      </button>
      <button class="btn btn-secondary" onclick="closeCustomizeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveProjectCustomization()">Save Config</button>
    </div>
  </dialog>

  <!-- Native Dialog for Opening Project in IDE / Terminal -->
  <dialog id="projectIdeModal">
    <div class="dialog-header">
      <h3>
        <span>Open <span id="projectIdeModalTarget" style="font-family: 'IBM Plex Mono', monospace; color: var(--hm-accent-text);">project</span> in IDE / Terminal</span>
      </h3>
      <button class="dialog-close-btn" onclick="closeProjectIdeModal()" title="Close dialog" aria-label="Close">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
    <div class="dialog-body">
      <div class="form-group" style="margin-bottom: 8px;">
        <input
          type="text"
          id="projectIdeSearchInput"
          class="form-control"
          placeholder="Filter IDEs (e.g. antigravity, claude, codex, vscode, pycharm, zed)..."
          oninput="filterProjectIdes()"
        />
      </div>
      <div class="dashboard-ide-grid" id="projectIdeButtonsContainer">
      </div>
    </div>
    <div class="dialog-footer">
      <button class="btn btn-secondary" onclick="closeProjectIdeModal()">Close</button>
    </div>
  </dialog>

  <!-- HTML5 Native Dialog for Decision Confirmations -->
  <dialog id="decisionModal" data-variant="danger" aria-labelledby="decisionModalTitle" aria-describedby="decisionModalMessage">
    <div class="dialog-header">
      <h3>
        <span class="icon decision-header-icon" id="decisionModalHeaderIcon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
        </span>
        <span id="decisionModalTitle">Confirm Action</span>
      </h3>
      <button type="button" class="dialog-close-btn" onclick="resolveDecisionModal(false)" title="Close dialog" aria-label="Close">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
    <div class="dialog-body">
      <div class="decision-body-content">
        <div class="decision-icon-badge" id="decisionModalBodyIcon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
        </div>
        <div class="decision-text-group">
          <p class="decision-message" id="decisionModalMessage"></p>
          <p class="decision-note" id="decisionModalNote" style="display: none;"></p>
        </div>
      </div>
    </div>
    <div class="dialog-footer">
      <button type="button" class="btn btn-secondary" id="decisionCancelBtn" onclick="resolveDecisionModal(false)">Cancel</button>
      <button type="button" class="btn btn-danger" id="decisionConfirmBtn" onclick="resolveDecisionModal(true)">Confirm</button>
    </div>
  </dialog>

  <!-- Ledger Notification Container -->
  <div id="sileo-toaster"></div>

  <script>
    // --- Available Project Icons ---
    const AVAILABLE_ICONS = [
      { id: 'box', name: 'Box / Package (Default)', svg: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line>' },
      { id: 'globe', name: 'Globe / Web Application', svg: '<circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>' },
      { id: 'server', name: 'Server / Backend API', svg: '<rect x="2" y="2" width="20" height="8" rx="0" ry="0"></rect><rect x="2" y="14" width="20" height="8" rx="0" ry="0"></rect><line x1="6" y1="6" x2="6.01" y2="6"></line><line x1="6" y1="18" x2="6.01" y2="18"></line>' },
      { id: 'database', name: 'Database / Data Store', svg: '<ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>' },
      { id: 'cpu', name: 'CPU / Microservice', svg: '<rect x="4" y="4" width="16" height="16"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="14" x2="23" y2="14"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="14" x2="4" y2="14"></line>' },
      { id: 'layout', name: 'Layout / Frontend UI', svg: '<rect x="3" y="3" width="18" height="18"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line>' },
      { id: 'layers', name: 'Layers / Fullstack', svg: '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>' },
      { id: 'terminal', name: 'Terminal / CLI Tool', svg: '<polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line>' },
      { id: 'code', name: 'Code / Script', svg: '<polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline>' },
      { id: 'zap', name: 'Zap / Fast Service', svg: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>' },
      { id: 'cloud', name: 'Cloud / Gateway', svg: '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"></path>' },
      { id: 'shield', name: 'Shield / Auth & Security', svg: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>' },
      { id: 'smartphone', name: 'Smartphone / Mobile App', svg: '<rect x="5" y="2" width="14" height="20"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line>' },
      { id: 'shopping-bag', name: 'Shopping Bag / E-Commerce', svg: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path>' },
      { id: 'activity', name: 'Activity / Monitoring', svg: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>' },
      { id: 'compass', name: 'Compass / Discovery', svg: '<circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>' },
      { id: 'folder', name: 'Folder / Workspace', svg: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>' },
      { id: 'star', name: 'Star / Featured', svg: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>' },
      { id: 'rocket', name: 'Rocket / Deployment', svg: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path>' },
      { id: 'coffee', name: 'Coffee / Utility', svg: '<path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line>' },
      { id: 'tool', name: 'Tool / Maintenance', svg: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>' },
      { id: 'feather', name: 'Feather / Lightweight', svg: '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"></path><line x1="16" y1="8" x2="2" y2="22"></line><line x1="17.5" y1="15" x2="9" y2="15"></line>' },
      { id: 'monitor', name: 'Monitor / Client', svg: '<rect x="2" y="3" width="20" height="14"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line>' },
      { id: 'lock', name: 'Lock / Private', svg: '<rect x="3" y="11" width="18" height="11"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path>' }
    ];

    const PRESET_COLORS = [
      { name: 'Signal Vermilion', hex: '#d93200' },
      { name: 'Cobalt Ink', hex: '#1442a6' },
      { name: 'Forest Signal', hex: '#0e6b3a' },
      { name: 'Carbon Ink', hex: '#0a0a0a' },
      { name: 'Signal Ochre', hex: '#b45309' },
      { name: 'Teal Steel', hex: '#0f766e' },
      { name: 'Crimson', hex: '#c81e1e' },
      { name: 'Stone Slate', hex: '#4a4a45' },
      { name: 'Cerulean', hex: '#0284c7' },
      { name: 'Marigold', hex: '#d97706' },
      { name: 'Emerald', hex: '#059669' },
      { name: 'Sienna', hex: '#9a3412' }
    ];

    const Icons = {
      chevron: '<span class="icon accordion-chevron"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg></span>',
      sliders: '<span class="icon"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg></span>',
      play: '<span class="icon"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg></span>',
      restart: '<span class="icon"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5A10 10 0 0 1 18.8 4.2M22 12.5a10 10 0 0 1-18.8 4.2"></path></svg></span>',
      stop: '<span class="icon"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="4" width="16" height="16"></rect></svg></span>',
      terminal: '<span class="icon"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg></span>',
      trash: '<span class="icon"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></span>',
      folder: '<span class="icon"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg></span>',
      box: '<span class="icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg></span>',
      globe: '<span class="icon"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg></span>',
      external: '<span class="icon"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg></span>',
      moon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>',
      sun: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>',
      check: '<span class="icon" style="color: var(--hm-live-ink);"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="20 6 9 17 4 12"></polyline></svg></span>',
      alert: '<span class="icon" style="color: var(--hm-warn-ink);"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg></span>',
      error: '<span class="icon" style="color: var(--hm-danger);"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg></span>'
    };

    AVAILABLE_ICONS.forEach(item => {
      Icons[item.id] = '<span class="icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + item.svg + '</svg></span>';
    });

    let allProjects = [];
    let allRoutes = {{INITIAL_JSON}};
    let activeLogTarget = null;
    let logInterval = null;
    let actionInProgress = false;

    // --- Accordion State Management (Default: Collapsed) ---
    const expandedProjects = new Set();

    function toggleProjectAccordion(name) {
      if (expandedProjects.has(name)) {
        expandedProjects.delete(name);
      } else {
        expandedProjects.add(name);
      }
      const card = document.getElementById('project-card-' + name);
      if (card) {
        card.classList.toggle('collapsed', !expandedProjects.has(name));
      }
      updateToggleAllBtn();
    }

    function toggleAllAccordions() {
      const anyExpanded = allProjects.length > 0 && allProjects.some(p => expandedProjects.has(p.name));
      if (anyExpanded) {
        expandedProjects.clear();
      } else {
        allProjects.forEach(p => expandedProjects.add(p.name));
      }
      filterDashboard();
      updateToggleAllBtn();
    }

    function updateToggleAllBtn() {
      const text = document.getElementById('toggleAllText');
      const icon = document.getElementById('toggleAllIcon');
      const anyExpanded = allProjects.length > 0 && allProjects.some(p => expandedProjects.has(p.name));
      if (text) text.textContent = anyExpanded ? 'Collapse All' : 'Expand All';
      if (icon) icon.innerHTML = anyExpanded ? '&#9662;' : '&#9656;';
    }

    // --- Concrete Signal Theme Management (Light Mode as Default) ---
    function initTheme() {
      const savedTheme = localStorage.getItem('hostmagic_theme');
      if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        updateThemeUI('dark');
      } else {
        document.documentElement.setAttribute('data-theme', 'light');
        updateThemeUI('light');
      }
    }

    function toggleTheme() {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('hostmagic_theme', next);
      updateThemeUI(next);
    }

    function updateThemeUI(theme) {
      const icon = document.getElementById('themeToggleIcon');
      const text = document.getElementById('themeToggleText');
      const metaTheme = document.getElementById('metaThemeColor');
      if (theme === 'dark') {
        if (icon) icon.innerHTML = Icons.sun;
        if (text) text.textContent = 'Light';
        if (metaTheme) metaTheme.setAttribute('content', '#2a2a2a');
      } else {
        if (icon) icon.innerHTML = Icons.moon;
        if (text) text.textContent = 'Dark';
        if (metaTheme) metaTheme.setAttribute('content', '#f4f3ee');
      }
    }

    initTheme();

    // --- Operating System Autostart Management ---
    let autostartEnabled = false;

    async function fetchAutostartStatus() {
      try {
        const res = await fetch('/__hostmagic/api/autostart');
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            updateAutostartUI(Boolean(data.enabled));
          }
        }
      } catch {}
    }

    function updateAutostartUI(enabled) {
      autostartEnabled = Boolean(enabled);
      const btn = document.getElementById('autostartToggleBtn');
      const statusText = document.getElementById('autostartStatusText');
      if (btn) btn.setAttribute('aria-checked', autostartEnabled ? 'true' : 'false');
      if (statusText) statusText.textContent = autostartEnabled ? 'ON' : 'OFF';
    }

    async function toggleAutostartSetting() {
      const nextState = !autostartEnabled;
      updateAutostartUI(nextState);
      try {
        const res = await fetch('/__hostmagic/api/autostart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ enabled: nextState })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          updateAutostartUI(Boolean(data.enabled));
          if (data.enabled) {
            sileo.success('Hostmagic configured to start on OS boot');
          } else {
            sileo.info('Start on OS boot disabled');
          }
        } else {
          updateAutostartUI(!nextState);
          sileo.error('Failed to change startup setting: ' + (data.error || 'Unknown error'));
        }
      } catch (err) {
        updateAutostartUI(!nextState);
        sileo.error('Error connecting to gateway: ' + err.message);
      }
    }

    fetchAutostartStatus();

    // --- Project Appearance & Customization ---
    let currentCustomizingProject = null;
    let currentSelectedIcon = 'box';
    let currentSelectedColor = '';

    function getProjectCustomizations() {
      try {
        const raw = localStorage.getItem('hostmagic_project_styles');
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    }

    function saveProjectCustomizations(data) {
      try {
        localStorage.setItem('hostmagic_project_styles', JSON.stringify(data));
      } catch {}
    }

    function getProjectCustomization(name, backendIcon, backendColor) {
      const all = getProjectCustomizations();
      const client = all[name.toLowerCase()] || {};
      return {
        icon: client.icon || backendIcon || 'box',
        color: client.color !== undefined ? client.color : (backendColor || '')
      };
    }

    let currentIdeProject = null;

    const DASHBOARD_IDES = [
      { id: 'antigravity', name: 'Antigravity', label: 'Open in Antigravity', primary: true },
      { id: 'claude', name: 'Claude Code', label: 'Open in Claude Code', primary: true },
      { id: 'codex', name: 'Codex', label: 'Open in Codex', primary: true },
      { id: 'vscode', name: 'VS Code', label: 'Open in VS Code', primary: true },
      { id: 'cursor', name: 'Cursor', label: 'Open in Cursor', primary: true },
      { id: 'terminal', name: 'Terminal', label: 'Open in Terminal', primary: true },
      { id: 'zed', name: 'Zed', label: 'Open in Zed' },
      { id: 'sublime', name: 'Sublime Text', label: 'Open in Sublime Text' },
      { id: 'notepadplusplus', name: 'Notepad++', label: 'Open in Notepad++' },
      { id: 'visualstudio', name: 'Visual Studio', label: 'Open in Visual Studio' },
      { id: 'webstorm', name: 'WebStorm', label: 'Open in WebStorm' },
      { id: 'datagrip', name: 'DataGrip', label: 'Open in DataGrip' },
      { id: 'pycharm', name: 'PyCharm', label: 'Open in PyCharm' },
      { id: 'intellij', name: 'IntelliJ IDEA', label: 'Open in IntelliJ IDEA' },
      { id: 'androidstudio', name: 'Android Studio', label: 'Open in Android Studio' },
      { id: 'phpstorm', name: 'PhpStorm', label: 'Open in PhpStorm' },
      { id: 'goland', name: 'GoLand', label: 'Open in GoLand' },
      { id: 'clion', name: 'CLion', label: 'Open in CLion' },
      { id: 'rider', name: 'Rider', label: 'Open in Rider' },
      { id: 'rubymine', name: 'RubyMine', label: 'Open in RubyMine' },
      { id: 'fleet', name: 'Fleet', label: 'Open in Fleet' },
      { id: 'windsurf', name: 'Windsurf', label: 'Open in Windsurf' },
      { id: 'void', name: 'Void', label: 'Open in Void' },
      { id: 'positron', name: 'Positron', label: 'Open in Positron' },
      { id: 'trae', name: 'Trae', label: 'Open in Trae' },
      { id: 'neovim', name: 'Neovim', label: 'Open in Neovim' },
      { id: 'helix', name: 'Helix', label: 'Open in Helix' },
      { id: 'emacs', name: 'Emacs', label: 'Open in Emacs' },
      { id: 'eclipse', name: 'Eclipse', label: 'Open in Eclipse' },
      { id: 'xcode', name: 'Xcode', label: 'Open in Xcode' },
      { id: 'explorer', name: 'File Explorer', label: 'Open in File Explorer' }
    ];

    function openProjectIdeModal(projectName) {
      currentIdeProject = projectName;
      const targetEl = document.getElementById('projectIdeModalTarget');
      if (targetEl) targetEl.textContent = projectName;
      const searchInput = document.getElementById('projectIdeSearchInput');
      if (searchInput) searchInput.value = '';

      renderProjectIdeButtons();
      const modal = document.getElementById('projectIdeModal');
      if (modal && typeof modal.showModal === 'function') {
        modal.showModal();
        if (searchInput) searchInput.focus();
      }
    }

    function closeProjectIdeModal() {
      const modal = document.getElementById('projectIdeModal');
      if (modal && typeof modal.close === 'function') {
        modal.close();
      }
      currentIdeProject = null;
    }

    function renderProjectIdeButtons(filter = '') {
      const container = document.getElementById('projectIdeButtonsContainer');
      if (!container) return;
      const cleanFilter = filter.toLowerCase().trim();

      const filtered = DASHBOARD_IDES.filter(ide =>
        !cleanFilter ||
        ide.name.toLowerCase().includes(cleanFilter) ||
        ide.label.toLowerCase().includes(cleanFilter) ||
        ide.id.toLowerCase().includes(cleanFilter)
      );

      if (filtered.length === 0) {
        container.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; color: var(--hm-ink-muted); padding: 24px;">No IDEs matching filter.</div>';
        return;
      }

      container.innerHTML = filtered.map(ide =>
        '<button type="button" class="btn-dashboard-ide' + (ide.primary ? ' primary' : '') + '" data-ide="' + escapeHtml(ide.id) + '" onclick="launchProjectIde(this.dataset.ide)" title="' + escapeHtml(ide.name) + '">' +
          '<span>' + escapeHtml(ide.name) + '</span>' +
          '<span style="font-family: IBM Plex Mono, monospace; font-size: 11px;">&rarr;</span>' +
        '</button>'
      ).join('');
    }

    function filterProjectIdes() {
      const query = (document.getElementById('projectIdeSearchInput')?.value || '');
      renderProjectIdeButtons(query);
    }

    async function launchProjectIde(ideId) {
      if (!currentIdeProject) return;
      const pName = currentIdeProject;
      sileo.info('Launching ' + ideId + ' for [' + pName + ']...');
      try {
        const res = await fetch('/__hostmagic/api/projects/open-ide', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ide: ideId, name: pName })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          sileo.success(data.message || 'Opened project in ' + ideId + '!');
          closeProjectIdeModal();
        } else if (data.needPath) {
          closeProjectIdeModal();
          sileo.info('Project folder not linked yet. Select project directory...');
          browseAndLinkProject(pName);
        } else {
          sileo.error('Could not open ' + ideId + ': ' + (data.error || data.message || 'Unknown error'));
        }
      } catch (err) {
        sileo.error('Error launching IDE: ' + err.message);
      }
    }

    function openCustomizeModal(projectName) {
      currentCustomizingProject = projectName;
      const titleEl = document.getElementById('customizeProjectTitle');
      const nameEl = document.getElementById('customizePreviewName');
      if (titleEl) titleEl.textContent = projectName;
      if (nameEl) nameEl.textContent = projectName;

      const p = allProjects.find(item => item.name.toLowerCase() === projectName.toLowerCase()) || {};
      const isRunning = p.status === 'running';
      const deleteBtn = document.getElementById('customizeDeleteBtn');
      if (deleteBtn) {
        deleteBtn.disabled = false;
        deleteBtn.title = isRunning
          ? 'Stop running services and delete project from dashboard, registry & hosts file (files on disk untouched)'
          : 'Delete project from dashboard, registry & hosts file (files on disk untouched)';
      }

      const current = getProjectCustomization(projectName, p.icon, p.color);
      currentSelectedIcon = current.icon || 'box';
      currentSelectedColor = current.color || '';

      const select = document.getElementById('customizeIconSelect');
      if (select && select.children.length === 0) {
        select.innerHTML = AVAILABLE_ICONS.map(i => '<option value="' + i.id + '">' + i.name + '</option>').join('');
      }
      if (select) select.value = currentSelectedIcon;

      const grid = document.getElementById('customizeIconQuickGrid');
      if (grid && grid.children.length === 0) {
        grid.innerHTML = AVAILABLE_ICONS.map(i =>
          '<button type="button" class="icon-quick-btn' + (i.id === currentSelectedIcon ? ' active' : '') + '" id="quick-icon-' + i.id + '" title="' + i.name + '" data-icon="' + i.id + '" onclick="onIconSelectChange(this.dataset.icon)">' +
            (Icons[i.id] || Icons.box) +
          '</button>'
        ).join('');
      }

      const swatches = document.getElementById('colorSwatchesContainer');
      if (swatches && swatches.children.length === 0) {
        swatches.innerHTML = PRESET_COLORS.map(c =>
          '<div class="color-swatch" id="swatch-' + c.hex.replace('#', '') + '" style="background-color: ' + c.hex + ';" title="' + c.name + ' (' + c.hex + ')" data-color="' + c.hex + '" onclick="onSelectColor(this.dataset.color)"></div>'
        ).join('');
      }

      const colorInput = document.getElementById('customizeColorInput');
      const colorPicker = document.getElementById('customizeColorPicker');
      if (colorInput) colorInput.value = currentSelectedColor;
      if (colorPicker) colorPicker.value = currentSelectedColor || '#d93200';

      const autostartCheck = document.getElementById('customizeAutostartCheckbox');
      if (autostartCheck) autostartCheck.checked = Boolean(p.autostart);

      updateCustomizePreview();
      const modal = document.getElementById('customizeModal');
      if (modal) modal.showModal();
    }

    function closeCustomizeModal() {
      const modal = document.getElementById('customizeModal');
      if (modal) modal.close();
      currentCustomizingProject = null;
    }

    function onIconSelectChange(iconId) {
      currentSelectedIcon = iconId;
      const select = document.getElementById('customizeIconSelect');
      if (select) select.value = iconId;
      updateCustomizePreview();
    }

    function onSelectColor(hex) {
      currentSelectedColor = hex;
      const colorInput = document.getElementById('customizeColorInput');
      const colorPicker = document.getElementById('customizeColorPicker');
      if (colorInput) colorInput.value = hex;
      if (colorPicker) colorPicker.value = hex;
      updateCustomizePreview();
    }

    function onColorPickerInput(hex) {
      currentSelectedColor = hex;
      const colorInput = document.getElementById('customizeColorInput');
      if (colorInput) colorInput.value = hex;
      updateCustomizePreview();
    }

    function onColorTextInput(val) {
      currentSelectedColor = (val || '').trim();
      if (/^#[0-9a-f]{3,8}$/i.test(currentSelectedColor)) {
        const colorPicker = document.getElementById('customizeColorPicker');
        if (colorPicker) colorPicker.value = currentSelectedColor;
      }
      updateCustomizePreview();
    }

    function resetCustomizeColor() {
      currentSelectedColor = '';
      const colorInput = document.getElementById('customizeColorInput');
      if (colorInput) colorInput.value = '';
      updateCustomizePreview();
    }

    function updateCustomizePreview() {
      const previewCard = document.getElementById('customizePreviewCard');
      const previewIcon = document.getElementById('customizePreviewIcon');
      if (previewIcon) {
        previewIcon.innerHTML = Icons[currentSelectedIcon] || Icons.box;
      }
      if (previewCard) {
        previewCard.style.borderLeftColor = currentSelectedColor || 'var(--hm-accent)';
      }

      document.querySelectorAll('.icon-quick-btn').forEach(b => b.classList.remove('active'));
      const activeBtn = document.getElementById('quick-icon-' + currentSelectedIcon);
      if (activeBtn) activeBtn.classList.add('active');

      document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
      if (currentSelectedColor) {
        const hexKey = currentSelectedColor.replace('#', '').toLowerCase();
        const sw = document.getElementById('swatch-' + hexKey);
        if (sw) sw.classList.add('active');
      }
    }

    async function saveProjectCustomization() {
      if (!currentCustomizingProject) return;
      const name = currentCustomizingProject;
      const styles = getProjectCustomizations();
      styles[name.toLowerCase()] = {
        icon: currentSelectedIcon,
        color: currentSelectedColor
      };
      saveProjectCustomizations(styles);

      const autostartCheck = document.getElementById('customizeAutostartCheckbox');
      const isAutostart = autostartCheck ? autostartCheck.checked : false;

      const proj = allProjects.find(item => item.name.toLowerCase() === name.toLowerCase());
      if (proj) proj.autostart = isAutostart;

      fetch('/__hostmagic/api/projects/customize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name,
          icon: currentSelectedIcon,
          color: currentSelectedColor,
          autostart: isAutostart
        })
      }).catch(() => {});

      closeCustomizeModal();
      filterDashboard();
      showToast('Settings updated for [' + name + ']');
    }

    async function toggleProjectAutostart(name) {
      const proj = allProjects.find(p => p.name.toLowerCase() === name.toLowerCase());
      const newStatus = !Boolean(proj?.autostart);

      if (proj) proj.autostart = newStatus;
      const toggleEl = document.getElementById('autostart-toggle-' + name);
      if (toggleEl) {
        toggleEl.classList.toggle('active', newStatus);
        const st = toggleEl.querySelector('.autostart-state-tag');
        if (st) st.textContent = newStatus ? 'ON' : 'OFF';
      }

      try {
        const res = await fetch('/__hostmagic/api/projects/autostart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, autostart: newStatus })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          if (newStatus) {
            sileo.success('Auto-start enabled for [' + name + ']');
          } else {
            sileo.info('Auto-start disabled for [' + name + ']');
          }
        } else {
          if (proj) proj.autostart = !newStatus;
          if (toggleEl) {
            toggleEl.classList.toggle('active', !newStatus);
            const st = toggleEl.querySelector('.autostart-state-tag');
            if (st) st.textContent = !newStatus ? 'ON' : 'OFF';
          }
          sileo.error('Failed to update autostart: ' + (data.error || 'Unknown error'));
        }
      } catch (err) {
        if (proj) proj.autostart = !newStatus;
        if (toggleEl) {
          toggleEl.classList.toggle('active', !newStatus);
          const st = toggleEl.querySelector('.autostart-state-tag');
          if (st) st.textContent = !newStatus ? 'ON' : 'OFF';
        }
        sileo.error('Error updating autostart: ' + err.message);
      }
    }

    function cleanAnsi(str) {
      if (!str) return '';
      return str.replace(/[\\u001b\\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g, '');
    }

    // --- Ledger Notification Engine (preserves sileo API) ---
    const sileo = (function() {
      function getToaster() {
        let toaster = document.getElementById('sileo-toaster');
        if (!toaster) {
          toaster = document.createElement('div');
          toaster.id = 'sileo-toaster';
          document.body.appendChild(toaster);
        }
        return toaster;
      }

      function dismiss(toastEl) {
        if (!toastEl || toastEl.classList.contains('sileo-dismissing')) return;
        toastEl.classList.add('sileo-dismissing');
        setTimeout(() => {
          if (toastEl.parentNode) toastEl.parentNode.removeChild(toastEl);
        }, 150);
      }

      function show(message, type = 'info', duration = 3400) {
        const text = typeof message === 'object' && message ? (message.title || message.message || JSON.stringify(message)) : String(message || '');
        const validTypes = ['success', 'error', 'warning', 'info'];
        const toastType = validTypes.includes(type) ? type : 'info';
        const toaster = getToaster();

        const toast = document.createElement('div');
        toast.className = 'sileo-toast ' + toastType;

        const iconCapsule = document.createElement('div');
        iconCapsule.className = 'sileo-icon-capsule ' + toastType;

        const content = document.createElement('div');
        content.className = 'sileo-content';
        content.textContent = text;

        const closeBtn = document.createElement('button');
        closeBtn.className = 'sileo-close-btn';
        closeBtn.title = 'Dismiss';
        closeBtn.setAttribute('aria-label', 'Dismiss');
        closeBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
        closeBtn.onclick = (e) => {
          e.stopPropagation();
          dismiss(toast);
        };

        const progress = document.createElement('div');
        progress.className = 'sileo-progress';
        const progressBar = document.createElement('div');
        progressBar.className = 'sileo-progress-bar';
        progressBar.style.animationDuration = duration + 'ms';
        progress.appendChild(progressBar);

        toast.appendChild(iconCapsule);
        toast.appendChild(content);
        toast.appendChild(closeBtn);
        toast.appendChild(progress);

        toast.onclick = () => dismiss(toast);

        toaster.appendChild(toast);

        let timer = setTimeout(() => {
          dismiss(toast);
        }, duration);

        toast.addEventListener('mouseenter', () => {
          clearTimeout(timer);
          progressBar.style.animationPlayState = 'paused';
        });

        toast.addEventListener('mouseleave', () => {
          timer = setTimeout(() => dismiss(toast), 1500);
          progressBar.style.animationPlayState = 'running';
        });

        return toast;
      }

      return {
        show,
        success: (msg, dur) => show(msg, 'success', dur || 3400),
        error: (msg, dur) => show(msg, 'error', dur || 4500),
        warning: (msg, dur) => show(msg, 'warning', dur || 3800),
        info: (msg, dur) => show(msg, 'info', dur || 3400),
        dismiss,
        clear: () => {
          const toaster = document.getElementById('sileo-toaster');
          if (toaster) toaster.innerHTML = '';
        }
      };
    })();

    window.sileo = sileo;

    function showToast(msg, type = 'info') {
      if (typeof msg === 'string') {
        const lower = msg.toLowerCase();
        if (type === 'info') {
          if (lower.includes('error') || lower.includes('failed') || lower.includes('fail')) {
            type = 'error';
          } else if (lower.includes('success') || lower.includes('started') || lower.includes('updated') || lower.includes('linked') || lower.includes('imported') || lower.includes('registered') || lower.includes('copied')) {
            type = 'success';
          } else if (lower.includes('warning') || lower.includes('no logs')) {
            type = 'warning';
          }
        }
      }
      return sileo.show(msg, type);
    }

    function escapeHtml(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function renderDashboard(projectsToRender, routesToRender) {
      const container = document.getElementById('projectsContainer');
      if (!container) return;

      const totalBadge = document.getElementById('projectsTotalBadge');
      if (totalBadge) {
        totalBadge.textContent = '(' + allProjects.length + ' registered)';
      }

      if (!projectsToRender || projectsToRender.length === 0) {
        container.innerHTML = \`
          <div class="empty-state">
            <h3>No projects registered yet</h3>
            <p>Run <code>hm init</code> in your project repository or click <strong>+ Add Project</strong> above to import an existing directory.</p>
          </div>
        \`;
      } else {
        container.innerHTML = projectsToRender.map(p => {
          const isRunning = p.status === 'running';
          const cardClass = isRunning ? 'running' : 'stopped';
          const isCollapsed = !expandedProjects.has(p.name);
          const collapsedClass = isCollapsed ? ' collapsed' : '';

          const mainActionBtn = isRunning
            ? \`<button class="btn btn-secondary btn-sm" id="btn-restart-\${escapeHtml(p.name)}" onclick="event.stopPropagation(); restartProject('\${escapeHtml(p.name)}', '\${escapeHtml(p.path)}')" title="Restart project services">
                \${Icons.restart} Restart
              </button>
              <button class="btn btn-danger btn-sm" onclick="event.stopPropagation(); stopProject('\${escapeHtml(p.name)}')">
                \${Icons.stop} Stop
              </button>\`
            : \`<button class="btn btn-primary btn-sm" id="btn-play-\${escapeHtml(p.name)}" onclick="event.stopPropagation(); startProject('\${escapeHtml(p.name)}', '\${escapeHtml(p.path)}')">
                \${Icons.play} Start
              </button>\`;

          const projectLogBtn = isRunning
            ? \`<button class="btn-action" onclick="event.stopPropagation(); openLogModal('\${escapeHtml(p.name)}', 'all')">
                \${Icons.terminal} Logs
              </button>\`
            : '';

          const services = p.services || [];
          const serviceLabel = services.length === 1 ? 'service' : 'services';
          const statusInline = isRunning
            ? \`Live &middot; \${services.length} \${serviceLabel}\`
            : \`Stopped &middot; \${services.length} \${serviceLabel}\`;

          const rowsHtml = services.map(s => {
            const role = (s.type || 'custom').toLowerCase();
            const typeBadgeClass = role === 'frontend' ? 'badge-frontend' : (role === 'backend' ? 'badge-backend' : 'badge-custom');
            const roleText = role === 'frontend' ? 'Frontend' : (role === 'backend' ? 'Backend' : 'Custom');
            const domain = s.domain || (p.name + '.' + (p.tld || 'test'));
            const livePort = s.livePort || s.port || '-';
            const sIsLive = isRunning;

            const domainHtml = sIsLive
              ? \`<a href="http://\${encodeURIComponent(domain)}" target="_blank" class="domain-link">
                  \${escapeHtml(domain)} \${Icons.external}
                </a>\`
              : \`<span class="domain-link stopped">
                  \${escapeHtml(domain)}
                </span>\`;

            const sStatusHtml = sIsLive
              ? '<span class="badge badge-status-live">Live</span>'
              : '<span class="badge badge-status-stopped">Offline</span>';

            const sActionHtml = sIsLive
              ? \`<button class="btn-action" onclick="openLogModal('\${escapeHtml(domain)}', '\${escapeHtml(s.name)}')">
                  \${Icons.terminal} Logs
                </button>\`
              : '<span style="color: var(--hm-ink-muted);">&mdash;</span>';

            return \`
              <tr>
                <td style="font-weight: 700;">\${escapeHtml(s.name)}</td>
                <td>\${domainHtml}</td>
                <td class="num"><span class="port-num">\${livePort !== '-' ? ':' + livePort : 'auto'}</span></td>
                <td><span class="badge \${typeBadgeClass}">\${escapeHtml(roleText)}</span></td>
                <td>\${sStatusHtml}</td>
                <td class="num">\${sActionHtml}</td>
              </tr>
            \`;
          }).join('');

          const customStyle = getProjectCustomization(p.name, p.icon, p.color);
          const chosenIconKey = customStyle.icon || 'box';
          const projectIcon = Icons[chosenIconKey] || Icons.box;
          const customBorderColor = customStyle.color || '';
          const borderStyleAttr = customBorderColor
            ? \`style="--project-border: \${escapeHtml(customBorderColor)}; border-left-color: \${escapeHtml(customBorderColor)} !important;"\`
            : '';

          return \`
            <div class="project-card \${cardClass}\${collapsedClass}" id="project-card-\${escapeHtml(p.name)}" \${borderStyleAttr}>
              <div class="project-card-header" onclick="toggleProjectAccordion('\${escapeHtml(p.name)}')">
                <div class="project-meta">
                  \${Icons.chevron}
                  <span class="project-color-sq"></span>
                  <span class="project-name" title="Click to customize appearance" onclick="event.stopPropagation(); openCustomizeModal('\${escapeHtml(p.name)}')">
                    \${projectIcon} \${escapeHtml(p.name)}
                  </span>
                  <span class="project-status-inline">\${statusInline}</span>
                  \${p.path
                    ? \`<span class="project-path" title="\${escapeHtml(p.path)}" onclick="event.stopPropagation()">\${escapeHtml(p.path)}</span>\`
                    : \`<button type="button" class="btn-link-folder" onclick="event.stopPropagation(); browseAndLinkProject('\${escapeHtml(p.name)}')" title="Browse and link project folder">\${Icons.folder} Link Folder</button>\`
                  }
                </div>
                <div class="project-actions" onclick="event.stopPropagation()">
                  <div class="project-autostart-toggle\${p.autostart ? ' active' : ''}"
                       id="autostart-toggle-\${escapeHtml(p.name)}"
                       data-name="\${escapeHtml(p.name)}"
                       onclick="event.stopPropagation(); toggleProjectAutostart(this.dataset.name)"
                       title="Auto-start project whenever 'hm start' is run">
                    <span>Auto-start:</span>
                    <span class="autostart-state-tag">\${p.autostart ? 'ON' : 'OFF'}</span>
                  </div>
                  <button type="button" class="btn-action" title="Open project in IDE or Terminal" onclick="openProjectIdeModal('\${escapeHtml(p.name)}')">
                    Open in...
                  </button>
                  <button type="button" class="btn-action" title="Configure project appearance &amp; settings" onclick="openCustomizeModal('\${escapeHtml(p.name)}')">
                    \${Icons.sliders} Config
                  </button>
                  \${projectLogBtn}
                  \${mainActionBtn}
                </div>
              </div>
              <div class="project-card-body">
                <div class="table-responsive">
                  <table>
                    <thead>
                      <tr>
                        <th>Service</th>
                        <th>Domain</th>
                        <th class="num">Port</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th class="num">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      \${rowsHtml || '<tr><td colspan="6" style="text-align: center; color: var(--hm-ink-muted); padding: 16px;">No services configured.</td></tr>'}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          \`;
        }).join('');
      }

      // Render Standalone Routes
      const standaloneContainer = document.getElementById('standaloneContainer');
      const standaloneBody = document.getElementById('standaloneTableBody');
      const standaloneRoutes = (routesToRender || []).filter(r => r.projectName === 'standalone' || r.projectName === 'custom');

      if (standaloneRoutes.length > 0) {
        standaloneContainer.style.display = 'block';
        standaloneBody.innerHTML = standaloneRoutes.map(r => \`
          <tr>
            <td>
              <a href="http://\${encodeURIComponent(r.domain)}" target="_blank" class="domain-link">
                \${escapeHtml(r.domain)} \${Icons.external}
              </a>
            </td>
            <td class="num"><span class="port-num">:\${r.targetPort}</span></td>
            <td>\${escapeHtml(r.serviceName || r.domain.split('.')[0])}</td>
            <td><span class="badge badge-custom">\${escapeHtml((r.type || 'custom'))}</span></td>
            <td class="num">
              <button class="btn-action btn-action-delete" onclick="deleteRoute('\${escapeHtml(r.domain)}')">
                \${Icons.trash} Remove
              </button>
            </td>
          </tr>
        \`).join('');
      } else {
        standaloneContainer.style.display = 'none';
      }

      updateToggleAllBtn();
    }

    function filterDashboard() {
      const q = document.getElementById('searchInput').value.toLowerCase().trim();
      if (!q) {
        renderDashboard(allProjects, allRoutes);
        return;
      }
      const filtered = allProjects.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.path && p.path.toLowerCase().includes(q)) ||
        (p.services && p.services.some(s =>
          s.name.toLowerCase().includes(q) ||
          (s.domain && s.domain.toLowerCase().includes(q)) ||
          String(s.port || '').includes(q)
        ))
      );
      renderDashboard(filtered, allRoutes);
    }

    async function loadDashboard(showNotice) {
      if (actionInProgress) return;
      try {
        const [projRes, statusRes] = await Promise.all([
          fetch('/__hostmagic/api/projects', { cache: 'no-store' }),
          fetch('/__hostmagic/api/status', { cache: 'no-store' })
        ]);

        if (projRes.ok) {
          const projData = await projRes.json();
          const rawProjects = projData.projects || [];
          const dedupMap = new Map();
          for (const p of rawProjects) {
            if (p && p.name) {
              const k = p.name.toLowerCase();
              if (!dedupMap.has(k) || (p.path && !dedupMap.get(k).path)) {
                dedupMap.set(k, p);
              }
            }
          }
          allProjects = Array.from(dedupMap.values());
          const runningCount = allProjects.filter(p => p.status === 'running').length;
          const runningEl = document.getElementById('metricRunningProjects');
          if (runningEl) runningEl.textContent = runningCount;
          const totalEl = document.getElementById('metricTotalProjects');
          if (totalEl) totalEl.textContent = '/ ' + allProjects.length + ' total';
        }

        if (statusRes.ok) {
          const statusData = await statusRes.json();
          allRoutes = statusData.routes || [];
          const domainsEl = document.getElementById('metricDomains');
          if (domainsEl) domainsEl.textContent = allRoutes.length;
        }

        filterDashboard();
        if (showNotice) showToast('Dashboard refreshed');
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      }
    }

    // --- HTML5 Decision Confirmation Modal ---
    const decisionModal = document.getElementById('decisionModal');
    let pendingDecisionResolve = null;

    if (decisionModal) {
      decisionModal.addEventListener('close', () => {
        if (pendingDecisionResolve) {
          const resolve = pendingDecisionResolve;
          pendingDecisionResolve = null;
          resolve(decisionModal.returnValue === 'confirm');
        }
      });

      decisionModal.addEventListener('click', (e) => {
        if (e.target === decisionModal) {
          resolveDecisionModal(false);
        }
      });
    }

    function resolveDecisionModal(confirmed) {
      const resolve = pendingDecisionResolve;
      pendingDecisionResolve = null;
      if (decisionModal && decisionModal.open) {
        decisionModal.close(confirmed ? 'confirm' : 'cancel');
      }
      if (resolve) {
        resolve(Boolean(confirmed));
      }
    }

    function showDecisionModal(options) {
      const opts = options || {};
      if (!decisionModal || typeof decisionModal.showModal !== 'function') {
        return Promise.resolve(window.confirm(opts.message || 'Are you sure?'));
      }

      if (pendingDecisionResolve) {
        const prevResolve = pendingDecisionResolve;
        pendingDecisionResolve = null;
        prevResolve(false);
      }

      const variant = opts.variant || 'danger';
      decisionModal.setAttribute('data-variant', variant);

      const titleEl = document.getElementById('decisionModalTitle');
      const headerIconEl = document.getElementById('decisionModalHeaderIcon');
      const bodyIconEl = document.getElementById('decisionModalBodyIcon');
      const msgEl = document.getElementById('decisionModalMessage');
      const noteEl = document.getElementById('decisionModalNote');
      const cancelBtn = document.getElementById('decisionCancelBtn');
      const confirmBtn = document.getElementById('decisionConfirmBtn');

      const alertSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';
      const infoSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';
      const iconMarkup = variant === 'primary' ? infoSvg : alertSvg;

      if (headerIconEl) headerIconEl.innerHTML = iconMarkup;
      if (bodyIconEl) bodyIconEl.innerHTML = iconMarkup;
      if (titleEl) titleEl.textContent = opts.title || 'Confirm Action';
      if (msgEl) msgEl.textContent = opts.message || '';
      if (noteEl) {
        if (opts.note) {
          noteEl.textContent = opts.note;
          noteEl.style.display = 'block';
        } else {
          noteEl.textContent = '';
          noteEl.style.display = 'none';
        }
      }
      if (cancelBtn) cancelBtn.textContent = opts.cancelText || 'Cancel';
      if (confirmBtn) {
        confirmBtn.textContent = opts.confirmText || 'Confirm';
        confirmBtn.className = 'btn ' + (variant === 'primary' ? 'btn-primary' : 'btn-danger');
      }

      return new Promise((resolve) => {
        pendingDecisionResolve = resolve;
        if (decisionModal.open) decisionModal.close();
        decisionModal.showModal();
        if (cancelBtn) cancelBtn.focus();
      });
    }

    // --- Project Start / Stop Controls ---
    async function startProject(name, path) {
      if (!path) {
        await browseAndLinkProject(name);
        return;
      }
      const btn = document.getElementById('btn-play-' + name);
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = 'Starting...';
      }
      actionInProgress = true;
      try {
        const res = await fetch('/__hostmagic/api/projects/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, path })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          sileo.success('Project [' + name + '] started successfully');
        } else {
          sileo.error('Failed to start project: ' + (data.error || 'Unknown error'));
        }
      } catch (err) {
        sileo.error('Error connecting to Hostmagic gateway: ' + err.message);
      } finally {
        actionInProgress = false;
        await loadDashboard();
      }
    }

    async function stopProject(name) {
      const confirmed = await showDecisionModal({
        title: 'Stop Project',
        message: 'Stop all running services for project [' + name + ']?',
        note: 'Active local service processes for this project will be terminated.',
        confirmText: 'Stop Project',
        cancelText: 'Cancel',
        variant: 'danger'
      });
      if (!confirmed) {
        return;
      }
      actionInProgress = true;
      try {
        const res = await fetch('/__hostmagic/api/projects/stop', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          sileo.info('Project [' + name + '] stopped cleanly');
        } else {
          sileo.error('Failed to stop project: ' + (data.error || 'Unknown error'));
        }
      } catch (err) {
        sileo.error('Error communicating with Hostmagic gateway: ' + err.message);
      } finally {
        actionInProgress = false;
        await loadDashboard();
      }
    }

    async function restartProject(name, path) {
      if (!path) {
        await browseAndLinkProject(name);
        return;
      }
      const btn = document.getElementById('btn-restart-' + name);
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span class="icon spin"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5A10 10 0 0 1 18.8 4.2M22 12.5a10 10 0 0 1-18.8 4.2"></path></svg></span> Restarting...';
      }
      actionInProgress = true;
      try {
        const res = await fetch('/__hostmagic/api/projects/restart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, path })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          sileo.success('Project [' + name + '] restarted successfully');
        } else {
          sileo.error('Failed to restart project: ' + (data.error || 'Unknown error'));
        }
      } catch (err) {
        sileo.error('Error restarting project: ' + err.message);
      } finally {
        actionInProgress = false;
        await loadDashboard();
      }
    }

    async function restartFromMasthead() {
      const running = allProjects.filter(p => p.status === 'running');
      if (running.length === 0) {
        sileo.info('No projects are currently running to restart.');
        await loadDashboard(true);
        return;
      }
      const btn = document.getElementById('btnRestartMasthead');
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span class="icon spin"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5A10 10 0 0 1 18.8 4.2M22 12.5a10 10 0 0 1-18.8 4.2"></path></svg></span> <span>Restarting...</span>';
      }
      actionInProgress = true;
      try {
        const res = await fetch('/__hostmagic/api/projects/restart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({})
        });
        const data = await res.json();
        if (res.ok && data.success) {
          sileo.success('Restarted ' + (data.restarted?.length || running.length) + ' running project(s)');
        } else {
          sileo.error('Failed to restart projects: ' + (data.error || 'Unknown error'));
        }
      } catch (err) {
        sileo.error('Error restarting projects: ' + err.message);
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<span class="icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5A10 10 0 0 1 18.8 4.2M22 12.5a10 10 0 0 1-18.8 4.2"></path></svg></span> <span>Restart</span>';
        }
        actionInProgress = false;
        await loadDashboard();
      }
    }

    async function removeProject(name, mode) {
      const proj = allProjects.find(item => item.name.toLowerCase() === name.toLowerCase());
      const isRunning = proj && proj.status === 'running';
      const isDeleteMode = mode === 'delete';
      const promptMsg = isDeleteMode
        ? (isRunning
            ? 'Stop running services and delete project [' + name + '] from Hostmagic dashboard, registry, and system hosts file?'
            : 'Delete project [' + name + '] from Hostmagic dashboard, registry, and system hosts file?')
        : 'Remove project [' + name + '] from Hostmagic dashboard, registry, and system hosts file?';
      const promptNote = isDeleteMode
        ? 'Your files on disk will NOT be deleted.'
        : 'Files on disk will remain untouched.';

      const confirmed = await showDecisionModal({
        title: isDeleteMode ? 'Delete Project' : 'Remove Project',
        message: promptMsg,
        note: promptNote,
        confirmText: isDeleteMode ? 'Delete Project' : 'Remove Project',
        cancelText: 'Cancel',
        variant: 'danger'
      });
      if (!confirmed) {
        return;
      }

      closeCustomizeModal();
      actionInProgress = true;
      sileo.info('Removing project [' + name + ']...');

      try {
        const res = await fetch('/__hostmagic/api/projects', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success !== false) {
          expandedProjects.delete(name);
          const styles = getProjectCustomizations();
          if (styles[name.toLowerCase()]) {
            delete styles[name.toLowerCase()];
            saveProjectCustomizations(styles);
          }
          if (data.hostsCleared === false) {
            sileo.warning('Project [' + name + '] removed from dashboard (hosts file not updated: ' + (data.hostsError || 'elevation required') + ')');
          } else {
            sileo.success('Project [' + name + '] removed from dashboard and hosts file');
          }
        } else {
          sileo.error('Failed to remove project: ' + (data.error || 'Unknown error'));
        }
      } catch (err) {
        sileo.error('Error removing project: ' + err.message);
      } finally {
        actionInProgress = false;
        await loadDashboard();
      }
    }

    async function forgetProject(name) {
      await removeProject(name, 'forget');
    }

    async function forgetCurrentProject() {
      if (!currentCustomizingProject) return;
      await removeProject(currentCustomizingProject, 'forget');
    }

    async function deleteCurrentProject() {
      if (!currentCustomizingProject) return;
      await removeProject(currentCustomizingProject, 'delete');
    }

    // --- Modal Logs ---
    const logModal = document.getElementById('logModal');
    if (logModal) {
      logModal.addEventListener('close', () => {
        if (logInterval) {
          clearInterval(logInterval);
          logInterval = null;
        }
        activeLogTarget = null;
      });
    }

    function openLogModal(target, serviceName) {
      activeLogTarget = target;
      document.getElementById('logModalTarget').textContent = target + (serviceName && serviceName !== 'all' ? ' (' + serviceName + ')' : '');
      document.getElementById('terminalOutput').innerHTML = '<div class="terminal-empty">Connecting to live log stream...</div>';
      logModal.showModal();
      fetchLogs();
      logInterval = setInterval(fetchLogs, 1200);
    }

    function closeLogModal() {
      if (logInterval) {
        clearInterval(logInterval);
        logInterval = null;
      }
      activeLogTarget = null;
      logModal.close();
    }

    function clearTerminalView() {
      document.getElementById('terminalOutput').innerHTML = '<div class="terminal-empty">Log view cleared. Waiting for new output...</div>';
    }

    async function copyLogsToClipboard() {
      const terminal = document.getElementById('terminalOutput');
      const text = terminal ? terminal.textContent : '';
      if (!text || text.includes('Connecting to live log stream...') || text.includes('No logs recorded yet') || text.includes('Log view cleared.')) {
        showToast('No logs to copy');
        return;
      }

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }

        const btn = document.getElementById('copyLogsBtn');
        const origHtml = btn.innerHTML;
        btn.innerHTML = Icons.check + ' Copied';
        showToast('Logs copied to clipboard');
        setTimeout(() => {
          btn.innerHTML = origHtml;
        }, 2000);
      } catch (err) {
        showToast('Failed to copy logs');
      }
    }

    async function fetchLogs() {
      if (!activeLogTarget) return;
      try {
        const res = await fetch('/__hostmagic/api/logs?target=' + encodeURIComponent(activeLogTarget));
        if (res.ok) {
          const data = await res.json();
          const terminal = document.getElementById('terminalOutput');
          if (data.logs && data.logs.length > 0) {
            const shouldScroll = document.getElementById('autoScrollToggle').checked;
            terminal.textContent = data.logs.map(cleanAnsi).join('\\n');
            if (shouldScroll) {
              terminal.scrollTop = terminal.scrollHeight;
            }
          } else {
            terminal.innerHTML = '<div class="terminal-empty">No logs recorded yet for ' + escapeHtml(activeLogTarget) + '</div>';
          }
        }
      } catch (err) {}
    }

    // --- Add Project Modal ---
    const addProjectModal = document.getElementById('addProjectModal');
    function openAddProjectModal() {
      const status = document.getElementById('browseStatusMsg');
      if (status) {
        status.innerHTML = 'Select or enter the folder path containing a <code>.hostmagic.json</code> configuration file.';
      }
      addProjectModal.showModal();
    }
    function closeAddProjectModal() {
      addProjectModal.close();
    }

    async function browseFolderForImport() {
      const btn = document.getElementById('btnBrowseFolder');
      const status = document.getElementById('browseStatusMsg');
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = 'Browsing...';
      }
      if (status) {
        status.innerHTML = '<span style="color: var(--hm-accent);">' + Icons.folder + ' Selecting folder in OS dialog...</span>';
      }
      try {
        const res = await fetch('/__hostmagic/api/projects/pick-folder', { method: 'POST' });
        const data = await res.json();
        if (data.success && data.path) {
          document.getElementById('projectFolderPath').value = data.path;
          if (data.hasConfig && data.config) {
            status.innerHTML = '<span style="color: var(--hm-live-ink);">' + Icons.check + ' Found .hostmagic.json for [<strong>' + escapeHtml(data.config.name || 'project') + '</strong>]</span>';
          } else {
            status.innerHTML = '<span style="color: var(--hm-warn-ink);">' + Icons.alert + ' Note: .hostmagic.json was not found in this folder yet.</span>';
          }
        } else if (data.cancelled) {
          if (status) status.innerHTML = 'Folder selection was cancelled.';
        }
      } catch (err) {
        if (status) status.innerHTML = '<span style="color: var(--hm-danger);">' + Icons.error + ' Error opening folder picker: ' + escapeHtml(err.message) + '</span>';
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<span>Browse Folder...</span>';
        }
      }
    }

    async function browseAndLinkProject(name) {
      showToast('Opening folder picker for [' + name + ']...');
      try {
        const res = await fetch('/__hostmagic/api/projects/pick-folder', { method: 'POST' });
        const data = await res.json();
        if (data.success && data.path) {
          const importRes = await fetch('/__hostmagic/api/projects/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ path: data.path })
          });
          const importData = await importRes.json();
          if (importRes.ok && importData.success) {
            sileo.success('Project [' + name + '] linked to ' + data.path);
            await loadDashboard();
          } else {
            openAddProjectModal();
            document.getElementById('projectFolderPath').value = data.path;
            const status = document.getElementById('browseStatusMsg');
            if (status) {
              status.innerHTML = '<span style="color: var(--hm-warn-ink);">' + Icons.alert + ' ' + escapeHtml(importData.error || 'Please confirm configuration for this directory.') + '</span>';
            }
          }
        }
      } catch (err) {
        sileo.error('Error picking folder: ' + err.message);
      }
    }

    async function submitNewProject() {
      const pPath = document.getElementById('projectFolderPath').value.trim();
      if (!pPath) {
        sileo.warning('Please enter a project directory path.');
        return;
      }
      try {
        const res = await fetch('/__hostmagic/api/projects/add', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ path: pPath })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          closeAddProjectModal();
          sileo.success('Project [' + (data.project?.name || 'project') + '] imported');
          document.getElementById('projectFolderPath').value = '';
          await loadDashboard();
        } else {
          sileo.error(data.error || 'Failed to import project. Make sure .hostmagic.json exists in that directory.');
        }
      } catch (err) {
        sileo.error('Error connecting to Hostmagic gateway: ' + err.message);
      }
    }

    // --- Custom Route Modal ---
    const addModal = document.getElementById('addModal');
    function openAddModal() {
      if (addModal) addModal.showModal();
    }
    function openAddRouteModal() {
      if (addModal) addModal.showModal();
    }
    function closeAddModal() {
      if (addModal) addModal.close();
    }
    function closeAddRouteModal() {
      if (addModal) addModal.close();
    }

    async function submitNewRoute() {
      const project = document.getElementById('addProject').value.trim() || 'custom';
      const service = document.getElementById('addService').value.trim() || 'service';
      const domain = document.getElementById('addDomain').value.trim();
      const port = parseInt(document.getElementById('addPort').value.trim(), 10);
      const type = document.getElementById('addType').value;

      if (!domain || isNaN(port) || port <= 0) {
        sileo.warning('Please enter a valid domain and internal port.');
        return;
      }

      try {
        const res = await fetch('/__hostmagic/api/routes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            projectName: project,
            serviceName: service,
            domain: domain,
            targetPort: port,
            type: type
          })
        });

        if (res.ok) {
          closeAddModal();
          sileo.success('Domain ' + domain + ' registered');
          document.getElementById('addDomain').value = '';
          document.getElementById('addPort').value = '';
          await loadDashboard();
        } else {
          sileo.error('Failed to register domain.');
        }
      } catch (err) {
        sileo.error('Error connecting to Hostmagic gateway.');
      }
    }

    async function deleteRoute(domain) {
      const confirmed = await showDecisionModal({
        title: 'Remove Custom Domain',
        message: 'Remove custom domain ' + domain + ' from reverse proxy?',
        note: 'Traffic to this custom domain will no longer be routed.',
        confirmText: 'Remove Domain',
        cancelText: 'Cancel',
        variant: 'danger'
      });
      if (!confirmed) {
        return;
      }
      try {
        const res = await fetch('/__hostmagic/api/routes', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ domain })
        });
        if (res.ok) {
          sileo.info('Domain ' + domain + ' removed');
          await loadDashboard();
        }
      } catch (err) {
        sileo.error('Error deleting route.');
      }
    }

    // Initial load
    loadDashboard();

    // Auto sync every 2.5 seconds if modals are closed
    setInterval(() => {
      if (!activeLogTarget && !document.querySelector('dialog[open]')) {
        loadDashboard(false);
      }
    }, 2500);

    // Progressive Web App (PWA) Support
    let deferredPwaPrompt = null;

    if ('serviceWorker' in navigator) {
      const hadSwController = Boolean(navigator.serviceWorker.controller);
      let swRefreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadSwController && !swRefreshing) {
          swRefreshing = true;
          window.location.reload();
        }
      });
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/__hostmagic/sw.js', { scope: '/', updateViaCache: 'none' })
          .then((reg) => {
            reg.update().catch(() => {});
            console.log('[Hostmagic PWA] Service Worker registered with scope:', reg.scope);
          })
          .catch((err) => {
            console.warn('[Hostmagic PWA] Service Worker registration failed:', err);
          });
      });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPwaPrompt = e;
      const installBtn = document.getElementById('pwaInstallBtn');
      if (installBtn) {
        installBtn.style.display = 'inline-flex';
      }
    });

    window.addEventListener('appinstalled', () => {
      deferredPwaPrompt = null;
      const installBtn = document.getElementById('pwaInstallBtn');
      if (installBtn) {
        installBtn.style.display = 'none';
      }
      if (typeof sileo !== 'undefined' && sileo.success) {
        sileo.success('Hostmagic PWA installed successfully!');
      }
    });

    async function installPwaApp() {
      if (!deferredPwaPrompt) return;
      deferredPwaPrompt.prompt();
      try {
        const choice = await deferredPwaPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          const installBtn = document.getElementById('pwaInstallBtn');
          if (installBtn) installBtn.style.display = 'none';
        }
      } catch (err) {
        console.warn('[Hostmagic PWA] Prompt outcome error:', err);
      }
      deferredPwaPrompt = null;
    }
  </script>
</body>
</html>`;
}
