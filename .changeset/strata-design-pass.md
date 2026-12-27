---
"@strutvane/design-strata": patch
---

Design pass: a calmer, more professional Strata in both themes.

- Slabs rank what floats: 3 px controls, 4 px page surfaces (cards, tables, forms, the top bar), 6 px the account card, 8 px dialogs and the drawer (`--strata-elev-*`).
- Dark mode draws outlines and slabs in one stone tone, so sheets read as crisp solid objects; the current sidebar page and the palette's chosen row use a muted fill instead of a glaring cream or butter bar.
- Disabled buttons and the filter bar are quiet solid shapes, not dashed boxes; small-caps labels share one tracking token; the result count is set in the text face.
- Tables hide their duplicate caption visually, mute row actions and put the actions column at the end edge.
- The page header puts the back button beside the breadcrumbs, so every title starts on the content edge.
- Styles the hooks `@strutvane/ui` 0.5.2 adds (numeric columns, enum badges, cell truncation, the tooltip bubble, a sticky list header, the drawer close button, the select's chosen value), all inert on ui 0.5.1.
