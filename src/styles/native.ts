/**
 * Strata's CSS for the browser's own pieces of a control: the `<select>` popup, autofill, the
 * caret, the date picker icon, number spinners, the search clear button, the file button,
 * scrollbars, `<details>` markers, `<pre>` and placeholders (polish pass 2026-12-22).
 *
 * **The select popup.** A native `<select>` opens the operating system's menu, with its own
 * (often blue) highlight, which no stylesheet can reach. Chromium 135+ (Chrome blog "A
 * customizable select", 2025-03-24; MDN "Customizable select elements" and `::picker()`, page
 * modified 2026-04-17) lets a page opt in with `appearance: base-select` on BOTH the select and
 * its `::picker(select)`; the picker is then an ordinary element in the top layer, anchored to the
 * select, and `option`, `option:checked`, `::checkmark` and `select:open` can be styled. Firefox
 * and Safari don't support it yet (MDN: "Limited availability"), so the whole block sits behind
 * `@supports (appearance: base-select)` and those browsers keep the closed select exactly as
 * before, with the native popup. That fallback popup still follows the theme through
 * `color-scheme` (set per theme by `@strutvane/ui`) and `accent-color` (below).
 *
 * In base-select mode Chromium lays the closed select out as a flex box, so a long choice wraps
 * to a second line (the 4 px block padding keeps it off the outline) instead of ending in an
 * ellipsis; an ellipsis needs a `<button><selectedcontent>` inside the select, which only
 * `@strutvane/ui` can render. From ui 0.5.2 it does (`[data-sv-part="select-button"]`), and Strata
 * ends a long choice with an ellipsis; on ui 0.5.1 the selector matches nothing.
 *
 * Strata's picker is a paper sheet with the ink outline and the 4 px popover slab; options are
 * pills that take the butter hover fill (ink on butter, 14.3:1 in both themes), the chosen option
 * is bold with a check, and keyboard focus adds the ring. Its pop-in runs only under
 * `prefers-reduced-motion: no-preference`, because the reduced-motion block's `*` selector does
 * not reach a `::picker()` pseudo-element.
 *
 * @module
 */
import { R } from './base.ts'

/** The select picker, opted in only where the browser supports it. */
export const SELECT_PICKER_CSS: string = `@supports (appearance:base-select){
${R} .strata-select select,${R} .strata-select select::picker(select){appearance:base-select}
${R} .strata-select select{display:flex;align-items:center;min-inline-size:6rem;padding-block:4px}
${R} .strata-select select::picker-icon{display:none}
${R} .strata-select [data-sv-part="select-button"]{display:flex;align-items:center;flex:1;min-inline-size:0;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:start}
${R} .strata-select selectedcontent{display:block;min-inline-size:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
${R} .strata-select select::picker(select){position-try-order:normal;margin-block:6px;padding:6px;max-block-size:min(20rem,60vh);background:var(--sv-surface);color:var(--sv-fg);border:2px solid var(--strata-outline);border-radius:var(--sv-radius-md);box-shadow:var(--strata-slab-3);scrollbar-width:thin}
${R} .strata-select option{display:flex;align-items:center;gap:8px;min-block-size:34px;padding:4px 10px;border-radius:calc(var(--sv-radius-md) - 4px);background:transparent;color:var(--sv-fg);font-weight:500;cursor:pointer;outline:none}
${R} .strata-select option::checkmark{order:1;margin-inline-start:auto;font-weight:700}
${R} .strata-select option:checked{font-weight:700}
${R} .strata-select option:hover,${R} .strata-select option:focus-visible{background:var(--strata-hover-fill);color:var(--strata-on-pastel)}
${R} .strata-select option:focus-visible{outline:2px solid var(--strata-on-pastel);outline-offset:-2px}
${R} .strata-select option:disabled{background:transparent;color:var(--sv-fg-muted);cursor:not-allowed}
${R} .strata-select-chevron{transition:transform var(--strata-dur-quick) var(--strata-ease-standard)}
${R} .strata-select select:open{border-color:var(--strata-outline)}
${R} .strata-select select:open+.strata-select-chevron{transform:rotate(180deg)}
@media (prefers-reduced-motion:no-preference){
${R} .strata-select select:open::picker(select){animation:strata-pop-in var(--strata-dur-base) var(--strata-ease-spring)}
}
}`

/** Native control internals, scrollbars and small elements. */
export const NATIVE_CSS: string = `
${R}{accent-color:var(--sv-accent);scrollbar-color:var(--sv-fg-muted) transparent}
${R} ::placeholder{color:var(--sv-fg-muted);opacity:1}
${R} .strata-control:autofill{-webkit-text-fill-color:var(--sv-fg);caret-color:var(--sv-fg);box-shadow:inset 0 0 0 100px var(--sv-accent-subtle)}
${R} .strata-control:autofill:focus-visible{box-shadow:inset 0 0 0 100px var(--sv-accent-subtle),3px 3px 0 var(--sv-accent-hover)}
${R} .strata-control[aria-invalid="true"]:autofill{box-shadow:inset 0 0 0 100px var(--sv-danger-subtle),3px 3px 0 var(--sv-danger)}
${R} .strata-control::-webkit-inner-spin-button{opacity:0.6;cursor:pointer}
${R} .strata-control::-webkit-inner-spin-button:hover{opacity:1}
${R} .strata-control::-webkit-search-cancel-button{cursor:pointer}
${R} .strata-control[type="file"]{display:flex;align-items:center;padding-block:3px;padding-inline:3px 14px;color:var(--sv-fg-muted);cursor:pointer}
${R} input[type="file"]::file-selector-button{min-height:calc(var(--sv-control-height) - 10px);margin-inline-end:12px;padding:0 14px;border:2px solid var(--strata-outline);border-radius:var(--strata-pill);background:var(--sv-surface);color:var(--sv-fg);font-family:var(--strata-font-display);font-size:0.8125rem;font-weight:700;cursor:pointer;transition:background-color var(--strata-dur-base) var(--strata-ease-standard)}
${R} input[type="file"]:hover::file-selector-button{background:var(--strata-hover-fill);color:var(--strata-on-pastel)}
${R} input[type="file"]:disabled::file-selector-button{background:var(--sv-surface-muted);color:var(--sv-fg-muted);border-color:var(--sv-border);cursor:not-allowed}
${R} summary{cursor:pointer}
${R} summary::marker{color:var(--sv-fg-muted)}
${R} summary:hover::marker{color:var(--sv-fg)}
${R} pre{font-family:var(--sv-font-mono);font-size:0.8125rem;white-space:pre-wrap;overflow-wrap:anywhere}
`
