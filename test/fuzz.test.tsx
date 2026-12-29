// @vitest-environment jsdom
/**
 * R3 (security): fuzz tests for every function in Strata that takes outside input and checks or
 * parses it. See docs/threat-model.md §4 for the list and why each one matters.
 *
 * - `strataOptionProblems` / `createStrata`: an app's options. Whatever the value, the check never
 *   throws by itself, `createStrata` fails closed with a `StrataOptionsError` exactly when the check
 *   finds a problem, and an icon name is accepted only when it is a plain Tabler name.
 * - Public overrides (`brandHue`, `fontSans`, `radius`, `density`) with Strata in the provider: the
 *   values are checked by `@strutvane/ui`, and this proves, for Strata's stylesheet, that no hostile
 *   value ever reaches the injected `<style>` as markup, an `@import` or a `url()`.
 * - `<Blocks letters>`: the flourish's letters. Any string gives 1–12 blocks whose text is the
 *   letters themselves, never markup.
 *
 * The generator is a small seeded PRNG (mulberry32) instead of a property-testing library: the
 * package has no such dependency, the inputs are simple, and a fixed seed makes every failure
 * reproducible from the seed printed in the assertion message.
 */
import { DesignProvider } from '@strutvane/ui/design'
import { cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Blocks } from '../src/flourish/index.ts'
import { createStrata, StrataOptionsError, strata, strataOptionProblems } from '../src/index.ts'

/** A deterministic PRNG in [0, 1), so a failing case can be replayed from its seed. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Characters chosen to hit the edges: CSS and HTML syntax, quotes, controls, astral and RTL marks. */
const NASTY = [
  'a',
  'z',
  '0',
  '9',
  '-',
  '_',
  ' ',
  'A',
  'Z',
  '.',
  ';',
  ':',
  '{',
  '}',
  '(',
  ')',
  '<',
  '>',
  '/',
  '\\',
  '"',
  "'",
  '`',
  '=',
  '&',
  '%',
  '\n',
  '\t',
  '\u0000',
  '\u200b',
  '\u202e',
  'é',
  'ß',
  '😀',
  '𝒜',
  '</style>',
  '<script>',
  '*/',
  '/*',
  '--',
  'url(',
  '@import',
  '__proto__',
  'constructor',
] as const

function pick<T>(rand: () => number, items: readonly T[]): T {
  const item = items[Math.floor(rand() * items.length)]
  if (item === undefined) throw new Error('pick() from an empty list')
  return item
}

function randomString(rand: () => number, maxParts = 12): string {
  const parts = Math.floor(rand() * (maxParts + 1))
  let out = ''
  for (let i = 0; i < parts; i++) out += pick(rand, NASTY)
  return out
}

function Component(): null {
  return null
}

/** Any JS value an app (or a typo, or an attacker-controlled config) could pass in. */
function randomValue(rand: () => number, depth = 0): unknown {
  const kind = Math.floor(rand() * (depth > 2 ? 9 : 12))
  switch (kind) {
    case 0:
      return undefined
    case 1:
      return null
    case 2:
      return rand() < 0.5
    case 3:
      return pick(rand, [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 53])
    case 4:
      return randomString(rand)
    case 5:
      return pick(rand, ['none', 'blocks', 'Blocks', 'none '])
    case 6:
      return Component
    case 7:
      return Symbol('x')
    case 8:
      return { $$typeof: rand() < 0.5 ? Symbol.for('react.memo') : 'react.memo' }
    case 9:
      return [randomValue(rand, depth + 1), randomValue(rand, depth + 1)]
    default: {
      const obj: Record<string, unknown> = {}
      const keys = Math.floor(rand() * 4)
      for (let i = 0; i < keys; i++) {
        const key = rand() < 0.6 ? pick(rand, ['icons', 'flourish', 'tilt']) : randomString(rand, 4)
        obj[key] = randomValue(rand, depth + 1)
      }
      return obj
    }
  }
}

/** Options shaped like the real thing, so the fuzz also reaches the icon-name and flourish checks. */
function randomOptions(rand: () => number): unknown {
  if (rand() < 0.2) return randomValue(rand)
  const options: Record<string, unknown> = {}
  if (rand() < 0.5) options['tilt'] = rand() < 0.7 ? rand() < 0.5 : randomValue(rand, 2)
  if (rand() < 0.5)
    options['flourish'] = rand() < 0.6 ? pick(rand, ['none', 'blocks']) : randomValue(rand, 2)
  if (rand() < 0.7) {
    const icons: Record<string, unknown> = {}
    const count = Math.floor(rand() * 4)
    for (let i = 0; i < count; i++) {
      const name =
        rand() < 0.5 ? pick(rand, ['plane', 'truck-delivery', 'a1-b2']) : randomString(rand, 5)
      icons[name] = rand() < 0.7 ? Component : randomValue(rand, 2)
    }
    options['icons'] = icons
  }
  if (rand() < 0.1) options[randomString(rand, 3) || 'x'] = randomValue(rand, 2)
  return options
}

const RUNS = 2000
const ICON_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

describe('fuzz: createStrata options', () => {
  it('the check never throws and always answers a list of readable lines', () => {
    for (let seed = 1; seed <= RUNS; seed++) {
      const input = randomOptions(mulberry32(seed))
      let problems: unknown
      expect(() => {
        problems = strataOptionProblems(input)
      }, `seed ${seed}`).not.toThrow()
      expect(Array.isArray(problems), `seed ${seed}`).toBe(true)
      for (const line of problems as unknown[]) expect(typeof line, `seed ${seed}`).toBe('string')
    }
  })

  it('createStrata fails closed: it throws StrataOptionsError exactly when the check finds a problem', () => {
    for (let seed = 1; seed <= RUNS; seed++) {
      const input = randomOptions(mulberry32(seed))
      const problems = strataOptionProblems(input)
      let thrown: unknown
      try {
        // The fuzz deliberately passes values the type forbids.
        createStrata(input as Parameters<typeof createStrata>[0])
      } catch (error) {
        thrown = error
      }
      if (problems.length === 0) expect(thrown, `seed ${seed}`).toBeUndefined()
      else {
        expect(thrown, `seed ${seed}`).toBeInstanceOf(StrataOptionsError)
        expect((thrown as StrataOptionsError).problems, `seed ${seed}`).toEqual(problems)
      }
    }
  })

  it('an icon name is accepted only when it is a plain Tabler name', () => {
    for (let seed = 1; seed <= RUNS; seed++) {
      const name = randomString(mulberry32(seed), 6)
      const problems = strataOptionProblems({ icons: { [name]: Component } })
      expect(problems.length === 0, `seed ${seed}: ${JSON.stringify(name)}`).toBe(
        ICON_NAME.test(name),
      )
    }
  })

  it('a flourish is accepted only when it is exactly "none" or "blocks"', () => {
    for (let seed = 1; seed <= RUNS; seed++) {
      const flourish = randomValue(mulberry32(seed))
      const ok = strataOptionProblems({ flourish }).length === 0
      expect(ok, `seed ${seed}`).toBe(
        flourish === undefined || flourish === 'none' || flourish === 'blocks',
      )
    }
  })
})

describe('fuzz: the flourish letters', () => {
  beforeEach(() => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1)
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {})
  })
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('any string draws 1–12 blocks of plain text, never markup', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const letters = randomString(mulberry32(seed), 20)
      const { container } = render(<Blocks letters={letters} />)
      const blocks = [...container.querySelectorAll<HTMLElement>('.strata-block')]
      const expected = Array.from(letters).slice(0, 12)
      const want = expected.length > 0 ? expected : Array.from('STRATA')
      expect(
        blocks.map((b) => b.textContent),
        `seed ${seed}`,
      ).toEqual(want)
      expect(container.querySelector('script, style, img, iframe'), `seed ${seed}`).toBeNull()
      for (const block of blocks) expect(block.children.length, `seed ${seed}`).toBe(0)
      cleanup()
    }
  })
})

describe("fuzz: hostile overrides never break out of Strata's stylesheet", () => {
  afterEach(cleanup)

  // Each render injects the whole stylesheet (~0.2 s in jsdom), so this runs fewer cases with room.
  it('the injected <style> never gains markup, @import, url() or the raw hostile text', {
    timeout: 60_000,
  }, () => {
    // Strata's own stylesheet has none of these (test/stylesheet.test.ts), so any of them would
    // have to come from an override.
    for (let seed = 1; seed <= 60; seed++) {
      const rand = mulberry32(seed)
      const hostile =
        randomString(rand, 8) +
        pick(rand, [
          '</style><script>x()</script>',
          '} body { x: y',
          ');@import "//evil"',
          'url(//evil)',
        ])
      const overrides = {
        brandHue: pick(rand, [38, -1, 361, Number.NaN, hostile]),
        fontSans: pick(rand, ['Inter, sans-serif', hostile]),
        radius: pick(rand, ['6px', hostile]),
        density: pick(rand, [1, 0, 99, hostile]),
      }
      let container: HTMLElement | undefined
      try {
        // The fuzz deliberately passes values the type forbids.
        ;({ container } = render(
          <DesignProvider design={strata} theme="light" overrides={overrides as never}>
            <p>app</p>
          </DesignProvider>,
        ))
      } catch {
        // Refusing the overrides outright is also failing closed.
        cleanup()
        continue
      }
      const text = [...container.querySelectorAll('style')].map((s) => s.textContent ?? '').join('')
      expect(text.includes('<'), `seed ${seed}`).toBe(false)
      expect(/@import|url\(/i.test(text), `seed ${seed}`).toBe(false)
      expect(text.includes(hostile), `seed ${seed}`).toBe(false)
      expect(container.querySelector('script'), `seed ${seed}`).toBeNull()
      cleanup()
    }
  })
})
