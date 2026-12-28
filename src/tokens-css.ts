/**
 * The text of `@strutvane/design-strata/tokens.css` (spec §12.1): every Strata colour, shadow,
 * size, font stack and motion token as plain `--strata-*` custom properties, for `:root` (light)
 * and `:root[data-theme='dark']` (dark).
 *
 * Who uses it: pages that are NOT rendered by `@strutvane/ui` and so have no design root and no
 * `--sv-*` variables, above all the docs site, which maps Starlight's colours onto these. The admin
 * never loads it; it gets the same values through `designStylesheet()`.
 *
 * It is generated from the same sources as the design (tokens.ts, motion.ts, fonts.ts and the
 * derived variables of styles/base.ts), so the two can never drift; the build writes it with
 * `scripts/build-css.mjs` and a test checks it against the tokens. It holds colour literals: it is
 * a build output, not `design.stylesheet`, so the kit's "no literals" scan does not apply to it.
 *
 * @module
 */
import type { ThemeTokens } from '@strutvane/ui/design'
import { STRATA_FONTS } from './fonts.ts'
import { motionDeclarations } from './motion.ts'
import { DERIVED_DARK, DERIVED_LIGHT, ELEVATION, SHAPES, SLABS, TYPE } from './styles/base.ts'
import {
  STRATA_DEFAULTS,
  STRATA_PALETTE,
  strataChartPalette,
  strataDark,
  strataLight,
  strataScale,
} from './tokens.ts'

/** `accentFg` → `accent-fg`. */
export function kebab(name: string): string {
  return name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
}

/**
 * Re-point a value written for the design root at the stand-alone variables: `var(--sv-x)` →
 * `var(--strata-x)`, and the public overrides `--radius`, `--brand-hue`, `--density` →
 * `--strata-radius`, `--strata-brand-hue`, `--strata-density`.
 *
 * @example
 * standalone('calc(var(--radius) * 45)') // 'calc(var(--strata-radius) * 45)'
 */
export function standalone(value: string): string {
  return value
    .replaceAll('var(--sv-', 'var(--strata-')
    .replaceAll('var(--radius)', 'var(--strata-radius)')
    .replaceAll('var(--brand-hue)', 'var(--strata-brand-hue)')
    .replaceAll('var(--density)', 'var(--strata-density)')
}

/** One theme's colours, shadows and chart colours as `--strata-*` declarations. */
function themeDeclarations(theme: ThemeTokens, chart: readonly string[]): string[] {
  const lines: string[] = []
  for (const [role, value] of Object.entries(theme.color))
    lines.push(`--strata-${kebab(role)}: ${standalone(value)};`)
  for (const [name, value] of Object.entries(theme.shadow))
    lines.push(`--strata-shadow-${kebab(name)}: ${standalone(value)};`)
  chart.forEach((value, i) => {
    lines.push(`--strata-chart-${i + 1}: ${standalone(value)};`)
  })
  return lines
}

/** A record of custom properties as declarations, re-pointed with {@link standalone}. */
function recordDeclarations(record: Readonly<Record<string, string>>): string[] {
  return Object.entries(record).map(([name, value]) => `${name}: ${standalone(value)};`)
}

/** Wrap declarations in a rule, one per line. */
function rule(selector: string, lines: readonly string[]): string {
  return `${selector} {\n${lines.map((line) => `  ${line}`).join('\n')}\n}\n`
}

/**
 * The whole `tokens.css` text.
 *
 * @example
 * buildTokensCss().startsWith('/* @strutvane/design-strata tokens.css') // true
 */
export function buildTokensCss(): string {
  const light = [
    `--strata-brand-hue: ${STRATA_DEFAULTS.brandHue};`,
    `--strata-radius: ${STRATA_DEFAULTS.radius};`,
    `--strata-density: ${STRATA_DEFAULTS.density};`,
    ...Object.entries(STRATA_PALETTE).map(
      ([name, hex]) => `--strata-swatch-${kebab(name)}: ${hex};`,
    ),
    ...themeDeclarations(strataLight, strataChartPalette.light),
    ...Object.entries(strataScale).map(
      ([name, value]) => `--strata-${kebab(name)}: ${standalone(value)};`,
    ),
    `--strata-font-sans: ${STRATA_FONTS.sans};`,
    `--strata-font-mono: ${STRATA_FONTS.mono};`,
    ...recordDeclarations(SHAPES),
    ...recordDeclarations(DERIVED_LIGHT),
    ...recordDeclarations(SLABS),
    ...recordDeclarations(ELEVATION),
    ...recordDeclarations(TYPE),
    ...motionDeclarations()
      .split(';')
      .filter((d) => d !== '')
      .map((d) => `${d.replace(':', ': ')};`),
  ]
  const dark = [
    ...themeDeclarations(strataDark, strataChartPalette.dark),
    ...recordDeclarations(DERIVED_DARK),
  ]
  return [
    '/* @strutvane/design-strata tokens.css: generated from src/tokens.ts, src/motion.ts and',
    '   src/fonts.ts by scripts/build-css.mjs. Do not edit. Load fonts.css for the faces. */',
    STRATA_FONTS.faces ?? '',
    rule(':root', light),
    rule(":root[data-theme='dark']", dark),
  ].join('\n')
}
