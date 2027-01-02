/**
 * Strata's CSS for the two account popups `@strutvane/ui` 0.6.1 added to the top bar: the
 * workspace switcher (`workspace-switcher`, a search box, a listbox of workspaces and a count) and
 * the user menu (`user-menu`, an identity block above a menu of items). Both open in the design's
 * `Popover` skin, so `.strata-popover` frames them.
 *
 * Why Strata needs rules of its own here (design-strata#31): ui sizes and lays out these parts
 * with zero-specificity `:where()` defaults, and Strata's class-level popover rules beat every one
 * of them.
 *
 * - **Width.** `.strata-popover`'s `max-width:calc(100vw - 32px)` replaced ui's
 *   `max-inline-size:min(24rem,…)`, so a popover with wide content grew to the whole viewport.
 *   Here both popups size to their content between 16 rem and 24 rem, and never wider than the
 *   screen less its margins. ui keeps placing them (under the button, end edges aligned).
 * - **Layout.** The containers get their own layout, so no generic popover rule can turn them into
 *   one flex row again: the workspace list is a column that scrolls on its own (the search box and
 *   the count stay in view, and a member of 100 workspaces sees them in a vertical list), and the
 *   user menu is the avatar beside name, email and roles, above a column of items.
 * - **Items** are quiet rows with the butter hover of Strata's other popover rows, 36 px high
 *   (44 px on touch screens, adapt.ts). A menu link is a row, not an orange underlined link. ui's
 *   own outline still marks the keyboard's active workspace, which also shows under forced colours,
 *   where backgrounds are dropped.
 *
 * @module
 */
import { R } from './base.ts'

/** The popups' two panels: a content-sized width between 16 rem and 24 rem, inside the screen. */
const PANELS = `${R} [data-sv-part="user-menu"]>.strata-popover,${R} [data-sv-part="workspace-switcher"]>.strata-popover`

/** The workspace switcher and user menu (ui 0.6.1+). */
export const ACCOUNT_MENUS_CSS: string = `
${PANELS}{min-width:min(16rem,calc(100vw - 32px));max-width:min(24rem,calc(100vw - 32px));margin-top:6px}
${R} [data-sv-part="workspace-switcher"]>.strata-popover{display:flex;flex-direction:column;gap:6px}
${R} [data-sv-part="workspace-search"]{flex:none}
${R} [data-sv-part="workspace-list"]{display:flex;flex-direction:column;gap:2px;min-height:0;max-height:min(60vh,24rem);overflow-y:auto;overscroll-behavior:contain}
${R} [data-sv-part="workspace-option"]{display:block;flex:none;min-height:36px;padding:8px 10px;border-radius:calc(var(--sv-radius-md) - 4px);overflow-wrap:anywhere;cursor:pointer}
${R} [data-sv-part="workspace-option"]:hover,${R} [data-sv-part="workspace-option"][data-sv-active="true"]{background:var(--strata-hover-fill);color:var(--strata-on-pastel)}
${R} [data-sv-part="workspace-option"][aria-selected="true"]{font-weight:700}
${R} [data-sv-part="workspace-count"]{flex:none;margin:0;padding:0 10px;font-size:var(--sv-font-size-sm);color:var(--sv-fg-muted)}
${R} [data-sv-part="user-menu-identity"]{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 10px;align-items:start;margin-bottom:6px;padding:8px 10px 10px;border-bottom:1px solid var(--sv-border)}
${R} [data-sv-part="user-menu-identity"]>p{grid-column:2;min-width:0;margin:0;overflow-wrap:anywhere}
${R} [data-sv-part="user-menu-roles"],${R} [data-sv-part="user-menu-workspace"],${R} [data-sv-part="user-menu-impersonation"]{font-size:var(--sv-font-size-sm);color:var(--sv-fg-muted)}
${R} [data-sv-part="user-menu-items"],${R} [data-sv-part="user-menu-group"],${R} [data-sv-part="user-menu-theme"]{display:flex;flex-direction:column;gap:2px}
${R} [data-sv-part="user-menu-group-label"]{padding:4px 10px;font-size:var(--sv-font-size-sm);color:var(--sv-fg-muted)}
${R} [data-sv-part="user-menu-item"]{display:flex;align-items:center;width:100%;min-height:36px;padding:0 10px;border:0;border-radius:calc(var(--sv-radius-md) - 4px);background:none;color:inherit;font:inherit;text-align:start;text-decoration:none;overflow-wrap:anywhere;cursor:pointer}
${R} [data-sv-part="user-menu-item"]:hover,${R} [data-sv-part="user-menu-item"]:focus-visible{background:var(--strata-hover-fill);color:var(--strata-on-pastel)}
${R} [data-sv-part="user-menu-item"]:focus-visible{outline-offset:-2px}
`
