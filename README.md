# Strata: `@strutvane/design-strata`

[![npm](https://img.shields.io/npm/v/@strutvane/design-strata)](https://www.npmjs.com/package/@strutvane/design-strata)

**npm:** [`@strutvane/design-strata`](https://www.npmjs.com/package/@strutvane/design-strata) · **Changelog:** [CHANGELOG.md](CHANGELOG.md) · **Docs:** [strutvane-docs.vercel.app](https://strutvane-docs.vercel.app/)

**Bold, clear and clean.** Strata is the official design of
[Strutvane](https://github.com/vishwajit-vm/strutvane): a warm cream ground, paper sheets with
2 px ink outlines and hard offset slab shadows, pill-shaped controls, confident Bricolage
Grotesque headings, one orange accent that follows your brand hue, and six pastel category
colours. Layered paper and ink: every surface reads as a sheet lifted off the one below.

It implements the [`@strutvane/ui`](https://github.com/vishwajit-vm/strutvane-ui) Design contract
(`defineDesign()`) and passes `designConformance()`: every slot, WCAG AA contrast in both themes at
every brand hue, no hard-coded colours, axe with 0 violations on the reference screens, and no
horizontal scroll at 375 px.

> **Status:** 0.5.x on the core train, for `@strutvane/ui` 0.5.2+ and `@strutvane/framework` 0.5 to 0.8
> (`strutvane.compat`: `^0.5.0 || ^0.6.0 || ^0.7.0 || ^0.8.0`).
> Plain 0.x versions (0.5.0, 0.5.1, ...); a minor bump can break before 1.0. Crisp stays the
> installer's default until ADR-0024 (hub RFC-0028) makes Strata the default.

## Install

```bash
npm install @strutvane/design-strata
```

Peer dependencies: `@strutvane/ui@^0.5.2 || ^0.6.0` and `react@^19.2.0`. Node 24.3 or later. ESM only.
Strata needs ui 0.5.2 or later: it styles the list, tooltip and drawer hooks that version adds to
the Design contract, and ships its own `Tooltip` skin.

## Use

```tsx
import '@strutvane/design-strata/fonts.css' // Bricolage Grotesque, Inter, Geist Mono (optional)
import { DesignProvider } from '@strutvane/ui/design'
import { StrutvaneApp } from '@strutvane/ui/react'
import { strata } from '@strutvane/design-strata'

export function Admin({ nonce }: { nonce: string }) {
  return (
    <DesignProvider design={strata} nonce={nonce}>
      <StrutvaneApp apiUrl="/api" appName="Northwind Ops" />
    </DesignProvider>
  )
}
```

`<DesignProvider>` injects Strata's stylesheet into one `<style nonce>` (pass your request's CSP
nonce). With a strict CSP and no nonce, serve the stylesheet as a file and turn injection off:

```tsx
import '@strutvane/design-strata/strata.css' // or <link rel="stylesheet" href="…/strata.css">

<DesignProvider design={strata} injectStyles={false}>…</DesignProvider>
```

Strata's components never write inline `style` attributes, so `style-src 'self'` (plus the nonce,
if you inject) is enough. Pointer tilt and the flourish write CSS variables through the CSSOM
(`element.style.setProperty`), which a strict CSP allows. The fonts are served from your own
origin by your bundler, so `font-src 'self'` is enough. Add `THEME_SCRIPT` and its
`THEME_SCRIPT_HASH` from `@strutvane/ui/design` to avoid a light flash for dark-mode users.

## Options: `createStrata()`

```ts
import IconTruckDelivery from '@tabler/icons-react/icons/IconTruckDelivery'
import { createStrata } from '@strutvane/design-strata'

export const design = createStrata({
  icons: { 'truck-delivery': IconTruckDelivery }, // extra Tabler icons by name
  flourish: 'blocks', // physics blocks beside the sign-in card (default 'none')
  tilt: true, // link cards lean toward a fine pointer (default true)
})
```

| Option | Default | What it does |
|---|---|---|
| `icons` | none | Adds Tabler icons by name to the ~100 built in (`STRATA_ICON_NAMES`). An unknown name draws nothing; labels always carry the meaning. |
| `flourish` | `'none'` | `'blocks'` shows six pastel blocks lettered S T R A T A beside the sign-in card on screens at least 1024 px wide. They fall, tumble and can be thrown; a double-click tidies them. Loaded lazily after the form, decorative (`aria-hidden`), paused off screen and in hidden tabs, still under reduced motion. Never on data screens. |
| `tilt` | `true` | Home-page section cards lean up to 6° toward a mouse or pen. Never on touch, under reduced motion, or on tables, forms, dialogs and widgets. |

`createStrata` fails closed: unknown keys, a non-boolean `tilt`, a `flourish` other than `'none'`
or `'blocks'`, and unusable icons each become a line of a thrown `StrataOptionsError`.

## Brand it: the override tokens

Four public tokens rebrand Strata (and any other Strutvane design). Set them in your own
`resources/ui/theme.css`, or pass them to `<DesignProvider overrides>`:

| Token | Strata default | What it changes |
|---|---|---|
| `--brand-hue` | `38` (the portfolio orange) | The whole accent family: primary buttons, links, the brand mark, highlights, chart series 1 |
| `--font-sans` | `'Inter Variable', …, sans-serif` | Body text only: headings stay Bricolage Grotesque (the contract has no display-font slot yet) |
| `--radius` | `22px` | Corners: 8.25 / 11 / 22 px for small, control and card radii; pills stay round |
| `--density` | `1` | Control height (36 px), row height (44 px) and spacing |

Strata's defaults sit at zero specificity, so your values always win. Every hue keeps AA contrast:
the tests check all 24 hues in 15° steps.

**Why the primary button is a slightly deeper orange at rest.** The contract needs the accent at
3:1 against the card at every hue, and the portfolio's `#ff5b1f` fails that at teal hues. So a
primary button rests at `oklch(0.62 0.17 h)` (`#d8582e` at hue 38) and lights up to the exact
`#ff5b1f` while it lifts. Text on orange is always ink (white on `#ff5b1f` is only 3.1:1).

## Motion

Every duration and easing is a token (`STRATA_MOTION`, and `--strata-dur-*` / `--strata-ease-*`
in the stylesheet), so apps can animate their own pages in step:

```ts
import { STRATA_MOTION } from '@strutvane/design-strata'
element.animate(frames, { duration: STRATA_MOTION.duration.enter, easing: STRATA_MOTION.easing.out })
```

Buttons lift 2 px up-left on hover while their slab grows, and sink flat on press; chips hop and
take a pastel; dialogs spring in; the brand mark spins once. Tables, forms and widgets never move
on hover. Under `prefers-reduced-motion: reduce` every animation and transition under the design
root switches off and nothing travels: hover still changes fills and slabs.

## Outside the admin: `tokens.css` and the flourish

`@strutvane/design-strata/tokens.css` declares every Strata token as a plain `--strata-*`
property on `:root` (light) and `:root[data-theme='dark']` (dark): colours, slabs, sizes, font
stacks with their fallback faces, and motion. The docs site maps its theme onto it. The blocks
flourish has its own entry:

```tsx
import '@strutvane/design-strata/tokens.css'
import { Blocks, FLOURISH_CSS } from '@strutvane/design-strata/flourish'

<Blocks tidyLabel="Tidy up" /> // a real, labelled button tidies the blocks
```

## Exports

| Export | What |
|---|---|
| `strata` | The design, ready for `<DesignProvider design={strata}>` |
| `createStrata(options)`, `StrataOptions`, `StrataOptionsError`, `strataOptionProblems` | The same design with options |
| `strataLight`, `strataDark`, `strataScale`, `strataChartPalette`, `STRATA_DEFAULTS` | The tokens, for charts and custom screens |
| `STRATA_FONTS`, `STRATA_DISPLAY_FONT` | Font stacks and the fallback faces |
| `STRATA_MOTION` | Durations (ms) and easings |
| `STRATA_ICONS`, `STRATA_ICON_NAMES`, `StrataIconComponent`, `StrataIconProps` | The built-in icons |
| `BrandMark`, `EmptyArt`, `NotFoundArt`, `ForbiddenArt`, `ErrorArt` | The brand mark and the layered illustrations |
| `usePointerTilt`, `MAX_TILT_DEG` | Pointer tilt for your own link cards (class `strata-card-link`) |
| `STRATA_STYLESHEET` | Strata's rules (without the token blocks `@strutvane/ui` adds) |
| `@strutvane/design-strata/flourish` | `Blocks`, `BlocksProps`, `FLOURISH_CSS` |
| `@strutvane/design-strata/strata.css` | The full generated stylesheet as a file |
| `@strutvane/design-strata/fonts.css` | The `@fontsource` imports |
| `@strutvane/design-strata/tokens.css` | Every token as a `--strata-*` property |

## What it looks like

The full visual spec (idea, palette, scales, components, motion, do and don't) is
[DESIGN.md](DESIGN.md), and in full detail the hub's `docs/designs/strata.md`.

**Screenshots (planned):** the reference screens (sign-in with and without the flourish, list,
form with errors, record, home, dashboard, command palette) at 1440 px and 375 px, light and dark,
will be captured in a browser and added under `docs/screenshots/` before 1.0, with the same
reference app the conformance suite renders. They are not in 0.5.0: this release was checked by
the automated suite (axe, contrast, overflow) only, not yet by eye in a browser.

## Development

```bash
npm install
npm run ci   # biome → tsc → vitest with coverage (designConformance included) → tsdown → CSS files
```

`scripts/font-metrics.mjs` recomputes the fallback-face numbers from the installed font files.
See [CONTRIBUTING.md](CONTRIBUTING.md). Security reports: [SECURITY.md](SECURITY.md).

## The Strutvane ecosystem

| Package | Role |
|---|---|
| [`@strutvane/framework`](https://github.com/vishwajit-vm/strutvane-framework) | Backend, ORM, migrations, CRUD API, `node strut` |
| [`@strutvane/auth`](https://github.com/vishwajit-vm/strutvane-auth) | Sign-in, tokens, 2FA, teams |
| [`@strutvane/ui`](https://github.com/vishwajit-vm/strutvane-ui) | Admin behaviour: auto CRUD screens, sidebar, palette, shortcuts |
| **`@strutvane/design-strata`** | **The official look (this package)** |
| [`@strutvane/design-crisp`](https://github.com/vishwajit-vm/strutvane-design-crisp) | Quiet and dense, for data-heavy back offices |
| [`@strutvane/design-vivid`](https://github.com/vishwajit-vm/strutvane-design-vivid) | Colourful, roomier dashboards |
| [`create-strutvane`](https://github.com/vishwajit-vm/create-strutvane) | The installer |

Docs: https://strutvane-docs.vercel.app/ · Hub (blueprint, decisions, roadmap): https://github.com/vishwajit-vm/strutvane

## Author

Strutvane is created and maintained by **Vishwajit Mall** — [@vishwajitvm](https://github.com/vishwajitvm) · vishwajitmall50@gmail.com

Trademarks: see [TRADEMARKS.md](TRADEMARKS.md).

## Licence

[MIT](LICENSE) © Vishwajit Mall. Fonts: Bricolage Grotesque, Inter and Geist Mono under the
SIL Open Font License 1.1 (their licence texts ship in the `@fontsource` packages; when your build
copies the font files into your app, keep those notices with them, for example in your app's
third-party licences page). Icons: Tabler Icons, MIT.
