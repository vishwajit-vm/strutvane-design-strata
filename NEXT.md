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

## Polish pass 2026-12-22 (the lead's browser review)

The lead looked at the 9 `@strutvane/ui` reference screens with Strata (light and dark) and said
the dropdowns don't follow the theme, and to fix everything. Reviewed in the desktop app's
Chromium (Chrome 156) at 320, 375, 414, 768, 1024, 1280 and 1440 px, both themes; states the
static gallery can't show were reviewed in the CSS. Tests: `test/polish.test.ts`.

**Fixed here**

- **Select popup** (all screens with a `<select>`, both themes, every width): the native menu
  opened with the OS's blue highlight. Chromium 135+ now draws a Strata sheet through the
  customizable select (`appearance: base-select` on the select and `::picker(select)`, behind
  `@supports`); butter options, a bold checked option with a check, a focus ring on options, the
  chevron turning while open, pop-in only under `prefers-reduced-motion: no-preference` (the `*`
  reset can't reach `::picker`), `position-try-order: normal` so it opens below. Sources: Chrome
  blog "A customizable select" (2025-03-24, Chrome 135); MDN `::picker()` (modified 2026-04-17,
  "Limited availability": Firefox and Safari don't support it). Elsewhere the native popup stays,
  themed by `color-scheme` (from ui) and the new `accent-color`.
- **Disabled buttons** (sign-in, pagination): 55 % opacity made the primary a washed-out pink
  (light) and a muddy brown (dark). Now flat, `surface-muted` + `fg-muted` (4.5:1) with a dashed
  outline, for every variant. Spec §8.2 said opacity; this is a deliberate change.
- **Checkbox** (form, 22 px `--radius`): radius 8.25 px on a 20 px box looked like a radio. Capped
  at 6 px; `kbd` too. Disabled and invalid checkboxes got their own look.
- **Record details** (detail, related): the details `dl` drew its own frame inside the Card skin's
  frame (card in a card, two slabs). Unframed when it is the card's only child.
- **Relation field** (form-errors, Author): the search box and select stacked oddly with a
  half-width select. Now side by side, wrapping on phones.
- **Form header** (form-errors): the page header sits inside the form card; now ruled off.
- **Filter bar** (list, empty-list, related; 320–640 px): labels and controls split across lines
  ("Operator" at a line end, its select on the next). Now a label/control grid on phones.
- **Table**: row hover was `surface-subtle` (1.02:1 on paper, invisible) → `surface-muted`;
  sortable columns show a faint ↕ before they're sorted; a table that scrolls sideways shows a
  4 px ink edge on the side with more columns (all widths < table width, e.g. 320–1024 px).
- **Native pieces**: scrollbar colour, placeholder colour everywhere, caret, autofill (Chrome's
  pale blue fill with cream text was unreadable in dark), file button, number spinners, search
  clear, date icon hover, `<details>` markers, `<pre>`.
- **Touch** (coarse pointers): 44 px controls, nav links, tabs, menu rows, palette options and
  table actions (36 px before).
- **320 px**: tighter padding; the top bar's "Theme" label kept for screen readers only so the
  bar fits; card header margins follow the padding.
- **Safe areas**: page, drawer, dialogs and toasts respect `env(safe-area-inset-*)`; dialogs and
  the drawer contain overscroll; dialog buttons share the row on phones.
- **Palette**: options had no pointer hover; now a quiet fill.
- **Forced colours**: current page/tab/page number, selected rows, the chosen option, checkboxes,
  status dots and skeletons relied on fills and slabs that High Contrast removes; now system
  colours / native checkboxes, focus in `Highlight`.
- **`prefers-contrast: more`**: hairlines → control outline, muted text → ink, no dot grid.
- **RTL**: every physical left/right property became logical (select padding and chevron,
  toasts, sidebar rule, breadcrumbs, top bar, skip link, JSON list, auth hero, table alignment);
  the back arrow and home-tile arrow mirror (`scale`, so reduced motion can't un-mirror them),
  the drawer slides from the inline end (new keyframe `strata-drawer-in-end`), nav nudge and the
  selected-row bar mirror.
- **Print**: no shell, toolbars, chips or actions; ink on white in both themes (dark re-pointed
  to `Canvas`/`CanvasText` on `[data-sv-theme]`); no slabs; tables wrap and repeat their header.

**Checked, nothing to change:** no element overflows its screen at 320/375/414/768/1024 px (a
script over every element of every reference screen, both themes); focus rings (ink in light,
butter in dark) on every control; reduced motion still covers every animation (test); every
animation is transform/opacity except the ping/heal rings (box-shadow) and the squiggle
(background-position), which are paint-only and rare; no `will-change` anywhere;
`content-visibility` not used on purpose (cards hold focusable controls and slabs, and ui already
virtualises long tables). Strata's stylesheet text: 62,338 → 78,684 bytes (gzip -9: 9,154 → 11,466); most of the
growth is the adaptation blocks, which apply only in their media.

**Gate (2026-12-22, agent-reported until the coordinator re-runs it):** `npm run ci` green 3× in a row, 249 tests
each (220 + 29 new), coverage 98.55 / 93.18 / 97.72 / 100.

**Cross-browser** (MDN browser-compat-data, pages modified 2026): `:has()` Chrome 105 / Firefox
121 / Safari 15.4; `:dir()` 120 / 49 / 16.4; `:autofill` 110 / 86 (partial) / 15;
`scrollbar-color` 121 / 64 / 26.2 (ignored before: native scrollbars); `scale` 104 / 72 / 14.1;
`forced-colors` 89 / 89 / Safari never matches `active`; `prefers-contrast` 96 / 101 / 14.1;
`::file-selector-button` 89 / 82 / 14.1; `position-try-order` 125 / 148 / 26 (used only inside
the base-select block). Strata uses no `color-mix()`, container queries or `@layer`.

**Needs `@strutvane/ui` (no workaround here; designs can't change markup)**

1. **Page scrollbar and overscroll in dark:** the provider root is a `div`; `html` keeps
   `color-scheme: light`, so the document scrollbar (and rubber-band background) stay light in
   dark mode. ui should set `color-scheme` (and the ground colour) on the document, e.g. a
   `<meta name="color-scheme">` per theme. A Strata rule can't reach `html` without breaking the
   "every rule under the root" invariant.
2. **Numeric columns:** list cells (`td`) carry no type, so numbers (Price) can't be
   right-aligned with tabular figures. A `data-sv-type` / `data-sv-align` on `th`/`td` would do.
3. **Enum columns as badges:** Status renders as plain text in lists and details; the Badge skin
   exists but the list never uses it.
4. **Long cell values:** cells are `nowrap` (so phones scroll the table instead of wrapping every
   column); a very long value makes a very wide column. ui should wrap cell content in an
   element with the full value as `title`/accessible text so a design can truncate with an
   ellipsis (CSS `max-width` on a `td` is ignored in table layout).
5. **Native tooltips:** the Back button and others rely on `title` (native, unstyled, not on
   touch or keyboard). A Tooltip slot would let designs theme it.
6. **Sticky table header:** the header is sticky inside `.strata-table-scroll`, which is a scroll
   container (needed for sideways scrolling), so it never sticks to the page. Fixing that needs a
   ui choice (a max-height table viewport, or a separate sticky header row).
7. **Drawer close button:** on phones the open drawer covers the top bar's menu button; closing
   is by scrim tap or Escape only. A close button inside the drawer would help.
8. **Token resolver reads at-rules:** `customPropertiesFor` in ui 0.5 says at-rules are skipped
   but its regex reads rules inside `@media` too, so a print-only `--sv-*` on the bare root would
   leak into the contrast check. Strata writes print values on `[data-sv-theme]`; ui should
   really skip at-rules.
9. **Select content:** in base-select mode a long choice wraps to two lines inside the closed
   select (Chromium makes it a flex box; `text-overflow` can't apply). Rendering
   `<button><selectedcontent></selectedcontent></button>` as the select's first child would let a
   design end it with an ellipsis (MDN "Customizable select elements").
10. **Gallery limits:** popovers (Columns), toasts and the drawer's scrim can't be opened in the
   static gallery (no React handlers); their CSS was reviewed, not clicked.

## Design pass 2026-12-27 (senior-designer review, visual loop)

Rendered the 9 `@strutvane/ui` reference screens in both themes (a per-screen static page each,
`renderReferenceScreen` + the stylesheet + the fonts as data URLs), screenshot with headless Edge
at 375 (inside an exact-width iframe: headless Edge won't open a window under ~500 px), 768, 1280
and 1440 px, read, fixed, repeated. Shots (not committed): `packages/_work/strata-shots/before/`,
`after1/` (ui 0.5.0) and `hooks052/` (ui 0.5.2 build from `feat/strata-followups` eec0c37);
`exp/` holds the dark-slab experiments. The harness is `strata-shots/zz-preview.test.tsx` and
`shoot.sh` (copy the test into `test/` to run it; never commit it).

**Critique (before)**
- Every sheet carried the 6 px pop slab (cards, tables, forms, details; 12 px dialogs, 8 px auth
  card): the page spoke at one volume and the slabs competed with the data.
- Dark: chalk outlines over graphite slabs were two concentric tones that read as a soft glow, not
  a crisp edge. The current sidebar page was a 240 px cream bar, the brightest thing on screen;
  the palette's chosen row a full-width butter bar.
- Dashed lines in three places meaning three things: disabled buttons (the sign-in button looked
  unfinished), the filter bar (read as a drop zone), read-only fields.
- Table: a stray grey caption repeating the heading; row actions in bold ink outweighed the data;
  the actions column floated mid-row.
- Detail and form pages: the Back button sat inline before the `<h1>`, so titles jumped off the
  content edge between list and record pages and the bold "Back" competed with the title.
- Small caps tracked at 0.14em (letters fell apart at 11 px), declared six times; the result count
  was a sentence set in mono.

**Changed (each with a test in `test/design-pass.test.tsx`)**
1. Elevation by role (`ELEVATION`, `--strata-elev-*`): controls 3 px, page surfaces 4 px, account
   card 6 px, dialogs and the drawer 8 px; a lifted tile 2 px + 6 px slab. Flourish blocks keep
   theirs (drawings, not surfaces).
2. Dark outlines and slabs in one stone tone (`--sv-input`, `#8f887b`, 5.6:1 on the ground); the
   theme's `shadow.sm/pop` follow. Light unchanged (ink + ink).
3. Dark persistent selection: `--strata-selected-fill/-fg` (butter in light, muted in dark) for
   the palette's chosen row; the dark current nav page is a muted pill.
4. Disabled buttons and file buttons: hairline `border` outline, no dashes.
5. Filter bar and screen filters: a quiet tray (`surface-subtle`, 2 px `border`), no dashes.
6. Table: caption visually hidden (kept for screen readers); row actions `fg-muted` 600; actions
   column end-aligned (`:has()`).
7. PageHeader slot: a top line with back + hairline + breadcrumbs, then title and actions; the
   back stays 44 px on coarse pointers, also inside ui 0.5.2's tooltip anchor.
8. `CAPS_LABEL` + `--strata-track-caps` (0.1em): one declaration for every small-caps label.
9. The result count in the text face with tabular figures.
10. ui 0.5.2 hooks (`src/styles/newer-hooks.ts`, plus `select-button`/`selectedcontent` in the
    picker block, plus `closeNav` in the Shell slot read through a widened props type): numeric
    columns end-aligned with tabular figures, enum badges with a hairline in tables, cell values
    truncated at `min(28rem,70vw)`, the tooltip bubble (ink, `aria-hidden` per ui, a transparent
    border for forced colours, fade covered by the reduced-motion block), the list viewport bounded
    from 48 rem for a sticky header, the drawer close button (44 px, hidden from 64 rem), and the
    closed select's ellipsis. Every rule keys on a hook only ui 0.5.2+ renders (tested), so ui
    0.5.1 looks exactly as before. Strata's 272 tests also pass with the ui 0.5.2 build swapped
    into `node_modules` (then restored).

**Gate (2026-12-27, after `npm ci`, agent-reported until the coordinator re-runs it):** `npm run
ci` green 3× in a row, 273 tests each (249 + 24 new), coverage 98.56 / 93.33 / 97.72 / 100;
`npm audit --omit=dev` 0 vulnerabilities.

**Security review (2026-12-27, security-reviewer agent on this diff):** nothing above info. The
new values are frozen constants, `createStrata` still takes only `icons`/`flourish`/`tilt`, no
`url(`/`@import`, every new rule scoped, `!important` still only in reduced motion, `closeNav`,
`back` and `breadcrumbs` render as React children. Fixed from its info notes, with tests: print
now unbounds the list viewport (`max-height:none`, A4 width matches the 48 rem query), and the
more-contrast disabled-button rule (dead after the dashes went) now gives a `fg-muted` edge. Left
as is: the tooltip's z-index 60 can paint over the sticky top bar while open (it closes on
pointer leave, blur and Escape, so it can't hide or spoof a control).

Items 1–9 of "Needs `@strutvane/ui`" above are answered by ui#21, released as ui 0.5.2.

## ui 0.5.2 adoption 2026-12-28 (ui 0.5.2 live on npm since 2026-12-28)

- **Versions:** devDependency `@strutvane/ui` 0.5.0 → **0.5.2** (exact), `@strutvane/framework`
  0.5.0 → **0.5.8** (npm `latest`, checked with `npm view` on 2026-12-28). Lockfile: every entry
  resolved from registry.npmjs.org with an integrity hash; `allowScripts` unchanged (same esbuild
  and fsevents versions); `npm audit --omit=dev` 0 vulnerabilities.
- **Peer range `^0.5.2`** (was `^0.5.0`): Strata now styles the 0.5.2 hooks as part of its look
  (numeric alignment, enum badges, truncation, viewport, drawer close, select content) and ships a
  `Tooltip` skin typed by ui 0.5.2's `TooltipProps`; on 0.5.0/0.5.1 lists would silently lose
  that look. Strata has never been published, so no user is cut off.
- **Tooltip skin** (`src/skins/overlays.tsx`, registered in `createStrata`): spec §8.11 values
  (ink slip, paper text, Inter 600 0.8125rem, 8 × 12 px padding, radius `--sv-radius-md`, 6 px
  rise + fade over 200 ms via the new `strata-tip-in` keyframe, still under reduced motion, a
  transparent border that shows under forced colours). A `className` from ui is merged, never
  replaces Strata's class. Rule keyed on `.strata-tooltip`, not ui's fallback bubble.
- **`closeNav`** read from ui's `ShellProps` directly (the widened type is gone).
- **Fixed a dead rule:** record values of numeric types were meant to get tabular figures through
  `details>div[data-sv-align="end"]`, but ui 0.5.2 puts only `data-sv-type` on record fields, so
  it never matched. Now one root-scoped selector per numeric type (not `:is(a,b)`: comma-splitting
  tools would see unscoped pieces). `NUMERIC_FIELD_TYPES` is tested equal to ui's `NUMERIC_TYPES`.
- **Document theme:** nothing to add in Strata (ui writes `color-scheme` + Strata's `bg` on
  `:root[data-sv-theme]`); tests prove the exact light/dark grounds, that `documentTheme: false`
  writes no `:root` rule, that the provider keeps `<html data-sv-theme>` in step, and that Strata's
  stylesheet never targets `:root`/`html`.
- **`customPropertiesFor`** now skips at-rules (ui 0.5.2); Strata's print block still writes on
  `[data-sv-theme]`, and a test proves no print value reaches the screen tokens.
- **`isSafeCssValue`** (stricter in 0.5.2): every Strata colour, shadow, size and font value passes
  (tested directly, besides `defineDesign`'s own check).
- **Tests:** new `test/ui-hooks.test.tsx` renders the real ui 0.5.2 reference list and record
  screens and checks each hook rule with `element.matches()` against the DOM ui renders (Price
  header + cells end-aligned, Title not; enum cells are Strata badges; every `cell-value` span is
  truncated; the viewport is Strata's focusable table frame with the sticky `<th>`; numeric record
  values; focusing Back opens Strata's tooltip, blur closes it), plus the skin, drawer close,
  document theme and value checks.
- **Gate (2026-12-28, one run under the gate lock and the CPU cap, agent-reported):** `npm run ci`
  green, 291 tests, coverage 98.58 / 93.37 / 97.76 / 100. After the security review's className
  fix (+1 test): biome, tsc and the targeted suites re-run green; GitHub CI runs the full matrix.
- **Security review (security-reviewer agent on this diff):** nothing critical, high or medium.
  L1 (a ui `className` could replace Strata's tooltip class) fixed with a test; L2 (the bubble
  takes the pointer, so a click right below it in the moment it is open closes it) kept on
  purpose for WCAG 1.4.13 and noted in the TSDoc.
- **Changesets:** the pending `minor` (first release) + `patch` (design pass) still version
  `0.4.0` → **0.5.0** (`npx changeset status`); both texts now say ui `^0.5.2`. `changeset
  version` not run.
- Still not clickable in the static gallery: the tooltip while hovering, the drawer and its close
  button, the sticky header while scrolling (their markup is now render-tested against real ui).

## Not done / needs the lead

- **Visual check in a browser:** static screens in both themes at 375/768/1280/1440 px done in
  the 2026-12-27 design pass (headless Edge). Still open: interactive states in a live app
  (hover lift, tooltip, drawer, sticky header while scrolling, reduced motion) and how the
  ping/heal fade looks (spec §7.3 unverified).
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
