/**
 * Strata's CSS for the parts the behaviour renders itself and marks with `data-sv-part`: the list
 * toolbar and filters, chips, pagination, record details, related lists, empty and error states,
 * forms, the home page's section links, the command palette and the shortcuts help
 * (spec §8.7, §8.14, §8.15, §8.18).
 *
 * These hooks are the behaviour's public styling surface; a design never needs to know the
 * behaviour's components.
 *
 * The filter bar is a quiet tray (subtle fill, hairline frame), not a dashed box: dashes mean
 * "drop here" or "placeholder", and the controls inside already carry the ink outlines. The
 * result count is a sentence, so it is set in the text face with tabular figures, not in mono.
 *
 * @module
 */
import { CAPS_LABEL, R } from './base.ts'

/** The order of the category colours (spec §3.7): lilac, mint, sky, peach, rose, butter. */
export const PASTELS: readonly string[] = Object.freeze([
  'lilac',
  'mint',
  'sky',
  'peach',
  'rose',
  'butter',
])

/**
 * One rule per pastel, cycling in the fixed order: `selector:nth-child(6n+k){property:pastel}`.
 *
 * @example
 * cyclePastels('.x>li', 'background') // '… .x>li:nth-child(6n+1){background:var(--strata-lilac)} …'
 */
export function cyclePastels(selector: string, property: string): string {
  return PASTELS.map(
    (name, i) => `${R} ${selector}:nth-child(6n+${i + 1}){${property}:var(--strata-${name})}`,
  ).join('\n')
}

/** Styling for the behaviour's own parts. */
export const PARTS_CSS: string = `
${R} [data-sv-part="list"],${R} [data-sv-part="detail"],${R} [data-sv-part="home"]{display:grid;gap:16px;min-width:0}
${R} [data-sv-part="list"]>[role="status"]:empty,${R} [data-sv-part="palette-list"]+[role="status"]:empty{display:none}
${R} [data-sv-part="list"]>[role="status"]{font-size:var(--sv-font-size-sm);font-weight:500;font-variant-numeric:tabular-nums;color:var(--sv-fg-muted)}
${R} [data-sv-part="toolbar"]{display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px}
${R} [data-sv-part="toolbar"]>*{min-width:0}
${R} [data-sv-part="toolbar"]>div:first-child{display:grid;gap:6px;flex:1 1 16rem;max-width:min(100%,24rem)}
${R} [data-sv-part="toolbar"] label,${R} [data-sv-part="filters"] label{font-size:0.8125rem;font-weight:600;color:var(--sv-fg)}
${R} [data-sv-part="filters"] form{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;padding:12px;background:var(--sv-surface-subtle);border:2px solid var(--sv-border);border-radius:var(--sv-radius-lg)}
${R} [data-sv-part="filters"] form>*{min-width:0}
${R} [data-sv-part="filters"] .strata-control{width:auto;max-width:14rem}
${R} [data-sv-part="filters"] .strata-btn{min-height:calc(var(--sv-control-height) * 0.8889);padding:0 12px;font-size:0.8125rem}
${R} [data-sv-part="filters"] p{flex-basis:100%;font-size:var(--sv-font-size-sm);color:var(--sv-fg-muted)}
${R} [data-sv-part="filters"] p[role="alert"]{color:var(--sv-danger-text);font-weight:600}
${R} [data-sv-part="chips"]{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
${R} [data-sv-part="chip-list"]{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none;min-width:0}
${R} [data-sv-part="menu-anchor"]{position:relative}
${R} [data-sv-part="pagination"]{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-family:var(--sv-font-mono);font-size:var(--sv-font-size-sm);color:var(--sv-fg-muted)}
${R} [data-sv-part="pagination"] .strata-btn{min-width:var(--sv-control-height);font-variant-numeric:tabular-nums}
${R} [data-sv-part="pagination"] [aria-current="page"]{background:var(--sv-fg);color:var(--sv-surface);box-shadow:var(--strata-slab-1)}
${R} [data-sv-part="pagination"] select{width:auto}
${R} [data-sv-part="pagination"]>span:last-child{display:inline-flex;flex-wrap:wrap;align-items:center;gap:8px;margin-inline-start:auto;font-family:var(--sv-font-sans);color:var(--sv-fg)}
${R} [data-sv-part="details"]{display:grid;grid-template-columns:minmax(0,1fr);gap:16px 24px;margin:0;padding:20px;background:var(--sv-surface);border:2px solid var(--strata-outline);border-radius:var(--sv-radius-lg);box-shadow:var(--strata-elev-surface)}
${R} .strata-card>[data-sv-part="details"]:only-child{padding:0;background:none;border:0;border-radius:0;box-shadow:none}
${R} [data-sv-part="details"]>div{display:grid;gap:4px;min-width:0}
${R} [data-sv-part="details"] dt{${CAPS_LABEL};color:var(--sv-fg-muted)}
${R} [data-sv-part="details"] dd{margin:0;overflow-wrap:anywhere}
${R} [data-sv-part="related"]{display:grid;gap:10px;margin-top:16px;min-width:0}
${R} [data-sv-part="related-link"]{font-weight:600}
${R} [data-sv-part="empty"]{display:grid;justify-items:center;gap:10px;max-width:min(100%,28rem);margin:0 auto;padding:48px 16px;text-align:center;color:var(--sv-fg-muted);font-size:1rem;line-height:1.6}
${R} [data-sv-part="empty"] .strata-art{width:160px;max-width:100%;height:auto;margin-bottom:8px}
${R} [data-sv-part="empty"][role="alert"] .strata-art{width:200px}
${R} [data-sv-part="empty"] h2,${R} [data-sv-part="empty"] h3{color:var(--sv-fg)}
${R} [data-sv-part="empty"] .strata-btn{margin-top:8px}
${R} .strata-art{display:block}
${R} .strata-art-line{fill:none;stroke:var(--strata-outline);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
${R} .strata-art-paper{fill:var(--sv-surface)}
${R} .strata-art-slab{fill:var(--strata-slab)}
${R} .strata-art-ink{fill:var(--strata-outline)}
${R} .strata-art-accent{fill:var(--sv-accent-hover)}
${R} .strata-art-lilac{fill:var(--strata-lilac)}
${R} .strata-art-mint{fill:var(--strata-mint)}
${R} .strata-art-sky{fill:var(--strata-sky)}
${R} .strata-art-peach{fill:var(--strata-peach)}
${R} .strata-art-rose{fill:var(--strata-rose)}
${R} .strata-art-butter{fill:var(--strata-butter)}
${R} .strata-art-text{fill:var(--strata-on-pastel);font-family:var(--sv-font-mono);font-weight:700}
${R} [data-sv-part="form"]{display:grid;gap:0;max-width:min(100%,44rem);min-width:0;padding:20px;background:var(--sv-surface);border:2px solid var(--strata-outline);border-radius:var(--sv-radius-lg);box-shadow:var(--strata-elev-surface)}
${R} [data-sv-part="form"]>[data-sv-part="page-header"]{margin:0 0 20px;padding-bottom:16px;border-bottom:1px solid var(--sv-border)}
${R} [data-sv-part="form"] fieldset{min-width:0;margin:0 0 16px;padding:12px 16px 4px;border:2px solid var(--sv-border);border-radius:var(--sv-radius-md)}
${R} [data-sv-part="form"] legend{padding:0 6px;font-family:var(--strata-font-display);font-weight:700}
${R} [data-sv-part="form-actions"]{position:sticky;bottom:0;z-index:2;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px;margin-top:8px;padding:12px 0 4px;background:var(--sv-surface);border-top:1px solid var(--sv-border)}
${R} [data-sv-part="loading"]{display:flex;align-items:center;gap:10px;padding:24px;color:var(--sv-fg-muted)}
${R} [data-sv-part="loading"]::before{content:"";flex:none;width:14px;height:14px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:strata-spin 1s linear infinite}
${R} [data-sv-part="impersonation"]{border-radius:var(--sv-radius-md)}
${R} [data-sv-part="home"]>h1{font-size:clamp(2.25rem,1.5rem + 3vw,3.5rem);line-height:0.95;letter-spacing:-0.04em}
${R} [data-sv-part="home-sections"]{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,14rem),1fr));gap:20px;margin:16px 0 0;padding:0;list-style:none}
${R} [data-sv-part="home-sections"] a{position:relative;display:flex;align-items:flex-end;min-height:96px;padding:16px 18px;background:var(--sv-surface);color:var(--sv-fg);border:2px solid var(--strata-outline);border-radius:var(--sv-radius-lg);box-shadow:var(--strata-elev-surface);font-family:var(--strata-font-display);font-size:1.0625rem;font-weight:700;text-decoration:none;overflow:hidden;transition:transform var(--strata-dur-base) var(--strata-ease-standard),box-shadow var(--strata-dur-base) var(--strata-ease-standard)}
${R} [data-sv-part="home-sections"] a::before{content:"";position:absolute;inset:0 0 auto;height:10px;border-bottom:2px solid var(--strata-outline);background:var(--strata-lilac)}
${R} [data-sv-part="home-sections"] a::after{content:"→";content:"→"/"";margin-inline-start:auto;transition:transform var(--strata-dur-base) var(--strata-ease-standard)}
${R} [data-sv-part="home-sections"] a:hover,${R} .strata-card-link:hover{transform:perspective(900px) rotateX(var(--strata-rx,0deg)) rotateY(var(--strata-ry,0deg)) translate(-2px,-2px);box-shadow:var(--strata-elev-surface-lift);color:var(--sv-fg)}
${R} [data-sv-part="home-sections"] a:hover::after{transform:translate(3px,-3px);color:var(--sv-accent-text)}
${cyclePastels('[data-sv-part="home-sections"]>li', '--strata-band')}
${R} [data-sv-part="home-sections"]>li a::before{background:var(--strata-band,var(--strata-lilac))}
${R} [data-sv-part="palette-list"]{list-style:none;margin:12px -24px 0;padding:6px 12px;max-height:min(420px,50vh);overflow-y:auto;border-top:2px solid var(--strata-outline)}
${R} [data-sv-part="palette-list"] [role="option"]{display:flex;align-items:center;gap:10px;min-height:40px;padding:0 12px;border:1.5px solid transparent;border-radius:calc(var(--sv-radius-md) - 2px);cursor:pointer;overflow-wrap:anywhere}
${R} [data-sv-part="palette-list"] [role="option"]:hover{background:var(--sv-surface-subtle);border-color:var(--sv-border)}
${R} [data-sv-part="palette-list"] [aria-selected="true"]{background:var(--strata-selected-fill);color:var(--strata-selected-fg);border-color:var(--strata-outline)}
${R} [data-sv-part="palette-group"]{padding:12px 12px 4px;${CAPS_LABEL};color:var(--sv-fg-muted)}
${R} [data-sv-part="palette-hint"]{margin-inline-start:auto;font-family:var(--sv-font-mono);font-size:var(--sv-font-size-sm)}
${R} [data-sv-part="palette-list"]+[role="status"]{padding:8px 0 0;font-size:var(--sv-font-size-sm);color:var(--sv-fg-muted)}
${R} .strata-dialog [role="combobox"]{min-height:48px;font-size:1rem;font-weight:500}
${R} [data-sv-part="shortcuts"]{display:grid;gap:2px;margin:0}
${R} [data-sv-part="shortcuts"]>div{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:36px;padding:0 4px;border-bottom:1px solid var(--sv-border)}
${R} [data-sv-part="shortcuts"]>div:last-child{border-bottom:0}
${R} [data-sv-part="shortcuts"] dt{order:2;display:flex;gap:4px}
${R} [data-sv-part="shortcuts"] dd{margin:0;color:var(--sv-fg-muted)}
@media (min-width:48rem){
${R} [data-sv-part="details"]{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (min-width:64rem){
${R} [data-sv-part="form"],${R} [data-sv-part="details"]{padding:24px}
}
@media (max-width:40rem){
${R} [data-sv-part="palette-list"]{margin-left:-20px;margin-right:-20px}
${R} [data-sv-part="filters"] form{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center}
${R} [data-sv-part="filters"] .strata-control,${R} [data-sv-part="filters"] .strata-select{width:100%;max-width:none}
${R} [data-sv-part="filters"] .strata-select{display:flex}
${R} [data-sv-part="filters"] form>.strata-btn,${R} [data-sv-part="filters"] p{grid-column:1/-1;justify-self:start}
${R} [data-sv-part="toolbar"]>div:first-child{flex-basis:100%;max-width:none}
${R} [data-sv-part="pagination"]>span:last-child{margin-inline-start:0;flex-basis:100%}
}
`
