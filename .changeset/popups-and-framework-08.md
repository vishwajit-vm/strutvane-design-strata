---
"@strutvane/design-strata": patch
---

Accepts @strutvane/framework 0.8 and fixes the workspace switcher and user menu popups (ui 0.6.1+).

- `strutvane.compat` becomes `^0.5.0 || ^0.6.0 || ^0.7.0 || ^0.8.0`, so `node strut add` / `remove` on framework 0.8 load the design instead of stopping with `incompatible_package`, and `node strut doctor` no longer warns about the framework range (#30).
- The popover's hover-row rule (`.strata-popover>div`) now applies only to bare `<div>` rows such as the column picker's. It no longer turns the containers ui 0.6.1+ puts under a popover (`workspace-list`, `user-menu-identity`, `user-menu-items`) into one flex row, which made the workspace switcher 1,408 px wide with every workspace in one row and set the user menu's identity and items side by side (#31).
- The workspace switcher and user menu get Strata rules of their own: both panels size to their content between 16 rem and 24 rem (never wider than the screen less 32 px) instead of taking `.strata-popover`'s viewport width; the workspaces are a vertical list that scrolls under the search box; the user menu is the identity block above a column of items; menu links are rows, not underlined accent links; 44 px targets on touch screens.
