/**
 * `tokens.css` (spec §12.1): every Strata token as a plain `--strata-*` property for pages without
 * the design root (the docs site), generated from the design's own sources, so it equals them.
 */
import { describe, expect, it } from 'vitest'
import {
  STRATA_FONTS,
  STRATA_MOTION,
  strataChartPalette,
  strataDark,
  strataLight,
} from '../src/index.ts'
import { STRATA_PALETTE } from '../src/tokens.ts'
import { buildTokensCss, kebab, standalone } from '../src/tokens-css.ts'

const css = buildTokensCss()
const dark = css.slice(css.indexOf(":root[data-theme='dark']"))
const light = css.slice(css.indexOf(':root {'), css.indexOf(":root[data-theme='dark']"))

describe('helpers', () => {
  it('kebab-cases role names', () => {
    expect(kebab('accentFg')).toBe('accent-fg')
    expect(kebab('surfaceSubtle')).toBe('surface-subtle')
    expect(kebab('bg')).toBe('bg')
  })

  it('re-points design-root variables at stand-alone ones', () => {
    expect(standalone('var(--sv-fg)')).toBe('var(--strata-fg)')
    expect(standalone('oklch(0.62 0.17 var(--brand-hue))')).toBe(
      'oklch(0.62 0.17 var(--strata-brand-hue))',
    )
    expect(standalone('calc(36px * var(--density))')).toBe('calc(36px * var(--strata-density))')
    expect(standalone('calc(var(--radius) * 45)')).toBe('calc(var(--strata-radius) * 45)')
  })
})

describe('tokens.css', () => {
  it('declares the public defaults and every palette swatch', () => {
    expect(light).toContain('--strata-brand-hue: 38;')
    expect(light).toContain('--strata-radius: 22px;')
    expect(light).toContain('--strata-density: 1;')
    for (const [name, hex] of Object.entries(STRATA_PALETTE))
      expect(light).toContain(`--strata-swatch-${kebab(name)}: ${hex};`)
  })

  it('equals the tokens: every colour role, shadow and chart colour in both themes', () => {
    for (const [block, theme, chart] of [
      [light, strataLight, strataChartPalette.light],
      [dark, strataDark, strataChartPalette.dark],
    ] as const) {
      for (const [role, value] of Object.entries(theme.color))
        expect(block).toContain(`--strata-${kebab(role)}: ${standalone(value)};`)
      for (const [name, value] of Object.entries(theme.shadow))
        expect(block).toContain(`--strata-shadow-${name}: ${value};`)
      chart.forEach((value, i) => {
        expect(block).toContain(`--strata-chart-${i + 1}: ${standalone(value)};`)
      })
    }
  })

  it('carries the fonts, the fallback faces, the derived variables, the slabs and the motion', () => {
    expect(css).toContain(STRATA_FONTS.faces ?? 'missing faces')
    expect(light).toContain(`--strata-font-sans: ${STRATA_FONTS.sans};`)
    expect(light).toContain('--strata-outline: var(--strata-fg);')
    expect(light).toContain('--strata-lilac: var(--strata-chart-2);')
    expect(light).toContain('--strata-slab-5: var(--strata-shadow-pop);')
    expect(light).toContain('--strata-pill: calc(var(--strata-radius) * 45);')
    expect(light).toContain(`--strata-dur-quick: ${STRATA_MOTION.duration.quick}ms;`)
    expect(light).toContain(`--strata-ease-spring: ${STRATA_MOTION.easing.spring};`)
    expect(dark).toContain('--strata-outline: var(--strata-fg-muted);')
    expect(dark).toContain('--strata-display-accent: var(--strata-accent-hover);')
  })

  it('reads nothing from the design root or the public overrides', () => {
    expect(css).not.toContain('--sv-')
    expect(css).not.toMatch(/var\(--(?:radius|brand-hue|density)\)/)
  })

  it('every variable it reads, it declares', () => {
    const read = new Set([...css.matchAll(/var\((--strata-[\w-]+)/g)].map((m) => m[1]))
    const declared = new Set([...css.matchAll(/(--strata-[\w-]+):/g)].map((m) => m[1]))
    expect([...read].filter((name) => !declared.has(name))).toEqual([])
  })
})
