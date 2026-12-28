// @vitest-environment jsdom
/**
 * Pointer tilt (spec §7.6): link cards lean toward a fine pointer, at most ±6°, throttled to one
 * update per frame, written through CSSOM; never on touch, under reduced motion, with
 * `tilt: false`, inside forms/tables/dialogs, or on a card holding a control. Listeners and the
 * pending frame are removed on unmount.
 */
import { cleanup, fireEvent, render } from '@testing-library/react'
import { type ReactElement, type ReactNode, useRef } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MAX_TILT_DEG, tiltAllowed, tiltFor, usePointerTilt } from '../src/tilt.ts'

/** A `matchMedia` that answers from a table of queries. */
function media(matches: Record<string, boolean>): (query: string) => MediaQueryList {
  return (query: string) =>
    ({
      matches: matches[query] ?? false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }) as unknown as MediaQueryList
}

const FINE = '(hover: hover) and (pointer: fine)'
const REDUCE = '(prefers-reduced-motion: reduce)'

function Host(props: {
  readonly enabled?: boolean
  readonly selector?: string
  readonly children: ReactNode
}): ReactElement {
  const ref = useRef<HTMLDivElement>(null)
  usePointerTilt(ref, {
    ...(props.enabled === undefined ? {} : { enabled: props.enabled }),
    ...(props.selector === undefined ? {} : { selector: props.selector }),
  })
  return <div ref={ref}>{props.children}</div>
}

const card = (
  <ul data-sv-part="home-sections">
    <li>
      <a href="/invoices" data-testid="card">
        Invoices
      </a>
    </li>
  </ul>
)

let frames: FrameRequestCallback[] = []

beforeEach(() => {
  frames = []
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
    frames.push(cb)
    return frames.length
  })
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  Reflect.deleteProperty(window, 'matchMedia')
})

function flush(): void {
  const pending = frames
  frames = []
  for (const cb of pending) cb(0)
}

function move(el: Element, x: number, y: number, pointerType = 'mouse'): void {
  fireEvent.pointerMove(el, { clientX: x, clientY: y, pointerType })
}

/** Give an element a 100 × 100 box at the origin. */
function box(el: Element): void {
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    width: 100,
    height: 100,
  } as DOMRect)
}

describe('tiltFor', () => {
  it('is 0 in the middle and ±6° at the edges, toward the pointer', () => {
    const b = { left: 0, top: 0, width: 100, height: 100 }
    expect(tiltFor(b, 50, 50)).toEqual({ rx: 0, ry: 0 })
    expect(tiltFor(b, 100, 50)).toEqual({ rx: 0, ry: MAX_TILT_DEG })
    expect(tiltFor(b, 0, 0)).toEqual({ rx: MAX_TILT_DEG, ry: -MAX_TILT_DEG })
    expect(tiltFor(b, 50, 100)).toEqual({ rx: -MAX_TILT_DEG, ry: 0 })
  })

  it('clamps outside the box and survives an empty box', () => {
    const b = { left: 0, top: 0, width: 100, height: 100 }
    expect(tiltFor(b, 500, -500)).toEqual({ rx: 6, ry: 6 })
    expect(tiltFor({ left: 0, top: 0, width: 0, height: 10 }, 5, 5)).toEqual({ rx: 0, ry: 0 })
  })
})

describe('tiltAllowed', () => {
  it('needs a fine hovering pointer and no reduced-motion request', () => {
    expect(tiltAllowed({ matchMedia: media({ [FINE]: true }) })).toBe(true)
    expect(tiltAllowed({ matchMedia: media({ [FINE]: true, [REDUCE]: true }) })).toBe(false)
    expect(tiltAllowed({ matchMedia: media({}) })).toBe(false)
  })

  it('is false without matchMedia (server, tests, old browsers)', () => {
    expect(tiltAllowed(undefined)).toBe(false)
    expect(tiltAllowed({} as Pick<Window, 'matchMedia'>)).toBe(false)
  })
})

describe('usePointerTilt', () => {
  it('leans the card toward the pointer, once per frame, and resets on leave', () => {
    window.matchMedia = media({ [FINE]: true })
    const { getByTestId, container } = render(<Host>{card}</Host>)
    const a = getByTestId('card')
    box(a)
    move(a, 100, 50)
    move(a, 100, 0)
    expect(frames).toHaveLength(1)
    expect(a.style.getPropertyValue('will-change')).toBe('transform')
    flush()
    expect(a.style.getPropertyValue('--strata-rx')).toBe('6deg')
    expect(a.style.getPropertyValue('--strata-ry')).toBe('6deg')
    fireEvent.pointerLeave(container.firstElementChild as Element)
    expect(a.style.getPropertyValue('--strata-rx')).toBe('')
    expect(a.style.getPropertyValue('will-change')).toBe('')
    flush()
    expect(a.style.getPropertyValue('--strata-rx')).toBe('')
  })

  it('moving to another card flattens the first', () => {
    window.matchMedia = media({ [FINE]: true })
    const { getByTestId } = render(
      <Host>
        {card}
        <a href="/x" className="strata-card-link" data-testid="other">
          Other
        </a>
      </Host>,
    )
    const a = getByTestId('card')
    const b = getByTestId('other')
    box(a)
    box(b)
    move(a, 0, 0)
    flush()
    expect(a.style.getPropertyValue('--strata-rx')).toBe('6deg')
    move(b, 100, 100)
    expect(a.style.getPropertyValue('--strata-rx')).toBe('')
    flush()
    expect(b.style.getPropertyValue('--strata-rx')).toBe('-6deg')
  })

  it('ignores touch, plain elements, and cards in forms, tables or dialogs or holding a control', () => {
    window.matchMedia = media({ [FINE]: true })
    const { getByTestId } = render(
      <Host>
        {card}
        <p data-testid="plain">text</p>
        <form>
          <a href="/f" className="strata-card-link" data-testid="in-form">
            In a form
          </a>
        </form>
        <a href="/c" className="strata-card-link" data-testid="with-control">
          <button type="button">x</button>
        </a>
      </Host>,
    )
    move(getByTestId('card'), 0, 0, 'touch')
    move(getByTestId('plain'), 0, 0)
    move(getByTestId('in-form'), 0, 0)
    move(getByTestId('with-control'), 0, 0)
    expect(frames).toHaveLength(0)
    for (const id of ['card', 'in-form', 'with-control'])
      expect(getByTestId(id).style.getPropertyValue('will-change')).toBe('')
  })

  it('attaches nothing under reduced motion, on a coarse pointer, or with tilt off', () => {
    for (const [matches, enabled] of [
      [{ [FINE]: true, [REDUCE]: true }, true],
      [{}, true],
      [{ [FINE]: true }, false],
    ] as const) {
      window.matchMedia = media(matches)
      const { getByTestId } = render(<Host enabled={enabled}>{card}</Host>)
      move(getByTestId('card'), 0, 0)
      expect(frames).toHaveLength(0)
      cleanup()
    }
  })

  it('an invalid selector attaches nothing instead of throwing on every move', () => {
    window.matchMedia = media({ [FINE]: true })
    const { getByTestId } = render(<Host selector="a[">{card}</Host>)
    expect(() => move(getByTestId('card'), 0, 0)).not.toThrow()
    expect(frames).toHaveLength(0)
  })

  it('a custom selector picks its own cards', () => {
    window.matchMedia = media({ [FINE]: true })
    const { getByTestId } = render(
      <Host selector=".mine">
        <a href="/m" className="mine" data-testid="mine">
          Mine
        </a>
        {card}
      </Host>,
    )
    move(getByTestId('card'), 0, 0)
    expect(frames).toHaveLength(0)
    move(getByTestId('mine'), 0, 0)
    expect(frames).toHaveLength(1)
  })

  it('removes its listeners, cancels the pending frame and flattens the card on unmount', () => {
    window.matchMedia = media({ [FINE]: true })
    const { getByTestId, unmount, container } = render(<Host>{card}</Host>)
    const root = container.firstElementChild as HTMLElement
    const remove = vi.spyOn(root, 'removeEventListener')
    const a = getByTestId('card')
    box(a)
    move(a, 0, 0)
    unmount()
    expect(window.cancelAnimationFrame).toHaveBeenCalledWith(1)
    expect(remove.mock.calls.map((c) => c[0]).sort()).toEqual(['pointerleave', 'pointermove'])
    expect(a.style.getPropertyValue('will-change')).toBe('')
  })
})
