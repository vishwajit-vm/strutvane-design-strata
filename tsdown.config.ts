import { defineConfig } from 'tsdown'

// Two entries: the design (`strata`, `createStrata`, the tokens) and the opt-in flourish
// (`@strutvane/design-strata/flourish`), so the main bundle never carries the physics blocks; the
// sign-in frame loads them with a dynamic import only when built with `flourish: 'blocks'`.
// React, @strutvane/ui, the fonts and the Tabler icons stay external (peers and dependencies).
// The CSS files (`strata.css`, `fonts.css`, `tokens.css`) are written after this build by
// scripts/build-css.mjs.
export default defineConfig({
  entry: { index: 'src/index.ts', flourish: 'src/flourish/index.ts' },
  format: 'esm',
  platform: 'neutral',
  // .mjs / .d.mts like every other Strutvane package (platform 'neutral' would otherwise emit .js).
  fixedExtension: true,
  target: 'es2024',
  dts: true,
  sourcemap: true,
  clean: true,
})
