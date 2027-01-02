# @strutvane/design-strata

## 0.5.4

### Patch Changes

- aa0b84e: Accepts @strutvane/framework 0.8 and fixes the workspace switcher and user menu popups (ui 0.6.1+).
  
  - `strutvane.compat` becomes `^0.5.0 || ^0.6.0 || ^0.7.0 || ^0.8.0`, so `node strut add` / `remove` on framework 0.8 load the design instead of stopping with `incompatible_package`, and `node strut doctor` no longer warns about the framework range (#30).
  - The popover's hover-row rule (`.strata-popover>div`) now applies only to bare `<div>` rows such as the column picker's. It no longer turns the containers ui 0.6.1+ puts under a popover (`workspace-list`, `user-menu-identity`, `user-menu-items`) into one flex row, which made the workspace switcher 1,408 px wide with every workspace in one row and set the user menu's identity and items side by side (#31).
  - The workspace switcher and user menu get Strata rules of their own: both panels size to their content between 16 rem and 24 rem (never wider than the screen less 32 px) instead of taking `.strata-popover`'s viewport width; the workspaces are a vertical list that scrolls under the search box; the user menu is the identity block above a column of items; menu links are rows, not underlined accent links; 44 px targets on touch screens.

## 0.5.3

### Patch Changes

- 223e66c: Accepts @strutvane/framework 0.7: `strutvane.compat` becomes `^0.5.0 || ^0.6.0 || ^0.7.0`, so the framework 0.7 CLI loads the design. The `@strutvane/ui` peer range is unchanged.

## 0.5.2

### Patch Changes

- c9cd627: Nothing on the dashboard or in the top bar is clipped in a 1024 px window. A stat value used a viewport-sized font in a card that hides overflow, so "$32,256.78" was cut to "32,256.7". It now scales with its card (`clamp(1.125rem, 16cqi, 2.25rem)`, each widget card is an inline-size container) and stays on one line. A widget's period select no longer wraps its label onto two lines. The "Search and commands" pill drops its `Ctrl K` hint when it is narrower than 20rem, instead of cutting it off (#12).

## 0.5.1

### Patch Changes

- f2706d2: Accepts `@strutvane/ui` 0.6 and the 0.6 core train. The `@strutvane/ui` peer range is now `^0.5.2 || ^0.6.0` and `strutvane.compat` is `^0.5.0 || ^0.6.0`, so the design installs next to ui 0.6 and framework 0.6 and the 0.6 CLI loads it. No code change: the 0.5 train keeps working as before.

## 0.5.0

### Minor Changes

- 0627d8f: The first release of Strata, the official Strutvane design: bold, clear and clean.
  
  - A warm cream ground with a faint dot grid, paper sheets with 2 px ink outlines and hard offset slab shadows, pill-shaped controls, Bricolage Grotesque headings with Inter text and Geist Mono labels, one orange accent that follows `--brand-hue`, and six pastel category colours. Light and an "ink paper" dark theme.
  - Implements the `@strutvane/ui` 0.5.2 Design contract and passes `designConformance()`: WCAG AA contrast in both themes at all 24 brand hues (plus Strata's own pairs), no hard-coded colours, axe with 0 violations, no horizontal scroll at 375 px. Styles every ui 0.5 part, including add-on screens, dashboards and many-to-many links.
  - Springy, exact motion (`STRATA_MOTION`, 19 keyframes) that switches off completely under `prefers-reduced-motion`. Data screens never move on hover. Link cards lean toward a fine pointer (`createStrata({ tilt: false })` turns it off).
  - An opt-in "blocks" physics flourish beside the sign-in card (`createStrata({ flourish: 'blocks' })`, loaded lazily, decorative), also exported as `@strutvane/design-strata/flourish` for the docs landing.
  - Self-hosted OFL fonts through `@strutvane/design-strata/fonts.css` with metric-matched local fallbacks; `strata.css` for strict CSPs; `tokens.css` with every token as a `--strata-*` property for pages outside the admin.
  
  Requires `@strutvane/ui` `^0.5.2` and React 19.2.

### Patch Changes

- ebb886d: Design pass: a calmer, more professional Strata in both themes.
  
  - Slabs rank what floats: 3 px controls, 4 px page surfaces (cards, tables, forms, the top bar), 6 px the account card, 8 px dialogs and the drawer (`--strata-elev-*`).
  - Dark mode draws outlines and slabs in one stone tone, so sheets read as crisp solid objects; the current sidebar page and the palette's chosen row use a muted fill instead of a glaring cream or butter bar.
  - Disabled buttons and the filter bar are quiet solid shapes, not dashed boxes; small-caps labels share one tracking token; the result count is set in the text face.
  - Tables hide their duplicate caption visually, mute row actions and put the actions column at the end edge.
  - The page header puts the back button beside the breadcrumbs, so every title starts on the content edge.
  - Styles the hooks `@strutvane/ui` 0.5.2 adds: numeric columns right-aligned with tabular figures (in lists) and tabular figures on records, enum values as Strata badges (a hairline in tables), long cell values ending in an ellipsis, a sticky list header inside a window-bounded viewport from 48 rem, the drawer's 44 px close button, and the select's chosen value ending in an ellipsis. The page itself (scrollbar, overscroll) follows Strata's theme through ui.
  - Ships its own `Tooltip` skin (spec §8.11): an ink slip with paper text that rises 6 px into place, still under reduced motion and visible under forced colours.
  - Needs `@strutvane/ui` 0.5.2 or later (peer `^0.5.2`).
