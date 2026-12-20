/**
 * Strata's fonts: Bricolage Grotesque for display (headings, buttons, stat values, the brand),
 * Inter for running text and Geist Mono for eyebrows, ids, amounts and key hints. All three are
 * under the SIL Open Font License 1.1 and self-hosted through `@fontsource` (the `fonts.css`
 * entry), so no third-party font host is contacted and `font-src 'self'` is enough.
 *
 * The contract has two font slots (`sans`, `mono`). The display stack lives in the stylesheet as
 * `--strata-font-display`, so an app's `--font-sans` override changes body text only and headings
 * stay Bricolage (RFC-0028 §6.2 proposes an optional display slot in ui).
 *
 * **Fallback faces (no layout shift).** Each stack names a local fallback (`Strata … Fallback`)
 * that makes Arial or Courier New take the same space as the web font, so text doesn't jump when
 * the font file arrives. The numbers are computed, not guessed, by `scripts/font-metrics.mjs` from
 * the latin font files of @fontsource 5.3.0 (head, hhea, cmap and hmtx tables) against Arial and
 * Courier New measured the same way, on 2026-12-21. The script's output:
 *
 * | Face | Web font: unitsPerEm, ascender, descender, average text width | size-adjust | ascent | descent |
 * |---|---|---|---|---|
 * | Strata Display Fallback (Arial) | Bricolage Grotesque: 1000, 930, -270, 494.71 | 112.05% | 83.00% | 24.10% |
 * | Strata Inter Fallback (Arial) | Inter: 2048, 1984, -494, 970.58 | 107.35% | 90.25% | 22.47% |
 * | Strata Mono Fallback (Courier New) | Geist Mono: 1000, 1005, -295, 600 | 99.98% | 100.52% | 29.50% |
 *
 * Arial's average text width is 904.17 of 2048 units, Courier New's 1229 of 2048. Re-run the script
 * whenever a font package is upgraded and paste its numbers here and below.
 *
 * @module
 */
import type { DesignFonts } from '@strutvane/ui/design'

/**
 * The display stack (Bricolage Grotesque), used by the stylesheet as `--strata-font-display`.
 *
 * @example
 * STRATA_DISPLAY_FONT.startsWith("'Bricolage Grotesque Variable'") // true
 */
export const STRATA_DISPLAY_FONT: string =
  "'Bricolage Grotesque Variable', 'Strata Display Fallback', 'Inter Variable', ui-sans-serif, system-ui, sans-serif"

/** The three fallback `@font-face` rules (no colour, no url: local fonts only). */
const FACES: string = [
  "@font-face{font-family:'Strata Display Fallback';src:local('Arial');size-adjust:112.05%;ascent-override:83%;descent-override:24.1%;line-gap-override:0%}",
  "@font-face{font-family:'Strata Inter Fallback';src:local('Arial');size-adjust:107.35%;ascent-override:90.25%;descent-override:22.47%;line-gap-override:0%}",
  "@font-face{font-family:'Strata Mono Fallback';src:local('Courier New');size-adjust:99.98%;ascent-override:100.52%;descent-override:29.5%;line-gap-override:0%}",
].join('\n')

/**
 * Strata's font stacks and fallback faces. The web font files come from the `fonts.css` entry,
 * which a bundler resolves to the `@fontsource` packages; without it Strata shows the size-matched
 * system fallbacks.
 *
 * @example
 * STRATA_FONTS.sans // "'Inter Variable', 'Strata Inter Fallback', ui-sans-serif, …"
 */
export const STRATA_FONTS: DesignFonts = Object.freeze({
  sans: "'Inter Variable', 'Strata Inter Fallback', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  mono: "'Geist Mono', 'Strata Mono Fallback', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace",
  faces: FACES,
})
