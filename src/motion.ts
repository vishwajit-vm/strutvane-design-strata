/**
 * Strata's motion system: durations, easings and keyframes (spec `docs/designs/strata.md` §7).
 *
 * Principles: motion explains (lift = "you can press this", press = "pressed"), it is short
 * (interactions 150–200 ms, entrances 250–400 ms), springy for things the user touches and a
 * smooth ease-out for things that arrive, it animates only `transform` and `opacity` (plus
 * `box-shadow` and `background-color` on small elements), and it is OFF under
 * `prefers-reduced-motion: reduce` (styles/motion.ts).
 *
 * The keyframes are the portfolio's own (its live CSS, 2026-12-21), renamed with a `strata-`
 * prefix. The portfolio's `ping` and `heal` used a literal green with alpha; Strata can't write
 * colour literals outside tokens.ts, so they read `--strata-ping` / `--strata-heal`, which point
 * at `--sv-success` and fade to `transparent`.
 *
 * No colour literal and no `!important` here.
 *
 * @module
 */

/** Durations in milliseconds, by name. */
export interface StrataDurations {
  /** 80 ms: colour change on press. */
  readonly instant: number
  /** 150 ms: button lift and press, nav hover, checkbox. */
  readonly quick: number
  /** 200 ms: backgrounds, card lift, popover in. */
  readonly base: number
  /** 250 ms: chip hover (bouncy). */
  readonly chip: number
  /** 320 ms: drawer, page section reveal. */
  readonly enter: number
  /** 400 ms: dialog and toast in. */
  readonly modal: number
  /** 600 ms: brand mark spin. */
  readonly logo: number
  /** 900 ms: sign-in and docs hero reveal only. */
  readonly reveal: number
}

/** Easing curves (CSS `<easing-function>` text), by name. */
export interface StrataEasings {
  /** Overshoot for toasts, popovers, the logo and the check mark. */
  readonly spring: string
  /** A bigger overshoot, for chips. */
  readonly bounce: string
  /** The dialog's entrance. */
  readonly modal: string
  /** Smooth arrival: reveals and the drawer. */
  readonly out: string
  /** The portfolio's default: button lift and press. */
  readonly standard: string
}

/** Strata's motion tokens (see {@link STRATA_MOTION}). */
export interface StrataMotion {
  readonly duration: StrataDurations
  readonly easing: StrataEasings
}

/**
 * Strata's durations and easings, frozen, for apps that animate their own pages in step with the
 * design. The stylesheet exposes the same values as `--strata-dur-*` and `--strata-ease-*`.
 *
 * @example
 * element.animate(frames, { duration: STRATA_MOTION.duration.enter, easing: STRATA_MOTION.easing.out })
 */
export const STRATA_MOTION: StrataMotion = Object.freeze({
  duration: Object.freeze({
    instant: 80,
    quick: 150,
    base: 200,
    chip: 250,
    enter: 320,
    modal: 400,
    logo: 600,
    reveal: 900,
  }),
  easing: Object.freeze({
    spring: 'cubic-bezier(.3, 1.6, .5, 1)',
    bounce: 'cubic-bezier(.3, 1.8, .5, 1)',
    modal: 'cubic-bezier(.3, 1.4, .5, 1)',
    out: 'cubic-bezier(.2, .9, .2, 1)',
    standard: 'ease',
  }),
})

/** `camelCase` → `kebab-case`. */
function kebab(name: string): string {
  return name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
}

/**
 * The motion tokens as custom property declarations (`--strata-dur-quick:150ms;…`), for the
 * design root's rule and for `tokens.css`.
 *
 * @example
 * motionDeclarations().includes('--strata-ease-spring:cubic-bezier(.3, 1.6, .5, 1)') // true
 */
export function motionDeclarations(motion: StrataMotion = STRATA_MOTION): string {
  const durations = Object.entries(motion.duration).map(
    ([name, ms]) => `--strata-dur-${kebab(name)}:${ms}ms`,
  )
  const easings = Object.entries(motion.easing).map(
    ([name, curve]) => `--strata-ease-${kebab(name)}:${curve}`,
  )
  return [...durations, ...easings].map((d) => `${d};`).join('')
}

/**
 * Every keyframe Strata uses: the spec's (§7.3) exactly, plus the drawer slide, the checkbox
 * tick and the tooltip rise, which §7.4 and §8.11 describe but §7.3 has no keyframe for. Each
 * name starts with `strata-`, so it never collides with an app's own keyframes.
 */
export const STRATA_KEYFRAMES: Readonly<Record<string, string>> = Object.freeze({
  'strata-rise': '0%{opacity:0;transform:translateY(40px) rotate(2deg)}',
  'strata-rise-sm': '0%{opacity:0;transform:translateY(12px)}',
  'strata-pop-in': '0%{opacity:0;transform:translateY(8px) scale(.96)}',
  'strata-modal-in': '0%{opacity:0;transform:translateY(40px) scale(.94) rotate(-1deg)}',
  'strata-toast-in': '0%{opacity:0;transform:translate(40px) scale(.9)}',
  'strata-fade': '0%{opacity:0}',
  // Not in the portfolio: the sidebar drawer's slide (spec §7.4, "translateX(-100%) → 0").
  'strata-drawer-in': '0%{transform:translateX(-100%)}',
  // The same slide from the inline end, for right-to-left pages (`:dir(rtl)`).
  'strata-drawer-in-end': '0%{transform:translateX(100%)}',
  // Not in the portfolio: the checkbox tick (spec §7.4, "scale(.6) → 1").
  'strata-tick': '0%{transform:scale(.6)}',
  // Not in the portfolio: the tooltip's entrance (spec §8.11, "6 px rise + fade, 200 ms").
  'strata-tip-in': '0%{opacity:0;transform:translateY(6px)}',
  'strata-squig': 'to{background-position:40px 0}',
  'strata-ping': '0%{box-shadow:0 0 0 0 var(--strata-ping)}to{box-shadow:0 0 0 10px transparent}',
  'strata-shake':
    '25%{transform:translate(-4px) rotate(-1deg)}75%{transform:translate(4px) rotate(1deg)}',
  'strata-heal':
    '0%{box-shadow:0 0 0 0 var(--strata-heal),var(--strata-elev-surface)}to{box-shadow:0 0 0 28px transparent,var(--strata-elev-surface)}',
  'strata-bob': '50%{transform:translateY(-6px) rotate(-6deg)}',
  'strata-dots': '50%{transform:translateY(-5px)}',
  'strata-blink': '50%{opacity:0}',
  'strata-spin': 'to{transform:rotate(360deg)}',
  'strata-pulse': '50%{opacity:.5}',
  'strata-mq': 'to{transform:translate(-50%)}',
  'strata-wave':
    '0%,60%,to{transform:rotate(0)}10%,30%{transform:rotate(16deg)}20%,40%{transform:rotate(-10deg)}',
})

/** The keyframes as CSS text, one `@keyframes` rule per line. */
export const KEYFRAMES_CSS: string = Object.entries(STRATA_KEYFRAMES)
  .map(([name, steps]) => `@keyframes ${name}{${steps}}`)
  .join('\n')
