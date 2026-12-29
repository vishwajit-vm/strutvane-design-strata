# Threat model: `@strutvane/design-strata`

Written 2026-12-30 for release-readiness gate R3 (hub `docs/19-production-readiness.md`). It covers
the 0.5 line. This file is not published (the tarball holds `dist`, README, DESIGN, CHANGELOG and
LICENSE only).

## 1. What Strata is, and what it is not

Strata is a design for `@strutvane/ui`: React components, one CSS stylesheet held as a string,
design tokens, three self-hosted font families and one optional decorative animation (the
"blocks" flourish). It has no server code, reads no environment variable, makes no network call,
stores nothing and handles no user data or authorization: data, sessions and permissions live in
`@strutvane/ui` and the framework. So the attack surface is small, and every part of it is about
what reaches the browser.

## 2. Assets

- **The admin page's integrity**: nothing Strata draws may let a value become markup, script or
  a stylesheet rule that escapes Strata's scope.
- **A strict Content Security Policy keeps working** with Strata (decision 119): no inline
  `style` attribute in markup, no `<style>` of Strata's own, no inline script, no `eval`.
- **No third-party requests**: fonts, icons and the flourish come from the app's own bundle.
- **Sign-in always works**: the decoration beside the sign-in card can never break the form.

## 3. Who could supply hostile input, and through what

| Entry point | Who sets it | Trust |
|---|---|---|
| `createStrata({ icons, flourish, tilt })` | the app developer, in code | trusted author, but typos and wrong types happen |
| Public overrides `brandHue`, `fontSans`, `radius`, `density` on `<DesignProvider overrides>` | the app; some apps fill these from a tenant or user setting | **untrusted** when they come from a tenant setting |
| `<Blocks letters>` | the app or the docs site | treat as untrusted text |
| Labels, record values and messages inside slots | `@strutvane/ui`, from API data | untrusted; Strata renders them as React text only |

## 4. Threats, mitigations and the tests that prove them

| # | Threat | Mitigation | Evidence |
|---|---|---|---|
| T1 | **CSS injection through the public overrides** (a tenant sets `fontSans` to `x; } body { … }` or `</style><script>`, `brandHue` to a string, `radius` to `url(//evil)`) | Strata never builds a style string from an override: the stylesheet reads `var(--brand-hue)` and friends, and `@strutvane/ui` checks each override (`overrideProblems`: `brandHue` a number 0–360, `density` 0.5–2, `radius` a length, `fontSans` without `; { } < > @ \`, comments or `url()`) and drops a value that fails before it reaches the `<style>` | [test/fuzz.test.tsx](../test/fuzz.test.tsx) "hostile overrides never break out of Strata's stylesheet" renders Strata with hostile overrides and asserts the injected `<style>` never gains `<`, `@import`, `url(` or the raw hostile text; [test/screens.test.tsx](../test/screens.test.tsx) renders every override |
| T2 | **Bad `createStrata` options** draw something unexpected, or a crafted object (getters, `__proto__` keys, a non-component icon) gets past the check | Options are copied once and checked on the copy (no getter can answer the check one thing and the build another); unknown keys, a non-boolean `tilt`, a `flourish` other than `'none'` / `'blocks'`, an icon name that is not a plain Tabler name, or an icon that is not a component all throw `StrataOptionsError` listing every problem (fails closed) | [test/fuzz.test.tsx](../test/fuzz.test.tsx) (2,000 seeded cases per property: the check never throws; `createStrata` throws `StrataOptionsError` exactly when the check finds a problem; icon names and flourish values accepted only when valid); [test/design.test.tsx](../test/design.test.tsx) |
| T3 | **Markup injection through text** (flourish letters, labels) | Everything is rendered as React text; no `dangerouslySetInnerHTML`, no `innerHTML` in `src/` | [test/fuzz.test.tsx](../test/fuzz.test.tsx) "any string draws 1–12 blocks of plain text, never markup"; [test/csp.test.tsx](../test/csp.test.tsx) source scan |
| T4 | **CSP breakage** (needing `style-src 'unsafe-inline'` or `script-src 'unsafe-eval'`) | Styles reach the page only through the one `<style nonce>` that `<DesignProvider>` injects, or the static `strata.css` file; no inline `style` attribute in markup. The flourish and tilt move elements by writing `element.style.transform` through refs: CSSOM writes are not inline style attributes and are allowed under a `style-src` without `'unsafe-inline'`. No inline script, no `eval`, no `new Function` | [test/csp.test.tsx](../test/csp.test.tsx) (source scan + the nonce is carried); [test/readiness.test.tsx](../test/readiness.test.tsx) R9 scan refuses `eval(` and `new Function(` |
| T5 | **Third-party requests** (a font CDN, a remote icon, a network call from the flourish) that leak who uses the admin or let a CDN serve script | Fonts are `@fontsource` packages imported by `fonts.css` (served by the app, `font-src 'self'`); icons are bundled `@tabler/icons-react` components; the admin stylesheet has no `@import` or `url()`; no `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` or `sendBeacon` in `src/` | [test/fonts.test.ts](../test/fonts.test.ts) "imports the self-hosted fontsource packages only (no remote URL)"; [test/stylesheet.test.ts](../test/stylesheet.test.ts) (no `@import` or `url()`); [test/readiness.test.tsx](../test/readiness.test.tsx) R9 network scan |
| T6 | **The opt-in flourish chunk** loads code from elsewhere, or a failed load breaks sign-in | It is the one dynamic import in `src/` (`import('../flourish/blocks.tsx')`), a chunk of the app's own bundle, loaded only with `flourish: 'blocks'` on a wide screen; a failed load resolves to an empty decoration and an error while rendering stays inside `DecorationBoundary` | [test/readiness.test.tsx](../test/readiness.test.tsx) "the only dynamic import is the flourish chunk"; [test/flourish.test.tsx](../test/flourish.test.tsx) (lazy load, failed load, thrown error) |
| T7 | **Style leaking across designs or onto the host page** | Every rule is scoped to `[data-sv-design="strata"]`; Strata never styles `:root` or `html` | [test/stylesheet.test.ts](../test/stylesheet.test.ts), [test/polish.test.ts](../test/polish.test.ts) |
| T8 | **Supply chain** (a compromised dependency or install script) | Runtime dependencies are only the fontsource packages and `@tabler/icons-react`; peers `react` and `@strutvane/ui`; the synced `.npmrc` (`strict-allow-scripts`, `min-release-age`, `allow-git=none`); CI `npm audit --omit=dev --audit-level=high` and TruffleHog; releases through npm trusted publishing with provenance | CI `security (audit, secrets)`; [RELEASE-READINESS.md](../RELEASE-READINESS.md) R5, R8 |

## 5. Out of scope

- Validating overrides is `@strutvane/ui`'s job (T1 tests the result with Strata, not ui's
  validator in isolation; ui's own suite covers that).
- Data, sessions, CSRF, authorization and tenancy: `@strutvane/ui`, `@strutvane/auth` and the
  framework.
- Denial of service by an app that passes enormous options: the app author controls them.

## 6. Parsers and validators fuzzed

| Function | Input | Fuzz test |
|---|---|---|
| `strataOptionProblems` / `createStrata` | any JS value as options | [test/fuzz.test.tsx](../test/fuzz.test.tsx) `fuzz: createStrata options` |
| icon-name check (inside `strataOptionProblems`) | any string | same file, "an icon name is accepted only when it is a plain Tabler name" |
| `lettersOf` (inside `<Blocks>`) | any string | same file, `fuzz: the flourish letters` |
| overrides with Strata in `<DesignProvider>` | hostile values for all four overrides | same file, `fuzz: hostile overrides…` |

Strata parses nothing else: `kebab` and `standalone` in `src/tokens-css.ts` run only on Strata's
own constants at build time. The fuzz uses a seeded PRNG (no property-testing dependency), so each
failure names a replayable seed. On 2026-12-30 the icon-name fuzz was checked to fail when the
validator's end anchor (`$`) was removed (seed 1 found `a=constructor__proto__`), then the
validator was restored.
