/**
 * Strata's stylesheet: scoped to the design root, safe to inject under a strict CSP, free of
 * colour literals and remote loads, and using every public override token.
 */
import { designStylesheet, validateDesign } from '@strutvane/ui/design'
import {
  checkOverflowStylesheet,
  checkOverrides,
  findHardCodedColours,
} from '@strutvane/ui/testing'
import { describe, expect, it } from 'vitest'
import { STRATA_STYLESHEET, strata } from '../src/index.ts'

const ROOT = '[data-sv-design="strata"]'

/** The index just after the `}` that closes the block whose `{` follows `start`. */
function blockEnd(css: string, start: number): number {
  let depth = 0
  for (let i = css.indexOf('{', start); i < css.length; i++) {
    if (css[i] === '{') depth++
    if (css[i] === '}' && --depth === 0) return i + 1
  }
  return css.length
}

/** The selectors of every plain rule (at-rule preludes and keyframe steps excluded). */
function ruleSelectors(css: string): string[] {
  const withoutKeyframes = css.replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '')
  const out: string[] = []
  for (const m of withoutKeyframes.matchAll(/([^{}]+)\{[^{}]*\}/g)) {
    const prelude = (m[1] ?? '').trim()
    // Inside @media the prelude text starts after the at-rule's own brace.
    const selector = prelude.includes('@media') ? (prelude.split('{').pop() ?? '') : prelude
    for (const s of selector.split(',')) if (s.trim() !== '') out.push(s.trim())
  }
  return out
}

describe('the stylesheet', () => {
  it('scopes every rule to the Strata root, so it never styles the rest of the page', () => {
    const selectors = ruleSelectors(STRATA_STYLESHEET)
    expect(selectors.length).toBeGreaterThan(100)
    expect(selectors.filter((s) => !s.startsWith(ROOT))).toEqual([])
  })

  it('has no colour literal: every colour is a var(--sv-*) role', () => {
    expect(findHardCodedColours('strata stylesheet', STRATA_STYLESHEET)).toEqual([])
  })

  it('is safe to inject: no style tag, no imports, urls or expressions', () => {
    expect(STRATA_STYLESHEET).not.toMatch(/<\/?\s*style/i)
    expect(STRATA_STYLESHEET).not.toMatch(/@import|url\(|expression\(|javascript:/i)
    expect(validateDesign(strata)).toEqual([])
  })

  it('has no fixed width wider than a 375 px phone', () => {
    expect(checkOverflowStylesheet(strata)).toEqual([])
  })

  it('uses every public override token through the scale and colour roles', () => {
    expect(checkOverrides(strata)).toEqual([])
    for (const v of ['--sv-accent', '--sv-font-sans', '--sv-radius-md', '--sv-control-height'])
      expect(STRATA_STYLESHEET).toContain(`var(${v}`)
  })

  it('keeps braces balanced, so one bad rule can never swallow the next', () => {
    let depth = 0
    for (const ch of STRATA_STYLESHEET) {
      if (ch === '{') depth++
      if (ch === '}') depth--
      expect(depth).toBeGreaterThanOrEqual(0)
    }
    expect(depth).toBe(0)
  })

  it('uses !important only inside the reduced-motion block (spec §7.5)', () => {
    const start = STRATA_STYLESHEET.indexOf('@media (prefers-reduced-motion:reduce)')
    expect(start).toBeGreaterThan(-1)
    const block = STRATA_STYLESHEET.slice(start, blockEnd(STRATA_STYLESHEET, start))
    const outside = STRATA_STYLESHEET.replace(block, '')
    expect(block).toContain('!important')
    expect(outside).not.toContain('!important')
  })

  it('declares every --strata-* variable it reads (a typo would silently draw nothing)', () => {
    const read = new Set(
      [...STRATA_STYLESHEET.matchAll(/var\((--strata-[\w-]+)/g)].map((m) => m[1]),
    )
    const declared = new Set(
      [...STRATA_STYLESHEET.matchAll(/(--strata-[\w-]+):/g)].map((m) => m[1]),
    )
    // --strata-rx/--strata-ry (pointer tilt) and --strata-band (pastel bands) are set per element,
    // and every read has a fallback: var(--strata-rx,0deg).
    const perElement = ['--strata-rx', '--strata-ry', '--strata-band']
    const missing = [...read].filter(
      (name) => name && !declared.has(name) && !perElement.includes(name),
    )
    expect(missing).toEqual([])
    for (const name of perElement) expect(STRATA_STYLESHEET).toMatch(new RegExp(`var\\(${name},`))
  })

  it('declares the dark re-points on the same element as the theme attribute', () => {
    expect(STRATA_STYLESHEET).toContain(
      `${ROOT}[data-sv-theme="dark"]{--strata-outline:var(--sv-input);`,
    )
  })

  it('the generated file (strata.css) holds both themes, the defaults and Strata’s rules', () => {
    const css = designStylesheet(strata)
    expect(css).toContain(':where(:root){--brand-hue:38;')
    expect(css).toContain(`${ROOT}[data-sv-theme="light"]{color-scheme:light;`)
    expect(css).toContain(`${ROOT}[data-sv-theme="dark"]{color-scheme:dark;`)
    expect(css).toContain(STRATA_STYLESHEET)
    expect(designStylesheet(strata, { overrides: { brandHue: 150 } })).toContain(
      `${ROOT}{--brand-hue:150;}`,
    )
  })
})

/**
 * The `data-sv-part` hooks `@strutvane/ui` 0.5 added (its docs/design-contract.md §7): add-on
 * admin screens (RFC-0016) and a record's many-to-many links (RFC-0011).
 */
const UI_05_PARTS = [
  'screen',
  'screen-description',
  'screen-body',
  'screen-status',
  'screen-refresh',
  'screen-layout',
  'screen-more',
  'screen-tabs',
  'screen-tab',
  'screen-filters',
  'screen-detail',
  'screen-fields',
  'screen-field',
  'screen-links',
  'screen-link',
  'screen-mono',
  'screen-time',
  'screen-value-empty',
  'screen-code',
  'screen-json',
  'screen-json-list',
  'screen-json-key',
  'screen-period',
  'widget-grid',
  'widget',
  'widget-description',
  'widget-period',
  'widget-stat',
  'widget-value',
  'widget-change',
  'widget-empty',
  'widget-more',
  'chart',
  'chart-svg',
  'visually-hidden',
  'links',
  'links-note',
  'links-count',
  'links-empty',
  'links-list',
  'link',
  'link-hidden',
  'link-picker',
] as const

/** The declarations of the first rule whose selector is exactly `${ROOT} ${selector}`. */
function ruleFor(selector: string): string {
  const head = `${ROOT} ${selector}{`
  const at = STRATA_STYLESHEET.indexOf(`\n${head}`)
  if (at < 0) return ''
  const start = at + 1 + head.length
  return STRATA_STYLESHEET.slice(start, STRATA_STYLESHEET.indexOf('}', start))
}

describe('the top bar', () => {
  // design-strata#12: at 1024px the "Search and commands" pill is ~232px wide; with the Ctrl K
  // hint its content is ~281px, so the hint was cut by the pill's overflow:hidden.
  it('drops the shortcut hint when the search pill is too narrow for it', () => {
    expect(ruleFor('.strata-topbar-search')).toContain('container-type:inline-size')
    const at = STRATA_STYLESHEET.indexOf('@container')
    expect(at).toBeGreaterThan(-1)
    const block = STRATA_STYLESHEET.slice(at, blockEnd(STRATA_STYLESHEET, at))
    expect(block).toMatch(/^@container \(max-width:\d+rem\)\{/)
    expect(block).toContain(`${ROOT} .strata-topbar-search kbd{display:none}`)
  })
})

describe('the parts ui 0.5 renders', () => {
  it('styles every admin-screen and many-to-many links hook', () => {
    const selectors = ruleSelectors(STRATA_STYLESHEET).join('\n')
    const missing = UI_05_PARTS.filter((part) => !selectors.includes(`[data-sv-part="${part}"]`))
    expect(missing).toEqual([])
  })

  it('makes widget-grid a 12-column grid that stacks on phones without !important', () => {
    expect(STRATA_STYLESHEET).toContain(
      `${ROOT} [data-sv-part="widget-grid"]{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));`,
    )
    // A widget's span is an inline grid-column; inside a flex column it has no effect.
    const narrow = STRATA_STYLESHEET.slice(STRATA_STYLESHEET.indexOf('@media (max-width:48rem)'))
    expect(narrow).toContain(
      `${ROOT} [data-sv-part="widget-grid"]{display:flex;flex-direction:column}`,
    )
    // The detail pane stacks earlier, below the drawer breakpoint (64rem).
    const belowDrawer = STRATA_STYLESHEET.slice(
      STRATA_STYLESHEET.indexOf('@media (max-width:63.99rem)'),
    )
    expect(belowDrawer).toContain(
      '[data-sv-part="screen-layout"]:has([data-sv-part="screen-detail"]){grid-template-columns:minmax(0,1fr)}',
    )
  })

  // design-strata#12: at 1024px a three-column stat card has ~173px of content. The value, at a
  // viewport-sized 1.75–2.25rem with the card's overflow hidden, was clipped ("32,256.7"), and the
  // period select, 100% of a shrink-wrapped box, wrapped its label onto two lines.
  it('scales a stat value to its card and keeps it on one line', () => {
    const rule = ruleFor('[data-sv-part="widget-value"]')
    expect(rule).toContain('white-space:nowrap')
    expect(rule).toMatch(/font-size:clamp\([^)]*cqi[^)]*\)/)
    expect(rule).not.toMatch(/font-size:[^;]*vw/)
    expect(ruleFor('[data-sv-part="widget"]')).toContain('container-type:inline-size')
  })

  it('sizes a widget period select to one line of its options', () => {
    const rule = ruleFor('[data-sv-part="widget-period"] .strata-select select')
    expect(rule).toContain('width:auto')
    expect(rule).toContain('white-space:nowrap')
  })

  it('gives charts a height, so the SVG never collapses or overflows', () => {
    expect(STRATA_STYLESHEET).toContain(
      `${ROOT} [data-sv-part="chart-svg"]{display:block;width:100%;height:8rem}`,
    )
  })
})
