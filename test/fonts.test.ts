/**
 * Strata's fonts (spec §4): self-hosted OFL faces through `fonts.css`, stacks that name metric-
 * matched local fallbacks (no layout shift while the web fonts load), and no remote URL anywhere.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { STRATA_DISPLAY_FONT, STRATA_FONTS } from '../src/index.ts'

const ROOT = join(import.meta.dirname, '..')

describe('font stacks', () => {
  it('lead with Inter, Geist Mono and Bricolage Grotesque, then their fallbacks', () => {
    expect(STRATA_FONTS.sans.startsWith("'Inter Variable', 'Strata Inter Fallback'")).toBe(true)
    expect(STRATA_FONTS.mono.startsWith("'Geist Mono', 'Strata Mono Fallback'")).toBe(true)
    expect(
      STRATA_DISPLAY_FONT.startsWith("'Bricolage Grotesque Variable', 'Strata Display Fallback'"),
    ).toBe(true)
    expect(STRATA_FONTS.sans.endsWith('sans-serif')).toBe(true)
    expect(STRATA_FONTS.mono.endsWith('monospace')).toBe(true)
  })

  it('declares three metric-matched local fallback faces, with computed (not placeholder) numbers', () => {
    const faces = STRATA_FONTS.faces ?? ''
    const blocks = faces.match(/@font-face\{[^}]*\}/g) ?? []
    expect(blocks).toHaveLength(3)
    for (const block of blocks) {
      expect(block).toMatch(/src:local\('(?:Arial|Courier New)'\)/)
      for (const prop of ['size-adjust', 'ascent-override', 'descent-override'])
        expect(block).toMatch(new RegExp(`${prop}:\\d+(?:\\.\\d+)?%`))
      expect(block).toContain('line-gap-override:0%')
    }
    expect(faces).toContain('size-adjust:112.05%')
    expect(faces).toContain('size-adjust:107.35%')
    expect(faces).not.toMatch(/url\(|#[0-9a-f]{3}/i)
  })
})

describe('fonts.css', () => {
  const css = readFileSync(join(ROOT, 'src', 'fonts.css'), 'utf8')

  it('imports the self-hosted fontsource packages only (no remote URL)', () => {
    const imports = [...css.matchAll(/@import\s+["']([^"']+)["']/g)].map((m) => m[1])
    expect(imports).toEqual([
      '@fontsource-variable/inter/wght.css',
      '@fontsource-variable/bricolage-grotesque/wght.css',
      '@fontsource/geist-mono/400.css',
      '@fontsource/geist-mono/500.css',
      '@fontsource/geist-mono/700.css',
    ])
    expect(css).not.toMatch(/https?:/)
  })

  it('every imported file exists in the installed packages, and the fonts are OFL-1.1', () => {
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as {
      dependencies: Record<string, string>
    }
    for (const name of [
      '@fontsource-variable/inter',
      '@fontsource-variable/bricolage-grotesque',
      '@fontsource/geist-mono',
    ]) {
      expect(pkg.dependencies[name]).toMatch(/^\d+\.\d+\.\d+$/)
      const manifest = JSON.parse(
        readFileSync(join(ROOT, 'node_modules', name, 'package.json'), 'utf8'),
      ) as { license: string }
      expect(manifest.license).toBe('OFL-1.1')
    }
    for (const m of css.matchAll(/@import\s+["']([^"']+)["']/g))
      expect(readFileSync(join(ROOT, 'node_modules', m[1] ?? ''), 'utf8')).toContain(
        'font-display: swap',
      )
  })
})
