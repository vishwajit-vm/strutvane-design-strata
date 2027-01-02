// @vitest-environment jsdom
/**
 * design-strata#31: the workspace switcher and user menu that ui 0.6.1 added must open as a
 * content-sized popup with a vertical list, not a 1,408 px popover with every workspace in one
 * row. The cause was a generic `.strata-popover>div` flex-row rule (meant for the column picker's
 * rows) hitting the containers ui puts straight under the popover, plus `.strata-popover`'s
 * viewport-wide `max-width` beating ui's `:where()` sizing.
 *
 * jsdom does no layout, so these tests run every rule of the real stylesheet against the markup
 * and check what the cascade would do: which rules reach each element, with what declarations.
 * The markup is ui 0.6.3's `UserMenu` and `WorkspaceSwitcher` (parts, roles and nesting copied
 * from its build) inside Strata's own `Popover` skin. It is written out here because the
 * devDependency stays on ui 0.5.2, the peer floor (test/package.test.ts keeps the two equal).
 */
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { STRATA_STYLESHEET } from '../src/index.ts'
import { Popover } from '../src/skins/overlays.tsx'
import { ACCOUNT_MENUS_CSS } from '../src/styles/account-menus.ts'

afterEach(cleanup)

interface Rule {
  readonly selector: string
  readonly declarations: string
}

/** Split a selector list on its top-level commas (commas inside `:not(…)` stay). */
function splitSelectors(list: string): string[] {
  const out: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < list.length; i++) {
    if (list[i] === '(') depth++
    else if (list[i] === ')') depth--
    else if (list[i] === ',' && depth === 0) {
      out.push(list.slice(start, i).trim())
      start = i + 1
    }
  }
  out.push(list.slice(start).trim())
  return out
}

/**
 * Every style rule of the stylesheet, one entry per selector, in source order. Rules inside
 * `@media` blocks are included: each rule sits on its own line, and an at-rule line only opens
 * its block. Rules that can never match the screen (`@media print`) are included too, which only
 * makes the checks stricter.
 */
function rules(css: string): Rule[] {
  const out: Rule[] = []
  for (const raw of css.split('\n')) {
    const line = raw.trim().replace(/^@[^{]*\{/, '')
    const open = line.indexOf('{')
    if (open <= 0 || line.startsWith('@') || line.startsWith('--')) continue
    const close = line.lastIndexOf('}')
    const declarations = line.slice(open + 1, close < 0 ? undefined : close)
    for (const selector of splitSelectors(line.slice(0, open))) {
      // Pseudo-elements and `::picker()` can't be matched with `Element.matches`; none of them
      // targets a popup part.
      if (selector === '' || selector.includes('::')) continue
      out.push({ selector, declarations })
    }
  }
  return out
}

const ALL = rules(STRATA_STYLESHEET)

/**
 * The rules whose selector matches `el`, in source order. Cached per element: jsdom's
 * `matches` over every rule of the stylesheet is slow, and each check asks for several properties.
 */
const matched = new WeakMap<Element, Rule[]>()
function matching(el: Element): Rule[] {
  const cached = matched.get(el)
  if (cached !== undefined) return cached
  const found = ALL.filter((r) => {
    try {
      return el.matches(r.selector)
    } catch {
      return false
    }
  })
  matched.set(el, found)
  return found
}

/**
 * CSS specificity as one comparable number (a·10000 + b·100 + c). Enough for Strata's selectors:
 * ids, classes, attributes and pseudo-classes (`:not()` counts its argument), type selectors.
 */
function specificity(selector: string): number {
  const s = selector.replace(/:where\([^)]*\)/g, '').replace(/:not\(/g, ' ')
  const ids = (s.match(/#[\w-]+/g) ?? []).length
  const classes = (s.match(/\.[\w-]+|\[[^\]]*\]|:[\w-]+/g) ?? []).length
  const types = (s.replace(/\[[^\]]*\]/g, '').match(/(^|[\s>+~(])[a-z][\w-]*/gi) ?? []).length
  return ids * 10_000 + classes * 100 + types
}

/** The value the cascade gives `property` on `el` from Strata's rules (highest specificity, then last). */
function winning(el: Element, property: string): string | undefined {
  let best: { spec: number; value: string } | undefined
  for (const rule of matching(el)) {
    for (const decl of rule.declarations.split(';')) {
      const colon = decl.indexOf(':')
      if (decl.slice(0, colon).trim() !== property) continue
      const spec = specificity(rule.selector)
      if (best === undefined || spec >= best.spec) best = { spec, value: decl.slice(colon + 1) }
    }
  }
  return best?.value
}

const ROOT_ATTRS = { 'data-sv-design': 'strata' }

/** ui 0.6.3's workspace switcher, open, with `count` workspaces. */
function renderSwitcher(count: number) {
  const names = Array.from({ length: count }, (_, i) => `HMS Branch ${i + 1}`)
  return render(
    <div {...ROOT_ATTRS}>
      <div data-sv-part="workspace-switcher">
        <button type="button" data-sv-part="workspace-button">
          <span data-sv-part="workspace-label">Workspace:</span>{' '}
          <span data-sv-part="workspace-name">HMS Branch 1</span>
        </button>
        <Popover panelProps={{ id: 'ws-panel', role: 'group', 'aria-label': 'Switch workspace' }}>
          <input
            className="strata-control"
            type="search"
            data-sv-part="workspace-search"
            role="combobox"
            aria-label="Search workspaces"
            aria-expanded
            aria-controls="ws-list"
          />
          <div
            id="ws-list"
            role="listbox"
            aria-label="Workspaces"
            tabIndex={-1}
            data-sv-part="workspace-list"
          >
            {names.map((name, i) => (
              <div
                key={name}
                id={`ws-${i}`}
                role="option"
                aria-selected={i === 0}
                tabIndex={-1}
                data-sv-part="workspace-option"
                data-sv-current={i === 0 ? 'true' : undefined}
                data-sv-active={i === 0 ? 'true' : undefined}
              >
                <span data-sv-part="workspace-option-name">{name}</span>
                <span data-sv-part="workspace-option-roles"> · doctor</span>
              </div>
            ))}
          </div>
          <p data-sv-part="workspace-count" role="status">
            {count} workspaces
          </p>
        </Popover>
      </div>
    </div>,
  )
}

/** ui 0.6.3's user menu, open. */
function renderUserMenu() {
  return render(
    <div {...ROOT_ATTRS}>
      <div data-sv-part="user-menu" data-sv-open="true">
        <button type="button" data-sv-part="user-menu-button" aria-haspopup="menu">
          <span data-sv-part="avatar">GA</span>
          <span data-sv-part="user-menu-name">Group Admin</span>
        </button>
        <Popover panelProps={{}}>
          <div data-sv-part="user-menu-identity" id="um-identity">
            <span data-sv-part="avatar">GA</span>
            <p>
              <strong data-sv-part="user-menu-name">Group Admin</strong>
              <br />
              <span data-sv-part="user-menu-email">group_admin.0.1@hms.test</span>
            </p>
            <p data-sv-part="user-menu-roles">Roles: group_admin</p>
            <p data-sv-part="user-menu-workspace">Workspace: HMS Branch 1</p>
          </div>
          <div
            id="um-menu"
            role="menu"
            aria-describedby="um-identity"
            data-sv-part="user-menu-items"
          >
            <a href="/profile" role="menuitem" tabIndex={-1} data-sv-part="user-menu-item">
              Profile
            </a>
            <hr data-sv-part="user-menu-separator" />
            {/* biome-ignore lint/a11y/useSemanticElements: ui 0.6.3 renders this group as a div inside role="menu", where a fieldset is not allowed */}
            <div role="group" aria-label="Theme" data-sv-part="user-menu-theme">
              <span data-sv-part="user-menu-group-label" aria-hidden="true">
                Theme
              </span>
              <button
                type="button"
                role="menuitemradio"
                aria-checked="true"
                tabIndex={-1}
                data-sv-part="user-menu-item"
              >
                Light
              </button>
            </div>
            <button type="button" role="menuitem" tabIndex={-1} data-sv-part="user-menu-item">
              Sign out
            </button>
          </div>
        </Popover>
      </div>
    </div>,
  )
}

/** The column picker (ui's list screen): bare `<div>` rows of a checkbox and its label. */
function renderColumnPicker() {
  return render(
    <div {...ROOT_ATTRS}>
      <div data-sv-part="menu-anchor">
        <Popover panelProps={{ id: 'cols', role: 'group', 'aria-label': 'Columns' }}>
          <div>
            <input type="checkbox" id="cols-title" /> <label htmlFor="cols-title">Title</label>
          </div>
          <div>
            <input type="checkbox" id="cols-status" /> <label htmlFor="cols-status">Status</label>
          </div>
        </Popover>
      </div>
    </div>,
  )
}

function part(container: HTMLElement, name: string): Element {
  const el = container.querySelector(`[data-sv-part="${name}"]`)
  if (el === null) throw new Error(`no ${name} in the fixture`)
  return el
}

describe('no popover rule turns a named container into a row (design-strata#31)', () => {
  it('leaves every part-named child of a popover alone, whatever ui puts there', () => {
    const switcher = renderSwitcher(3)
    const menu = renderUserMenu()
    const panels = [
      ...switcher.container.querySelectorAll('.strata-popover'),
      ...menu.container.querySelectorAll('.strata-popover'),
    ]
    expect(panels).toHaveLength(2)
    for (const panel of panels)
      for (const child of panel.children) {
        expect(child.hasAttribute('data-sv-part'), child.outerHTML.slice(0, 80)).toBe(true)
        // A flex container here is only ever a column (or the identity's grid).
        const display = winning(child, 'display')
        if (display === 'flex')
          expect(winning(child, 'flex-direction'), child.outerHTML.slice(0, 60)).toBe('column')
      }
  })

  it('lays the workspaces out as a column that scrolls on its own', () => {
    const { container } = renderSwitcher(50)
    const list = part(container, 'workspace-list')
    expect(winning(list, 'display')).toBe('flex')
    expect(winning(list, 'flex-direction')).toBe('column')
    expect(winning(list, 'overflow-y')).toBe('auto')
    expect(winning(list, 'min-height')).toBe('0')
    expect(winning(list, 'max-height')).toBe('min(60vh,24rem)')
    // The panel is a column too, so the search box and the count stay in view while the list scrolls.
    const panel = part(container, 'popover')
    expect(winning(panel, 'display')).toBe('flex')
    expect(winning(panel, 'flex-direction')).toBe('column')
    // All 50 options share one markup: the current one, one in the middle and the last stand for
    // the rest (checking every one against every rule is slow in jsdom).
    const options = [...container.querySelectorAll('[data-sv-part="workspace-option"]')]
    expect(options).toHaveLength(50)
    for (const option of [options[0], options[24], options[49]]) {
      if (option === undefined) throw new Error('missing option')
      expect(winning(option, 'display')).toBe('block')
      expect(winning(option, 'overflow-wrap')).toBe('anywhere')
    }
  })

  it('puts the user menu’s identity above a column of items', () => {
    const { container } = renderUserMenu()
    const identity = part(container, 'user-menu-identity')
    expect(winning(identity, 'display')).toBe('grid')
    expect(winning(identity, 'grid-template-columns')).toBe('auto minmax(0,1fr)')
    for (const p of identity.querySelectorAll(':scope>p')) {
      expect(winning(p, 'grid-column')).toBe('2')
      expect(winning(p, 'overflow-wrap')).toBe('anywhere')
    }
    expect(winning(part(container, 'user-menu-items'), 'flex-direction')).toBe('column')
    expect(winning(part(container, 'user-menu-theme'), 'flex-direction')).toBe('column')
    // A menu link is a row, not Strata's orange underlined text link.
    const link = container.querySelector('a[data-sv-part="user-menu-item"]')
    expect(link).not.toBeNull()
    if (link !== null) {
      expect(winning(link, 'color')).toBe('inherit')
      expect(winning(link, 'text-decoration')).toBe('none')
      expect(winning(link, 'display')).toBe('flex')
    }
  })

  it('keeps the hover row for the column picker, the rows it was written for', () => {
    const { container } = renderColumnPicker()
    const rows = container.querySelectorAll('.strata-popover>div')
    expect(rows).toHaveLength(2)
    for (const row of rows) {
      expect(winning(row, 'display')).toBe('flex')
      expect(winning(row, 'align-items')).toBe('center')
    }
    expect(STRATA_STYLESHEET).toContain('.strata-popover>div:not([data-sv-part]):hover')
  })
})

describe('the popups size to their content, inside the screen (design-strata#31)', () => {
  it('bounds both panels between 16 rem and 24 rem, beating .strata-popover’s viewport width', () => {
    for (const open of [() => renderSwitcher(50), renderUserMenu]) {
      const { container } = open()
      const panel = part(container, 'popover')
      expect(winning(panel, 'max-width')).toBe('min(24rem,calc(100vw - 32px))')
      expect(winning(panel, 'min-width')).toBe('min(16rem,calc(100vw - 32px))')
      cleanup()
    }
  })

  it('leaves other popovers (the column picker) on the generic popover width', () => {
    const { container } = renderColumnPicker()
    expect(winning(part(container, 'popover'), 'max-width')).toBe('calc(100vw - 32px)')
  })

  it('never sets a physical inset, so ui keeps placing the popups under their buttons', () => {
    for (const property of [
      'left',
      'right',
      'inset',
      'inset-inline',
      'inset-inline-start',
      'inset-inline-end',
    ])
      expect(ACCOUNT_MENUS_CSS).not.toMatch(new RegExp(`[{;]${property}:`))
  })

  it('gives the rows a 44 px target on touch screens', () => {
    const touch = STRATA_STYLESHEET.split('\n').find((l) => l.includes('{min-height:44px}'))
    expect(touch).toContain('[data-sv-part="workspace-option"]')
    expect(touch).toContain('[data-sv-part="user-menu-item"]')
  })
})
