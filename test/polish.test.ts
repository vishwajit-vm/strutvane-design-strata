/**
 * The polish pass (2026-12-22): what the lead's browser review found and how Strata answers it.
 * Each test fails without its fix. The stylesheet is plain text, so these read its rules the way
 * test/stylesheet.test.ts does; the conformance suite still checks contrast, axe and overflow.
 */
import { checkContrast, checkOverflowStylesheet, findHardCodedColours } from '@strutvane/ui/testing'
import { describe, expect, it } from 'vitest'
import { STRATA_STYLESHEET, strata } from '../src/index.ts'
import {
  FORCED_COLORS_CSS,
  MORE_CONTRAST_CSS,
  NARROW_CSS,
  PRINT_CSS,
  RTL_CSS,
  TOUCH_CSS,
} from '../src/styles/adapt.ts'
import { NATIVE_CSS, SELECT_PICKER_CSS } from '../src/styles/native.ts'
import { PARTS_CSS } from '../src/styles/parts.ts'

const ROOT = '[data-sv-design="strata"]'
const CSS = STRATA_STYLESHEET

/** The text of the at-rule block that starts with `prelude` (braces balanced). */
function block(css: string, prelude: string): string {
  const start = css.indexOf(prelude)
  if (start < 0) return ''
  let depth = 0
  for (let i = css.indexOf('{', start); i < css.length; i++) {
    if (css[i] === '{') depth++
    if (css[i] === '}' && --depth === 0) return css.slice(start, i + 1)
  }
  return css.slice(start)
}

/** The body of the first rule whose selector list is exactly `selector`. */
function body(css: string, selector: string): string {
  // A rule starts a line; matching on the newline skips the tail of a longer selector list.
  const at = `\n${css}`.indexOf(`\n${selector}{`)
  if (at < 0) return ''
  const open = at + selector.length + 1
  return css.slice(open, css.indexOf('}', open))
}

describe('the select popup follows the theme (the lead’s screenshot)', () => {
  it('opts the select AND its picker into base-select, only where the browser supports it', () => {
    const supports = block(CSS, '@supports (appearance:base-select)')
    expect(supports).toBe(SELECT_PICKER_CSS)
    expect(supports).toContain(
      `${ROOT} .strata-select select,${ROOT} .strata-select select::picker(select){appearance:base-select}`,
    )
    // Outside the feature query the closed select is unchanged: the native look is removed and
    // Strata's own chevron is drawn, as before.
    const outside = CSS.replace(supports, '')
    expect(outside).toContain(`${ROOT} .strata-select select{appearance:none;`)
    expect(outside).not.toContain('base-select')
    expect(outside).not.toContain('::picker(')
  })

  it('draws the picker as a Strata sheet: paper, ink outline, popover slab, butter options', () => {
    const picker = body(SELECT_PICKER_CSS, `${ROOT} .strata-select select::picker(select)`)
    for (const d of [
      'background:var(--sv-surface)',
      'color:var(--sv-fg)',
      'border:2px solid var(--strata-outline)',
      'box-shadow:var(--strata-slab-3)',
      'position-try-order:normal',
    ])
      expect(picker).toContain(d)
    expect(SELECT_PICKER_CSS).toContain(
      `${ROOT} .strata-select option:hover,${ROOT} .strata-select option:focus-visible{background:var(--strata-hover-fill);color:var(--strata-on-pastel)}`,
    )
    expect(SELECT_PICKER_CSS).toContain(`${ROOT} .strata-select option:checked{font-weight:700}`)
    // The duplicate browser arrow goes; Strata's chevron turns while the picker is open.
    // A long choice wraps (no ellipsis without <selectedcontent>), so it needs room inside.
    expect(SELECT_PICKER_CSS).toContain('min-inline-size:6rem;padding-block:4px}')
    expect(SELECT_PICKER_CSS).toContain('::picker-icon{display:none}')
    expect(SELECT_PICKER_CSS).toContain(
      'select:open+.strata-select-chevron{transform:rotate(180deg)}',
    )
  })

  it('keeps keyboard focus visible on options and disabled options muted', () => {
    expect(SELECT_PICKER_CSS).toContain(
      `${ROOT} .strata-select option:focus-visible{outline:2px solid var(--strata-on-pastel);outline-offset:-2px}`,
    )
    expect(SELECT_PICKER_CSS).toContain(
      'option:disabled{background:transparent;color:var(--sv-fg-muted)',
    )
  })

  it('animates the picker only when motion is welcome (the * reset cannot reach ::picker)', () => {
    const calm = block(SELECT_PICKER_CSS, '@media (prefers-reduced-motion:no-preference)')
    expect(calm).toContain('::picker(select){animation:strata-pop-in')
    expect(SELECT_PICKER_CSS.replace(calm, '')).not.toMatch(/animation:/)
  })

  it('themes the native fallback popup too: accent-color on the root, color-scheme per theme', () => {
    expect(NATIVE_CSS).toContain(`${ROOT}{accent-color:var(--sv-accent);`)
    // color-scheme comes from @strutvane/ui's token rules (light and dark), checked in
    // test/stylesheet.test.ts.
  })
})

describe('native control pieces', () => {
  it('themes scrollbars, placeholders, the caret and autofill (no blue autofill in dark)', () => {
    expect(NATIVE_CSS).toContain('scrollbar-color:var(--sv-fg-muted) transparent')
    expect(NATIVE_CSS).toContain(`${ROOT} ::placeholder{color:var(--sv-fg-muted);opacity:1}`)
    expect(CSS).toContain('caret-color:var(--sv-accent-text)')
    expect(NATIVE_CSS).toContain(
      `${ROOT} .strata-control:autofill{-webkit-text-fill-color:var(--sv-fg);caret-color:var(--sv-fg);box-shadow:inset 0 0 0 100px var(--sv-accent-subtle)}`,
    )
    expect(NATIVE_CSS).toContain('.strata-control[aria-invalid="true"]:autofill{')
  })

  it('gives the file button the secondary pill look and marks it disabled', () => {
    const button = body(NATIVE_CSS, `${ROOT} input[type="file"]::file-selector-button`)
    expect(button).toContain('border:2px solid var(--strata-outline)')
    expect(button).toContain('border-radius:var(--strata-pill)')
    expect(NATIVE_CSS).toContain('input[type="file"]:disabled::file-selector-button{')
  })

  it('styles number spinners, the search clear button, the date icon and details markers', () => {
    expect(NATIVE_CSS).toContain('::-webkit-inner-spin-button{')
    expect(NATIVE_CSS).toContain('::-webkit-search-cancel-button{cursor:pointer}')
    expect(CSS).toContain('::-webkit-calendar-picker-indicator:hover{opacity:1;')
    expect(NATIVE_CSS).toContain(`${ROOT} summary::marker{color:var(--sv-fg-muted)}`)
  })
})

describe('states', () => {
  it('disabled buttons are flat, quiet and muted, not a washed-out orange', () => {
    const disabled = body(
      CSS,
      `${ROOT} .strata-btn:disabled,${ROOT} .strata-btn[aria-disabled="true"],${ROOT} .strata-btn:disabled:hover,${ROOT} .strata-btn[aria-disabled="true"]:hover,${ROOT} .strata-btn:disabled:active,${ROOT} .strata-btn[aria-disabled="true"]:active`,
    )
    for (const d of [
      'background:var(--sv-surface-muted)',
      'color:var(--sv-fg-muted)',
      'border-color:var(--sv-border)',
      'transform:none',
      'box-shadow:var(--strata-slab-0)',
    ])
      expect(disabled).toContain(d)
    expect(CSS).not.toMatch(/\.strata-btn:disabled[^{]*\{[^}]*opacity/)
    // fgMuted on surfaceMuted is one of the spec's pairs (4.5:1 at all 24 hues, test/tokens.test.ts).
    expect(checkContrast(strata)).toEqual([])
  })

  it('disabled and invalid checkboxes read without opacity', () => {
    expect(CSS).toContain('.strata-checkbox input:disabled{background:var(--sv-surface-muted);')
    expect(CSS).toContain(
      '.strata-checkbox input[aria-invalid="true"]{border-color:var(--sv-danger)',
    )
  })

  it('a checkbox is a rounded square, never a circle, even at a large --radius', () => {
    expect(CSS).toContain('border-radius:min(var(--sv-radius-sm),6px);background:var(--sv-surface)')
    expect(body(CSS, `${ROOT} kbd`)).toContain('border-radius:min(var(--sv-radius-sm),6px)')
  })

  it('a hovered table row is visible (surface-subtle was 1.02:1 on paper), still never butter', () => {
    expect(CSS).toContain(
      `${ROOT} .strata-table tbody tr:hover{background:var(--sv-surface-muted)}`,
    )
    // Muted text keeps 4.5:1 on it (fgMuted on surfaceMuted, test/tokens.test.ts).
  })

  it('a palette option answers the pointer before it is the active option', () => {
    expect(CSS).toContain(
      `${ROOT} [data-sv-part="palette-list"] [role="option"]:hover{background:var(--sv-surface-subtle);border-color:var(--sv-border)}`,
    )
  })

  it('a sortable column shows it can be sorted before it is sorted', () => {
    expect(CSS).toContain(
      `${ROOT} .strata-table th[aria-sort="none"] button>span[aria-hidden="true"]::after{content:"↕";content:"↕"/"";`,
    )
  })
})

describe('layout fixes found on the reference screens', () => {
  it('a details list inside a card loses its own frame (no card in a card)', () => {
    expect(CSS).toContain(
      `${ROOT} .strata-card>[data-sv-part="details"]:only-child{padding:0;background:none;border:0;border-radius:0;box-shadow:none}`,
    )
  })

  it('a relation field puts its search box and select side by side, wrapping on phones', () => {
    expect(CSS).toContain(
      `${ROOT} .strata-field>div{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0}`,
    )
  })

  it('separates a form’s page header from its first field', () => {
    expect(CSS).toContain(`${ROOT} [data-sv-part="form"]>[data-sv-part="page-header"]{`)
  })
})

describe('responsive', () => {
  it('the filter bar pairs each label with its control on phones', () => {
    const phone = block(PARTS_CSS, '@media (max-width:40rem)')
    expect(phone).toContain(
      `${ROOT} [data-sv-part="filters"] form{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center}`,
    )
    expect(phone).toContain(`${ROOT} [data-sv-part="filters"] form>.strata-btn,`)
  })

  it('touch screens get 44 px targets for controls, nav links, tabs, menus and palette options', () => {
    expect(TOUCH_CSS.startsWith('@media (pointer:coarse){')).toBe(true)
    for (const s of [
      '.strata-btn',
      '.strata-control',
      '.strata-nav-link',
      '[data-sv-part="screen-tab"]',
      '.strata-popover>div:not([data-sv-part])',
      '[data-sv-part="palette-list"] [role="option"]',
      '.strata-table td .strata-btn-sm',
    ])
      expect(TOUCH_CSS).toContain(`${ROOT} ${s}`)
    expect(TOUCH_CSS).toContain('{min-height:44px}')
    expect(TOUCH_CSS).toContain('{width:44px;min-width:44px}')
  })

  it('very narrow phones (320 px) tighten padding and keep the theme picker’s label for screen readers', () => {
    expect(NARROW_CSS.startsWith('@media (max-width:22.49rem){')).toBe(true)
    expect(NARROW_CSS).toContain(
      `${ROOT} .strata-topbar-actions>span>label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`,
    )
  })

  it('respects safe areas on notched phones (dialogs, toasts, the drawer and the page)', () => {
    expect(CSS).toContain('max(12vh,env(safe-area-inset-top))')
    expect(CSS).toContain('bottom:max(16px,env(safe-area-inset-bottom))')
    expect(CSS).toContain('padding-bottom:env(safe-area-inset-bottom)')
    expect(CSS).toContain('max(16px,env(safe-area-inset-left))')
  })

  it('a wide table shows an ink edge on the side that has more columns', () => {
    const scroll = body(CSS, `${ROOT} .strata-table-scroll`)
    expect(scroll).toContain('no-repeat local')
    expect(scroll).toContain(
      'linear-gradient(to right,var(--strata-outline) 4px,transparent 4px) left/4px 100% no-repeat scroll',
    )
  })

  it('dialog buttons share the row on phones', () => {
    expect(CSS).toContain(`${ROOT} .strata-dialog-footer>.strata-btn{flex:1 1 auto}`)
  })

  it('still has no fixed width wider than a 375 px phone and no colour literal', () => {
    expect(checkOverflowStylesheet(strata)).toEqual([])
    expect(findHardCodedColours('strata stylesheet', CSS)).toEqual([])
  })
})

describe('accessibility modes', () => {
  it('forced colours: current, selected and checked survive without fills or slabs', () => {
    expect(FORCED_COLORS_CSS.startsWith('@media (forced-colors:active){')).toBe(true)
    expect(FORCED_COLORS_CSS).toContain(
      `${ROOT} .strata-nav-link[aria-current="page"],${ROOT} [data-sv-part="pagination"] [aria-current="page"],${ROOT} [data-sv-part="screen-tab"][aria-current="page"]{forced-color-adjust:none;background:Highlight;color:HighlightText;border-color:Highlight}`,
    )
    expect(FORCED_COLORS_CSS).toContain('tr[aria-selected="true"]')
    expect(FORCED_COLORS_CSS).toContain('.strata-checkbox input{appearance:auto;')
    expect(FORCED_COLORS_CSS).toContain(':focus-visible{outline-color:Highlight}')
  })

  it('system colour keywords appear only where the user’s scheme rules: forced colours and print', () => {
    const rest = CSS.replace(FORCED_COLORS_CSS, '').replace(PRINT_CSS, '')
    expect(rest).not.toMatch(
      /\b(?:Canvas|CanvasText|Highlight|HighlightText|GrayText|ButtonText)\b/,
    )
  })

  it('more contrast: hairlines and muted text step up', () => {
    expect(MORE_CONTRAST_CSS.startsWith('@media (prefers-contrast:more){')).toBe(true)
    expect(MORE_CONTRAST_CSS).toContain('{border-color:var(--sv-input)}')
    expect(MORE_CONTRAST_CSS).toContain('{color:var(--sv-fg)}')
  })

  it('right to left: no physical inline-side property is left except symmetric ones', () => {
    const physical = [
      ...CSS.matchAll(
        /(?:margin|padding|border)-(?:left|right)(?!-color)[^;}]*|text-align:(?:left|right)/g,
      ),
    ].map((m) => m[0])
    // The palette list bleeds equally on both sides.
    expect(physical).toEqual(['margin-left:-20px', 'margin-right:-20px'])
    expect(RTL_CSS).toContain('[data-sv-part="back"] .strata-icon:dir(rtl)')
    expect(RTL_CSS).toContain('{scale:-1 1}')
    expect(CSS).toContain('.strata-shell-nav:dir(rtl){animation-name:strata-drawer-in-end}')
    expect(CSS).toContain('.strata-nav-link:dir(rtl):hover{transform:translateX(-2px)}')
    expect(CSS).toContain(
      'tr[aria-selected="true"]:dir(rtl){box-shadow:inset -3px 0 0 var(--sv-accent)}',
    )
  })

  it('print: no shell or actions, no slabs, ink on white in either theme', () => {
    expect(PRINT_CSS.startsWith('@media print{')).toBe(true)
    expect(PRINT_CSS).toContain(`${ROOT}[data-sv-theme]{color-scheme:light;--strata-slab-0:none;`)
    expect(PRINT_CSS).toContain('--sv-fg:CanvasText;')
    expect(PRINT_CSS).toContain('.strata-shell-nav,')
    expect(PRINT_CSS).toContain('{display:none}')
    expect(PRINT_CSS).toContain(`${ROOT} .strata-table thead{display:table-header-group}`)
    // Written on [data-sv-theme] only, never on the bare root, so the print values never reach
    // the screen contrast check (ui 0.5's resolver also reads rules inside at-rules).
    expect(PRINT_CSS).not.toMatch(new RegExp(`(?:^|[{}\\n,])${ROOT.replace(/[[\]"]/g, '\\$&')}\\{`))
    expect(checkContrast(strata)).toEqual([])
  })
})
