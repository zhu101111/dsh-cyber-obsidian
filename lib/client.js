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
      bgStyle: 'prism',          // prism | ocean | ember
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
  backdrop-filter: blur(12px) saturate(120%) !important;
  -webkit-backdrop-filter: blur(12px) saturate(120%) !important;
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
  inset: 0;
  pointer-events: none;
  opacity: var(--co-rim-spot, 0);
  background: radial-gradient(210px circle at var(--co-mx, 50%) var(--co-my, 50%), rgba(224, 242, 254, 0.95), rgba(96, 165, 250, 0.52) 42%, transparent 74%);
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
  cursor: grab; touch-action: none; transform-origin: 50% 95.238095%;
  -webkit-app-region: no-drag;
  user-select: none;
  will-change: transform;
  contain: layout style;
}
.dsh-co-whale-canvas{
  width: 40px;
  height: 36px;
  image-rendering: auto;
  display: block;
}
.dsh-co-whale-bubble{
  position: absolute;
  bottom: 40px;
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
  backdrop-filter: blur(18px) saturate(125%);
  -webkit-backdrop-filter: blur(18px) saturate(125%);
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
.dsh-co-kpi-grid{
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 12px;
}
.dsh-co-kpi{
  background: rgba(255, 255, 255, 0.032);
  border: 1px solid rgba(255, 255, 255, 0.065);
  border-radius: 10px;
  padding: 9px 11px;
  min-width: 0;
  transition: border-color 150ms ease, background 150ms ease;
}
.dsh-co-kpi:hover{
  border-color: rgba(56, 189, 248, 0.28);
  background: rgba(255, 255, 255, 0.05);
}
.dsh-co-kpi-label{
  font-size: 11px;
  color: #7d889d;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dsh-co-kpi-val{
  font-size: 18px;
  font-weight: 700;
  color: #f3f6fc;
  line-height: 1.25;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dsh-co-kpi-val.is-compact{
  font-size: 14px;
  line-height: 1.45;
}
.dsh-co-kpi-sub{
  margin-top: 3px;
  font-size: 10.5px;
  color: #6d788d;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-variant-numeric: tabular-nums;
}

/* GitHub-style Blue Heatmap */
.dsh-co-heat-box{
  background: rgba(255, 255, 255, 0.024);
  border: 1px solid rgba(255, 255, 255, 0.055);
  border-radius: 10px;
  padding: 10px 12px;
  position: relative;
}
.dsh-co-heat-head{
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 11px;
  color: #8490a6;
}
.dsh-co-heat-legend{
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  color: #6f7a90;
}
.dsh-co-heat-grid{
  display: grid;
  grid-template-rows: repeat(7, 11px);
  grid-auto-flow: column;
  grid-auto-columns: 11px;
  gap: 3px;
  overflow-x: auto;
  padding-bottom: 2px;
}
.dsh-co-heat-cell{
  width: 11px;
  height: 11px;
  border-radius: 2.5px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.03);
  transition: transform 100ms ease, border-color 100ms ease;
}
.dsh-co-heat-cell:hover{
  transform: scale(1.22);
  border-color: rgba(186, 230, 253, 0.85);
}
.dsh-co-heat-cell[data-lv="1"]{ background: #122c57; }
.dsh-co-heat-cell[data-lv="2"]{ background: #1d4ed8; }
.dsh-co-heat-cell[data-lv="3"]{ background: #3b82f6; }
.dsh-co-heat-cell[data-lv="4"]{ background: #38bdf8; box-shadow: 0 0 6px rgba(56, 189, 248, 0.45); }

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
.dsh-co-heat-grid{grid-auto-columns:minmax(9px,1fr)}
.dsh-co-heat-grid .dsh-co-heat-cell{width:100%}
@keyframes co-enter{from{opacity:0;transform:translateY(14px);filter:blur(5px)}to{opacity:1;transform:none;filter:none}}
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
    let matrixRaf = 0;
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
    let wakeMatrixLoop = null;
    let triggerPrismWave = null;
    function updateViewModeAttr() {
      const layer = document.getElementById(BG_LAYER_ID);
      if (!layer) return;
      const st = getState();
      const matAttr = st.matrix ? 'on' : 'off';
      if (layer.getAttribute('data-matrix') !== matAttr) layer.setAttribute('data-matrix', matAttr);
      const chatBgAttr = st.chatBg || 'aura';
      if (layer.getAttribute('data-chat-bg') !== chatBgAttr) layer.setAttribute('data-chat-bg', chatBgAttr);
      const hero = document.querySelector('[class*="_composerHero"]') || document.querySelector('[class*="_fishHitbox"]');
      const isHero = !!hero;
      if (hero !== heroNode) {
        heroNode = hero;
      }
      const viewAttr = isHero ? 'hero' : 'chat';
      if (layer.getAttribute('data-view') !== viewAttr) layer.setAttribute('data-view', viewAttr);
      if (document.body && document.body.getAttribute('data-co-view') !== viewAttr) {
        document.body.setAttribute('data-co-view', viewAttr);
      }
      const shouldRun = st.enabled && st.matrix && (isHero || chatBgAttr !== 'off');
      if (shouldRun) wakeMatrixLoop?.();
    }

    // Spectrum palettes for slope-driven prism dispersion (100% original math LUTs)
    const WAVE_SPECTRUMS = {
      prism: [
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
      const cellW = 8;
      const cellH = 14;
      const quiet = matchMedia('(prefers-reduced-motion: reduce)');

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
      let viewW = 1, viewH = 1;
      let lastFrame = 0;
      let lastStepTs = 0;
      let lastMoveX = -9999, lastMoveY = -9999, lastMoveTs = 0;
      let nextIdleDrop = 0;
      let cleared = false;
      let lastRimCard = null;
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

      function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        viewW = Math.max(1, window.innerWidth);
        viewH = Math.max(1, window.innerHeight);
        canvas.width = Math.floor(viewW * dpr);
        canvas.height = Math.floor(viewH * dpr);
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx2d.imageSmoothingEnabled = true;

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
        ink.clearRect(0, 0, viewW, viewH);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            ink.fillText(MATRIX_GLYPHS[(Math.random() * MATRIX_GLYPHS.length) | 0], c * cellW, r * cellH);
          }
        }
        lastRimRectTs = 0;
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
        const stops = WAVE_SPECTRUMS[st.bgStyle] || WAVE_SPECTRUMS.prism;
        const vivid = st.bgVisibility === 'vivid';
        // Smooth, restrained auto-dimmer (floor 0.62, single-stage scaling — no harsh step or dark drop)
        const excessLoad = Math.max(0, injectLoad - 1.2);
        const excessEnergy = Math.max(0, avgWaveEnergy - 0.15);
        const autoDim = Math.max(0.62, 1 / (1 + excessLoad * 0.18 + excessEnergy * 0.95));
        const baseAlpha = isHero ? (vivid ? 0.085 : 0.016) : (vivid ? 0.040 : 0.008);
        const waveGain = (isHero ? (vivid ? 1.32 : 1.12) : (vivid ? 0.84 : 0.62)) * autoDim;
        const alphaCap = 0.84;
        const invW = 1 / W, invH = 1 / H;
        const ptrGX = pointerActive ? (pointerX / viewW) * W : -999;
        const ptrGY = pointerActive ? (pointerY / viewH) * H : -999;

        for (let y = 0; y < H; y++) {
          const row = y * W;
          const yn = y * invH;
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
              0.28 * Math.sin(xn * 5.2 + t * 0.28 + Math.cos(yn * 3.8 - t * 0.19)) +
              0.22 * Math.cos(yn * 4.7 - t * 0.23 + xn * 2.4);

            let ptrBoost = 0;
            if (ptrGX > -500) {
              const pdx = x - ptrGX, pdy = y - ptrGY;
              const pd2 = pdx * pdx + pdy * pdy;
              if (pd2 < 68) ptrBoost = Math.exp(-pd2 * 0.06) * (isHero ? 0.10 : 0.05) * autoDim;
            }

            // Flowing caustic web breaks uniform circular rings into liquid prismatic filaments
            const cWeb =
              0.68 +
              0.24 * Math.sin(causticA[idx] + t * 0.85 + h * 2.2) +
              0.18 * Math.cos(causticB[idx] - t * 0.65 - gx * 2.6);
            const filament = Math.max(0.28, Math.min(1.28, cWeb));

            const rawEnergy = Math.max(0, slope * 2.95 + amp * 1.15 - 0.065);
            const waveSignal = rawEnergy > 0 ? Math.min(1.18, Math.pow(rawEnergy, 0.84) * waveGain * filament) : 0;
            const alphaF = Math.min(alphaCap, baseAlpha * (0.4 + cloud * 1.0) + ptrBoost + waveSignal * 0.90);

            if (alphaF < 0.006) {
              fieldU32[idx] = 0;
              continue;
            }

            // Dual-edge chromatic split: leading crest (h > 0) vs trailing trough (h < 0) split into complementary prism hues
            const angle = (gx !== 0 || gy !== 0) ? (Math.atan2(gy, gx) / (Math.PI * 2)) : 0;
            const polarityShift = h >= 0 ? 0.0 : 0.34;
            const specU = angle * 0.85 + polarityShift + amp * 0.58 + (cWeb - 0.68) * 0.45 + t * 0.075;
            const rgb = sampleSpectrum(stops, specU);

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

      function drawHorizonAura(t, st, isHero, nowTs) {
        if (st.glow === '0' || st.perfMode === 'eco') return;
        const glowScale = st.glow === '50' ? 0.5 : 1.0;
        const celebrateRatio = auraCelebrateUntil > nowTs ? Math.min(1, (auraCelebrateUntil - nowTs) / 1800) : 0;
        const busy = chatBusyHint || taskSignal.phase === 'running';
        // Deep restrained horizon glow: subtle atmosphere at bottom edge, never washes out canvas
        const baseIntensity = (isHero ? 0.52 : (busy ? 0.44 : 0.22)) * glowScale;

        const bloom = (x, y, rx, ry, color, alpha) => {
          if (alpha <= 0.004) return;
          ctx2d.save();
          ctx2d.translate(x, y);
          ctx2d.scale(rx, ry);
          const g = ctx2d.createRadialGradient(0, 0, 0, 0, 0, 1);
          g.addColorStop(0, `rgba(${color},${alpha.toFixed(3)})`);
          g.addColorStop(0.55, `rgba(${color},${(alpha * 0.32).toFixed(3)})`);
          g.addColorStop(1, `rgba(${color},0)`);
          ctx2d.fillStyle = g;
          ctx2d.fillRect(-1, -1, 2, 2);
          ctx2d.restore();
        };

        const speed = busy ? 1.25 : 0.58;
        const tt = t * speed;
        const pal = st.bgStyle || 'prism';

        if (celebrateRatio > 0) {
          bloom(viewW * 0.52, viewH * 1.03, viewW * 0.48, viewH * 0.30, '251,191,36', 0.22 * celebrateRatio * glowScale);
          bloom(viewW * 0.48, viewH * 1.04, viewW * 0.36, viewH * 0.24, '244,114,182', 0.15 * celebrateRatio * glowScale);
        }

        if (pal === 'ember') {
          bloom(viewW * (0.54 + 0.16 * Math.sin(tt * 0.52)), viewH * 1.06, viewW * 0.48, viewH * (isHero ? 0.34 : 0.24), '249,115,22', 0.26 * baseIntensity);
          bloom(viewW * (0.40 + 0.18 * Math.cos(tt * 0.68)), viewH * 1.07, viewW * 0.32, viewH * (isHero ? 0.28 : 0.19), '244,114,182', 0.18 * baseIntensity);
        } else if (pal === 'ocean') {
          bloom(viewW * (0.56 + 0.17 * Math.sin(tt * 0.48)), viewH * 1.06, viewW * 0.50, viewH * (isHero ? 0.36 : 0.24), '37,99,235', 0.30 * baseIntensity);
          bloom(viewW * (0.42 + 0.18 * Math.cos(tt * 0.66)), viewH * 1.07, viewW * 0.34, viewH * (isHero ? 0.28 : 0.19), '34,211,238', 0.22 * baseIntensity);
        } else {
          bloom(viewW * (0.56 + 0.18 * Math.sin(tt * 0.50)), viewH * 1.06, viewW * 0.50, viewH * (isHero ? 0.36 : 0.24), busy ? '56,189,248' : '45,112,235', 0.30 * baseIntensity);
          bloom(viewW * (0.38 + 0.18 * Math.cos(tt * 0.66)), viewH * 1.07, viewW * 0.34, viewH * (isHero ? 0.28 : 0.19), busy ? '168,85,247' : '48,195,208', 0.22 * baseIntensity);
          bloom(viewW * (0.68 + 0.14 * Math.sin(tt * 0.41 + 1.4)), viewH * 1.08, viewW * 0.26, viewH * (isHero ? 0.22 : 0.15), busy ? '244,114,182' : '249,138,76', 0.14 * baseIntensity);
        }
      }

      function updateComposerRimSpot(clientX, clientY, active) {
        const card = liveStage?.anchor || document.querySelector('[data-composer-card]');
        if (!card || !card.isConnected) return;
        const rim = card.querySelector(':scope > .dsh-co-rim');
        if (!rim) return;
        if (!active) {
          rim.style.setProperty('--co-rim-spot', '0');
          return;
        }
        const now = performance.now();
        if (card !== lastRimCard || !lastRimRect || now - lastRimRectTs > 400) {
          lastRimCard = card;
          lastRimRect = card.getBoundingClientRect();
          lastRimRectTs = now;
        }
        const r = lastRimRect;
        const dx = clientX < r.left ? r.left - clientX : (clientX > r.right ? clientX - r.right : 0);
        const dy = clientY < r.top ? r.top - clientY : (clientY > r.bottom ? clientY - r.bottom : 0);
        const dist = Math.hypot(dx, dy);
        if (dist < 220) {
          const spot = Math.max(0, 1 - dist / 220).toFixed(2);
          rim.style.setProperty('--co-mx', (clientX - r.left).toFixed(0) + 'px');
          rim.style.setProperty('--co-my', (clientY - r.top).toFixed(0) + 'px');
          rim.style.setProperty('--co-rim-spot', spot);
        } else {
          rim.style.setProperty('--co-rim-spot', '0');
        }
      }

      resize();
      const onResize = () => resize();

      function spawnClickBurst(cx, cy, isHero) {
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
        scheduleMatrix();
      }

      const onClick = (event) => {
        if (quiet.matches || event.button !== 0 || !event.detail) return;
        const st = getState();
        if (!st.enabled || !st.matrix) return;
        const isHero = !!heroNode?.isConnected;
        if (!isHero && st.chatBg !== 'ripple') return;
        if (event.target.closest?.('button,a,input,textarea,select,[contenteditable],[role="button"],[data-composer-card],.dsh-co-dash-host,.dsh-co-pet-stage,#dsh-co-studio-dock,aside,nav')) return;
        spawnClickBurst(event.clientX, event.clientY, isHero);
      };

      const onMove = (e) => {
        pointerX = e.clientX;
        pointerY = e.clientY;
        pointerActive = true;
        const st = getState();
        if (!st.enabled) return;
        if (st.perfMode !== 'eco') updateComposerRimSpot(e.clientX, e.clientY, true);
        if (!st.matrix || quiet.matches) return;
        const isHero = !!heroNode?.isConnected;
        if (!isHero && st.chatBg !== 'ripple') return;
        // Skip injecting wake waves when hovering over left/right sidebars or studio dock
        if (e.target?.closest?.('aside, .dshDesktopSidebarSurface, #dsh-co-studio-dock')) return;

        const now = performance.now();
        if (lastMoveX > -5000 && now - lastMoveTs >= 28 && now - lastMoveTs < 180) {
          const dist = Math.hypot(e.clientX - lastMoveX, e.clientY - lastMoveY);
          if (dist >= 18) {
            // Single compact, delicate wake ripple on pointer glide (never stacks big waves)
            const strength = Math.min(0.38, 0.12 + dist * 0.0032) * (isHero ? 1.0 : 0.45);
            injectDrop(e.clientX, e.clientY, 1.15, strength, false);
            scheduleMatrix();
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
        pointerActive = false;
        lastMoveX = -9999;
        lastMoveY = -9999;
        updateComposerRimSpot(0, 0, false);
      };

      window.addEventListener('resize', onResize, { passive: true });
      window.addEventListener('click', onClick, { capture: true, passive: true });
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerleave', onLeave, { passive: true });

      function scheduleMatrix() {
        if (!matrixRunning || matrixRaf) return;
        matrixRaf = requestAnimationFrame(tick);
      }
      wakeMatrixLoop = scheduleMatrix;
      triggerPrismWave = (x, y, strength = 2.5) => {
        injectDrop(x ?? viewW * 0.5, y ?? viewH * 0.55, 3.0, strength, true);
        scheduleMatrix();
      };
      const onVis = () => {
        if (!document.hidden) scheduleMatrix();
      };
      document.addEventListener('visibilitychange', onVis);

      function tick(ts) {
        matrixRaf = 0;
        if (!matrixRunning || document.hidden) return;
        const st = getState();
        if (!st.enabled || !st.matrix) return;

        const isHero = !!heroNode?.isConnected;
        const chatMode = st.chatBg || 'aura';
        if (!isHero && chatMode === 'off') {
          if (!cleared) {
            ctx2d.clearRect(0, 0, viewW, viewH);
            cleared = true;
          }
          return;
        }

        const wantWave = isHero || chatMode === 'ripple';
        const activeWave = wantWave && (waveEnergy > 0.012 || pendingEchoes.length > 0);
        const busy = chatBusyHint || taskSignal.phase === 'running';
        const celebrating = auraCelebrateUntil > ts;

        // Adaptive frame pacing: silky 60fps during active ripples, gentle 24-30fps ambient drift, ultra-low eco mode
        const frameGap = st.perfMode === 'eco'
          ? (activeWave ? 33 : 220)
          : (activeWave || celebrating ? 16 : (isHero ? 32 : (busy ? 32 : 45)));

        scheduleMatrix();
        if (ts - lastFrame < frameGap) return;
        lastFrame = ts;
        cleared = false;

        const t = quiet.matches ? 0 : ts * 0.001;
        decayInjectLoad(ts);
        ctx2d.clearRect(0, 0, viewW, viewH);

        if (wantWave && !quiet.matches) {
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
          // Step discrete wave equation smoothly at 60Hz cadence
          if (waveEnergy > 0.004) {
            if (!lastStepTs || ts - lastStepTs >= 16) {
              const subSteps = lastStepTs ? Math.min(2, Math.max(1, Math.floor((ts - lastStepTs) / 16))) : 1;
              for (let s = 0; s < subSteps; s++) stepWavePhysics();
              lastStepTs = ts;
            }
          } else {
            lastStepTs = ts;
          }

          // Subtle living glyph shimmer (20 cells/frame = <0.04ms)
          if (st.perfMode !== 'eco') shimmerGlyphs(activeWave ? 24 : 10);

          renderLightField(t, st, isHero);
          ctx2d.drawImage(fieldCanvas, 0, 0, viewW, viewH);
          ctx2d.globalCompositeOperation = 'destination-in';
          ctx2d.drawImage(letters, 0, 0, viewW, viewH);
          ctx2d.globalCompositeOperation = 'destination-over';
          drawHorizonAura(t, st, isHero, ts);
          ctx2d.globalCompositeOperation = 'source-over';
        } else {
          // Chat semantic horizon aura only (zero glyph mask work, ultra-low GPU!)
          drawHorizonAura(t, st, false, ts);
        }
      }

      scheduleMatrix();
      window.__dshCoStopMatrix = () => {
        matrixRunning = false;
        wakeMatrixLoop = null;
        triggerPrismWave = null;
        if (matrixRaf) cancelAnimationFrame(matrixRaf);
        matrixRaf = 0;
        document.removeEventListener('visibilitychange', onVis);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('click', onClick, true);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerleave', onLeave);
        pendingEchoes.length = 0;
      };
    }

    /* ═══════════════════ DeepSeek Pixel Whale Companion ═══════════════════ */
    // Pixel whale with a forked tail, two upright eyes and four articulated feet.
    const whaleBody = [
      '....LLLLLLLL.........',
      '..LLHHHHHHHHLL.......',
      '.LHHBBBBBBBBBBL......',
      '.LBBBBBBBBBBBBBL.....',
      'LBBBBBBBBBBBBBBL.....',
      'LBBBBBBBBBBBBBBB.....',
      'LBBEEBBBBBEEBBBB.....',
      'LBBEEBBBBBEEBBBBB....',
      'BBBEEBBBBBEEBBBBB....',
      'BBPPBBBBBBBPPBBBD....',
      '.BWWWWWWWWWWBBBD.....',
      '..WWWWWWWWWWWWD......',
      '....CCCCCCCCD........',
    ];
    const WHALE_SKINS = {
      deepseek: {
        H:'#abcfff', L:'#739dff', B:'#4d6bfe', D:'#304bd0', E:'#0c163c',
        W:'#f6fbff', C:'#bedfff', P:'#ffafa1', Y:'#ffd26b',
      },
      aurora: {
        H:'#cffafe', L:'#67e8f9', B:'#06b6d4', D:'#0e7490', E:'#082f49',
        W:'#f0fdff', C:'#a5f3fc', P:'#f9a8d4', Y:'#fde047',
      },
      amber: {
        H:'#fef08a', L:'#fcd34d', B:'#f59e0b', D:'#b45309', E:'#451a03',
        W:'#fffbeb', C:'#fde68a', P:'#fda4af', Y:'#38bdf8',
      },
      phantom: {
        H:'#e9d5ff', L:'#c084fc', B:'#7c3aed', D:'#4c1d95', E:'#1e1b4b',
        W:'#faf5ff', C:'#ddd6fe', P:'#f472b6', Y:'#38bdf8',
      },
    };
    function getWhaleInk() {
      const skin = readPrefs().petSkin || 'deepseek';
      return WHALE_SKINS[skin] || WHALE_SKINS.deepseek;
    }
    const WHALE_CHEERS = ['灵感 +1！', '一起冲！', '摸摸头~', '状态拉满！', '代码零 Bug！', '思路清晰！'];
    let bodySprite;
    let bodySpriteSkin = '';
    let lastComposerTypeTs = 0;
    let externalPetCheer = 0;
    function drawWhaleFrame(canvas, pose, facingRight, droplets) {
      const whaleInk = getWhaleInk();
      const skinName = readPrefs().petSkin || 'deepseek';
      const ctx=canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.save();
      ctx.setTransform(facingRight ? -4 : 4,0,0,4,facingRight ? 136 : 40,0);
      function box(color,x,y,w=1,h=1) {
        ctx.fillStyle=whaleInk[color];
        ctx.fillRect(x,y,w,h);
      }
      const {step,blink,tail,sleep,air,work,time,reaction,party,partyKind,typing}=pose;
      if (!air) {
        ctx.fillStyle='rgba(77, 107, 254, 0.28)';
        ctx.fillRect(2, 19.6, 17, 1.4);
      }
      const kind=Math.floor(work/3), variant=work%3;
      const t=time, wave=Math.sin(t*8), tap=Math.sin(t*19);
      const working=work>=0;
      const nod=working ? .7*Math.sin(t*6) : typing ? .55*Math.sin(t*14) : 0;
      const top=4+(sleep?2:0)-step*step+nod;
      const lean=working ? -1+wave : air ? wave : step;
      const happy=party || reaction===0 || reaction===2;
      function line(x,y,u,v,color,w=1) {
        const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)));
        for(let i=0;i<=n;i++) box(color,x+(u-x)*i/n,y+(v-y)*i/n,w,w);
      }
      function fin(x,y,u,v,bend) {
        const mid=(x+u)/2, elbow=(y+v)/2+bend;
        line(x,y,mid,elbow,'D',2);
        line(mid,elbow,u,v,'L',2);
        box('H',u,v,2);
      }
      for (let i=0;i<4;i++) {
        const kick=air?1.5+1.5*Math.sin(t*19+i*2):Math.max(0,i%2?-step:step);
        const x=4+i*3, toe=x+(air?2*Math.sin(t*15+i):kick*step);
        line(x,top+11,toe,18-kick,'D',2);
        box('L',toe,19-kick,2);
      }
      ctx.save();
      ctx.translate(lean,0);
      const tip=top+2+tail;
      line(15,top+7,18,top+7,'D',3);
      line(16,top+6,19,top+5,'B',3);
      line(19,top+6,19+tail,tip+1,'B',2);
      line(19+tail,tip+1,16+tail,tip-1,'B',2);
      line(20+tail,tip+1,22+tail,tip-2,'L',2);
      // Rasterize solid pixel blocks once per skin to avoid seams at fractional positions.
      if (!bodySprite || bodySpriteSkin !== skinName) {
        bodySprite=document.createElement('canvas');
        bodySprite.width=84;
        bodySprite.height=52;
        const ink=bodySprite.getContext('2d');
        whaleBody.forEach((row,r)=>[...row].forEach((pixel,c)=>{
          if(pixel==='.')return;
          ink.fillStyle=whaleInk[pixel==='E'?'B':pixel];
          ink.fillRect(4*c,4*r,4,4);
        }));
        bodySpriteSkin = skinName;
      }
      ctx.drawImage(bodySprite,1,top,21,13);
      for(const x of [4,11]) {
        const eye=x-(working?1:0), y=top+6+(working?1:0);
        if(happy) {
          box('E',eye-1,y+1); box('E',eye,y); box('E',eye+1,y+1);
        } else if(blink) box('E',eye-1,y+2,3);
        else box('E',eye,y,2,working?2:3);
      }
      ctx.restore();
      const armY=top+9;
      if (kind===0) {
        // Notebook, moving nib, and the other flipper steadying the page.
        box('D',-8,17,14,3);box('W',-8,16,14,3);box('C',-2,16,1,3);
        const stroke=(t/1.2)%1;
        const nib=-6+5*Math.min(stroke/.85,(1-stroke)/.15);
        const up=stroke>.85?2*Math.sin((stroke-.85)*Math.PI/.15):variant===1?0:1+tap;
        line(-7,17,nib,17,'L');
        if(variant===2){line(-6,16,-5,17,'D');line(-5,17,-3,15,'D');}
        const px=variant===2?-5+wave*2:nib;
        const py=variant===2?15-wave*wave*2:16-up;
        line(px,py,px+4,py-7,'Y',2);
        box('P',px+4,py-8,2,2);box('E',px,py+1);
        fin(3+lean,armY,px+2,py-4,1);
        fin(13+lean,armY,4,15,1);
      } else if(kind===1) {
        // The laptop stays planted while the flippers alternate.
        const reading=variant===2 ? Math.max(0,Math.min(1,(t%2.4-1.2)*6,(2.4-t%2.4)*6)) : 0;
        box('E',-9,7,9,10);box('L',-8,8,7,8);box('D',-7,9,5,6);
        for(let i=0;i<3;i++) box(i===1?'Y':'C',-7,10+2*i,1+(i+Math.floor(t*5))%5);
        box('D',-8,18,17,2);box('C',-8,17,17);
        for(let k=0;k<5;k++) box('H',-1+k*2,16);
        const press=variant===1?Math.sin(t*10):tap;
        fin(2+lean,armY,2*reading,14+press*(1-reading)-reading,-1);
        fin(13+lean,armY,variant===1?7:5,14-press*(variant===1?2:1)*(1-reading)-2*reading,1);
      } else if(kind===2) {
        box('C',-8,10,10,10);box('W',-8,9,10,10);
        for(let i=0;i<4;i++) box('L',-7,10+i*2,7-i);
        const mx=-4+(variant===1?1:3)*Math.sin(t*4);
        const my=variant===1?11.5-1.5*Math.cos(t*Math.PI):11+wave;
        const r=variant===2?4:3;
        line(mx+2,my+2,mx+5,my+5,'Y',2);
        for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
          const d=i*i+j*j;
          if(d<=r*r+1)box(d>(r-1)**2?'D':'C',mx+i,my+j);
        }
        box('W',mx-1,my-1,2);
        fin(3+lean,armY,mx+4,my+4,0);
        fin(13+lean,armY,4,15,1);
      } else {
        const raised=party || air || reaction>=0;
        const swing=3*wave;
        const move=party ? [0,2,1][partyKind] : reaction;
        const leftY=move===0 ? 7+swing : move===1 ? 10-swing : move===2 ? 6 : raised ? 8+swing : armY+1;
        const rightY=move===0 ? 7+swing : move===1 ? 10+swing : move===2 ? 12 : raised ? 8-swing : armY+1;
        fin(2+lean,armY,raised?-1:1,leftY,raised?-1:0);
        fin(14+lean,armY,raised?19:16,rightY,raised?-1:0);
        if(party) for(let i=0;i<14;i++){
          const f=(t*.85+i*.277)%1;
          const x=10+(i%2?1:-1)*(5+f*(8+i%7));
          const y=3+14*f*f-6*f;
          box(['P','Y','C','L'][i%4],x,y,1,1+i%2);
        }
      }
      ctx.restore();
      for (const d of droplets) {
        ctx.fillStyle=d.color;
        ctx.globalAlpha=Math.max(0,d.life);
        ctx.fillRect(40+Math.round(d.x*2.4),Math.round(d.y*2.4),4,4);
      }
      ctx.globalAlpha=1;
    }

    const taskSignal={phase:null, celebrate:0};
    function TaskWatcher({sessionId,useProjection}) {
      const status=useProjection?.('cyberWhaleTask');
      const last=useRef(null);
      useEffect(()=>{
        const prev=last.current;
        if (prev && sessionId && prev.id===sessionId && prev.phase==='running' &&
            status?.phase==='completed' && status.seq>prev.seq) {
          taskSignal.celebrate++;
          auraCelebrateUntil = performance.now() + 1850;
          triggerPrismWave?.(window.innerWidth * 0.52, window.innerHeight * 0.78, 2.4);
        }
        taskSignal.phase=status?.phase??null;
        last.current={id:sessionId,phase:status?.phase,seq:status?.seq};
        return ()=>{taskSignal.phase=null;};
      },[sessionId,status?.phase,status?.seq]);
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
      if (liveStage?.isConnected && liveStage.anchor === card) return;
      liveStage?.remove();
      const stage = document.createElement('div');
      stage.className = PET_STAGE_CLASS;
      stage.setAttribute('aria-hidden', 'true');

      stage.dataset.coLive = '1';
      stage.anchor = card;
      liveStage = stage;
      document.body.appendChild(stage);
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      const updatePet = makePet();
      let last = 0, busy = false, nextCheck = 0;
      let cachedRect = null, rectDirty = true, nextRectSync = 0;
      let stageLeft = NaN, stageTop = NaN, stageWidth = NaN, stageVis = '';
      const markRectDirty = () => { rectDirty = true; };
      let cardRO = null;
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
        const top = Math.round(r.top - 62);
        const vis = r.width && r.height ? 'visible' : 'hidden';
        if (force || left !== stageLeft) { stage.style.left = left + 'px'; stageLeft = left; }
        if (force || width !== stageWidth) { stage.style.width = width + 'px'; stageWidth = width; }
        if (force || top !== stageTop) { stage.style.top = top + 'px'; stageTop = top; }
        if (force || vis !== stageVis) { stage.style.visibility = vis; stageVis = vis; }
        rectDirty = false;
        return r;
      }
      syncStageRect(true);
      function makePet() {
        const wrap = document.createElement('div');
        wrap.className = 'dsh-co-whale-wrap';
        wrap.title = '拖动小鲸 · 点击随机互动';
        const canvas = document.createElement('canvas');
        canvas.className = 'dsh-co-whale-canvas';
        canvas.width = 176;
        canvas.style.cssText='position:absolute;left:-16.667px;top:0;width:73.334px;pointer-events:none';
        canvas.height = 84;

        const sign = document.createElement('span');
        sign.style.cssText = 'position:absolute;top:-9px;left:18px;color:#dae5ff;font:bold 13px monospace;pointer-events:none';
        const bubble = document.createElement('span');
        bubble.className = 'dsh-co-whale-bubble';
        wrap.append(canvas, sign, bubble);
        stage.appendChild(wrap);
        let x = null, y = 0, vy = 0, dir = -1, drag = null;
        let rest = 4, walk = 0, landing = 0, curious = 0, spout = 0;
        let frame = 0, prev = null, lastDrawTs = 0, heart = 0, attention = 0;
        let bubbleTimer = 0, seenCheer = externalPetCheer;
        let prevSignColor = '#dae5ff', prevSignTransform = '', prevWrapTransform = '';
        const pickWork=picker(9,3), pickTap=picker(4), pickParty=picker(3);
        let work=-1, workLeft=0, reaction=-1, party=0, partyKind=0;
        let seen=taskSignal.celebrate;
        const drops = [];
        let flight = null;
        function sayBubble(text) {
          bubble.textContent = text;
          bubble.classList.add('is-visible');
          if (bubbleTimer) clearTimeout(bubbleTimer);
          bubbleTimer = setTimeout(() => { bubble.classList.remove('is-visible'); bubbleTimer = 0; }, 1650);
        }
        function applyWrapTransform(tr) {
          if (tr !== prevWrapTransform) {
            wrap.style.transform = tr;
            prevWrapTransform = tr;
          }
        }
        function moveNow() {
          applyWrapTransform('translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) scale(1.16)');
        }
        function spray(rainbow = false) {
          spout = .48;
          const colors = rainbow ? ['#38bdf8','#f472b6','#fbbf24','#a78bfa','#34d399'] : ['#38bdf8','#bae6fd'];
          const count = rainbow ? 14 : 8;
          for (let i = 0; i < count; i++)
            drops.push({x:dir>0?26:14,y:8,vx:(Math.random()-.5)*(rainbow?1.9:1.3),vy:-.72-Math.random()*(rainbow?.62:.45),
              life:1,color:colors[i % colors.length]});
        }
        function triggerCheer() {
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
          if (drag || e.button !== 0 || !e.isPrimary) return;
          e.preventDefault();
          e.stopPropagation();
          wrap.setPointerCapture(e.pointerId);
          syncStageRect(true);
          const box = stage.getBoundingClientRect();
          const lim = computeDragBounds();
          flight = null;
          drag = {id:e.pointerId, sx:e.clientX, sy:e.clientY, moved:false,
            boxLeft:box.left, boxBottom:box.bottom, stageW:stageWidth || Math.max(40, box.width),
            minX:lim.minX, maxX:lim.maxX, minY:lim.minY, maxY:lim.maxY,
            ox:x+box.left-e.clientX, oy:y+box.bottom-e.clientY,
            prev:e.clientX, at:e.timeStamp, vx:0};
          wrap.style.cursor = 'grabbing';
          vy = landing = curious = walk = party = heart = 0;
        };
        wrap.onpointermove = e => {
          if (drag?.id !== e.pointerId) return;
          if (!drag.moved && Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<4) return;
          drag.moved = true;
          const dx = e.clientX-drag.prev;
          if (dx) dir = Math.sign(dx);
          drag.vx = Math.max(-800,Math.min(800,dx*1000/Math.max(4,e.timeStamp-drag.at)));
          drag.prev=e.clientX;
          drag.at=e.timeStamp;
          x = Math.max(drag.minX,Math.min(drag.maxX,e.clientX+drag.ox))-drag.boxLeft;
          y = Math.max(drag.minY,Math.min(drag.maxY,e.clientY+drag.oy))-drag.boxBottom;
          moveNow();
        };
        function release(e) {
          if (drag?.id !== e.pointerId) return;
          if (!drag.moved && e.type === 'pointerup') {
            reaction=pickTap();
            heart=1.12;
            vy = reduced.matches ? 0 : [-355,-245,-305,-410][reaction];
            if (reaction===0 || reaction===3) spray();
          } else {
            const speed = e.timeStamp-drag.at < 90 ? drag.vx : 0;
            const end = Math.max(0, Math.min((drag.stageW || stageWidth || 40)-40,x+speed*.12));
            flight = {x,y,end,showQuestion:drag.moved && e.type==='pointerup',elapsed:0,duration:reduced.matches ? .001 : Math.min(.65,.18+Math.hypot(x-end,y)/1300)};
          }
          drag = null;
          rest = 3;
          wrap.style.cursor = 'grab';
        }
        wrap.onpointerup = wrap.onpointercancel = wrap.onlostpointercapture = release;
        wrap.ondblclick = e => {
          e.stopPropagation();
          if (!drag && !flight) triggerCheer();
        };
        wrap.onclick = e => e.stopPropagation();
        return function update(dt, width, left, floor, ts) {
          const still = reduced.matches;
          const eco = readPrefs().perfMode === 'eco';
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
              party=2.15; partyKind=pickParty();
              walk=heart=curious=landing=0;
              rest=3;
              if(!still) {vy=-360; spray();}
            }
          }
          if (busy && taskSignal.phase==='running') party=0;
          const before=party;
          party=Math.max(0,party-dt);
          if (!still && !drag && before>1.51 && party<=1.51) vy=-270-partyKind*40;
          if (!busy) {work=-1;workLeft=0;}
          else if (!drag && !flight && !heart && !party) {
            workLeft-=dt;
            if(workLeft<=0){
              work=pickWork(); workLeft=3.1+Math.random()*1.9;
              walk=0; rest=2;
            }
          }
          const dx = pointerX-(left+x+20);
          const distance = Math.hypot(dx,pointerY-floor+19);
          const near = !still && pointerActive && !drag && !flight && !y && !vy && distance<108;
          const hover = near && distance<28;
          attention += ((near?1:0)-attention)*Math.min(1,dt*12);
          if (!busy && near && Math.abs(dx)>20 && !curious) dir = Math.sign(dx);
          landing = Math.max(0,landing-dt);
          curious = Math.max(0,curious-dt);
          spout = Math.max(0,spout-dt);
          if (flight) {
            flight.elapsed += dt;
            const t = Math.min(1,flight.elapsed/flight.duration);
            x = flight.x+(flight.end-flight.x)*(1-(1-t)**3);
            y = flight.y*(flight.y<0 ? 1-t*t : (1-t)**3);
            if (t===1) {
              curious=flight.showQuestion ? 1.65 : 0;
              flight=null;
              landing=still ? 0 : .36;
            }
          } else if (!drag && (y < 0 || vy < 0)) {
            vy += 1420*dt;
            y += vy*dt;
            if (y >= 0 || still) {
              y = vy = 0;
              landing = still ? 0 : .36;
            }
          } else if (!drag && !still && !curious && !near && !landing && !busy && !party && !heart) {
            rest -= dt;
            if (rest <= 0 && walk <= 0) {
              walk = .7 + Math.random()*1.55;
              dir = x > max*.82 ? -1 : x < max*.35 ? 1 : Math.random()<.5 ? 1 : -1;
              if (busy && Math.random()<.35) spray();
            }
            if (walk > 0) {
              x += dir*(busy ? 52 : 29)*dt;
              if (x <= 0 || x >= max) dir *= -1;
              walk -= dt;
              if (walk <= 0) rest = 2 + Math.random()*4;
            }
          }
          if (!drag && !flight) x = Math.max(0,Math.min(max,x));
          for (let i=drops.length-1;i>=0;i--) {
            const d=drops[i], k=dt*60;
            d.x+=d.vx*k; d.y+=d.vy*k; d.vy+=.09*k; d.life-=.043*k;
            if (d.life<=0) drops.splice(i,1);
          }
          const typing = !busy && !drag && !flight && !party && !heart && (ts - lastComposerTypeTs < 950);
          const asleep = !busy && !typing && !party && !heart && !near && !landing && !still && !drag && !flight && walk <= 0 && !curious && !spout && !y && rest>1 && frame>2;
          const air=!!(drag?.moved||flight||y||vy);
          const job=busy && !air && !landing && !heart && !party ? work : -1;
          const tap=heart && !drag ? reaction : -1;
          const mark=drag?.moved?'?':party?['★','✦','♫'][partyKind]:heart?['♥','♪','✦','!'][tap]:
            job>=0?'':curious&&!landing?'?':typing?'~':asleep?'z':'';
          const nextColor=party?'#ffdb70':heart?'#ff91af':typing?'#7dd3fc':'#dae5ff';
          if(nextColor!==prevSignColor){sign.style.color=nextColor;prevSignColor=nextColor;}
          if(sign.textContent!==mark)sign.textContent=mark;
          const nextSignTr=!mark||still?'':party||heart?'translateY('+(-5+3*Math.sin(frame*11)).toFixed(1)+'px) scale(1.25)':asleep||typing?'translateY('+(-3*Math.sin(frame*(typing?9:3))).toFixed(1)+'px)':'';
          if(nextSignTr!==prevSignTransform){sign.style.transform=nextSignTr;prevSignTransform=nextSignTr;}
          const step=!still && !air && walk>0 && !near ? Math.sin(frame*5*Math.PI) : 0;
          const tail=still?0:Math.sin(frame*(hover?17:air?13:typing?11:job>=0?6:near?7:walk>0?8:3.2));
          const blink=asleep||(!still&&frame%3.7>3.55);
          const time=still ? 0 : frame;
          const face=job>=0 ? x<32 : dir>0;
          const skinNow = readPrefs().petSkin || 'deepseek';
          const spriteInterval = eco ? ((asleep && !drops.length) ? 140 : 33) : ((asleep && !drops.length) ? 66 : 16);
          const key = [skinNow,face,blink,air,asleep,typing,job,tap,!!party,drops.length>0].join('/');
          const stateChanged = key !== prev;
          if(stateChanged || drops.length || canvas.dataset.wet || (!still && ts - lastDrawTs >= spriteInterval)){
            drawWhaleFrame(canvas,{step,tail,blink,air,sleep:asleep,work:job,time,reaction:tap,party:!!party,partyKind,typing},face,drops);
            prev=key;
            lastDrawTs=ts;
            if (!!canvas.dataset.wet !== !!drops.length) canvas.dataset.wet=drops.length?'1':'';
            const action=party?'celebrate-'+partyKind:drag?'drag':tap>=0?'tap-'+tap:job>=0?'work-'+job:typing?'typing':'idle';
            if(wrap.dataset.action!==action)wrap.dataset.action=action;
          }
          const squash = .47*(landing/.36)*Math.cos((.36-landing)*19)
            + (still || air || landing ? 0 : tap===3 ? .32*Math.sin(heart*5)**2 :
              tap===1 || party ? .09*Math.sin(frame*16) : 0);
          const tilt = still || drag || landing || job>=0 ? 0 :
            party ? [8,13,6][partyKind]*Math.sin(frame*13) :
            tap>=0 ? [5,12,8,3][tap]*Math.sin(frame*(tap+8)) : curious ? -10*Math.min(1,curious*5) :
            attention*dir*(hover?5*Math.sin(frame*9):5);
          const size = 1.16;
          const breath = asleep && !still ? .05*Math.sin(frame*3) : 0;
          if (drag) return moveNow();
          // Foot baseline is row 20 of 21. Offset the lowest rotated toe.
          const sx=size*(1+squash*.5);
          const lift=14*sx*Math.abs(Math.sin(tilt*Math.PI/180));
          const stretch=still || air || job>=0 ? 0 : attention*(.08+.035*Math.sin(frame*6));
          applyWrapTransform('translate3d('+x.toFixed(1)+'px,'+(y-lift).toFixed(1)+'px,0) rotate('+tilt.toFixed(2)+'deg) scale('+
            sx.toFixed(4)+','+(size*(1-squash+breath+stretch)).toFixed(4)+')');
        };
      }
      function cleanupStage() {
        cardRO?.disconnect();
        window.removeEventListener('resize', markRectDirty);
        stage.remove();
      }
      stage.__coCleanup = cleanupStage;
      function step(ts) {
        if (!card.isConnected || !stage.isConnected || window.__coOwner !== owner) {
          cleanupStage();
          return;
        }
        requestAnimationFrame(step);
        if (document.hidden) { last=0; return; }
        if (rectDirty || ts >= nextRectSync) {
          syncStageRect(false);
          nextRectSync = ts + 250;
        }
        const rect = cachedRect;
        if (!rect || !stageWidth || stageVis === 'hidden') { last=0; return; }
        const dt = last ? Math.min(.05,(ts-last)/1000) : 0;
        last=ts;
        if (ts>=nextCheck) {
          busy=taskSignal.phase ? taskSignal.phase==='running' : !!document.querySelector('[data-chat-running]:not([data-holding])');
          chatBusyHint = busy;
          nextCheck=ts+300;
        }
        updatePet(dt,stageWidth,stageLeft,rect.top,ts);
      }
      requestAnimationFrame(step);
    }

    function syncWhalePets() {
      if (window.__coOwner !== owner) return;
      const card = [...document.querySelectorAll('[data-composer-card]')].find(c=>c.getClientRects().length);
      if (card) mountWhaleOnComposer(card);
      else liveStage?.__coCleanup ? liveStage.__coCleanup() : liveStage?.remove();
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

        const tabs = document.createElement('div');
        tabs.className = 'dsh-co-tabs';
        for (const [id, label] of [['overview', '概览'], ['trend', '趋势'], ['models', '模型分布']]) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'dsh-co-tab' + (localState.tab === id ? ' is-active' : '');
          btn.textContent = label;
          btn.onclick = () => { localState.tab = id; localState.hoverTip = ''; draw(); };
          tabs.appendChild(btn);
        }
        top.appendChild(tabs);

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

        for (const d of [90, 30, 7]) {
          const rBtn = document.createElement('button');
          rBtn.type = 'button';
          rBtn.className = 'dsh-co-range-btn' + (localState.days === d ? ' is-active' : '');
          rBtn.textContent = `${d} 天`;
          rBtn.onclick = () => {
            if (localState.days === d) return;
            localState.days = d;
            load(false);
          };
          filters.appendChild(rBtn);
        }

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
        filters.appendChild(refBtn);

        top.appendChild(filters);
        card.appendChild(top);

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
        } else if (localState.tab === 'overview') {
          const kpiGrid = document.createElement('div');
          kpiGrid.className = 'dsh-co-kpi-grid';
          const kpis = [
            {
              label: '总会话数',
              val: String(ov.totalSessions ?? 0),
              sub: `近 ${localState.days} 天活跃 ${ov.activeSessionsInRange ?? 0}`,
              tip: `总会话 ${ov.totalSessions ?? 0} 个（当前筛选区间内更新 ${ov.activeSessionsInRange ?? 0} 个）`,
            },
            {
              label: '调用轮次',
              val: fmtCompactNum(ov.totalTurns ?? 0),
              sub: `今日消费 ${fmtCurrency(ov.todayCost, currency)}`,
              tip: `近 ${localState.days} 天记录到 ${ov.totalTurns ?? 0} 次模型轮次调用`,
            },
            {
              label: 'Token 总量',
              val: fmtCompactNum(ov.totalTokens ?? 0),
              sub: `区间累计 ${fmtCurrency(ov.totalCost, currency)}`,
              tip: `精确 Token 数：${Number(ov.totalTokens || 0).toLocaleString()}`,
            },
            {
              label: '活跃天数',
              val: String(ov.activeDays ?? 0),
              sub: `当前连续 ${ov.streakDays ?? 0} 天`,
              tip: `近 ${localState.days} 天内有 ${ov.activeDays ?? 0} 天产生会话或调用`,
            },
            {
              label: '最活跃工作区',
              val: ov.topWorkspaceLabel || '—',
              sub: `${ov.topWorkspaceSessions ?? 0} 个会话`,
              compact: true,
              tip: `最活跃工作区：${ov.topWorkspaceLabel || '—'}（共 ${ov.topWorkspaceSessions ?? 0} 个会话）`,
            },
            {
              label: '最常用模型',
              val: ov.topModelName || '—',
              sub: `占比 ${ov.topModelShare ?? 0}% · ${ov.topModelTurns ?? 0} 轮`,
              compact: true,
              tip: `最常用模型：${ov.topModelName || '—'}（占比 ${ov.topModelShare ?? 0}%）`,
            },
          ];

          for (const k of kpis) {
            const box = document.createElement('div');
            box.className = 'dsh-co-kpi';
            box.title = k.tip;
            box.onmouseenter = () => {
              const tipEl = card.querySelector('.dsh-co-foot-tip');
              if (tipEl) tipEl.textContent = k.tip;
            };
            const l = document.createElement('div');
            l.className = 'dsh-co-kpi-label';
            l.textContent = k.label;
            const v = document.createElement('div');
            v.className = 'dsh-co-kpi-val' + (k.compact ? ' is-compact' : '');
            v.textContent = k.val;
            const s = document.createElement('div');
            s.className = 'dsh-co-kpi-sub';
            s.textContent = k.sub;
            box.appendChild(l);
            box.appendChild(v);
            box.appendChild(s);
            kpiGrid.appendChild(box);
          }
          card.appendChild(kpiGrid);

          // GitHub-style Blue Heatmap
          const heatBox = document.createElement('div');
          heatBox.className = 'dsh-co-heat-box';

          const hHead = document.createElement('div');
          hHead.className = 'dsh-co-heat-head';
          const hTitle = document.createElement('span');
          hTitle.textContent = '活跃热力图（近 12 周）';
          const hLeg = document.createElement('span');
          hLeg.className = 'dsh-co-heat-legend';
          hLeg.innerHTML = '少 <i class="dsh-co-heat-cell" data-lv="0"></i><i class="dsh-co-heat-cell" data-lv="1"></i><i class="dsh-co-heat-cell" data-lv="2"></i><i class="dsh-co-heat-cell" data-lv="3"></i><i class="dsh-co-heat-cell" data-lv="4"></i> 多';
          hHead.appendChild(hTitle);
          hHead.appendChild(hLeg);
          heatBox.appendChild(hHead);

          const hGrid = document.createElement('div');
          hGrid.className = 'dsh-co-heat-grid';
          for (const cell of (data.heatmap || [])) {
            const el = document.createElement('div');
            el.className = 'dsh-co-heat-cell';
            el.setAttribute('data-lv', String(cell.level || 0));
            const tipText = `${cell.day} · ${cell.turns} 轮 · ${fmtCompactNum(cell.tokens)} tok · ${fmtCurrency(cell.cost, currency)}`;
            el.title = tipText;
            el.onmouseenter = () => {
              const tipEl = card.querySelector('.dsh-co-foot-tip');
              if (tipEl) tipEl.textContent = tipText;
            };
            hGrid.appendChild(el);
          }
          heatBox.appendChild(hGrid);
          card.appendChild(heatBox);
        } else if (localState.tab === 'trend') {
          const wrap = document.createElement('div');
          wrap.className = 'dsh-co-trend-wrap';
          const list = data.trend || [];
          const maxTok = Math.max(1, ...list.map((d) => d.tokens || 0));
          const maxCost = Math.max(0.01, ...list.map((d) => d.cost || 0));
          const useCost = maxTok <= 1;

          const head = document.createElement('div');
          head.className = 'dsh-co-heat-head';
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
              const pct = Math.max(2, Math.round((m.share || 0) * 100));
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
        leftSpan.textContent = data?.hasUsage === false ? '未找到用量记录，仅显示本地会话统计' : balText;
        const rightSpan = document.createElement('span');
        rightSpan.className = 'dsh-co-foot-tip';
        const tokCount = Number(ov.totalTokens || 0);
        const equivText = tokCount >= 100000
          ? `近 ${localState.days} 天约合 ${(tokCount * 1.4 / 900000).toFixed(1)} 部《三体》字数`
          : '悬停指标或热力格查看明细';
        rightSpan.textContent = localState.hoverTip || equivText;
        foot.appendChild(leftSpan);
        foot.appendChild(rightSpan);
        card.appendChild(foot);

        host.appendChild(card);
      }

      async function load(force) {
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
          localState.data = data;
        } catch (err) {
          localState.error = String(err?.message || err);
        } finally {
          localState.loading = false;
          draw();
        }
      }

      if (!localState.data && !localState.loading) {
        load(false);
      } else {
        draw();
      }
    }

    function syncHeroDashboard() {
      if (typeof document === 'undefined') return;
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
      dock.innerHTML = '';

      const head = document.createElement('div');
      head.className = 'dsh-co-dock-head';
      const title = document.createElement('div');
      title.className = 'dsh-co-dock-title';
      title.innerHTML = '<strong>Cyber Obsidian 控制台</strong><span>实时调校主题、像素鲸与工作台 · Ctrl+Shift+O / Alt+Shift+O</span>';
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
        row.className = 'dsh-co-pill-row';
        for (const it of items) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'dsh-co-opt-btn' + (activeVal === it.id ? ' is-on' : '');
          if (it.color) {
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

      const secBg = makeSection('背景光学与物理波纹', '2D 波动方程 · 棱镜色散');
      addChoiceRow(secBg, [
        { id: 'prism', label: '棱镜全光谱', color: 'linear-gradient(135deg,#38bdf8,#a855f7,#fbbf24)' },
        { id: 'ocean', label: '深海冰蓝', color: '#38bdf8' },
        { id: 'ember', label: '暖炭熔金', color: '#f97316' },
      ], st.bgStyle, (v) => setPref('bgStyle', v));
      addChoiceRow(secBg, [
        { id: 'aura', label: '对话：地平线极光' },
        { id: 'ripple', label: '对话：完整波纹' },
        { id: 'off', label: '对话：纯净黑底' },
      ], st.chatBg, (v) => setPref('chatBg', v));
      addChoiceRow(secBg, [
        { id: 'balanced', label: '静止：微隐' },
        { id: 'vivid', label: '静止：鲜明星云' },
      ], st.bgVisibility, (v) => setPref('bgVisibility', v));
      const bgActs = document.createElement('div');
      bgActs.className = 'dsh-co-pill-row';
      const waveTestBtn = document.createElement('button');
      waveTestBtn.type = 'button';
      waveTestBtn.className = 'dsh-co-opt-btn';
      waveTestBtn.textContent = '✦ 激起棱镜波纹';
      waveTestBtn.onclick = () => {
        if (!heroNode && getState().chatBg !== 'ripple') {
          setPref('chatBg', 'ripple');
        }
        triggerPrismWave?.(window.innerWidth * 0.44, window.innerHeight * 0.46, 2.8);
        triggerPrismWave?.(window.innerWidth * 0.58, window.innerHeight * 0.54, 2.2);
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

      const secPet = makeSection('像素小蓝鲸', '双击触发彩虹彩蛋');
      addChoiceRow(secPet, [
        { id: 'deepseek', label: '深海蓝鲸', color: '#4d6bfe' },
        { id: 'aurora', label: '极光冰青', color: '#06b6d4' },
        { id: 'amber', label: '熔金赛博', color: '#f59e0b' },
        { id: 'phantom', label: '暗影紫曜', color: '#7c3aed' },
      ], st.petSkin, (v) => setPref('petSkin', v));
      const petActs = document.createElement('div');
      petActs.className = 'dsh-co-pill-row';
      const petToggle = document.createElement('button');
      petToggle.type = 'button';
      petToggle.className = 'dsh-co-opt-btn' + (st.pet ? ' is-on' : '');
      petToggle.textContent = (st.pet ? '✓ ' : '') + '显示像素小鲸';
      petToggle.onclick = () => setSubOption(STORAGE_PET, !st.pet);
      const cheerBtn = document.createElement('button');
      cheerBtn.type = 'button';
      cheerBtn.className = 'dsh-co-opt-btn';
      cheerBtn.textContent = '★ 逗一下小鲸';
      cheerBtn.onclick = () => { externalPetCheer++; showToast('小鲸收到啦！'); };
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
      addToggleBtn('首页动态矩阵', st.matrix, () => setSubOption(STORAGE_MATRIX, !st.matrix));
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
      updateViewModeAttr();
      if (st.enabled) {
        ensureBackgroundLayer();
        updateViewModeAttr();
        startMatrixEngine();
        syncWhalePets();
        syncHeroDashboard();
        if (st.codeFold) scheduleCodeFoldScan();
      }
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
        const st = getState();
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
        lastComposerTypeTs = performance.now();
      }
    };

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
                if (t && t.closest && (t.closest('.dsh-co-pet-stage') || t.closest('.dsh-co-rim') || t.closest('#dsh-co-bg-layer') || t.closest('#dsh-co-studio-dock') || t.closest('#dsh-co-toast') || t.closest('.dsh-co-fold-btn'))) {
                  continue;
                }
                needSync = true;
              }
            }
            if (needSync) scheduleDomSync();
          });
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
      cancelAnimationFrame(syncTimer);
      if (foldScanTimer) clearTimeout(foldScanTimer);
      if (toastTimer) clearTimeout(toastTimer);
      window.removeEventListener('keydown', onGlobalKeydown, true);
      document.removeEventListener('input', onComposerInput, true);
      if (liveStage?.__coCleanup) liveStage.__coCleanup();
      else liveStage?.remove();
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
            h('span', { className: 'dsh-co-settings-desc' }, '4 套暗黑配色 + 强调色/圆角/气泡定制 + 交互字符波纹 + 4 皮肤像素小鲸（打字互动/双击彩蛋）+ 新会话统计 + 长代码折叠与轮次跳转。点击左侧栏「外观控制台」或按 Ctrl+Shift+O / Alt+Shift+O 随时打开悬浮控制台。')),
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
          }, (st.matrix ? '✓ ' : '') + '动态矩阵与光环'),
          h('button', {
            type: 'button',
            className: 'dsh-co-sub-chip' + (st.pet ? ' is-on' : ''),
            onClick: () => setSubOption(STORAGE_PET, !st.pet),
          }, (st.pet ? '✓ ' : '') + '输入框像素小蓝鲸'),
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
