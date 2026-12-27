// @vitest-environment jsdom
/**
 * The design pass (2026-12-27): elevation by role, one-tone dark slabs, quiet states, a cleaner
 * page header and table, and styles for the hooks `@strutvane/ui` 0.5.2 adds. Each test fails
 * without its change. The conformance suite still checks contrast, axe and overflow.
 */
import type { ShellProps } from '@strutvane/ui/design'
import { checkContrast, findHardCodedColours } from '@strutvane/ui/testing'
import { cleanup, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { STRATA_STYLESHEET, strata } from '../src/index.ts'
import { CAPS_LABEL, DERIVED_DARK, ELEVATION, TYPE } from '../src/styles/base.ts'
import { CONTROLS_CSS } from '../src/styles/controls.ts'
import { NEWER_HOOKS_CSS } from '../src/styles/newer-hooks.ts'
import { PARTS_CSS } from '../src/styles/parts.ts'
import { SCREENS_CSS } from '../src/styles/screens.ts'
import { SHELL_CSS } from '../src/styles/shell.ts'
import { SURFACES_CSS } from '../src/styles/surfaces.ts'
import { buildTokensCss } from '../src/tokens-css.ts'

afterEach(cleanup)

const ROOT = '[data-sv-design="strata"]'
const DARK = `${ROOT}[data-sv-theme="dark"]`
const CSS = STRATA_STYLESHEET

/** The body of the first rule whose selector list ends with `selector` (a rule starts a line). */
function rule(selector: string): string {
  const at = CSS.indexOf(`${selector}{`)
  if (at < 0) return ''
  return CSS.slice(at + selector.length + 1, CSS.indexOf('}', at))
}

describe('elevation by role', () => {
  it('declares three named steps and the stand-alone tokens.css carries them', () => {
    expect(Object.keys(ELEVATION)).toEqual([
      '--strata-elev-surface',
      '--strata-elev-surface-lift',
      '--strata-elev-raised',
      '--strata-elev-overlay',
    ])
    for (const name of Object.keys(ELEVATION)) expect(buildTokensCss()).toContain(`${name}: `)
  })

  it('page surfaces take the 4 px surface slab, not the 6 px pop slab', () => {
    for (const selector of [
      `${ROOT} .strata-card`,
      `${ROOT} .strata-table-scroll`,
      `${ROOT} [data-sv-part="details"]`,
      `${ROOT} [data-sv-part="form"]`,
      `${ROOT} .strata-topbar`,
      `${ROOT} [data-sv-part="links-list"]`,
      `${ROOT} [data-sv-part="screen-detail"]`,
    ])
      expect(rule(selector), selector).toContain('box-shadow:var(--strata-elev-surface)')
    // The opt-in flourish blocks are drawings, not page surfaces: they keep their 6 px slabs.
    const page = [SHELL_CSS, CONTROLS_CSS, SURFACES_CSS, PARTS_CSS, SCREENS_CSS].join('\n')
    expect(page).not.toMatch(/box-shadow:var\(--strata-slab-[5-8]\)/)
  })

  it('floating sheets sit higher: the account card raised, dialogs and the drawer on top', () => {
    expect(rule(`${ROOT} .strata-auth-card`)).toContain('box-shadow:var(--strata-elev-raised)')
    expect(rule(`${ROOT} .strata-dialog`)).toContain('box-shadow:var(--strata-elev-overlay)')
    expect(CSS).toContain('box-shadow:var(--strata-elev-overlay);animation:strata-drawer-in')
  })

  it('a lifted link tile moves 2 px and its slab grows 2 px, so its far corner stays put', () => {
    expect(ELEVATION['--strata-elev-surface-lift']).toBe('6px 6px 0 var(--strata-slab-hover)')
    expect(CSS).toContain('translate(-2px,-2px);box-shadow:var(--strata-elev-surface-lift)')
  })
})

describe('dark mode', () => {
  it('outlines and slabs share one stone tone, so a sheet and its slab read as one object', () => {
    expect(DERIVED_DARK['--strata-outline']).toBe('var(--sv-input)')
    expect(DERIVED_DARK['--strata-slab']).toBe('var(--sv-input)')
  })

  it('persistent selection and the current page use a muted fill, not butter or cream', () => {
    expect(DERIVED_DARK['--strata-selected-fill']).toBe('var(--sv-surface-muted)')
    expect(rule(`${ROOT} [data-sv-part="palette-list"] [aria-selected="true"]`)).toContain(
      'background:var(--strata-selected-fill)',
    )
    expect(
      rule(
        `${DARK} .strata-nav-link[aria-current="page"],${DARK} .strata-nav-link[aria-current="page"]:hover`,
      ),
    ).toBe('background:var(--sv-surface-muted);color:var(--sv-fg)')
  })

  it('still passes every contrast pair and adds no colour literal', () => {
    expect(checkContrast(strata)).toEqual([])
    expect(findHardCodedColours('strata stylesheet', CSS)).toEqual([])
  })
})

describe('quiet states and labels', () => {
  it('no dashed borders on buttons, filter trays or file buttons', () => {
    expect(rule(`${ROOT} [data-sv-part="filters"] form`)).toContain(
      'border:2px solid var(--sv-border)',
    )
    expect(rule(`${ROOT} [data-sv-part="screen-filters"]`)).toContain(
      'border:2px solid var(--sv-border)',
    )
    expect(CSS).not.toMatch(/\.strata-btn[^{]*:disabled[^{]*\{[^}]*dashed/)
    expect(CSS).not.toMatch(/file-selector-button\{[^}]*dashed/)
  })

  it('every small-caps label shares one tracking token', () => {
    expect(TYPE['--strata-track-caps']).toBe('0.1em')
    expect(CAPS_LABEL).toContain('letter-spacing:var(--strata-track-caps)')
    expect(CSS).not.toContain('0.14em')
    expect(CSS.split(CAPS_LABEL).length - 1).toBeGreaterThanOrEqual(6)
  })

  it('the result count is a sentence in the text face, with tabular figures', () => {
    const count = rule(`${ROOT} [data-sv-part="list"]>[role="status"]`)
    expect(count).not.toContain('font-mono')
    expect(count).toContain('font-variant-numeric:tabular-nums')
  })
})

describe('table', () => {
  it('hides the caption visually but keeps it for screen readers', () => {
    const caption = rule(`${ROOT} .strata-table caption`)
    expect(caption).toContain('clip-path:inset(50%)')
    expect(caption).not.toContain('display:none')
  })

  it('mutes row actions and puts the actions column at the end edge', () => {
    expect(rule(`${ROOT} .strata-table td .strata-btn-ghost`)).toBe(
      'color:var(--sv-fg-muted);font-weight:600',
    )
    expect(CSS).toContain(
      `${ROOT} .strata-table td:last-child:has(>.strata-btn),${ROOT} .strata-table:has(tbody td:last-child>.strata-btn) thead th:last-child{text-align:end}`,
    )
  })
})

describe('page header', () => {
  const { PageHeader } = strata.shell

  it('puts the back button beside the breadcrumbs, so the title starts on the content edge', () => {
    const { container } = render(
      <PageHeader
        title="Invoice 12"
        titleId="t"
        breadcrumbs={<nav aria-label="Breadcrumb" data-sv-part="breadcrumbs" />}
        back={
          <button type="button" data-sv-part="back">
            Back
          </button>
        }
        actions={null}
      />,
    )
    const top = container.querySelector('.strata-page-header-top')
    expect(top?.firstElementChild?.getAttribute('data-sv-part')).toBe('back')
    expect(top?.lastElementChild?.getAttribute('data-sv-part')).toBe('breadcrumbs')
    const row = container.querySelector('.strata-page-header-row')
    expect(row?.firstElementChild?.className).toBe('strata-page-title')
    expect(screen.getByRole('heading', { level: 1 }).id).toBe('t')
  })

  it('renders no top row when there is neither back nor breadcrumbs', () => {
    const { container } = render(
      <PageHeader title="Home" titleId="h" breadcrumbs={null} back={null} actions={null} />,
    )
    expect(container.querySelector('.strata-page-header-top')).toBeNull()
  })

  it('keeps the back button a 44 px target on touch, even inside a tooltip anchor', () => {
    expect(CSS).toContain(`${ROOT} .strata-page-header-top [data-sv-part="back"]{min-height:28px`)
    const touch = CSS.slice(CSS.indexOf('@media (pointer:coarse){'))
    expect(touch).toContain(`${ROOT} .strata-page-header-top [data-sv-part="back"],`)
  })
})

describe('ui 0.5.2 hooks (inert on older ui)', () => {
  const { Shell } = strata.shell
  const base: ShellProps = {
    skipLink: null,
    sidebar: <nav aria-label="Main" />,
    topBar: null,
    main: <main />,
    navOpen: true,
    onCloseNav: () => {},
  }

  it('places the drawer close button inside the drawer, before the sidebar', () => {
    const props: ShellProps & { readonly closeNav: ReactNode } = {
      ...base,
      closeNav: (
        <button type="button" data-sv-part="drawer-close" aria-label="Close menu">
          x
        </button>
      ),
    }
    const { container } = render(<Shell {...props} />)
    const nav = container.querySelector('.strata-shell-nav')
    expect(nav?.firstElementChild?.getAttribute('data-sv-part')).toBe('drawer-close')
    expect(nav?.lastElementChild?.tagName).toBe('NAV')
  })

  it('renders nothing extra when ui gives no close button (ui 0.5.1)', () => {
    const { container } = render(<Shell {...base} />)
    expect(container.querySelector('.strata-shell-nav')?.children).toHaveLength(1)
  })

  it('every rule keys on a hook only ui 0.5.2+ renders', () => {
    const selectors = NEWER_HOOKS_CSS.split('\n')
      .filter((line) => line.startsWith(ROOT))
      .map((line) => line.slice(0, line.indexOf('{')))
    expect(selectors.length).toBeGreaterThan(5)
    for (const selector of selectors)
      expect(selector).toMatch(
        /data-sv-align|data-sv-type|cell-value|tooltip|data-sv-viewport|drawer-close/,
      )
  })

  it('numbers right-align with tabular figures; long values end in an ellipsis', () => {
    expect(NEWER_HOOKS_CSS).toContain(
      `${ROOT} .strata-table [data-sv-align="end"]{text-align:end;font-variant-numeric:tabular-nums}`,
    )
    expect(NEWER_HOOKS_CSS).toContain('[data-sv-part="cell-value"]{display:block;')
    expect(NEWER_HOOKS_CSS).toContain('text-overflow:ellipsis')
  })

  it('bounds the list viewport only from 48 rem, so phones keep one page scroll', () => {
    const wide = NEWER_HOOKS_CSS.slice(NEWER_HOOKS_CSS.indexOf('@media (min-width:48rem){'))
    expect(wide).toContain(`${ROOT} [data-sv-viewport="table"]{max-height:`)
    expect(NEWER_HOOKS_CSS.indexOf('data-sv-viewport')).toBeGreaterThan(
      NEWER_HOOKS_CSS.indexOf('@media (min-width:48rem){'),
    )
  })

  it('the drawer close button is 44 px and hidden where the sidebar is not a drawer', () => {
    expect(NEWER_HOOKS_CSS).toContain('min-width:44px;min-height:44px')
    expect(NEWER_HOOKS_CSS).toContain(
      `@media (min-width:64rem){\n${ROOT} .strata-shell-nav>[data-sv-part="drawer-close"]{display:none}`,
    )
  })

  it('print unbounds the list viewport, so a printed list never spills over what follows', () => {
    const print = CSS.slice(CSS.indexOf('@media print{'))
    expect(print).toContain(`${ROOT} [data-sv-viewport="table"]{max-height:none}`)
  })

  it('more contrast gives a disabled button a visible edge', () => {
    const more = CSS.slice(CSS.indexOf('@media (prefers-contrast:more){'))
    expect(more).toContain('.strata-btn[aria-disabled="true"]{border-color:var(--sv-fg-muted)}')
  })

  it('the tooltip shows under forced colours and the closed select ends long choices', () => {
    expect(NEWER_HOOKS_CSS).toContain('border:1px solid transparent')
    expect(CSS).toContain(`${ROOT} .strata-select selectedcontent{`)
  })
})
