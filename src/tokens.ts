/**
 * Strata's tokens: every colour, shadow and size of the design, for light and dark.
 *
 * This is the ONLY file of the package that may hold colour literals. The conformance kit's
 * "no hard-coded colours" rule scans every other source file and the generated stylesheet, so the
 * shell, the skins, the illustrations and the flourish can only name a role (`var(--sv-surface)`)
 * or a Strata variable that points at a role (`var(--strata-outline)`), never a colour. That is
 * what lets dark mode, an app's brand hue and the contrast check reach every colour on screen.
 *
 * The palette comes from the project lead's portfolio: cream ground, paper cards, ink text and
 * outlines, one orange, six pastels. Three decisions shape it (spec `docs/designs/strata.md` §3.2):
 *
 * 1. **Ink text on orange, never white.** White on the portfolio orange `#ff5b1f` is 3.1:1 and
 *    fails WCAG AA; ink on it is 5.98:1. So `accentFg` is ink in both themes.
 * 2. **The resting button is a slightly deeper orange.** The contract needs `accent` at 3:1 on the
 *    card at EVERY brand hue (0–345° in 15° steps), and the portfolio orange's lightness fails that
 *    at teal hues. `accent` is `oklch(0.62 0.17 h)` (`#d8582e` at hue 38, worst 3.05:1), and the
 *    exact portfolio orange is `accentHover`, so a button lights up to `#ff5b1f` while it lifts.
 * 3. **Orange words are darker than orange fills** in light (`accentText`, 5.85:1 on cream), and
 *    the bright orange is used for words only in dark.
 *
 * The contract has no extra colour roles, so the pastels ride on the chart palette (series 2–7:
 * lilac, mint, sky, peach, rose, butter) and the outline, slab and display-accent colours are
 * `--strata-*` variables in the stylesheet that point at roles (styles/base.ts). Every row of the
 * spec's contrast table (§3.5) is recomputed by test/tokens.test.ts at all 24 hues.
 *
 * @module
 */
import type {
  ChartPalette,
  ColorTokens,
  PublicDefaults,
  ScaleTokens,
  ThemeTokens,
} from '@strutvane/ui/design'

/**
 * Strata's defaults for the public override tokens: orange (38°), 22 px cards, density 1.
 *
 * @example
 * STRATA_DEFAULTS.brandHue // 38
 */
export const STRATA_DEFAULTS: PublicDefaults = Object.freeze({
  brandHue: 38,
  radius: '22px',
  density: 1,
})

/**
 * The named swatches of the portfolio, for the docs site's `tokens.css` and for the stylesheet's
 * comments. Admin code never uses these directly: it reads the roles below.
 *
 * @example
 * STRATA_PALETTE.cream // '#f4efe6'
 */
export const STRATA_PALETTE: Readonly<Record<string, string>> = Object.freeze({
  cream: '#f4efe6',
  paper: '#fffdf8',
  ink: '#15130f',
  ink2: '#3b3832',
  muted: '#625d55',
  orange: '#ff5b1f',
  lilac: '#b9a6ff',
  mint: '#9fe8c8',
  sky: '#9fd0ff',
  peach: '#ffb59a',
  rose: '#ff8fb1',
  butter: '#ffe07a',
  chalk: '#ada596',
  graphite: '#4a453c',
})

/** The accent family follows `--brand-hue`; the hex in each comment is the value at hue 38. */
const ACCENT = 'oklch(0.62 0.17 var(--brand-hue))' as const // #d8582e
const ACCENT_BRIGHT = 'oklch(0.6835 0.21 var(--brand-hue))' as const // #ff5b1f

const lightColor: ColorTokens = Object.freeze({
  bg: '#f4efe6',
  surface: '#fffdf8',
  surfaceSubtle: '#f9f5ee',
  surfaceMuted: '#ece5d8',
  fg: '#15130f',
  fgMuted: '#625d55',
  border: '#ddd5c6',
  input: '#3b3832',
  accent: ACCENT,
  accentHover: ACCENT_BRIGHT,
  accentFg: '#15130f',
  accentSubtle: 'oklch(0.955 0.03 var(--brand-hue))', // #ffeae2
  accentText: 'oklch(0.49 0.145 var(--brand-hue))', // #a13a16
  ring: '#15130f',
  danger: '#b3261e',
  dangerHover: '#9a1f18',
  dangerFg: '#fffdf8',
  dangerSubtle: '#ffe4df',
  dangerText: '#9f2219',
  success: '#1f9d55',
  successSubtle: '#dcf5e9',
  successText: '#0b6b3e',
  warning: '#e0a100',
  warningSubtle: '#fff0bd',
  warningText: '#6e4700',
  overlay: 'rgb(21 19 15 / 0.45)',
  mark: '#ffe07a',
  markFg: '#15130f',
})

const darkColor: ColorTokens = Object.freeze({
  bg: '#15130f',
  surface: '#1f1c17',
  surfaceSubtle: '#27231d',
  surfaceMuted: '#322d26',
  fg: '#f4efe6',
  fgMuted: '#ada596',
  border: '#4a453c',
  input: '#8f887b',
  accent: ACCENT,
  accentHover: ACCENT_BRIGHT,
  accentFg: '#15130f',
  accentSubtle: 'oklch(0.3 0.06 var(--brand-hue))', // #472216
  accentText: 'oklch(0.8 0.12 var(--brand-hue))', // #ffa285
  ring: '#ffe07a',
  danger: '#c9302a',
  dangerHover: '#b02822',
  dangerFg: '#fffdf8',
  dangerSubtle: '#3d1613',
  dangerText: '#ffa196',
  success: '#30a46c',
  successSubtle: '#12382a',
  successText: '#8ee6bb',
  warning: '#e5a000',
  warningSubtle: '#45360a',
  warningText: '#ffe39a',
  overlay: 'rgb(0 0 0 / 0.6)',
  mark: '#ffe07a',
  markFg: '#15130f',
})

/**
 * The light theme: cream ground, paper cards, ink text and outlines, ink slabs.
 *
 * `shadow.sm` and `shadow.pop` are Strata's hard, offset, unblurred slabs (3 px and 6 px).
 *
 * @example
 * strataLight.color.bg // '#f4efe6'
 */
export const strataLight: ThemeTokens = Object.freeze({
  color: lightColor,
  shadow: Object.freeze({
    sm: '3px 3px 0 #15130f',
    pop: '6px 6px 0 #15130f',
  }),
})

/**
 * The dark theme ("ink paper"): ink ground, warm cards, cream text, and stone outlines with stone
 * slabs. A black slab on an ink page would vanish and a cream one would glare on a dense screen.
 * The slab is the SAME stone as the outline (the `input` role, `#8f887b`, 5.6:1 on the ground), so
 * an outlined sheet and its slab read as one solid object, exactly like ink outline + ink slab in
 * light. The 2026-12-22 build paired chalk outlines with graphite slabs: two concentric tones that
 * read as a soft glow, not a crisp edge (design pass 2026-12-27).
 *
 * @example
 * strataDark.color.surface // '#1f1c17'
 */
export const strataDark: ThemeTokens = Object.freeze({
  color: darkColor,
  shadow: Object.freeze({
    sm: '3px 3px 0 #8f887b',
    pop: '6px 6px 0 #8f887b',
  }),
})

/**
 * Strata's sizes. Radii follow `--radius` (22 px by default: 8.25 / 11 / 22 px), controls, rows
 * and the spacing unit follow `--density` (36 px controls and 44 px rows at density 1).
 *
 * @example
 * strataScale.radiusLg // 'var(--radius)'
 */
export const strataScale: ScaleTokens = Object.freeze({
  radiusSm: 'calc(var(--radius) * 0.375)',
  radiusMd: 'calc(var(--radius) * 0.5)',
  radiusLg: 'var(--radius)',
  controlHeight: 'calc(36px * var(--density))',
  rowHeight: 'calc(44px * var(--density))',
  space: 'calc(4px * var(--density))',
  sidebarWidth: '264px',
  fontSizeSm: '0.75rem',
  fontSize: '0.875rem',
  fontSizeLg: '1.375rem',
})

/**
 * Chart colours, which are also Strata's category colours (the pastels). Series 1 is the brand
 * orange and leads; series 2–7 are lilac, mint, sky, peach, rose and butter, in that fixed order.
 * The stylesheet reads the pastels as `var(--sv-chart-2)` … `var(--sv-chart-7)`.
 *
 * In dark, series 1 is the bright portfolio orange (5.47:1 on the card); in light it is the
 * resting accent (3.85:1, worst 3.05:1 at teal).
 *
 * @example
 * strataChartPalette.light[1] // '#b9a6ff' (lilac)
 */
export const strataChartPalette: ChartPalette = Object.freeze({
  light: Object.freeze([
    ACCENT,
    '#b9a6ff',
    '#9fe8c8',
    '#9fd0ff',
    '#ffb59a',
    '#ff8fb1',
    '#ffe07a',
  ] as const),
  dark: Object.freeze([
    ACCENT_BRIGHT,
    '#b9a6ff',
    '#9fe8c8',
    '#9fd0ff',
    '#ffb59a',
    '#ff8fb1',
    '#ffe07a',
  ] as const),
})
