/**
 * Strata's motion system (spec §7): the tokens, the exact keyframes, and the reduced-motion
 * guarantee. Every animation and transition sits on a descendant of the design root, so the
 * reduced-motion block (`[data-sv-design="strata"] *`) reaches all of them.
 */
import { describe, expect, it } from 'vitest'
import { STRATA_MOTION, STRATA_STYLESHEET } from '../src/index.ts'
import { KEYFRAMES_CSS, motionDeclarations, STRATA_KEYFRAMES } from '../src/motion.ts'
import { MOVING, REDUCED_MOTION_CSS } from '../src/styles/motion.ts'

const ROOT = '[data-sv-design="strata"]'

/** Every plain rule (selector, body), with @keyframes removed and @media unwrapped. */
function rules(css: string): { selector: string; body: string }[] {
  const flat = css.replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '')
  const out: { selector: string; body: string }[] = []
  for (const m of flat.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const prelude = (m[1] ?? '').trim()
    const selector = prelude.includes('@media') ? (prelude.split('{').pop() ?? '') : prelude
    out.push({ selector: selector.trim(), body: m[2] ?? '' })
  }
  return out
}

describe('motion tokens (spec §7.2)', () => {
  it('has the exact durations and easings, frozen', () => {
    expect(STRATA_MOTION.duration).toEqual({
      instant: 80,
      quick: 150,
      base: 200,
      chip: 250,
      enter: 320,
      modal: 400,
      logo: 600,
      reveal: 900,
    })
    expect(STRATA_MOTION.easing.spring).toBe('cubic-bezier(.3, 1.6, .5, 1)')
    expect(STRATA_MOTION.easing.bounce).toBe('cubic-bezier(.3, 1.8, .5, 1)')
    expect(STRATA_MOTION.easing.modal).toBe('cubic-bezier(.3, 1.4, .5, 1)')
    expect(STRATA_MOTION.easing.out).toBe('cubic-bezier(.2, .9, .2, 1)')
    expect(Object.isFrozen(STRATA_MOTION)).toBe(true)
    expect(Object.isFrozen(STRATA_MOTION.duration)).toBe(true)
    expect(Object.isFrozen(STRATA_MOTION.easing)).toBe(true)
  })

  it('declares every token as a --strata-* variable on the root', () => {
    const css = motionDeclarations()
    for (const [name, ms] of Object.entries(STRATA_MOTION.duration))
      expect(css).toContain(`--strata-dur-${name}:${ms}ms;`)
    for (const [name, curve] of Object.entries(STRATA_MOTION.easing))
      expect(css).toContain(`--strata-ease-${name}:${curve};`)
    expect(STRATA_STYLESHEET).toContain(`${ROOT}{`)
    expect(STRATA_STYLESHEET).toContain('--strata-dur-quick:150ms;')
  })

  it('accepts another motion set (for apps that animate their own pages)', () => {
    const css = motionDeclarations({
      duration: { ...STRATA_MOTION.duration, quick: 99 },
      easing: STRATA_MOTION.easing,
    })
    expect(css).toContain('--strata-dur-quick:99ms;')
  })
})

describe('keyframes (spec §7.3)', () => {
  it('ships the portfolio’s keyframes exactly, renamed strata-*', () => {
    expect(STRATA_KEYFRAMES['strata-rise']).toBe(
      '0%{opacity:0;transform:translateY(40px) rotate(2deg)}',
    )
    expect(STRATA_KEYFRAMES['strata-modal-in']).toBe(
      '0%{opacity:0;transform:translateY(40px) scale(.94) rotate(-1deg)}',
    )
    expect(STRATA_KEYFRAMES['strata-squig']).toBe('to{background-position:40px 0}')
    expect(STRATA_KEYFRAMES['strata-shake']).toBe(
      '25%{transform:translate(-4px) rotate(-1deg)}75%{transform:translate(4px) rotate(1deg)}',
    )
    const names = Object.keys(STRATA_KEYFRAMES)
    for (const name of [
      'strata-rise',
      'strata-rise-sm',
      'strata-pop-in',
      'strata-modal-in',
      'strata-toast-in',
      'strata-fade',
      'strata-squig',
      'strata-ping',
      'strata-shake',
      'strata-heal',
      'strata-bob',
      'strata-dots',
      'strata-blink',
      'strata-spin',
      'strata-pulse',
      'strata-mq',
      'strata-wave',
      'strata-drawer-in',
      'strata-tick',
    ])
      expect(names).toContain(name)
  })

  it('has no colour literal: ping and heal fade from the success role', () => {
    expect(KEYFRAMES_CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i)
    expect(STRATA_KEYFRAMES['strata-ping']).toContain('var(--strata-ping)')
    expect(STRATA_KEYFRAMES['strata-heal']).toContain('var(--strata-elev-surface)')
  })

  it('every animation in the stylesheet names a keyframe Strata defines', () => {
    const used = new Set<string>()
    for (const { body } of rules(STRATA_STYLESHEET))
      for (const m of body.matchAll(/animation:\s*(strata-[\w-]+)/g)) used.add(m[1] ?? '')
    expect(used.size).toBeGreaterThan(8)
    for (const name of used) expect(Object.keys(STRATA_KEYFRAMES)).toContain(name)
  })
})

describe('reduced motion (spec §7.5)', () => {
  it('turns off every animation and transition under the design root', () => {
    expect(STRATA_STYLESHEET).toContain(REDUCED_MOTION_CSS)
    expect(REDUCED_MOTION_CSS).toContain('@media (prefers-reduced-motion:reduce){')
    expect(REDUCED_MOTION_CSS).toContain(
      `${ROOT} *,${ROOT} *::before,${ROOT} *::after{animation:none !important;transition-duration:0.01ms !important;scroll-behavior:auto !important}`,
    )
  })

  it('stops lift, press, nudge and spin travel on every moving control', () => {
    for (const selector of ['.strata-btn', '.strata-card-link', '.strata-chip', '.strata-nav-link'])
      expect(MOVING).toContain(selector)
    for (const selector of MOVING) expect(REDUCED_MOTION_CSS).toContain(`${ROOT} ${selector}`)
    expect(REDUCED_MOTION_CSS).toContain('{transform:none !important}')
  })

  it('every rule that animates or transitions is a descendant of the root, so the block covers it', () => {
    const moving = rules(STRATA_STYLESHEET).filter(({ body }) =>
      /(?:^|;)(?:animation|transition):/.test(body),
    )
    expect(moving.length).toBeGreaterThan(15)
    for (const { selector } of moving)
      for (const part of selector.split(/,(?![^(]*\))/))
        expect(part.trim().startsWith(`${ROOT} `), part).toBe(true)
  })

  it('every transform on hover is listed as moving, so reduced motion stills it', () => {
    const hovered = rules(STRATA_STYLESHEET).filter(
      ({ selector, body }) =>
        /:hover|:active|:focus-visible/.test(selector) && /(?:^|;)transform:(?!none)/.test(body),
    )
    expect(hovered.length).toBeGreaterThan(5)
    for (const { selector } of hovered)
      for (const part of selector.split(/,(?![^(]*\))/)) {
        const base = part.replace(ROOT, '').trim()
        const covered = MOVING.some((m) => base.includes(m.replace(/::after$/, '')))
        expect(covered, part).toBe(true)
      }
  })
})
