# CLAUDE.md: Strata (`@strutvane/design-strata`)

Project memory for Claude Code in this repository. Keep this file short, accurate and current.

## Ecosystem memory (shared by every Strutvane repo)

The file below is synced from strutvane-tooling and is identical in every repo. It covers how the whole ecosystem fits together: repo map, decisions, connection rules, standards, workflow and current status. Read it before changing anything.

@.claude/ECOSYSTEM.md

## What this repo is

**Strata: bold, clear and clean.** The official Strutvane design, chosen by the lead on 2026-12-21: layered paper and ink after the lead's portfolio (cream ground, 2 px ink outlines, hard slab shadows, pills, Bricolage headings, one orange accent, six pastels). It implements the `@strutvane/ui` v2 Design contract (`defineDesign()`; the ui repo's `docs/design-contract.md`) and passes `designConformance()`. The full spec is the hub's `docs/designs/strata.md` (plan: `docs/designs/strata-plan.md`; RFC-0028 proposes making it the installer default via ADR-0024). `DESIGN.md` here is the short version; `NEXT.md` lists where the code differs from the spec and why.

## Status

- First release prepared on branch `feat/strata-0.1`: `package.json` sits at `0.4.0` as a pre-version base and a pending `minor` changeset versions it to `0.5.0` (the core-train line), mirroring how Crisp's first version was cut. Never published yet.
- Pinned to `@strutvane/ui@0.5.2` (peer floor `^0.5.2` and devDependency; `test/package.test.ts` keeps them equal; 0.5.2 because Strata styles the list, tooltip and drawer hooks it added and ships a `Tooltip` skin) and `@strutvane/framework@0.5.8` (devDependency only).
- Not the installer default until ADR-0024 is accepted (`strutvane.tags` has no `default`).

## Commands

```bash
npm install
npm run ci                                             # biome → tsc → vitest --coverage → tsdown → CSS files
node_modules/.bin/vitest run test/conformance.test.ts  # the Design contract's suite
node scripts/font-metrics.mjs                          # recompute the fallback-face numbers
```

Tooling has no `design-strata` sync target yet: the synced files were copied byte-identical from tooling `canonical/`. Once tooling adds the target: `node ../tooling/scripts/sync.mjs --repo design-strata`.

## Structure

- `src/tokens.ts`: **the only file with colour literals** (light, dark, scale, chart palette = the pastels, defaults, palette swatches).
- `src/fonts.ts` + `src/fonts.css`: Bricolage Grotesque, Inter, Geist Mono (OFL) via @fontsource; fallback faces from `scripts/font-metrics.mjs`.
- `src/motion.ts`: `STRATA_MOTION` and the keyframes. `src/tilt.ts`: `usePointerTilt`.
- `src/icons.ts`: the curated Tabler icon map (same names as Crisp), deep imports only.
- `src/shell/`: `createShell({ tilt })`, Sidebar, TopBar, `createAuthLayout({ flourish })`, PageHeader. `src/skins/`: Button, Icon, form controls, surfaces, overlays.
- `src/illustrations.tsx`: layered drawings and the brand mark (CSS classes only).
- `src/styles/`: the stylesheet string (base + derived `--strata-*` vars, motion + reduced motion, shell, controls, `native.ts` (the select picker behind `@supports (appearance: base-select)`, autofill, scrollbars, file button), surfaces, behaviour parts, admin screens, `adapt.ts` (touch, 320 px, forced colours, more contrast, RTL, print)), scoped to `[data-sv-design="strata"]`.
- `src/flourish/`: the opt-in blocks (`./flourish` entry; physics, component, CSS). Lazy-loaded by the auth layout.
- `src/tokens-css.ts`: the text of `dist/tokens.css` (plain `--strata-*` for the docs site).
- `src/design.ts`: `createStrata({ icons, flourish, tilt })`, `strata`, `StrataOptionsError`.
- `scripts/build-css.mjs`: writes `dist/strata.css`, `fonts.css`, `tokens.css`, `css.d.mts` after tsdown.

## Invariants (tests guard these)

- `designConformance(strata)` passes; `test/screens.test.tsx` repeats axe and overflow in dark and with every override.
- Every pair in the spec's contrast proof holds at all 24 hues (`test/tokens.test.ts`); ink text on orange.
- Every animation and transition is on a descendant of the root, and the reduced-motion block covers it; hover travel is listed in `MOVING` (`test/motion.test.ts`).
- No inline `style` attributes, `<style>` elements or HTML injection in `src/` (CSP, decision 119); CSSOM writes only via refs.
- Every rule scoped to the Strata root; no `@import` or `url()`; `!important` only in the reduced-motion block; every `--strata-*` read is declared. System colour keywords (`Canvas`, `CanvasText`, `Highlight`, `GrayText`) appear only in the forced-colours and print blocks; print re-points `--sv-*` on `[data-sv-theme]`, never the bare root (kept although ui 0.5.2's `customPropertiesFor` now skips at-rules; a test proves print values never reach the resolved tokens). Strata never styles `:root` or `html`: ui puts the theme on the document. Physical left/right properties are gone except the palette list's symmetric bleed (`test/polish.test.ts`).
- The flourish source stays under 8 KB gzipped and never loads unless `flourish: 'blocks'` and a wide screen.

## Boundaries

- Peers only: `@strutvane/ui` (`^0.5.2 || ^0.6.0`) and `react`. Never import the framework, auth or another design.
- Slots never fetch, keep app state or read the manifest; they place what the behaviour hands them.
- A contract gap is fixed in `@strutvane/ui` (with an RFC), not worked around with private hooks here.

## Definition of done

Code, tests, docs (README or DESIGN.md) and a changeset ship together; `npm run ci` is green three times in a row.
