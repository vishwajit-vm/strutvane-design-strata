/**
 * Strata's motion CSS: the keyframes and the reduced-motion block (spec §7.3, §7.5).
 *
 * Every animation and transition in the stylesheet sits on a DESCENDANT of the design root, so
 * the reduced-motion block below (`[data-sv-design="strata"] *`) reaches all of them; the root
 * itself never animates. test/motion.test.ts proves both.
 *
 * The block is the only place in the stylesheet that uses `!important`: a person who asked their
 * system for less motion must win over every rule, including an app's own.
 *
 * @module
 */
import { KEYFRAMES_CSS } from '../motion.ts'
import { R } from './base.ts'

/**
 * Classes that move (lift, press, rotate, nudge) on hover, active or focus. Under reduced motion
 * they keep their colour and slab changes but never travel.
 */
export const MOVING: readonly string[] = Object.freeze([
  '.strata-btn',
  '.strata-card-link',
  '.strata-chip',
  '.strata-nav-link',
  '.strata-control',
  '.strata-brand-mark',
  '.strata-close',
  '[data-sv-part="home-sections"] a',
  '[data-sv-part="home-sections"] a::after',
  '[data-sv-part="pagination"] .strata-btn',
  '[data-sv-part="screen-tab"]',
  '[data-sv-part="form-error"]',
  '.strata-btn .strata-icon',
  '.strata-close .strata-icon',
])

/** The reduced-motion block: no animation, instant transitions, no travel. */
export const REDUCED_MOTION_CSS: string = `@media (prefers-reduced-motion:reduce){
${R} *,${R} *::before,${R} *::after{animation:none !important;transition-duration:0.01ms !important;scroll-behavior:auto !important}
${MOVING.map((selector) => `${R} ${selector}`).join(',')}{transform:none !important}
}`

/** Keyframes plus the reduced-motion block. */
export const MOTION_CSS: string = `${KEYFRAMES_CSS}\n${REDUCED_MOTION_CSS}`
