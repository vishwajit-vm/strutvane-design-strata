---
'@strutvane/design-strata': patch
---

Nothing on the dashboard or in the top bar is clipped in a 1024 px window. A stat value used a viewport-sized font in a card that hides overflow, so "$32,256.78" was cut to "32,256.7". It now scales with its card (`clamp(1.125rem, 16cqi, 2.25rem)`, each widget card is an inline-size container) and stays on one line. A widget's period select no longer wraps its label onto two lines. The "Search and commands" pill drops its `Ctrl K` hint when it is narrower than 20rem, instead of cutting it off (#12).
