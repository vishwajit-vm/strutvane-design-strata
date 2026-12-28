---
"@strutvane/design-strata": minor
---

The first release of Strata, the official Strutvane design: bold, clear and clean.

- A warm cream ground with a faint dot grid, paper sheets with 2 px ink outlines and hard offset slab shadows, pill-shaped controls, Bricolage Grotesque headings with Inter text and Geist Mono labels, one orange accent that follows `--brand-hue`, and six pastel category colours. Light and an "ink paper" dark theme.
- Implements the `@strutvane/ui` 0.5.2 Design contract and passes `designConformance()`: WCAG AA contrast in both themes at all 24 brand hues (plus Strata's own pairs), no hard-coded colours, axe with 0 violations, no horizontal scroll at 375 px. Styles every ui 0.5 part, including add-on screens, dashboards and many-to-many links.
- Springy, exact motion (`STRATA_MOTION`, 19 keyframes) that switches off completely under `prefers-reduced-motion`. Data screens never move on hover. Link cards lean toward a fine pointer (`createStrata({ tilt: false })` turns it off).
- An opt-in "blocks" physics flourish beside the sign-in card (`createStrata({ flourish: 'blocks' })`, loaded lazily, decorative), also exported as `@strutvane/design-strata/flourish` for the docs landing.
- Self-hosted OFL fonts through `@strutvane/design-strata/fonts.css` with metric-matched local fallbacks; `strata.css` for strict CSPs; `tokens.css` with every token as a `--strata-*` property for pages outside the admin.

Requires `@strutvane/ui` `^0.5.2` and React 19.2.
