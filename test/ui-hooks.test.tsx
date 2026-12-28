// @vitest-environment jsdom
/**
 * Strata against the real `@strutvane/ui` 0.5.2 markup: every rule for the hooks that version
 * added must hit the DOM ui actually renders (a rule keyed on an attribute ui never writes is
 * dead CSS that no string check catches), Strata's own `Tooltip` skin must be the bubble ui
 * shows, the document must follow Strata's theme, and the design's values must pass ui 0.5.2's
 * stricter value check. The reference screens run the real `<StrutvaneApp>` on ui's in-memory
 * reference API.
 */
import { NUMERIC_TYPES } from '@strutvane/ui/core'
import {
  customPropertiesFor,
  DesignProvider,
  designStylesheet,
  isSafeCssValue,
} from '@strutvane/ui/design'
import { renderReferenceScreen } from '@strutvane/ui/testing'
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import {
  STRATA_FONTS,
  STRATA_STYLESHEET,
  strata,
  strataDark,
  strataLight,
  strataScale,
} from '../src/index.ts'
import { Tooltip } from '../src/skins/overlays.tsx'
import { NEWER_HOOKS_CSS, NUMERIC_FIELD_TYPES } from '../src/styles/newer-hooks.ts'

afterEach(cleanup)

const ROOT = '[data-sv-design="strata"]'

/** The selector of the one NEWER_HOOKS_CSS rule whose selector contains `needle`. */
function selectorWith(needle: string): string {
  const line = NEWER_HOOKS_CSS.split('\n').find(
    (l) => l.startsWith(ROOT) && l.slice(0, l.indexOf('{')).includes(needle),
  )
  if (line === undefined) throw new Error(`no rule with ${needle}`)
  return line.slice(0, line.indexOf('{'))
}

describe('the numeric field types', () => {
  it('are exactly the set ui 0.5.2 aligns to the end', () => {
    expect([...NUMERIC_FIELD_TYPES].sort()).toEqual([...NUMERIC_TYPES].sort())
  })
})

describe('the list screen (real ui 0.5.2 markup)', () => {
  it('right-aligns the numeric column, header and cells, with tabular figures', async () => {
    const screen = await renderReferenceScreen(strata, 'list')
    try {
      const selector = selectorWith('[data-sv-align="end"]')
      const price = [...screen.container.querySelectorAll('[data-sv-type="decimal"]')]
      expect(price.length).toBeGreaterThan(1)
      expect(price.some((el) => el.tagName === 'TH')).toBe(true)
      for (const cell of price) expect(cell.matches(selector), cell.outerHTML).toBe(true)
      // A text column stays start-aligned: the rule never reaches it.
      const title = screen.container.querySelector('td[data-sv-type="string"]')
      expect(title?.matches(selector)).toBe(false)
    } finally {
      await screen.unmount()
    }
  })

  it('draws enum values with Strata’s Badge, given the table hairline', async () => {
    const screen = await renderReferenceScreen(strata, 'list')
    try {
      const badges = screen.container.querySelectorAll('td[data-sv-type="enum"] .strata-badge')
      expect(badges.length).toBeGreaterThan(0)
      for (const badge of badges) {
        expect(badge.classList.contains('strata-tone-neutral')).toBe(true)
        expect(badge.matches(selectorWith('td[data-sv-type="enum"]'))).toBe(true)
      }
    } finally {
      await screen.unmount()
    }
  })

  it('truncates every cell through ui’s cell-value span, never the td itself', async () => {
    const screen = await renderReferenceScreen(strata, 'list')
    try {
      const values = screen.container.querySelectorAll('td [data-sv-part="cell-value"]')
      expect(values.length).toBeGreaterThan(3)
      const selector = selectorWith('cell-value')
      for (const value of values) expect(value.matches(selector)).toBe(true)
      expect(NEWER_HOOKS_CSS).not.toMatch(/ td\{[^}]*max-width/)
    } finally {
      await screen.unmount()
    }
  })

  it('makes Strata’s table frame the focusable list viewport the sticky header sticks to', async () => {
    const screen = await renderReferenceScreen(strata, 'list')
    try {
      const viewport = screen.container.querySelector('[data-sv-viewport="table"]')
      expect(viewport?.classList.contains('strata-table-scroll')).toBe(true)
      expect(viewport?.getAttribute('tabindex')).toBe('0')
      expect(viewport?.matches(selectorWith('data-sv-viewport'))).toBe(true)
      // The header cells inside it are the ones surfaces.ts makes sticky.
      const head = viewport?.querySelector('[data-sv-part="table-head"] th')
      expect(head?.matches(`${ROOT} .strata-table thead th`)).toBe(true)
      expect(STRATA_STYLESHEET).toContain(`${ROOT} .strata-table thead th{position:sticky;top:0;`)
    } finally {
      await screen.unmount()
    }
  })
})

describe('the record screen (real ui 0.5.2 markup)', () => {
  it('gives numeric record values tabular figures (records carry the type, not align)', async () => {
    const screen = await renderReferenceScreen(strata, 'detail')
    try {
      const selector = selectorWith('[data-sv-part="details"]')
      const price = screen.container.querySelector(
        '[data-sv-part="details"]>div[data-sv-type="decimal"] dd',
      )
      expect(price).not.toBeNull()
      expect(price?.matches(selector)).toBe(true)
      const title = screen.container.querySelector(
        '[data-sv-part="details"]>div[data-sv-type="string"] dd',
      )
      expect(title?.matches(selector)).toBe(false)
    } finally {
      await screen.unmount()
    }
  })

  it('shows an enum value as a full Strata badge', async () => {
    const screen = await renderReferenceScreen(strata, 'detail')
    try {
      const badge = screen.container.querySelector(
        '[data-sv-part="details"]>div[data-sv-type="enum"] .strata-badge',
      )
      expect(badge).not.toBeNull()
      // The table hairline is for dense lists only.
      expect(badge?.matches(selectorWith('td[data-sv-type="enum"]'))).toBe(false)
    } finally {
      await screen.unmount()
    }
  })

  it('opens Strata’s own tooltip on the Back button when it takes keyboard focus', async () => {
    const screen = await renderReferenceScreen(strata, 'detail')
    try {
      const anchor = screen.container.querySelector('[data-sv-part="tooltip-anchor"]')
      const back = anchor?.querySelector('[data-sv-part="back"]')
      expect(back).toBeInstanceOf(HTMLElement)
      expect(anchor?.querySelector('[data-sv-part="tooltip"]')).toBeNull()
      await act(async () => (back as HTMLElement).focus())
      const bubble = anchor?.querySelector('[data-sv-part="tooltip"]')
      expect(bubble?.classList.contains('strata-tooltip')).toBe(true)
      expect(bubble?.classList.contains('svp-tooltip')).toBe(false)
      expect(bubble?.getAttribute('aria-hidden')).toBe('true')
      expect(back?.getAttribute('aria-label') ?? back?.textContent).toBeTruthy()
      expect(anchor?.matches(selectorWith('tooltip-anchor'))).toBe(true)
      await act(async () => (back as HTMLElement).blur())
      expect(anchor?.querySelector('[data-sv-part="tooltip"]')).toBeNull()
    } finally {
      await screen.unmount()
    }
  })
})

describe('the Tooltip skin', () => {
  it('renders the bubble only while open, with every prop the behaviour hands it', () => {
    const props = { id: 'tip', 'aria-hidden': true, 'data-sv-part': 'tooltip' } as const
    const { container, rerender } = render(
      <Tooltip open={false} tooltipProps={props}>
        Back to Posts
      </Tooltip>,
    )
    expect(container.innerHTML).toBe('')
    rerender(
      <Tooltip open tooltipProps={props}>
        Back to Posts
      </Tooltip>,
    )
    const bubble = container.firstElementChild
    expect(bubble?.tagName).toBe('SPAN')
    expect(bubble?.className).toBe('strata-tooltip')
    expect(bubble?.id).toBe('tip')
    expect(bubble?.getAttribute('aria-hidden')).toBe('true')
    expect(bubble?.getAttribute('data-sv-part')).toBe('tooltip')
    expect(bubble?.textContent).toBe('Back to Posts')
  })

  it('keeps its own class when the behaviour also hands it a className', () => {
    const { container } = render(
      <Tooltip open tooltipProps={{ className: 'from-ui', 'aria-hidden': true }}>
        Tip
      </Tooltip>,
    )
    expect(container.firstElementChild?.className).toBe('strata-tooltip from-ui')
  })

  it('is the design’s Tooltip slot', () => {
    expect(strata.skins.Tooltip).toBe(Tooltip)
  })

  it('looks like spec §8.11: ink slip, paper text, 600 13 px, 8 × 12 padding, a 6 px rise', () => {
    const body = NEWER_HOOKS_CSS.slice(NEWER_HOOKS_CSS.indexOf(`${ROOT} .strata-tooltip{`))
    const rule = body.slice(0, body.indexOf('}'))
    for (const part of [
      'background:var(--sv-fg)',
      'color:var(--sv-surface)',
      'font-weight:600',
      'font-size:0.8125rem',
      'padding:8px 12px',
      'border:1px solid transparent',
      'animation:strata-tip-in var(--strata-dur-base)',
    ])
      expect(rule).toContain(part)
  })
})

describe('the drawer close button', () => {
  it('sits first in the open drawer, typed straight from ui’s ShellProps', () => {
    const { Shell } = strata.shell
    // Inside the design root, where every Strata rule is scoped.
    const { container } = render(
      <div data-sv-design="strata">
        <Shell
          skipLink={null}
          sidebar={<nav aria-label="Main" />}
          topBar={null}
          main={<main />}
          navOpen
          onCloseNav={() => {}}
          closeNav={
            <button type="button" data-sv-part="drawer-close" aria-label="Close menu">
              Close
            </button>
          }
        />
      </div>,
    )
    const close = container.querySelector('[data-sv-part="drawer-close"]')
    expect(close?.parentElement?.firstElementChild).toBe(close)
    expect(close?.matches(selectorWith('drawer-close'))).toBe(true)
  })
})

describe('the document follows the theme', () => {
  it('ui writes Strata’s own ground and colour scheme on :root for each theme', () => {
    const css = designStylesheet(strata)
    expect(css).toContain(
      `:where(:root[data-sv-theme="light"]){color-scheme:light;background-color:${strataLight.color.bg};}`,
    )
    expect(css).toContain(
      `:where(:root[data-sv-theme="dark"]){color-scheme:dark;background-color:${strataDark.color.bg};}`,
    )
  })

  it('writes nothing on :root when an app embeds the admin (documentTheme: false)', () => {
    expect(designStylesheet(strata, { documentTheme: false })).not.toContain(':root[data-sv-theme')
  })

  it('the provider keeps <html> on Strata’s theme on screen', () => {
    render(
      <DesignProvider design={strata} theme="dark">
        <p>Hi</p>
      </DesignProvider>,
    )
    expect(document.documentElement.getAttribute('data-sv-theme')).toBe('dark')
  })

  it('Strata itself never styles :root or html (every rule stays under its root)', () => {
    expect(STRATA_STYLESHEET).not.toMatch(/(^|[\s,}]):root\b|(^|[\s,}])html\b/m)
  })
})

describe('values under ui 0.5.2’s stricter check', () => {
  it('every colour, shadow, size and font value passes isSafeCssValue', () => {
    const values: string[] = []
    for (const theme of [strataLight, strataDark]) {
      values.push(...Object.values(theme.color), ...Object.values(theme.shadow))
    }
    values.push(...Object.values(strataScale), STRATA_FONTS.sans, STRATA_FONTS.mono)
    expect(values.length).toBeGreaterThan(40)
    for (const value of values) expect(isSafeCssValue(value), value).toBe(true)
  })

  it('print values never leak into the tokens ui resolves for the screen', () => {
    // ui 0.5.2's resolver skips at-rules; Strata's print block also writes on [data-sv-theme],
    // never the bare root, so neither path lets a print colour into the contrast check.
    const css = designStylesheet(strata)
    const screenTokens = customPropertiesFor(css, (s) => s === ROOT)
    for (const value of screenTokens.values()) expect(value).not.toMatch(/Canvas|CanvasText/)
    expect(screenTokens.size).toBeGreaterThan(10)
  })
})
