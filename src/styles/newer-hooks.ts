/**
 * Strata's CSS for the hooks `@strutvane/ui` 0.5.2 added to the Design contract (the follow-ups
 * from the Strata review, ui#21): typed and numeric list columns, enum badges, truncated cell
 * values, the tooltip, the list viewport with a sticky header, and the drawer's close button. The
 * closed select's `select-button` lives with the select picker (native.ts), where it belongs, and
 * the document's own background needs no rule here (see below).
 *
 * Strata's peer floor is ui 0.5.2 because of these rules and the `Tooltip` skin: on ui 0.5.0 or
 * 0.5.1 nothing would match and lists would lose their number alignment, badges and truncation.
 *
 * - **Numbers** (ui's numeric set: `integer`, `bigInteger`, `float`, `decimal`, `money`,
 *   `percent`, which ui marks `data-sv-align="end"` in lists) right-align with tabular figures,
 *   so digits and decimal points line up down a column, header included. On the record page the
 *   same types keep tabular figures but stay start-aligned under their label.
 * - **Enum badges** in a dense table take a hairline instead of the ink outline: twenty-five ink
 *   pills down one column outweighed the data. Records keep the full badge.
 * - **Long values** end in an ellipsis at 28 rem (70 % of a phone: a `max-width` on a `td` is
 *   ignored in table layout, hence ui's `cell-value` span); the behaviour sets the full text as
 *   `title` when one is cut off, and screen readers always get all of it.
 * - **Tooltip** (Strata's own skin, spec §8.11): an ink slip with paper text (cream with ink in
 *   dark), 8 px below its anchor, rising 6 px into place over 200 ms. It is `aria-hidden` (the
 *   control's name already says it); the rise is stopped by the reduced-motion block like every
 *   animation under the root. A transparent border becomes a real one under forced colours, where
 *   backgrounds are dropped and the slip would otherwise be invisible.
 * - **Sticky header**: from 48 rem the list's scroll box is its viewport, bounded to the window,
 *   so the sticky `<th>` (surfaces.ts) stays in view while the rows scroll. Phones keep one page
 *   scroll: a nested scroll box on a small screen traps the thumb.
 * - **Drawer close**: 44 × 44 px at the top end of the drawer, hidden where the sidebar is not a
 *   drawer (64 rem, the same breakpoint as the shell).
 * - **The document follows the theme** without a Strata rule: ui writes `color-scheme` and the
 *   `bg` token on `:root[data-sv-theme]` (Strata's cream or ink ground) and keeps the attribute in
 *   step, so the page scrollbar and the overscroll area match. Strata never styles `html` itself
 *   (every rule stays under its root), which also keeps `documentTheme={false}` embeds untouched.
 *
 * @module
 */
import { R } from './base.ts'

/**
 * The field types ui 0.5.2 treats as numeric (its `NUMERIC_TYPES`, which also decides
 * `data-sv-align="end"` in lists). Copied rather than imported, because a design imports only
 * `@strutvane/ui/design`; `test/ui-hooks.test.tsx` fails if ui's set and this list drift apart.
 */
export const NUMERIC_FIELD_TYPES: readonly string[] = Object.freeze([
  'integer',
  'bigInteger',
  'float',
  'decimal',
  'money',
  'percent',
])

/**
 * The record values of a numeric type (record fields carry the type, not the align hint). One
 * full, root-scoped selector per type rather than `:is(a,b)`: a comma inside `:is()` would split
 * into unscoped pieces for every tool that reads selector lists by commas (ui's token resolver,
 * the scoping test).
 */
const NUMERIC_DETAIL: string = NUMERIC_FIELD_TYPES.map(
  (type) => `${R} [data-sv-part="details"]>div[data-sv-type="${type}"] dd`,
).join(',')

/** Styling for the ui 0.5.2 hooks and Strata's tooltip skin. */
export const NEWER_HOOKS_CSS: string = `
${R} .strata-table [data-sv-align="end"]{text-align:end;font-variant-numeric:tabular-nums}
${R} .strata-table td[data-sv-type="enum"] .strata-badge{border-color:var(--sv-border)}
${R} .strata-table [data-sv-part="cell-value"]{display:block;max-width:min(28rem,70vw);overflow:hidden;text-overflow:ellipsis}
${NUMERIC_DETAIL}{font-variant-numeric:tabular-nums}
${R} [data-sv-part="tooltip-anchor"]{position:relative;display:inline-flex}
${R} .strata-tooltip{position:absolute;top:calc(100% + 8px);inset-inline-start:0;z-index:var(--strata-z-popover);width:max-content;max-width:min(18rem,calc(100vw - 32px));padding:8px 12px;background:var(--sv-fg);color:var(--sv-surface);border:1px solid transparent;border-radius:var(--sv-radius-md);font-family:var(--sv-font-sans);font-size:0.8125rem;font-weight:600;line-height:1.35;letter-spacing:normal;text-transform:none;white-space:normal;animation:strata-tip-in var(--strata-dur-base) var(--strata-ease-out)}
${R} .strata-shell-nav>[data-sv-part="drawer-close"]{display:flex;width:44px;min-width:44px;min-height:44px;margin-block:8px 0;margin-inline:auto 8px}
@media (min-width:48rem){
${R} [data-sv-viewport="table"]{max-height:max(20rem,calc(100dvh - 14rem));overflow:auto}
}
@media (min-width:64rem){
${R} .strata-shell-nav>[data-sv-part="drawer-close"]{display:none}
}
`
