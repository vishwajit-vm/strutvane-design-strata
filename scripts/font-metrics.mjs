#!/usr/bin/env node
// @ts-check
/**
 * Computes the fallback-font metrics in src/fonts.ts (spec docs/designs/strata.md §4.4).
 *
 * A web font that arrives late makes text jump when it replaces the system font. A fallback
 * `@font-face` over a local system font with `size-adjust`, `ascent-override` and
 * `descent-override` makes the system font take the same space as the web font, so nothing moves.
 *
 * For each web font this script reads the real font file that ships in node_modules (the latin
 * subset of @fontsource 5.3.0) and decodes the WOFF2 container (Brotli, Node's own zlib). It
 * reads `head` (unitsPerEm), `hhea` (ascender, descender, number of horizontal metrics), `cmap`
 * (format 4: character → glyph) and `hmtx` (glyph advance widths), and computes the AVERAGE WIDTH
 * OF RUNNING ENGLISH TEXT: the advance widths of a–z and the space, weighted by how often each
 * appears in English (the method of the capsize metrics and Next.js's font fallbacks). The OS/2
 * `xAvgCharWidth` field is NOT used: it averages every glyph in the full font (Inter's says
 * 0.61 em, real text is about 0.5 em), which would make the fallback 30% too wide.
 *
 * The local fonts are measured the same way from their own files when the machine has them
 * (Windows: C:/Windows/Fonts/arial.ttf and cour.ttf). The numbers measured on 2026-12-21 are kept
 * as constants, so the script also runs where those fonts are not installed.
 *
 *   size-adjust       = (web average width / web unitsPerEm) / (local average width / local unitsPerEm)
 *   ascent-override   = web ascender  / web unitsPerEm / size-adjust
 *   descent-override  = |web descender| / web unitsPerEm / size-adjust
 *   line-gap-override = 0 (the stylesheet always sets the line height)
 *
 * Usage: node scripts/font-metrics.mjs   (prints the three faces as JSON; writes no files)
 *
 * Zero dependencies. Fails with a message naming the file if a font can't be read.
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliDecompressSync } from 'node:zlib'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

/** The WOFF2 known-table list (index → tag), from the WOFF2 spec §5. Only the first 63 matter. */
const KNOWN_TAGS = [
  'cmap',
  'head',
  'hhea',
  'hmtx',
  'maxp',
  'name',
  'OS/2',
  'post',
  'cvt ',
  'fpgm',
  'glyf',
  'loca',
  'prep',
  'CFF ',
  'VORG',
  'EBDT',
  'EBLC',
  'gasp',
  'hdmx',
  'kern',
  'LTSH',
  'PCLT',
  'VDMX',
  'vhea',
  'vmtx',
  'BASE',
  'GDEF',
  'GPOS',
  'GSUB',
  'EBSC',
  'JSTF',
  'MATH',
  'CBDT',
  'CBLC',
  'COLR',
  'CPAL',
  'SVG ',
  'sbix',
  'acnt',
  'avar',
  'bdat',
  'bloc',
  'bsln',
  'cvar',
  'fdsc',
  'feat',
  'fmtx',
  'fvar',
  'gvar',
  'hsty',
  'just',
  'lcar',
  'mort',
  'morx',
  'opbd',
  'prop',
  'trak',
  'Zapf',
  'Silf',
  'Glat',
  'Gloc',
  'Feat',
  'Sill',
]

/**
 * Read a UIntBase128 (WOFF2 §6.1.1) at `offset`.
 * @param {Buffer} buf
 * @param {number} offset
 * @returns {[value: number, next: number]}
 */
function base128(buf, offset) {
  let value = 0
  for (let i = 0; i < 5; i++) {
    const byte = buf.readUInt8(offset + i)
    if (i === 0 && byte === 0x80) throw new Error('UIntBase128 with a leading zero')
    value = value * 128 + (byte & 0x7f)
    if ((byte & 0x80) === 0) return [value, offset + i + 1]
  }
  throw new Error('UIntBase128 longer than 5 bytes')
}

/**
 * The untransformed tables of a WOFF2 file, by tag.
 * @param {Buffer} file
 * @returns {Map<string, Buffer>}
 */
export function woff2Tables(file) {
  if (file.toString('latin1', 0, 4) !== 'wOF2') throw new Error('not a WOFF2 file')
  const numTables = file.readUInt16BE(12)
  const compressedLength = file.readUInt32BE(20)
  let offset = 48
  /** @type {{ tag: string, length: number }[]} */
  const directory = []
  for (let i = 0; i < numTables; i++) {
    const flags = file.readUInt8(offset)
    offset += 1
    let tag
    if ((flags & 0x3f) === 0x3f) {
      tag = file.toString('latin1', offset, offset + 4)
      offset += 4
    } else {
      tag = KNOWN_TAGS[flags & 0x3f] ?? `#${flags & 0x3f}`
    }
    const transform = (flags >> 6) & 0x03
    let origLength
    ;[origLength, offset] = base128(file, offset)
    // glyf and loca are transformed when the version is 0; every other table when it is not 0.
    const transformed = tag === 'glyf' || tag === 'loca' ? transform === 0 : transform !== 0
    let length = origLength
    if (transformed) [length, offset] = base128(file, offset)
    directory.push({ tag, length })
  }
  // Bounded: a font is a few hundred KB; a corrupt or hostile file must not inflate without limit.
  const data = brotliDecompressSync(file.subarray(offset, offset + compressedLength), {
    maxOutputLength: 16 * 1024 * 1024,
  })
  /** @type {Map<string, Buffer>} */
  const tables = new Map()
  let at = 0
  for (const entry of directory) {
    tables.set(entry.tag, data.subarray(at, at + entry.length))
    at += entry.length
  }
  return tables
}

/**
 * The tables of a plain TrueType/OpenType file (a system font), by tag.
 * @param {Buffer} file
 * @returns {Map<string, Buffer>}
 */
export function sfntTables(file) {
  const numTables = file.readUInt16BE(4)
  /** @type {Map<string, Buffer>} */
  const tables = new Map()
  for (let i = 0; i < numTables; i++) {
    const at = 12 + i * 16
    const tag = file.toString('latin1', at, at + 4)
    const offset = file.readUInt32BE(at + 8)
    const length = file.readUInt32BE(at + 12)
    tables.set(tag, file.subarray(offset, offset + length))
  }
  return tables
}

/**
 * The glyph id of a character, from a format-4 subtable of `cmap` (Unicode BMP).
 * @param {Buffer} cmap
 * @param {number} code
 */
export function glyphId(cmap, code) {
  const count = cmap.readUInt16BE(2)
  for (let i = 0; i < count; i++) {
    const platform = cmap.readUInt16BE(4 + i * 8)
    const encoding = cmap.readUInt16BE(6 + i * 8)
    const offset = cmap.readUInt32BE(8 + i * 8)
    const unicode = platform === 0 || (platform === 3 && encoding === 1)
    if (!unicode || cmap.readUInt16BE(offset) !== 4) continue
    const segX2 = cmap.readUInt16BE(offset + 6)
    const ends = offset + 14
    const starts = ends + segX2 + 2
    const deltas = starts + segX2
    const ranges = deltas + segX2
    for (let s = 0; s < segX2 / 2; s++) {
      const end = cmap.readUInt16BE(ends + s * 2)
      if (code > end) continue
      const start = cmap.readUInt16BE(starts + s * 2)
      if (code < start) return 0
      const delta = cmap.readInt16BE(deltas + s * 2)
      const rangeOffset = cmap.readUInt16BE(ranges + s * 2)
      if (rangeOffset === 0) return (code + delta) & 0xffff
      const at = ranges + s * 2 + rangeOffset + (code - start) * 2
      const glyph = cmap.readUInt16BE(at)
      return glyph === 0 ? 0 : (glyph + delta) & 0xffff
    }
  }
  return 0
}

/**
 * English letter frequencies (a–z, Lewand's table) with the space at 18%, normalised to 1. The
 * capsize method: the width a line of English text really takes, per character.
 */
const FREQUENCY = Object.freeze({
  a: 8.167,
  b: 1.492,
  c: 2.782,
  d: 4.253,
  e: 12.702,
  f: 2.228,
  g: 2.015,
  h: 6.094,
  i: 6.966,
  j: 0.153,
  k: 0.772,
  l: 4.025,
  m: 2.406,
  n: 6.749,
  o: 7.507,
  p: 1.929,
  q: 0.095,
  r: 5.987,
  s: 6.327,
  t: 9.056,
  u: 2.758,
  v: 0.978,
  w: 2.36,
  x: 0.15,
  y: 1.974,
  z: 0.074,
})
const SPACE_SHARE = 0.18

/**
 * The metrics this script needs, from the tables of a font.
 * @param {Map<string, Buffer>} tables
 * @param {string} name for error messages
 */
export function metricsOf(tables, name) {
  const head = tables.get('head')
  const hhea = tables.get('hhea')
  const cmap = tables.get('cmap')
  const hmtx = tables.get('hmtx')
  if (!head || !hhea || !cmap || !hmtx) throw new Error(`${name}: head, hhea, cmap or hmtx missing`)
  const metrics = hhea.readUInt16BE(34)
  const advance = (/** @type {number} */ glyph) =>
    hmtx.readUInt16BE(Math.min(glyph, metrics - 1) * 4)
  const width = (/** @type {string} */ ch) => {
    const glyph = glyphId(cmap, ch.charCodeAt(0))
    if (glyph === 0) throw new Error(`${name}: no glyph for "${ch}"`)
    return advance(glyph)
  }
  const letters = Object.entries(FREQUENCY)
  const total = letters.reduce((sum, [, f]) => sum + f, 0)
  const letterAverage = letters.reduce((sum, [ch, f]) => sum + width(ch) * f, 0) / total
  return {
    unitsPerEm: head.readUInt16BE(18),
    ascender: hhea.readInt16BE(4),
    descender: hhea.readInt16BE(6),
    lineGap: hhea.readInt16BE(8),
    averageWidth: letterAverage * (1 - SPACE_SHARE) + width(' ') * SPACE_SHARE,
  }
}

/**
 * Local system fonts the fallbacks stand on, measured with the same method from
 * C:/Windows/Fonts/arial.ttf and cour.ttf on 2026-12-21. Arial's 904.17 matches the 904 the capsize
 * metrics list for it, which confirms the method; Courier New is monospaced (every glyph 1229).
 */
const LOCAL = Object.freeze({
  Arial: { file: 'C:/Windows/Fonts/arial.ttf', unitsPerEm: 2048, averageWidth: 904.17 },
  'Courier New': { file: 'C:/Windows/Fonts/cour.ttf', unitsPerEm: 2048, averageWidth: 1229 },
})

const FACES = [
  {
    family: 'Strata Display Fallback',
    local: /** @type {const} */ ('Arial'),
    file: 'node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2',
  },
  {
    family: 'Strata Inter Fallback',
    local: /** @type {const} */ ('Arial'),
    file: 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  },
  {
    family: 'Strata Mono Fallback',
    local: /** @type {const} */ ('Courier New'),
    file: 'node_modules/@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff2',
  },
]

/** A ratio as a percentage string with two decimals. */
const pct = (/** @type {number} */ n) => `${(Math.round(n * 10000) / 100).toFixed(2)}%`

/** The local font's average width: measured from its file when present, else the constant. */
function localWidth(/** @type {keyof typeof LOCAL} */ name) {
  const local = LOCAL[name]
  if (!existsSync(local.file)) return { ...local, measured: false }
  const m = metricsOf(sfntTables(readFileSync(local.file)), local.file)
  return {
    file: local.file,
    unitsPerEm: m.unitsPerEm,
    averageWidth: m.averageWidth,
    measured: true,
  }
}

/** The three fallback faces, computed from the font files. */
export function computeFaces() {
  return FACES.map((face) => {
    const web = metricsOf(woff2Tables(readFileSync(join(root, face.file))), face.file)
    const local = localWidth(face.local)
    const size = web.averageWidth / web.unitsPerEm / (local.averageWidth / local.unitsPerEm)
    return {
      family: face.family,
      local: face.local,
      localMeasured: local.measured,
      localAverageWidth: Math.round(local.averageWidth * 100) / 100,
      web: { ...web, averageWidth: Math.round(web.averageWidth * 100) / 100 },
      sizeAdjust: pct(size),
      ascentOverride: pct(web.ascender / web.unitsPerEm / size),
      descentOverride: pct(Math.abs(web.descender) / web.unitsPerEm / size),
      lineGapOverride: '0%',
    }
  })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.stdout.write(`${JSON.stringify(computeFaces(), null, 2)}\n`)
}
