/**
 * Strata's CSS for the hooks `@strutvane/ui` 0.5.2 adds (the contract follow-ups from the Strata
 * review): typed and numeric list columns, enum badges, truncated cell values, the tooltip bubble,
 * the list viewport with a sticky header, and the drawer's close button. The closed select's
 * `select-button` lives with the select picker (native.ts), where it belongs.
 *
 * **Guarded by construction.** Every rule here keys on an attribute or part that only ui 0.5.2+
 * renders (`data-sv-align`, `data-sv-type`, `cell-value`, `tooltip`, `tooltip-anchor`,
 * `data-sv-viewport`, `drawer-close`), so on ui 0.5.1 nothing matches and the look is unchanged.
 * Strata's peer range stays `^0.5.0`.
 *
 * - **Numbers** right-align with tabular figures, so digits line up down a column.
 * - **Enum badges** in a dense table take a hairline instead of the ink outline: twenty-five ink
 *   pills down one column outweighed the data. Records keep the full badge.
 * - **Long values** end in an ellipsis at 28 rem (a `max-width` on a `td` is ignored in table
 *   layout, hence the span); the behaviour sets the full text as `title` when one is cut off.
 * - **Tooltip**: an ink bubble with paper text (cream with ink in dark), 8 px below its anchor. It
 *   is `aria-hidden` (the control's name already says it) and fades in only where motion is
 *   welcome (the reduced-motion block stops every animation under the root). A transparent border
 *   becomes a real one under forced colours, where backgrounds are dropped.
 * - **Sticky header**: from 48 rem the list's scroll box is its viewport, bounded to the window,
 *   so the existing sticky `<th>` stays in view. Phones keep one page scroll: a nested scroll box
 *   on a small screen traps the thumb.
 * - **Drawer close**: 44 × 44 px at the top end of the drawer, hidden where the sidebar is not a
 *   drawer.
 *
 * @module
 */
import { R } from './base.ts'

/** Styling for the ui 0.5.2 hooks; inert on older ui. */
export const NEWER_HOOKS_CSS: string = `
${R} .strata-table [data-sv-align="end"]{text-align:end;font-variant-numeric:tabular-nums}
${R} .strata-table td[data-sv-type="enum"] .strata-badge{border-color:var(--sv-border)}
${R} .strata-table [data-sv-part="cell-value"]{display:block;max-width:min(28rem,70vw);overflow:hidden;text-overflow:ellipsis}
${R} [data-sv-part="details"]>div[data-sv-align="end"] dd{font-variant-numeric:tabular-nums}
${R} [data-sv-part="tooltip-anchor"]{position:relative;display:inline-flex}
${R} [data-sv-part="tooltip"]{position:absolute;top:calc(100% + 8px);inset-inline-start:0;z-index:var(--strata-z-popover);width:max-content;max-width:min(18rem,calc(100vw - 32px));padding:6px 10px;background:var(--sv-fg);color:var(--sv-surface);border:1px solid transparent;border-radius:var(--sv-radius-sm);font-family:var(--sv-font-sans);font-size:var(--sv-font-size-sm);font-weight:600;line-height:1.35;letter-spacing:normal;text-transform:none;white-space:normal;animation:strata-fade var(--strata-dur-quick) var(--strata-ease-out)}
${R} .strata-shell-nav>[data-sv-part="drawer-close"]{display:flex;width:44px;min-width:44px;min-height:44px;margin-block:8px 0;margin-inline:auto 8px}
@media (min-width:48rem){
${R} [data-sv-viewport="table"]{max-height:max(20rem,calc(100dvh - 14rem));overflow:auto}
}
@media (min-width:64rem){
${R} .strata-shell-nav>[data-sv-part="drawer-close"]{display:none}
}
`
