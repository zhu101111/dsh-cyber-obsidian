window.__ModuleLoader__.load({
  id: 'dsh-cyber-obsidian',
  factory: (require) => {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useCallback, useRef } = React;

    const inject = ['slots'];

    const STORAGE_ENABLED = 'dsh.cyberObsidian';
    const STORAGE_MATRIX = 'dsh.cyberObsidian.matrix';
    const STORAGE_PET = 'dsh.cyberObsidian.pet';
    const STORAGE_DASHBOARD = 'dsh.cyberObsidian.dashboard';
    const STORAGE_PREFS = 'dsh.cyberObsidian.prefs';

    const DEFAULT_PREFS = {
      palette: 'obsidian',       // obsidian | charcoal | amethyst | graphite
      accent: 'cobalt',          // cobalt | cyan | violet | amber | mono
      radius: 'balanced',        // sharp | balanced | round
      bubbleStyle: 'classic',    // classic | prism
      glow: '100',               // 100 | 50 | 0
      perfMode: 'balanced',      // balanced | eco
      petSkin: 'deepseek',       // deepseek | aurora | amber | phantom
      bgStyle: 'theme',          // theme | spectrum | ocean | ember (tint only)
      chatBg: 'aura',            // aura | ripple | off
      bgVisibility: 'balanced',  // balanced | vivid
      compactSidebar: false,
      codeFold: true,
      codeLigatures: false,
      turnNav: true,
    };

    const STYLE_ID = 'dsh-cyber-obsidian-style';
    const BG_LAYER_ID = 'dsh-co-bg-layer';
    const CANVAS_ID = 'dsh-co-matrix-canvas';
    const DASH_HOST_CLASS = 'dsh-co-dash-host';
    const PET_STAGE_CLASS = 'dsh-co-pet-stage';
    const DOCK_ID = 'dsh-co-studio-dock';
    const TOAST_ID = 'dsh-co-toast';

    const stateListeners = new Set();
    let windowPaused = false;
    // Keep the hot paths independent of localStorage and JSON parsing.
    let appliedState;

    function readToggle(key, defaultVal = true) {
      try {
        if (typeof localStorage === 'undefined') return defaultVal;
        const v = localStorage.getItem(key);
        if (v === null) return defaultVal;
        return v !== 'off';
      } catch {
        return defaultVal;
      }
    }

    function writeToggle(key, val) {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(key, val ? 'on' : 'off');
        }
      } catch {}
    }

    function readPrefs() {
      try {
        if (typeof localStorage === 'undefined') return { ...DEFAULT_PREFS };
        const raw = localStorage.getItem(STORAGE_PREFS);
        if (!raw) return { ...DEFAULT_PREFS };
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_PREFS };
        // Older versions saved the default "prism" on every unrelated setting change.
        if (parsed.bgStyle === 'prism') parsed.bgStyle = 'theme';
        return { ...DEFAULT_PREFS, ...parsed };
      } catch {
        return { ...DEFAULT_PREFS };
      }
    }

    function writePrefs(next) {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(STORAGE_PREFS, JSON.stringify(next));
        }
      } catch {}
    }

    function getState() {
      const prefs = readPrefs();
      return {
        ...prefs,
        enabled: readToggle(STORAGE_ENABLED, true),
        matrix: readToggle(STORAGE_MATRIX, true),
        pet: readToggle(STORAGE_PET, true),
        dashboard: readToggle(STORAGE_DASHBOARD, true),
      };
    }

    function notifyListeners() {
      const snap = getState();
      for (const fn of stateListeners) {
        try { fn(snap); } catch {}
      }
    }

    /* ═══════════════════════════ Obsidian Theme CSS ═══════════════════════════ */
    const CYBER_OBSIDIAN_CSS = `
/* ── Core Cyber Obsidian Theme Palette ── */
html body[data-cyber-obsidian="on"]{
  --co-void: #08090d;
  --co-canvas: #0b0d13;
  --co-bg-radial: rgba(20, 26, 46, 0.72);
  --co-sidebar: rgba(9, 10, 15, 0.96);
  --co-surface: rgba(15, 18, 26, 0.88);
  --co-surface-solid: #11141d;
  --co-header-bg: rgba(10, 12, 18, 0.94);
  --co-composer-bg: rgba(16, 19, 28, 0.94);
  --co-composer-hero-bg: rgba(16, 19, 28, 0.86);
  --co-bubble-user: rgba(28, 33, 47, 0.94);
  --co-reply-bg: rgba(14, 17, 25, 0.78);
  --co-dock-bg: rgba(12, 15, 23, 0.97);
  --co-dash-bg: rgba(15, 18, 25, 0.96);
  --co-elevated: rgba(22, 26, 38, 0.94);
  --co-hover: rgba(32, 38, 54, 0.96);
  --co-active: rgba(42, 51, 74, 0.96);
  --co-ink: #edf1f8;
  --co-ink-2: #b8c2d4;
  --co-ink-3: #808ba0;
  --co-ink-muted: #616b7e;
  --co-border: rgba(255, 255, 255, 0.085);
  --co-border-strong: rgba(255, 255, 255, 0.145);
  --co-accent: #4d6bfe;
  --co-accent-hover: #3b5bff;
  --co-accent-ink: #ffffff;
  --co-accent-soft: rgba(77, 107, 254, 0.16);
  --co-cyan: #38bdf8;
  --co-shadow: 0 8px 28px -8px rgba(0, 0, 0, 0.65), 0 1px 3px rgba(0, 0, 0, 0.42);
  --co-shadow-lg: 0 20px 52px -14px rgba(0, 0, 0, 0.82), 0 0 0 1px color-mix(in srgb, var(--co-accent) 16%, transparent);

  /* Override DSH design system tokens */
  --dsw-alias-bg-base: transparent !important;
  --dsw-specific-sidebar-fill: var(--co-sidebar) !important;
  --dsw-alias-bg-layer-1: var(--co-surface) !important;
  --dsw-alias-bg-layer-2: var(--co-elevated) !important;
  --dsw-alias-bg-layer-3: var(--co-hover) !important;
  --dsw-alias-bg-overlay: #131722 !important;
  --dsw-alias-bg-module-platform: #0e1119 !important;
  --dsw-alias-bg-multi-select: var(--co-elevated) !important;
  --dsw-alias-settings-card-fill: rgba(17, 21, 31, 0.94) !important;
  --dsw-alias-settings-card-stroke: var(--co-border-strong) !important;
  --dsw-alias-bg-mask-1: rgba(4, 6, 10, 0.64) !important;
  --dsw-specific-menu: rgba(16, 19, 28, 0.97) !important;
  --dsw-menu-surface-fill: rgba(16, 19, 28, 0.97) !important;
  --dsw-specific-input-major: rgba(15, 18, 27, 0.86) !important;
  --dsw-specific-bubble: rgba(26, 31, 44, 0.94) !important;

  --dsw-alias-label-primary: var(--co-ink) !important;
  --dsw-alias-label-primary-dimmed: var(--co-ink-2) !important;
  --dsw-alias-label-secondary: var(--co-ink-2) !important;
  --dsw-alias-label-tertiary: var(--co-ink-3) !important;
  --dsw-alias-label-caption: var(--co-ink-3) !important;
  --dsw-alias-label-dimmed: var(--co-ink-muted) !important;
  --dsw-alias-brand-primary: var(--co-accent) !important;
  --dsw-alias-link: #60a5fa !important;
  --dsw-alias-state-business-primary: var(--co-accent) !important;

  --dsw-alias-border-l1: var(--co-border) !important;
  --dsw-alias-border-l2: var(--co-border) !important;
  --dsw-alias-border-l3: var(--co-border-strong) !important;
  --dsw-alias-border-l4: rgba(255, 255, 255, 0.20) !important;

  --dsw-alias-button-primary-fill: var(--co-accent) !important;
  --dsw-alias-button-primary-hover: var(--co-accent-hover) !important;
  --dsw-alias-button-elevated-fill: var(--co-elevated) !important;
  --dsw-alias-button-floating-fill: var(--co-elevated) !important;
  --dsw-alias-button-floating-hover: var(--co-hover) !important;
  --dsw-alias-button-tool-bar-fill: rgba(20, 24, 35, 0.88) !important;
  --dsw-alias-button-tool-bar-hover: var(--co-hover) !important;
  --dsw-alias-button-ghost-active-fill: var(--co-active) !important;
  --dsw-alias-button-ghost-active-border: var(--co-border-strong) !important;
  --dsw-specific-sidebar-nav-item-active: rgba(255, 255, 255, 0.08) !important;
  --dsw-alias-interactive-bg-hover: rgba(255, 255, 255, 0.065) !important;
  --dsw-alias-interactive-bg-active: rgba(255, 255, 255, 0.11) !important;
  --dsw-alias-interactive-bg-hover-solid: #1c2130 !important;

  --dsw-alias-markdown-code-block: #0c0f17 !important;
  --dsw-alias-markdown-code-block-banner: #131724 !important;
  --dsw-alias-markdown-inline-code: rgba(56, 189, 248, 0.11) !important;
  --dsw-alias-markdown-tag: rgba(30, 36, 52, 0.92) !important;
  --dsw-alias-markdown-code-segment-unselected: #10131c !important;
  --dsw-alias-markdown-code-segment-selected: #1b2131 !important;
  --dsw-alias-markdown-citation: #171c29 !important;
  --dsw-alias-markdown-placeholder: #131722 !important;
  --dsw-alias-turn-trigger-bg: rgba(20, 24, 36, 0.86) !important;
  --dsw-alias-turn-trigger-bg-hover: rgba(28, 34, 50, 0.94) !important;
  --dsw-alias-scrollbar-bg-l1: rgba(148, 163, 184, 0.18) !important;
  --dsw-alias-scrollbar-bg-l2: rgba(148, 163, 184, 0.24) !important;
  --dsw-alias-scrollbar-hover-l2: rgba(148, 163, 184, 0.42) !important;

  /* Harmonize Claude Stream step tokens into Cyber Obsidian dark */
  --paper-ink: #edf1f8 !important;
  --paper-ink-2: #b8c2d4 !important;
  --paper-ink-3: #808ba0 !important;
  --paper-think-bg: rgba(18, 22, 34, 0.66) !important;
  --paper-think-bg-open: rgba(16, 20, 31, 0.92) !important;
  --paper-think-header-bg: #141926 !important;
  --paper-think-border: rgba(96, 165, 250, 0.22) !important;
  --paper-think-accent: rgba(96, 165, 250, 0.56) !important;
  --paper-think-rail: rgba(96, 165, 250, 0.34) !important;
  --paper-think-title: #cbd8f0 !important;
  --paper-think-ink: #9aa7bd !important;
  --paper-think-code-bg: rgba(56, 189, 248, 0.10) !important;
  --paper-think-code-ink: #bae6fd !important;
  --paper-think-badge-bg: rgba(77, 107, 254, 0.16) !important;

  --paper-tool-bg: rgba(17, 21, 31, 0.64) !important;
  --paper-tool-bg-open: rgba(15, 19, 28, 0.92) !important;
  --paper-tool-header-bg: #151a27 !important;
  --paper-tool-border: rgba(255, 255, 255, 0.09) !important;
  --paper-tool-accent: #34d399 !important;
  --paper-tool-rail: rgba(52, 211, 153, 0.36) !important;
  --paper-tool-title: #d6deec !important;
  --paper-tool-badge-bg: rgba(52, 211, 153, 0.12) !important;

  --paper-err-bg: rgba(45, 20, 24, 0.78) !important;
  --paper-err-header-bg: #36181c !important;
  --paper-err-border: rgba(248, 113, 113, 0.32) !important;
  --paper-err-accent: #f87171 !important;
  --paper-err-rail: rgba(248, 113, 113, 0.44) !important;
  --paper-err-title: #fecaca !important;
  --paper-err-badge-bg: rgba(248, 113, 113, 0.16) !important;

  --paper-sys-bg: rgba(18, 24, 38, 0.70) !important;
  --paper-sys-header-bg: #151d2e !important;
  --paper-sys-border: rgba(77, 107, 254, 0.24) !important;
  --paper-sys-accent: #60a5fa !important;
  --paper-sys-rail: rgba(96, 165, 250, 0.36) !important;
  --paper-sys-title: #bfdbfe !important;
  --paper-sys-badge-bg: rgba(77, 107, 254, 0.15) !important;

  --claude-dot: #38bdf8 !important;
  --claude-dot-soft: rgba(56, 189, 248, 0.45) !important;
  --claude-running-ink: #94a3b8 !important;
  --claude-running-shimmer: #e0f2fe !important;

  background-color: var(--co-void) !important;
  color: var(--co-ink) !important;
  -webkit-font-smoothing: antialiased;
  --co-radius-card: 16px;
  --co-radius-msg: 14px;
  --co-radius-ctrl: 8px;
}

/* ── Additional Original Palettes ── */
html body[data-cyber-obsidian="on"][data-co-palette="charcoal"]{
  --co-void: #0e0c0a;
  --co-canvas: #161310;
  --co-bg-radial: rgba(76, 48, 22, 0.52);
  --co-sidebar: rgba(18, 15, 12, 0.97);
  --co-surface: rgba(26, 22, 18, 0.92);
  --co-surface-solid: #1c1814;
  --co-header-bg: rgba(18, 15, 12, 0.95);
  --co-composer-bg: rgba(28, 24, 19, 0.95);
  --co-composer-hero-bg: rgba(28, 24, 19, 0.88);
  --co-bubble-user: rgba(44, 37, 30, 0.95);
  --co-reply-bg: rgba(24, 20, 16, 0.84);
  --co-dock-bg: rgba(20, 17, 14, 0.97);
  --co-dash-bg: rgba(24, 20, 16, 0.96);
  --co-elevated: rgba(36, 31, 26, 0.95);
  --co-hover: rgba(48, 42, 35, 0.96);
  --co-active: rgba(60, 52, 43, 0.96);
  --co-ink: #f3ede2;
  --co-ink-2: #cfc5b4;
  --co-ink-3: #9a8f7e;
  --co-ink-muted: #736a5c;
  --co-border: rgba(245, 232, 210, 0.085);
  --co-border-strong: rgba(245, 232, 210, 0.155);
  --dsw-alias-markdown-code-block: #13100d !important;
  --dsw-alias-markdown-code-block-banner: #1d1914 !important;
}
html body[data-cyber-obsidian="on"][data-co-palette="amethyst"]{
  --co-void: #090613;
  --co-canvas: #110c21;
  --co-bg-radial: rgba(66, 32, 112, 0.56);
  --co-sidebar: rgba(13, 9, 24, 0.97);
  --co-surface: rgba(22, 17, 39, 0.92);
  --co-surface-solid: #18122c;
  --co-header-bg: rgba(14, 10, 26, 0.95);
  --co-composer-bg: rgba(24, 18, 42, 0.95);
  --co-composer-hero-bg: rgba(24, 18, 42, 0.88);
  --co-bubble-user: rgba(38, 28, 64, 0.95);
  --co-reply-bg: rgba(20, 15, 36, 0.84);
  --co-dock-bg: rgba(16, 12, 30, 0.97);
  --co-dash-bg: rgba(20, 15, 36, 0.96);
  --co-elevated: rgba(31, 24, 52, 0.95);
  --co-hover: rgba(44, 34, 72, 0.96);
  --co-active: rgba(58, 44, 92, 0.96);
  --co-ink: #f2edff;
  --co-ink-2: #c6bce0;
  --co-ink-3: #8f82b0;
  --co-ink-muted: #695d87;
  --co-border: rgba(196, 181, 253, 0.10);
  --co-border-strong: rgba(196, 181, 253, 0.18);
  --dsw-alias-markdown-code-block: #0d0a19 !important;
  --dsw-alias-markdown-code-block-banner: #17122a !important;
}
html body[data-cyber-obsidian="on"][data-co-palette="graphite"]{
  --co-void: #0c0d0f;
  --co-canvas: #131519;
  --co-bg-radial: rgba(52, 57, 68, 0.44);
  --co-sidebar: rgba(15, 16, 19, 0.97);
  --co-surface: rgba(24, 26, 31, 0.92);
  --co-surface-solid: #191b20;
  --co-header-bg: rgba(16, 18, 22, 0.95);
  --co-composer-bg: rgba(25, 27, 32, 0.95);
  --co-composer-hero-bg: rgba(25, 27, 32, 0.88);
  --co-bubble-user: rgba(38, 41, 48, 0.95);
  --co-reply-bg: rgba(22, 24, 29, 0.84);
  --co-dock-bg: rgba(18, 20, 24, 0.97);
  --co-dash-bg: rgba(22, 24, 29, 0.96);
  --co-elevated: rgba(33, 36, 42, 0.95);
  --co-hover: rgba(44, 48, 56, 0.96);
  --co-active: rgba(56, 61, 71, 0.96);
  --co-ink: #f1f3f7;
  --co-ink-2: #c1c6d0;
  --co-ink-3: #89909d;
  --co-ink-muted: #646b77;
  --co-border: rgba(255, 255, 255, 0.08);
  --co-border-strong: rgba(255, 255, 255, 0.15);
  --dsw-alias-markdown-code-block: #111317 !important;
  --dsw-alias-markdown-code-block-banner: #1a1c22 !important;
}

/* ── Accent Tones ── */
html body[data-cyber-obsidian="on"][data-co-accent="cyan"]{
  --co-accent: #0ea5e9;
  --co-accent-hover: #0284c7;
  --co-accent-ink: #ffffff;
  --co-accent-soft: rgba(14, 165, 233, 0.18);
  --co-cyan: #22d3ee;
  --dsw-alias-link: #38bdf8 !important;
}
html body[data-cyber-obsidian="on"][data-co-accent="violet"]{
  --co-accent: #8b5cf6;
  --co-accent-hover: #7c3aed;
  --co-accent-ink: #ffffff;
  --co-accent-soft: rgba(139, 92, 246, 0.18);
  --co-cyan: #c084fc;
  --dsw-alias-link: #a78bfa !important;
}
html body[data-cyber-obsidian="on"][data-co-accent="amber"]{
  --co-accent: #f59e0b;
  --co-accent-hover: #d97706;
  --co-accent-ink: #111318;
  --co-accent-soft: rgba(245, 158, 11, 0.18);
  --co-cyan: #fbbf24;
  --dsw-alias-link: #fcd34d !important;
}
html body[data-cyber-obsidian="on"][data-co-accent="mono"]{
  --co-accent: #cbd5e1;
  --co-accent-hover: #e2e8f0;
  --co-accent-ink: #0f172a;
  --co-accent-soft: rgba(203, 213, 225, 0.16);
  --co-cyan: #94a3b8;
  --dsw-alias-link: #e2e8f0 !important;
}

/* ── Corner Radius & Glow & Eco Performance Presets ── */
html body[data-cyber-obsidian="on"][data-co-radius="sharp"]{
  --co-radius-card: 8px;
  --co-radius-msg: 6px;
  --co-radius-ctrl: 4px;
}
html body[data-cyber-obsidian="on"][data-co-radius="round"]{
  --co-radius-card: 24px;
  --co-radius-msg: 20px;
  --co-radius-ctrl: 12px;
}
html body[data-cyber-obsidian="on"][data-co-glow="50"] [data-composer-card]::before{
  opacity: 0.16 !important;
  animation: none !important;
}
html body[data-cyber-obsidian="on"][data-co-glow="50"] [data-composer-card] > .dsh-co-rim{
  opacity: 0.55 !important;
}
html body[data-cyber-obsidian="on"][data-co-glow="0"] [data-composer-card]::before,
html body[data-cyber-obsidian="on"][data-co-perf="eco"] [data-composer-card]::before{
  display: none !important;
}
html body[data-cyber-obsidian="on"][data-co-glow="0"] [data-composer-card] > .dsh-co-rim{
  opacity: 0.22 !important;
}
html body[data-cyber-obsidian="on"][data-co-perf="eco"] [data-composer-card] > .dsh-co-rim::before,
html body[data-cyber-obsidian="on"][data-co-perf="eco"] .dsh-co-aurora-ring{
  animation: none !important;
}
html body[data-cyber-obsidian="on"][data-co-perf="eco"] .dsh-co-aurora-ring{
  display: none !important;
}

/* ── Prism User Bubble Style ── */
html body[data-cyber-obsidian="on"][data-co-bubble="prism"] [data-chat-flow-kind="user"] [data-message-bubble],
html body[data-cyber-obsidian="on"][data-co-bubble="prism"] [data-chat-flow-kind="user"] [class*="_bubble"]{
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--co-accent) 24%, var(--co-bubble-user)) 0%,
    var(--co-bubble-user) 55%,
    color-mix(in srgb, var(--co-cyan) 16%, var(--co-bubble-user)) 100%
  ) !important;
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--co-accent) 48%, rgba(255,255,255,0.14)),
    0 6px 20px -8px color-mix(in srgb, var(--co-accent) 48%, transparent) !important;
}

/* ── Compact Sidebar Mode ── */
html body[data-cyber-obsidian="on"][data-co-compact-sidebar="on"] .dshDesktopSidebarSurface [class*="_row"],
html body[data-cyber-obsidian="on"][data-co-compact-sidebar="on"] [class*="_sidebarCol"] aside a,
html body[data-cyber-obsidian="on"][data-co-compact-sidebar="on"] [class*="_sidebarCol"] aside button[class*="_item"],
html body[data-cyber-obsidian="on"][data-co-compact-sidebar="on"] [class*="_panelEntry"],
html body[data-cyber-obsidian="on"][data-co-compact-sidebar="on"] [class*="_panelRow"] button,
html body[data-cyber-obsidian="on"][data-co-compact-sidebar="on"] [data-sidebar-scrollport] a,
html body[data-cyber-obsidian="on"][data-co-compact-sidebar="on"] [data-sidebar-scrollport] button{
  padding-top: 3px !important;
  padding-bottom: 3px !important;
  min-height: 26px !important;
  font-size: 12.5px !important;
}

/* ── Sidebar Footer Studio Button ── */
.dsh-co-sidebar-btn{
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 32px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: var(--co-radius-ctrl, 8px);
  background: transparent;
  color: var(--dsw-alias-label-secondary, #b8c2d4);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background 140ms ease, color 140ms ease, border-color 140ms ease;
  text-align: left;
  box-sizing: border-box;
}
.dsh-co-sidebar-btn.is-compact{
  justify-content: center;
  padding: 0;
  width: 32px;
  margin-inline: auto;
}
.dsh-co-sidebar-btn:hover{
  background: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.065));
  color: var(--dsw-alias-label-primary, #edf1f8);
}
.dsh-co-sidebar-btn.is-open{
  background: color-mix(in srgb, var(--co-accent, #4d6bfe) 18%, transparent);
  border-color: color-mix(in srgb, var(--co-accent, #4d6bfe) 48%, rgba(255,255,255,0.12));
  color: var(--dsw-alias-label-primary, #edf1f8);
}
.dsh-co-sidebar-btn-dot{
  margin-left: auto;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--co-accent, #4d6bfe);
  box-shadow: 0 0 8px color-mix(in srgb, var(--co-accent, #4d6bfe) 70%, transparent);
  flex: none;
}

/* ── Code Ligatures & Long Code Block Folding ── */
html body[data-cyber-obsidian="on"][data-co-ligatures="on"] pre,
html body[data-cyber-obsidian="on"][data-co-ligatures="on"] code{
  font-family: "JetBrains Mono", "Cascadia Code", "Fira Code", ui-monospace, SFMono-Regular, Consolas, monospace !important;
  font-variant-ligatures: contextual common-ligatures !important;
}
html body[data-cyber-obsidian="on"] pre.dsh-co-foldable{
  position: relative !important;
}
html body[data-cyber-obsidian="on"] pre.dsh-co-foldable.is-collapsed{
  max-height: 220px !important;
  overflow: hidden !important;
}
html body[data-cyber-obsidian="on"] pre.dsh-co-foldable.is-collapsed::after{
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 54px;
  pointer-events: none;
  background: linear-gradient(to bottom, transparent, var(--dsw-alias-markdown-code-block, #0c0f17) 88%);
}
.dsh-co-fold-btn{
  position: absolute;
  right: 10px;
  bottom: 8px;
  z-index: 4;
  height: 24px;
  padding: 0 9px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(15, 19, 30, 0.92);
  color: #cbd5e1;
  font-size: 11px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  cursor: pointer;
  transition: border-color 140ms ease, color 140ms ease, background 140ms ease;
}
.dsh-co-fold-btn:hover{
  border-color: var(--co-accent, #4d6bfe);
  color: #ffffff;
  background: rgba(24, 31, 48, 0.96);
}
html body[data-cyber-obsidian="off"] .dsh-co-fold-btn{ display: none !important; }

/* ── Turn Navigation Highlight & Toast ── */
@keyframes co-turn-ping{
  0%{ box-shadow: 0 0 0 2px var(--co-accent, #4d6bfe), 0 0 24px -4px var(--co-accent, #4d6bfe); }
  100%{ box-shadow: 0 0 0 0 transparent; }
}
.dsh-co-turn-flash{
  animation: co-turn-ping 950ms ease-out !important;
  border-radius: var(--co-radius-msg, 14px) !important;
}
#dsh-co-toast{
  position: fixed;
  top: 54px;
  right: 22px;
  z-index: 2147483002;
  padding: 6px 13px;
  border-radius: 9px;
  background: rgba(14, 18, 28, 0.96);
  border: 1px solid color-mix(in srgb, var(--co-accent, #4d6bfe) 48%, rgba(255,255,255,0.12));
  color: #e6eefc;
  font-size: 12px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.55);
  pointer-events: none;
  opacity: 0;
  transform: translateY(-6px);
  transition: opacity 160ms ease, transform 160ms ease;
}
#dsh-co-toast.is-open{
  opacity: 1;
  transform: translateY(0);
}

/* ── Quick Studio Dock Drawer (Ctrl+Shift+O / Alt+Shift+O) ── */
#dsh-co-studio-dock{
  position: fixed;
  top: 52px;
  right: 16px;
  bottom: 18px;
  width: 346px;
  max-width: calc(100vw - 32px);
  z-index: 2147483001;
  display: none;
  flex-direction: column;
  border-radius: var(--co-radius-card, 14px);
  background: var(--co-dock-bg, rgba(12, 15, 23, 0.97));
  border: 1px solid var(--co-border-strong, rgba(255, 255, 255, 0.12));
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.78), 0 0 0 1px color-mix(in srgb, var(--co-accent, #4d6bfe) 22%, transparent);
  color: var(--co-ink, #e6ebf5);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  overflow: hidden;
  contain: layout style paint;
}
#dsh-co-studio-dock.is-open{ display: flex; }
.dsh-co-dock-head{
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.025);
}
.dsh-co-dock-title{
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dsh-co-dock-title strong{ font-size: 13.5px; color: #f3f6fc; }
.dsh-co-dock-title span{ font-size: 11px; color: #7e8aa0; }
.dsh-co-dock-close{
  width: 26px;
  height: 26px;
  border-radius: 7px;
  border: 1px solid rgba(255, 255, 255, 0.10);
  background: rgba(255, 255, 255, 0.04);
  color: #b8c2d4;
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
}
.dsh-co-dock-close:hover{ color: #fff; border-color: rgba(255, 255, 255, 0.24); }
.dsh-co-dock-body{
  flex: 1;
  overflow-y: auto;
  padding: 12px 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.dsh-co-dock-sec{
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 11px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.028);
  border: 1px solid rgba(255, 255, 255, 0.065);
}
.dsh-co-dock-sec-h{
  font-size: 11.5px;
  font-weight: 600;
  color: #9aa7bd;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.dsh-co-pill-row{
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.dsh-co-pill-row.co-pairs{
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.dsh-co-pill-row.co-pairs button{ justify-content: flex-start; }
.dsh-co-opt-btn{
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 10px;
  border-radius: var(--co-radius-ctrl, 7px);
  border: 1px solid rgba(255, 255, 255, 0.10);
  background: rgba(255, 255, 255, 0.035);
  color: #b8c2d4;
  font-size: 12px;
  cursor: pointer;
  transition: border-color 140ms ease, background 140ms ease, color 140ms ease;
}
.dsh-co-opt-btn:hover{ border-color: rgba(255, 255, 255, 0.22); color: #fff; }
.dsh-co-opt-btn.is-on{
  background: color-mix(in srgb, var(--co-accent, #4d6bfe) 24%, transparent);
  border-color: color-mix(in srgb, var(--co-accent, #4d6bfe) 65%, rgba(255,255,255,0.2));
  color: #f3f7ff;
  font-weight: 600;
}
.dsh-co-swatch{
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.32);
  flex: none;
}
.dsh-co-dock-foot{
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  font-size: 11px;
  color: #7c879c;
}

/* Keep main frame above Matrix canvas while letting canvas show through (hash-independent selectors) */
html body[data-cyber-obsidian="on"] #root,
html body[data-cyber-obsidian="on"] [class*="_frame"]:has([class*="_centerCol"]){
  position: relative;
  z-index: 1;
  background: transparent !important;
}
html body[data-cyber-obsidian="on"] [class*="_centerCol"],
html body[data-cyber-obsidian="on"] [class*="_centerCol"] > div,
html body[data-cyber-obsidian="on"] [class*="_scrollBody"],
html body[data-cyber-obsidian="on"] [class*="_scroll"]:has([data-slot="conversation.chat.flow"]){
  background: transparent !important;
  background-image: none !important;
}

/* ── Fixed Physical Prism Wave + Horizon Semantic Aura Layer ── */
#dsh-co-bg-layer{
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  background: radial-gradient(circle at 54% 94%, var(--co-bg-radial, rgba(11, 16, 30, 0.52)) 0%, var(--co-canvas, #07090e) 50%, var(--co-void, #050609) 100%);
  display: none;
  contain: strict;
}
html body[data-cyber-obsidian="on"] #dsh-co-bg-layer{
  display: block;
}
#dsh-co-matrix-canvas{
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}
#dsh-co-bg-layer[data-matrix="off"] #dsh-co-matrix-canvas{
  display: none;
}
#dsh-co-bg-layer[data-view="chat"][data-chat-bg="off"] #dsh-co-matrix-canvas{
  display: none;
}

/* ── Left & Right Sidebars (Pure Obsidian, isolated from main-pane repaints) ── */
html body[data-cyber-obsidian="on"] .dshDesktopSidebarSurface,
html body[data-cyber-obsidian="on"] [class*="_sidebarCol"] > aside{
  background-color: var(--co-sidebar) !important;
  background-image: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  box-shadow: inset -1px 0 0 var(--co-border) !important;
  contain: layout style paint !important;
}
html body[data-cyber-obsidian="on"] [data-sidebar-right-panel][data-sidebar-right-open]{
  background-color: var(--co-sidebar) !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  box-shadow: inset 1px 0 0 var(--co-border) !important;
  contain: layout style paint !important;
}
html body[data-cyber-obsidian="on"] button[class*="_newSession"]:not([class*="Content"]):not([class*="Label"]):not([class*="Shortcut"]){
  background-color: rgba(255, 255, 255, 0.055) !important;
  box-shadow: inset 0 0 0 1px var(--co-border-strong) !important;
  color: var(--co-ink) !important;
  border-radius: var(--co-radius-ctrl) !important;
}
html body[data-cyber-obsidian="on"] button[class*="_newSession"]:not([class*="Content"]):not([class*="Label"]):not([class*="Shortcut"]):hover{
  background-color: var(--co-accent-soft) !important;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--co-accent) 52%, transparent) !important;
}

/* ── Top Header Bar ── */
html body[data-cyber-obsidian="on"] [data-plugin-page-header],
html body[data-cyber-obsidian="on"] [class*="_centerCol"] header[class*="_header"]:not([class*="_headerBlank"]),
html body[data-cyber-obsidian="on"] [class*="_centerCol"] div[class*="_header"]:not([class*="_headerBlank"]):has([class*="_titleRow"]){
  background-color: var(--co-header-bg) !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border-bottom: 1px solid var(--co-border) !important;
}

/* Keep the host marker for dashboard mounting without reserving a title row. */
html body[data-cyber-obsidian="on"] [class*="_headline"]:has([class*="_fishHitbox"]){
  display: none !important;
}
html body[data-cyber-obsidian="on"] [class*="_stack"]:has([class*="_fishHitbox"]) > [class*="_body"]{
  width: 100%;
  display: flex;
  justify-content: center;
}

/* ── Composer Card (Frosted Obsidian + GPU-Composited Rainbow Rim & Soft Glow) ── */
html body[data-cyber-obsidian="on"] [data-composer-card]{
  position: relative !important;
  isolation: isolate;
  overflow: visible !important;
  background-color: var(--co-composer-bg) !important;
  background-image: none !important;
  border-radius: var(--co-radius-card) !important;
  box-shadow:
    inset 0 0 0 1px var(--co-border-strong),
    0 20px 50px -14px rgba(0, 0, 0, 0.85),
    0 0 32px -12px color-mix(in srgb, var(--co-accent) 34%, transparent) !important;
  color: var(--co-ink) !important;
  transition: box-shadow 200ms ease, border-color 200ms ease, border-radius 180ms ease !important;
}
html body[data-cyber-obsidian="on"][data-co-view="hero"] [data-composer-card]{
  background-color: var(--co-composer-hero-bg) !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
html body[data-cyber-obsidian="on"] [data-composer-card]:focus-within{
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--co-accent) 56%, transparent),
    0 20px 56px -12px rgba(0, 0, 0, 0.88),
    0 0 38px -10px color-mix(in srgb, var(--co-cyan) 36%, transparent) !important;
}
/* Pure compositor-thread traveling highlight (transform-only, zero main-thread repaints). */
@keyframes co-rim-spin {
  from { transform: translate3d(-50%, -50%, 0) rotate(0deg); }
  to { transform: translate3d(-50%, -50%, 0) rotate(-360deg); }
}
@keyframes co-glow-breathe {
  from { opacity: 0.26; transform: translate3d(-12px, 0, 0) scale(1); }
  to { opacity: 0.42; transform: translate3d(12px, 0, 0) scale(1.03); }
}
.dsh-co-rim{
  display: none;
}
html body[data-cyber-obsidian="on"] [data-composer-card] > .dsh-co-rim{
  display: block;
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  padding: 1.5px;
  pointer-events: none;
  z-index: 3;
  overflow: hidden;
  contain: layout style paint;
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
}
html body[data-cyber-obsidian="on"] [data-composer-card] > .dsh-co-rim::before{
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 860px;
  height: 860px;
  background: conic-gradient(from 0deg, #6788ab55 0deg 33deg,
    #ffb344 49deg, #ff6573 74deg, #ac7eff 96deg, #59dbff 114deg,
    #6788ab55 133deg 228deg, #56dfcc 248deg, #7498ff 267deg, #6788ab55 292deg);
  will-change: transform;
  animation: co-rim-spin 6s linear infinite;
}
html body[data-cyber-obsidian="on"] [data-composer-card] > .dsh-co-rim::after{
  content: "";
  position: absolute;
  left: -210px;
  top: -210px;
  width: 420px;
  height: 420px;
  transform: translate3d(var(--co-mx, 0px), var(--co-my, 0px), 0);
  pointer-events: none;
  opacity: var(--co-rim-spot, 0);
  background: radial-gradient(210px circle, rgba(224, 242, 254, 0.95), rgba(96, 165, 250, 0.52) 42%, transparent 74%);
  transition: opacity 220ms ease;
}
html body[data-cyber-obsidian="on"] [data-composer-card]::before{
  content: "";
  position: absolute;
  inset: -24px -18px;
  z-index: -1;
  border-radius: 32px;
  pointer-events: none;
  background:
    radial-gradient(46% 52% at 24% 52%, rgba(68, 143, 238, 0.34), transparent 72%),
    radial-gradient(42% 50% at 52% 48%, rgba(157, 91, 255, 0.30), transparent 72%),
    radial-gradient(44% 52% at 78% 54%, rgba(255, 138, 76, 0.28), transparent 72%),
    radial-gradient(38% 48% at 62% 62%, rgba(44, 201, 237, 0.24), transparent 70%);
  will-change: transform, opacity;
  animation: co-glow-breathe 6s ease-in-out infinite alternate;
}
@media(prefers-reduced-motion:reduce){
  html body[data-cyber-obsidian="on"] [data-composer-card]::before,
  html body[data-cyber-obsidian="on"] [data-composer-card] > .dsh-co-rim::before{animation:none}
}
body[data-co-paused] [data-composer-card]::before,
body[data-co-paused] [data-composer-card] > .dsh-co-rim::before{animation-play-state:paused!important}
html body[data-cyber-obsidian="on"] [data-composer-card] button:not([data-composer-chip] button):not([data-lexical-decorator] button):not(:disabled){
  background-color: rgba(255, 255, 255, 0.05) !important;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.09) !important;
  color: var(--co-ink) !important;
}
html body[data-cyber-obsidian="on"] [data-composer-card] button:not([data-composer-chip] button):not([data-lexical-decorator] button):hover:not(:disabled){
  background-color: rgba(255, 255, 255, 0.10) !important;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18) !important;
}
html body[data-cyber-obsidian="on"] [data-composer-card] button[class*="_primary"]:not(:disabled),
html body[data-cyber-obsidian="on"] button[class*="_button"][class*="_primary"]:not(:disabled){
  background: linear-gradient(135deg, var(--co-accent) 0%, var(--co-accent-hover) 100%) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 4px 14px -2px color-mix(in srgb, var(--co-accent) 56%, transparent) !important;
  color: var(--co-accent-ink, #ffffff) !important;
}

/* ── Conversation Messages (Crisp High-Contrast Obsidian) ── */
html body[data-cyber-obsidian="on"] [data-chat-flow-kind="user"] [data-message-bubble],
html body[data-cyber-obsidian="on"] [data-chat-flow-kind="user"] [class*="_bubble"]{
  background-color: var(--co-bubble-user) !important;
  background-image: none !important;
  box-shadow: inset 0 0 0 1px var(--co-border-strong), 0 4px 16px -6px rgba(0, 0, 0, 0.55) !important;
  border-radius: var(--co-radius-msg) !important;
  color: var(--co-ink) !important;
}
html body[data-cyber-obsidian="on"] [data-slot="conversation.chat.flow"] > [data-dsh-role="reply"]:not([hidden]):not(:empty),
html body[data-cyber-obsidian="on"] [data-slot="conversation.chat.flow"] > [data-dsh-role="mixed"]:not([hidden]):not(:empty){
  background-color: var(--co-reply-bg) !important;
  background-image: none !important;
  box-shadow: inset 0 0 0 1px var(--co-border), 0 8px 24px -12px rgba(0, 0, 0, 0.65) !important;
  border-radius: var(--co-radius-msg) !important;
  padding: 15px 19px !important;
  color: var(--co-ink) !important;
}
html body[data-cyber-obsidian="on"] :not(pre) > code{
  background-color: color-mix(in srgb, var(--co-cyan) 13%, transparent) !important;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--co-cyan) 26%, transparent) !important;
  color: var(--co-ink) !important;
}
html body[data-cyber-obsidian="on"] pre{
  background-color: var(--dsw-alias-markdown-code-block, #0c0f17) !important;
  background-image: none !important;
  box-shadow: inset 0 0 0 1px var(--co-border) !important;
  border-radius: var(--co-radius-ctrl) !important;
}

/* ── Dialogs, Menus, Cards, Pills ── */
html body[data-cyber-obsidian="on"] [role="dialog"],
html body[data-cyber-obsidian="on"] [role="menu"],
html body[data-cyber-obsidian="on"] [role="listbox"]{
  background-color: var(--co-dock-bg) !important;
  backdrop-filter: blur(20px) !important;
  -webkit-backdrop-filter: blur(20px) !important;
  box-shadow: inset 0 0 0 1px var(--co-border-strong), var(--co-shadow-lg) !important;
  color: var(--co-ink) !important;
}
html body[data-cyber-obsidian="on"] button[class*="_pill"],
html body[data-cyber-obsidian="on"] [class*="_pill"][class*="_interactive"]{
  background-color: var(--co-elevated) !important;
  box-shadow: inset 0 0 0 1px var(--co-border) !important;
  color: var(--co-ink-2) !important;
}
html body[data-cyber-obsidian="on"] button[class*="_pill"]:hover,
html body[data-cyber-obsidian="on"] [class*="_pill"][class*="_interactive"]:hover{
  background-color: var(--co-hover) !important;
  color: var(--co-ink) !important;
}
html body[data-cyber-obsidian="on"] li[data-plugin-package],
html body[data-cyber-obsidian="on"] li[data-plugin-item],
html body[data-cyber-obsidian="on"] [data-plugin-row]{
  background-color: var(--co-surface) !important;
  box-shadow: inset 0 0 0 1px var(--co-border), var(--co-shadow) !important;
  border-radius: var(--co-radius-card) !important;
}

/* ── DeepSeek Pixel Whale Stage on Top of Composer ── */
.dsh-co-pet-stage{
  position: absolute;
  left: 18px;
  right: 18px;
  bottom: calc(100% - 2px);
  height: 62px;
  pointer-events: none;
  z-index: 14;
  overflow: visible;
  display: none;
}
html body[data-cyber-obsidian="on"][data-co-pet="on"] .dsh-co-pet-stage{
  display: block;
}
.dsh-co-whale-wrap{
  position: absolute;
  bottom: 0;
  left: 0;
  width: 40px;
  height: 36px;
  pointer-events: auto;
  cursor: grab; touch-action: none;
  -webkit-app-region: no-drag;
  user-select: none;
  will-change: transform;
  contain: layout style;
}
.dsh-co-whale-wrap::after{content:"";position:absolute;inset:-10px -9px 0}
/* Don't let the grab target or its extended hit area cover queued messages. */
.dsh-co-pet-stage[data-co-queue] .dsh-co-whale-wrap,
.dsh-co-pet-stage[data-co-queue] .dsh-co-whale-wrap::after{
  pointer-events:none;
  touch-action:auto;
}
.dsh-co-whale-canvas{
  position: absolute;
  pointer-events: none;
  left: -30px;
  top: -24px;
  width: 100px;
  height: 68px;
  image-rendering: pixelated;
  display: block;
}
.dsh-co-pill-row.co-pairs .co-pet-choice{height:54px;gap:2px;justify-content:center;padding:0 4px}
.co-pet-choice canvas{image-rendering:pixelated;width:75px;height:51px;flex-shrink:1;min-width:0}
.co-pet-choice span{white-space:nowrap}
.dsh-co-whale-bubble{
  position: absolute;
  bottom: 53px;
  left: 50%;
  transform: translateX(-50%) translateY(4px);
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(13, 18, 32, 0.94);
  border: 1px solid rgba(56, 189, 248, 0.42);
  color: #bae6fd;
  font-size: 11px;
  font-family: ui-monospace, SFMono-Regular, Consolas, "Microsoft YaHei", monospace;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 180ms ease, transform 180ms ease;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.55);
}
.dsh-co-whale-bubble.is-visible{
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

/* ── New-Session Telemetry Dashboard Card ── */
.dsh-co-dash-host{
  width: 100%;
  max-width: 680px;
  margin: 14px auto 10px;
  display: none;
  position: relative;
  z-index: 4;
}
html body[data-cyber-obsidian="on"][data-co-dashboard="on"] .dsh-co-dash-host{
  display: block;
}
.dsh-co-dash{
  box-sizing: border-box;
  width: 100%;
  background: rgba(14, 17, 25, 0.86);
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  border: 1px solid rgba(255, 255, 255, 0.085);
  border-radius: 14px;
  padding: 14px 16px 13px;
  box-shadow: 0 18px 46px -14px rgba(0, 0, 0, 0.76), inset 0 1px 0 rgba(255, 255, 255, 0.05);
  color: #e6ebf5;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
}
.dsh-co-dash, .dsh-co-dash *{ box-sizing: border-box; }
.dsh-co-dash-top{
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.dsh-co-tabs{
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
}
.dsh-co-tab{
  border: none;
  background: transparent;
  color: #8b96ab;
  font-size: 12px;
  font-weight: 500;
  padding: 4px 11px;
  border-radius: 6px;
  cursor: pointer;
  transition: background 140ms ease, color 140ms ease;
}
.dsh-co-tab:hover{ color: #dbe3f2; }
.dsh-co-tab.is-active{
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  font-weight: 600;
}
.dsh-co-filters{
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.dsh-co-select{
  height: 26px;
  padding: 0 22px 0 8px;
  border-radius: 7px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  background-color: rgba(255, 255, 255, 0.045);
  color: #cfd8e8;
  font-size: 11.5px;
  outline: none;
  cursor: pointer;
  max-width: 140px;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238b96ab' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 6px center;
}
.dsh-co-select option{
  background: #121622;
  color: #e6ebf5;
}
.dsh-co-range-btn, .dsh-co-refresh-btn{
  height: 26px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.035);
  color: #8b96ab;
  font-size: 11.5px;
  cursor: pointer;
  transition: all 140ms ease;
}
.dsh-co-range-btn:hover, .dsh-co-refresh-btn:hover{
  color: #edf1f8;
  border-color: rgba(255, 255, 255, 0.16);
}
.dsh-co-range-btn.is-active{
  background: color-mix(in srgb, var(--co-accent, #4d6bfe) 24%, transparent);
  border-color: color-mix(in srgb, var(--co-accent, #4d6bfe) 56%, transparent);
  color: #f3f7ff;
  font-weight: 600;
}

/* 2x3 KPI Grid */
.dsh-co-dash-host .dsh-co-dash{
  padding:14px 18px; font-size:12px; font-variant-numeric:tabular-nums;
  line-height:1.5; color:#a4adbf; color-scheme:dark;
}
.dsh-co-dash-host{max-width:440px}
.dsh-co-dash-top strong,.co-line strong{color:#eef1f8;font-weight:600;font-size:14px}
.co-line,.co-model{display:flex;align-items:center;justify-content:space-between;gap:10px}
.co-line{flex-wrap:wrap}
.co-section{border-top:1px solid #ffffff16;padding-top:12px;margin-top:12px}
.co-amount{font-size:26px;letter-spacing:-.6px;color:#f3f5fa;font-weight:600}
.co-expense{text-align:right;line-height:1.9}
.co-expense b{display:inline-block;min-width:68px;color:#e3e7ef;font-weight:500}
.co-model{margin-top:7px}
.co-model span:first-child{color:#dfe4ee;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
.co-track{width:32%;height:4px;background:#ffffff15;border-radius:2px}
.co-track i{display:block;height:100%;background:#8ea9dd;border-radius:2px}
.co-model span:last-child{width:50px;text-align:right}
.dsh-co-dash .co-period,.dsh-co-dash .co-action{
  background:transparent;border:0;font:inherit;color:#b7c2d7;cursor:pointer;padding:2px 0
}
.co-period{margin-left:auto}
.co-period option{background:#191d26}
.dsh-co-dash .co-action:hover{color:white}
.dsh-co-dash .dsh-co-trend-bars{gap:min(.5%, 3px)}
.dsh-co-dash .dsh-co-trend-bar{background:#91aee2;border-radius:2px;min-height:0}
.co-section .dsh-co-trend-bars{height:62px}
.co-section .dsh-co-trend-col{justify-content:center;cursor:default}
.co-section .dsh-co-trend-bar{max-width:18px}
.co-section .dsh-co-trend-col:hover{background:#ffffff09}
.dsh-co-dash .dsh-co-filters{flex-wrap:wrap;max-width:100%}
.dsh-co-dash .dsh-co-select{min-width:0;max-width:42%}
.dsh-co-dash .dsh-co-dash-foot{flex-wrap:wrap}
.dsh-co-trend-head{
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 11px;
  color: #8490a6;
}
/* Trend Bar Chart */
.dsh-co-trend-wrap{
  background: rgba(255, 255, 255, 0.025);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 10px;
  padding: 12px 12px 10px;
}
.dsh-co-trend-bars{
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 118px;
  padding-top: 8px;
}
.dsh-co-trend-col{
  flex: 1;
  height: 100%;
  display: flex;
  align-items: flex-end;
  cursor: pointer;
}
.dsh-co-trend-bar{
  width: 100%;
  min-height: 3px;
  border-radius: 3px 3px 1px 1px;
  background: linear-gradient(180deg, var(--co-cyan, #38bdf8) 0%, var(--co-accent, #4d6bfe) 100%);
  opacity: 0.82;
  transition: opacity 120ms ease, filter 120ms ease;
}
.dsh-co-trend-col:hover .dsh-co-trend-bar{
  opacity: 1;
  filter: brightness(1.18);
}
.dsh-co-trend-axis{
  display: flex;
  justify-content: space-between;
  margin-top: 6px;
  font-size: 10.5px;
  color: #6d788d;
  font-family: ui-monospace, Consolas, monospace;
}

/* Models 2x2 Cards (matching 00:05) */
.dsh-co-model-grid{
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}
.dsh-co-model-card{
  background: rgba(255, 255, 255, 0.032);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 10px;
  padding: 10px 12px;
}
.dsh-co-model-head{
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.dsh-co-model-name{
  font-size: 12.5px;
  font-weight: 600;
  color: #eef3fc;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dsh-co-model-badge{
  flex: none;
  font-size: 10.5px;
  padding: 1px 6px;
  border-radius: 5px;
  background: color-mix(in srgb, var(--co-accent, #4d6bfe) 20%, transparent);
  color: var(--co-ink, #93c5fd);
  border: 1px solid color-mix(in srgb, var(--co-accent, #4d6bfe) 42%, transparent);
  font-family: ui-monospace, Consolas, monospace;
}
.dsh-co-progress-track{
  width: 100%;
  height: 5px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.07);
  overflow: hidden;
  margin-bottom: 6px;
}
.dsh-co-progress-fill{
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--co-accent, #4d6bfe) 0%, var(--co-cyan, #38bdf8) 100%);
}
.dsh-co-model-meta{
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: #8490a6;
  font-variant-numeric: tabular-nums;
}

.dsh-co-dash-foot{
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 11px;
  color: #7c879c;
  font-variant-numeric: tabular-nums;
}
.dsh-co-foot-tip{
  color: #93c5fd;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ── Settings General Toggle Row ── */
.dsh-co-settings-row{
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 0;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
}
.dsh-co-settings-main{
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.dsh-co-settings-text{
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.dsh-co-settings-title{
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
  color: var(--dsw-alias-label-primary);
}
.dsh-co-settings-desc{
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-co-settings-btn{
  flex: none;
  height: 32px;
  padding: 0 14px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid var(--dsw-alias-border-l3);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
}
.dsh-co-settings-btn.is-on{
  background: color-mix(in srgb, var(--co-accent, #4d6bfe) 24%, transparent);
  border-color: color-mix(in srgb, var(--co-accent, #4d6bfe) 56%, transparent);
  color: var(--co-ink, #dbeafe);
}
.dsh-co-sub-toggles{
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.dsh-co-sub-chip{
  height: 26px;
  padding: 0 10px;
  border-radius: 7px;
  font-size: 12px;
  cursor: pointer;
  border: 1px solid var(--dsw-alias-border-l2);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
}
.dsh-co-sub-chip.is-on{
  background: rgba(56, 189, 248, 0.14);
  border-color: rgba(56, 189, 248, 0.42);
  color: #bae6fd;
}

/* One viewport layer for pointer capture across the entire window. */
body .dsh-co-pet-stage:not([data-co-live]){display:none!important}
body > .dsh-co-pet-stage[data-co-live]{
  position:fixed; bottom:auto; right:auto; width:40px; z-index:9999;
  contain: layout style;
}
.dsh-co-whale-wrap, .dsh-co-whale-wrap *{transition:none!important;touch-action:none}
html body[data-cyber-obsidian="on"] [class*="_scrollBody"]:has([class*="_composerHero"]){
  justify-content:flex-start!important; overflow:hidden!important; min-height:0;
}
html body[data-cyber-obsidian="on"] [class*="_composerSeat"]:has([class*="_composerHero"]){
  flex:1 1 auto!important; min-height:0; height:100%;
}
html body[data-cyber-obsidian="on"] [class*="_composerHero"][class*="_composerStack"]{
  position:relative; z-index:1; width:100%; flex:1 1 auto; min-height:0; padding-bottom:clamp(14px,2.4vh,26px);
}
html body[data-cyber-obsidian="on"] [class*="_composerHero"] > *{flex-shrink:0}
html body[data-cyber-obsidian="on"] [class*="_composerHero"] > :has([class*="_fishHitbox"]){
  flex:1 1 0; height:auto; min-height:0; overflow:auto; align-items:flex-start;
  justify-content:flex-end; padding:clamp(12px,3vh,36px) 12px 20px;
}
html body[data-cyber-obsidian="on"] [class*="_composerHero"] [class*="_stack"]:has([class*="_fishHitbox"]){
  max-width:540px; margin-left:auto; gap:0;
}
html body[data-cyber-obsidian="on"] [class*="_composerHero"] > :not(:has([class*="_fishHitbox"])){
  width:min(100%,calc(var(--dsh-composer-card-max-width,760px) + 2 * var(--dsh-composer-side-clearance,12px)));
  margin-inline:auto; box-sizing:border-box;
}
.dsh-co-dash-host{margin:0 0 0 auto}
@keyframes co-enter{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:no-preference){
  body[data-cyber-obsidian="on"] .dsh-co-dash-host{animation:co-enter .35s ease-out both}
  body[data-cyber-obsidian="on"] [class*="_composerHero"] [data-composer-card]{animation:co-enter .32s .06s ease-out backwards}
}
.dsh-co-dash{padding:12px;background:var(--co-dash-bg, rgba(15,18,25,.96));border-radius:var(--co-radius-card, 14px)}
@media (prefers-reduced-motion: reduce){
  .dsh-co-aurora-ring{ animation: none !important; }
}
`;

    /* ═══════════════════ Physical Prism Wave & Horizon Aura Engine ═══════════════════ */
    const MATRIX_GLYPHS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.:+*=<>';
    // Only request a paint close to its deadline. Keep the fractional remainder
    // between refreshes, so 60 Hz motion stays even on high refresh displays.
    function createFrameClock(render) {
      let raf = 0, timer = 0, due = 0;
      function stop() {
        if (timer) clearTimeout(timer);
        if (raf) cancelAnimationFrame(raf);
        timer = raf = due = 0;
      }
      function enqueue() {
        timer = 0;
        raf = requestAnimationFrame(frame);
      }
      function frame(ts) {
        raf = 0;
        if (document.hidden || windowPaused) { due = 0; return; }
        if (ts + 0.8 < due) return enqueue();
        const interval = render(ts);
        if (!interval) { due = 0; return; }
        const late = due ? Math.max(0, ts - due) : 0;
        due = ts + interval - (late < interval ? late : 0);
        const remaining = due - performance.now();
        if (remaining > 9) timer = setTimeout(enqueue, remaining - 5);
        else enqueue();
      }
      function wake(urgent = false) {
        if (document.hidden || windowPaused) return;
        if ((raf || timer) && !urgent && due <= performance.now() + 17) return;
        if (timer) clearTimeout(timer);
        timer = due = 0;
        if (!raf) enqueue();
      }
      return { wake, stop };
    }
    let matrixRunning = false;
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;
    let chatBusyHint = false;
    let auraCelebrateUntil = 0;

    function ensureBackgroundLayer() {
      if (typeof document === 'undefined' || !document.body) return null;
      let layer = document.getElementById(BG_LAYER_ID);
      if (!layer) {
        layer = document.createElement('div');
        layer.id = BG_LAYER_ID;
        layer.setAttribute('aria-hidden', 'true');
        const canvas = document.createElement('canvas');
        canvas.id = CANVAS_ID;
        layer.appendChild(canvas);
        document.body.insertBefore(layer, document.body.firstChild);
      } else {
        layer.querySelector('.dsh-co-aurora-ring')?.remove();
      }
      return layer;
    }

    let heroNode = null;
    let observedComposer = null;
    let composerObserver = null;
    let wakeMatrixLoop = null;
    let triggerBackground = null;
    function updateViewModeAttr(st = appliedState) {
      const layer = document.getElementById(BG_LAYER_ID);
      if (!layer) return;
      const matAttr = st.matrix ? 'on' : 'off';
      if (layer.getAttribute('data-matrix') !== matAttr) layer.setAttribute('data-matrix', matAttr);
      const chatBgAttr = st.chatBg || 'aura';
      if (layer.getAttribute('data-chat-bg') !== chatBgAttr) layer.setAttribute('data-chat-bg', chatBgAttr);
      const hero = document.querySelector('[class*="_composerHero"]') || document.querySelector('[class*="_fishHitbox"]');
      // DSH can reuse the composer and switch views by toggling only its class.
      // Watch that element alone, not every class change in a streaming conversation.
      const composer = hero || (observedComposer?.isConnected ? observedComposer : document.querySelector('[class*="_composerStack"]'));
      if (composer !== observedComposer && typeof MutationObserver === 'function') {
        composerObserver?.disconnect();
        observedComposer = composer;
        if (composer) {
          composerObserver ??= new MutationObserver(scheduleDomSync);
          composerObserver.observe(composer, { attributes: true, attributeFilter: ['class'] });
        }
      }
      const isHero = !!hero;
      if (hero !== heroNode) {
        heroNode = hero;
      }
      const viewAttr = isHero ? 'hero' : 'chat';
      if (layer.getAttribute('data-view') !== viewAttr) layer.setAttribute('data-view', viewAttr);
      if (document.body && document.body.getAttribute('data-co-view') !== viewAttr) {
        document.body.setAttribute('data-co-view', viewAttr);
      }
      wakeMatrixLoop?.(st, isHero);
    }

    // Motion follows the surface. A manual spectrum only recolors it.
    const BACKGROUNDS = {
      obsidian: { label: '字符潮汐', colors: [[43,99,244],[47,174,255],[116,227,255],[101,116,255],[160,118,255],[61,138,248]] },
      charcoal: { label: '浮动余烬', colors: [[215,63,14],[255,130,35],[255,213,125],[255,166,62],[255,102,33],[244,86,23]] },
      amethyst: { label: '紫晶极光', colors: [[101,65,246],[181,83,255],[251,131,239],[103,201,255],[161,120,255],[113,88,250]] },
      graphite: { label: '银灰等高线', colors: [[115,127,148],[161,173,195],[220,228,242],[188,198,212],[147,160,178],[106,117,134]] },
    };
    const ACCENT_LIGHT = {
      cyan: [86,222,255], violet: [193,140,255], amber: [255,189,83], mono: [213,222,236],
    };
    function backgroundKey(st) {
      return Object.hasOwn(BACKGROUNDS, st.palette) ? st.palette : 'obsidian';
    }
    const WAVE_SPECTRUMS = {
      spectrum: [
        [56, 189, 248],   // ice cyan
        [77, 107, 254],   // cobalt blue
        [168, 85, 247],   // prism violet
        [244, 114, 182],  // neon rose
        [251, 191, 36],   // warm amber gold
        [52, 211, 153],   // emerald teal
      ],
      ocean: [
        [37, 99, 235],
        [56, 189, 248],
        [34, 211, 238],
        [45, 212, 191],
        [125, 211, 252],
        [77, 107, 254],
      ],
      ember: [
        [239, 68, 68],
        [249, 115, 22],
        [251, 191, 36],
        [244, 114, 182],
        [253, 186, 116],
        [192, 132, 252],
      ],
    };

    function sampleSpectrum(stops, u) {
      const n = stops.length;
      const t = ((u % 1) + 1) % 1 * n;
      const i0 = t | 0;
      const i1 = (i0 + 1) % n;
      const f = t - i0;
      const a = stops[i0], b = stops[i1];
      return [
        a[0] + (b[0] - a[0]) * f,
        a[1] + (b[1] - a[1]) * f,
        a[2] + (b[2] - a[2]) * f,
      ];
    }

    function startMatrixEngine() {
      if (matrixRunning || typeof window === 'undefined') return;
      const layer = ensureBackgroundLayer();
      if (!layer) return;
      const canvas = document.getElementById(CANVAS_ID);
      if (!canvas) return;
      const ctx2d = canvas.getContext('2d', { alpha: true });
      if (!ctx2d) return;

      matrixRunning = true;
      const clock = createFrameClock(tick);
      const cellW = 8;
      const cellH = 14;
      const quiet = matchMedia('(prefers-reduced-motion: reduce)');
      let reducedMotion = quiet.matches;

      // Offscreen live glyph sheet
      const letters = document.createElement('canvas');
      const ink = letters.getContext('2d');

      // Low-res physical 2D wave simulation + optical dispersion light field
      const fieldCanvas = document.createElement('canvas');
      const fieldCtx = fieldCanvas.getContext('2d');
      let fieldImg = null;
      let fieldU32 = null;
      let simW = 0, simH = 0;
      let hPrev = new Float32Array(0);
      let hCurr = new Float32Array(0);
      let hNext = new Float32Array(0);
      let mediumC = new Float32Array(0);
      let causticA = new Float32Array(0);
      let causticB = new Float32Array(0);
      let waveEnergy = 0;
      let avgWaveEnergy = 0;
      let injectLoad = 0;
      let lastLoadTs = 0;

      // Soft-knee amplitude limiter: linear below knee, smoothly compressed toward cap
      function softClampWave(v) {
        const knee = 0.85;
        const cap = 1.55;
        const av = v < 0 ? -v : v;
        if (av <= knee) return v;
        const excess = (av - knee) / (cap - knee);
        const compressed = knee + (cap - knee) * Math.tanh(excess);
        return v < 0 ? -compressed : compressed;
      }

      function decayInjectLoad(nowTs) {
        if (!lastLoadTs) {
          lastLoadTs = nowTs;
          return;
        }
        const dtSec = Math.max(0, Math.min(2, (nowTs - lastLoadTs) / 1000));
        lastLoadTs = nowTs;
        if (injectLoad > 0.0005) {
          injectLoad *= Math.exp(-dtSec * 0.72);
        } else {
          injectLoad = 0;
        }
      }

      let cols = 0, rows = 0;
      let dpr = 1;
      let viewW = 0, viewH = 0, resizeTimer = 0;
      let lastFrame = 0;
      let lastStepTs = 0;
      let lastMoveX = -9999, lastMoveY = -9999, lastMoveTs = 0;
      let nextIdleDrop = 0;
      let lastRimCard = null;
      let lastRim = null, rimLit = false;
      let lastRimRect = null;
      let lastRimRectTs = 0;
      const pendingEchoes = [];

      function injectDrop(cx, cy, radiusCells, strength, ringMode = false, countLoad = true) {
        if (!simW || !simH) return;
        const now = performance.now();
        decayInjectLoad(now);
        // Gentle deadzone load attenuation: keeps clicks lively while preventing runaway glare
        const excessLoad = Math.max(0, injectLoad - 1.2);
        const loadGain = Math.max(0.45, 1 / (1 + excessLoad * 0.32));
        const effStrength = strength * loadGain;
        if (countLoad) {
          injectLoad = Math.min(6.0, injectLoad + (ringMode ? 1.1 : 0.42));
        }

        const gx = (cx / viewW) * simW;
        const gy = (cy / viewH) * simH;
        const r = Math.max(1.1, radiusCells);
        const r2 = r * r;
        // Organic non-circular birth: slight random angle & 2/3-lobe modulation so every drop feels alive
        const lobePhase = Math.random() * Math.PI * 2;
        const lobeFreq = ringMode ? (Math.random() < 0.5 ? 2 : 3) : 2;
        const lobeAmp = ringMode ? 0.22 : 0.14;
        const stretchX = ringMode ? (0.86 + Math.random() * 0.28) : 1.0;
        const stretchY = ringMode ? (0.86 + Math.random() * 0.28) : 1.0;
        const x0 = Math.max(2, Math.floor(gx - r * 2.4));
        const x1 = Math.min(simW - 3, Math.ceil(gx + r * 2.4));
        const y0 = Math.max(2, Math.floor(gy - r * 2.4));
        const y1 = Math.min(simH - 3, Math.ceil(gy + r * 2.4));
        for (let y = y0; y <= y1; y++) {
          const dy = (y - gy) * stretchY;
          const row = y * simW;
          for (let x = x0; x <= x1; x++) {
            const dx = (x - gx) * stretchX;
            const d2 = dx * dx + dy * dy;
            if (d2 > r2 * 4.8) continue;
            const ang = Math.atan2(dy, dx);
            const warp = 1 + lobeAmp * Math.cos(lobeFreq * ang + lobePhase);
            const u = d2 / (r2 * warp * warp);
            const w = ringMode ? (1 - u * 0.74) * Math.exp(-u * 0.92) : Math.exp(-u * 1.45);
            hCurr[row + x] = softClampWave(hCurr[row + x] + effStrength * w);
          }
        }
        waveEnergy = Math.max(waveEnergy, Math.abs(effStrength));
      }

      // Only the backdrop is resolution-limited. Keep text and the whale sharp.
      function backdropScale() {
        const budget = appliedState.perfMode === 'eco' ? 1440000 : 2800000;
        return Math.min(window.devicePixelRatio || 1, 2,
          Math.sqrt(budget / Math.max(1, window.innerWidth * window.innerHeight)));
      }

      function queueResize() {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = 0;
        if (viewW === window.innerWidth && viewH === window.innerHeight &&
            dpr === backdropScale()) return;
        // CSS stretches the existing frame during a drag. Allocate only at rest.
        resizeTimer = setTimeout(resize, 95);
      }

      function resize() {
        resizeTimer = 0;
        dpr = backdropScale();
        viewW = Math.max(1, window.innerWidth);
        viewH = Math.max(1, window.innerHeight);
        canvas.width = Math.floor(viewW * dpr);
        canvas.height = Math.floor(viewH * dpr);
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx2d.imageSmoothingEnabled = true;
        simW = simH = 0;
        lastRimRectTs = 0;
        resetMotion();
        clock.wake(true);
      }

      function prepareWater() {
        // Rebuild physical wave grid (~15px per cell -> ~86x52 cells, ultra fast!)
        simW = Math.max(44, Math.min(116, Math.round(viewW / 15)));
        simH = Math.max(28, Math.min(72, Math.round(viewH / 15)));
        const n = simW * simH;
        hPrev = new Float32Array(n);
        hCurr = new Float32Array(n);
        hNext = new Float32Array(n);
        // Precompute subtle non-uniform wave-speed medium & caustic phase grids (zero per-frame trig overhead)
        mediumC = new Float32Array(n);
        causticA = new Float32Array(n);
        causticB = new Float32Array(n);
        for (let y = 0; y < simH; y++) {
          const yn = y / simH;
          for (let x = 0; x < simW; x++) {
            const xn = x / simW;
            const idx = y * simW + x;
            // Smooth refractive pockets so wave fronts bend organically as they travel
            const pocket =
              Math.sin(xn * 9.5 + Math.cos(yn * 7.2) * 1.4) * 0.55 +
              Math.cos(yn * 11.0 - Math.sin(xn * 8.4) * 1.2) * 0.45;
            // Crisp, lively refractive wave-speed coefficient c^2 in [0.59, 0.77] (~85% speed)
            mediumC[idx] = 0.68 + pocket * 0.09;
            causticA[idx] = xn * 14.5 + yn * 8.2 + Math.sin(yn * 9.0) * 1.5;
            causticB[idx] = yn * 13.0 - xn * 9.8 + Math.cos(xn * 10.5) * 1.5;
          }
        }
        fieldCanvas.width = simW;
        fieldCanvas.height = simH;
        fieldImg = fieldCtx.createImageData(simW, simH);
        fieldU32 = new Uint32Array(fieldImg.data.buffer);
        waveEnergy = 0;

        // Rebuild glyph lattice
        cols = Math.ceil(viewW / cellW) + 1;
        rows = Math.ceil(viewH / cellH) + 1;
        letters.width = canvas.width;
        letters.height = canvas.height;
        ink.setTransform(dpr, 0, 0, dpr, 0, 0);
        ink.font = '600 11px Consolas, ui-monospace, monospace';
        ink.textBaseline = 'top';
        ink.fillStyle = '#ffffff';
        // One draw per row in Chromium. Keep 8px cell positions for the live
        // shimmer, including on systems with a different monospace fallback.
        const batch = 'letterSpacing' in ink;
        if (batch) {
          ink.fontKerning = 'none';
          ink.letterSpacing = (cellW - ink.measureText('M').width) + 'px';
        }
        for (let r = 0; r < rows; r++) {
          let line = '';
          for (let c = 0; c < cols; c++) {
            const glyph = MATRIX_GLYPHS[(Math.random() * MATRIX_GLYPHS.length) | 0];
            if (batch) line += glyph;
            else ink.fillText(glyph, c * cellW, r * cellH);
          }
          if (batch) ink.fillText(line, 0, r * cellH);
        }
      }

      function shimmerGlyphs(count) {
        if (!cols || !rows) return;
        ink.fillStyle = '#ffffff';
        for (let i = 0; i < count; i++) {
          let c, r;
          // 45% shimmer biased near pointer for lively tactile shimmer
          if (pointerActive && i < count * 0.45 && pointerX > 0) {
            c = Math.max(0, Math.min(cols - 1, Math.floor((pointerX + (Math.random() - 0.5) * 260) / cellW)));
            r = Math.max(0, Math.min(rows - 1, Math.floor((pointerY + (Math.random() - 0.5) * 220) / cellH)));
          } else {
            c = (Math.random() * cols) | 0;
            r = (Math.random() * rows) | 0;
          }
          ink.clearRect(c * cellW, r * cellH, cellW, cellH);
          ink.fillText(MATRIX_GLYPHS[(Math.random() * MATRIX_GLYPHS.length) | 0], c * cellW, r * cellH);
        }
      }

      function stepWavePhysics() {
        const W = simW, H = simH;
        // Subtle adaptive damping beyond deadzone so energy settles smoothly without sudden drops
        const excessLoad = Math.max(0, injectLoad - 1.2);
        const overload = Math.min(1, Math.max(0, excessLoad * 0.16 + Math.max(0, avgWaveEnergy - 0.14) * 1.4));
        const damping = 0.982 - overload * 0.022;
        let maxAbs = 0;
        let sumAbs = 0;
        for (let y = 1; y < H - 1; y++) {
          const row = y * W;
          const up = row - W;
          const dn = row + W;
          const edgeY = Math.min(y, H - 1 - y);
          const dampY = edgeY < 4 ? damping - (4 - edgeY) * 0.025 : damping;
          for (let x = 1; x < W - 1; x++) {
            const idx = row + x;
            const avg =
              (hCurr[idx - 1] + hCurr[idx + 1] + hCurr[up + x] + hCurr[dn + x]) * 0.20 +
              (hCurr[up + x - 1] + hCurr[up + x + 1] + hCurr[dn + x - 1] + hCurr[dn + x + 1]) * 0.05;
            const edgeX = Math.min(x, W - 1 - x);
            const d = edgeX < 4 ? Math.min(dampY, damping - (4 - edgeX) * 0.025) : dampY;
            // Non-uniform refractive wave propagation: u_next = (2u - u_prev + c^2 * (avg - u) * 2) * d
            const lap = (avg - hCurr[idx]) * 2.0;
            const v = softClampWave((2.0 * hCurr[idx] - hPrev[idx] + mediumC[idx] * lap) * d);
            hNext[idx] = v;
            const av = v < 0 ? -v : v;
            sumAbs += av;
            if (av > maxAbs) maxAbs = av;
          }
        }
        const tmp = hPrev;
        hPrev = hCurr;
        hCurr = hNext;
        hNext = tmp;
        waveEnergy = maxAbs;
        avgWaveEnergy = sumAbs / Math.max(1, (W - 2) * (H - 2));
      }

      function renderLightField(t, st, isHero) {
        const W = simW, H = simH;
        const vivid = st.bgVisibility === 'vivid';
        // Smooth, restrained auto-dimmer (floor 0.62, single-stage scaling — no harsh step or dark drop)
        const excessLoad = Math.max(0, injectLoad - 1.2);
        const excessEnergy = Math.max(0, avgWaveEnergy - 0.15);
        const autoDim = Math.max(0.62, 1 / (1 + excessLoad * 0.18 + excessEnergy * 0.95));
        const baseAlpha = isHero ? (vivid ? 0.11 : 0.045) : (vivid ? 0.055 : 0.022);
        const waveGain = (isHero ? (vivid ? 1.32 : 1.12) : (vivid ? 0.84 : 0.62)) * autoDim;
        const alphaCap = 0.84;
        const invW = 1 / W, invH = 1 / H;
        const ptrGX = pointerActive ? (pointerX / viewW) * W : -999;
        const ptrGY = pointerActive ? (pointerY / viewH) * H : -999;

        for (let y = 0; y < H; y++) {
          const row = y * W;
          const yn = y * invH;
          const phaseX = t * 0.28 + Math.cos(yn * 3.8 - t * 0.19);
          const phaseY = yn * 4.7 - t * 0.23;
          const yPrev = y > 0 ? row - W : row;
          const yNext = y < H - 1 ? row + W : row;
          for (let x = 0; x < W; x++) {
            const idx = row + x;
            const xn = x * invW;
            const h = hCurr[idx];
            const gx = (x > 0 && x < W - 1) ? (hCurr[idx + 1] - hCurr[idx - 1]) : 0;
            const gy = (hCurr[yNext + x] - hCurr[yPrev + x]);
            const slope = Math.sqrt(gx * gx + gy * gy);
            const amp = h < 0 ? -h : h;

            const cloud =
              0.5 +
              0.28 * Math.sin(xn * 5.2 + phaseX) +
              0.22 * Math.cos(phaseY + xn * 2.4);

            let ptrBoost = 0;
            if (ptrGX > -500) {
              const pdx = x - ptrGX, pdy = y - ptrGY;
              const pd2 = pdx * pdx + pdy * pdy;
              if (pd2 < 68) ptrBoost = Math.exp(-pd2 * 0.06) * (isHero ? 0.10 : 0.05) * autoDim;
            }

            const rawEnergy = Math.max(0, slope * 2.95 + amp * 1.15 - 0.065);
            const backgroundAlpha = baseAlpha * (0.4 + cloud);
            // Most cells have no wave or pointer. Their ink is exactly the
            // base color, so skip all dispersion, power and normal calculations.
            if (rawEnergy === 0 && ptrBoost === 0) {
              fieldU32[idx] = backgroundAlpha < 0.006 ? 0 : ((backgroundAlpha * 255) << 24) | 0x9e765c;
              continue;
            }
            // Flowing caustic web breaks uniform circular rings into liquid prismatic filaments
            const cWeb =
              0.68 +
              0.24 * Math.sin(causticA[idx] + t * 0.85 + h * 2.2) +
              0.18 * Math.cos(causticB[idx] - t * 0.65 - gx * 2.6);
            const filament = Math.max(0.28, Math.min(1.28, cWeb));

            const waveSignal = rawEnergy > 0 ? Math.min(1.18, Math.pow(rawEnergy, 0.84) * waveGain * filament) : 0;
            const alphaF = Math.min(alphaCap, backgroundAlpha + ptrBoost + waveSignal * 0.90);

            if (alphaF < 0.006) {
              fieldU32[idx] = 0;
              continue;
            }

            // Dual-edge chromatic split: leading crest (h > 0) vs trailing trough (h < 0) split into complementary prism hues
            const angle = (gx !== 0 || gy !== 0) ? (Math.atan2(gy, gx) / (Math.PI * 2)) : 0;
            const polarityShift = h >= 0 ? 0.0 : 0.34;
            const specU = angle * 0.85 + polarityShift + amp * 0.58 + (cWeb - 0.68) * 0.45 + t * 0.075;
            const rgb = spectrum[Math.floor(specU * 1024) & 1023];

            const colorMix = Math.min(1, waveSignal * 1.40 + ptrBoost * 1.2);
            // Crisp specular glint along sharp caustic ridges
            const glint = Math.max(0, (filament - 0.96) * 1.1) * Math.min(1, slope * 2.2);
            const crestWhite = Math.min(0.42, Math.max(0, (slope - 0.36) * 0.36 + (amp - 0.58) * 0.20 + glint * 0.35)) * autoDim;
            const r = Math.min(255, (92 * (1 - colorMix) + rgb[0] * colorMix) * (1 - crestWhite) + 230 * crestWhite) | 0;
            const g = Math.min(255, (118 * (1 - colorMix) + rgb[1] * colorMix) * (1 - crestWhite) + 238 * crestWhite) | 0;
            const b = Math.min(255, (158 * (1 - colorMix) + rgb[2] * colorMix) * (1 - crestWhite) + 248 * crestWhite) | 0;
            const a = (alphaF * 255) | 0;
            fieldU32[idx] = (a << 24) | (b << 16) | (g << 8) | r;
          }
        }
        fieldCtx.putImageData(fieldImg, 0, 0);
      }

      // Single animation clock and bounded input history shared by all four scenes.
      let styleKey = '', scene = 'obsidian', colors, highlight, rayAtlas, spectrum;
      const glowGradients = new Map();
      let glowAmount = 1;
      let elapsed = 0, previewUntil = 0;
      const pulses = [];
      const TAU = Math.PI * 2;
      const rgb = c => 'rgb(' + c + ')';
      const rgba = (c, a) => 'rgba(' + c + ',' + a + ')';
      const seeds = Array.from({ length: 180 }, () => ({
        x: Math.random(), y: Math.random(), speed: 0.45 + Math.random(),
        phase: Math.random() * TAU, size: 0.35 + Math.random() ** 3 * 1.45,
      }));

      function glow(x, y, rx, ry, color, alpha) {
        alpha *= glowAmount;
        if (alpha < 0.002) return;
        ctx2d.save();
        ctx2d.translate(x, y);
        ctx2d.scale(rx, ry);
        let light = glowGradients.get(color);
        if (!light) {
          light = ctx2d.createRadialGradient(0, 0, 0, 0, 0, 1);
          light.addColorStop(0, rgb(color));
          light.addColorStop(0.46, rgba(color, 0.36));
          light.addColorStop(1, rgba(color, 0));
          glowGradients.set(color, light);
        }
        ctx2d.globalAlpha *= alpha;
        ctx2d.fillStyle = light;
        ctx2d.fillRect(-1, -1, 2, 2);
        ctx2d.restore();
      }

      // Water folds cross, whereas graphite contours stay ordered along a moving ridge.
      function drawContours(t, reach, amount, silver, eco) {
        const w = viewW, h = viewH;
        const n = eco ? 12 : silver ? 22 : 34;
        const steps = Math.min(160, Math.ceil(w / (eco ? 24 : 13)));
        const ink = ctx2d.createLinearGradient(0, 0, w, 0);
        ink.addColorStop(0, rgb(colors[1]));
        ink.addColorStop(0.26 + 0.12 * Math.sin(t * 0.34), rgb(highlight));
        ink.addColorStop(0.58, rgb(colors[0]));
        ink.addColorStop(0.82 + 0.08 * Math.cos(t * 0.48), rgb(colors[3]));
        ink.addColorStop(1, rgb(colors[2]));
        ctx2d.strokeStyle = ink;
        for (let i = 0; i < n; i++) {
          const k = i / (n - 1);
          const falloff = silver ? (1 - k) ** 1.4 : 0;
          ctx2d.beginPath();
          for (let j = 0; j <= steps; j++) {
            const u = j / steps, x = w * u;
            let height;
            if (silver) {
              const a = u * 8 - k * 1.5 + t * 0.25;
              const hills = 0.15 * Math.sin(a) + 0.06 * Math.cos(2.4 * a + t * 0.6);
              height = (0.8 + hills) * falloff + 0.12 * Math.sin(u * 5 - t * 0.35) - 0.07;
            } else {
              height = 0.35 + 0.16 * Math.sin(7 * u + t * 0.48 + k * 2.8)
                + 0.11 * Math.sin(12 * u - t * 0.62 - k * 1.6) + 0.26 * (0.5 - k);
            }
            const y = h - height * reach;
            const d = pointerActive ? ((x - pointerX) ** 2 + (y - pointerY) ** 2) / 16000 : 100;
            const lift = d < 6 ? 35 * Math.exp(-d) : 0;
            ctx2d.lineTo(x, y - lift);
          }
          ctx2d.lineWidth = silver ? (i % 5 === 0 ? 1.15 : 0.65) : 0.85;
          ctx2d.globalAlpha = amount * (silver ? (i % 5 === 0 ? 0.31 : 0.17) * (1 - k * 0.65)
            : (0.045 + 0.12 * (1 - k) ** 3 + (i === 0 ? 0.27 : 0)));
          ctx2d.stroke();
        }
        ctx2d.globalAlpha = 1;
      }

      // Bake both 16-color ramps once. The curtain can then tilt as one
      // surface instead of reconfiguring the canvas transform for every ray.
      function buildRayAtlas() {
        const atlas = document.createElement('canvas');
        atlas.width = 32 * 4;
        atlas.height = 192;
        const pen = atlas.getContext('2d');
        for (let i = 0; i < 32; i++) {
          const a = i < 16 ? colors[1] : colors[4];
          const b = i < 16 ? highlight : colors[3];
          const c = a.map((v, j) => Math.round(v + (b[j] - v) * ((i % 16) / 15)));
          const g = pen.createLinearGradient(0, 0, 0, atlas.height);
          g.addColorStop(0, rgba(c, 0));
          g.addColorStop(0.56, rgba(c, 0.14));
          g.addColorStop(0.81, rgba(c, 0.56));
          g.addColorStop(0.86, rgb(c));
          g.addColorStop(0.89, rgba(c, 0.38));
          g.addColorStop(1, rgba(c, 0));
          pen.fillStyle = g;
          pen.fillRect(i * 4, 0, 4, atlas.height);
        }
        return atlas;
      }

      function drawAurora(t, reach, amount, eco) {
        const w = viewW, h = viewH;
        const dx = Math.max(eco ? 7 : 2, Math.ceil(w / 480));
        rayAtlas ??= buildRayAtlas();
        ctx2d.save();
        ctx2d.setTransform(dpr, 0, -0.21 * dpr, dpr, dpr * h * 0.21, 0);
        for (let band = 0; band < 2; band++) {
          const phase = t * 0.46 + band * 3;
          for (let x = -h * 0.25; x <= w; x += dx) {
            const u = x / w;
            const fold = Math.sin(7 * u + phase + 1.2 * Math.sin(5 * u - t * 0.3));
            const ridge = 0.34 + band * 0.16 + 0.19 * fold + 0.055 * Math.cos(22 * u - phase);
            const bend = pointerActive ? Math.exp(-((x + reach * ridge * 0.21 - pointerX) ** 2) / 18600) : 0;
            const y = h - reach * ridge - 26 * bend;
            const ray = 0.5 + 0.27 * Math.sin(x * 0.21 - phase + 3 * fold) + 0.23 * Math.cos(x * 0.53 + t);
            const length = reach * (0.51 + 0.16 * ray + 0.17 * fold);
            const mix = Math.sin(9 * u + phase);
            const column = band * 16 + Math.round(7.5 * (1 + (band ? mix : -mix)));
            ctx2d.globalAlpha = amount * (band ? 0.32 : 0.51) * (0.42 + 0.58 * ray) * (0.72 + 0.28 * mix);
            ctx2d.drawImage(rayAtlas, column * 4 + 1, 0, 2, rayAtlas.height, x, y - length, dx, length * 1.16);
          }
        }
        ctx2d.restore();
      }

      // Use two tiny sprites per color. Avoid rebuilding hundreds of
      // paths and radial gradients on the first click and each following frame.
      const moteSprites = new Map();
      function mote(x, y, size, color, alpha, star) {
        if (alpha <= 0.01) return;
        const bright = size > 1.2;
        const key = (color === highlight ? 2 : 0) + Number(bright);
        let img = moteSprites.get(key);
        if (!img) {
          img = document.createElement('canvas');
          img.width = img.height = 48;
          const pen = img.getContext('2d');
          pen.translate(24, 24);
          if (bright && glowAmount) {
            const light = pen.createRadialGradient(0,0,0,0,0,24);
            light.addColorStop(0, rgba(color, glowAmount * 0.42));
            light.addColorStop(1, rgba(color, 0));
            pen.fillStyle = light;
            pen.fillRect(-24,-24,48,48);
          }
          pen.fillStyle = rgb(color);
          pen.beginPath();
          pen.ellipse(0, 0, 3.6, star ? 3.6 : 8, star ? 0 : 0.32, 0, TAU);
          pen.fill();
          if (star && bright) {
            pen.fillRect(-10,-1.1,20,2.2);
            pen.fillRect(-1.1,-12,2.2,24);
          }
          moteSprites.set(key, img);
        }
        ctx2d.globalAlpha = Math.min(1, alpha);
        const r = size * 5;
        ctx2d.drawImage(img, x-r, y-r, r*2, r*2);
      }

      function drawMotes(t, reach, amount, star, eco) {
        const count = Math.min(seeds.length, Math.ceil(viewW / (eco ? 20 : 8)));
        for (let i = 0; i < count; i++) {
          const p = seeds[i];
          const f = star ? p.y : (p.y + t * 0.067 * p.speed) % 1;
          const phase = p.phase + t * p.speed;
          let x = p.x * viewW + Math.sin(phase * 0.73) * (star ? 6 : 27);
          const y = viewH - f * reach + (star ? 8 * Math.cos(phase * 0.37) : 0);
          if (!star && pointerActive) {
            const d = ((x - pointerX) ** 2 + (y - pointerY) ** 2) / 17500;
            if (d < 6) x += (x - pointerX) * Math.exp(-d);
          }
          const twinkle = 0.7 + 0.3 * Math.sin(phase * 2);
          mote(x, y, p.size, i % 3 ? colors[1] : highlight, amount * twinkle * (1 - f ** 3), star);
        }
        ctx2d.globalAlpha = 1;
      }

      const pulseX = new Float32Array(72), pulseY = new Float32Array(72);
      function drawPulses(now, amount) {
        for (const pulse of pulses) {
          const f = Math.max(0, (now - pulse.at) / pulse.life);
          if (f >= 1) continue;
          const radius = (1 - (1 - f) ** 3) * pulse.radius;
          const opacity = amount * (1 - f) ** 1.6;
          const { x, y } = pulse;
          ctx2d.globalAlpha = 1;
          glow(x, y, radius + 28, radius + 28, colors[1], opacity * 0.24);
          if (scene === 'graphite') {
            ctx2d.strokeStyle = rgb(highlight);
            const samples = pulse.small ? 26 : 72;
            for (let k = 0; k < samples; k++) {
              const a = k * TAU / samples;
              const contour = 1 + 0.075 * Math.sin(3 * a + pulse.spin + f * 3) + 0.035 * Math.sin(5 * a - f * 5);
              pulseX[k] = radius * contour * Math.cos(a);
              pulseY[k] = radius * contour * Math.sin(a) * 0.8;
            }
            for (let j = 0; j < (pulse.small ? 2 : 4); j++) {
              ctx2d.globalAlpha = opacity * (0.7 - j * 0.14);
              ctx2d.beginPath();
              const scale = 1 - j * 0.14;
              for (let k = 0; k < samples; k++) {
                ctx2d.lineTo(x + pulseX[k] * scale, y + pulseY[k] * scale);
              }
              ctx2d.closePath();
              ctx2d.stroke();
            }
          } else {
            const star = scene === 'amethyst';
            for (let j = 0; j < (pulse.small ? 5 : 38); j++) {
              const p = seeds[j];
              const a = p.phase + pulse.spin + (star ? f * 1.6 : 0);
              const r = radius * (star ? 0.76 + Math.sin(a * 6 + f * 3) * 0.22 + 0.14 * p.speed : p.speed * 0.68);
              const dx = Math.cos(a) * r, dy = Math.sin(a) * r - (star ? 0 : f * pulse.radius * 1.2);
              mote(x + dx, y + dy, p.size + 0.7, j % 2 ? highlight : colors[1], opacity, star);
            }
          }
        }
        ctx2d.globalAlpha = 1;
      }

      function drawScene(t, st, isHero, now, full, busy) {
        const eco = st.perfMode === 'eco', silver = scene === 'graphite';
        const light = st.glow === '0' ? 0 : st.glow === '50' ? 0.5 : 1;
        const done = reducedMotion ? 0 : Math.min(1, Math.max(0, (auraCelebrateUntil - now) / 1800));
        const amount = (isHero ? 0.88 : busy ? 0.68 : 0.5) * (st.bgVisibility === 'vivid' ? 1.35 : 1);
        const reach = viewH * (isHero ? 0.67 : 0.45) * (1 + 0.08 * Math.sin(t * 0.71) + 0.16 * done);
        ctx2d.save();
        ctx2d.globalCompositeOperation = 'lighter';
        glowAmount = eco ? 0 : light;
        if (glowAmount) {
          const intensity = amount * (silver ? 0.28 : 1);
          glow(viewW * (0.32 + 0.18 * Math.sin(t * 0.31)), viewH, viewW * 0.59, reach, colors[0], intensity * 0.38);
          glow(viewW * (0.71 + 0.15 * Math.cos(t * 0.45)), viewH, viewW * 0.52, reach * 0.78, colors[1], intensity * 0.36);
          glow(viewW * 0.54, viewH, viewW * 0.55, reach, highlight, done * intensity * 0.35);
        }
        const ambient = amount * (0.52 + light * 0.48);
        if (scene === 'obsidian' || silver) {
          drawContours(t, reach, ambient, silver, eco);
        } else {
          const star = scene === 'amethyst';
          if (star) drawAurora(t, reach, ambient, eco);
          drawMotes(t, full ? viewH : reach * 1.24, ambient, star, eco);
        }
        if (full && pointerActive && scene !== 'obsidian' && !reducedMotion) {
          glow(pointerX, pointerY, 115, 115, highlight, 0.13 * amount);
        }
        if (full && pulses.length) drawPulses(now, isHero ? 1 : 0.65);
        ctx2d.restore();
      }

      function updateComposerRimSpot(clientX, clientY, active) {
        if (!active || settings.perfMode === 'eco') {
          if (rimLit) lastRim?.style.setProperty('--co-rim-spot', '0');
          rimLit = false;
          return;
        }
        const now = performance.now();
        if (now - lastRimRectTs > 400 || !lastRimRectTs || (liveStage && liveStage.anchor !== lastRimCard)) {
          lastRimCard = liveStage?.anchor || document.querySelector('[data-composer-card]');
          lastRim = lastRimCard?.querySelector(':scope > .dsh-co-rim');
          lastRimRect = lastRimCard?.getBoundingClientRect();
          lastRimRectTs = now;
        }
        const rim = lastRim;
        if (!rim?.isConnected || !lastRimRect) return;
        const r = lastRimRect;
        const dx = clientX < r.left ? r.left - clientX : (clientX > r.right ? clientX - r.right : 0);
        const dy = clientY < r.top ? r.top - clientY : (clientY > r.bottom ? clientY - r.bottom : 0);
        const dist = Math.hypot(dx, dy);
        if (dist < 220) {
          const spot = Math.max(0, 1 - dist / 220).toFixed(2);
          rim.style.setProperty('--co-mx', (clientX - r.left).toFixed(0) + 'px');
          rim.style.setProperty('--co-my', (clientY - r.top).toFixed(0) + 'px');
          rim.style.setProperty('--co-rim-spot', spot);
          rimLit = true;
        } else if (rimLit) {
          rim.style.setProperty('--co-rim-spot', '0');
          rimLit = false;
        }
      }

      function resetMotion() {
        if (rimLit) updateComposerRimSpot(0, 0, false);
        pulses.length = pendingEchoes.length = 0;
        previewUntil = 0;
        lastMoveX = lastMoveY = -9999;
        pointerActive = false;
        hPrev.fill(0);
        hCurr.fill(0);
        hNext.fill(0);
        waveEnergy = avgWaveEnergy = injectLoad = lastStepTs = lastFrame = 0;
        nextIdleDrop = performance.now() + 1200;
      }

      let settings, home;
      function syncScene(st, isHero) {
        const key = [st.enabled, st.matrix, isHero, st.palette, st.bgStyle, st.accent,
          st.chatBg, st.bgVisibility, st.glow, st.perfMode, reducedMotion].join('/');
        if (styleKey === key) return;
        styleKey = key;
        if (settings && settings.perfMode !== st.perfMode) queueResize();
        settings = st;
        home = isHero;
        scene = backgroundKey(st);
        layer.dataset.effect = scene;
        rayAtlas = null;
        moteSprites.clear();
        glowGradients.clear();
        const custom = Object.hasOwn(WAVE_SPECTRUMS, st.bgStyle);
        colors = custom ? WAVE_SPECTRUMS[st.bgStyle] : BACKGROUNDS[scene].colors;
        highlight = colors[2];
        if (!custom && scene !== 'graphite' && Object.hasOwn(ACCENT_LIGHT, st.accent)) {
          const accent = ACCENT_LIGHT[st.accent];
          highlight = highlight.map((v, i) => Math.round(v * 0.58 + accent[i] * 0.42));
          colors = colors.slice();
          colors[2] = highlight;
        }
        if (scene === 'obsidian') spectrum = Array.from({length: 1024}, (_, i) => sampleSpectrum(colors, i / 1024));
        resetMotion();
        clock.wake(true);
      }

      function addPulse(x, y, small) {
        if (pulses.length >= 9) pulses.shift();
        pulses.push({ x, y, small, at: performance.now(), spin: Math.random() * TAU,
          radius: small ? 38 : Math.min(192, viewW * 0.22), life: small ? 540 : 1550 });
        clock.wake();
      }

      function spawnClickBurst(cx, cy, isHero) {
        if (scene !== 'obsidian') return addPulse(cx, cy, false);
        if (!simW) prepareWater();
        const base = isHero ? 3.1 : 1.9;
        // Primary crest
        injectDrop(cx, cy, 2.4, base, true, true);
        // Queue 1-2 secondary trailing ripples (total 2-3 ripples per click, no extra load penalty)
        const now = performance.now();
        const extra = Math.random() < 0.65 ? 2 : 1;
        for (let k = 1; k <= extra; k++) {
          if (pendingEchoes.length >= 6) pendingEchoes.shift();
          const jitter = 8 + k * 5;
          pendingEchoes.push({
            at: now + k * 135 + Math.random() * 25,
            x: cx + (Math.random() - 0.5) * jitter * 2,
            y: cy + (Math.random() - 0.5) * jitter * 2,
            r: Math.max(1.6, 2.3 - k * 0.32),
            strength: base * (k === 1 ? 0.56 : 0.34),
          });
        }
        clock.wake();
      }

      const onClick = (event) => {
        if (reducedMotion || event.button !== 0 || !event.detail) return;
        const st = settings;
        if (!st.enabled || !st.matrix) return;
        const isHero = !!heroNode?.isConnected;
        if (!isHero && st.chatBg !== 'ripple') return;
        if (event.target.closest?.('button,a,input,textarea,select,[contenteditable],[role="button"],[data-composer-card],[data-queue-dock],.dsh-co-dash-host,.dsh-co-pet-stage,#dsh-co-studio-dock,aside,nav')) return;
        spawnClickBurst(event.clientX, event.clientY, isHero);
      };

      let nextRimUpdate = 0;
      const onMove = (e) => {
        const st = settings;
        if (!st.enabled || windowPaused) return;
        liveStage?.__coTrack(e);
        const now = performance.now();
        if (st.perfMode !== 'eco' && now >= nextRimUpdate) {
          updateComposerRimSpot(e.clientX, e.clientY, true);
          nextRimUpdate = now + 15;
        }
        if (!st.matrix || reducedMotion) return;
        const isHero = !!heroNode?.isConnected;
        if (!isHero && st.chatBg !== 'ripple') return;
        // Skip injecting wake waves when hovering over left/right sidebars or studio dock
        if (e.target?.closest?.('aside, .dshDesktopSidebarSurface, #dsh-co-studio-dock, [data-composer-card], [data-queue-dock], .dsh-co-dash-host')) {
          pointerActive = false;
          lastMoveX = -9999;
          return;
        }
        pointerX = e.clientX;
        pointerY = e.clientY;
        pointerActive = true;

        if (lastMoveX > -5000 && now - lastMoveTs >= 28 && now - lastMoveTs < 180) {
          const dist = Math.hypot(e.clientX - lastMoveX, e.clientY - lastMoveY);
          if (dist >= 18) {
            // Single compact, delicate wake ripple on pointer glide (never stacks big waves)
            const strength = Math.min(0.38, 0.12 + dist * 0.0032) * (isHero ? 1.0 : 0.45);
            if (scene === 'obsidian') {
              injectDrop(e.clientX, e.clientY, 1.15, strength, false);
              clock.wake();
            } else addPulse(e.clientX, e.clientY, true);
            lastMoveX = e.clientX;
            lastMoveY = e.clientY;
            lastMoveTs = now;
            return;
          }
        }
        if (lastMoveX < -5000 || now - lastMoveTs >= 180) {
          lastMoveX = e.clientX;
          lastMoveY = e.clientY;
          lastMoveTs = now;
        }
      };

      const onLeave = () => {
        liveStage?.__coForget();
        pointerActive = false;
        lastMoveX = -9999;
        lastMoveY = -9999;
        updateComposerRimSpot(0, 0, false);
      };

      resize();
      syncScene(appliedState, !!heroNode?.isConnected);
      window.addEventListener('resize', queueResize, { passive: true });
      window.addEventListener('click', onClick, { capture: true, passive: true });
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerleave', onLeave, { passive: true });

      wakeMatrixLoop = syncScene;
      triggerBackground = (preview = false) => {
        if (reducedMotion || !settings.enabled || !settings.matrix || (!home && settings.chatBg === 'off')) return;
        if (preview) previewUntil = performance.now() + 2400;
        if (home || settings.chatBg === 'ripple' || preview) {
          spawnClickBurst(viewW * (preview ? 0.37 : 0.52), viewH * (preview ? 0.5 : 0.78), home);
        }
        clock.wake();
      };
      const onVis = () => {
        if (document.hidden || windowPaused) { clock.stop(); resetMotion(); }
        else clock.wake(true);
      };
      function setFocus(e) {
        windowPaused = e.type === 'blur';
        document.body.toggleAttribute('data-co-paused', windowPaused);
        onVis();
        liveStage?.__coVisibility();
      }
      // Update the frame loop and the scene key together, even if a frame is pending.
      const onMotion = () => {
        reducedMotion = quiet.matches;
        syncScene(appliedState, !!heroNode?.isConnected);
      };
      document.addEventListener('visibilitychange', onVis);
      window.addEventListener('blur', setFocus);
      window.addEventListener('focus', setFocus);
      quiet.addEventListener('change', onMotion);

      function tick(ts) {
        if (!matrixRunning || document.hidden) return;
        const st = settings, isHero = home;
        if (!st.enabled || !st.matrix || (!isHero && st.chatBg === 'off')) {
          ctx2d.clearRect(0, 0, viewW, viewH);
          return;
        }

        const full = isHero || st.chatBg === 'ripple' || previewUntil > ts;
        if (previewUntil && previewUntil <= ts) {
          previewUntil = 0;
          if (!full) resetMotion();
        }
        for (let i = pulses.length - 1; i >= 0; i--) {
          if (ts >= pulses[i].at + pulses[i].life) pulses.splice(i, 1);
        }
        const water = full && scene === 'obsidian' && !reducedMotion;
        const activeWave = water && (waveEnergy > 0.012 || pendingEchoes.length > 0);
        const active = activeWave || pulses.length > 0 || auraCelebrateUntil > ts;
        const busy = chatBusyHint || taskSignal.phase === 'running';
        const gap = st.perfMode === 'eco' ? (active ? 1000 / 30 : 220)
          : 1000 / (active ? 60 : isHero || busy ? 30 : 24);
        const dt = lastFrame ? Math.min(ts - lastFrame, 250) : 0;
        lastFrame = ts;
        elapsed += dt * (busy ? 0.00155 : 0.001);
        const t = reducedMotion ? 0 : elapsed;
        ctx2d.clearRect(0, 0, viewW, viewH);

        if (water) {
          if (!simW) prepareWater();
          decayInjectLoad(ts);
          // Trigger queued secondary click ripples on schedule
          for (let i = pendingEchoes.length - 1; i >= 0; i--) {
            if (ts >= pendingEchoes[i].at) {
              const ec = pendingEchoes.splice(i, 1)[0];
              injectDrop(ec.x, ec.y, ec.r, ec.strength, true, false);
            }
          }
          // Gentle autonomous ambient droplet on Home so the water feels alive even before clicking
          if (isHero && st.perfMode !== 'eco' && waveEnergy < 0.06 && ts >= nextIdleDrop) {
            injectDrop(viewW * (0.24 + Math.random() * 0.52), viewH * (0.28 + Math.random() * 0.44), 2.4, 0.72, true);
            nextIdleDrop = ts + 4200 + Math.random() * 3400;
          }
          // Carry sub-frame time over so a refresh slightly under 16ms doesn't
          // skip a wave step. Cap catch-up work after a long pause.
          if (waveEnergy > 0.004) {
            const period = 1000 / 60;
            if (!lastStepTs) lastStepTs = ts - period;
            const steps = Math.floor((ts - lastStepTs + 0.8) / period);
            for (let s = 0; s < Math.min(2, steps); s++) stepWavePhysics();
            lastStepTs += steps * period;
          } else {
            lastStepTs = ts;
          }

          // Subtle living glyph shimmer (20 cells/frame = <0.04ms)
          if (st.perfMode !== 'eco') shimmerGlyphs(activeWave ? 24 : 10);

          renderLightField(t, st, isHero);
          ctx2d.drawImage(fieldCanvas, 0, 0, viewW, viewH);
          ctx2d.globalCompositeOperation = 'destination-in';
          ctx2d.drawImage(letters, 0, 0, viewW, viewH);
          ctx2d.globalCompositeOperation = 'source-over';
        }
        drawScene(t, st, isHero, ts, full, busy);
        return reducedMotion ? 0 : gap;
      }

      window.__dshCoStopMatrix = () => {
        window.__dshCoStopMatrix = null;
        matrixRunning = false;
        wakeMatrixLoop = null;
        triggerBackground = null;
        clock.stop();
        if (resizeTimer) clearTimeout(resizeTimer);
        document.removeEventListener('visibilitychange', onVis);
        window.removeEventListener('blur', setFocus);
        window.removeEventListener('focus', setFocus);
        document.body.removeAttribute('data-co-paused');
        windowPaused = false;
        quiet.removeEventListener('change', onMotion);
        window.removeEventListener('resize', queueResize);
        window.removeEventListener('click', onClick, true);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerleave', onLeave);
        pendingEchoes.length = 0;
      };
    }

    /* ── Pixel companions. All artwork lives on the same 50 × 34 grid. ── */
    const WHALE_SKINS = {
      deepseek: { label:'水手鲸', h:'#c4f7ff', l:'#71ceff', b:'#418bff', d:'#4358d9', s:'#293692' },
      aurora:   { label:'独角鲸', h:'#d1fff5', l:'#72fce4', b:'#20d8c6', d:'#119eb4', s:'#24609e' },
      amber:    { label:'飞行鲸', h:'#fff9b7', l:'#ffdc65', b:'#ffab35', d:'#fa7045', s:'#ab3f58' },
      phantom:  { label:'月夜鲸', h:'#f6dcff', l:'#d6a6ff', b:'#a772f5', d:'#7750d5', s:'#4d348e' },
    };
    const WHALE_CHEERS = ['嘿嘿', '好耶', '摸鱼中', '看我跳一下', '冒个泡', '精神着呢'];
    let lastComposerTypeTs = -Infinity;
    let externalPetCheer = 0;
    const PIXEL_COLORS = {
      k:'#141934', n:'#233260', i:'#425487', c:'#87afe3', a:'#bfe8ff', w:'#fffdf0', W:'#ffffff',
      p:'#ff92ae', r:'#e64567', R:'#9d3154', y:'#ffcf42', j:'#fff599', o:'#e28b32', f:'#ffd89a',
      m:'#994839', t:'#653342', u:'#391e55', v:'#7357d0', V:'#a581ff', P:'#ffb1e3',
      g:'#145688', e:'#1ba7d9', x:'#63f1ff',
    };
    // One connected silhouette. The far flipper stays behind the belly in this view.
    const whaleBody = [
      '........kkkkkkkk.........',
      '.....kkkhhhhhhhhkkk......',
      '....khhllllllbbbdddkk....',
      '...khllllbbbbbbbbdddk....',
      '..khllwwlbbbbbbbbbdddk...',
      '.khllwwlbbbbbbbbbbdddk...',
      '.klllbbbbbbbbbbbbbbdddk..',
      'khllbbbbbbbbbbbbbbbddddk.',
      'kllbbbbbbbbbbbbbbbbddddd.',
      'klbbbbbbbbbbbbbbbbdddddd.',
      'kbbbbbbbbbbbbbbbbbddddds.',
      'kdbbbbbbbbbbbbbbbddddssk.',
      '.kdbaaaaaaaaaabbddddssk..',
      '.kawwwwwwwwwwwaabddssk...',
      '..kawwwwwwwwwwwwaassk....',
      '...kcawwwwwwwwwwaack.....',
      '....kkcaaaaaaaaackk......',
      '......kkkkkkkkkkk........',
    ];
    const whaleHats = {
      deepseek: [
        '......kkkkkkk.....',
        '...kkkWWWWWWWkk...',
        '..kWWWWWWWWWWWWk..',
        '.kWWWWWWWnWWWWwak.',
        '.kWaaaWWnynWWaaak.',
        '.kaaaannnjnnncck..',
        '..knnnnnyjynnnnk..',
        '..kyyyyynynyyyk...',
        '.knnnnnnnnnnnnk...',
        'kiiiiiiinnkkk.....',
        '.kkkkkkkkk........',
      ],
      aurora: [
        '...kk................',
        '...kjk...............',
        '...kwwk..............',
        '...kpyyk.............',
        '....kPPwk.....kkk....',
        '....kyyjk...kkPPk.kk.',
        '....kwPPwk.kpWWkkkPk.',
        '.....kvojk.kPPPPPPppk',
        '.....kkkkk.kpprrppkk.',
        '..........krrvvkrrpk.',
        '...........kkk..kkk..',
      ],
      amber: [
        '.......kkkkkkkk.......',
        '.....kkmmmooottkk.....',
        '...kkmoommmmtttttk....',
        '..kmmmmmkkkkktttttk...',
        '.kkyyykkyjjyyktttttk..',
        'kyjjyykjWwegxykmmmtk..',
        'kyWwegjyxegggykkkkttk.',
        'kyxeggykygggykmmmkmtk.',
        '.kyggykokyyyktkkktttk.',
        '..kyyktkkkkkkkmomkttk.',
        '...kk.kk.....koyomkk..',
        '.............kmomk....',
        '..............kkk.....',
      ],
      phantom: [
        '..............kkkkkk....',
        '...........kkkVVvvvuk...',
        '.........kkVVvvvuuukk...',
        '........kVvvyjuuuuk.....',
        '.......kVvvyuuuuuk......',
        '......kVvvvyuujjuk......',
        '.....kVvvvuuyyyuuk......',
        '.....kvvuuuuuuuuuuk.....',
        '....krppppppprrrrRk.....',
        '..kkVVVvvvvvvuuuuukkk...',
        '.kVVvvvvvvvvvvvvuuuuukk.',
        'kvuuvvvvvvuuuuuuuuuuuuvk',
        '.kkkkkkkkkkkkkkkkkkkkkk.',
      ],
    };
    // The outer fluke poses are reserved for a strong stroke or a dive.
    const whaleTails = [
      [
        '..kkk.....kkkk..',
        '..khhkk..klhhk..',
        '..khlbbkklbbdk..',
        '...kllbbblbdk...',
        '....kdbbddsk....',
        '.....klbdsk.....',
        '.....klbdsk.....',
        '....kllbdsk.....',
        '.kkklbbbdsk.....',
        '.bbbbbbdsk......',
        '.ddddddsk.......',
        '.ssssskk........',
        '..kkkk..........',
      ],
      [
        '...kkk..........',
        '...khhkk...kkkk.',
        '...khlblk.khlbk.',
        '...kllbbkkllbdk.',
        '....kbbbdlbddk..',
        '.....kdbdbddk...',
        '......kbbdkk....',
        '.....klbbdk.....',
        '.kkkklbbdsk.....',
        '.bbbbbbdsk......',
        '.ddddddsk.......',
        '.ssssskk........',
        '..kkkk..........',
      ],[
        '..kkk...........',
        '..khhkk.........',
        '..klllbk...kkkk.',
        '...klbbbk.klhhk.',
        '...kdbbdkklbbdk.',
        '....kdbbdbbddk..',
        '.....kbbddkkk...',
        '.....klbbdk.....',
        '.kkkklbbdsk.....',
        '.bbbbbbdsk......',
        '.ddddddsk.......',
        '.ssssskk........',
        '..kkkk..........',
      ],[
        '................',
        '..kkkk..........',
        '..khhlkk........',
        '...kllbbk.......',
        '...kdbbbbk.kkkk.',
        '....kddbbkklhhk.',
        '.....kdbbllbbdk.',
        '.....klbbbddkk..',
        '.kkkklbbdskk....',
        '.bbbbbbdsk......',
        '.ddddddsk.......',
        '.ssssskk........',
        '..kkkk..........',
      ],
      [
        '................',
        '................',
        '...kkkk.........',
        '...khlbkk.......',
        '....kllbbk......',
        '.....kddbbk.....',
        '......kdbbkkkkk.',
        '.....klbbblhhhk.',
        '.kkkklbbdblbdk..',
        '.bbbbbbdskddk...',
        '.ddddddsk.kk....',
        '.ssssskk........',
        '..kkkk..........',
      ],
    ];
    const whaleFins = {
      sweep: [
        '..bld...',
        '..bllk..',
        '..dblhk.',
        '..sdbbk.',
        '...sdbk.',
        '....sdk.',
        '.....kk.',
      ],
      wave: [
        '......kk.',
        '.....klk.',
        '...dllhk.',
        '..bllbdk.',
        '..bbddk..',
        '...ssk...',
      ],
      tuck: [
        '.dd.....',
        '.blld...',
        '.dblld..',
        '..sdllk.',
        '...kddk.',
        '....kk..',
      ],
      glide: [
        '...dddd...',
        '..blhllsk.',
        '..dbbbbdsk',
        '...sdddsk.',
        '....kkk...',
      ],
      reach: [
        '......dd.',
        '...ddllb.',
        '.klllhbb.',
        'kllbbbds.',
        'kddddss..',
        '.kkkk....',
      ],
      press: [
        '......dd.',
        '.....dlb.',
        '...ddllb.',
        '..kllhbd.',
        '.klbbds..',
        '.kddsk...',
        '..kkk....',
      ],
    };
    const whaleTools = {
      notebook: [
        '..kkkkkkkkk.kkkkkkkkkk..',
        '.kwwwwwwwwwkwwwwwwwwwwk.',
        '.kwiicccwwwcwwwwwwwwwwk.',
        'kawwwwwwwwwcwwwwwwwwwwak',
        'kiiiiiiiiiiniiiiiiiiiiik',
        '.kkkkkkkkkkkkkkkkkkkkkk.',
      ],
      pencil: [
        '..........kkk.',
        '........kkpprk',
        '......kkjykrrk',
        '....kkjjyokkk.',
        '..kkjjyokk....',
        '.kfyyokk......',
        'ktokk.........',
      ],
      laptop: [
        '.kkkkkkkkkkk.................',
        'kiccccccccccik...............',
        'kinnnnnnnnnnik...............',
        'knnnnnxnnnnnnik..............',
        '.knnnnwnnnnnnik..............',
        '.knnnxWxnnnnnik..............',
        '.knnnnwnnnnnnnik.............',
        '.knnnnxnnnnnnik..............',
        '..knnnnnnnnnnik.kk.kk.kk.kk..',
        '..knnnnnnnnnnikkkkkkkkkkkkkk.',
        '..kccccccccccccaaaaaaaaaaaack',
        '...kkkkkkkkkkkkkkkkkkkkkkkkk.',
      ],
      glass: [
        '...kkkkk....',
        '..kjjjjyk...',
        '.kjaxxxeyk..',
        'kjxWWxxeeyk.',
        'kjxWxxeeeyk.',
        'kyxxxeegeyk.',
        'kyxeeegggok.',
        '.koeggggok..',
        '..kyyyyokk..',
        '...kkkkkojk.',
        '........koyk',
        '.........kk.',
      ],
      wrench: [
        '..kkkk......',
        '.kcaak......',
        'kca..k......',
        'kcckkk......',
        '.kkiaakkkk..',
        '...kkkccack.',
        '......kkkk..',
      ],
      toolbox: [
        '....kkkkkk....',
        '...kiccccik...',
        '.kkkkkkkkkkkk.',
        'krrrrrrrrrrrrk',
        'krryyrrrrrryrk',
        'kRRRRyyyyRRRRk',
        'kRRRRRRRRRRRRk',
        'kRmmmmmmmmmmRk',
        '.kkkkkkkkkkkk.',
      ],
      gearA: [
        '..kyk..',
        '.kjjjk.',
        'kjykjyk',
        'kjk.kjk',
        'kjykjyk',
        '.kjjjk.',
        '..kyk..',
      ],
      gearB: [
        '.k...k.',
        'kyk.kyk',
        '.kjjjk.',
        '.kj.jk.',
        '.kjjjk.',
        'kyk.kyk',
        '.k...k.',
      ],
    };
    const whaleParts = new Map();
    let propSprites;
    function whaleArt(id) {
      if (!Object.hasOwn(WHALE_SKINS,id)) id='deepseek';
      if (whaleParts.has(id)) return whaleParts.get(id);
      const ink={...PIXEL_COLORS,...WHALE_SKINS[id]};
      function sprite(rows) {
        const image=document.createElement('canvas');
        image.width=Math.max(...rows.map(r=>r.length));
        image.height=rows.length;
        const ctx=image.getContext('2d');
        rows.forEach((row,y)=>{
          for (let x=0; x<row.length; x++) {
            const key=row[x];
            if (key==='.') continue;
            ctx.fillStyle=ink[key];
            ctx.fillRect(x,y,1,1);
          }
        });
        return image;
      }
      const sprites=group=>Object.fromEntries(Object.entries(group).map(([k,rows])=>[k,sprite(rows)]));
      propSprites ??= sprites(whaleTools);
      const parts={ink, body:sprite(whaleBody), hat:sprite(whaleHats[id]),
        tails:whaleTails.map(sprite), fins:sprites(whaleFins), tools:propSprites};
      whaleParts.set(id,parts);
      return parts;
    }

    function drawWhaleFrame(canvas, pose, facingRight, droplets, skinName) {
      const c=canvas.getContext('2d');
      if (!c) return;
      const art=whaleArt(skinName);
      const {step=0,blink,tail=0,sleep,air,work=-1,time:t=0,reaction=-1,party,
        typing,gazeX=0,gazeY=0,attention=0,turn=0,swim=0,wink=0,
        gliding=false,rise=0,alert=false,delight=false,toolCall=false,full=false,angry=false,dizzy=false,bite=0}=pose;
      const biting=bite>0 && !angry && !dizzy && !party && !sleep;
      const job=angry || dizzy || biting || toolCall ? -1 : typing ? 1 : work>=0 ? Math.floor(work/3) : -1;
      const busy=!angry && !dizzy && !biting && (toolCall || job>=0);
      const pleased=!angry && !dizzy && !biting && (delight || full) && !air && !sleep && reaction<0;
      const happy=!angry && !dizzy && !biting && (party || full || reaction===0 || reaction===2 || (pleased && skinName!=='amber'));
      const surprised=!angry && !dizzy && !biting && !happy && !sleep && (alert || reaction===3 || air);
      const variant=work%3;
      const wave=Math.sin(t*5);
      const peek=busy && !toolCall && (attention>.5 || t%3.1>2.68);
      const tap=Math.sin(t*(variant===1 ? 10 : 14));
      const crank=Math.sin(t*11);
      const chompOpen=biting && (bite>.82 || Math.sin(t*22)>.25);
      const turning=!busy && !angry && !dizzy && !biting && turn>.48;
      const lean=dizzy ? Math.round(Math.sin(t*14)) : biting ? (chompOpen ? -2 : -1) : angry ? (Math.sin(t*28)>0 ? 1 : 0) : busy ? 1 : 0;
      const nod=angry || dizzy ? 0 : biting ? (chompOpen ? -1 : 1) : toolCall ? (crank>.35 ? 1 : 0) : busy && !peek && (job===1 ? tap>.68 : Math.sin(t*4)>.65) ? 1 : 0;
      const top=sleep ? (Math.cos(t*2.4)>0 ? 1 : 0) : nod;
      const scale=canvas.width/50;
      c.setTransform(1,0,0,1,0,0);
      c.clearRect(0,0,canvas.width,canvas.height);
      c.imageSmoothingEnabled=false;
      c.save();
      c.setTransform(facingRight?-scale:scale,0,0,scale,(facingRight?37:13)*scale,12*scale);
      function box(key,x,y,w=1,h=1) {
        c.fillStyle=art.ink[key];
        c.fillRect(x,y,w,h);
      }
      function shine(x,y,key='j') {
        box(key,x-1,y,3);box(key,x,y-1,1,3);box('W',x,y);
      }
      if (!air && !gliding) {
        c.fillStyle='rgba(83,134,225,.24)';
        c.fillRect(4,17,17,1);
        c.fillRect(7,18,11,1);
      }
      c.save();
      c.translate(lean,top);
      const flick=busy ? .52*wave : tail*(air ? 1 : .68+.4*swim) - Math.sign(rise)*Math.min(.42,Math.abs(rise)/600);
      const tailPose = sleep ? 3 : Math.min(4,Math.max(0,2-Math.round(1.9*flick)));
      // Draw the flukes behind the body as it turns through a front view.
      if (!turning || turn<.85) c.drawImage(art.tails[tailPose],20-Math.round(turn*8),turning ? 2 : -1);
      if (skinName==='amber' && !turning) {
        const flutter=wave>.15 ? 1 : 0;
        box('k',21,11,8,3);
        box('r',22,11,6,2);
        box('R',24,13,3);
        box('r',27,10+flutter,3);
        box('j',26,11+flutter);
      }
      c.drawImage(art.body,0,0);
      if (turning) box('k',24,8,1,3);
      const bounce=(party && wave>.2) || (air && wave>.5) || rise>150 || surprised && !air ? 1 : 0;
      if (skinName==='amber') {
        c.drawImage(art.hat,1,-6-bounce);
        if (peek || swim>.7) {
          const shineX=3+Math.floor((t*9)%3);
          box('W',shineX,0-bounce);
          box('W',shineX+6,-1-bounce);
        }
        box('R',18,12,4,2);box('r',17,12,4);box('r',14,13,5);box('y',19,12);
      } else if (skinName==='aurora') {
        c.drawImage(art.hat,0,-7-bounce);
        box('h',18,6,2);box('h',19,7);box('l',21,8);
        if (wave>.22 || party) shine(1,-6);
      } else if (skinName==='phantom') {
        c.drawImage(art.hat,-1,-9-bounce);
        shine(19,7);
        if (!sleep) shine(22,-5+(wave>.25?1:0));
      } else {
        c.drawImage(art.hat,1,-6-bounce);
        box('l',18,6,2);box('h',18,6);box('l',20,8);
      }
      const look=turning ? 2 : busy && !peek ? -1 : Math.round((facingRight?-gazeX:gazeX)*1.35);
      const down=peek && gazeY<.15 || rise>90 ? -1 : busy ? 0 : Math.round(gazeY*.9);
      for (const x of [4,12]) {
        const px=x+look, py=6+down;
        if (dizzy) {
          const spin=Math.floor(t*10)%2;
          box('k',px,py+1,3,3);
          box('W',px+spin,py+1);box('W',px+2-spin,py+3);
          box('x',px+1,py+2);
        } else if (angry) {
          box('k',x===4?px:px+1,py,2);
          box('k',x===4?px+1:px,py+1,2);
          box('k',px,py+2,3,2);
          box('W',x===4?px:px+2,py+2);
        } else if (happy || (reaction===1 || pleased) && x===12) {
          box('k',px-1,py+2,1,2);box('k',px,py+1,2);box('k',px+2,py+2,1,2);
        } else if (sleep || blink || wink>.58) {
          box('k',px,py+2,3);box('k',x===4?px-1:px+3,py+1);
        } else if (surprised) {
          box('k',px-1,py+1,4,3);box('k',px,py,2,5);
          box('W',px,py+1,2);box('W',px,py+2);box('x',px+1,py+3);
        } else if (wink>.24) {
          box('k',px,py+1,3,2);box('W',px,py+1);
        } else {
          box('k',px,py,3,4);box('W',px,py);
          box('c',px+1,py+3);
        }
      }
      c.save();
      c.translate(turning ? 2 : 0,0);
      box('p',2,10,2);box('p',14,10,2);
      if (happy || pleased) { box('p',1,10);box('p',16,10);box('r',2,11);box('r',15,11); }
      if (dizzy) {
        box('k',7,10);box('k',8,11);box('k',9,10);box('k',10,11);box('k',11,10);
      } else if (biting) {
        if (chompOpen) {
          box('k',5,9,8,5);box('r',6,10,6,3);
          box('W',6,10);box('W',11,10);box('W',7,12);box('W',10,12);
        } else {
          box('k',6,10,6,2);box('W',7,11);box('W',10,11);
        }
      } else if (angry) {
        box('r',2,10,2);box('r',14,10,2);
        box('k',7,11);box('k',8,10,3);box('k',11,11);
      } else if (happy) {
        box('k',7,10,5);box('k',8,11,3,2);box('r',8,12,3);
      } else if (surprised) {
        box('n',8,10,3,2);box('r',9,11);
      } else if (busy) {
        box('n',8,10,2);
      } else if (sleep) {
        box('n',9,10,2,2);
      } else {
        box('k',8,10);box('k',9,11);box('k',10,10);
      }
      c.restore();
      if (sleep) {
        box('a',-1,9,3);box('a',-1,12,3);box('a',-2,10,1,2);box('a',2,10,1,2);box('W',-1,10);
      }
      c.restore();

      // The page and keyboard stay on the ledge. Tools meet the tip of the same
      // flipper that folds back against the side when the whale stops working.
      let fin=art.fins.tuck, fx=16+lean, fy=10+top;
      if (toolCall && !angry && !dizzy) {
        const swing=Math.round(crank*1.5);
        const bob=Math.round(Math.sin(t*6));
        fx=10+Math.max(0,swing);
        fy=10+nod;
        fin=crank>.15 ? art.fins.press : art.fins.reach;
        c.drawImage(art.tools.toolbox,-11,8);
        c.drawImage(art.tools.wrench,-2+swing,9+(crank>0 ? -1 : 0));
        c.drawImage(Math.floor(t*8)%2 ? art.tools.gearA : art.tools.gearB,-10,1+bob);
        if (crank>.72) shine(-4,4,'x');
      } else if (busy) {
        fx=10;
        fy=10+nod;
        fin=art.fins.reach;
        if (job===1) {
          c.drawImage(art.tools.laptop,-12,6);
          if (tap>.05) { fin=art.fins.press;fy=10; }
          box('x',5+Math.floor(t*5)%3,16);
        } else {
          c.drawImage(art.tools.notebook,-6,13);
          if (job===0) {
            const nib=1+Math.round(1.25*Math.sin(t*(variant===2 ? 3 : 5)));
            box('i',-2,16,nib+2);
            c.drawImage(art.tools.pencil,nib,10+nod);
            fx=10+nib;
          } else {
            const scan=Math.round(1.45*Math.sin(t*(variant===1 ? 2.6 : 4)));
            c.drawImage(art.tools.glass,-9+scan,3+nod);
            box('t',1+scan,11+nod,5,3);
            box('t',5+scan,12+nod,5,3);
            box('t',9+scan,13+nod,4,3);
            box('y',1+scan,12+nod,5);
            box('y',5+scan,13+nod,5);
            box('o',9+scan,14+nod,3);
            fx=10+scan;
          }
        }
      } else if (!turning && (party || pleased || reaction===1) && Math.sin(t*17)>.05) {
        fin=art.fins.wave;
        fx=16;
        fy=8+top;
      } else if (!turning && swim>.32 && step<-.25) {
        fin=art.fins.sweep;
        fx=15;
      } else if (!turning && (air || party || pleased || reaction>=0 || (swim>.25 && step>.1) || (attention>.8 && wave>.25))) {
        fin=art.fins.glide;
        fx=15+lean;
        fy=10+top+(wave<-.1 ? 1 : 0);
      }
      c.drawImage(fin,fx,fy);
      if (party) {
        for(let i=0;i<8;i++){
          const f=(t*.76+i*.37)%1;
          const x=12+(i%2?1:-1)*(14+Math.round(f*6));
          const y=Math.round(-8+16*f*f);
          if (i%3===0) shine(x,y);
          else box(['p','x','j','V'][i%4],x,y,1,2);
        }
      } else if (biting) {
        if (!chompOpen) {
          shine(-3,9,'j');
          box('W',-5,10);box('j',-4,7);
        }
      } else if (dizzy) {
        for (let i=0;i<3;i++) {
          const a=t*5.4+i*2.09;
          shine(10+Math.round(Math.cos(a)*8),-5+Math.round(Math.sin(a)*2),i%2?'j':'x');
        }
      } else if (angry) {
        const pulse=Math.sin(t*10)>-.25 ? 1 : 0;
        const ax=-6, ay=-4-pulse;
        box('r',ax,ay,2);box('r',ax+3,ay,2);
        box('r',ax+1,ay+1);box('r',ax+3,ay+1);
        box('p',ax+2,ay+2);
        box('r',ax+1,ay+3);box('r',ax+3,ay+3);
        box('r',ax,ay+4,2);box('r',ax+3,ay+4,2);
      } else if (pleased) {
        const hy=-4-Math.round(1.4*wave);
        box('p',-7,hy,2);box('p',-4,hy,2);
        box('r',-7,hy+1,5,2);box('W',-6,hy+1);
        box('r',-6,hy+3,3);box('r',-5,hy+4);
      } else if (alert && !busy && !air) {
        box('j',-4,-3,1,3);box('w',-4,1);
      } else if (gliding && swim>.5 && !busy && !turning) {
        // Small bubbles trail the fluke without a particle timer or DOM nodes.
        for(let i=0;i<3;i++) {
          const phase=(t*1.6+i/3)%1;
          const u=25+Math.round(10*phase), v=13-Math.round(4*phase)+i%2;
          if (i===1 && skinName!=='deepseek') shine(u,v,skinName==='amber'?'j':'P');
          else { box('a',u,v); if (phase<.55) box('x',u+1,v+1); }
        }
      }
      c.restore();
      for(const d of droplets) {
        c.globalAlpha=Math.max(0,d.life);
        c.fillStyle=d.color;
        c.fillRect(Math.round((15+d.x/2)*scale),Math.round((8+d.y/2)*scale),scale,scale);
      }
      c.globalAlpha=1;
    }


    const WHALE_FULL_COST_CNY = 2;
    const WORK_STRIKE_MIN_TAPS = 6;
    const WORK_STRIKE_WINDOW_MS = 8000;
    const DIZZY_MIN_DRAGS = 4;
    const DIZZY_WINDOW_MS = 12000;
    const SLEEPY_WAKE_GRACE_MS = 2500;
    const TEASE_MIN_TURNS = 5;
    const TEASE_WINDOW_MS = 8000;
    const FAST_TYPE_MIN_EVENTS = 28;
    const FAST_TYPE_WINDOW_MS = 6000;
    const WELCOME_BACK_MS = 10 * 60 * 1000;
    const SKIN_FLEX_COOLDOWN_MS = 60000;
    const BITE_COOLDOWN_MS = 90000;
    const WHALE_BITES = ['咬住啦', '啊呜', '抓到你了'];
    const LONG_RUN_MS = 90000;
    const oncePerSession = new Set();
    function claimSessionOnce(sid, key) {
      const token = `${sid || '__default__'}:${key}`;
      if (oncePerSession.has(token)) return false;
      oncePerSession.add(token);
      return true;
    }
    const taskSignal={
      sessionId:null, phase:null, celebrate:0, full:0, toolBurst:0, toolSessionId:null,
      longRun:0, stopped:0, fastType:0, lateNight:0, welcomeBack:0,
    };
    let composerBurstCount = 0, composerBurstStart = -Infinity;
    let hiddenSince = 0;
    function TaskWatcher({sessionId,useProjection}) {
      const status=useProjection?.('cyberWhaleTask');
      const last=useRef(null);
      const turnStartedAt=useRef(0);
      useEffect(()=>{
        const prev=last.current;
        let woke=false;
        if (status?.phase==='running' && prev?.phase!=='running') {
          turnStartedAt.current = performance.now();
          const hr = new Date().getHours();
          if (hr >= 23 || hr < 5) { taskSignal.lateNight++; woke = true; }
        }
        if (prev && sessionId && prev.id===sessionId && status) {
          const isFull = Number(status.turnCost) > WHALE_FULL_COST_CNY;
          if (prev.phase==='running' && status.phase==='completed' && status.seq>prev.seq) {
            taskSignal.celebrate++;
            auraCelebrateUntil = performance.now() + 1850;
            triggerBackground?.();
            if (!isFull && turnStartedAt.current > 0 && (performance.now() - turnStartedAt.current) >= LONG_RUN_MS) {
              taskSignal.longRun++;
            }
            woke=true;
          }
          if (
            prev.phase==='running' &&
            status.phase==='stopped' &&
            status.seq>prev.seq &&
            !isFull
          ) {
            taskSignal.stopped++;
            woke=true;
          }
          if (
            prev.phase==='running' &&
            (status.phase==='completed' || status.phase==='stopped') &&
            status.seq>prev.seq &&
            isFull
          ) {
            taskSignal.full++;
            woke=true;
          }
          // A restored projection includes the last burst, even after a turn
          // ends. Only a new call since the previous snapshot can start one.
          if (prev.phase && status.phase==='running' &&
              Number.isSafeInteger(status.toolBurstSeq) && status.toolBurstSeq > prev.seq) {
            taskSignal.toolBurst++;
            taskSignal.toolSessionId=sessionId;
            woke=true;
          }
        }
        taskSignal.sessionId=sessionId??null;
        taskSignal.phase=status?.phase??null;
        last.current={
          id:sessionId,
          phase:status?.phase,
          seq:status?.seq??0,
        };
        if (woke) liveStage?.__coWake?.();
        return ()=>{taskSignal.phase=null;taskSignal.sessionId=null;};
      },[sessionId,status?.phase,status?.seq,status?.turnCost,status?.toolBurstSeq]);
      return null;
    }
    // Draw without replacement. Never repeat the previous family at a bag boundary.
    function picker(count,group=1) {
      let bag=[], last=-1;
      return ()=>{
        if (!bag.length) bag=Array.from({length:count},(_,i)=>i);
        const choices=bag.filter(i=>Math.floor(i/group)!==Math.floor(last/group));
        const pool=choices.length?choices:bag;
        last=pool[Math.floor(Math.random()*pool.length)];
        bag.splice(bag.indexOf(last),1);
        return last;
      };
    }
    document.querySelectorAll('.dsh-co-pet-stage').forEach(el=>el.remove());
    const owner = Symbol('obsidian');
    window.__coOwner = owner;
    window.__coDispose?.();
    window.__dshCoStopMatrix?.();
    function ensureComposerRim(card) {
      if (!card || !card.isConnected) return;
      if (!card.querySelector(':scope > .dsh-co-rim')) {
        const rim = document.createElement('div');
        rim.className = 'dsh-co-rim';
        rim.setAttribute('aria-hidden', 'true');
        card.appendChild(rim);
      }
    }
    let liveStage;
    function mountWhaleOnComposer(card) {
      ensureComposerRim(card);
      if (!appliedState.pet) {
        liveStage?.__coCleanup();
        return;
      }
      if (liveStage?.isConnected && liveStage.anchor === card) {
        liveStage.__coSyncDock();
        if (liveStage.dataset.skin !== appliedState.petSkin) liveStage.__coWake();
        return;
      }
      liveStage?.__coCleanup();
      const stage = document.createElement('div');
      stage.className = PET_STAGE_CLASS;
      stage.setAttribute('aria-hidden', 'true');

      stage.dataset.coLive = '1';
      stage.anchor = card;
      liveStage = stage;
      document.body.appendChild(stage);
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      const petClock = createFrameClock(step);
      stage.__coWake = () => petClock.wake(true);
      stage.__coVisibility = onPetVisibility;
      let bubbleTimer = 0;
      const updatePet = makePet();
      let last = 0, busy = false, nextCheck = 0;
      let cachedRect = null, rectDirty = true, nextRectSync = 0;
      let stageLeft = NaN, stageTop = NaN, stageWidth = NaN, stageVis = '';
      const markRectDirty = () => { rectDirty = true; petClock.wake(); };
      let cardRO = null, queueDock = null, queueVisible = false;
      // QueueDock is a sibling of InputBar. It grows upwards without changing
      // the card rectangle, so also observe row expansion and collapse.
      stage.__coSyncDock = (initial = false) => {
        const stack = card.closest?.('[class*="_composerStack"]') ||
          card.closest?.('[data-composer-seat]') || card.parentElement;
        const dock = stack?.querySelector('[data-queue-dock]') ?? null;
        if (!initial && dock === queueDock) return;
        if (queueDock) cardRO?.unobserve(queueDock);
        queueDock = dock;
        if (dock) cardRO?.observe(dock);
        syncStageRect(initial);
      };
      if (typeof ResizeObserver === 'function') {
        cardRO = new ResizeObserver(markRectDirty);
        cardRO.observe(card);
        const centerCol = card.closest('[class*="_centerCol"]');
        if (centerCol && centerCol !== card) cardRO.observe(centerCol);
      }
      window.addEventListener('resize', markRectDirty, { passive: true });
      function syncStageRect(force) {
        const r = card.getBoundingClientRect();
        cachedRect = r;
        const left = Math.round(r.left + 12);
        const width = Math.max(40, Math.round(r.width - 24));
        const q = queueDock?.getBoundingClientRect();
        const queued = !!(q?.width && q.height && q.top < r.top &&
          q.right > r.left && q.left < r.right);
        if (queued !== queueVisible) {
          queueVisible = queued;
          stage.toggleAttribute('data-co-queue', queued);
          stage.__coForget();
        }
        const top = Math.floor((queued ? q.top - 6 : r.top) - 62);
        const vis = r.width && r.height && (!queued || top >= 0) ? 'visible' : 'hidden';
        if (force || left !== stageLeft) { stage.style.left = left + 'px'; stageLeft = left; }
        if (force || width !== stageWidth) { stage.style.width = width + 'px'; stageWidth = width; }
        if (force || top !== stageTop) { stage.style.top = top + 'px'; stageTop = top; }
        if (force || vis !== stageVis) { stage.style.visibility = vis; stageVis = vis; }
        rectDirty = false;
        return r;
      }
      stage.__coSyncDock(true);
      function makePet() {
        const wrap = document.createElement('div');
        wrap.className = 'dsh-co-whale-wrap';
        wrap.title = '移近逗小鲸 · 拖动后松手滑行 · 双击庆祝';
        const canvas = document.createElement('canvas');
        canvas.className = 'dsh-co-whale-canvas';
        canvas.width = 50;
        canvas.height = 34;

        const sign = document.createElement('span');
        sign.style.cssText = 'position:absolute;top:-25px;left:38px;color:#dae5ff;font:bold 12px monospace;pointer-events:none';
        const bubble = document.createElement('span');
        bubble.className = 'dsh-co-whale-bubble';
        wrap.append(canvas, sign, bubble);
        stage.appendChild(wrap);
        let x = null, y = 0, vy = 0, dir = -1, drag = null;
        let rest = 1.05, walk = 0, landing = 0, curious = 0, spout = 0;
        let runTime = 0, route = 0, lift = 0, rise = 0;
        let lookTime = 0, delight = 0, alert = 0, greetDelay = 0;
        let frame = 0, prev = null, heart = 0, attention = 0;
        // Keep the pet responsive even in quiet chat or with the backdrop disabled.
        let targetX = 0, targetY = 0, targetAt = -Infinity;
        let gazeX = 0, gazeY = 0, velocity = 0, cruise = 0, swimPhase = 0;
        let facing = -1, turnLeft = 0, paddle = 0;
        const chaseTime = 1750;
        let seenCheer = externalPetCheer;
        const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi,v));
        const ease = (value, goal, rate, dt) => value + (goal-value)*(-Math.expm1(-rate*dt));
        stage.__coForget = () => { targetAt = -Infinity; };
        stage.__coTrack = e => {
          if (drag || reduced.matches || e.pointerType==='touch' || !cachedRect) return;
          const floor = stageTop + 62;
          targetX = e.clientX;
          targetY = e.clientY;
          // The whole strip above the composer is reachable in one pass.
          // Keep the pointer free for selecting text, using controls and typing.
          if (e.buttons || targetX<stageLeft-22 || targetX>stageLeft+stageWidth+22 ||
              targetY<floor-212 || targetY>floor+(queueVisible ? 0 : 12)) {
            stage.__coForget();
            return;
          }
          if (e.target?.closest?.('[data-queue-dock],#dsh-co-studio-dock,aside,button,a,[role="button"],.dsh-co-dash-host')) {
            stage.__coForget();
            return;
          }
          const now = performance.now();
          if (now-targetAt>chaseTime) {
            alert=.24;
            petClock.wake(true);
          }
          targetAt = now;
        };
        let prevSignColor = '#dae5ff', prevSignTransform = '', prevWrapTransform = '';
        const pickWork=picker(9,3), pickTap=picker(4), pickParty=picker(3), pickRoute=picker(3);
        let work=-1, workLeft=0, reaction=-1, party=0, partyKind=0, toolShow=0, fullMood=0, strike=0, dizzy=0, bite=0, lastAsleepAt=-Infinity;
        let workTapCount=0, lastWorkTapAt=-Infinity, dragCount=0, lastDragAt=-Infinity;
        let teaseTurns=0, lastTeaseAt=-Infinity, lastSkinShown=null, lastSkinFlexAt=-Infinity;
        let chaseArmed=false, lastBiteAt=-Infinity;
        let seen=taskSignal.celebrate, seenFull=taskSignal.full, seenTool=taskSignal.toolBurst;
        let seenLongRun=taskSignal.longRun, seenStopped=taskSignal.stopped;
        let seenFastType=taskSignal.fastType, seenLateNight=taskSignal.lateNight, seenWelcomeBack=taskSignal.welcomeBack;
        const drops = [];
        let flight = null;
        function sayBubble(text, durationMs = 1650) {
          bubble.textContent = text;
          bubble.classList?.add('is-visible');
          if (bubbleTimer) clearTimeout(bubbleTimer);
          bubbleTimer = setTimeout(() => { bubble.classList?.remove('is-visible'); bubbleTimer = 0; }, durationMs);
        }
        function applyWrapTransform(tr) {
          if (tr !== prevWrapTransform) {
            wrap.style.transform = tr;
            prevWrapTransform = tr;
          }
        }
        function moveNow() {
          applyWrapTransform('translate3d('+Math.round(x)+'px,'+Math.round(y-lift)+'px,0)');
        }
        function takeOff() {
          // Enter a jump, toss or grab at the currently visible height.
          y-=lift;
          lift=rise=velocity=0;
        }
        function spray(rainbow = false) {
          spout = .48;
          const colors = rainbow ? ['#38bdf8','#f472b6','#fbbf24','#a78bfa','#34d399'] : ['#38bdf8','#bae6fd'];
          const count = rainbow ? 14 : 8;
          for (let i = 0; i < count; i++)
            drops.push({x:dir>0?26:14,y:8,vx:(Math.random()-.5)*(rainbow?1.9:1.3),vy:-.72-Math.random()*(rainbow ? .62 : .45),
              life:1,color:colors[i % colors.length]});
        }
        function triggerCheer() {
          takeOff();
          party = 1.65;
          partyKind = pickParty();
          walk = heart = curious = landing = 0;
          rest = 3;
          if (!reduced.matches) { vy = -380; spray(true); }
          sayBubble(WHALE_CHEERS[(Math.random() * WHALE_CHEERS.length) | 0]);
        }
        function computeDragBounds() {
          let minX = 0;
          let maxX = innerWidth - 40;
          const minY = 38;
          const maxY = innerHeight;

          const centerCol = card.closest('[class*="_centerCol"]');
          if (centerCol) {
            const cr = centerCol.getBoundingClientRect();
            if (cr.width > 80) {
              minX = Math.max(minX, Math.ceil(cr.left) + (cr.left > 16 ? 20 : 0));
              maxX = Math.min(maxX, Math.floor(cr.right) - (innerWidth - cr.right > 16 ? 58 : 40));
            }
          }

          for (const el of document.querySelectorAll('.dshDesktopSidebarSurface, [class*="_sidebarCol"] > aside, [class*="_sidebarCol"]')) {
            const r = el.getBoundingClientRect();
            if (r.width > 20 && r.height > 80 && r.left < innerWidth * 0.5 && r.right > 20 && r.right < innerWidth * 0.7) {
              minX = Math.max(minX, Math.ceil(r.right) + 20);
            }
          }

          for (const el of document.querySelectorAll('[data-sidebar-right-panel][data-sidebar-right-open]')) {
            const r = el.getBoundingClientRect();
            if (r.width > 20 && r.height > 80 && r.left > innerWidth * 0.3) {
              maxX = Math.min(maxX, Math.floor(r.left) - 58);
            }
          }

          if (maxX < minX) {
            minX = Math.max(0, stageLeft);
            maxX = Math.max(minX, stageLeft + Math.max(0, stageWidth - 40));
          }
          return { minX, maxX, minY, maxY };
        }
        wrap.onpointerdown = e => {
          if (queueVisible || drag || e.button !== 0 || !e.isPrimary) return;
          e.preventDefault();
          e.stopPropagation();
          wrap.setPointerCapture(e.pointerId);
          petClock.wake(true);
          syncStageRect(true);
          const box = stage.getBoundingClientRect();
          const lim = computeDragBounds();
          flight = null;
          takeOff();
          drag = {id:e.pointerId, sx:e.clientX, sy:e.clientY, moved:false,
            boxLeft:box.left, boxBottom:box.bottom, stageW:stageWidth || Math.max(40, box.width),
            minX:lim.minX, maxX:lim.maxX, minY:lim.minY, maxY:lim.maxY,
            ox:x+box.left-e.clientX, oy:y+box.bottom-e.clientY,
            prev:e.clientX, prevY:e.clientY, at:e.timeStamp, vx:0, vy:0};
          stage.__coForget();
          wrap.style.cursor = 'grabbing';
          vy = landing = curious = walk = party = heart = 0;
        };
        wrap.onpointermove = e => {
          if (drag?.id !== e.pointerId) return;
          if (!drag.moved && Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<4) return;
          drag.moved = true;
          const dx = e.clientX-drag.prev;
          if (dx) dir = Math.sign(dx);
          const scale = 1000/Math.max(5,e.timeStamp-drag.at);
          drag.vx = .48*drag.vx + .52*clamp(dx*scale,-950,950);
          drag.vy = .48*drag.vy + .52*clamp((e.clientY-drag.prevY)*scale,-720,720);
          drag.prevY=e.clientY;
          drag.prev=e.clientX;
          drag.at=e.timeStamp;
          x = Math.max(drag.minX,Math.min(drag.maxX,e.clientX+drag.ox))-drag.boxLeft;
          y = Math.max(drag.minY,Math.min(drag.maxY,e.clientY+drag.oy))-drag.boxBottom;
          moveNow();
        };
        function release(e) {
          if (drag?.id !== e.pointerId) return;
          const sid = taskSignal.sessionId || '__default__';
          if (!drag.moved && e.type === 'pointerup') {
            const workingNow = busy || toolShow > 0 || taskSignal.phase === 'running';
            if (strike > 0 || dizzy > 0) {
              vy = reduced.matches ? 0 : -140;
            } else if (workingNow && !oncePerSession.has(`${sid}:strike`)) {
              const nowMs = performance.now();
              workTapCount = (nowMs - lastWorkTapAt <= WORK_STRIKE_WINDOW_MS) ? workTapCount + 1 : 1;
              lastWorkTapAt = nowMs;
              const chance = workTapCount >= WORK_STRIKE_MIN_TAPS
                ? Math.min(0.28, 0.12 + (workTapCount - WORK_STRIKE_MIN_TAPS) * 0.04)
                : 0;
              if (chance > 0 && Math.random() < chance && claimSessionOnce(sid, 'strike')) {
                strike = 3.8;
                workTapCount = 0;
                work = -1; workLeft = 0; toolShow = 0; heart = 0; party = 0; walk = 0; curious = 0; landing = 0;
                vy = reduced.matches ? 0 : -210;
                sayBubble('生气了不干了', 3200);
              } else {
                reaction=pickTap();
                heart=1.12;
                vy = reduced.matches ? 0 : [-355,-245,-305,-410][reaction];
                if (!reduced.matches && (reaction===0 || reaction===3)) spray();
              }
            } else if ((performance.now() - lastAsleepAt <= SLEEPY_WAKE_GRACE_MS) && !oncePerSession.has(`${sid}:sleepy`) && Math.random() < 0.3 && claimSessionOnce(sid, 'sleepy')) {
              lastAsleepAt = -Infinity;
              alert = .9;
              vy = reduced.matches ? 0 : -220;
              sayBubble('刚睡着啊…', 2400);
            } else {
              workTapCount = 0;
              reaction=pickTap();
              heart=1.12;
              vy = reduced.matches ? 0 : [-355,-245,-305,-410][reaction];
              if (!reduced.matches && (reaction===0 || reaction===3)) spray();
            }
          } else {
            if (drag.moved && e.type === 'pointerup' && !oncePerSession.has(`${sid}:dizzy`)) {
              const nowMs = performance.now();
              dragCount = (nowMs - lastDragAt <= DIZZY_WINDOW_MS) ? dragCount + 1 : 1;
              lastDragAt = nowMs;
              const chance = dragCount >= DIZZY_MIN_DRAGS
                ? Math.min(0.45, 0.25 + (dragCount - DIZZY_MIN_DRAGS) * 0.08)
                : 0;
              if (chance > 0 && Math.random() < chance && claimSessionOnce(sid, 'dizzy')) {
                dizzy = 3.2;
                dragCount = 0;
                toolShow = 0; heart = 0; party = 0;
                sayBubble('晕了晕了别甩了', 2800);
              }
            }
            const toss = e.type==='pointerup' && !reduced.matches && e.timeStamp-drag.at < 85;
            const speed = toss ? drag.vx : 0;
            const end = clamp(x+speed*.22,0,Math.max(0,(drag.stageW||stageWidth)-40));
            const headroom = Math.max(0,drag.boxBottom+y-56);
            const arc = toss && y<=0 ? clamp(Math.abs(speed)*.038-drag.vy*.062,0,Math.min(58,headroom)) : 0;
            flight = {x,y,end,arc,showQuestion:drag.moved && e.type==='pointerup',elapsed:0,
              duration:reduced.matches ? .001 : Math.min(.66,.24+Math.hypot(x-end,y)/1150)};
          }
          drag = null;
          petClock.wake(true);
          rest = 1.35;
          wrap.style.cursor = 'grab';
        }
        wrap.onpointerup = wrap.onpointercancel = wrap.onlostpointercapture = release;
        wrap.ondblclick = e => {
          e.stopPropagation();
          if (!drag && !flight && strike <= 0 && dizzy <= 0) triggerCheer();
        };
        wrap.onclick = e => e.stopPropagation();
        return function update(dt, width, left, floor, ts) {
          const still = reduced.matches;
          const eco = appliedState.perfMode === 'eco';
          const max = Math.max(0,width-40);
          if (x === null) x = Math.max(0,max - 72);
          frame += dt;
          heart = Math.max(0,heart-dt);
          if (seenCheer !== externalPetCheer) {
            seenCheer = externalPetCheer;
            if (!drag && !flight && !document.hidden) triggerCheer();
          }
          if (seen!==taskSignal.celebrate) {
            seen=taskSignal.celebrate;
            if (!drag && !flight && !document.hidden) {
              takeOff();
              party=2.15; partyKind=pickParty();
              toolShow=0;
              walk=heart=curious=landing=0;
              rest=3;
              if(!still) {vy=-360; spray();}
            }
          }
          if (seenFull!==taskSignal.full) {
            seenFull=taskSignal.full;
            if (!drag && !flight && !document.hidden) {
              fullMood=2.6;
              toolShow=0;
              sayBubble('吃的好饱', 2800);
              if (!party) delight=Math.max(delight, 1.8);
            }
          }
          if (seenTool!==taskSignal.toolBurst) {
            seenTool=taskSignal.toolBurst;
            if (!drag && !flight && !document.hidden) {
              toolShow=4.2;
              walk=heart=curious=landing=0;
              rest=2;
            }
          }
          if (taskSignal.phase!=='running' || taskSignal.toolSessionId!==taskSignal.sessionId) toolShow=0;
          if (seenLongRun!==taskSignal.longRun) {
            seenLongRun=taskSignal.longRun;
            const sid=taskSignal.sessionId || '__default__';
            if (!drag && !flight && !document.hidden && fullMood<=0 && claimSessionOnce(sid, 'longRun')) {
              if (!still) spray(true);
              sayBubble('呼，可算干完了', 2800);
            }
          }
          if (seenStopped!==taskSignal.stopped) {
            seenStopped=taskSignal.stopped;
            const sid=taskSignal.sessionId || '__default__';
            if (!drag && !flight && !document.hidden && fullMood<=0 && !oncePerSession.has(`${sid}:stopped`) && Math.random() < 0.35 && claimSessionOnce(sid, 'stopped')) {
              curious=.9;
              sayBubble('先歇会儿？', 2500);
            }
          }
          if (seenFastType!==taskSignal.fastType) {
            seenFastType=taskSignal.fastType;
            const sid=taskSignal.sessionId || '__default__';
            if (!drag && !flight && !busy && !document.hidden && fullMood<=0 && strike<=0 && dizzy<=0 && !oncePerSession.has(`${sid}:fastType`) && Math.random() < 0.3 && claimSessionOnce(sid, 'fastType')) {
              delight=1.1;
              sayBubble('打这么多字呀', 2500);
            }
          }
          if (seenLateNight!==taskSignal.lateNight) {
            seenLateNight=taskSignal.lateNight;
            const sid=taskSignal.sessionId || '__default__';
            if (!drag && !flight && !document.hidden && fullMood<=0 && strike<=0 && dizzy<=0 && claimSessionOnce(sid, 'lateNight')) {
              delight=1.2;
              sayBubble('还不睡啊', 2800);
            }
          }
          if (seenWelcomeBack!==taskSignal.welcomeBack) {
            seenWelcomeBack=taskSignal.welcomeBack;
            const sid=taskSignal.sessionId || '__default__';
            if (!drag && !flight && !busy && !document.hidden && fullMood<=0 && strike<=0 && dizzy<=0 && claimSessionOnce(sid, 'welcomeBack')) {
              delight=1.3;
              if (!still) { vy=-260; spray(); }
              sayBubble('回来啦', 2600);
            }
          }
          if (busy && taskSignal.phase==='running') party=0;
          const before=party;
          party=Math.max(0,party-dt);
          toolShow=Math.max(0,toolShow-dt);
          fullMood=Math.max(0,fullMood-dt);
          strike=Math.max(0,strike-dt);
          dizzy=Math.max(0,dizzy-dt);
          bite=Math.max(0,bite-dt);
          if (drag || flight || party || busy || ts-lastComposerTypeTs < 950) {
            bite=0;
            if (drag || flight || party) { toolShow=0; if (party) { strike=0; dizzy=0; } }
          }
          if (!still && !drag && before>1.51 && party<=1.51) vy=-270-partyKind*40;
          if (!busy) {work=-1;workLeft=0;if (toolShow<=0) workTapCount=0;}
          else if (!drag && !flight && !heart && !party && toolShow<=0 && strike<=0 && dizzy<=0) {
            workLeft-=dt;
            if(workLeft<=0){
              work=pickWork(); workLeft=3.1+Math.random()*1.9;
              walk=0; rest=2;
            }
          }
          const typing = !busy && toolShow<=0 && strike<=0 && dizzy<=0 && !drag && !flight && !party && !heart && ts-lastComposerTypeTs < 950;
          const dx = targetX-(left+x+20), dy = targetY-floor+18;
          const near = !still && ts-targetAt<chaseTime && !drag && !flight && !y && !vy;
          const distance = Math.hypot(dx,dy+lift);
          if (bite>0 && (!near || distance>65)) bite=0;
          const hover = near && distance<54;
          const sensitivity = Math.max(18,distance*.74);
          const motionDt = Math.min(dt,.05);
          gazeX = ease(gazeX,near ? clamp(dx/sensitivity,-1,1) : 0,26,motionDt);
          gazeY = ease(gazeY,near ? clamp((dy+lift)/sensitivity,-1,1) : 0,26,motionDt);
          attention = ease(attention,near ? 1 : 0,near?23:9,motionDt);
          landing = Math.max(0,landing-dt);
          curious = Math.max(0,curious-dt);
          spout = Math.max(0,spout-dt);
          alert = Math.max(0,alert-dt);
          delight = Math.max(0,delight-dt);
          greetDelay = Math.max(0,greetDelay-dt);
          lookTime = hover ? lookTime+dt : 0;
          if (lookTime>.16 && !greetDelay) {
            delight=.58;
            greetDelay=2.1;
          }

          // The horizontal and vertical targets are independent. Leave enough
          // distance to click the whale without it slipping out from the cursor.
          const headroom = Math.max(0,floor-58);
          const ceiling = Math.min(headroom,heroNode?.isConnected ? 102 : 64);
          let desired = 0, height = 0;
          const free = !drag && !flight && !still && !busy && toolShow<=0 && strike<=0 && dizzy<=0 && bite<=0 && !typing && !party && !heart;
          if (flight) {
            flight.elapsed += dt;
            const t = still ? 1 : Math.min(1,flight.elapsed/flight.duration);
            x = flight.x+(flight.end-flight.x)*(1-(1-t)**3);
            y = flight.y*(flight.y<0 ? 1-t*t : (1-t)**3) - 4*flight.arc*t*(1-t);
            if (t===1) {
              curious=flight.showQuestion ? .54 : 0;
              flight=null;
              landing=still ? 0 : .28;
            }
          } else if (!drag && (y < 0 || vy < 0)) {
            y += (vy+710*dt)*dt;
            vy += 1420*dt;
            if (y < -headroom) { y=-headroom; vy=Math.max(0,vy); }
            if (y >= 0 || still) {
              y = vy = 0;
              landing = still ? 0 : .28;
            }
          } else if (free && near) {
            if (distance > 65 || Math.abs(velocity) > 65) chaseArmed = true;
            if (Math.abs(dx)>14) {
              const heading = Math.sign(dx);
              if (heading!==dir) {
                if (Math.abs(velocity)>130) alert=.19;
                const sid = taskSignal.sessionId || '__default__';
                if (!oncePerSession.has(`${sid}:tease`)) {
                  teaseTurns = (ts - lastTeaseAt <= TEASE_WINDOW_MS) ? teaseTurns + 1 : 1;
                  lastTeaseAt = ts;
                  if (teaseTurns >= TEASE_MIN_TURNS && Math.random() < 0.35 && claimSessionOnce(sid, 'tease')) {
                    teaseTurns = 0;
                    delight = 1.4;
                    sayBubble('别晃了追不上', 2600);
                  }
                }
              }
              dir=heading;
            }
            if (chaseArmed && distance < 52) {
              chaseArmed = false;
              if (ts - lastBiteAt >= BITE_COOLDOWN_MS && Math.random() < 0.25) {
                lastBiteAt = ts;
                bite = 1.15;
                dir = dx >= 0 ? 1 : -1;
                velocity = 0;
                sayBubble(WHALE_BITES[(Math.random() * WHALE_BITES.length) | 0], 1800);
              }
            }
            if (dy<18 && bite<=0) {
              const gap = Math.max(0,Math.abs(dx)-36);
              desired = dir*Math.min(695,gap*10.8);
              // Lift on the power stroke, coast down on the approach.
              const thrust = Math.min(1,gap/106);
              height = clamp(-dy-19,0,ceiling) + thrust*(12+6*Math.sin(swimPhase-.6));
              if (Math.abs(dx)<28 && Math.abs(dy+lift)<22) height=lift;
            }
            walk=0;
            rest=.9;
          } else if (free && !landing && !curious) {
            rest-=dt;
            if (rest<=0 && walk<=0 && max>0) {
              route=pickRoute();
              runTime=walk=[1.95,1.48,2.3][route]+Math.random()*.42;
              cruise=[100,148,84][route]+Math.random()*32;
              dir=x>max*.69 ? -1 : x<max*.31 ? 1 : Math.random()<.5 ? 1 : -1;
            }
            if (walk>0) {
              // Distinct strokes: a rolling swim, a short breach and a lazy glide.
              const u=1-walk/runTime, arc=Math.sin(Math.PI*u);
              const roll=Math.sin(4*Math.PI*u);
              const crest=route===1 ? 56*arc**3 : route===0 ? 20+12*roll : 11+5*roll;
              height=arc*(crest+4);
              desired=dir*cruise*arc*(1+.26*Math.cos(swimPhase-.8));
              walk-=dt;
              if (walk<=0) rest=1.2+Math.random()*2.2;
            }
          } else if (!free) {
            walk=0;
            if (bite>0 && !drag && !flight) height=lift;
            if (!near) chaseArmed=false;
          }
          if (!near) chaseArmed=false;

          if (!drag && !flight) {
            if (!free || y || landing) velocity=0;
            else {
              const reversing=desired*velocity<0;
              velocity=ease(velocity,desired,near ? (reversing ? 37 : 24) : 10,motionDt);
              if (Math.abs(velocity)<.6 && !desired) velocity=0;
            }
            x=clamp(x+velocity*motionDt,0,max);
            if ((x<=0 && velocity<0) || (x>=max && velocity>0)) {
              velocity=0;
              if (!near) dir=x<=0 ? 1 : -1;
            }
            if (still || y) lift=rise=0;
            else {
              if (landing) height=5*Math.sin(Math.PI*landing/.28);
              const rate=near ? 13 : typing || busy ? 18 : 10;
              const climb=clamp((clamp(height,0,ceiling)-lift)*rate,-420,430);
              rise=ease(rise,climb,near ? 25 : 20,motionDt);
              lift=clamp(lift+rise*motionDt,0,ceiling);
              if (height===0 && lift<.45 && rise<=0) lift=rise=0;
            }
          }
          for (let i=drops.length-1;i>=0;i--) {
            const d=drops[i], k=dt*60;
            d.x+=d.vx*k; d.y+=d.vy*k; d.vy+=.09*k; d.life-=.043*k;
            if (d.life<=0) drops.splice(i,1);
          }
          const moving = Math.abs(velocity)>.6 || Math.abs(rise)>3 || lift>.5;
          const asleep = !busy && toolShow<=0 && strike<=0 && dizzy<=0 && bite<=0 && !typing && !party && !heart && !near && !moving && !landing && !still && !drag && !flight && walk <= 0 && !curious && !spout && !y && rest>1 && frame>2;
          if (asleep) lastAsleepAt = ts;
          const air=!!(drag?.moved||flight||y||vy);
          const spinOut=dizzy>0 && !drag && !flight && !party;
          const angry=!spinOut && strike>0 && !drag && !flight && !party;
          const chomping=!spinOut && !angry && bite>0 && !drag && !flight && !party;
          const toolCall=!angry && !spinOut && !chomping && toolShow>0 && !air && !landing && !heart && !party;
          const job=!angry && !spinOut && !chomping && !toolCall && busy && !air && !landing && !heart && !party ? work : -1;
          const tap=!angry && !spinOut && !chomping && heart && !drag ? reaction : -1;
          const mark=drag?.moved?'?':party?['★','✦','♫'][partyKind]:spinOut?'@':angry?'💢':chomping?'✦':heart?['♥','♪','✦','!'][tap]:
            toolCall?'⚙':job>=0?'':curious&&!landing?'?':typing?'~':asleep?'z':'';
          const nextColor=party?'#ffdb70':spinOut?'#c084fc':angry?'#ff4d6d':chomping?'#fbbf24':heart?'#ff91af':toolCall?'#38bdf8':typing?'#7dd3fc':'#dae5ff';
          if(nextColor!==prevSignColor){sign.style.color=nextColor;prevSignColor=nextColor;}
          if(sign.textContent!==mark)sign.textContent=mark;
          const nextSignTr=!mark||still?'':spinOut?'translate('+((Math.cos(frame*10)*2).toFixed(1))+'px,'+(-4+Math.sin(frame*10)*2).toFixed(1)+'px) scale(1.15)':angry?'translate('+((Math.sin(frame*28)*1.5).toFixed(1))+'px,'+(-4+2*Math.sin(frame*14)).toFixed(1)+'px) scale(1.15)':chomping?'translateY('+(-4+2*Math.sin(frame*20)).toFixed(1)+'px) scale(1.2)':party||heart?'translateY('+(-5+3*Math.sin(frame*11)).toFixed(1)+'px) scale(1.25)':toolCall?'translateY('+(-3*Math.sin(frame*8)).toFixed(1)+'px)':asleep||typing?'translateY('+(-3*Math.sin(frame*(typing?9:3))).toFixed(1)+'px)':'';
          if(nextSignTr!==prevSignTransform){sign.style.transform=nextSignTr;prevSignTransform=nextSignTr;}
          const speed = Math.min(1,Math.hypot(velocity,rise)/186);
          const swim = still || air || angry || spinOut || chomping || typing || toolCall || job>=0 ? 0 : speed;
          paddle = ease(paddle,swim,11,dt);
          // Integrate the phase, so a change of speed never teleports the flukes.
          const rate = air ? 13 : spinOut ? 11 : chomping ? 12 : angry ? 9 : typing ? 10 : toolCall ? 8 : job>=0 ? 6 :
            near ? 6.2+swim*10 : asleep ? 2.3 : 3.5+swim*10;
          if (!still) swimPhase += rate*dt;
          const step = still || air ? 0 : Math.sin(swimPhase-.85)*paddle;
          const tail = still ? 0 : Math.sin(swimPhase);
          const wink = still ? 0 : Math.max(0,1-Math.abs(frame%3.72-3.48)/.11);
          const blink = asleep || wink>.8;
          const time = still ? 0 : frame;
          const direction = spinOut || angry || toolCall || job>=0 || typing ? (x<32 ? 1 : -1) : dir;
          if (still) { facing=direction; turnLeft=0; }
          else {
            if (facing!==direction && !turnLeft) turnLeft=.14;
            turnLeft = Math.max(0,turnLeft-dt);
            if (turnLeft<=.07) facing=direction;
          }
          const turn = Math.sin(Math.PI*turnLeft/.14);
          const face = facing>0;
          const skinNow = appliedState.petSkin || 'deepseek';
          if (lastSkinShown && lastSkinShown !== skinNow && ts - lastSkinFlexAt >= SKIN_FLEX_COOLDOWN_MS) {
            lastSkinFlexAt = ts;
            if (!drag && !flight && !busy && !document.hidden && fullMood <= 0 && strike <= 0 && dizzy <= 0) {
              delight = 1.3;
              if (!still) { vy = -260; spray(); }
              sayBubble('换新衣服啦', 2400);
            }
          }
          lastSkinShown = skinNow;
          const active = air || landing || moving || turnLeft || near || heart || party || toolCall || angry || spinOut || chomping || drops.length;
          const interval = still && !active ? 180 : active ? 1000 / (eco?30:60)
            : asleep ? 1000 / (eco?8:15) : 1000 / (eco?16:30);
          // A sprite changes only a few times per stroke. Keep pointer tracking
          // and translation on the faster clock, independent of pixel animation.
          const spriteRate=eco ? (active?16:10) : asleep ? 6 : active ? 30 : 15;
          const action=party?'celebrate-'+partyKind:drag?'drag':spinOut?'dizzy':angry?'strike':chomping?'bite':tap>=0?'tap-'+tap:toolCall?'tool-call':job>=0?'work-'+job:typing?'typing':near?'watch':moving?'swim':'idle';
          const key=[skinNow,face,blink,air,asleep,action,fullMood>0,still ? -1 : Math.floor(time*spriteRate)].join('/');
          if(key!==prev || drops.length || canvas.dataset.wet){
            drawWhaleFrame(canvas,{step,tail,blink,air,sleep:asleep,work:job,toolCall,full:fullMood>0,angry,dizzy:spinOut,bite:chomping?bite:0,time,reaction:tap,
              party:!!party,partyKind,typing,turn,swim,wink,gazeX:still?0:gazeX,
              alert:!still && alert>0, delight:!still && delight>0,
              gliding:!still && lift>8, rise:still?0:rise,
              gazeY:still?0:gazeY,attention:still?0:attention},face,drops,skinNow);
            prev=key;
            if (stage.dataset.skin !== skinNow) stage.dataset.skin = skinNow;
            if (!!canvas.dataset.wet !== !!drops.length) canvas.dataset.wet=drops.length?'1':'';
            if(wrap.dataset.action!==action)wrap.dataset.action=action;
          }
          moveNow();
          return interval;
        };
      }
      function onPetVisibility() {
        last = 0;
        if (document.hidden || windowPaused) {
          if (!hiddenSince) hiddenSince = performance.now();
          petClock.stop();
          stage.__coForget();
        } else {
          if (hiddenSince > 0 && performance.now() - hiddenSince >= WELCOME_BACK_MS) {
            taskSignal.welcomeBack++;
          }
          hiddenSince = 0;
          petClock.wake(true);
        }
      }
      function cleanupStage() {
        petClock.stop();
        if (bubbleTimer) clearTimeout(bubbleTimer);
        document.removeEventListener('visibilitychange', onPetVisibility);
        cardRO?.disconnect();
        window.removeEventListener('resize', markRectDirty);
        stage.remove();
        if (liveStage === stage) {
          liveStage = null;
          chatBusyHint = false;
        }
      }
      stage.__coCleanup = cleanupStage;
      function step(ts) {
        if (!card.isConnected || !stage.isConnected || window.__coOwner !== owner) {
          cleanupStage();
          return;
        }
        if (rectDirty || ts >= nextRectSync) {
          syncStageRect(false);
          nextRectSync = ts + 250;
        }
        const rect = cachedRect;
        if (!rect || !stageWidth || stageVis === 'hidden') { last=0; return 200; }
        const dt = last ? Math.min(.13,(ts-last)/1000) : 0;
        last=ts;
        if (ts>=nextCheck) {
          busy=taskSignal.phase ? taskSignal.phase==='running' : !!document.querySelector('[data-chat-running]:not([data-holding])');
          chatBusyHint = busy;
          nextCheck=ts+300;
        }
        return updatePet(dt,stageWidth,stageLeft,stageTop+62,ts);
      }
      document.addEventListener('visibilitychange', onPetVisibility);
      petClock.wake();
    }

    function syncWhalePets() {
      if (window.__coOwner !== owner) return;
      const card = [...document.querySelectorAll('[data-composer-card]')].find(c=>c.getClientRects().length);
      if (card) mountWhaleOnComposer(card);
      else liveStage?.__coCleanup();
    }

    /* ═══════════════════════ New-Session Dashboard Widget ═══════════════════════ */
    function fmtCompactNum(n) {
      const v = Number(n) || 0;
      if (v >= 1e9) return (v / 1e9).toFixed(2) + 'B';
      if (v >= 1e6) return (v / 1e6).toFixed(1) + 'M';
      if (v >= 1e3) return (v / 1e3).toFixed(1) + 'K';
      return String(Math.round(v));
    }

    function fmtCurrency(val, currency = 'CNY') {
      const num = Number(val);
      if (!Number.isFinite(num)) return '—';
      const sym = currency === 'USD' ? '$' : '¥';
      return sym + num.toFixed(2);
    }

    async function fetchStats(filters) {
      const res = await fetch('/cyber-obsidian/stats', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(filters || {}),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    }

    function renderDashboardDOM(host) {
      if (!host) return;
      const localState = host.__coState || (host.__coState = {
        tab: 'overview',
        days: 30,
        workspace: 'all',
        model: 'all',
        data: null,
        loading: false,
        error: '',
        hoverTip: '',
      });

      function draw() {
        const data = localState.data;
        const ov = data?.overview || {};
        const workspaces = data?.workspaces || [];
        const models = data?.availableModels || [];
        const currency = ov.currency || 'CNY';

        host.innerHTML = '';
        const card = document.createElement('div');
        card.className = 'dsh-co-dash';

        // ── Top Bar ──
        const top = document.createElement('div');
        top.className = 'dsh-co-dash-top';

        const overview = localState.tab === 'overview';
        function add(parent, tag, cls, text) {
          const node = document.createElement(tag);
          node.className = cls;
          if (text != null) node.textContent = text;
          parent.appendChild(node);
          return node;
        }
        function action(parent, label, fn) {
          const button = add(parent, 'button', 'co-action', label);
          button.type = 'button';
          button.onclick = fn;
          return button;
        }
        if (overview) add(top, 'strong', '', '用量统计');
        else {
          action(top, '‹ 概览', () => { localState.tab = 'overview'; draw(); });
          const tabs = add(top, 'div', 'dsh-co-tabs');
          for (const [id, label] of [['trend', '趋势'], ['models', '模型分布']]) {
            const btn = action(tabs, label, () => { localState.tab = id; draw(); });
            btn.className = 'dsh-co-tab' + (localState.tab === id ? ' is-active' : '');
          }
        }
        const period = add(top, 'select', 'co-period');
        period.title = '统计周期';
        for (const days of [7, 30, 90]) period.add(new Option('近 ' + days + ' 天', days));
        period.value = localState.days;
        period.onchange = () => { localState.days = Number(period.value); load(false); };
        const filters = document.createElement('div');
        filters.className = 'dsh-co-filters';

        const wsSel = document.createElement('select');
        wsSel.className = 'dsh-co-select';
        wsSel.title = '按工作区筛选';
        const optAllWs = document.createElement('option');
        optAllWs.value = 'all';
        optAllWs.textContent = '全部工作区';
        wsSel.appendChild(optAllWs);
        for (const w of workspaces.slice(0, 20)) {
          const o = document.createElement('option');
          o.value = w.label;
          o.textContent = `${w.label} (${w.sessionCount})`;
          wsSel.appendChild(o);
        }
        wsSel.value = localState.workspace;
        wsSel.onchange = () => { localState.workspace = wsSel.value; load(false); };
        filters.appendChild(wsSel);

        const mSel = document.createElement('select');
        mSel.className = 'dsh-co-select';
        mSel.title = '按模型筛选';
        const optAllM = document.createElement('option');
        optAllM.value = 'all';
        optAllM.textContent = '全部模型';
        mSel.appendChild(optAllM);
        for (const m of models.slice(0, 15)) {
          const o = document.createElement('option');
          o.value = m.name;
          o.textContent = m.name;
          mSel.appendChild(o);
        }
        mSel.value = localState.model;
        mSel.onchange = () => { localState.model = mSel.value; load(false); };
        filters.appendChild(mSel);

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'dsh-co-refresh-btn';
        copyBtn.textContent = '复制';
        copyBtn.title = '复制脱敏统计摘要（不含余额与路径）';
        copyBtn.onclick = () => {
          const summary = `Cyber Obsidian 本地统计（近 ${localState.days} 天）：总会话 ${ov.totalSessions ?? 0}，活跃 ${ov.activeDays ?? 0} 天（连击 ${ov.streakDays ?? 0} 天），调用 ${ov.totalTurns ?? 0} 轮，Token ${fmtCompactNum(ov.totalTokens ?? 0)}，最常用模型 ${ov.topModelName || '—'}。`;
          navigator.clipboard?.writeText(summary).then(() => showToast('已复制脱敏统计摘要')).catch(() => showToast('复制失败，请检查剪贴板权限'));
        };
        filters.appendChild(copyBtn);

        const refBtn = document.createElement('button');
        refBtn.type = 'button';
        refBtn.className = 'dsh-co-refresh-btn';
        refBtn.textContent = localState.loading ? '…' : '↻';
        refBtn.title = '刷新实时数据';
        refBtn.onclick = () => load(true);
        refBtn.className = 'co-action';
        refBtn.style.fontSize = '17px';
        top.appendChild(refBtn);
        card.appendChild(top);
        if (!overview) {
          filters.style.marginBottom = '12px';
          card.appendChild(filters);
        } else if (localState.workspace !== 'all' || localState.model !== 'all') {
          const scope = [localState.workspace, localState.model].filter(v => v !== 'all').join(' / ');
          action(card, scope + '  ×', () => { localState.workspace = localState.model = 'all'; load(false); })
            .style.overflowWrap = 'anywhere';
        }

        // ── Body ──
        if (localState.error && !data) {
          const err = document.createElement('div');
          err.style.cssText = 'padding:16px 0;font-size:12px;color:#fca5a5;';
          err.textContent = '统计加载失败：' + localState.error;
          card.appendChild(err);
        } else if (!data) {
          const loading = document.createElement('div');
          loading.style.cssText = 'padding:22px 0;font-size:12px;color:#7d889d;text-align:center;';
          loading.textContent = '正在读取本地会话与用量数据…';
          card.appendChild(loading);
        } else if (overview) {
          const money = value => value == null ? '—' : fmtCurrency(value, currency);
          const billing = add(card, 'div', 'co-line co-section');
          const balance = add(billing, 'div', '');
          add(balance, 'div', '', 'DeepSeek 余额');
          add(balance, 'div', 'co-amount', money(ov.balance));
          const expense = add(billing, 'div', 'co-expense');
          add(add(expense, 'div', '', '今日消费'), 'b', '', money(ov.todayCost));
          add(add(expense, 'div', '', '区间累计'), 'b', '', money(ov.totalCost));

          const usage = add(card, 'div', 'co-section');
          const line = add(usage, 'div', 'co-line');
          add(line, 'strong', '', fmtCompactNum(ov.totalTokens) + ' Tokens').title =
            Number(ov.totalTokens || 0).toLocaleString() + ' Tokens';
          const turns = (ov.totalTurns ?? 0) + ' 次调用';
          const info = add(line, 'span', '', turns);
          const list = data.trend || [];
          const peak = Math.max(1, ...list.map(d => d.tokens || 0));
          const bars = add(usage, 'div', 'dsh-co-trend-bars');
          for (const d of list) {
            const col = add(bars, 'div', 'dsh-co-trend-col');
            const bar = add(col, 'div', 'dsh-co-trend-bar');
            bar.style.height = d.tokens ? Math.max(4, d.tokens / peak * 100) + '%' : '1px';
            if (!d.tokens) bar.style.opacity = '.22';
            col.title = d.day + ' · ' + (d.turns || 0) + ' 轮 · ' + money(d.cost);
            col.onmouseenter = () => { info.textContent = d.day.slice(5) + '  ·  ' + fmtCompactNum(d.tokens) + ' Tokens'; };
          }
          bars.onmouseleave = () => { info.textContent = turns; };
          const axis = add(usage, 'div', 'dsh-co-trend-axis');
          add(axis, 'span', '', list[0]?.day?.slice(5));
          add(axis, 'span', '', list.at(-1)?.day?.slice(5));

          const models = data.models || [];
          if (models.length) {
            const section = add(card, 'div', 'co-section', ov.totalTokens ? 'Token 占比' : '调用占比');
            for (const m of models.slice(0, 3)) {
              const row = add(section, 'div', 'co-model');
              row.title = m.model + ' · ' + m.turns + ' 轮 · ' + fmtCompactNum(m.tokens) + ' Tokens';
              add(row, 'span', '', m.model);
              const pct = Math.min(100, Math.max(0, m.share * 100));
              add(add(row, 'div', 'co-track'), 'i', '').style.width = pct + '%';
              add(row, 'span', '', (pct > 0 && pct < .1 ? '<0.1' : +pct.toFixed(1)) + '%');
            }
          }
          const bottom = add(card, 'div', 'co-line co-section');
          add(bottom, 'span', '', (ov.totalSessions ?? 0) + ' 个会话　活跃 ' + (ov.activeDays ?? 0) + ' 天　连续 ' + (ov.streakDays ?? 0) + ' 天')
            .title = '区间活跃会话 ' + (ov.activeSessionsInRange ?? 0) + ' · 最活跃工作区 ' + (ov.topWorkspaceLabel || '—') + '（' + (ov.topWorkspaceSessions ?? 0) + ' 个会话）';
          action(bottom, '查看详情 ›', () => { localState.tab = 'trend'; draw(); });
        } else if (localState.tab === 'trend') {
          const wrap = document.createElement('div');
          wrap.className = 'dsh-co-trend-wrap';
          const list = data.trend || [];
          const maxTok = Math.max(1, ...list.map((d) => d.tokens || 0));
          const maxCost = Math.max(0.01, ...list.map((d) => d.cost || 0));
          const useCost = maxTok <= 1;

          const head = document.createElement('div');
          head.className = 'dsh-co-trend-head';
          head.innerHTML = `<span>每日${useCost ? '消费' : ' Token '}趋势（近 ${localState.days} 天）</span><span>峰值 ${useCost ? fmtCurrency(maxCost, currency) : fmtCompactNum(maxTok)}</span>`;
          wrap.appendChild(head);

          const bars = document.createElement('div');
          bars.className = 'dsh-co-trend-bars';
          for (const d of list) {
            const col = document.createElement('div');
            col.className = 'dsh-co-trend-col';
            const ratio = useCost ? (d.cost / maxCost) : (d.tokens / maxTok);
            const bar = document.createElement('div');
            bar.className = 'dsh-co-trend-bar';
            bar.style.height = Math.max(3, Math.round(ratio * 100)) + '%';
            const tip = `${d.day} · ${d.turns} 轮 · ${fmtCompactNum(d.tokens)} tok · ${fmtCurrency(d.cost, currency)}`;
            col.title = tip;
            col.onmouseenter = () => {
              const tipEl = card.querySelector('.dsh-co-foot-tip');
              if (tipEl) tipEl.textContent = tip;
            };
            col.appendChild(bar);
            bars.appendChild(col);
          }
          wrap.appendChild(bars);

          const axis = document.createElement('div');
          axis.className = 'dsh-co-trend-axis';
          const firstDay = list[0]?.day || '';
          const lastDay = list[list.length - 1]?.day || '';
          axis.innerHTML = `<span>${firstDay}</span><span>${lastDay}</span>`;
          wrap.appendChild(axis);
          card.appendChild(wrap);
        } else {
          const mGrid = document.createElement('div');
          mGrid.className = 'dsh-co-model-grid';
          const list = (data.models || []).slice(0, 6);
          if (list.length === 0) {
            const empty = document.createElement('div');
            empty.style.cssText = 'grid-column:1/-1;padding:24px 0;text-align:center;font-size:12px;color:#7d889d;';
            empty.textContent = '当前时间段内暂无模型调用记录';
            mGrid.appendChild(empty);
          } else {
            for (const m of list) {
              const pct = +((m.share || 0) * 100).toFixed(1);
              const mc = document.createElement('div');
              mc.className = 'dsh-co-model-card';

              const mHead = document.createElement('div');
              mHead.className = 'dsh-co-model-head';
              const mName = document.createElement('span');
              mName.className = 'dsh-co-model-name';
              mName.title = String(m.model || '');
              mName.textContent = String(m.model || '');
              const mBadge = document.createElement('span');
              mBadge.className = 'dsh-co-model-badge';
              mBadge.textContent = `${fmtCompactNum(m.tokens)} tok`;
              mHead.appendChild(mName);
              mHead.appendChild(mBadge);

              const track = document.createElement('div');
              track.className = 'dsh-co-progress-track';
              const fill = document.createElement('div');
              fill.className = 'dsh-co-progress-fill';
              fill.style.width = `${pct}%`;
              track.appendChild(fill);

              const mMeta = document.createElement('div');
              mMeta.className = 'dsh-co-model-meta';
              const metaL = document.createElement('span');
              metaL.textContent = `占比 ${pct}% · ${m.turns} 轮`;
              const metaR = document.createElement('span');
              metaR.textContent = fmtCurrency(m.cost, currency);
              mMeta.appendChild(metaL);
              mMeta.appendChild(metaR);

              mc.appendChild(mHead);
              mc.appendChild(track);
              mc.appendChild(mMeta);
              mGrid.appendChild(mc);
            }
          }
          card.appendChild(mGrid);
        }

        // ── Footer ──
        const foot = document.createElement('div');
        foot.className = 'dsh-co-dash-foot';
        const balText = ov.balance !== null && ov.balance !== undefined
          ? `DeepSeek 余额 ${fmtCurrency(ov.balance, currency)} · 今日 ${fmtCurrency(ov.todayCost, currency)}`
          : `今日消费 ${fmtCurrency(ov.todayCost, currency)}`;
        const leftSpan = document.createElement('span');
        leftSpan.textContent = balText;
        const rightSpan = document.createElement('span');
        rightSpan.className = 'dsh-co-foot-tip';
        rightSpan.textContent = '';
        card.onmouseleave = () => { rightSpan.textContent = ''; };
        foot.appendChild(leftSpan);
        foot.appendChild(rightSpan);
        if (!overview && data) card.appendChild(foot);
        if (data && localState.error) add(card, 'div', 'co-section', '刷新失败，显示上次数据');

        host.appendChild(card);
      }

      async function load(force) {
        const request = localState.request = (localState.request || 0) + 1;
        localState.loading = true;
        localState.error = '';
        draw();
        try {
          const data = await fetchStats({
            days: localState.days,
            workspace: localState.workspace,
            model: localState.model,
            force: Boolean(force),
          });
          if (request === localState.request) localState.data = data;
        } catch (err) {
          if (request === localState.request) localState.error = String(err?.message || err);
        } finally {
          if (request === localState.request) { localState.loading = false; draw(); }
        }
      }

      if (!localState.data && !localState.loading) {
        load(false);
      } else {
        draw();
      }
    }

    function syncHeroDashboard() {
      if (typeof document === 'undefined' || !appliedState.dashboard || !heroNode) return;
      const stacks = new Set();
      for (const mark of document.querySelectorAll('[class*="_fishHitbox"]')) {
        const stack = mark.closest('[class*="_stack"]');
        if (stack) stacks.add(stack);
      }
      for (const stack of stacks) {
        const target = stack.querySelector(':scope > [class*="_body"]') || stack;
        let host = target.querySelector('.' + DASH_HOST_CLASS);
        if (!host) {
          host = document.createElement('div');
          host.className = DASH_HOST_CLASS;
          target.appendChild(host);
          renderDashboardDOM(host);
        }
      }
    }

    /* ═══════════════════ Workbench Enhancements & Studio Dock ═══════════════════ */
    let toastTimer = 0;
    function showToast(msg) {
      if (typeof document === 'undefined' || !document.body) return;
      let el = document.getElementById(TOAST_ID);
      if (!el) {
        el = document.createElement('div');
        el.id = TOAST_ID;
        document.body.appendChild(el);
      }
      el.textContent = msg;
      el.classList.add('is-open');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { el.classList.remove('is-open'); toastTimer = 0; }, 1900);
    }

    let foldScanTimer = 0;
    function enhanceCodeBlocks() {
      const st = getState();
      if (!st.enabled || !st.codeFold || typeof document === 'undefined') return;
      const pres = document.querySelectorAll('[data-slot="conversation.chat.flow"] pre:not([data-co-fold-bound])');
      for (const pre of pres) {
        pre.dataset.coFoldBound = '1';
        const text = pre.textContent || '';
        const lines = text.split('\n').length;
        if (lines < 28) continue;
        pre.classList.add('dsh-co-foldable');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dsh-co-fold-btn';
        btn.textContent = `折叠 · ${lines} 行`;
        btn.onclick = (e) => {
          e.stopPropagation();
          const collapsed = pre.classList.toggle('is-collapsed');
          btn.textContent = (collapsed ? '展开 · ' : '折叠 · ') + lines + ' 行';
        };
        pre.appendChild(btn);
      }
    }

    function scheduleCodeFoldScan() {
      if (foldScanTimer) return;
      foldScanTimer = setTimeout(() => {
        foldScanTimer = 0;
        enhanceCodeBlocks();
      }, 220);
    }

    function navigateTurn(delta) {
      const st = getState();
      if (!st.enabled || !st.turnNav) return false;
      const flow = document.querySelector('[data-slot="conversation.chat.flow"]');
      if (!flow) return false;
      let turns = [...flow.querySelectorAll('[data-chat-flow-kind="user"]')];
      if (!turns.length) {
        turns = [...flow.querySelectorAll(':scope > [data-dsh-role="reply"], :scope > [data-dsh-role="mixed"]')];
      }
      if (!turns.length) return false;
      const midY = window.innerHeight * 0.35;
      let currentIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < turns.length; i++) {
        const dist = Math.abs(turns[i].getBoundingClientRect().top - midY);
        if (dist < bestDist) { bestDist = dist; currentIdx = i; }
      }
      const nextIdx = Math.max(0, Math.min(turns.length - 1, currentIdx + delta));
      const target = turns[nextIdx];
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.classList.remove('dsh-co-turn-flash');
      void target.offsetWidth;
      target.classList.add('dsh-co-turn-flash');
      showToast(`第 ${nextIdx + 1} / ${turns.length} 轮对话`);
      return true;
    }

    let dockOpen = false;
    function renderStudioDock() {
      if (typeof document === 'undefined' || !document.body) return;
      let dock = document.getElementById(DOCK_ID);
      if (!dockOpen) {
        if (dock) dock.classList.remove('is-open');
        return;
      }
      if (!dock) {
        dock = document.createElement('aside');
        dock.id = DOCK_ID;
        dock.setAttribute('aria-label', 'Cyber Obsidian 外观控制台');
        document.body.appendChild(dock);
      }
      const st = getState();
      const scrollTop = dock.querySelector('.dsh-co-dock-body')?.scrollTop || 0;
      dock.innerHTML = '';

      const head = document.createElement('div');
      head.className = 'dsh-co-dock-head';
      const title = document.createElement('div');
      title.className = 'dsh-co-dock-title';
      title.innerHTML = '<strong>Cyber Obsidian 控制台</strong><span>主题、小鲸与工作台 · Ctrl+Shift+O / Alt+Shift+O</span>';
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'dsh-co-dock-close';
      closeBtn.textContent = '×';
      closeBtn.title = '收起控制台 (Esc)';
      closeBtn.onclick = () => toggleStudioDock(false);
      head.append(title, closeBtn);
      dock.appendChild(head);

      const body = document.createElement('div');
      body.className = 'dsh-co-dock-body';

      const makeSection = (label, hint) => {
        const sec = document.createElement('div');
        sec.className = 'dsh-co-dock-sec';
        const sh = document.createElement('div');
        sh.className = 'dsh-co-dock-sec-h';
        sh.innerHTML = `<span>${label}</span><span style="font-weight:400;color:#6f7b92">${hint || ''}</span>`;
        sec.appendChild(sh);
        body.appendChild(sec);
        return sec;
      };

      const addChoiceRow = (sec, items, activeVal, onSelect) => {
        const row = document.createElement('div');
        row.className = 'dsh-co-pill-row' + (items.length === 4 ? ' co-pairs' : '');
        for (const it of items) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'dsh-co-opt-btn' + (activeVal === it.id ? ' is-on' : '');
          btn.setAttribute('aria-pressed', String(activeVal === it.id));
          if (it.whale) {
            btn.classList.add('co-pet-choice');
            const preview = document.createElement('canvas');
            preview.width = 50;
            preview.height = 34;
            preview.setAttribute('aria-hidden','true');
            drawWhaleFrame(preview, {}, false, [], it.id);
            btn.appendChild(preview);
          } else if (it.color) {
            const sw = document.createElement('span');
            sw.className = 'dsh-co-swatch';
            sw.style.background = it.color;
            btn.appendChild(sw);
          }
          const txt = document.createElement('span');
          txt.textContent = it.label;
          btn.appendChild(txt);
          btn.onclick = () => onSelect(it.id);
          row.appendChild(btn);
        }
        sec.appendChild(row);
      };

      const secTheme = makeSection('主题配色与强调色', st.enabled ? '已启用' : '主题已关');
      const themePowerRow = document.createElement('div');
      themePowerRow.className = 'dsh-co-pill-row';
      const themePowerBtn = document.createElement('button');
      themePowerBtn.type = 'button';
      themePowerBtn.className = 'dsh-co-opt-btn' + (st.enabled ? ' is-on' : '');
      themePowerBtn.textContent = st.enabled ? '✓ 暗黑主题已开启（点击关闭）' : '主题已关闭（点击开启）';
      themePowerBtn.onclick = () => setEnabled(!st.enabled);
      themePowerRow.appendChild(themePowerBtn);
      secTheme.appendChild(themePowerRow);
      addChoiceRow(secTheme, [
        { id: 'obsidian', label: '黑曜深蓝', color: '#0b0d13' },
        { id: 'charcoal', label: '暖炭琥珀', color: '#1b1713' },
        { id: 'amethyst', label: '霓虹紫晶', color: '#161028' },
        { id: 'graphite', label: '极简石墨', color: '#17191e' },
      ], st.palette, (v) => setPref('palette', v));
      addChoiceRow(secTheme, [
        { id: 'cobalt', label: '深海蓝', color: '#4d6bfe' },
        { id: 'cyan', label: '极光青', color: '#0ea5e9' },
        { id: 'violet', label: '虹彩紫', color: '#8b5cf6' },
        { id: 'amber', label: '暖琥珀', color: '#f59e0b' },
        { id: 'mono', label: '银灰', color: '#cbd5e1' },
      ], st.accent, (v) => setPref('accent', v));

      const effect = BACKGROUNDS[backgroundKey(st)];
      const secBg = makeSection('主题背景特效', st.enabled && st.matrix ? effect.label : '已关闭');
      addChoiceRow(secBg, [
        { id: 'theme', label: '配色随主题' },
        { id: 'spectrum', label: '棱镜全光谱', color: 'linear-gradient(135deg,#38bdf8,#a855f7,#fbbf24)' },
        { id: 'ocean', label: '深海冰蓝', color: '#38bdf8' },
        { id: 'ember', label: '暖炭熔金', color: '#f97316' },
      ], st.bgStyle, (v) => setPref('bgStyle', v));
      addChoiceRow(secBg, [
        { id: 'aura', label: '对话 · 轻柔' },
        { id: 'ripple', label: '完整交互' },
        { id: 'off', label: '对话关闭' },
      ], st.chatBg, (v) => setPref('chatBg', v));
      addChoiceRow(secBg, [
        { id: 'balanced', label: '低调' },
        { id: 'vivid', label: '鲜明' },
      ], st.bgVisibility, (v) => setPref('bgVisibility', v));
      const bgActs = document.createElement('div');
      bgActs.className = 'dsh-co-pill-row';
      const bgToggle = document.createElement('button');
      bgToggle.type = 'button';
      bgToggle.className = 'dsh-co-opt-btn' + (st.matrix ? ' is-on' : '');
      bgToggle.textContent = (st.matrix ? '✓ ' : '') + '动态背景';
      bgToggle.setAttribute('aria-pressed', String(st.matrix));
      bgToggle.onclick = () => setSubOption(STORAGE_MATRIX, !st.matrix);
      bgActs.appendChild(bgToggle);
      const waveTestBtn = document.createElement('button');
      waveTestBtn.type = 'button';
      waveTestBtn.className = 'dsh-co-opt-btn';
      waveTestBtn.textContent = '✦ 预览' + effect.label;
      waveTestBtn.onclick = () => {
        if (!st.enabled || !st.matrix) return showToast('请先开启主题和动态背景');
        if (!heroNode && st.chatBg === 'off') return showToast('请先开启对话背景');
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return showToast('系统已开启减少动态效果');
        triggerBackground?.(true);
      };
      bgActs.appendChild(waveTestBtn);
      secBg.appendChild(bgActs);

      const secStyle = makeSection('圆角、气泡与柔光', '');
      addChoiceRow(secStyle, [
        { id: 'sharp', label: '利落圆角' },
        { id: 'balanced', label: '均衡圆角' },
        { id: 'round', label: '柔和圆角' },
      ], st.radius, (v) => setPref('radius', v));
      addChoiceRow(secStyle, [
        { id: 'classic', label: '经典气泡' },
        { id: 'prism', label: '棱镜描边气泡' },
      ], st.bubbleStyle, (v) => setPref('bubbleStyle', v));
      addChoiceRow(secStyle, [
        { id: '100', label: '柔光 100%' },
        { id: '50', label: '柔光 50%' },
        { id: '0', label: '关闭柔光' },
      ], st.glow, (v) => setPref('glow', v));

      const secPet = makeSection('小鲸伙伴', '靠近跟随 · 拖动 · 双击庆祝');
      addChoiceRow(secPet, Object.entries(WHALE_SKINS).map(([id, skin]) =>
        ({ id, label:skin.label, whale:true })), st.petSkin, v => setPref('petSkin', v));
      const petActs = document.createElement('div');
      petActs.className = 'dsh-co-pill-row';
      const petToggle = document.createElement('button');
      petToggle.type = 'button';
      petToggle.className = 'dsh-co-opt-btn' + (st.pet ? ' is-on' : '');
      petToggle.textContent = (st.pet ? '✓ ' : '') + '显示小鲸';
      petToggle.onclick = () => setSubOption(STORAGE_PET, !st.pet);
      const cheerBtn = document.createElement('button');
      cheerBtn.type = 'button';
      cheerBtn.className = 'dsh-co-opt-btn';
      cheerBtn.textContent = '★ 逗一下小鲸';
      cheerBtn.onclick = () => {
        if (!liveStage) return showToast('请先开启小鲸并打开输入框');
        externalPetCheer++;
        liveStage.__coWake();
      };
      petActs.append(petToggle, cheerBtn);
      secPet.appendChild(petActs);

      const secBench = makeSection('工作台与性能', 'Alt+↑/↓ 跳轮次');
      const toggles = document.createElement('div');
      toggles.className = 'dsh-co-pill-row';
      const addToggleBtn = (label, active, fn) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'dsh-co-opt-btn' + (active ? ' is-on' : '');
        b.textContent = (active ? '✓ ' : '') + label;
        b.onclick = fn;
        toggles.appendChild(b);
      };
      addToggleBtn('新会话统计面板', st.dashboard, () => setSubOption(STORAGE_DASHBOARD, !st.dashboard));
      addToggleBtn('长代码块折叠', st.codeFold, () => setPref('codeFold', !st.codeFold));
      addToggleBtn('代码字体连字', st.codeLigatures, () => setPref('codeLigatures', !st.codeLigatures));
      addToggleBtn('紧凑侧栏', st.compactSidebar, () => setPref('compactSidebar', !st.compactSidebar));
      addToggleBtn('Alt+↑/↓ 轮次跳转', st.turnNav, () => setPref('turnNav', !st.turnNav));
      secBench.appendChild(toggles);
      addChoiceRow(secBench, [
        { id: 'balanced', label: '性能：均衡流畅' },
        { id: 'eco', label: '性能：极速省电' },
      ], st.perfMode, (v) => setPref('perfMode', v));

      dock.appendChild(body);

      const foot = document.createElement('div');
      foot.className = 'dsh-co-dock-foot';
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'dsh-co-opt-btn';
      resetBtn.textContent = '恢复默认';
      resetBtn.onclick = () => {
        writePrefs({ ...DEFAULT_PREFS });
        applyThemeAttrs();
        notifyListeners();
        showToast('已恢复 Cyber Obsidian 默认外观');
      };
      const verSpan = document.createElement('span');
      verSpan.textContent = 'Cyber Obsidian · MIT';
      foot.append(resetBtn, verSpan);
      dock.appendChild(foot);
      dock.classList.add('is-open');
      body.scrollTop = scrollTop;
    }

    function toggleStudioDock(force) {
      dockOpen = typeof force === 'boolean' ? force : !dockOpen;
      renderStudioDock();
      notifyListeners();
      return dockOpen;
    }

    /* ═══════════════════════ Theme Activation & Coordination ═══════════════════════ */
    let prevDarkAttr = null;
    let bodyAttrGuard = false;
    let domObserver = null;
    let syncTimer = 0;

    function applyThemeAttrs() {
      if (typeof document === 'undefined') return;
      const st = getState();
      appliedState = st;
      const val = st.enabled ? 'on' : 'off';
      bodyAttrGuard = true;
      try {
        if (document.documentElement) {
          document.documentElement.dataset.cyberObsidian = val;
        }
        if (document.body) {
          document.body.setAttribute('data-cyber-obsidian', val);
          document.body.setAttribute('data-co-pet', st.pet ? 'on' : 'off');
          document.body.setAttribute('data-co-dashboard', st.dashboard ? 'on' : 'off');
          document.body.setAttribute('data-co-palette', st.palette || 'obsidian');
          document.body.setAttribute('data-co-accent', st.accent || 'cobalt');
          document.body.setAttribute('data-co-radius', st.radius || 'balanced');
          document.body.setAttribute('data-co-bubble', st.bubbleStyle || 'classic');
          document.body.setAttribute('data-co-glow', String(st.glow ?? '100'));
          document.body.setAttribute('data-co-perf', st.perfMode || 'balanced');
          document.body.setAttribute('data-co-compact-sidebar', st.compactSidebar ? 'on' : 'off');
          document.body.setAttribute('data-co-ligatures', st.codeLigatures ? 'on' : 'off');
          if (st.enabled) {
            if (prevDarkAttr === null) {
              prevDarkAttr = document.body.hasAttribute('data-ds-dark-theme');
            }
            document.body.setAttribute('data-ds-dark-theme', '');
            // Coordinate with Paper Surface so the two themes never fight (even across load orders)
            try {
              if (typeof localStorage !== 'undefined') localStorage.setItem('dsh.paperSurface', 'off');
            } catch {}
            if (window.__dshPaperSurface && typeof window.__dshPaperSurface.status === 'function' && window.__dshPaperSurface.status()) {
              window.__dshPaperSurface.disable();
            } else if (document.body.getAttribute('data-paper-surface') === 'on') {
              document.body.setAttribute('data-paper-surface', 'off');
            }
          } else if (prevDarkAttr === false) {
            document.body.removeAttribute('data-ds-dark-theme');
            prevDarkAttr = null;
          }
        }
      } finally {
        bodyAttrGuard = false;
      }
      if (st.enabled) ensureBackgroundLayer();
      updateViewModeAttr(st);
      if (st.enabled) {
        startMatrixEngine();
        syncWhalePets();
        syncHeroDashboard();
        if (st.codeFold) scheduleCodeFoldScan();
      } else liveStage?.__coCleanup();
      if (dockOpen) renderStudioDock();
    }

    function setEnabled(enabled) {
      writeToggle(STORAGE_ENABLED, enabled);
      applyThemeAttrs();
      notifyListeners();
      return enabled;
    }

    function setSubOption(key, val) {
      writeToggle(key, val);
      applyThemeAttrs();
      notifyListeners();
      return val;
    }

    function setPref(key, val) {
      const next = { ...readPrefs(), [key]: val };
      writePrefs(next);
      applyThemeAttrs();
      notifyListeners();
      return val;
    }

    function scheduleDomSync() {
      if (window.__coOwner !== owner || syncTimer) return;
      syncTimer = requestAnimationFrame(() => {
        syncTimer = 0;
        updateViewModeAttr();
        const st = appliedState;
        if (!st.enabled) return;
        syncWhalePets();
        syncHeroDashboard();
        if (st.codeFold) scheduleCodeFoldScan();
      });
    }

    const onGlobalKeydown = (e) => {
      if (window.__coOwner !== owner) return;
      const isO = e.key === 'O' || e.key === 'o' || e.code === 'KeyO';
      if (isO && e.shiftKey && ((e.altKey && !e.ctrlKey && !e.metaKey) || ((e.ctrlKey || e.metaKey) && !e.altKey))) {
        e.preventDefault();
        toggleStudioDock();
        return;
      }
      if (e.key === 'Escape' && dockOpen) {
        toggleStudioDock(false);
        return;
      }
      if (e.altKey && !e.shiftKey && !e.ctrlKey && !e.metaKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        const active = document.activeElement;
        const inInput = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable);
        if (!inInput && navigateTurn(e.key === 'ArrowUp' ? -1 : 1)) {
          e.preventDefault();
        }
      }
    };
    const onComposerInput = (e) => {
      if (window.__coOwner !== owner) return;
      if (e.target && e.target.closest && e.target.closest('[data-composer-card]')) {
        const now = performance.now();
        if (now - lastComposerTypeTs > 950) liveStage?.__coWake();
        lastComposerTypeTs = now;
        composerBurstCount = (now - composerBurstStart <= FAST_TYPE_WINDOW_MS) ? composerBurstCount + 1 : 1;
        if (composerBurstCount === 1) composerBurstStart = now;
        if (composerBurstCount >= FAST_TYPE_MIN_EVENTS) {
          composerBurstCount = 0;
          taskSignal.fastType++;
          liveStage?.__coWake?.();
        }
        const hr = new Date().getHours();
        if (hr >= 23 || hr < 5) {
          taskSignal.lateNight++;
          liveStage?.__coWake?.();
        }
      }
    };

    function onStorageChange(event) {
      if (event.key == null || event.key === STORAGE_ENABLED || event.key.startsWith(STORAGE_ENABLED + '.')) {
        applyThemeAttrs();
        notifyListeners();
      }
    }

    function install() {
      if (window.__coOwner !== owner || domObserver) return;
      if (typeof document === 'undefined') return;
      let styleEl = document.getElementById(STYLE_ID);
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = STYLE_ID;
        (document.head || document.documentElement).appendChild(styleEl);
      }
      styleEl.textContent = CYBER_OBSIDIAN_CSS;
      window.addEventListener('keydown', onGlobalKeydown, true);
      window.addEventListener('storage', onStorageChange);
      document.addEventListener('input', onComposerInput, true);

      const boot = () => {
        if (window.__coOwner !== owner) return;
        applyThemeAttrs();
        if (!domObserver && typeof MutationObserver === 'function' && document.body) {
          domObserver = new MutationObserver((mutations) => {
            let needSync = false;
            for (const m of mutations) {
              if (m.type === 'attributes' && m.target === document.body && m.attributeName === 'data-paper-surface') {
                if (!bodyAttrGuard && document.body.getAttribute('data-paper-surface') === 'on' && getState().enabled) {
                  // User turned on Paper Surface -> gracefully yield Cyber Obsidian
                  writeToggle(STORAGE_ENABLED, false);
                  applyThemeAttrs();
                  notifyListeners();
                }
              } else if (m.type === 'childList') {
                const t = m.target;
                // Streaming text does not mount/unmount the composer or dashboard.
                if (needSync || !appliedState.enabled) continue;
                if (!Array.prototype.some.call(m.addedNodes, isElement) && !Array.prototype.some.call(m.removedNodes, isElement)) continue;
                if (t.closest?.('.dsh-co-pet-stage,.dsh-co-rim,#dsh-co-bg-layer,#dsh-co-studio-dock,#dsh-co-toast,.dsh-co-fold-btn,.dsh-co-dash-host')) continue;
                if (t.closest?.('[data-slot="conversation.chat.flow"]')) {
                  if (appliedState.codeFold && Array.prototype.some.call(m.addedNodes, node =>
                    node.nodeType === 1 && (node.tagName === 'PRE' || node.querySelector('pre')))) scheduleCodeFoldScan();
                  continue;
                }
                needSync = true;
              }
            }
            if (needSync) scheduleDomSync();
          });
          function isElement(node) { return node.nodeType === 1; }
          domObserver.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['data-paper-surface'],
          });
        }
      };

      if (document.body) boot();
      else document.addEventListener('DOMContentLoaded', boot, { once: true });

      if (typeof window !== 'undefined') {
        window.__dshCyberObsidian = {
          status: () => getState().enabled,
          getState,
          setPref,
          openDock: () => toggleStudioDock(true),
          closeDock: () => toggleStudioDock(false),
          toggleDock: () => toggleStudioDock(),
          enable: () => setEnabled(true),
          disable: () => setEnabled(false),
          toggle: () => setEnabled(!getState().enabled),
        };
      }
    }

    window.__coDispose = () => {
      domObserver?.disconnect();
      composerObserver?.disconnect();
      window.__dshCoStopMatrix?.();
      cancelAnimationFrame(syncTimer);
      if (foldScanTimer) clearTimeout(foldScanTimer);
      if (toastTimer) clearTimeout(toastTimer);
      window.removeEventListener('keydown', onGlobalKeydown, true);
      window.removeEventListener('storage', onStorageChange);
      document.removeEventListener('input', onComposerInput, true);
      liveStage?.__coCleanup();
      document.getElementById(DOCK_ID)?.remove();
      document.getElementById(TOAST_ID)?.remove();
      document.querySelectorAll('.dsh-co-rim').forEach(el => el.remove());
    };
    install();

    /* ═══════════════════════ Settings → General Row ═══════════════════════ */
    function CyberObsidianSettingsRow() {
      const [st, setSt] = useState(getState);
      useEffect(() => {
        stateListeners.add(setSt);
        setSt(getState());
        return () => stateListeners.delete(setSt);
      }, []);

      return h('div', { className: 'dsh-co-settings-row' },
        h('div', { className: 'dsh-co-settings-main' },
          h('div', { className: 'dsh-co-settings-text' },
            h('span', { className: 'dsh-co-settings-title' }, '暗黑矩阵极客主题（Cyber Obsidian）'),
            h('span', { className: 'dsh-co-settings-desc' }, '四套暗黑主题各有动态背景，可调整交互强度和配色。按 Ctrl+Shift+O / Alt+Shift+O 打开外观控制台，预览特效或设置小鲸、会话统计与代码折叠。')),
          h('button', {
            type: 'button',
            className: 'dsh-co-settings-btn' + (st.enabled ? ' is-on' : ''),
            'aria-pressed': st.enabled,
            onClick: () => setEnabled(!st.enabled),
          }, st.enabled ? '已开启 · 点击关闭' : '已关闭 · 点击开启')),
        st.enabled ? h('div', { className: 'dsh-co-sub-toggles' },
          h('button', {
            type: 'button',
            className: 'dsh-co-sub-chip is-on',
            onClick: () => toggleStudioDock(true),
          }, '⚙ 打开外观控制台 (Ctrl+Shift+O)'),
          h('button', {
            type: 'button',
            className: 'dsh-co-sub-chip' + (st.matrix ? ' is-on' : ''),
            onClick: () => setSubOption(STORAGE_MATRIX, !st.matrix),
          }, (st.matrix ? '✓ ' : '') + '动态背景'),
          h('button', {
            type: 'button',
            className: 'dsh-co-sub-chip' + (st.pet ? ' is-on' : ''),
            onClick: () => setSubOption(STORAGE_PET, !st.pet),
          }, (st.pet ? '✓ ' : '') + '输入框小鲸伙伴'),
          h('button', {
            type: 'button',
            className: 'dsh-co-sub-chip' + (st.dashboard ? ' is-on' : ''),
            onClick: () => setSubOption(STORAGE_DASHBOARD, !st.dashboard),
          }, (st.dashboard ? '✓ ' : '') + '新会话统计仪表盘'),
          h('button', {
            type: 'button',
            className: 'dsh-co-sub-chip' + (st.codeFold ? ' is-on' : ''),
            onClick: () => setPref('codeFold', !st.codeFold),
          }, (st.codeFold ? '✓ ' : '') + '长代码块折叠'),
          h('button', {
            type: 'button',
            className: 'dsh-co-sub-chip' + (st.perfMode === 'eco' ? ' is-on' : ''),
            onClick: () => setPref('perfMode', st.perfMode === 'eco' ? 'balanced' : 'eco'),
          }, (st.perfMode === 'eco' ? '✓ ' : '') + '极速省电模式')) : null
      );
    }

    function CyberObsidianSidebarButton({ wide }) {
      const [st, setSt] = useState(() => ({ ...getState(), dockOpen }));
      useEffect(() => {
        const sync = (next) => setSt({ ...next, dockOpen });
        stateListeners.add(sync);
        sync(getState());
        return () => stateListeners.delete(sync);
      }, []);

      return h('button', {
        type: 'button',
        className: 'dsh-co-sidebar-btn' + (wide ? '' : ' is-compact') + (st.dockOpen ? ' is-open' : ''),
        title: 'Cyber Obsidian 外观控制台 (Ctrl+Shift+O / Alt+Shift+O)',
        'aria-pressed': st.dockOpen,
        onClick: () => toggleStudioDock(),
      },
        h('svg', {
          width: 15,
          height: 15,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.9,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          style: { flex: 'none' },
          'aria-hidden': 'true',
        },
          h('circle', { cx: 12, cy: 12, r: 9 }),
          h('circle', { cx: 8.5, cy: 10, r: 1.2, fill: 'currentColor' }),
          h('circle', { cx: 12, cy: 7.5, r: 1.2, fill: 'currentColor' }),
          h('circle', { cx: 15.5, cy: 10, r: 1.2, fill: 'currentColor' }),
          h('path', { d: 'M14.5 14.5c0-1.1.9-2 2-2h1.5' })
        ),
        wide ? h('span', null, '外观控制台') : null,
        wide && st.enabled ? h('span', { className: 'dsh-co-sidebar-btn-dot', 'aria-hidden': 'true' }) : null
      );
    }

    function apply(ctx) {
      install();
      if (ctx.slots && typeof ctx.slots.inject === 'function') {
        ctx.slots.inject('conversation.input.right',()=>ctx.slots.register({
          name:'conversation.input.right',id:'cyber-whale-task',order:48
        },TaskWatcher));
        ctx.slots.inject('sidebar.footer.action', () =>
          ctx.slots.register({
            name: 'sidebar.footer.action',
            id: 'cyber-obsidian-studio',
            order: 80,
            inject: () => ({}),
          }, CyberObsidianSidebarButton)
        );
        ctx.slots.inject('settings.general.item', () =>
          ctx.slots.register({
            name: 'settings.general.item',
            id: 'cyber-obsidian-theme',
            order: 11,
            inject: () => ({}),
          }, CyberObsidianSettingsRow)
        );
      }
    }

    return { apply, inject };
  },
});
