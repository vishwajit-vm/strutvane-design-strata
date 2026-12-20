/**
 * Pointer tilt for link cards (spec §7.6): a card under a fine pointer leans a few degrees toward
 * the pointer while it is lifted, like a sheet of card picked up at one corner.
 *
 * Where it is allowed: link cards only (the home page's section links, `.strata-card-link`, docs
 * landing cards). NEVER on tables, forms, dialogs, widgets, lists, or anything containing an input:
 * an element inside `form`, `table`, `[role="dialog"]` or with a form control in it is skipped even
 * if it matches the selector.
 *
 * When it runs: only with a fine pointer that can hover, not under `prefers-reduced-motion:
 * reduce`, and not when the design was built with `createStrata({ tilt: false })`. Otherwise the
 * hook attaches nothing at all.
 *
 * How: one delegated `pointermove` listener on the container, throttled to one update per
 * animation frame, sets `--strata-rx` / `--strata-ry` on the card with `style.setProperty`
 * (CSSOM writes are allowed under a strict CSP; only inline `style` ATTRIBUTES in markup are not).
 * The stylesheet turns them into `rotateX`/`rotateY` (styles/parts.ts). On `pointerleave`, or when
 * the pointer moves to another card, the variables are removed so the card eases back. Every
 * listener and the pending frame are removed on unmount.
 *
 * @module
 */
import { type RefObject, useEffect } from 'react'

/** The largest lean on each axis, in degrees (keeps text readable). */
export const MAX_TILT_DEG = 6

/** The cards that may tilt. */
export const TILT_SELECTOR = '[data-sv-part="home-sections"] a, .strata-card-link'

/** Ancestors and contents that switch tilt off: data screens and anything with a control. */
const NEVER_INSIDE = 'form, table, [role="dialog"], [role="grid"]'
const CONTROLS = 'input, select, textarea, button'

/** Options for {@link usePointerTilt}. */
export interface PointerTiltOptions {
  /** `false` turns tilt off entirely (the `tilt` option of `createStrata`). Default `true`. */
  readonly enabled?: boolean
  /** Which descendants tilt. Default {@link TILT_SELECTOR}. */
  readonly selector?: string
}

/**
 * Whether this browser and this person want pointer tilt: a fine pointer that can hover, and no
 * request for reduced motion. `false` when `matchMedia` is missing (server, old browsers, tests).
 *
 * @example
 * if (tiltAllowed(window)) { … }
 */
export function tiltAllowed(view: Pick<Window, 'matchMedia'> | undefined): boolean {
  if (!view || typeof view.matchMedia !== 'function') return false
  return (
    view.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !view.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/**
 * The lean for a pointer at (`x`, `y`) over a box: up to ±{@link MAX_TILT_DEG} degrees, toward the
 * pointer, rounded to 0.1°. The middle of the box is 0°.
 *
 * @example
 * tiltFor({ left: 0, top: 0, width: 100, height: 100 }, 100, 50) // { rx: 0, ry: 6 }
 */
export function tiltFor(
  box: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
  x: number,
  y: number,
): { readonly rx: number; readonly ry: number } {
  if (box.width <= 0 || box.height <= 0) return { rx: 0, ry: 0 }
  const clamp = (n: number) => Math.max(-1, Math.min(1, n))
  const dx = clamp(((x - box.left) / box.width) * 2 - 1)
  const dy = clamp(((y - box.top) / box.height) * 2 - 1)
  const round = (n: number) => Math.round(n * 10) / 10 + 0
  return { rx: round(-dy * MAX_TILT_DEG), ry: round(dx * MAX_TILT_DEG) }
}

/** The tiltable card an event target sits in, or `undefined`. */
function cardOf(
  target: EventTarget | null,
  selector: string,
  root: Element,
): HTMLElement | undefined {
  if (!(target instanceof Element)) return undefined
  const card = target.closest<HTMLElement>(selector)
  if (!card || !root.contains(card)) return undefined
  if (card.closest(NEVER_INSIDE) || card.querySelector(CONTROLS)) return undefined
  return card
}

/**
 * Whether `selector` parses. An invalid one (from an app's own `selector` option) would throw on
 * every pointer move; checking once lets the hook attach nothing instead.
 */
function validSelector(root: Element, selector: string): boolean {
  try {
    root.matches(selector)
    return true
  } catch {
    return false
  }
}

/** Remove the tilt variables from a card, so it eases back to flat. */
function reset(card: HTMLElement): void {
  card.style.removeProperty('--strata-rx')
  card.style.removeProperty('--strata-ry')
  card.style.removeProperty('will-change')
}

/**
 * Tilt the link cards inside `ref`'s element toward the pointer (see the module notes for where,
 * when and how).
 *
 * @example
 * const ref = useRef<HTMLDivElement>(null)
 * usePointerTilt(ref, { enabled: options.tilt })
 * return <div ref={ref}>…<a className="strata-card-link" href="/invoices">Invoices</a></div>
 */
export function usePointerTilt(
  ref: RefObject<HTMLElement | null>,
  options: PointerTiltOptions = {},
): void {
  const enabled = options.enabled !== false
  const selector = options.selector ?? TILT_SELECTOR
  useEffect(() => {
    const root = ref.current
    const view = root?.ownerDocument.defaultView ?? undefined
    if (!root || !view || !enabled || !tiltAllowed(view) || !validSelector(root, selector))
      return undefined
    let active: HTMLElement | undefined
    let frame = 0
    let last: { readonly x: number; readonly y: number } | undefined

    const apply = () => {
      frame = 0
      if (!active || !last) return
      const { rx, ry } = tiltFor(active.getBoundingClientRect(), last.x, last.y)
      active.style.setProperty('--strata-rx', `${rx}deg`)
      active.style.setProperty('--strata-ry', `${ry}deg`)
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return
      const card = cardOf(event.target, selector, root)
      if (card !== active) {
        if (active) reset(active)
        active = card
        if (active) active.style.setProperty('will-change', 'transform')
      }
      last = { x: event.clientX, y: event.clientY }
      if (active && frame === 0) frame = view.requestAnimationFrame(apply)
    }
    const onLeave = () => {
      if (active) reset(active)
      active = undefined
      last = undefined
    }
    root.addEventListener('pointermove', onMove)
    root.addEventListener('pointerleave', onLeave)
    return () => {
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
      if (frame !== 0) view.cancelAnimationFrame(frame)
      if (active) reset(active)
    }
  }, [ref, enabled, selector])
}
