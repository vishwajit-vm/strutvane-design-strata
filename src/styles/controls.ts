/**
 * Strata's control CSS: buttons, inputs, select, checkbox and form fields (spec §8.2–8.5).
 *
 * Buttons are pills with a 2 px ink outline and a hard slab; on hover they lift up-left by 2 px
 * while the slab grows by 2 px, on press they sink flat. Primary buttons rest at the deeper
 * accent and light up to the exact portfolio orange while lifted; their text is always ink.
 * Controls are cream fields (light) with an `input` outline that reaches 3:1 (WCAG 1.4.11); focus
 * is the ring plus an orange slab and a 1 px lift.
 *
 * Disabled buttons are a quiet flat pill: muted fill, muted text (4.5:1) and a hairline outline,
 * with no slab. Not dashed: a dashed outline reads as a placeholder or drop zone, and on the
 * sign-in card (whose button waits for both fields) it made the most important action look
 * unfinished. Not opacity: that turned the primary into a washed-out pink.
 *
 * @module
 */
import { R } from './base.ts'

/** Buttons, inputs and fields. */
export const CONTROLS_CSS: string = `
${R} .strata-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;max-width:100%;min-height:var(--sv-control-height);padding:0 18px;border:2px solid var(--strata-outline);border-radius:var(--strata-pill);background:var(--sv-surface);color:var(--sv-fg);font-family:var(--strata-font-display);font-size:0.875rem;font-weight:700;line-height:1;white-space:nowrap;cursor:pointer;box-shadow:var(--strata-slab-2);transition:transform var(--strata-dur-quick) var(--strata-ease-standard),box-shadow var(--strata-dur-quick) var(--strata-ease-standard),background-color var(--strata-dur-base) var(--strata-ease-standard),color var(--strata-dur-instant) var(--strata-ease-standard)}
${R} .strata-btn:hover{transform:translate(-2px,-2px);box-shadow:var(--strata-slab-4)}
${R} .strata-btn:active{transform:translate(2px,2px);box-shadow:var(--strata-slab-0)}
${R} .strata-btn:focus-visible{transform:none}
${R} .strata-btn-secondary:hover{background:var(--strata-hover-fill);color:var(--strata-on-pastel)}
${R} .strata-btn-primary{background:var(--sv-accent);color:var(--sv-accent-fg)}
${R} .strata-btn-primary:hover,${R} .strata-btn-primary:active{background:var(--sv-accent-hover);color:var(--sv-accent-fg)}
${R} .strata-btn-danger{background:var(--sv-danger);color:var(--sv-danger-fg)}
${R} .strata-btn-danger:hover,${R} .strata-btn-danger:active{background:var(--sv-danger-hover);color:var(--sv-danger-fg)}
${R} .strata-btn-ghost{background:transparent;border-color:transparent;box-shadow:none;color:var(--sv-fg)}
${R} .strata-btn-ghost:hover{background:var(--strata-hover-fill);color:var(--strata-on-pastel);transform:translateY(-1px);box-shadow:none}
${R} .strata-btn-ghost:active{transform:none;box-shadow:none}
${R} .strata-btn-sm{min-height:calc(var(--sv-control-height) * 0.8889);padding:0 12px;font-size:0.8125rem;gap:6px}
${R} .strata-btn-icon{padding:0;width:var(--sv-control-height);min-width:var(--sv-control-height);border-radius:50%}
${R} .strata-btn-icon.strata-btn-sm{width:calc(var(--sv-control-height) * 0.8889);min-width:calc(var(--sv-control-height) * 0.8889)}
${R} .strata-btn[aria-pressed="true"]{background:var(--sv-fg);color:var(--sv-surface)}
${R} .strata-btn:disabled,${R} .strata-btn[aria-disabled="true"],${R} .strata-btn:disabled:hover,${R} .strata-btn[aria-disabled="true"]:hover,${R} .strata-btn:disabled:active,${R} .strata-btn[aria-disabled="true"]:active{background:var(--sv-surface-muted);color:var(--sv-fg-muted);border-color:var(--sv-border);cursor:not-allowed;transform:none;box-shadow:var(--strata-slab-0)}
${R} .strata-btn-ghost:disabled,${R} .strata-btn-ghost[aria-disabled="true"],${R} .strata-btn-ghost:disabled:hover,${R} .strata-btn-ghost[aria-disabled="true"]:hover,${R} .strata-btn-ghost:disabled:active,${R} .strata-btn-ghost[aria-disabled="true"]:active{background:transparent;border-color:transparent;color:var(--sv-fg-muted)}
${R} .strata-btn[aria-busy="true"]{cursor:progress;transform:none;box-shadow:var(--strata-slab-2)}
${R} .strata-spinner{flex:none;width:14px;height:14px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:strata-spin 1s linear infinite}
${R} .strata-btn .strata-icon{transition:transform var(--strata-dur-base) var(--strata-ease-spring)}
${R} .strata-close:hover .strata-icon,${R} .strata-close:hover{transform:rotate(90deg)}
${R} .strata-btn:disabled .strata-icon,${R} .strata-btn[aria-disabled="true"] .strata-icon{transform:none}
${R} .strata-control{width:100%;max-width:100%;min-height:var(--sv-control-height);padding:0 14px;caret-color:var(--sv-accent-text);border:2px solid var(--sv-input);border-radius:var(--sv-radius-md);background:var(--sv-bg);color:var(--sv-fg);font:inherit;font-weight:500;line-height:1.4;transition:transform var(--strata-dur-quick) var(--strata-ease-standard),box-shadow var(--strata-dur-quick) var(--strata-ease-standard),border-color var(--strata-dur-quick) var(--strata-ease-standard)}
${R}[data-sv-theme="dark"] .strata-control{background:var(--sv-surface-subtle)}
${R} .strata-control::placeholder{color:var(--sv-fg-muted);opacity:1}
${R} .strata-control:hover{border-color:var(--strata-outline)}
${R} .strata-control:focus-visible{outline:2.5px solid var(--sv-ring);outline-offset:2px;box-shadow:3px 3px 0 var(--sv-accent-hover);transform:translate(-1px,-1px)}
${R} .strata-control[aria-invalid="true"]{border-color:var(--sv-danger);box-shadow:3px 3px 0 var(--sv-danger)}
${R} .strata-control:disabled{background:var(--sv-surface-muted);color:var(--sv-fg-muted);cursor:not-allowed}
${R} .strata-control:read-only:not(select){border-style:dashed}
${R} .strata-control[type="number"],${R} .strata-control[inputmode="decimal"],${R} .strata-control[inputmode="numeric"]{font-family:var(--sv-font-mono);font-variant-numeric:tabular-nums;text-align:end}
${R} .strata-control[autocomplete="one-time-code"]{width:min(100%,16rem);font-family:var(--sv-font-mono);font-size:1.5rem;letter-spacing:0.4em;text-align:center}
${R} .strata-control::-webkit-calendar-picker-indicator{opacity:0.75;cursor:pointer;border-radius:var(--sv-radius-sm);padding:2px}
${R} .strata-control::-webkit-calendar-picker-indicator:hover{opacity:1;background:var(--strata-hover-fill)}
${R} .strata-textarea{min-height:96px;padding:10px 14px;resize:vertical}
${R} .strata-select{position:relative;display:inline-flex;align-items:center;max-width:100%;min-width:0}
${R} .strata-select select{appearance:none;-webkit-appearance:none;padding-inline-end:40px;cursor:pointer;text-overflow:ellipsis}
${R} .strata-select select:disabled{cursor:not-allowed}
${R} .strata-select:has(select:disabled) .strata-select-chevron{color:var(--sv-fg-muted)}
${R} .strata-select-chevron{position:absolute;inset-inline-end:12px;width:18px;height:18px;pointer-events:none;color:var(--sv-fg)}
${R} .strata-checkbox{position:relative;display:inline-grid;place-items:center;flex:none;width:24px;height:24px;vertical-align:middle}
${R} .strata-checkbox input{appearance:none;-webkit-appearance:none;width:20px;height:20px;margin:0;border:2px solid var(--sv-input);border-radius:min(var(--sv-radius-sm),6px);background:var(--sv-surface);box-shadow:var(--strata-slab-1);cursor:pointer;transition:background-color var(--strata-dur-quick) var(--strata-ease-standard),border-color var(--strata-dur-quick) var(--strata-ease-standard)}
${R} .strata-checkbox input:hover{border-color:var(--strata-outline)}
${R} .strata-checkbox input:checked,${R} .strata-checkbox input:indeterminate{background:var(--sv-fg);border-color:var(--strata-outline)}
${R} .strata-checkbox input:disabled{background:var(--sv-surface-muted);border-color:var(--sv-fg-muted);border-style:dashed;box-shadow:none;cursor:not-allowed}
${R} .strata-checkbox input:disabled:checked{background:var(--sv-fg-muted);border-style:solid}
${R} .strata-checkbox input[aria-invalid="true"]{border-color:var(--sv-danger);box-shadow:2px 2px 0 var(--sv-danger)}
${R} .strata-checkbox-tick{position:absolute;width:14px;height:14px;pointer-events:none;color:var(--sv-surface);stroke-width:3;opacity:0}
${R} .strata-checkbox input:checked+.strata-checkbox-tick{opacity:1;animation:strata-tick var(--strata-dur-quick) var(--strata-ease-spring)}
${R} .strata-checkbox:has(input:indeterminate)::after{content:"";position:absolute;width:10px;height:2.5px;border-radius:2px;background:var(--sv-surface);pointer-events:none}
${R} .strata-field{display:grid;gap:6px;min-width:0;margin-bottom:16px}
${R} .strata-field>.strata-select{display:flex}
${R} .strata-field>.strata-select select{width:100%}
${R} .strata-field>div{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0}
${R} .strata-field>div>.strata-control,${R} .strata-field>div>.strata-select{flex:1 1 12rem;min-width:0}
${R} .strata-field>div>.strata-select select{width:100%}
${R} .strata-label{font-size:0.8125rem;font-weight:600;line-height:1.3;color:var(--sv-fg)}
${R} .strata-required{margin-inline-start:2px;color:var(--sv-danger-text)}
${R} .strata-help{color:var(--sv-fg-muted);font-size:var(--sv-font-size-sm);font-weight:500;line-height:1.4}
${R} .strata-error{display:flex;align-items:flex-start;gap:6px;color:var(--sv-danger-text);font-size:var(--sv-font-size-sm);font-weight:600;line-height:1.4}
${R} .strata-error .strata-icon{margin-top:1px}
`
