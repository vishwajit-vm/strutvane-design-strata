/**
 * Strata's surface CSS: cards, badges, alerts, the table, chips, skeletons, dialogs, popovers and
 * toasts (spec §8.6–8.13).
 *
 * Paper on cream: every surface has a 2 px outline and a hard slab. Data stays calm: the table
 * frames the data, rows keep hairline rules and a quiet hover (never butter, never motion).
 *
 * The table's `<caption>` stays for screen readers but is hidden visually: every list already has
 * a visible heading with the same name right above it, and the caption read as a stray grey word
 * inside the frame. Row actions are muted (they repeat on every row, so they must not out-shout
 * the data) and the actions column sits at the end edge, where people look for it.
 *
 * A table wider than its card scrolls inside it; a 4 px ink edge appears on the side that has
 * more columns (scroll-attached bars under paper covers that scroll with the content), so a phone
 * user can see the table continues. No script, no colour literal.
 *
 * A popover's bare `<div>` children are item rows (the column picker: a checkbox and its label)
 * and get the hover row. Children ui names with `data-sv-part` are skipped: since ui 0.6.1 the
 * workspace switcher and user menu put containers straight under the popover (`workspace-list`,
 * `user-menu-identity`, `user-menu-items`), and a flex row on those laid 50 workspaces side by
 * side in a 1,408 px popover (design-strata#31). account-menus.ts lays those parts out.
 *
 * @module
 */
import { CAPS_LABEL, R } from './base.ts'

/** Content surfaces and floating layers. */
export const SURFACES_CSS: string = `
${R} .strata-card{min-width:0;padding:20px;background:var(--sv-surface);border:2px solid var(--strata-outline);border-radius:var(--sv-radius-lg);box-shadow:var(--strata-elev-surface);overflow:hidden}
${R} .strata-card>h2:first-child,${R} .strata-card>h3:first-child{margin:-20px -20px 16px;padding:16px 20px 12px;font-size:1.0625rem;font-weight:700;line-height:1.25;letter-spacing:-0.01em;border-bottom:1px solid var(--sv-border)}
${R} .strata-card>h2:only-child,${R} .strata-card>h3:only-child{margin-bottom:-20px;border-bottom:0}
${R} .strata-badge{display:inline-flex;align-items:center;gap:6px;max-width:100%;min-height:22px;padding:2px 10px;border:1.5px solid var(--strata-outline);border-radius:var(--strata-pill);background:var(--sv-surface-muted);color:var(--sv-fg);font-family:var(--sv-font-mono);font-size:0.6875rem;font-weight:700;line-height:1.2;letter-spacing:0.05em;text-transform:uppercase;white-space:nowrap;box-shadow:var(--strata-slab-0)}
${R} .strata-badge.strata-tone-accent{background:var(--sv-accent-subtle);color:var(--sv-accent-text)}
${R} .strata-badge.strata-tone-success{background:var(--sv-success-subtle);color:var(--sv-success-text)}
${R} .strata-badge.strata-tone-warning{background:var(--sv-warning-subtle);color:var(--sv-warning-text)}
${R} .strata-badge.strata-tone-danger{background:var(--sv-danger-subtle);color:var(--sv-danger-text)}
${R} .strata-tone-success>.strata-dot{background:var(--sv-success)}
${R} .strata-tone-warning>.strata-dot{background:var(--sv-warning)}
${R} .strata-tone-danger>.strata-dot{background:var(--sv-danger)}
${R} .strata-tone-accent>.strata-dot,${R} .strata-tone-info>.strata-dot{background:var(--sv-accent)}
${R} .strata-live{animation:strata-ping 1.6s var(--strata-ease-out) infinite}
${R} .strata-alert{display:flex;align-items:flex-start;gap:10px;margin:0 0 12px;padding:12px 14px;border:2px solid var(--strata-outline);border-radius:var(--sv-radius-md);background:var(--sv-surface-subtle);color:var(--sv-fg);overflow-wrap:anywhere}
${R} .strata-alert>.strata-icon{margin-top:1px}
${R} .strata-alert-body{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
${R} .strata-alert:focus-visible{outline-offset:2px}
${R} .strata-alert.strata-tone-info{background:var(--sv-accent-subtle);color:var(--sv-fg)}
${R} .strata-alert.strata-tone-success{background:var(--sv-success-subtle);color:var(--sv-fg)}
${R} .strata-alert.strata-tone-warning{background:var(--sv-warning-subtle);color:var(--sv-fg)}
${R} .strata-alert.strata-tone-danger{background:var(--sv-danger-subtle);color:var(--sv-fg)}
${R} .strata-alert.strata-tone-danger>.strata-icon{color:var(--sv-danger-text)}
${R} .strata-alert.strata-tone-warning>.strata-icon{color:var(--sv-warning-text)}
${R} .strata-alert.strata-tone-success>.strata-icon{color:var(--sv-success-text)}
${R} .strata-alert.strata-tone-info>.strata-icon{color:var(--sv-accent-text)}
${R} .strata-table-scroll{position:relative;max-width:100%;overflow-x:auto;background:linear-gradient(to right,var(--sv-surface) 4px,transparent 4px) left/4px 100% no-repeat local,linear-gradient(to left,var(--sv-surface) 4px,transparent 4px) right/4px 100% no-repeat local,linear-gradient(to right,var(--strata-outline) 4px,transparent 4px) left/4px 100% no-repeat scroll,linear-gradient(to left,var(--strata-outline) 4px,transparent 4px) right/4px 100% no-repeat scroll,var(--sv-surface);border:2px solid var(--strata-outline);border-radius:var(--sv-radius-md);box-shadow:var(--strata-elev-surface);scrollbar-width:thin}
${R} .strata-table{width:100%;border-collapse:separate;border-spacing:0;font-size:var(--sv-font-size);font-variant-numeric:tabular-nums}
${R} .strata-table caption{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}
${R} .strata-table th,${R} .strata-table td{height:var(--sv-row-height);padding:0 14px;text-align:start;white-space:nowrap;border-bottom:1px solid var(--sv-border)}
${R} .strata-table[data-sv-density="compact"] th,${R} .strata-table[data-sv-density="compact"] td{padding:0 10px}
${R} .strata-table tbody tr:last-child>*{border-bottom:0}
${R} .strata-table thead th{position:sticky;top:0;z-index:var(--strata-z-sticky);background:var(--sv-surface-subtle);color:var(--sv-fg-muted);${CAPS_LABEL};border-bottom:2px solid var(--strata-outline)}
${R} .strata-table th button{display:inline-flex;align-items:center;gap:4px;min-height:24px;padding:0 6px;margin:0 -6px;border:0;border-radius:var(--strata-pill);background:none;color:inherit;font:inherit;letter-spacing:inherit;text-transform:inherit;cursor:pointer}
${R} .strata-table th button:hover{background:var(--strata-hover-fill);color:var(--strata-on-pastel)}
${R} .strata-table th[aria-sort="ascending"],${R} .strata-table th[aria-sort="descending"]{color:var(--sv-fg)}
${R} .strata-table th[aria-sort="none"] button>span[aria-hidden="true"]::after{content:"↕";content:"↕"/"";margin-inline-start:2px;opacity:0.55}
${R} .strata-table th[aria-sort="none"] button:hover>span[aria-hidden="true"]::after{opacity:1}
${R} .strata-table th[aria-sort="ascending"] button>span[aria-hidden="true"],${R} .strata-table th[aria-sort="descending"] button>span[aria-hidden="true"]{color:var(--sv-accent-text)}
${R} .strata-table tbody tr{transition:background-color var(--strata-dur-instant) var(--strata-ease-standard)}
${R} .strata-table tbody tr:hover{background:var(--sv-surface-muted)}
${R} .strata-table tbody tr[aria-selected="true"]{background:var(--sv-accent-subtle);box-shadow:inset 3px 0 0 var(--sv-accent)}
${R} .strata-table tbody tr[aria-selected="true"]:dir(rtl){box-shadow:inset -3px 0 0 var(--sv-accent)}
${R} .strata-table td a{color:var(--sv-fg);font-weight:600;text-decoration:none}
${R} .strata-table td a:hover{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px;text-decoration-color:var(--sv-accent-text)}
${R} .strata-table td .strata-btn-sm{min-height:calc(var(--sv-row-height) * 0.65);box-shadow:none}
${R} .strata-table td .strata-btn-ghost{color:var(--sv-fg-muted);font-weight:600}
${R} .strata-table td .strata-btn-ghost:hover{color:var(--strata-on-pastel)}
${R} .strata-table td:last-child:has(>.strata-btn),${R} .strata-table:has(tbody td:last-child>.strata-btn) thead th:last-child{text-align:end}
${R} .strata-table td .strata-btn-sm:hover{transform:none;box-shadow:none}
${R} .strata-card .strata-table-scroll,${R} [data-sv-part="related"] .strata-table-scroll{border-width:2px;box-shadow:none}
${R} .strata-chip{display:inline-flex;align-items:center;gap:2px;max-width:100%;min-height:32px;padding:4px 6px 4px 12px;border:2px solid var(--strata-outline);border-radius:var(--strata-pill);background:var(--sv-surface);color:var(--sv-fg);font-size:0.8125rem;font-weight:600;box-shadow:var(--strata-slab-1);transition:transform var(--strata-dur-chip) var(--strata-ease-bounce),box-shadow var(--strata-dur-chip) var(--strata-ease-bounce),background-color var(--strata-dur-chip) var(--strata-ease-bounce)}
${R} .strata-chip:hover{transform:translate(-2px,-4px) rotate(-3deg);box-shadow:4px 6px 0 var(--strata-slab);background:var(--strata-lilac);color:var(--strata-on-pastel)}
${R} [data-sv-part="chip-list"]>li:nth-child(6n+2) .strata-chip:hover{background:var(--strata-mint)}
${R} [data-sv-part="chip-list"]>li:nth-child(6n+3) .strata-chip:hover{background:var(--strata-sky)}
${R} [data-sv-part="chip-list"]>li:nth-child(6n+4) .strata-chip:hover{background:var(--strata-peach)}
${R} [data-sv-part="chip-list"]>li:nth-child(6n+5) .strata-chip:hover{background:var(--strata-rose)}
${R} [data-sv-part="chip-list"]>li:nth-child(6n+6) .strata-chip:hover{background:var(--strata-butter)}
${R} .strata-chip-label{min-width:0;overflow-wrap:anywhere}
${R} .strata-chip .strata-btn{min-height:24px;min-width:24px;width:24px;padding:0;border:0;border-radius:50%;background:transparent;color:inherit;box-shadow:none}
${R} .strata-chip .strata-btn:hover{background:transparent;transform:rotate(90deg);box-shadow:none}
${R} .strata-skeleton{display:grid;gap:10px;padding:12px 0}
${R} .strata-skeleton span{display:block;height:12px;border-radius:var(--strata-pill);background:var(--sv-surface-muted);animation:strata-pulse 1.4s ease-in-out infinite}
${R} .strata-skeleton span:nth-child(4n+2){width:92%}
${R} .strata-skeleton span:nth-child(4n+3){width:76%}
${R} .strata-skeleton span:nth-child(4n){width:84%}
${R} .strata-overlay{position:fixed;inset:0;z-index:var(--strata-z-dialog);display:grid;place-items:start center;padding:max(12vh,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));overscroll-behavior:contain;overflow-y:auto;background:var(--sv-overlay);animation:strata-fade var(--strata-dur-base) var(--strata-ease-out)}
${R} .strata-dialog{width:min(100%,36rem);max-width:100%;max-height:calc(100dvh - 36px);overscroll-behavior:contain;overflow-wrap:anywhere;overflow:auto;padding:24px;background:var(--sv-surface);color:var(--sv-fg);border:2.5px solid var(--strata-outline);border-radius:calc(var(--sv-radius-lg) + 4px);box-shadow:var(--strata-elev-overlay);outline:none;animation:strata-modal-in var(--strata-dur-modal) var(--strata-ease-modal)}
${R} .strata-dialog-sm{width:min(100%,28rem)}
${R} .strata-dialog-lg{width:min(100%,52rem)}
${R} .strata-dialog-title{margin-bottom:8px}
${R} .strata-dialog-description{color:var(--sv-fg-muted);margin-bottom:16px}
${R} .strata-dialog .strata-field:last-child{margin-bottom:0}
${R} .strata-dialog-footer{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px;margin-top:20px;padding-top:16px;border-top:1px solid var(--sv-border)}
${R} .strata-dialog [type="text"][aria-describedby]{font-family:var(--sv-font-mono)}
${R} .strata-popover{position:absolute;z-index:var(--strata-z-popover);min-width:min(220px,calc(100vw - 32px));max-width:calc(100vw - 32px);max-height:min(420px,70vh);overflow-y:auto;padding:6px;background:var(--sv-surface);border:2px solid var(--strata-outline);border-radius:var(--sv-radius-md);box-shadow:var(--strata-slab-3);animation:strata-pop-in var(--strata-dur-base) var(--strata-ease-spring)}
${R} .strata-popover>div:not([data-sv-part]){display:flex;align-items:center;gap:8px;min-height:32px;padding:0 8px;border-radius:calc(var(--sv-radius-md) - 4px)}
${R} .strata-popover>div:not([data-sv-part]):hover,${R} .strata-popover>div:not([data-sv-part]):focus-within{background:var(--strata-hover-fill);color:var(--strata-on-pastel)}
${R} .strata-popover label{flex:1;cursor:pointer}
${R} [data-sv-part="toasts"]{position:fixed;inset-inline:max(16px,env(safe-area-inset-left)) max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:var(--strata-z-toast);display:grid;justify-items:end;gap:8px;pointer-events:none}
${R} .strata-toast{display:flex;flex-wrap:wrap;align-items:center;gap:10px;max-width:min(380px,100vw - 36px,100%);padding:10px 14px;background:var(--sv-surface);color:var(--sv-fg);border:2px solid var(--strata-outline);border-radius:calc(var(--sv-radius-md) + 3px);box-shadow:var(--strata-slab-3);font-size:0.84375rem;font-weight:600;line-height:1.4;pointer-events:auto;animation:strata-toast-in var(--strata-dur-modal) var(--strata-ease-spring)}
${R} .strata-toast.strata-tone-success{background:var(--sv-success-subtle)}
${R} .strata-toast.strata-tone-danger{background:var(--sv-danger-subtle)}
${R} .strata-toast-message{flex:1 1 12rem;min-width:0;overflow-wrap:anywhere}
${R} .strata-toast .strata-btn{box-shadow:none}
${R} .strata-toast.strata-tone-success>.strata-icon{color:var(--sv-success-text)}
${R} .strata-toast.strata-tone-danger>.strata-icon{color:var(--sv-danger-text)}
@media (min-width:64rem){
${R} .strata-card{padding:24px}
${R} .strata-card>h2:first-child,${R} .strata-card>h3:first-child{margin:-24px -24px 16px;padding:18px 24px 14px}
${R} .strata-card>h2:only-child,${R} .strata-card>h3:only-child{margin-bottom:-24px}
}
@media (max-width:40rem){
${R} [data-sv-part="toasts"]{justify-items:stretch}
${R} .strata-toast{max-width:100%}
${R} .strata-overlay{padding-top:max(8vh,env(safe-area-inset-top))}
${R} .strata-dialog{padding:20px;max-height:calc(100dvh - 8vh - 16px)}
${R} .strata-dialog-footer>.strata-btn{flex:1 1 auto}
}
`
