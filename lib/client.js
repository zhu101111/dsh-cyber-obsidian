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

    const STYLE_ID = 'dsh-cyber-obsidian-style';
    const BG_LAYER_ID = 'dsh-co-bg-layer';
    const CANVAS_ID = 'dsh-co-matrix-canvas';
    const DASH_HOST_CLASS = 'dsh-co-dash-host';
    const PET_STAGE_CLASS = 'dsh-co-pet-stage';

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

    function getState() {
      return {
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
  --co-sidebar: rgba(9, 10, 15, 0.96);
  --co-surface: rgba(15, 18, 26, 0.88);
  --co-surface-solid: #11141d;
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
  --co-accent-soft: rgba(77, 107, 254, 0.16);
  --co-cyan: #38bdf8;
  --co-shadow: 0 8px 28px -8px rgba(0, 0, 0, 0.65), 0 1px 3px rgba(0, 0, 0, 0.42);
  --co-shadow-lg: 0 20px 52px -14px rgba(0, 0, 0, 0.82), 0 0 0 1px rgba(77, 107, 254, 0.10);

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

/* ── Fixed Matrix Canvas + Aurora Nebula Ring Layer ── */
#dsh-co-bg-layer{
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  background: radial-gradient(circle at 54% 88%, rgba(20, 26, 46, 0.72) 0%, #090b10 56%, #07080c 100%);
  display: none;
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
  transition: opacity 420ms ease;
}
.dsh-co-aurora-ring{
  position: absolute;
  left: 54%;
  bottom: -240px;
  width: 700px;
  height: 700px;
  transform: translateX(-50%);
  border-radius: 50%;
  background: conic-gradient(
    from 210deg,
    rgba(249, 115, 22, 0.58) 0deg,
    rgba(236, 72, 153, 0.52) 72deg,
    rgba(139, 92, 246, 0.56) 150deg,
    rgba(77, 107, 254, 0.62) 215deg,
    rgba(56, 189, 248, 0.58) 285deg,
    rgba(249, 115, 22, 0.58) 360deg
  );
  -webkit-mask-image: radial-gradient(circle, transparent 48%, rgba(0,0,0,0.95) 60%, transparent 74%);
  mask-image: radial-gradient(circle, transparent 48%, rgba(0,0,0,0.95) 60%, transparent 74%);
  filter: blur(44px);
  opacity: 0.34;
  transition: opacity 420ms ease;
  animation: dsh-co-aurora-spin 42s linear infinite;
}
#dsh-co-bg-layer[data-view="chat"] .dsh-co-aurora-ring{
  opacity: 0.08;
}
#dsh-co-bg-layer[data-view="chat"] #dsh-co-matrix-canvas{
  opacity: 0;
}
#dsh-co-bg-layer[data-matrix="off"] #dsh-co-matrix-canvas,
#dsh-co-bg-layer[data-matrix="off"] .dsh-co-aurora-ring{
  display: none;
}
@keyframes dsh-co-aurora-spin{
  from{ transform: translateX(-50%) rotate(0deg); }
  to{ transform: translateX(-50%) rotate(360deg); }
}

/* ── Left & Right Sidebars (Pure Obsidian, hash-independent) ── */
html body[data-cyber-obsidian="on"] .dshDesktopSidebarSurface,
html body[data-cyber-obsidian="on"] [class*="_sidebarCol"] > aside{
  background-color: var(--co-sidebar) !important;
  background-image: none !important;
  backdrop-filter: blur(18px) !important;
  -webkit-backdrop-filter: blur(18px) !important;
  box-shadow: inset -1px 0 0 var(--co-border) !important;
}
html body[data-cyber-obsidian="on"] [data-sidebar-right-panel][data-sidebar-right-open]{
  background-color: rgba(11, 13, 19, 0.95) !important;
  backdrop-filter: blur(18px) !important;
  -webkit-backdrop-filter: blur(18px) !important;
  box-shadow: inset 1px 0 0 var(--co-border) !important;
}
html body[data-cyber-obsidian="on"] button[class*="_newSession"]:not([class*="Content"]):not([class*="Label"]):not([class*="Shortcut"]){
  background-color: rgba(255, 255, 255, 0.055) !important;
  box-shadow: inset 0 0 0 1px var(--co-border-strong) !important;
  color: var(--co-ink) !important;
}
html body[data-cyber-obsidian="on"] button[class*="_newSession"]:not([class*="Content"]):not([class*="Label"]):not([class*="Shortcut"]):hover{
  background-color: rgba(77, 107, 254, 0.16) !important;
  box-shadow: inset 0 0 0 1px rgba(77, 107, 254, 0.42) !important;
}

/* ── Top Header Bar ── */
html body[data-cyber-obsidian="on"] [data-plugin-page-header],
html body[data-cyber-obsidian="on"] [class*="_centerCol"] header[class*="_header"]:not([class*="_headerBlank"]),
html body[data-cyber-obsidian="on"] [class*="_centerCol"] div[class*="_header"]:not([class*="_headerBlank"]):has([class*="_titleRow"]){
  background-color: rgba(10, 12, 18, 0.78) !important;
  backdrop-filter: blur(16px) !important;
  -webkit-backdrop-filter: blur(16px) !important;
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

/* ── Composer Card (Frosted Obsidian + Thin Rainbow Bottom Accent Line) ── */
html body[data-cyber-obsidian="on"] [data-composer-card]{
  position: relative !important;
  overflow: visible !important;
  background-color: rgba(16, 19, 28, 0.88) !important;
  background-image: none !important;
  backdrop-filter: blur(20px) saturate(130%) !important;
  -webkit-backdrop-filter: blur(20px) saturate(130%) !important;
  border-radius: 16px !important;
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, 0.11),
    0 20px 50px -14px rgba(0, 0, 0, 0.85),
    0 0 32px -12px rgba(77, 107, 254, 0.24) !important;
  color: var(--co-ink) !important;
  transition: box-shadow 200ms ease, border-color 200ms ease !important;
}
html body[data-cyber-obsidian="on"] [data-composer-card]:focus-within{
  box-shadow:
    inset 0 0 0 1px rgba(77, 107, 254, 0.45),
    0 20px 56px -12px rgba(0, 0, 0, 0.88),
    0 0 38px -10px rgba(56, 189, 248, 0.28) !important;
}
/* Thin traveling highlight and diffuse light behind the composer. */
@property --co-phase { syntax: "<angle>"; initial-value: 0deg; inherits: false; }
@keyframes co-orbit { to { --co-phase: -360deg; } }
@keyframes co-tide { to { background-position: 100% 50%; } }
html body[data-cyber-obsidian="on"] [data-composer-card]::after{
  content:""; position:absolute; inset:-1px; border-radius:inherit;
  pointer-events:none; z-index:3; padding:1.5px;
  background:conic-gradient(from var(--co-phase), #6788ab55 0deg 33deg,
    #ffb344 49deg, #ff6573 74deg, #ac7eff 96deg, #59dbff 114deg,
    #6788ab55 133deg 228deg, #56dfcc 248deg, #7498ff 267deg, #6788ab55 292deg);
  mask:linear-gradient(white 0 0) content-box,linear-gradient(white 0 0);
  mask-composite:exclude;
  animation:co-orbit 6s linear infinite;
}
html body[data-cyber-obsidian="on"] [data-composer-card]::before{
  content:""; position:absolute; inset:0; z-index:-1; border-radius:inherit;
  pointer-events:none; opacity:.4;
  background:linear-gradient(100deg,#448fee,#13cdc2,#9d5bff,#fa6152,#ffad32,#2cc9ed,#975aff,#ef6081) 0 50% / 270% 100%;
  clip-path:polygon(-15% -120%,115% -120%,115% 210%,-15% 210%,-15% -120%,0 0,0 100%,100% 100%,100% 0,0 0);
  filter:blur(35px); animation:co-tide 6s ease-in-out infinite alternate;
}
@media(prefers-reduced-motion:reduce){
  html body[data-cyber-obsidian="on"] [data-composer-card]::before,
  html body[data-cyber-obsidian="on"] [data-composer-card]::after{animation:none}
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
  background: linear-gradient(135deg, #4d6bfe 0%, #3b82f6 100%) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 4px 14px -2px rgba(77, 107, 254, 0.52) !important;
  color: #ffffff !important;
}

/* ── Conversation Messages (Crisp High-Contrast Obsidian) ── */
html body[data-cyber-obsidian="on"] [data-chat-flow-kind="user"] [data-message-bubble],
html body[data-cyber-obsidian="on"] [data-chat-flow-kind="user"] [class*="_bubble"]{
  background-color: rgba(28, 33, 47, 0.94) !important;
  background-image: none !important;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.10), 0 4px 16px -6px rgba(0, 0, 0, 0.55) !important;
  color: #f1f5fb !important;
}
html body[data-cyber-obsidian="on"] [data-slot="conversation.chat.flow"] > [data-dsh-role="reply"]:not([hidden]):not(:empty),
html body[data-cyber-obsidian="on"] [data-slot="conversation.chat.flow"] > [data-dsh-role="mixed"]:not([hidden]):not(:empty){
  background-color: rgba(14, 17, 25, 0.78) !important;
  background-image: none !important;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.065), 0 8px 24px -12px rgba(0, 0, 0, 0.65) !important;
  border-radius: 14px !important;
  padding: 15px 19px !important;
  color: var(--co-ink) !important;
}
html body[data-cyber-obsidian="on"] :not(pre) > code{
  background-color: rgba(56, 189, 248, 0.11) !important;
  box-shadow: inset 0 0 0 1px rgba(56, 189, 248, 0.20) !important;
  color: #bae6fd !important;
}
html body[data-cyber-obsidian="on"] pre{
  background-color: #0c0f17 !important;
  background-image: none !important;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.09) !important;
}

/* ── Dialogs, Menus, Cards, Pills ── */
html body[data-cyber-obsidian="on"] [role="dialog"],
html body[data-cyber-obsidian="on"] [role="menu"],
html body[data-cyber-obsidian="on"] [role="listbox"]{
  background-color: rgba(15, 18, 27, 0.96) !important;
  backdrop-filter: blur(20px) !important;
  -webkit-backdrop-filter: blur(20px) !important;
  box-shadow: inset 0 0 0 1px var(--co-border-strong), var(--co-shadow-lg) !important;
  color: var(--co-ink) !important;
}
html body[data-cyber-obsidian="on"] button[class*="_pill"],
html body[data-cyber-obsidian="on"] [class*="_pill"][class*="_interactive"]{
  background-color: rgba(20, 24, 36, 0.84) !important;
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
  background-color: rgba(16, 19, 28, 0.90) !important;
  box-shadow: inset 0 0 0 1px var(--co-border), var(--co-shadow) !important;
  border-radius: 13px !important;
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
  user-select: none;
  will-change: transform;
  filter: drop-shadow(0 4px 10px rgba(77, 107, 254, 0.42));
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
  background: rgba(77, 107, 254, 0.22);
  border-color: rgba(77, 107, 254, 0.45);
  color: #e0ecff;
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
  background: linear-gradient(180deg, #38bdf8 0%, #4d6bfe 100%);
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

/* Models 2x2 Cards */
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
  background: rgba(77, 107, 254, 0.18);
  color: #93c5fd;
  border: 1px solid rgba(77, 107, 254, 0.34);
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
  background: linear-gradient(90deg, #4d6bfe 0%, #38bdf8 100%);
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
  background: rgba(77, 107, 254, 0.22);
  border-color: rgba(77, 107, 254, 0.52);
  color: #dbeafe;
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
  position:fixed; bottom:auto; right:auto; width:40px; z-index:20;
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
.dsh-co-dash{padding:12px;background:rgba(15,18,25,.96)}
@media (prefers-reduced-motion: reduce){
  .dsh-co-aurora-ring{ animation: none !important; }
}
`;

    /* ═══════════════════════════ Matrix Canvas Engine ═══════════════════════════ */
    const MATRIX_GLYPHS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    let matrixRaf = 0;
    let matrixRunning = false;
    let pointerX = -9999;
    let pointerY = -9999;
    let smoothX = -9999;
    let smoothY = -9999;
    let pointerActive = false;

    function ensureBackgroundLayer() {
      if (typeof document === 'undefined' || !document.body) return null;
      let layer = document.getElementById(BG_LAYER_ID);
      if (!layer) {
        layer = document.createElement('div');
        layer.id = BG_LAYER_ID;
        layer.setAttribute('aria-hidden', 'true');
        const canvas = document.createElement('canvas');
        canvas.id = CANVAS_ID;
        const ring = document.createElement('div');
        ring.className = 'dsh-co-aurora-ring';
        layer.appendChild(canvas);
        layer.appendChild(ring);
        document.body.insertBefore(layer, document.body.firstChild);
      }
      return layer;
    }

    const ripples = [];
    let heroNode = null;
    function updateViewModeAttr() {
      const layer = document.getElementById(BG_LAYER_ID);
      if (!layer) return;
      const st = getState();
      layer.setAttribute('data-matrix', st.matrix ? 'on' : 'off');
      const hero = document.querySelector('[class*="_composerHero"]') || document.querySelector('[class*="_fishHitbox"]');
      const isHero = !!hero;
      if (hero !== heroNode) {
        heroNode = hero;
        ripples.length = 0;
      }
      layer.setAttribute('data-view', isHero ? 'hero' : 'chat');
    }

    function startMatrixEngine() {
      if (matrixRunning || typeof window === 'undefined') return;
      const layer = ensureBackgroundLayer();
      if (!layer) return;
      const canvas = document.getElementById(CANVAS_ID);
      if (!canvas) return;
      const ctx2d = canvas.getContext('2d');
      if (!ctx2d) return;

      matrixRunning = true;
      const cellW = 7;
      const cellH = 14;
      const quiet = matchMedia('(prefers-reduced-motion: reduce)');
      const letters = document.createElement('canvas');
      const ink = letters.getContext('2d');
      let cleared = false;
      let cols = 0;
      let rows = 0;
      let grid = [];

      let dpr = 1;
      let lastFrame = 0;

      function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = window.innerWidth;
        const hPx = window.innerHeight;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(hPx * dpr);
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        cols = Math.ceil(w / cellW) + 1;
        rows = Math.ceil(hPx / cellH) + 1;
        const total = cols * rows;
        grid = new Array(total);

        for (let i = 0; i < total; i++) {
          grid[i] = MATRIX_GLYPHS[(Math.random() * MATRIX_GLYPHS.length) | 0];

        }
        letters.width = canvas.width;
        letters.height = canvas.height;
        ink.setTransform(dpr,0,0,dpr,0,0);
        ink.font = '600 11px Consolas, monospace';
        ink.textBaseline = 'top';
        ink.fillStyle = '#fff';
        for (let r=0;r<rows;r++) {
          for (let c=0;c<cols;c++) ink.fillText(grid[r*cols+c],c*cellW,r*cellH);
        }
      }

      resize();
      const onResize = () => resize();
      // Click coordinates stay in viewport CSS pixels. The canvas transform handles DPR.
      const onClick = (event) => {
        if (!heroNode?.isConnected || quiet.matches || event.button !== 0 || !event.detail) return;
        const st = getState();
        if (!st.enabled || !st.matrix) return;
        if (event.target.closest?.('button,a,input,textarea,select,[contenteditable],[role="button"],[data-composer-card],.dsh-co-dash-host,.dsh-co-pet-stage,aside,nav')) return;
        if (ripples.length >= 6) ripples.shift();
        ripples.push({x:event.clientX, y:event.clientY, start:performance.now()});
      };
      window.addEventListener('click', onClick, {capture:true, passive:true});
      const onMove = (e) => {
        pointerX = e.clientX;
        pointerY = e.clientY;
        pointerActive = true;
      };
      const onLeave = () => {
        pointerActive = false;
      };
      window.addEventListener('resize', onResize, { passive: true });
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerleave', onLeave, { passive: true });

      function tick(ts) {
        if (!matrixRunning) return;
        matrixRaf = requestAnimationFrame(tick);
        if (document.hidden) return;
        const st = getState();
        if (!st.enabled || !st.matrix) return;
        if (!heroNode && cleared) return;
        if (ts - lastFrame < (ripples.length ? 15 : 33)) return;
        lastFrame = ts;

        const w = window.innerWidth;
        const hPx = window.innerHeight;
        ctx2d.clearRect(0, 0, w, hPx);

        if (pointerActive) {
          if (smoothX < -5000) {
            smoothX = pointerX;
            smoothY = pointerY;
          } else {
            smoothX += (pointerX - smoothX) * 0.22;
            smoothY += (pointerY - smoothY) * 0.22;
          }
        } else {
          smoothX = -9999;
          smoothY = -9999;
        }

        if (!heroNode) { cleared=true; return; }
        cleared=false;
        if (quiet.matches) ripples.length=0;
        const t = quiet.matches ? 0 : ts*.001;

        // Keep idle glyphs barely visible independently of the aurora below them.
        ctx2d.fillStyle='rgba(138,160,197,.013)';
        function bloom(x,y,rx,ry,color,alpha) {
          ctx2d.save();
          ctx2d.translate(x,y);
          ctx2d.scale(rx,ry);
          const g=ctx2d.createRadialGradient(0,0,0,0,0,1);
          g.addColorStop(0,'rgba('+color+','+alpha+')');
          g.addColorStop(1,'rgba('+color+',0)');
          ctx2d.fillStyle=g;
          ctx2d.fillRect(-1,-1,2,2);
          ctx2d.restore();
        }
        if (smoothX>-1000) bloom(smoothX,smoothY,100,90,'169,209,245',.012);
        // Paint the wave into the light field before masking it with the glyphs.
        // Each tap has its own stationary origin and three trailing crests.
        for (let i=ripples.length-1;i>=0;i--) {
          const {x,y,start}=ripples[i];
          const age=Math.max(0,(ts-start)/1000);
          if (age>=1.65) { ripples.splice(i,1); continue; }
          const fade=(1-age/1.65)**1.4;
          if (age<.48) bloom(x,y,68,68,'255,219,161',.85*(1-age/.48));
          const radius=12+age*310;
          const field=ctx2d.createRadialGradient(x,y,0,x,y,radius+26);
          for (let j=3;j>=0;j--) {
            const center=radius-j*44;
            if (center<=0) continue;
            const color=j%2 ? '255,189,107' : '157,224,255';
            const strength=fade*(1-j*.12)*Math.min(1,center/16);
            const width=15+age*3;
            field.addColorStop(Math.max(0,center-width)/(radius+26),'rgba('+color+',0)');
            field.addColorStop(center/(radius+26),'rgba('+color+','+strength+')');
            field.addColorStop((center+width)/(radius+26),'rgba('+color+',0)');
          }
          const extent=radius+26;
          ctx2d.fillStyle=field;
          ctx2d.fillRect(x-extent,y-extent,extent*2,extent*2);
        }
        ctx2d.globalCompositeOperation='destination-in';
        ctx2d.drawImage(letters,0,0,w,hPx);
        ctx2d.globalCompositeOperation='destination-over';
        bloom(w*(.56+.19*Math.sin(t*.54)),hPx*1.05,w*.58,hPx*.43,'35,145,234',.4);
        bloom(w*(.42+.2*Math.cos(t*.73)),hPx*1.06,w*.34,hPx*.34,'65,227,213',.28);
        ctx2d.globalCompositeOperation='source-over';
      }

      matrixRaf = requestAnimationFrame(tick);
      window.__dshCoStopMatrix = () => {
        matrixRunning = false;
        if (matrixRaf) cancelAnimationFrame(matrixRaf);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('click', onClick, true);
        ripples.length=0;
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerleave', onLeave);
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
    const whaleInk = {
      H:'#abcfff', L:'#739dff', B:'#4d6bfe', D:'#304bd0', E:'#0c163c',
      W:'#f6fbff', C:'#bedfff', P:'#ffafa1', Y:'#ffd26b',
    };
    let bodySprite;
    function drawWhaleFrame(canvas, pose, facingRight, droplets) {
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
      const {step,blink,tail,sleep,air,work,time,reaction,party,partyKind}=pose;
      const kind=Math.floor(work/3), variant=work%3;
      const t=time, wave=Math.sin(t*8), tap=Math.sin(t*19);
      const working=work>=0;
      const nod=working ? .7*Math.sin(t*6) : 0;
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
      // Rasterize solid pixel blocks once to avoid seams at fractional positions.
      if (!bodySprite) {
        bodySprite=document.createElement('canvas');
        bodySprite.width=84;
        bodySprite.height=52;
        const ink=bodySprite.getContext('2d');
        whaleBody.forEach((row,r)=>[...row].forEach((pixel,c)=>{
          if(pixel==='.')return;
          ink.fillStyle=whaleInk[pixel==='E'?'B':pixel];
          ink.fillRect(4*c,4*r,4,4);
        }));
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
            status?.phase==='completed' && status.seq>prev.seq) taskSignal.celebrate++;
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
    let liveStage;
    function mountWhaleOnComposer(card) {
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
        wrap.append(canvas, sign);
        stage.appendChild(wrap);
        let x = null, y = 0, vy = 0, dir = -1, drag = null;
        let rest = 4, walk = 0, landing = 0, curious = 0, spout = 0;
        let frame = 0, prev = null, heart = 0, attention = 0;
        const pickWork=picker(9,3), pickTap=picker(4), pickParty=picker(3);
        let work=-1, workLeft=0, reaction=-1, party=0, partyKind=0;
        let seen=taskSignal.celebrate;
        const drops = [];
        let flight = null;
        const bounds = () => stage.getBoundingClientRect();
        function moveNow() {
          wrap.style.transform = 'translate3d('+x+'px,'+y+'px,0) scale(1.16)';
        }
        function spray() {
          spout = .48;
          for (let i = 0; i < 8; i++)
            drops.push({x:dir>0?26:14,y:8,vx:(Math.random()-.5)*1.3,vy:-.68-Math.random()*.45,
              life:1,color:i%2 ? '#bae6fd':'#38bdf8'});
        }
        wrap.onpointerdown = e => {
          if (drag || e.button !== 0 || !e.isPrimary) return;
          e.preventDefault();
          e.stopPropagation();
          wrap.setPointerCapture(e.pointerId);
          const box = bounds();
          flight = null;
          drag = {id:e.pointerId, sx:e.clientX, sy:e.clientY, moved:false,
            ox:x+box.left-e.clientX, oy:y+box.bottom-e.clientY,
            prev:e.clientX, at:e.timeStamp, vx:0};
          stage.style.zIndex = '2147483646';
          wrap.style.cursor = 'grabbing';
          wrap.style.zIndex = '2';
          vy = landing = curious = walk = party = heart = 0;
        };
        wrap.onpointermove = e => {
          if (drag?.id !== e.pointerId) return;
          if (!drag.moved && Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<4) return;
          drag.moved = true;
          const box = bounds();
          const dx = e.clientX-drag.prev;
          if (dx) dir = Math.sign(dx);
          drag.vx = Math.max(-800,Math.min(800,dx*1000/Math.max(4,e.timeStamp-drag.at)));
          drag.prev=e.clientX;
          drag.at=e.timeStamp;
          x = Math.max(0,Math.min(innerWidth-40,e.clientX+drag.ox))-box.left;
          y = Math.max(38,Math.min(innerHeight,e.clientY+drag.oy))-box.bottom;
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
            const end = Math.max(0, Math.min(stage.clientWidth-40,x+speed*.12));
            flight = {x,y,end,showQuestion:drag.moved && e.type==='pointerup',elapsed:0,duration:reduced.matches ? .001 : Math.min(.65,.18+Math.hypot(x-end,y)/1300)};
          }
          stage.style.zIndex = '';
          drag = null;
          rest = 3;
          wrap.style.cursor = 'grab';
          wrap.style.zIndex = '';
        }
        wrap.onpointerup = wrap.onpointercancel = wrap.onlostpointercapture = release;
        wrap.onclick = e => e.stopPropagation();
        return function update(dt, width, left, floor) {
          const still = reduced.matches;
          const max = Math.max(0,width-40);
          if (x === null) x = Math.max(0,max - 72);
          frame += dt;
          heart = Math.max(0,heart-dt);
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
          const asleep = !busy && !party && !heart && !near && !landing && !still && !drag && !flight && walk <= 0 && !curious && !spout && !y && rest>1 && frame>2;
          const air=!!(drag?.moved||flight||y||vy);
          const job=busy && !air && !landing && !heart && !party ? work : -1;
          const tap=heart && !drag ? reaction : -1;
          const mark=drag?.moved?'?':party?['★','✦','♫'][partyKind]:heart?['♥','♪','✦','!'][tap]:
            job>=0?'':curious&&!landing?'?':asleep?'z':'';
          sign.style.color=party?'#ffdb70':heart?'#ff91af':'#dae5ff';
          if(sign.textContent!==mark)sign.textContent=mark;
          sign.style.transform=still?'':party||heart?'translateY('+(-5+3*Math.sin(frame*11))+'px) scale(1.25)':asleep?'translateY('+(-3*Math.sin(frame*3))+'px)':'';
          const step=!still && !air && walk>0 && !near ? Math.sin(frame*5*Math.PI) : 0;
          const tail=still?0:Math.sin(frame*(hover?17:air?13:job>=0?6:near?7:walk>0?8:3.2));
          const blink=asleep||(!still&&frame%3.7>3.55);
          const time=still ? 0 : frame;
          const face=job>=0 ? x<32 : dir>0;
          const key=still ? [face,blink,air,asleep,job,tap,!!party].join('/') : time;
          if(key!==prev||drops.length||canvas.dataset.wet){
            drawWhaleFrame(canvas,{step,tail,blink,air,sleep:asleep,work:job,time,reaction:tap,party:!!party,partyKind},face,drops);
            prev=key;
            if (!!canvas.dataset.wet !== !!drops.length) canvas.dataset.wet=drops.length?'1':'';
            const action=party?'celebrate-'+partyKind:drag?'drag':tap>=0?'tap-'+tap:job>=0?'work-'+job:'idle';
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
          wrap.style.transform = 'translate3d('+x.toFixed(1)+'px,'+(y-lift).toFixed(1)+'px,0) rotate('+tilt+'deg) scale('+
            sx+','+size*(1-squash+breath+stretch)+')';
        };
      }
      function step(ts) {
        if (!card.isConnected || !stage.isConnected || window.__coOwner !== owner) {
          stage.remove();
          return;
        }
        requestAnimationFrame(step);
        if (document.hidden || !stage.clientWidth) { last=0; return; }
        const rect = card.getBoundingClientRect();
        const left = rect.left+12;
        stage.style.left = left+'px';
        const width=Math.max(40,rect.width-24);
        stage.style.width = width+'px';
        stage.style.top = (rect.top-62)+'px';
        stage.style.visibility = rect.width && rect.height ? 'visible' : 'hidden';
        const dt = last ? Math.min(.05,(ts-last)/1000) : 0;
        last=ts;
        if (ts>=nextCheck) {
          busy=taskSignal.phase ? taskSignal.phase==='running' : !!document.querySelector('[data-chat-running]:not([data-holding])');
          nextCheck=ts+300;
        }
        updatePet(dt,width,left,rect.top);
      }
      requestAnimationFrame(step);
    }

    function syncWhalePets() {
      if (window.__coOwner !== owner) return;
      const card = [...document.querySelectorAll('[data-composer-card]')].find(c=>c.getClientRects().length);
      if (card) mountWhaleOnComposer(card);
      else liveStage?.remove();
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

        for (const d of [30, 7]) {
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
        rightSpan.textContent = localState.hoverTip || '悬停指标或热力格查看明细';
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
      if (!getState().dashboard) return;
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
      }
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

    function scheduleDomSync() {
      if (window.__coOwner !== owner || syncTimer) return;
      syncTimer = requestAnimationFrame(() => {
        syncTimer = 0;
        updateViewModeAttr();
        const st = getState();
        if (!st.enabled) return;
        syncWhalePets();
        syncHeroDashboard();
      });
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
          enable: () => setEnabled(true),
          disable: () => setEnabled(false),
          toggle: () => setEnabled(!getState().enabled),
        };
      }
    }

    window.__coDispose = () => {
      domObserver?.disconnect();
      cancelAnimationFrame(syncTimer);
      liveStage?.remove();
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
            h('span', { className: 'dsh-co-settings-desc' }, '深邃黑曜石配色 + 鼠标交互 ASCII 字符矩阵与虹彩光环 + 输入框顶部 DeepSeek 像素小鲸 + 新会话实时统计仪表盘（开启时自动与纸质主题互斥切换）。')),
          h('button', {
            type: 'button',
            className: 'dsh-co-settings-btn' + (st.enabled ? ' is-on' : ''),
            'aria-pressed': st.enabled,
            onClick: () => setEnabled(!st.enabled),
          }, st.enabled ? '已开启 · 点击关闭' : '已关闭 · 点击开启')),
        st.enabled ? h('div', { className: 'dsh-co-sub-toggles' },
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
          }, (st.dashboard ? '✓ ' : '') + '新会话统计仪表盘')) : null
      );
    }

    function apply(ctx) {
      install();
      if (ctx.slots && typeof ctx.slots.inject === 'function') {
        ctx.slots.inject('conversation.input.right',()=>ctx.slots.register({
          name:'conversation.input.right',id:'cyber-whale-task',order:48
        },TaskWatcher));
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
