/**
 * The "blocks" flourish (spec §7.7): six pastel blocks, each with a 2 px outline and a hard slab,
 * lettered S T R A T A, that drop in, tumble onto each other, and can be pushed, grabbed and
 * thrown. Purely decorative.
 *
 * - **Opt-in.** In an admin only with `createStrata({ flourish: 'blocks' })`, and then only beside
 *   the sign-in card at ≥ 1024 px, loaded lazily after the form. Never on data screens. The docs
 *   landing uses it with a real "Tidy up" button (`tidyLabel`).
 * - **Decorative.** The stage is `aria-hidden` and nothing in it is focusable; there is no keyboard
 *   trap. Without `tidyLabel` there is no button: a double-click tidies.
 * - **Cheap.** The loop runs only while something moves, stops when the stage is off screen
 *   (`IntersectionObserver`) or the tab is hidden (`visibilitychange`), and is cancelled on unmount.
 * - **Still under reduced motion:** the blocks render tidily stacked and never move.
 * - **CSP-safe.** Positions are written with `style.setProperty` (CSSOM), never as markup.
 *
 * @module
 */
import { type ReactElement, useCallback, useEffect, useRef } from 'react'
import { cx } from '../cx.ts'
import { type Body, type Bounds, dropLayout, step, tidyLayout } from './physics.ts'

/** Props of {@link Blocks}. */
export interface BlocksProps {
  /**
   * The label of a real "Tidy up" button under the blocks (docs landing). Omit it in an admin:
   * a double-click on the blocks tidies them instead.
   */
  readonly tidyLabel?: string
  /** The letters on the blocks, one per block (1–12). Default `STRATA`. */
  readonly letters?: string
  /** An extra class on the outer element. */
  readonly className?: string
}

/** The pastels in Strata's fixed order; block `i` gets `PASTELS[i % 6]`. */
const PASTELS = ['lilac', 'mint', 'sky', 'peach', 'rose', 'butter'] as const

/** The block size when the stage can't be measured (no layout, e.g. on the server). */
const FALLBACK: Bounds = { width: 384, height: 256, size: 64 }

/** Whether this browser asks for reduced motion (`false` without `matchMedia`). */
function reducedMotion(view: Window | null): boolean {
  return Boolean(view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
}

/** Measure the stage; fall back to a fixed box when there is no layout. */
function measure(stage: HTMLElement, sample: HTMLElement | undefined): Bounds {
  const size = sample?.offsetWidth || FALLBACK.size
  const width = stage.clientWidth || FALLBACK.width
  const height = stage.clientHeight || FALLBACK.height
  return { width, height, size }
}

/** The letters to draw: 1–12 characters, `STRATA` when empty. */
function lettersOf(letters: string | undefined): string[] {
  const chars = Array.from(letters ?? '').slice(0, 12)
  return chars.length > 0 ? chars : Array.from('STRATA')
}

/**
 * The physics flourish.
 *
 * @example
 * import { Blocks } from '@strutvane/design-strata/flourish'
 * <Blocks tidyLabel="Tidy up" />
 */
export function Blocks(props: BlocksProps): ReactElement {
  const letters = lettersOf(props.letters)
  const stageRef = useRef<HTMLDivElement>(null)
  const blockRefs = useRef<(HTMLSpanElement | null)[]>([])
  const bodies = useRef<Body[]>([])
  const bounds = useRef<Bounds>(FALLBACK)
  const wake = useRef<() => void>(() => {})

  const draw = useCallback(() => {
    bodies.current.forEach((b, i) => {
      const el = blockRefs.current[i]
      if (!el) return
      const tilt = Math.max(-8, Math.min(8, b.vx / 60))
      el.style.setProperty('transform', `translate(${b.x}px, ${b.y}px) rotate(${tilt}deg)`)
    })
  }, [])

  const tidy = useCallback(() => {
    bodies.current = tidyLayout(bodies.current.length, bounds.current)
    draw()
    wake.current()
  }, [draw])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return undefined
    const doc = stage.ownerDocument
    const view = doc.defaultView
    const count = letters.length
    bounds.current = measure(stage, blockRefs.current[0] ?? undefined)
    if (!view || reducedMotion(view)) {
      bodies.current = tidyLayout(count, bounds.current)
      draw()
      return undefined
    }
    bodies.current = dropLayout(count, bounds.current)
    draw()

    let frame = 0
    let last = 0
    let visible = true
    let dragging:
      | { index: number; dx: number; dy: number; px: number; py: number; t: number }
      | undefined

    const tick = (now: number) => {
      frame = 0
      const dt = last === 0 ? 1 / 60 : (now - last) / 1000
      last = now
      const moving = step(bodies.current, dt, bounds.current)
      if (dragging) {
        const held = bodies.current[dragging.index]
        if (held) {
          held.x = dragging.px - dragging.dx
          held.y = dragging.py - dragging.dy
        }
      }
      draw()
      if ((moving || dragging) && visible && !doc.hidden) frame = view.requestAnimationFrame(tick)
      else last = 0
    }
    const start = () => {
      if (frame === 0 && visible && !doc.hidden) frame = view.requestAnimationFrame(tick)
    }
    const stop = () => {
      if (frame !== 0) view.cancelAnimationFrame(frame)
      frame = 0
      last = 0
    }
    wake.current = start

    const onDown = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target.closest('[data-block]') : null
      const index = Number(target?.getAttribute('data-block'))
      const body = bodies.current[index]
      if (!target || !body) return
      const box = stage.getBoundingClientRect()
      const px = event.clientX - box.left
      const py = event.clientY - box.top
      dragging = { index, dx: px - body.x, dy: py - body.y, px, py, t: event.timeStamp }
      body.vx = 0
      body.vy = 0
      stage.setPointerCapture?.(event.pointerId)
      start()
    }
    const onMove = (event: PointerEvent) => {
      if (!dragging) return
      const box = stage.getBoundingClientRect()
      const px = event.clientX - box.left
      const py = event.clientY - box.top
      const seconds = Math.max((event.timeStamp - dragging.t) / 1000, 1 / 120)
      const body = bodies.current[dragging.index]
      if (body) {
        body.vx = (px - dragging.px) / seconds
        body.vy = (py - dragging.py) / seconds
      }
      dragging = { ...dragging, px, py, t: event.timeStamp }
    }
    const onUp = () => {
      dragging = undefined
      start()
    }
    const onVisibility = () => (doc.hidden ? stop() : start())

    stage.addEventListener('pointerdown', onDown)
    stage.addEventListener('pointermove', onMove)
    stage.addEventListener('pointerup', onUp)
    stage.addEventListener('pointercancel', onUp)
    doc.addEventListener('visibilitychange', onVisibility)
    const observer =
      typeof view.IntersectionObserver === 'function'
        ? new view.IntersectionObserver((entries) => {
            visible = entries.some((entry) => entry.isIntersecting)
            if (visible) start()
            else stop()
          })
        : undefined
    observer?.observe(stage)
    start()
    return () => {
      stop()
      wake.current = () => {}
      observer?.disconnect()
      stage.removeEventListener('pointerdown', onDown)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerup', onUp)
      stage.removeEventListener('pointercancel', onUp)
      doc.removeEventListener('visibilitychange', onVisibility)
    }
  }, [letters.length, draw])

  return (
    <div className={cx('strata-blocks', props.className)} data-strata-flourish="blocks">
      <div
        ref={stageRef}
        className="strata-blocks-stage"
        aria-hidden="true"
        onDoubleClick={props.tidyLabel === undefined ? tidy : undefined}
      >
        {letters.map((letter, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: a block's identity is its position in the word.
            key={i}
            ref={(el) => {
              blockRefs.current[i] = el
            }}
            className={`strata-block strata-block-${PASTELS[i % PASTELS.length]}`}
            data-block={i}
          >
            {letter}
          </span>
        ))}
      </div>
      {props.tidyLabel !== undefined ? (
        <button
          type="button"
          className="strata-btn strata-btn-secondary strata-btn-sm"
          onClick={tidy}
        >
          {props.tidyLabel}
        </button>
      ) : null}
    </div>
  )
}
