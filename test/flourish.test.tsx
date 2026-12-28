// @vitest-environment jsdom
/**
 * The "blocks" flourish (spec §7.7): the physics is a small, deterministic step; the component is
 * decorative, stops its loop off screen and in hidden tabs, stands still under reduced motion,
 * cleans up on unmount; the sign-in frame loads it lazily, only when asked and only on wide
 * screens; and it stays within its 8 KB gzipped budget.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { findHardCodedColours } from '@strutvane/ui/testing'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Blocks, FLOURISH_CSS } from '../src/flourish/index.ts'
import {
  type Body,
  type Bounds,
  dropLayout,
  GRAVITY,
  REST_SPEED,
  step,
  tidyLayout,
} from '../src/flourish/physics.ts'
import { flourishCss } from '../src/flourish/styles.ts'
import { createStrata, STRATA_STYLESHEET } from '../src/index.ts'
import { DecorationBoundary, loadBlocks } from '../src/shell/auth-layout.tsx'

/** A decoration that throws while rendering. */
function Broken(): never {
  throw new Error('IntersectionObserver exploded')
}

const BOUNDS: Bounds = { width: 400, height: 300, size: 64 }

describe('physics', () => {
  it('gravity pulls a block down and the floor stops it', () => {
    const bodies: Body[] = [{ x: 10, y: 0, vx: 0, vy: 0 }]
    expect(step(bodies, 1 / 60, BOUNDS)).toBe(true)
    expect(bodies[0]?.vy).toBeCloseTo(GRAVITY / 60)
    for (let i = 0; i < 600; i++) step(bodies, 1 / 60, BOUNDS)
    expect(bodies[0]?.y).toBe(BOUNDS.height - BOUNDS.size)
    expect(step(bodies, 1 / 60, BOUNDS)).toBe(false)
  })

  it('caps a long frame, so a slow tab never tunnels a block through the floor', () => {
    const bodies: Body[] = [{ x: 10, y: 0, vx: 0, vy: 0 }]
    step(bodies, 5, BOUNDS)
    expect(bodies[0]?.vy).toBeCloseTo(GRAVITY / 30)
    expect(step(bodies, -1, BOUNDS)).toBe(false)
    expect(bodies[0]?.vy).toBeCloseTo(GRAVITY / 30)
  })

  it('bounces off the walls and a fast fall off the floor', () => {
    const left: Body[] = [{ x: -5, y: 0, vx: -300, vy: 0 }]
    step(left, 1 / 60, BOUNDS)
    expect(left[0]?.x).toBe(0)
    expect(left[0]?.vx).toBeGreaterThan(0)
    const right: Body[] = [{ x: 500, y: 0, vx: 300, vy: 0 }]
    step(right, 1 / 60, BOUNDS)
    expect(right[0]?.x).toBe(BOUNDS.width - BOUNDS.size)
    expect(right[0]?.vx).toBeLessThan(0)
    const fall: Body[] = [{ x: 0, y: 300, vx: 0, vy: 2000 }]
    step(fall, 1 / 60, BOUNDS)
    expect(fall[0]?.vy).toBeLessThan(0)
  })

  it('stacks a block on another (vertical overlap) and pushes side-by-side blocks apart', () => {
    const floor = BOUNDS.height - BOUNDS.size
    const stack: Body[] = [
      { x: 100, y: floor, vx: 0, vy: 0 },
      { x: 104, y: floor - 50, vx: 0, vy: 400 },
    ]
    step(stack, 1 / 60, BOUNDS)
    expect(stack[1]?.y).toBeLessThanOrEqual(floor - BOUNDS.size + 0.001)
    const side: Body[] = [
      { x: 100, y: floor, vx: 50, vy: 0 },
      { x: 130, y: floor, vx: -50, vy: 0 },
    ]
    step(side, 1 / 60, BOUNDS)
    expect((side[1]?.x ?? 0) - (side[0]?.x ?? 0)).toBeGreaterThanOrEqual(BOUNDS.size - 0.001)
  })

  it('tidies into centred rows on the floor, wrapping when the box is narrow', () => {
    const row = tidyLayout(6, { width: 600, height: 300, size: 64 })
    expect(row.every((b) => b.y === 236 && b.vx === 0 && b.vy === 0)).toBe(true)
    expect(row[0]?.x).toBeCloseTo((600 - (6 * 64 + 5 * 8)) / 2)
    const narrow = tidyLayout(6, { width: 150, height: 300, size: 64 })
    expect(new Set(narrow.map((b) => b.y)).size).toBe(3)
    expect(tidyLayout(1, { width: 10, height: 10, size: 64 })).toEqual([
      { x: 0, y: 0, vx: 0, vy: 0 },
    ])
  })

  it('drops from above, repeatably for one seed', () => {
    const a = dropLayout(6, BOUNDS, 7)
    expect(a).toEqual(dropLayout(6, BOUNDS, 7))
    expect(a.every((b) => b.y < 0)).toBe(true)
    expect(dropLayout(2, BOUNDS, 0)).toEqual(dropLayout(2, BOUNDS, 1))
    expect(REST_SPEED).toBeGreaterThan(0)
  })
})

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

let frames: Map<number, FrameRequestCallback>
let nextFrame: number
let observers: { cb: IntersectionObserverCallback; disconnect: ReturnType<typeof vi.fn> }[]

beforeEach(() => {
  frames = new Map()
  nextFrame = 1
  observers = []
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
    frames.set(nextFrame, cb)
    return nextFrame++
  })
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
    frames.delete(id)
  })
  class FakeObserver {
    readonly disconnect = vi.fn()
    constructor(cb: IntersectionObserverCallback) {
      observers.push({ cb, disconnect: this.disconnect })
    }
    observe(): void {}
  }
  vi.stubGlobal('IntersectionObserver', FakeObserver)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  Reflect.deleteProperty(window, 'matchMedia')
})

/** Run every pending frame at time `t` ms. */
function tick(t: number): void {
  const pending = [...frames.values()]
  frames.clear()
  for (const cb of pending) cb(t)
}

function blocks(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('.strata-block')]
}

describe('Blocks', () => {
  it('renders six lettered pastel blocks in a decorative stage, with no focusable thing', () => {
    const { container } = render(<Blocks />)
    const stage = container.querySelector('.strata-blocks-stage')
    expect(stage?.getAttribute('aria-hidden')).toBe('true')
    expect(
      blocks()
        .map((b) => b.textContent)
        .join(''),
    ).toBe('STRATA')
    expect(blocks()[0]?.className).toBe('strata-block strata-block-lilac')
    expect(blocks()[5]?.className).toBe('strata-block strata-block-butter')
    expect(container.querySelector('button, [tabindex]')).toBeNull()
    expect(blocks()[0]?.style.transform).toMatch(/^translate\(/)
  })

  it('takes 1–12 custom letters and falls back to STRATA', () => {
    render(<Blocks letters="ABCDEFGHIJKLMNOP" />)
    expect(blocks()).toHaveLength(12)
    cleanup()
    render(<Blocks letters="" className="hero" />)
    expect(blocks()).toHaveLength(6)
    expect(document.querySelector('.strata-blocks.hero')).not.toBeNull()
  })

  it('animates while blocks move and stops when they rest', () => {
    render(<Blocks />)
    expect(frames.size).toBe(1)
    for (let i = 1; i <= 2000 && frames.size > 0; i++) tick(i * 16)
    expect(frames.size).toBe(0)
    const ys = blocks().map((b) => b.style.transform)
    expect(ys.every((y) => y.includes('translate('))).toBe(true)
  })

  it('stops off screen and in a hidden tab, and starts again when visible', () => {
    render(<Blocks />)
    const observer = observers[0]
    if (!observer) throw new Error('no observer')
    act(() =>
      observer.cb(
        [{ isIntersecting: false } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      ),
    )
    expect(frames.size).toBe(0)
    act(() =>
      observer.cb(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      ),
    )
    expect(frames.size).toBe(1)
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    fireEvent(document, new Event('visibilitychange'))
    expect(frames.size).toBe(0)
    Object.defineProperty(document, 'hidden', { configurable: true, value: false })
    fireEvent(document, new Event('visibilitychange'))
    expect(frames.size).toBe(1)
  })

  it('a block can be grabbed, dragged and thrown', () => {
    const { container } = render(<Blocks />)
    const stage = container.querySelector('.strata-blocks-stage') as HTMLElement
    const first = blocks()[0] as HTMLElement
    fireEvent.pointerDown(stage, { clientX: 0, clientY: 0, pointerId: 1 })
    fireEvent.pointerDown(first, { clientX: 10, clientY: 10, pointerId: 1, timeStamp: 0 })
    fireEvent.pointerMove(stage, { clientX: 200, clientY: 40, pointerId: 1 })
    tick(16)
    tick(32)
    expect(first.style.transform).toContain('translate(')
    fireEvent.pointerUp(stage, { pointerId: 1 })
    fireEvent.pointerMove(stage, { clientX: 0, clientY: 0, pointerId: 1 })
    fireEvent.pointerCancel(stage, { pointerId: 1 })
    expect(frames.size).toBe(1)
  })

  it('double-click tidies the blocks into a row in the admin (no button)', () => {
    const { container } = render(<Blocks letters="ABC" />)
    fireEvent.doubleClick(container.querySelector('.strata-blocks-stage') as HTMLElement)
    const ys = new Set(
      blocks().map((b) => /translate\([^,]+, ([^p]+)px/.exec(b.style.transform)?.[1]),
    )
    expect(ys.size).toBe(1)
  })

  it('the docs get a real, labelled "Tidy up" button that tidies', () => {
    render(<Blocks tidyLabel="Tidy up" letters="ABC" />)
    const button = screen.getByRole('button', { name: 'Tidy up' })
    expect(button.getAttribute('type')).toBe('button')
    fireEvent.click(button)
    const ys = new Set(
      blocks().map((b) => /translate\([^,]+, ([^p]+)px/.exec(b.style.transform)?.[1]),
    )
    expect(ys.size).toBe(1)
  })

  it('under reduced motion renders a tidy, still stack and never starts a loop', () => {
    window.matchMedia = media({ '(prefers-reduced-motion: reduce)': true })
    render(<Blocks />)
    expect(frames.size).toBe(0)
    expect(observers).toHaveLength(0)
    expect(blocks()[0]?.style.transform).toMatch(/rotate\(0deg\)/)
  })

  it('works without IntersectionObserver', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    render(<Blocks />)
    expect(frames.size).toBe(1)
  })

  it('cancels its loop, disconnects and removes its listeners on unmount', () => {
    const remove = vi.spyOn(document, 'removeEventListener')
    const { unmount } = render(<Blocks />)
    unmount()
    expect(frames.size).toBe(0)
    expect(observers[0]?.disconnect).toHaveBeenCalledOnce()
    expect(remove.mock.calls.some((c) => c[0] === 'visibilitychange')).toBe(true)
  })
})

describe('flourish CSS', () => {
  it('has no colour literal and reads only --strata-* variables', () => {
    expect(findHardCodedColours('flourish', FLOURISH_CSS)).toEqual([])
    expect(FLOURISH_CSS).not.toContain('--sv-')
    expect(FLOURISH_CSS.startsWith('.strata-blocks{')).toBe(true)
  })

  it('is part of the admin stylesheet, scoped to the design root', () => {
    expect(flourishCss('[data-sv-design="strata"]')).toContain(
      '[data-sv-design="strata"] .strata-block{',
    )
    expect(STRATA_STYLESHEET).toContain(flourishCss('[data-sv-design="strata"]'))
  })

  it('stays within the 8 KB gzipped budget (source of the component and its physics)', () => {
    const dir = join(import.meta.dirname, '..', 'src', 'flourish')
    const source = ['blocks.tsx', 'physics.ts', 'styles.ts']
      .map((f) => readFileSync(join(dir, f), 'utf8'))
      .join('\n')
    expect(gzipSync(source).length).toBeLessThanOrEqual(8 * 1024)
  })
})

describe('the sign-in flourish', () => {
  it('is off by default: no hero, no blocks', () => {
    window.matchMedia = media({ '(min-width: 64rem)': true })
    const { AuthLayout } = createStrata().shell
    const { container } = render(<AuthLayout appName="Acme">form</AuthLayout>)
    expect(container.querySelector('[data-strata-flourish]')).toBeNull()
    expect(container.querySelector('.strata-auth-hero')).toBeNull()
  })

  it('with flourish "blocks" shows a decorative hero, and loads the blocks only on wide screens', async () => {
    window.matchMedia = media({ '(min-width: 64rem)': true })
    const { AuthLayout } = createStrata({ flourish: 'blocks' }).shell
    const { container, findAllByText } = render(<AuthLayout appName="Acme">form</AuthLayout>)
    expect(container.querySelector('.strata-auth')?.getAttribute('data-strata-flourish')).toBe(
      'blocks',
    )
    expect(container.querySelector('.strata-auth-hero')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelector('.strata-squiggle')?.textContent).toBe('in layers')
    expect((await findAllByText('S')).length).toBeGreaterThan(0)
    expect(container.querySelector('.strata-auth-card')?.textContent).toBe('form')
  })

  it('never loads the blocks on a narrow screen or without matchMedia', () => {
    window.matchMedia = media({})
    const { AuthLayout } = createStrata({ flourish: 'blocks' }).shell
    const { container } = render(<AuthLayout appName="Acme">form</AuthLayout>)
    expect(container.querySelector('.strata-blocks')).toBeNull()
    cleanup()
    Reflect.deleteProperty(window, 'matchMedia')
    const again = render(<AuthLayout appName="Acme">form</AuthLayout>)
    expect(again.container.querySelector('.strata-blocks')).toBeNull()
  })
})

describe('the flourish can never break sign-in (security review M1)', () => {
  it('a failed chunk load resolves to an empty decoration instead of rejecting', async () => {
    const loaded = await loadBlocks(() => Promise.reject(new Error('404 blocks-abc.mjs')))
    const Empty = loaded.default
    const { container } = render(<Empty />)
    expect(container.innerHTML).toBe('')
    const ok = await loadBlocks(() => Promise.resolve({ Blocks }))
    expect(ok.default).toBe(Blocks)
    expect((await loadBlocks()).default).toBe(Blocks)
  })

  it('an error thrown inside the decoration leaves the rest of the page standing', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { container } = render(
      <div>
        <DecorationBoundary>
          <Broken />
        </DecorationBoundary>
        <form aria-label="Sign in" />
      </div>,
    )
    expect(container.querySelector('form')).not.toBeNull()
    expect(container.textContent).toBe('')
  })
})
