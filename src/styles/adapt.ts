/**
 * Strata's CSS for the places a screen adapts to its reader (polish pass 2026-12-22): touch
 * targets, very narrow phones, Windows High Contrast (`forced-colors`), `prefers-contrast: more`,
 * right-to-left pages and print.
 *
 * - **Touch:** on a coarse pointer every control, nav link, tab, menu row and palette option is at
 *   least 44 px tall (the platform guideline; WCAG 2.5.8 asks only 24 px), so the drawer, the top
 *   bar and the table actions are easy to hit on a phone or tablet. A mouse keeps the 36 px rhythm.
 *   Checkboxes keep their 24 px box (WCAG 2.5.8): the wrapper isn't clickable, so growing it
 *   would only push the box off its label, and every field checkbox has a clickable label.
 * - **Forced colours:** the browser drops every slab (`box-shadow`) and replaces our colours with
 *   the system's, so anything that was told apart by fill alone (the current page, a selected row,
 *   a checked box, status dots, skeletons) gets a system-colour fill or outline. System colours
 *   (`Highlight`, `CanvasText`, `GrayText`) are keywords that follow the user's own scheme, not
 *   colour literals.
 * - **More contrast:** hairlines and muted text step up to the control outline and ink, and the
 *   dot grid goes, so nothing important leans on a 1.4:1 rule.
 * - **Right to left:** the stylesheet uses logical properties; what can't be logical (an icon or
 *   arrow that points "back" or "forward", the drawer's slide, the selected-row bar) is mirrored
 *   under `:dir(rtl)`. Mirroring uses the `scale` property, so the reduced-motion block's
 *   `transform: none` never un-mirrors an arrow.
 * - **Print:** the shell, toolbars and actions go; whatever the theme, the page prints ink on
 *   white (dark theme re-pointed to `Canvas`/`CanvasText` with `color-scheme: light`), with no
 *   slabs, no dot grid, and tables that wrap and repeat their header on every page. The re-point
 *   is written on `[data-sv-theme]` (any theme), which outranks the token rules by coming later at
 *   equal specificity. It is deliberately not on the bare root selector: `@strutvane/ui` 0.5's
 *   token resolver reads custom properties from rules inside at-rules too (its doc says they are
 *   skipped), so a print-only `--sv-fg` on the root would leak into the screen contrast check.
 *
 * @module
 */
import { R } from './base.ts'

/** Every slab variable, so print can switch them all off in one place. */
const SLAB_VARS = Array.from({ length: 9 }, (_, i) => `--strata-slab-${i}:none;`).join('')

/** Coarse pointers: 44 px targets. */
export const TOUCH_CSS: string = `@media (pointer:coarse){
${R} .strata-btn,${R} .strata-btn-sm,${R} .strata-page-header-top [data-sv-part="back"],${R} .strata-control,${R} .strata-nav-link,${R} [data-sv-part="screen-tab"],${R} [data-sv-part="filters"] .strata-btn,${R} .strata-table td .strata-btn-sm,${R} .strata-popover>div:not([data-sv-part]),${R} [data-sv-part="palette-list"] [role="option"],${R} [data-sv-part="workspace-option"],${R} [data-sv-part="user-menu-item"]{min-height:44px}
${R} .strata-btn-icon,${R} .strata-btn-icon.strata-btn-sm{width:44px;min-width:44px}
${R} .strata-chip .strata-btn{width:32px;min-width:32px;min-height:32px}
${R} .strata-table th button{min-height:40px}
}`

/** Very narrow phones (320–359 px) and the tablet range. */
export const NARROW_CSS: string = `@media (max-width:22.49rem){
${R} .strata-shell-body>main{padding-inline:max(12px,env(safe-area-inset-left)) max(12px,env(safe-area-inset-right))}
${R} .strata-topbar-actions>span>label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
${R} .strata-auth{padding-inline:12px}
${R} .strata-auth-card{padding:20px}
${R} .strata-card,${R} [data-sv-part="form"],${R} [data-sv-part="details"],${R} [data-sv-part="screen-detail"]{padding:16px}
${R} .strata-card>h2:first-child,${R} .strata-card>h3:first-child{margin:-16px -16px 12px;padding:12px 16px 10px}
${R} .strata-card>h2:only-child,${R} .strata-card>h3:only-child{margin-bottom:-16px}
${R} .strata-card>[data-sv-part="details"]:only-child{padding:0}
${R} .strata-page-actions{flex-basis:100%}
}
@media (min-width:40.01rem) and (max-width:63.99rem){
${R} [data-sv-part="home-sections"]{grid-template-columns:repeat(2,minmax(0,1fr))}
}`

/** Windows High Contrast and other forced-colour modes. */
export const FORCED_COLORS_CSS: string = `@media (forced-colors:active){
${R}{background-image:none}
${R} :focus-visible{outline-color:Highlight}
${R} .strata-nav-link[aria-current="page"],${R} [data-sv-part="pagination"] [aria-current="page"],${R} [data-sv-part="screen-tab"][aria-current="page"]{forced-color-adjust:none;background:Highlight;color:HighlightText;border-color:Highlight}
${R} .strata-table tbody tr[aria-selected="true"],${R} [data-sv-part="palette-list"] [aria-selected="true"],${R} .strata-select option:checked{outline:2px solid Highlight;outline-offset:-2px}
${R} .strata-checkbox input{appearance:auto;-webkit-appearance:auto}
${R} .strata-checkbox-tick,${R} .strata-checkbox:has(input:indeterminate)::after{display:none}
${R} .strata-dot,${R} .strata-skeleton span{forced-color-adjust:none;background:CanvasText}
${R} .strata-btn:disabled,${R} .strata-btn[aria-disabled="true"]{color:GrayText;border-color:GrayText}
}`

/** `prefers-contrast: more`. */
export const MORE_CONTRAST_CSS: string = `@media (prefers-contrast:more){
${R}{background-image:none}
${R} .strata-control,${R} .strata-checkbox input,${R} [data-sv-part="filters"] form,${R} [data-sv-part="screen-filters"]{border-color:var(--strata-outline)}
${R} .strata-table th,${R} .strata-table td,${R} [data-sv-part="link"],${R} [data-sv-part="shortcuts"]>div,${R} .strata-dialog-footer,${R} [data-sv-part="form-actions"],${R} .strata-card>h2:first-child,${R} .strata-card>h3:first-child,${R} [data-sv-part="form"] fieldset,${R} hr{border-color:var(--sv-input)}
${R} .strata-help,${R} .strata-eyebrow,${R} .strata-page-meta,${R} .strata-dialog-description,${R} [data-sv-part="breadcrumbs"] ol,${R} [data-sv-part="breadcrumbs"] a,${R} .strata-table thead th,${R} [data-sv-part="details"] dt,${R} [data-sv-part="empty"],${R} ::placeholder{color:var(--sv-fg)}
${R} .strata-btn:disabled,${R} .strata-btn[aria-disabled="true"]{border-color:var(--sv-fg-muted)}
}`

/** Right-to-left: mirror what logical properties can't. */
export const RTL_CSS: string = `
${R} [data-sv-part="back"] .strata-icon:dir(rtl),${R} [data-sv-part="home-sections"] a:dir(rtl)::after{scale:-1 1}
${R} [data-sv-part="home-sections"] a:dir(rtl):hover::after{transform:translate(-3px,-3px)}
`

/** Print: ink on white, no shell, no slabs. */
export const PRINT_CSS: string = `@media print{
${R}[data-sv-theme]{color-scheme:light;${SLAB_VARS}--sv-bg:Canvas;--sv-surface:Canvas;--sv-surface-subtle:Canvas;--sv-surface-muted:Canvas;--sv-fg:CanvasText;--sv-fg-muted:CanvasText;--sv-border:GrayText;--sv-input:CanvasText;--sv-accent-text:CanvasText;--sv-accent-subtle:Canvas;--sv-danger-text:CanvasText;--sv-success-text:CanvasText;--sv-warning-text:CanvasText;--sv-danger-subtle:Canvas;--sv-success-subtle:Canvas;--sv-warning-subtle:Canvas;--strata-outline:CanvasText;--strata-slab:CanvasText;background:none;color:CanvasText;min-height:0}
${R} .strata-shell-nav,${R} .strata-topbar,${R} .strata-scrim,${R} [data-sv-part="skip-link"],${R} [data-sv-part="toasts"],${R} [data-sv-part="toolbar"],${R} [data-sv-part="filters"],${R} [data-sv-part="chips"],${R} [data-sv-part="pagination"],${R} [data-sv-part="back"],${R} .strata-page-actions,${R} [data-sv-part="form-actions"],${R} [data-sv-part="screen-refresh"],${R} [data-sv-part="link-picker"],${R} .strata-auth-hero{display:none}
${R} .strata-shell{display:block;min-height:0}
${R} .strata-shell-body>main{max-width:none;padding:0}
${R} .strata-table-scroll{overflow:visible}
${R} [data-sv-viewport="table"]{max-height:none}
${R} .strata-table th,${R} .strata-table td{white-space:normal;height:auto;padding-block:6px}
${R} .strata-table thead th{position:static}
${R} .strata-table thead{display:table-header-group}
${R} .strata-table tr,${R} .strata-card,${R} [data-sv-part="details"]>div,${R} [data-sv-part="widget"]{break-inside:avoid}
${R} a{color:CanvasText;text-decoration:underline}
}`

/** Everything above, in cascade order. */
export const ADAPT_CSS: string = [
  TOUCH_CSS,
  NARROW_CSS,
  RTL_CSS,
  FORCED_COLORS_CSS,
  MORE_CONTRAST_CSS,
  PRINT_CSS,
].join('\n')
