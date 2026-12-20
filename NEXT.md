# NEXT.md: `feat/strata-0.1` (Strata 0.5.0, the first release)

Branch memory: what is done, what is not, where the code differs from the spec and why, and how to
verify. Spec = the hub's `docs/designs/strata.md` (branch `design/strata`, draft hub#67), plan =
`docs/designs/strata-plan.md` phase B, RFC-0028.

## Done (phase B)

- Tokens (light + "ink paper" dark, all 28 roles, sizes, hard slab shadows, chart palette = the
  pastels), the derived `--strata-*` variables, fonts with computed fallback faces, the motion
  system (tokens, 19 keyframes, reduced motion), shell (all five slots), all 16 skins, the
  stylesheet for every ui 0.5 part, layered illustrations and the brand mark, pointer tilt, the
  opt-in blocks flourish (`./flourish`), `tokens.css`, README, DESIGN.md, CLAUDE.md, a `minor`
  changeset.
- Tests: the kit's `designConformance()` (contrast at 24 hues, no literals, overrides, 375 px, axe
  on every reference screen), every row of the spec's contrast proof, dark and override screens,
  CSP, skins, shell, design options, motion and reduced motion, tilt, flourish (physics,
  lifecycle, lazy loading, 8 KB budget), tokens.css, fonts, package manifest, type-level tests.
- Gate (2026-12-21, after `npm ci`, through the slot runner): `npm run ci` green 3× in a row, 220 tests each, coverage 98.52 / 93.18 / 97.7 / 100 (thresholds 90/90/85/90); `npm audit --omit=dev` 0 vulnerabilities; the built blocks chunk is 4.6 KB gzipped (budget 8 KB). Recorded in RELEASE-READINESS.md.

## Versioning

`package.json` is `0.4.0` on purpose: it is the base the pending `minor` changeset bumps to
`0.5.0`, the core-train line (spec §15 question 2, coordinator decision). Crisp's first version
was cut the same way (scaffold at a base version, then a changeset). `changeset version` has NOT
been run: run it in a version PR after this branch is merged, and only then set
`RELEASE_ENABLED=true` (HANDOFF lesson: merging a never-versioned package with the variable set
would stage the base version). `publish-if-new.mjs` (synced) refuses a 0.0.0 placeholder; 0.4.0 is
never staged because the changeset is still pending when this branch merges.

## Spec corrections (verified against the real code; the hub branch was not edited)

1. **Tooling has no `design-strata` sync target.** The synced files (`.github/*`, `.npmrc`,
   `tsconfig.base.json`, `biome.base.json`, `vitest.*`, `.editorconfig`, `.gitattributes`,
   `.gitignore`, `.claude/ECOSYSTEM.md`, the guardian agent and contribute skill) were copied
   byte-identical from tooling `origin/main` `canonical/`, NOT from design-crisp: Crisp's copies
   are stale in five files (`publish-if-new.mjs` lacks the 0.0.0 guard, `ci.yml` lacks the
   integration job, `release.yml`, `.npmrc` lacks the `min-release-age-exclude`/`prefer-online`
   lines, `RELEASE-READINESS.md` template). **Tooling needs a `design-strata` library target** (and
   a re-sync of design-crisp).
2. **Squiggle (§8.15/§7.3):** the spec's `mask: url("data:image/svg+xml…")` needs `img-src data:`
   under a strict CSP and every Strutvane design forbids `url(` in its stylesheet. Strata draws the
   wave as a scalloped `radial-gradient` in the outline colour (period 10 px, so `strata-squig`'s
   `40px` step loops seamlessly).
3. **Charts (§3.8):** ui 0.5 draws one series (`<polyline>` or `<rect>` in `--sv-chart-1`) with no
   grid lines or axis text, so the spec's grid/axis styling has nothing to apply to. Strata gives
   lines a round 2.5 px stroke and bars a 2 px outline.
4. **Radio, switch, tooltip, custom date picker (§8.4, §8.11):** ui 0.5 renders none of them
   (dates are native `type="date"`, titles are native). Not styled.
5. **Problem pages (§8.15):** ui 0.5 has no RFC 9457 page with a status pill, code chip or copy
   button; errors, 404 and 403 render `[data-sv-part="empty"][role="alert"]` with the illustration
   and a paragraph. Strata styles that (200 px art). The spec's layout needs a ui change first.
6. **Home (§8.18):** ui renders `home-sections` as a list of links inside a Card, not link-card
   tiles. Strata styles each link as a tile with a pastel band. A design can't attach hooks to
   ui-rendered DOM, so tilt is a delegated listener installed by Strata's `Shell`
   (`createShell({ tilt })`), not `usePointerTilt(ref)` on each card; `usePointerTilt` is exported
   for apps' own cards (`.strata-card-link`).
7. **AuthLayout props** are only `appName` and `children`; the flourish option comes in through
   `createAuthLayout({ flourish })`. The hero headline is "`<appName>`, in layers." with the
   squiggle on "in layers" (decorative, `aria-hidden`); the lead may want other words.
8. **Widget grid (§8.9, §5.6):** the spec's 6-column step between 768 and 1280 px can't be done
   without `!important`: a widget's span arrives as an inline `grid-column: span N`, and `span 8`
   in a 6-column grid creates implicit columns. Strata keeps 12 columns from 48rem and one flex
   column below (where the inline span has no effect), like Crisp.
9. **Keyframes (§7.3):** §7.4 describes the drawer slide and the checkbox tick but §7.3 has no
   keyframes for them; added `strata-drawer-in` and `strata-tick`.
10. **Reduced motion (§7.5):** the spec's block stills only four classes on `:hover`/`:active`.
    Strata stills every class that travels (`MOVING`: also controls on focus, the brand mark, close
    icons, tabs, pagination, home tiles and their arrow), unconditionally, because none of them
    has a resting transform. A test fails if a new hover transform isn't listed.
11. **Scroll padding (§8.1):** the scroller is the document, outside the design root, so
    `scroll-padding-top` can't be scoped; Strata puts `scroll-margin-top: 88px` on focusable
    elements instead.
12. **Fonts (§4.3) verified:** `@fontsource-variable/bricolage-grotesque@5.3.0` ships `wght.css`;
    all three packages declare `OFL-1.1` and ship the licence text; every imported file has
    `font-display: swap` (tested). The `(unverified)` marks can go.
13. **Fallback metrics (§4.4):** computed by `scripts/font-metrics.mjs` from the installed WOFF2
    files (capsize-style weighted lowercase width, not OS/2 `xAvgCharWidth`, which gave a wrong
    138 % for Inter) against Arial (904.17/2048, matches capsize) and Courier New: Display 112.05 %
    / 83 % / 24.1 %, Inter 107.35 % / 90.25 % / 22.47 %, Mono 99.98 % / 100.52 % / 29.5 %.
14. **Contrast (§3.5):** every number in the table was reproduced exactly with ui's colour maths
    (the headline ones are asserted in `test/tokens.test.ts`).
15. **tokens.css (§12.1):** besides the tokens it carries the fallback `@font-face` blocks and the
    palette as `--strata-swatch-*`; derived variables are re-pointed at `--strata-*`, and the
    public overrides are `--strata-brand-hue`, `--strata-radius`, `--strata-density` (the docs site
    has no `--sv-*`).
16. **Flourish rest detection:** a block resting on another gains speed from gravity and loses it
    to the collision every step, so "at rest" is measured by displacement, not velocity (otherwise
    the loop never stops).
17. **Type features (§4.5):** `cv11`/`ss01` are not set (unverified for Inter 4, per the spec's own
    note).

## Security review (2026-12-21, security-reviewer agent on the whole branch)

0 critical, 0 high. Fixed here, each with a regression test:
- **M1** the lazy flourish could blank the sign-in page if its chunk failed to load (React.lazy
  rethrows a cached rejection; Suspense doesn't catch it): the import now fails soft to an empty
  decoration (`loadBlocks`) and a `DecorationBoundary` contains any error from inside the blocks.
- **L1** `icons` accepted any object (crashing the admin when drawn) and was read twice: now only
  functions or React component objects (`$$typeof`) pass, and the map is snapshotted once.
- **L2** `allowScripts`: the two esbuild versions that only drizzle-kit (via the framework dev
  dependency) pulls in no longer run install scripts; only tsdown's `esbuild@0.28.2` does.
- Info: an invalid `usePointerTilt` selector now attaches nothing instead of throwing on every
  move; `font-metrics.mjs` bounds Brotli output at 16 MB; README asks apps to keep the OFL notices.

Not fixable here (reported to the coordinator):
- **L3 (tooling)** `publish-if-new.mjs` would stage the 0.4.0 base if `RELEASE_ENABLED` were set
  before the version PR; it could refuse while `.changeset/*.md` files are pending or when the
  version is below the `strutvane.compat` floor.
- **L4 (`@strutvane/ui`)** the override sanitiser lets unbalanced brackets or quotes through
  (`fontSans: 'Inter ('`), which can swallow the rest of the override block. Strata adds no
  surface (none of its options reaches the stylesheet), but ui should check balance and refuse
  `url(`/`image(`/`@` in override values.
- Info: toasts (z 70) sit above dialogs (z 50), as the spec's layer table says; on phones a
  full-width toast can cover a dialog's buttons for a moment.

## Not done / needs the lead

- **Visual check in a browser** (light, dark, 1440 and 375 px, reduced motion; also how the
  ping/heal fade looks, spec §7.3 unverified): not done in this branch. README has the screenshot
  plan.
- **npm:** `@strutvane/design-strata` has never been published. The lead sets up the npm trusted
  publisher (or reserves the name) and, after the version PR, `RELEASE_ENABLED=true` (2FA steps).
- **Tooling:** add the `design-strata` target (see correction 1).
- **Phases C–E** (docs site, installer default via ADR-0024, ui follow-ups such as a display-font
  slot, RFC-0028 §6) are outside this branch.
- Spec §15 open questions 1, 3–7 are still the lead's.

## How to verify

```bash
npm ci
npm run ci     # three times in a row, through the slot runner on a busy machine
node node_modules/.bin/vitest run test/conformance.test.ts test/motion.test.ts
```
