# Strata: the design spec (short version)

This is the working summary of Strata's look. The full, numbered spec (every value, the contrast
proof, the docs-site plan and the open questions) is the hub's
[`docs/designs/strata.md`](https://github.com/vishwajit-vm/strutvane/blob/main/docs/designs/strata.md);
where this file and that one differ, the code and its tests decide, and `NEXT.md` lists the
known differences.

## 1. Idea

**Strata** means layers. The look is stacked paper and ink:

- outlined paper cards sit on a warm cream ground with a faint dot grid;
- each card casts a hard, offset, unblurred **slab** shadow, like a sheet of card on another;
- point at something and it lifts one layer (its slab grows by the same pixels it moves); press and
  it presses flat.

It comes from the project lead's portfolio (<https://vishwajit-labs-web.vercel.app/>), turned
into a design system for business admin screens. **Personality:** confident, friendly, honest.
Thick outlines and flat colour say "this is a tool, and it is solid". Motion is springy but short,
and never gets in the way of work.

## 2. Colour

| Name | Value | Use |
|---|---|---|
| cream | `#f4efe6` | the page ground (light) |
| paper | `#fffdf8` | cards, nav, dialogs (light) |
| ink | `#15130f` | text, outlines, slabs (light); the dark page |
| ink2 | `#3b3832` | control outlines (light) |
| muted | `#625d55` | secondary text (darker than the portfolio's `#6f6a62`, for contrast) |
| orange | `#ff5b1f` | the brand: hover fill, brand mark, highlights |
| lilac, mint, sky, peach, rose, butter | `#b9a6ff` `#9fe8c8` `#9fd0ff` `#ffb59a` `#ff8fb1` `#ffe07a` | category colours, in this fixed order |

Three decisions:

1. **Ink text on orange, never white** (white on `#ff5b1f` is 3.1:1; ink is 5.98:1).
2. **The resting button is a deeper orange**, `oklch(0.62 0.17 h)`, because the contract needs
   3:1 on the card at every brand hue. It lights up to the exact `#ff5b1f` (`accentHover`) while
   it lifts.
3. **Orange words are darker than orange fills** in light (`accentText`, 5.85:1 on cream); the
   bright orange is used for words only in dark.

**Dark ("ink paper"):** ink ground, warm `#1f1c17` cards, cream text, and stone `#8f887b` (the
`input` role) for both outlines and slabs, so a sheet and its slab read as one solid object, as ink
does in light (chalk outlines over graphite slabs read as a soft glow); a lifted element's slab
turns orange. No large bright areas in dark: bands shrink to 6 px, and the current sidebar page
and the palette's chosen row take a muted fill instead of cream or butter.

**Rules:** colour literals live only in `src/tokens.ts`. Strata's extra colours (outline, slab,
pastels, hover fill, on-pastel text) are `--strata-*` variables that point at roles
(`--strata-outline: var(--sv-fg)`, `--strata-lilac: var(--sv-chart-2)`), so the contrast check and
dark mode reach every colour on screen. `test/tokens.test.ts` checks every pair at all 24 hues.

## 3. Type

| Family | Use |
|---|---|
| **Bricolage Grotesque** (variable, 800/750/700) | headings, the page title, buttons, stat values, the brand |
| **Inter** (variable) | body text, cells, inputs, labels |
| **Geist Mono** | eyebrows (11 px, 0.14em, uppercase), table headers, breadcrumbs, ids, amounts, badges, key hints |

All three are SIL OFL 1.1, self-hosted through `fonts.css`, with metric-matched local fallbacks so
nothing shifts while they load. Steps: page title `clamp(1.625rem, …, 2.125rem)` 800 at -0.03em;
`h2` 1.375rem 750; `h3` 1.0625rem 700; body 0.875rem; small 0.75rem; label 0.8125rem 600. The
display steps (`strata-display-xl`, `-l`) are for the sign-in hero and the docs only. An app's
`--font-sans` override changes body text; headings stay Bricolage.

## 4. Shape, space and layers

- **Radii** follow `--radius` (22 px): 8.25 / 11 / 22 px. **Pills** (`--strata-pill`, `--radius`
  × 45) for buttons, nav links, chips, badges, pagination and the top bar; a square brand
  (`--radius: 0`) gets square buttons.
- **Borders:** 2 px ink outline on cards, buttons, top bar, popovers, toasts, chips, badges and
  the sidebar edge; 2 px `--sv-input` on controls; 2.5 px on dialogs and the auth card; 1 px
  `--sv-border` rules between table rows.
- **Slabs, by role** (`--strata-elev-*`, design pass 2026-12-27): 2 px chips, 3 px controls,
  4 px page surfaces (`elev-surface`: cards, tables, forms, record details, the top bar, link
  tiles, popovers), 6 px the account card (`elev-raised`), 8 px dialogs and the drawer
  (`elev-overlay`). A lifted tile moves 2 px and its slab grows to 6 px (`elev-surface-lift`).
  When every sheet had a 6 px slab the page shouted at one volume; slabs now rank what floats.
- **Small caps:** eyebrows, breadcrumbs, table headers, record labels and palette groups share one
  rule (`CAPS_LABEL`: mono 11 px bold uppercase) and one tracking token, `--strata-track-caps`
  (0.1em).
- **Sizes:** 36 px controls, 44 px rows, a 4 px spacing unit, all following `--density`; a 264 px
  sidebar. Card padding 20 px (24 px from 1024 px); gutters 16 / 24 / 32 px.
- **Account popups** (ui 0.6.1+: workspace switcher, user menu): content-sized between 16 and
  24 rem, never wider than the screen less 32 px; the workspaces are a vertical list that scrolls
  on its own under the search box, and the user menu is the identity block above a column of
  36 px rows (44 px on touch). A popover's generic hover row applies only to its bare `<div>`
  children (the column picker), never to a part ui names (design-strata#31).
- **Layers:** sticky 10, top bar 20, drawer 40 over a 39 scrim, dialog 50, popover 60, toasts 70,
  skip link 80.
- **Breakpoints:** below 1024 px the sidebar is a drawer and the top bar full width; from 1024 px
  it floats as a pill 12 px from the top; the main column caps at 1440 px.

## 5. Motion

Tokens (`STRATA_MOTION`): 80 / 150 / 200 / 250 / 320 / 400 / 600 / 900 ms; easings spring
`cubic-bezier(.3, 1.6, .5, 1)`, bounce `(.3, 1.8, .5, 1)`, modal `(.3, 1.4, .5, 1)`, out
`(.2, .9, .2, 1)`. Keyframes are the portfolio's, renamed `strata-*`.

| Where | Motion |
|---|---|
| Buttons | hover: lift 2 px up-left, slab 3 → 5 px; press: sink 2 px, slab 0; 150 ms |
| Ghost buttons, nav links, tabs | butter fill; nudge 1–2 px |
| Link cards (home, docs) | lift 2 px, slab 4 → 6 px, arrow slides; optional pointer tilt up to 6° |
| Chips | hop and tilt -3°, take their pastel, 250 ms bounce; × rotates 90° |
| Brand mark | one 360° spin, 600 ms spring |
| Popovers / dialogs / toasts | pop in 200 ms / spring in 400 ms / slide in 400 ms |
| Tooltips | rise 6 px and fade in, 200 ms |
| Drawer | slide in 320 ms |
| Form error | one 350 ms shake |
| Dashboard widgets | rise 320 ms, staggered 40 ms, first six only |
| Loading | spinner 1 s, skeleton pulse 1.4 s |

**Never on data screens:** tables, forms, widgets and lists don't move on hover. **Reduced
motion:** every animation and transition under the root is off and nothing travels; the flourish
stands still and tilt is not attached.

## 6. Components (what each looks like)

- **Sidebar:** paper with an ink rule; the spinning brand mark and app name; mono eyebrow group
  labels; pill links that take butter on hover; the current page is an inverted ink pill with a
  small slab (in dark a muted pill with the stone outline: a cream bar outshone everything).
- **Top bar:** a floating outlined pill with a slab; the search trigger is a cream field with a
  `Ctrl K` hint.
- **Page header:** a quiet top line with the back button, a hairline and the mono breadcrumbs,
  then the Bricolage title and its actions (wrapping below on phones). Every title starts on the
  content edge; the back button no longer sits before it.
- **Buttons:** primary orange with ink text, secondary paper, ghost (no outline, no slab), danger.
  A busy button shows a spinner. A **disabled** button of any variant is pressed flat (no slab),
  muted (`surface-muted` fill, `fg-muted` text, 4.5:1) with a hairline `border` outline, instead of
  the spec's 55 % opacity, which turned the primary orange into a washed-out pink (and a muddy
  brown in dark). Not dashed: dashes read as a placeholder, and the sign-in button (disabled until
  both fields are filled) looked unfinished.
- **Inputs:** cream fields with an ink2 outline; focus adds the ring, an orange slab and a 1 px
  lift; errors turn the outline and slab red. Checkboxes are rounded squares (radius capped at
  6 px, so a large `--radius` never makes them look like radios), fill with ink and pop a tick.
  Autofilled fields take the accent tint with ink text in both themes.
- **Select popup:** where the browser supports the customizable select (Chromium 135+), the
  popup is a Strata sheet: paper, ink outline, 4 px slab, options as pills that take butter on
  hover and keyboard focus, the chosen one bold with a check, the chevron turning while open.
  Elsewhere the native popup stays, themed only by `color-scheme` and `accent-color`.
- **Tables:** one outlined sheet; mono uppercase sticky header with a 2 px rule; hairlines between
  rows; a quiet `surface-muted` hover (the spec's `surface-subtle` was 1.02:1 on paper, invisible);
  selection is an accent tint with a 3 px bar. Sortable columns show a faint ↕ until sorted. A
  table wider than its card scrolls inside it, with a 4 px ink edge on the side that has more.
  The caption is for screen readers only (the heading above says the same); row actions are muted
  and sit at the end edge. Numeric columns (integer, decimal, money, percent, …) right-align with
  tabular figures, header included; enum values are hairline badges; long values end in an
  ellipsis at 28 rem (the full text on hover and for screen readers); and from 48 rem the list is
  a viewport bounded to the window, so its header stays in sight while the rows scroll.
- **Filter bar:** a quiet tray (subtle fill, hairline frame), never a dashed box; the result count
  is a sentence in the text face.
- **Badges:** mono uppercase pills with a dot and a word (never colour alone).
- **Cards and widgets:** paper sheets with a 4 px slab; dashboard widgets carry the pastel bands in
  order (a header fill in light, a 6 px band in dark); stat values in Bricolage with tabular
  numbers, the change as a pill with an arrow and a signed number.
- **Dialogs:** a thick sheet with the 8 px slab over a scrim; the command palette has a 48 px
  input and butter-highlighted options (muted in dark).
- **Tooltips:** Strata's own skin: an ink slip with paper text (cream with ink in dark), Inter
  600 13 px, 8 px below the control; it rises 6 px into place over 200 ms only where motion is
  welcome, and gains a real border under forced colours.
- **Drawer close:** on phones and tablets the open drawer starts with a 44 px close button at its
  top end (the drawer covers the menu button); hidden from 1024 px.
- **Records:** numeric values keep tabular figures; enum values are full ink badges.
- **Page ground:** the document itself takes the theme (cream or ink ground, the matching
  scrollbar), set by ui from Strata's tokens; Strata never styles `html`.
- **Sign-in:** the brand and app name above a thick paper card with a 6 px slab. With
  `flourish: 'blocks'` and a wide screen, a hero column: a big headline with an animated squiggle
  and six pastel physics blocks.
- **Empty and error states:** layered illustrations (three pastel sheets with an empty tray, a
  torn 404 sheet, an orange padlock or a cracked sheet on top), then the message.

## 7. Clean rules: what Strata never does in a business admin

1. No physics, tilt, rotation or bouncing on data screens.
2. Rotation only on chips (-3°), close buttons (90°) and the brand mark.
3. At most one squiggle per screen, only on the sign-in hero and the docs landing.
4. One primary (orange) button per action area.
5. No pastel fills on large areas in dark mode.
6. At most three pinging dots on a screen.
7. No marquee, wave, bob or emoji in the admin.
8. Data first: outlines frame the table, not every cell.
9. No blur, no glare; depth comes only from slabs.
10. User-triggered motion ≤ 200 ms, except dialogs and toasts (400 ms, interruptible).

## 8. Accessibility

WCAG 2.2 AA: contrast in both themes at all 24 hues (the kit's pairs and Strata's own), a 2.5 px
ring with a 2 px offset on every focusable thing, 24 px minimum targets, status never by colour
alone, reduced motion honoured, no horizontal scroll at 375 px, `scroll-padding-top` so the
floating top bar never hides a focused element.

## 9. Adapting to the reader

- **Widths:** 320 px (tighter padding, the theme label kept for screen readers only), phones up to
  640 px (filter bar as label/control pairs, full-width dialog buttons), the drawer below 1024 px,
  two home tiles across on tablets, the floating top bar from 1024 px, the main column capped at
  1440 px. Safe-area insets on the page, drawer, dialogs and toasts.
- **Touch:** on a coarse pointer, controls, nav links, tabs, menu rows and palette options are at
  least 44 px tall.
- **Forced colours (Windows High Contrast):** slabs vanish, so the current page, selected rows,
  chosen options and checkboxes use system colours (`Highlight`, `CanvasText`); focus uses
  `Highlight`. System colour keywords follow the user's scheme and are not colour literals.
- **More contrast:** hairlines take the control outline, muted text turns ink, the dot grid goes.
- **Right to left:** logical properties throughout; back arrows, the home tiles' arrow, the
  drawer's slide, the nav nudge and the selected-row bar mirror under `:dir(rtl)`.
- **Print:** no shell, toolbars, chips or actions; ink on white whichever theme is on; no slabs;
  tables wrap and repeat their header.
