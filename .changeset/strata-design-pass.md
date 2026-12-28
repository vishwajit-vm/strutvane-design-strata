---
"@strutvane/design-strata": patch
---

Design pass: a calmer, more professional Strata in both themes.

- Slabs rank what floats: 3 px controls, 4 px page surfaces (cards, tables, forms, the top bar), 6 px the account card, 8 px dialogs and the drawer (`--strata-elev-*`).
- Dark mode draws outlines and slabs in one stone tone, so sheets read as crisp solid objects; the current sidebar page and the palette's chosen row use a muted fill instead of a glaring cream or butter bar.
- Disabled buttons and the filter bar are quiet solid shapes, not dashed boxes; small-caps labels share one tracking token; the result count is set in the text face.
- Tables hide their duplicate caption visually, mute row actions and put the actions column at the end edge.
- The page header puts the back button beside the breadcrumbs, so every title starts on the content edge.
- Styles the hooks `@strutvane/ui` 0.5.2 adds: numeric columns right-aligned with tabular figures (in lists) and tabular figures on records, enum values as Strata badges (a hairline in tables), long cell values ending in an ellipsis, a sticky list header inside a window-bounded viewport from 48 rem, the drawer's 44 px close button, and the select's chosen value ending in an ellipsis. The page itself (scrollbar, overscroll) follows Strata's theme through ui.
- Ships its own `Tooltip` skin (spec §8.11): an ink slip with paper text that rises 6 px into place, still under reduced motion and visible under forced colours.
- Needs `@strutvane/ui` 0.5.2 or later (peer `^0.5.2`).
