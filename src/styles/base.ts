/**
 * Strata's base CSS: the derived `--strata-*` variables, the slab shadows, the layers, the
 * ground with its dot grid, the type steps, focus, links, the skip link and the icons.
 *
 * The derived variables are how Strata gets more colours than the contract's 28 roles without a
 * single literal (spec §2.6, §3.6): each one points at a role (`--strata-outline: var(--sv-fg)`)
 * or a chart slot (`--strata-lilac: var(--sv-chart-2)`), so the conformance kit's colour scan and
 * contrast check still cover every colour on screen. Dark mode re-points four of them: chalk
 * outlines, graphite slabs, orange slabs while lifted, and the bright orange for display words.
 *
 * @module
 */
import { STRATA_DISPLAY_FONT } from '../fonts.ts'
import { motionDeclarations } from '../motion.ts'

/** The selector of Strata's provider root; every rule is scoped under it. */
export const R: string = '[data-sv-design="strata"]'

/** The root in the dark theme. */
export const DARK: string = `${R}[data-sv-theme="dark"]`

/**
 * The slab shadows (spec §5.4): hard, offset, unblurred. An element's slab grows by the pixels it
 * moves up-left, so the slab's far corner stays still and the element reads as lifting off it.
 */
export const SLABS: Readonly<Record<string, string>> = Object.freeze({
  '--strata-slab-0': '0 0 0 var(--strata-slab)',
  '--strata-slab-1': '2px 2px 0 var(--strata-slab)',
  '--strata-slab-2': 'var(--sv-shadow-sm)',
  '--strata-slab-3': '4px 4px 0 var(--strata-slab)',
  '--strata-slab-4': '5px 5px 0 var(--strata-slab-hover)',
  '--strata-slab-5': 'var(--sv-shadow-pop)',
  '--strata-slab-6': '8px 8px 0 var(--strata-slab)',
  '--strata-slab-7': '10px 10px 0 var(--strata-slab-hover)',
  '--strata-slab-8': '12px 12px 0 var(--strata-slab)',
})

/** The derived colour variables at their light values (spec §3.6). */
export const DERIVED_LIGHT: Readonly<Record<string, string>> = Object.freeze({
  '--strata-outline': 'var(--sv-fg)',
  '--strata-slab': 'var(--sv-fg)',
  '--strata-slab-hover': 'var(--sv-fg)',
  '--strata-on-pastel': 'var(--sv-mark-fg)',
  '--strata-display-accent': 'var(--sv-accent-text)',
  '--strata-hover-fill': 'var(--sv-mark)',
  '--strata-lilac': 'var(--sv-chart-2)',
  '--strata-mint': 'var(--sv-chart-3)',
  '--strata-sky': 'var(--sv-chart-4)',
  '--strata-peach': 'var(--sv-chart-5)',
  '--strata-rose': 'var(--sv-chart-6)',
  '--strata-butter': 'var(--sv-chart-7)',
  '--strata-dot': 'var(--sv-border)',
  '--strata-ping': 'var(--sv-success)',
  '--strata-heal': 'var(--sv-success)',
})

/** The four derived variables dark mode re-points. */
export const DERIVED_DARK: Readonly<Record<string, string>> = Object.freeze({
  '--strata-outline': 'var(--sv-fg-muted)',
  '--strata-slab': 'var(--sv-border)',
  '--strata-slab-hover': 'var(--sv-accent-hover)',
  '--strata-display-accent': 'var(--sv-accent-hover)',
})

/** Shapes, layers and the display font (spec §5.1, §5.5, §4.2). */
export const SHAPES: Readonly<Record<string, string>> = Object.freeze({
  '--strata-pill': 'calc(var(--radius) * 45)',
  '--strata-font-display': STRATA_DISPLAY_FONT,
  '--strata-z-raised': '1',
  '--strata-z-sticky': '10',
  '--strata-z-topbar': '20',
  '--strata-z-scrim': '39',
  '--strata-z-drawer': '40',
  '--strata-z-dialog': '50',
  '--strata-z-popover': '60',
  '--strata-z-toast': '70',
  '--strata-z-skip': '80',
})

/** `{ '--a': 'b' }` → `--a:b;`. */
export function declarations(vars: Readonly<Record<string, string>>): string {
  return Object.entries(vars)
    .map(([name, value]) => `${name}:${value};`)
    .join('')
}

/** The variables, the root, type steps, focus, links and the small shared pieces. */
export const BASE_CSS: string = `
${R}{${declarations(DERIVED_LIGHT)}${declarations(SLABS)}${declarations(SHAPES)}${motionDeclarations()}}
${DARK}{${declarations(DERIVED_DARK)}}
${R}{background-color:var(--sv-bg);background-image:radial-gradient(var(--strata-dot) 1px,transparent 1.2px);background-size:22px 22px;color:var(--sv-fg);font-family:var(--sv-font-sans);font-size:var(--sv-font-size);line-height:1.5;font-feature-settings:'cv11','ss01';-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;min-height:100vh;min-height:100dvh}
${R} *,${R} *::before,${R} *::after{box-sizing:border-box;border-color:var(--sv-border)}
${R} ::selection{background:var(--sv-mark);color:var(--sv-mark-fg)}
${R} :focus-visible{outline:2.5px solid var(--sv-ring);outline-offset:2px}
${R} :focus:not(:focus-visible){outline:none}
${R} h1,${R} h2,${R} h3{margin:0;font-family:var(--strata-font-display);color:var(--sv-fg);text-wrap:balance;overflow-wrap:anywhere}
${R} h1{font-size:clamp(1.625rem,1.3rem + 1.2vw,2.125rem);font-weight:800;line-height:1.05;letter-spacing:-0.03em}
${R} h2{font-size:var(--sv-font-size-lg);font-weight:750;line-height:1.15;letter-spacing:-0.02em}
${R} h3{font-size:1.0625rem;font-weight:700;line-height:1.25;letter-spacing:-0.01em}
${R} p{margin:0}
${R} a{color:var(--sv-accent-text);font-weight:600;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px}
${R} a:hover{color:var(--sv-fg)}
${R} mark{background:var(--sv-mark);color:var(--sv-mark-fg);border-radius:4px;padding:0 .15em}
${R} code,${R} samp,${R} .strata-mono{font-family:var(--sv-font-mono);font-size:0.8125rem;font-weight:500;font-variant-numeric:tabular-nums}
${R} kbd{display:inline-flex;align-items:center;min-height:20px;padding:2px 6px;font-family:var(--sv-font-mono);font-size:0.6875rem;font-weight:600;line-height:1;letter-spacing:0.02em;color:var(--sv-fg);background:var(--sv-surface);border:1.5px solid var(--strata-outline);border-radius:min(var(--sv-radius-sm),6px);box-shadow:var(--strata-slab-1)}
${R} hr{border:0;border-top:1px solid var(--sv-border);margin:calc(var(--sv-space) * 4) 0}
${R} .strata-eyebrow{font-family:var(--sv-font-mono);font-size:0.6875rem;font-weight:700;line-height:1.2;letter-spacing:0.14em;text-transform:uppercase;color:var(--sv-fg-muted)}
${R} .strata-display-xl{font-family:var(--strata-font-display);font-size:clamp(3rem,1.6rem + 6vw,6.125rem);font-weight:800;line-height:0.9;letter-spacing:-0.045em}
${R} .strata-display-l{font-family:var(--strata-font-display);font-size:clamp(2.25rem,1.5rem + 3vw,3.5rem);font-weight:800;line-height:0.95;letter-spacing:-0.04em}
${R} [data-sv-part="skip-link"]{position:absolute;left:-9999px;top:0;z-index:var(--strata-z-skip);padding:8px 16px;background:var(--sv-surface);color:var(--sv-fg);font-weight:600;text-decoration:none;border:2px solid var(--strata-outline);border-radius:var(--strata-pill);box-shadow:var(--strata-slab-2)}
${R} [data-sv-part="skip-link"]:focus{position:fixed;left:auto;inset-inline-start:12px;top:12px}
${R} [data-sv-part="visually-hidden"]{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}
${R} .strata-icon{flex:none;display:inline-block;vertical-align:middle;stroke-width:2}
${R} .strata-icon-md{width:20px;height:20px}
${R} .strata-icon-sm{width:16px;height:16px}
${R} .strata-dot{flex:none;display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--sv-fg-muted)}
`
