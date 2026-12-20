/**
 * The blocks flourish's CSS rules, unscoped (selectors start at `.strata-blocks`). The admin
 * stylesheet prefixes them with the design root; the docs site, which has no design root, uses
 * {@link FLOURISH_CSS} with `@strutvane/design-strata/tokens.css`, whose `--strata-*` variables
 * these rules read. No colour literal: every colour is a `--strata-*` variable.
 *
 * @module
 */

/** Each rule as `[selector, declarations]`, so a caller can scope the selectors. */
export const FLOURISH_RULES: readonly (readonly [string, string])[] = Object.freeze([
  ['.strata-blocks', 'display:grid;gap:12px;justify-items:start;min-width:0'],
  [
    '.strata-blocks-stage',
    'position:relative;width:100%;height:clamp(14rem,28vw,20rem);overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab',
  ],
  ['.strata-blocks-stage:active', 'cursor:grabbing'],
  [
    '.strata-block',
    'position:absolute;left:0;top:0;display:grid;place-items:center;width:64px;height:64px;border:2px solid var(--strata-outline);border-radius:14px;box-shadow:var(--strata-slab-5);color:var(--strata-on-pastel);font-family:var(--strata-font-display);font-size:2rem;font-weight:800;line-height:1;will-change:transform',
  ],
  ['.strata-block-lilac', 'background:var(--strata-lilac)'],
  ['.strata-block-mint', 'background:var(--strata-mint)'],
  ['.strata-block-sky', 'background:var(--strata-sky)'],
  ['.strata-block-peach', 'background:var(--strata-peach)'],
  ['.strata-block-rose', 'background:var(--strata-rose)'],
  ['.strata-block-butter', 'background:var(--strata-butter)'],
])

/**
 * The rules as CSS, each selector prefixed with `scope` (and a space) when one is given.
 *
 * @example
 * flourishCss('[data-sv-design="strata"]') // '[data-sv-design="strata"] .strata-blocks{…}…'
 */
export function flourishCss(scope = ''): string {
  const prefix = scope === '' ? '' : `${scope} `
  return FLOURISH_RULES.map(([selector, body]) => `${prefix}${selector}{${body}}`).join('\n')
}

/**
 * The flourish's CSS for pages without the design root (the docs site): load it after
 * `tokens.css`, for example in a `<style>` element your CSP allows or in your own CSS file.
 *
 * @example
 * import { FLOURISH_CSS } from '@strutvane/design-strata/flourish'
 */
export const FLOURISH_CSS: string = flourishCss()
