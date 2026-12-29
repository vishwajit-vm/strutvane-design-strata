// @vitest-environment jsdom
/**
 * Release-readiness checks that other suites do not already cover (hub docs/19, gates R4 and R9).
 *
 * R4 (resilience): a design has no server, but the flourish runs a frame loop with observers and
 * document listeners. Mounting and unmounting it many times must leave nothing behind (the soak
 * a browser tab sees when a user signs in and out all day).
 *
 * R9 (operations): a design must never log, phone home, keep state in storage or ship a debug
 * hook. The source scan below names every API that would do so, so a later change that adds one
 * fails here with the file and the API, instead of slipping into an app.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Blocks } from '../src/flourish/index.ts'

const SRC = join(import.meta.dirname, '..', 'src')

/** Every source file under `src/`, as `[path relative to src, text]`. */
function sources(dir = SRC): [string, string][] {
  const out: [string, string][] = []
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) out.push(...sources(path))
    else if (/\.(ts|tsx|css)$/.test(name))
      out.push([relative(SRC, path).replaceAll('\\', '/'), readFileSync(path, 'utf8')])
  }
  return out
}

/** APIs a design package has no reason to call, with why each is refused. */
const FORBIDDEN: readonly (readonly [RegExp, string])[] = [
  [/\bconsole\./, 'logging (packages log only through the framework Logger, ADR-0022)'],
  [/\bfetch\s*\(/, 'a network call'],
  [/\bXMLHttpRequest\b/, 'a network call'],
  [/\bWebSocket\b/, 'a network connection'],
  [/\bEventSource\b/, 'a network connection'],
  [/\bsendBeacon\b/, 'telemetry'],
  [/\blocalStorage\b|\bsessionStorage\b|\bindexedDB\b/, 'persistent state'],
  [/\bdocument\.cookie\b/, 'cookie access'],
  [/\beval\s*\(|\bnew Function\s*\(/, 'code evaluation'],
  [/\bdebugger\b/, 'a debug hook'],
  [/\bwindow\.__/, 'a global debug handle'],
]

describe('R9: no logging, network, storage or debug hooks in src/', () => {
  it('no source file uses a forbidden API', () => {
    const found: string[] = []
    for (const [file, text] of sources()) {
      for (const [pattern, why] of FORBIDDEN) {
        if (pattern.test(text)) found.push(`${file}: ${why} (${String(pattern)})`)
      }
    }
    expect(found).toEqual([])
  })

  it('the only dynamic import is the flourish chunk, loaded by the sign-in frame', () => {
    const imports = sources().flatMap(([file, text]) =>
      [...text.matchAll(/\bimport\s*\(\s*(['"][^'"]+['"])/g)].map((m) => `${file} -> ${m[1]}`),
    )
    expect(imports).toEqual(["shell/auth-layout.tsx -> '../flourish/blocks.tsx'"])
  })
})

describe('R4: the flourish leaves nothing behind after many mounts (soak)', () => {
  let frames: Map<number, FrameRequestCallback>
  let nextFrame: number
  let live: number

  beforeEach(() => {
    frames = new Map()
    nextFrame = 1
    live = 0
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      frames.set(nextFrame, cb)
      return nextFrame++
    })
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
      frames.delete(id)
    })
    class CountingObserver {
      constructor() {
        live += 1
      }
      observe(): void {}
      disconnect(): void {
        live -= 1
      }
    }
    vi.stubGlobal('IntersectionObserver', CountingObserver)
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('200 mount/unmount cycles: no pending frame, no live observer, listeners balanced', () => {
    // Warm-up: React DOM adds one document-wide listener (selectionchange) the first time any
    // root renders and keeps it for the page's life. That is React's, not Strata's, and it does
    // not grow, so it is taken before counting starts.
    render(<Blocks />).unmount()

    const added = new Map<string, number>()
    const count = (delta: number) => (type: string) => {
      added.set(type, (added.get(type) ?? 0) + delta)
    }
    const addDoc = document.addEventListener.bind(document)
    const removeDoc = document.removeEventListener.bind(document)
    vi.spyOn(document, 'addEventListener').mockImplementation((type, ...rest) => {
      count(1)(type)
      addDoc(type, ...rest)
    })
    vi.spyOn(document, 'removeEventListener').mockImplementation((type, ...rest) => {
      count(-1)(type)
      removeDoc(type, ...rest)
    })

    for (let i = 0; i < 200; i += 1) {
      const { unmount } = render(<Blocks />)
      unmount()
    }

    expect(frames.size).toBe(0)
    expect(live).toBe(0)
    expect([...added.entries()].filter(([, n]) => n !== 0)).toEqual([])
  })
})
