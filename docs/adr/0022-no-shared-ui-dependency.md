# 22. No shared UI dependency

- **Status:** Accepted. Supersedes ADRs 0003, 0010 and 0012, and the `link:` dependency in ADR 0011
- **Date:** 2026-12-25

## Context

Nothing has imported `@carneirofc/ui` since the edition picker replaced its
toggle (ADR 0018). It was still a `link:` dependency, so every contributor needed
a second repository next to this one, and CI cloned that repository at a pinned
sha and installed its packages to build a site that used none of it.

## Decision

- The dependency, `DEEDLIT_REF` and the CI steps for the sibling are gone. One
  clone and `pnpm install` are enough.
- CI checks this repository out at the workspace root, not into `site/`.
- The rest of ADR 0011 stands: pnpm, the pinned version, `allowBuilds`.

## Alternatives rejected

- **Keep it for later use.** The visual systems have parted (ADR 0016), and an
  unused dependency still costs a clone, an install and third-party code in the
  job that builds what is published.

## Consequences

- Using the UI package again needs a new ADR. A published package would be the
  first choice then, not a sibling checkout.
- The `link:` that kept Dependabot from updating npm packages is gone. Those
  updates stay off until someone checks that it handles pnpm 12's lockfile.
