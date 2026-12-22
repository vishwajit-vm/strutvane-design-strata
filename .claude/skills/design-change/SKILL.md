---
name: design-change
description: Playbook for changing Strata's look (tokens, motion, a slot, the stylesheet, an illustration, an icon or the flourish). Use before touching src/tokens.ts, src/motion.ts, src/styles/, src/shell/, src/skins/, src/illustrations.tsx or src/flourish/.
---

# Changing Strata

1. **Read DESIGN.md first** (and the hub spec `docs/designs/strata.md` for the detail). A change that conflicts with the idea (§1) or the clean rules updates the spec in the same change.
2. **Colours:** add or change them only in `src/tokens.ts`, in BOTH themes. Accent roles stay `oklch(L C var(--brand-hue))`. Add a row to `STRATA_PAIRS` in `test/tokens.test.ts` for any new pair Strata draws; it checks all 24 hues.
3. **Extra colours** (outline, slab, pastels): a `--strata-*` variable in `src/styles/base.ts` that points at a role, never a literal.
4. **Stylesheet:** scope every rule with `R` (`[data-sv-design="strata"]`); widths above 375 px only inside `min()`/`clamp()`; no `@import` or `url()`; `!important` only in the reduced-motion block.
5. **Motion:** durations and easings from `--strata-dur-*` / `--strata-ease-*`; new keyframes in `src/motion.ts`; new hover travel listed in `MOVING` (`src/styles/motion.ts`). Never on tables, forms, widgets or lists.
6. **Slots:** spread the prop bags, place the ids, keep native elements. Never add a `style` prop; write CSS variables through a ref with `style.setProperty`.
7. **Icons:** add the Tabler name and its deep import to `src/icons.ts`.
8. **Tests:** the unit test, then `npm run ci` (conformance renders every reference screen with axe). Look at the change in a browser at 1440 and 375 px, light and dark, and with reduced motion on.
9. Add a changeset (`minor` for a visible change before 1.0) and update DESIGN.md or the README.
