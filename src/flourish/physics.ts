/**
 * The tiny physics behind the "blocks" flourish: square blocks that fall, bounce, rest on each
 * other and can be thrown. A semi-implicit Euler step plus axis-aligned box collisions is all a
 * decoration needs, so no physics library is shipped (the flourish's budget is 8 KB gzipped).
 *
 * Pure functions on plain data: the component (blocks.tsx) owns the animation loop and the DOM.
 *
 * @module
 */

/** One block: its top-left corner and velocity, in px and px per second. */
export interface Body {
  x: number
  y: number
  vx: number
  vy: number
}

/** The box the blocks live in, and the blocks' size, in px. */
export interface Bounds {
  readonly width: number
  readonly height: number
  readonly size: number
}

/** Downward acceleration, px/s². */
export const GRAVITY = 2200
/** Share of speed kept after hitting the floor, a wall or another block. */
export const BOUNCE = 0.35
/** Share of sideways speed kept per second while touching the floor (rolling friction). */
const FLOOR_FRICTION = 0.02
/** Below this speed (px/s) a body counts as resting. */
export const REST_SPEED = 12
/** The largest step the simulation takes at once, so a slow frame never tunnels blocks. */
const MAX_DT = 1 / 30

/**
 * Advance every body by `dt` seconds (capped at 1/30 s): gravity, movement, then the walls, the
 * floor and block-on-block collisions, resolved along the axis of least overlap. Mutates `bodies`
 * and returns whether anything is still moving: whether any block actually travelled faster than
 * {@link REST_SPEED} in this step. (Measured by displacement, not velocity: a block resting on
 * another keeps gaining speed from gravity and losing it to the collision every step, so its
 * velocity never settles while its position does.)
 *
 * @example
 * const moving = step(bodies, 1 / 60, { width: 400, height: 300, size: 64 })
 */
export function step(bodies: Body[], dt: number, bounds: Bounds): boolean {
  const t = Math.min(Math.max(dt, 0), MAX_DT)
  const { width, height, size } = bounds
  const floor = Math.max(height - size, 0)
  const right = Math.max(width - size, 0)
  const before = bodies.map((b) => ({ x: b.x, y: b.y }))
  for (const b of bodies) {
    b.vy += GRAVITY * t
    b.x += b.vx * t
    b.y += b.vy * t
    if (b.y > floor) {
      b.y = floor
      b.vy = Math.abs(b.vy) < REST_SPEED * 4 ? 0 : -b.vy * BOUNCE
      b.vx *= FLOOR_FRICTION ** t
    }
    if (b.x < 0) {
      b.x = 0
      b.vx = Math.abs(b.vx) * BOUNCE
    } else if (b.x > right) {
      b.x = right
      b.vx = -Math.abs(b.vx) * BOUNCE
    }
  }
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i]
      const b = bodies[j]
      if (a && b) collide(a, b, size, floor)
    }
  }
  if (t === 0) return false
  return bodies.some((b, i) => {
    const from = before[i]
    return from !== undefined && Math.hypot(b.x - from.x, b.y - from.y) / t > REST_SPEED
  })
}

/** Push two overlapping boxes apart along the axis of least overlap and trade their speeds. */
function collide(a: Body, b: Body, size: number, floor: number): void {
  const ox = size - Math.abs(a.x - b.x)
  const oy = size - Math.abs(a.y - b.y)
  if (ox <= 0 || oy <= 0) return
  if (oy < ox) {
    const [top, bottom] = a.y < b.y ? [a, b] : [b, a]
    top.y = Math.min(top.y, bottom.y - size)
    if (bottom.y > floor) bottom.y = floor
    const v = (top.vy + bottom.vy) / 2
    top.vy = Math.min(top.vy, v) * BOUNCE
    bottom.vy = Math.max(bottom.vy, v)
    top.vx *= 0.9
  } else {
    const [left, rightBody] = a.x < b.x ? [a, b] : [b, a]
    const push = ox / 2
    left.x -= push
    rightBody.x += push
    const v = (left.vx + rightBody.vx) / 2
    left.vx = (left.vx - v) * -BOUNCE + v
    rightBody.vx = (rightBody.vx - v) * -BOUNCE + v
  }
}

/**
 * A tidy arrangement: rows of blocks resting on the floor, centred, with an 8 px gap, as many
 * per row as fit (at least one).
 *
 * @example
 * tidyLayout(6, { width: 600, height: 300, size: 64 }) // one row of six on the floor
 */
export function tidyLayout(count: number, bounds: Bounds): Body[] {
  const { width, height, size } = bounds
  const gap = 8
  const perRow = Math.max(1, Math.floor((width + gap) / (size + gap)))
  const out: Body[] = []
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / perRow)
    const inRow = Math.min(perRow, count - row * perRow)
    const col = i % perRow
    const rowWidth = inRow * size + (inRow - 1) * gap
    const x = Math.max(0, (width - rowWidth) / 2) + col * (size + gap)
    const y = Math.max(0, height - size - row * size)
    out.push({ x, y, vx: 0, vy: 0 })
  }
  return out
}

/**
 * The starting arrangement: blocks spread across the width above the box, so they drop in and
 * tumble onto each other. `seed` makes it repeatable (tests).
 *
 * @example
 * dropLayout(6, bounds, 1)
 */
export function dropLayout(count: number, bounds: Bounds, seed = 1): Body[] {
  let s = seed >>> 0 || 1
  const random = () => {
    // xorshift32: small, deterministic, good enough for a decoration.
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return ((s >>> 0) % 1000) / 1000
  }
  const span = Math.max(bounds.width - bounds.size, 0)
  return Array.from({ length: count }, (_, i) => ({
    x: span * ((i + 0.5) / count) + (random() - 0.5) * bounds.size * 0.5,
    y: -bounds.size * (1 + i * 1.3),
    vx: (random() - 0.5) * 120,
    vy: 0,
  }))
}
