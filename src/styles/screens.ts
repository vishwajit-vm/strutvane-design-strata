/**
 * Strata's CSS for the parts `@strutvane/ui` 0.5 added: add-on admin screens (RFC-0016: the
 * `table-timeline` and `widget-grid` screen types, their values and charts) and a record's
 * many-to-many links (RFC-0011) (spec §8.9, §8.17, §3.8).
 *
 * Widgets are paper cards; the first six on a dashboard carry a pastel band in the fixed order
 * (a header fill in light, a 6 px top band in dark, where large pastel areas would glare). Stat
 * values use the display font with tabular numbers; the change shows an arrow AND a signed number
 * (the behaviour renders both), never colour alone. Charts: ui draws one series as `<polyline>`
 * (line) or `<rect>` (bar) in `--sv-chart-1`; Strata gives lines a round 2.5 px stroke and bars a
 * 2 px outline.
 *
 * Narrow screens: a widget's span arrives as an inline `grid-column: span N`. Below 48rem the grid
 * becomes one flex column, where that inline value has no effect, so no `!important` is needed.
 * The grid stays 12 columns from 48rem up (the spec's 6-column step can't be honoured: an inline
 * `span 8` in a 6-column grid would add implicit columns, and only `!important` could override it).
 *
 * @module
 */
import { CAPS_LABEL, DARK, R } from './base.ts'
import { cyclePastels } from './parts.ts'

/** Styling for admin screens, widgets, charts and many-to-many links. */
export const SCREENS_CSS: string = `
${R} [data-sv-part="screen"],${R} [data-sv-part="screen-body"]{display:grid;gap:16px;min-width:0}
${R} [data-sv-part="screen-description"],${R} [data-sv-part="screen-refresh"],${R} [data-sv-part="screen-status"],${R} [data-sv-part="screen-period"],${R} [data-sv-part="screen-capped"],${R} [data-sv-part="screen-skipped"]{font-size:var(--sv-font-size-sm);color:var(--sv-fg-muted)}
${R} [data-sv-part="screen-status"]:empty{display:none}
${R} [data-sv-part="screen-refresh"] .strata-btn:active .strata-icon{animation:strata-spin var(--strata-dur-logo) var(--strata-ease-out) 1}
${R} [data-sv-part="screen-tabs"] ul{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}
${R} [data-sv-part="screen-tab"]{display:inline-flex;align-items:center;min-height:36px;padding:0 16px;border:2px solid var(--strata-outline);border-radius:var(--strata-pill);background:var(--sv-surface);color:var(--sv-fg);font-family:var(--strata-font-display);font-size:0.8125rem;font-weight:700;text-decoration:none;transition:transform var(--strata-dur-quick) var(--strata-ease-standard),background-color var(--strata-dur-quick) var(--strata-ease-standard)}
${R} [data-sv-part="screen-tab"]:hover{background:var(--strata-hover-fill);color:var(--strata-on-pastel);transform:translateY(-2px)}
${R} [data-sv-part="screen-tab"][aria-current="page"]{background:var(--sv-fg);color:var(--sv-surface);box-shadow:var(--strata-slab-1)}
${R} [data-sv-part="screen-filters"]{display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px 12px;padding:12px;background:var(--sv-surface-subtle);border:2px solid var(--sv-border);border-radius:var(--sv-radius-lg)}
${R} [data-sv-part="screen-filters"]>*{min-width:0}
${R} [data-sv-part="screen-filters"] .strata-control{width:auto;max-width:14rem}
${R} [data-sv-part="screen-filters"] .strata-field{margin:0}
${R} [data-sv-part="screen-layout"]{display:grid;grid-template-columns:minmax(0,1fr);gap:20px;align-items:start;min-width:0}
${R} [data-sv-part="screen-layout"]:has([data-sv-part="screen-detail"]){grid-template-columns:minmax(0,3fr) minmax(0,2fr)}
${R} [data-sv-part="screen-detail"]{display:grid;gap:12px;min-width:0;padding:20px;background:var(--sv-surface);border:2px solid var(--strata-outline);border-radius:var(--sv-radius-lg);box-shadow:var(--strata-elev-surface);overflow-wrap:anywhere}
${R} [data-sv-part="screen-fields"]{display:grid;gap:10px;margin:0}
${R} [data-sv-part="screen-field"]{display:grid;gap:4px;min-width:0}
${R} [data-sv-part="screen-fields"] dt{${CAPS_LABEL};color:var(--sv-fg-muted)}
${R} [data-sv-part="screen-fields"] dd{margin:0;overflow-wrap:anywhere}
${R} [data-sv-part="screen-links"] ul{display:flex;flex-wrap:wrap;gap:8px 12px;margin:0;padding:0;list-style:none}
${R} [data-sv-part="screen-link"]{font-size:var(--sv-font-size-sm)}
${R} [data-sv-part="screen-mono"],${R} [data-sv-part="screen-time"]{font-family:var(--sv-font-mono);font-size:0.8125rem;font-weight:500;font-variant-numeric:tabular-nums}
${R} [data-sv-part="screen-value-empty"]{color:var(--sv-fg-muted)}
${R} [data-sv-part="screen-code"]{display:grid;gap:6px;justify-items:start;min-width:0}
${R} [data-sv-part="screen-code"] pre{width:100%;margin:0;padding:10px 14px;font-family:var(--sv-font-mono);font-size:0.8125rem;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--sv-surface-subtle);border:2px solid var(--strata-outline);border-radius:var(--sv-radius-md)}
${R} [data-sv-part="screen-json"] summary{cursor:pointer;font-weight:600}
${R} [data-sv-part="screen-json-list"]{margin:0;padding:0;padding-inline-start:12px;list-style:none;font-family:var(--sv-font-mono);font-size:0.8125rem;border-inline-start:2px solid var(--sv-border)}
${R} [data-sv-part="screen-json-key"]{color:var(--sv-fg-muted)}
${R} [data-sv-part="screen-more"]{justify-self:center}
${R} [data-sv-part="widget-grid"]{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:20px}
${R} [data-sv-part="widget"]{min-width:0;container-type:inline-size;animation:strata-rise-sm var(--strata-dur-enter) var(--strata-ease-out) backwards}
${R} [data-sv-part="widget"]:nth-child(2){animation-delay:40ms}
${R} [data-sv-part="widget"]:nth-child(3){animation-delay:80ms}
${R} [data-sv-part="widget"]:nth-child(4){animation-delay:120ms}
${R} [data-sv-part="widget"]:nth-child(5){animation-delay:160ms}
${R} [data-sv-part="widget"]:nth-child(6){animation-delay:200ms}
${cyclePastels('[data-sv-part="widget"]', '--strata-band')}
${R} [data-sv-part="widget"]>h2:first-child{background:var(--strata-band,var(--sv-surface));color:var(--strata-on-pastel);border-bottom:2px solid var(--strata-outline)}
${DARK} [data-sv-part="widget"]>h2:first-child{background:var(--sv-surface);color:var(--sv-fg);border-bottom:1px solid var(--sv-border);box-shadow:inset 0 6px 0 var(--strata-band,var(--sv-surface))}
${DARK} [data-sv-part="home-sections"] a::before{height:6px;border-bottom:0}
${R} [data-sv-part="widget-description"],${R} [data-sv-part="widget-period"],${R} [data-sv-part="widget-empty"],${R} [data-sv-part="widget-more"]{font-size:var(--sv-font-size-sm);color:var(--sv-fg-muted)}
${R} [data-sv-part="widget-period"]{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:4px 0 8px}
${R} [data-sv-part="widget-period"] .strata-select select{width:auto;white-space:nowrap;min-height:calc(var(--sv-control-height) * 0.84);padding-inline:10px 34px;font-size:var(--sv-font-size-sm)}
${R} [data-sv-part="widget-period"] .strata-select-chevron{inset-inline-end:10px;width:16px;height:16px}
${R} [data-sv-part="widget-stat"]{display:grid;gap:8px;justify-items:start}
${R} [data-sv-part="widget-value"]{font-family:var(--strata-font-display);font-size:clamp(1.125rem,16cqi,2.25rem);white-space:nowrap;overflow-wrap:normal;line-height:1;font-weight:800;letter-spacing:-0.03em;font-variant-numeric:tabular-nums}
${R} [data-sv-part="widget-change"]{display:inline-flex;align-items:center;gap:4px;padding:2px 10px;border:1.5px solid var(--strata-outline);border-radius:var(--strata-pill);background:var(--sv-surface-muted);color:var(--sv-fg);font-family:var(--sv-font-mono);font-size:0.6875rem;font-weight:700;letter-spacing:0.05em}
${R} [data-sv-part="widget-change"][data-sv-trend="up"]{background:var(--sv-success-subtle);color:var(--sv-success-text)}
${R} [data-sv-part="widget-change"][data-sv-trend="down"]{background:var(--sv-danger-subtle);color:var(--sv-danger-text)}
${R} [data-sv-part="chart"]{margin:0;min-width:0}
${R} [data-sv-part="chart-svg"]{display:block;width:100%;height:8rem}
${R} [data-sv-part="chart-svg"] polyline{stroke-width:2.5px;stroke-linecap:round;stroke-linejoin:round}
${R} [data-sv-part="chart-svg"] rect{stroke:var(--strata-outline);stroke-width:2px;vector-effect:non-scaling-stroke}
${R} [data-sv-part="links"]{display:grid;gap:10px;margin-top:16px;min-width:0}
${R} [data-sv-part="links-note"],${R} [data-sv-part="links-count"],${R} [data-sv-part="links-empty"]{font-size:var(--sv-font-size-sm);color:var(--sv-fg-muted)}
${R} [data-sv-part="links-list"]{display:grid;margin:0;padding:0;list-style:none;background:var(--sv-surface);border:2px solid var(--strata-outline);border-radius:var(--sv-radius-md);box-shadow:var(--strata-elev-surface)}
${R} [data-sv-part="link"]{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;min-height:var(--sv-row-height);padding:4px 14px;border-bottom:1px solid var(--sv-border);overflow-wrap:anywhere}
${R} [data-sv-part="link"]:last-child{border-bottom:0}
${R} [data-sv-part="link-hidden"]{color:var(--sv-fg-muted);font-style:italic}
${R} [data-sv-part="link-picker"]{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
${R} [data-sv-part="link-picker"]>*{min-width:0}
${R} [data-sv-part="link-picker"] .strata-control{width:auto;flex:1 1 12rem;max-width:20rem}
@media (max-width:63.99rem){
${R} [data-sv-part="screen-layout"]:has([data-sv-part="screen-detail"]){grid-template-columns:minmax(0,1fr)}
}
@media (max-width:48rem){
${R} [data-sv-part="widget-grid"]{display:flex;flex-direction:column}
}
`
