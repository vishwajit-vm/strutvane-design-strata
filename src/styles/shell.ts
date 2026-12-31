/**
 * Strata's shell CSS: the frame, the paper sidebar, the floating top-bar pill, the page header,
 * the account screens' frame, and the drawer below 1024 px (spec §8.1).
 *
 * The current page in the sidebar is an ink pill in light. In dark it is a muted pill with the
 * stone outline, not a cream one: a 240 px cream bar was the brightest thing on the screen, louder
 * than the primary action.
 *
 * The top bar is sticky, so every focusable element keeps an 88 px `scroll-margin-top`: a control
 * focused by keyboard is never scrolled under the bar (WCAG 2.4.11). The spec puts
 * `scroll-padding-top` on the scroller, but the scroller is the document, outside the design root.
 *
 * The overflow rule (no sideways scroll at 375 px) is built in: every column that holds page
 * content has `min-width: 0`, widths above a phone use `min()`, and wide things (tables) scroll
 * inside their own positioned box.
 *
 * @module
 */
import { CAPS_LABEL, DARK, R } from './base.ts'

/** The page frame. */
export const SHELL_CSS: string = `
${R} .strata-shell{display:grid;grid-template-columns:var(--sv-sidebar-width) minmax(0,1fr);min-height:100vh;min-height:100dvh}
${R} .strata-shell-nav{min-width:0;position:sticky;top:0;height:100vh;height:100dvh;overflow-y:auto;scrollbar-width:thin;overscroll-behavior:contain;background:var(--sv-surface);border-inline-end:2px solid var(--strata-outline)}
${R} .strata-shell-body{min-width:0;display:flex;flex-direction:column}
${['a', 'button', 'input', 'select', 'textarea', 'summary', '[tabindex]'].map((el) => `${R} ${el}`).join(',')}{scroll-margin-top:88px}
${R} .strata-shell-body>main{flex:1;width:100%;min-width:0;max-width:min(100%,1440px);margin:0 auto;padding:24px;outline:none}
${R} main{min-width:0}
${R} .strata-scrim{position:fixed;inset:0;z-index:var(--strata-z-scrim);background:var(--sv-overlay);animation:strata-fade var(--strata-dur-base) var(--strata-ease-out)}
${R} .strata-sidebar{display:flex;flex-direction:column;gap:20px;padding:16px 12px 24px}
${R} .strata-brand{display:flex;align-items:center;gap:10px;min-height:48px;padding:0 6px;font-family:var(--strata-font-display);font-size:1.125rem;font-weight:800;letter-spacing:-0.03em}
${R} .strata-brand-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
${R} .strata-brand-name a{color:var(--sv-fg);text-decoration:none}
${R} .strata-brand-mark{flex:none;width:42px;height:42px;transition:transform var(--strata-dur-logo) var(--strata-ease-spring)}
${R} .strata-brand-mark:hover,${R} .strata-brand:hover .strata-brand-mark{transform:rotate(360deg)}
${R} .strata-brand-mark-disc{fill:var(--sv-accent-hover);stroke:var(--strata-outline);stroke-width:2}
${R} .strata-brand-mark-letter{fill:var(--sv-accent-fg);font-family:var(--strata-font-display);font-size:24px;font-weight:800}
${R} .strata-nav-group{display:grid;gap:8px}
${R} .strata-nav-group ul{list-style:none;margin:0;padding:0;display:grid;gap:2px}
${R} .strata-nav-heading{padding:0 12px}
${R} .strata-nav-link{display:flex;align-items:center;gap:10px;min-height:var(--sv-control-height);padding:0 12px;border:2px solid transparent;border-radius:var(--strata-pill);color:var(--sv-fg);font-weight:600;font-size:0.875rem;text-decoration:none;transition:transform var(--strata-dur-quick) var(--strata-ease-standard),background-color var(--strata-dur-quick) var(--strata-ease-standard)}
${R} .strata-nav-link:hover{background:var(--strata-hover-fill);color:var(--strata-on-pastel);transform:translateX(2px)}
${R} .strata-nav-link:dir(rtl):hover{transform:translateX(-2px)}
${R} .strata-nav-link[aria-current="page"]{background:var(--sv-fg);color:var(--sv-surface);border-color:var(--strata-outline);box-shadow:var(--strata-slab-1);font-weight:700}
${R} .strata-nav-link[aria-current="page"]:hover{background:var(--sv-fg);color:var(--sv-surface)}
${DARK} .strata-nav-link[aria-current="page"],${DARK} .strata-nav-link[aria-current="page"]:hover{background:var(--sv-surface-muted);color:var(--sv-fg)}
${R} .strata-nav-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
${R} .strata-nav-badge{padding:1px 8px;border-radius:var(--strata-pill);background:var(--sv-surface-muted);color:var(--sv-fg);font-family:var(--sv-font-mono);font-size:0.6875rem;font-weight:700;font-variant-numeric:tabular-nums}
${R} .strata-topbar{position:sticky;top:12px;z-index:var(--strata-z-topbar);display:flex;align-items:center;gap:8px;min-height:56px;margin:12px 24px 0;padding-block:0;padding-inline:16px 8px;background:var(--sv-surface);border:2px solid var(--strata-outline);border-radius:var(--strata-pill);box-shadow:var(--strata-elev-surface)}
${R} .strata-topbar-menu{display:none}
${R} .strata-topbar-search{flex:1;min-width:0;container-type:inline-size}
${R} .strata-topbar-search .strata-btn{width:min(480px,50vw,100%);justify-content:flex-start;color:var(--sv-fg-muted);background:var(--sv-bg);border-color:var(--sv-input);box-shadow:none;font-family:var(--sv-font-sans);font-weight:500;overflow:hidden}
${R} .strata-topbar-search .strata-btn:hover{background:var(--sv-bg);color:var(--sv-fg);transform:none;box-shadow:none}
${R} .strata-topbar-search kbd{margin-inline-start:auto}
@container (max-width:20rem){
${R} .strata-topbar-search kbd{display:none}
}
${R} .strata-topbar-actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px;min-width:0}
${R} .strata-topbar-actions>span{display:inline-flex;align-items:center;gap:6px;font-size:var(--sv-font-size-sm);color:var(--sv-fg-muted)}
${R} .strata-topbar-actions .strata-select select{width:auto}
${R} .strata-page-header{display:grid;gap:8px;margin-bottom:24px}
${R} .strata-page-header-top{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;min-height:28px}
${R} .strata-page-header-top [data-sv-part="back"]{min-height:28px;padding-inline:6px 10px;margin-inline-start:-6px;font-size:0.8125rem}
${R} .strata-page-header-top>[data-sv-part="breadcrumbs"]:not(:first-child){padding-inline-start:12px;border-inline-start:1px solid var(--sv-border)}
${R} .strata-page-header-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;min-height:40px}
${R} .strata-page-title{flex:1 1 16rem;min-width:0;display:grid;gap:4px}
${R} .strata-page-meta{color:var(--sv-fg-muted);font-size:var(--sv-font-size-sm);font-weight:500;font-variant-numeric:tabular-nums}
${R} .strata-page-actions{display:flex;flex-wrap:wrap;gap:8px}
${R} [data-sv-part="breadcrumbs"] ol{display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:0;padding:0;${CAPS_LABEL};color:var(--sv-fg-muted)}
${R} [data-sv-part="breadcrumbs"] li+li::before{content:"/";margin-inline-end:6px}
${R} [data-sv-part="breadcrumbs"] a{color:var(--sv-fg-muted);font-weight:700;text-decoration:none}
${R} [data-sv-part="breadcrumbs"] a:hover{color:var(--sv-fg);text-decoration:underline}
${R} [data-sv-part="breadcrumbs"] [aria-current="page"]{color:var(--sv-fg)}
${R} [data-sv-part="back"]{color:var(--sv-fg)}
${R} .strata-auth{display:grid;justify-items:center;align-content:start;min-height:100vh;min-height:100dvh;padding:10vh 16px 64px}
${R} .strata-auth-column{display:grid;justify-items:center;gap:24px;width:min(100%,26rem)}
${R} .strata-auth-top{display:flex;align-items:center;gap:12px}
${R} .strata-auth-top .strata-brand-mark{width:48px;height:48px}
${R} .strata-auth-app{font-family:var(--strata-font-display);font-size:1.75rem;font-weight:800;letter-spacing:-0.03em}
${R} .strata-auth-card{width:min(100%,26rem);padding:32px;background:var(--sv-surface);border:2.5px solid var(--strata-outline);border-radius:var(--sv-radius-lg);box-shadow:var(--strata-elev-raised);animation:strata-pop-in var(--strata-dur-chip) var(--strata-ease-spring)}
${R} .strata-auth-card h1{margin-bottom:24px;font-size:var(--sv-font-size-lg);font-weight:750;line-height:1.15;letter-spacing:-0.02em}
${R} .strata-auth-hero{display:none}
${R} .strata-hero-title{font-size:clamp(2.25rem,1.5rem + 3vw,3.5rem);animation:strata-rise var(--strata-dur-reveal) var(--strata-ease-out)}
${R} .strata-squiggle{position:relative;display:inline-block;color:var(--strata-display-accent)}
${R} .strata-squiggle::after{content:"";position:absolute;left:0;right:0;bottom:-0.12em;height:7px;background-image:radial-gradient(circle at 50% 0,transparent 3.5px,var(--strata-outline) 4px 5.5px,transparent 6px);background-size:10px 7px;background-repeat:repeat-x;animation:strata-squig 1.2s linear infinite}
${R} [data-sv-part="sign-in"],${R} [data-sv-part="verify-email"],${R} [data-sv-part="confirm-password"],${R} [data-sv-part="forgot-password"],${R} [data-sv-part="reset-password"]{display:grid;gap:16px}
${R} [data-sv-part="sign-in"] .strata-field,${R} [data-sv-part="verify-email"] .strata-field,${R} [data-sv-part="confirm-password"] .strata-field,${R} [data-sv-part="forgot-password"] .strata-field,${R} [data-sv-part="reset-password"] .strata-field{margin:0}
${R} .strata-auth-card .strata-btn-primary{width:100%;min-height:calc(var(--sv-control-height) + 8px)}
${R} [data-sv-part="forgot-password-link"] a{color:var(--sv-accent-text);font-weight:600}
${R} [data-sv-part="form-error"]{color:var(--sv-danger-text);font-size:var(--sv-font-size-sm);font-weight:600}
${R} [data-sv-part="form-error"]:empty{display:none}
${R} [data-sv-part="form-error"]:not(:empty){animation:strata-shake 350ms var(--strata-ease-standard) 1}
@media (min-width:64rem){
${R} .strata-auth[data-strata-flourish]{grid-template-columns:minmax(0,1fr) minmax(0,26rem);gap:48px;align-items:center;justify-items:stretch;padding-inline:48px;max-width:min(100%,1280px);margin:0 auto}
${R} .strata-auth[data-strata-flourish] .strata-auth-hero{display:grid;gap:24px;min-width:0}
}
@media (min-width:80rem){
${R} .strata-shell-body>main{padding:32px}
}
@media (max-width:63.99rem){
${R} .strata-shell{grid-template-columns:minmax(0,1fr)}
${R} .strata-shell-nav{display:none}
${R} .strata-shell[data-nav-open] .strata-shell-nav{display:block;position:fixed;inset-block:0;inset-inline-start:0;z-index:var(--strata-z-drawer);width:min(85vw,var(--sv-sidebar-width));padding-bottom:env(safe-area-inset-bottom);box-shadow:var(--strata-elev-overlay);animation:strata-drawer-in var(--strata-dur-enter) var(--strata-ease-out)}
${R} .strata-shell[data-nav-open] .strata-shell-nav:dir(rtl){animation-name:strata-drawer-in-end}
${R} .strata-topbar{margin:8px 8px 0}
${R} .strata-topbar-menu{display:block}
${R} .strata-shell-body>main{padding:16px max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))}
}
@media (max-width:40rem){
${R} .strata-topbar{flex-wrap:wrap;padding:6px 8px;border-radius:calc(var(--sv-radius-lg) + 2px)}
${R} .strata-topbar-search kbd{display:none}
${R} .strata-topbar-search{order:3;flex:1 1 100%;padding-bottom:4px}
${R} .strata-topbar-search .strata-btn{width:100%}
${R} .strata-topbar-actions{margin-inline-start:auto}
${R} .strata-auth{padding-top:6vh}
${R} .strata-auth-card{padding:24px}
}
`
