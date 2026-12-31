---
"@strutvane/design-strata": patch
---

Accepts `@strutvane/ui` 0.6 and the 0.6 core train. The `@strutvane/ui` peer range is now `^0.5.2 || ^0.6.0` and `strutvane.compat` is `^0.5.0 || ^0.6.0`, so the design installs next to ui 0.6 and framework 0.6 and the 0.6 CLI loads it. No code change: the 0.5 train keeps working as before.
