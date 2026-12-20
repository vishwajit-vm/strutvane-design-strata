#!/usr/bin/env node
// @ts-check
/**
 * Writes the CSS files of the package after `tsdown` has built `dist/`:
 *   - dist/strata.css  the full design stylesheet (tokens for light and dark, the public override
 *                      defaults, Strata's rules), exactly what <DesignProvider> would inject. Apps
 *                      with a strict CSP and no nonce serve this file and pass injectStyles={false}.
 *   - dist/fonts.css   the @fontsource imports (copied from src/fonts.css).
 *   - dist/tokens.css  every Strata token as plain `--strata-*` properties for pages without the
 *                      design root, such as the docs site (src/tokens-css.ts).
 *   - dist/css.d.mts   the (empty) types of the CSS entries, so a side-effect import such as
 *                      `import '@strutvane/design-strata/strata.css'` type-checks and every export
 *                      path resolves in TypeScript (node16 and bundler; production readiness R5).
 *
 * strata.css comes from the BUILT design, so it always matches what the package exports.
 * tokens.css comes from the TypeScript source (Node strips the types), from the same modules the
 * design is built from; test/package.test.ts checks the two agree.
 */
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { designStylesheet } from '@strutvane/ui/design'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const { strata } = await import(pathToFileURL(join(dist, 'index.mjs')).href)
const { buildTokensCss } = await import(pathToFileURL(join(root, 'src', 'tokens-css.ts')).href)

const CSS_TYPES = [
  '// A stylesheet entry: import it for its side effect; it exports nothing.',
  'export {}',
  '',
].join('\n')

mkdirSync(dist, { recursive: true })
writeFileSync(join(dist, 'strata.css'), designStylesheet(strata), 'utf8')
copyFileSync(join(root, 'src', 'fonts.css'), join(dist, 'fonts.css'))
writeFileSync(join(dist, 'tokens.css'), buildTokensCss(), 'utf8')
writeFileSync(join(dist, 'css.d.mts'), CSS_TYPES, 'utf8')
process.stdout.write('Wrote dist/strata.css, dist/fonts.css, dist/tokens.css and dist/css.d.mts\n')
