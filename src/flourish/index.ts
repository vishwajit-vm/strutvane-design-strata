/**
 * `@strutvane/design-strata/flourish`: the optional "blocks" physics decoration (spec §7.7).
 *
 * A separate entry, so the main design bundle never carries it: an admin loads it lazily only when
 * built with `createStrata({ flourish: 'blocks' })`; the docs landing imports it directly.
 *
 * ```tsx
 * import { Blocks, FLOURISH_CSS } from '@strutvane/design-strata/flourish'
 * <Blocks tidyLabel="Tidy up" />
 * ```
 *
 * @module
 */
export { Blocks, type BlocksProps } from './blocks.tsx'
export { FLOURISH_CSS } from './styles.ts'
