/**
 * Strata's tokens: every row of the spec's contrast proof (docs/designs/strata.md §3.5) holds at
 * all 24 brand hues in both themes, the accent follows `--brand-hue`, the three colour decisions
 * stay true (ink on orange, a deeper resting orange that lights up to the portfolio orange, darker
 * orange words in light), the defaults are Strata's, and the scales follow the public tokens.
 */
import { contrastRatio, parseColor, resolveDesignTokens } from '@strutvane/ui/design'
import { checkContrast, HUE_STEPS } from '@strutvane/ui/testing'
import { describe, expect, it } from 'vitest'
import {
  STRATA_DEFAULTS,
  strata,
  strataChartPalette,
  strataDark,
  strataLight,
  strataScale,
} from '../src/index.ts'
import { STRATA_PALETTE } from '../src/tokens.ts'

type Theme = 'light' | 'dark'

/** Contrast of two resolved custom properties at one hue and theme. */
function ratio(theme: Theme, fg: string, bg: string, brandHue: number): number {
  const tokens = resolveDesignTokens(strata, theme, { brandHue })
  const a = parseColor(tokens.get(fg) ?? '')
  const b = parseColor(tokens.get(bg) ?? '')
  if (!a || !b) throw new Error(`${fg} or ${bg} is not a colour`)
  return contrastRatio(a, b)
}

/** The lowest ratio of a pair over all 24 hues. */
function worst(theme: Theme, fg: string, bg: string): number {
  return Math.min(...HUE_STEPS.map((hue) => ratio(theme, fg, bg, hue)))
}

/** `--sv-` + kebab case of a role name. */
const v = (role: string) =>
  `--sv-${role.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`).replace(/(\D)(\d)$/, '$1-$2')}`

/**
 * The spec's "Strata" rows (§3.5): pairs Strata draws that the kit does not know about.
 * `[fg, bg, minimum, themes]`; `accentHover` on `bg` is dark-only (light uses `accentText` words).
 */
const STRATA_PAIRS: readonly (readonly [string, string, number, readonly Theme[]])[] = [
  ['fgMuted', 'surfaceMuted', 4.5, ['light', 'dark']],
  ['fg', 'dangerSubtle', 4.5, ['light', 'dark']],
  ['fg', 'successSubtle', 4.5, ['light', 'dark']],
  ['fg', 'warningSubtle', 4.5, ['light', 'dark']],
  ['input', 'bg', 3, ['light', 'dark']],
  ['fg', 'surface', 3, ['light', 'dark']],
  ['fgMuted', 'surface', 3, ['light', 'dark']],
  ['fgMuted', 'bg', 3, ['light', 'dark']],
  ['success', 'surface', 3, ['light', 'dark']],
  ['accentText', 'bg', 3, ['light', 'dark']],
  ['accentHover', 'bg', 3, ['dark']],
  ['markFg', 'chart2', 4.5, ['light', 'dark']],
  ['markFg', 'chart3', 4.5, ['light', 'dark']],
  ['markFg', 'chart4', 4.5, ['light', 'dark']],
  ['markFg', 'chart5', 4.5, ['light', 'dark']],
  ['markFg', 'chart6', 4.5, ['light', 'dark']],
  ['markFg', 'chart7', 4.5, ['light', 'dark']],
  ['markFg', 'mark', 4.5, ['light', 'dark']],
]

describe('contrast (spec §3.5)', () => {
  it('every pair the ui kit checks meets WCAG AA at all 24 hues, in both themes', () => {
    expect(HUE_STEPS).toHaveLength(24)
    expect(checkContrast(strata)).toEqual([])
  })

  for (const [fg, bg, min, themes] of STRATA_PAIRS) {
    for (const theme of themes) {
      it(`${theme}: ${fg} on ${bg} reaches ${min}:1 at every hue`, () => {
        expect(worst(theme, v(fg), v(bg))).toBeGreaterThanOrEqual(min)
      })
    }
  }

  it('reproduces the spec’s headline numbers at hue 38', () => {
    const at = (theme: Theme, fg: string, bg: string) =>
      Math.round(ratio(theme, v(fg), v(bg), 38) * 100) / 100
    expect(at('light', 'accentFg', 'accent')).toBe(4.74)
    expect(at('light', 'accentFg', 'accentHover')).toBe(5.98)
    expect(at('light', 'accent', 'surface')).toBe(3.85)
    expect(at('light', 'accentText', 'bg')).toBe(5.85)
    expect(at('dark', 'accentHover', 'bg')).toBe(5.98)
    expect(at('dark', 'chart1', 'surface')).toBe(5.47)
    expect(at('light', 'fg', 'bg')).toBe(16.2)
  })

  it('the lead chart series keeps 3:1 against the surface at every hue', () => {
    for (const theme of ['light', 'dark'] as const)
      expect(worst(theme, '--sv-chart-1', '--sv-surface')).toBeGreaterThanOrEqual(3)
  })

  it('light orange words must not use accentHover: it fails 3:1 on cream (why accentText exists)', () => {
    expect(ratio('light', '--sv-accent-hover', '--sv-bg', 38)).toBeLessThan(3)
  })
})

describe('the three colour decisions (spec §3.2)', () => {
  it('ink text on orange, never white, in both themes', () => {
    expect(strataLight.color.accentFg).toBe(STRATA_PALETTE['ink'])
    expect(strataDark.color.accentFg).toBe(STRATA_PALETTE['ink'])
  })

  it('the resting accent is a deeper orange; hover is the exact portfolio orange #ff5b1f', () => {
    const tokens = resolveDesignTokens(strata, 'light', { brandHue: 38 })
    const hover = parseColor(tokens.get('--sv-accent-hover') ?? '')
    const orange = parseColor(STRATA_PALETTE['orange'] ?? '')
    if (!hover || !orange) throw new Error('not a colour')
    // Same colour within rounding: contrast between them is 1.
    expect(contrastRatio(hover, orange)).toBeCloseTo(1, 2)
    expect(strataLight.color.accent).toBe('oklch(0.62 0.17 var(--brand-hue))')
  })

  it('orange words are darker than orange fills in light', () => {
    expect(ratio('light', '--sv-accent-text', '--sv-bg', 38)).toBeGreaterThan(
      ratio('light', '--sv-accent', '--sv-bg', 38),
    )
  })
})

describe('the accent follows --brand-hue', () => {
  const accentRoles = ['accent', 'accentHover', 'accentSubtle', 'accentText'] as const
  for (const [name, theme] of [
    ['light', strataLight],
    ['dark', strataDark],
  ] as const) {
    it(`${name}: accent roles and chart series 1 are oklch() of var(--brand-hue)`, () => {
      for (const role of accentRoles) expect(theme.color[role]).toMatch(/var\(--brand-hue\)\)$/)
      expect(strataChartPalette[name][0]).toMatch(/var\(--brand-hue\)\)$/)
    })
  }

  it('changing --brand-hue changes every accent role in both themes', () => {
    for (const theme of ['light', 'dark'] as const) {
      const orange = resolveDesignTokens(strata, theme)
      const green = resolveDesignTokens(strata, theme, { brandHue: 150 })
      for (const role of ['--sv-accent', '--sv-accent-hover', '--sv-accent-text'])
        expect(green.get(role)).not.toBe(orange.get(role))
    }
  })

  it('the pastels are fixed category colours in the order lilac, mint, sky, peach, rose, butter', () => {
    const pastels = ['lilac', 'mint', 'sky', 'peach', 'rose', 'butter'].map(
      (n) => STRATA_PALETTE[n],
    )
    expect(strataChartPalette.light.slice(1)).toEqual(pastels)
    expect(strataChartPalette.dark.slice(1)).toEqual(pastels)
  })
})

describe('defaults and scales', () => {
  it('defaults to the portfolio orange (38°), a 22 px radius and density 1', () => {
    expect(STRATA_DEFAULTS).toEqual({ brandHue: 38, radius: '22px', density: 1 })
    expect(resolveDesignTokens(strata, 'light').get('--sv-accent')).toBe('oklch(0.62 0.17 38)')
  })

  it('radii follow --radius and control and row heights follow --density', () => {
    for (const r of ['radiusSm', 'radiusMd', 'radiusLg'] as const)
      expect(strataScale[r]).toContain('var(--radius)')
    for (const d of ['controlHeight', 'rowHeight', 'space'] as const)
      expect(strataScale[d]).toContain('var(--density)')
  })

  it('a density override and the compact list both shrink controls and rows', () => {
    const base = resolveDesignTokens(strata, 'light')
    const dense = resolveDesignTokens(strata, 'light', { density: 0.75 })
    const compact = resolveDesignTokens(strata, 'light', {}, 'compact')
    expect(base.get('--sv-control-height')).not.toBe(dense.get('--sv-control-height'))
    expect(compact.get('--sv-row-height')).toContain('0.8')
  })

  it('slab shadows are hard and unblurred: ink in light, stone (the outline colour) in dark', () => {
    expect(strataLight.shadow).toEqual({ sm: '3px 3px 0 #15130f', pop: '6px 6px 0 #15130f' })
    expect(strataDark.shadow).toEqual({ sm: '3px 3px 0 #8f887b', pop: '6px 6px 0 #8f887b' })
    // One tone: the dark slab is the dark input/outline colour, so sheet and slab read as one object.
    expect(strataDark.shadow.sm.endsWith(strataDark.color.input)).toBe(true)
  })

  it('tokens are frozen, so an app cannot mutate the shared design by accident', () => {
    expect(Object.isFrozen(strataLight.color)).toBe(true)
    expect(Object.isFrozen(strataDark.shadow)).toBe(true)
    expect(Object.isFrozen(strataScale)).toBe(true)
    expect(Object.isFrozen(strataChartPalette.light)).toBe(true)
    expect(Object.isFrozen(STRATA_PALETTE)).toBe(true)
    expect(Object.isFrozen(STRATA_DEFAULTS)).toBe(true)
  })
})
