/**
 * Strata's whole stylesheet (the `stylesheet` of the design), in cascade order: base (variables,
 * root, type), motion (keyframes and the reduced-motion block), shell, the blocks flourish (inert
 * unless `createStrata({ flourish: 'blocks' })` renders it), controls, the browser's native
 * control pieces (the select picker behind `@supports`), surfaces, the behaviour's parts and its
 * admin screens, the hooks ui 0.5.2 added (typed columns, tooltip, viewport, drawer close), the
 * workspace switcher and user menu ui 0.6.1 added, then the adaptations
 * (touch, narrow phones, forced colours, more contrast,
 * right-to-left, print). `@strutvane/ui` prepends the tokens and the font
 * defaults, so this text holds only rules, and only `var(--sv-*)` / `var(--strata-*)` colours.
 *
 * The reduced-motion block comes right after the keyframes but still wins over every later
 * transition and animation, because its declarations are `!important`.
 *
 * @module
 */
import { flourishCss } from '../flourish/styles.ts'
import { ACCOUNT_MENUS_CSS } from './account-menus.ts'
import { ADAPT_CSS } from './adapt.ts'
import { BASE_CSS, R } from './base.ts'
import { CONTROLS_CSS } from './controls.ts'
import { MOTION_CSS } from './motion.ts'
import { NATIVE_CSS, SELECT_PICKER_CSS } from './native.ts'
import { NEWER_HOOKS_CSS } from './newer-hooks.ts'
import { PARTS_CSS } from './parts.ts'
import { SCREENS_CSS } from './screens.ts'
import { SHELL_CSS } from './shell.ts'
import { SURFACES_CSS } from './surfaces.ts'

/**
 * The stylesheet text, scoped to `[data-sv-design="strata"]`.
 *
 * @example
 * STRATA_STYLESHEET.startsWith('[data-sv-design="strata"]{') // true
 */
export const STRATA_STYLESHEET: string = [
  BASE_CSS,
  MOTION_CSS,
  SHELL_CSS,
  flourishCss(R),
  CONTROLS_CSS,
  NATIVE_CSS,
  SELECT_PICKER_CSS,
  SURFACES_CSS,
  PARTS_CSS,
  SCREENS_CSS,
  NEWER_HOOKS_CSS,
  ACCOUNT_MENUS_CSS,
  ADAPT_CSS,
]
  .map((part) => part.trim())
  .join('\n')
