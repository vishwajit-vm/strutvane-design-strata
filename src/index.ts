/**
 * `@strutvane/design-strata`: Strata, the official Strutvane design.
 *
 * Bold, clear and clean, after the lead's portfolio: a warm cream ground, paper sheets with 2 px
 * ink outlines and hard offset slabs, one confident orange that follows `--brand-hue`, six pastel
 * category colours, Bricolage Grotesque headlines, and springy motion that switches off under
 * `prefers-reduced-motion`. It implements the `@strutvane/ui` Design contract and passes
 * `designConformance()`.
 *
 * ```tsx
 * import '@strutvane/design-strata/fonts.css' // optional: Bricolage Grotesque, Inter, Geist Mono
 * import { DesignProvider } from '@strutvane/ui/design'
 * import { strata } from '@strutvane/design-strata'
 *
 * <DesignProvider design={strata} overrides={{ brandHue: 38 }} nonce={cspNonce}>…</DesignProvider>
 * ```
 *
 * With a strict CSP and no nonce, serve `@strutvane/design-strata/strata.css` as a file and pass
 * `injectStyles={false}`. The guide is DESIGN.md.
 *
 * @module
 */
export {
  createStrata,
  type StrataFlourish,
  type StrataOptions,
  StrataOptionsError,
  strata,
  strataOptionProblems,
} from './design.ts'
export { STRATA_DISPLAY_FONT, STRATA_FONTS } from './fonts.ts'
export {
  STRATA_ICON_NAMES,
  STRATA_ICONS,
  type StrataIconComponent,
  type StrataIconProps,
} from './icons.ts'
export {
  BrandMark,
  EmptyArt,
  ErrorArt,
  ForbiddenArt,
  NotFoundArt,
} from './illustrations.tsx'
export {
  STRATA_MOTION,
  type StrataDurations,
  type StrataEasings,
  type StrataMotion,
} from './motion.ts'
export { STRATA_STYLESHEET } from './styles/index.ts'
export { MAX_TILT_DEG, type PointerTiltOptions, usePointerTilt } from './tilt.ts'
export {
  STRATA_DEFAULTS,
  strataChartPalette,
  strataDark,
  strataLight,
  strataScale,
} from './tokens.ts'
