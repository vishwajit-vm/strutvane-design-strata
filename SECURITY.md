# Security Policy

## Reporting a vulnerability

**Please do not open public issues for security problems.**

Report vulnerabilities privately through GitHub: go to the **Security** tab of this repository and choose **Report a vulnerability** (private security advisory).

We aim to:
- acknowledge your report within **48 hours**
- give an initial assessment within **5 business days**
- release a fix for high or critical issues within **14 days** where feasible, with coordinated disclosure and credit

## What is in scope

Strata is a design: React components, CSS, tokens and one optional decorative animation (the
"blocks" flourish). Relevant issues include anything that lets untrusted data break out of the
generated stylesheet (for example through the public override tokens), an inline style attribute
that defeats a strict Content Security Policy, markup that drops the accessibility wiring
`@strutvane/ui` hands to a slot, or a font or icon dependency that loads from a third-party host.
Data handling and authorization live in `@strutvane/ui` and the framework.

## Supported versions

Strata is pre-1.0 (plain 0.x releases on the core train). Once 1.0 ships, the supported-versions table and LTS policy will be published here and in the [docs](https://github.com/vishwajit-vm/strutvane/blob/main/docs/10-repositories-publishing-versioning.md).
