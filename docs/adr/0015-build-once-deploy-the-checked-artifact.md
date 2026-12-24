# 15. Build once, deploy the checked artifact

- **Status:** Accepted — supersedes parts of ADRs 0006 and 0011
- **Date:** 2026-12-23

## Context

[ADR 0006](./0006-single-gated-deploy-workflow.md) gated `deploy` on `checks`,
but `deploy` then installed and built everything again: what was published was
never what was checked. The build also ran every dependency's code with
`pages: write` and `id-token: write`, actions were pinned to movable tags, and
pull requests got no checks. [ADR 0011](./0011-pnpm-with-linked-ui-sibling.md)
left `pnpm audit` to be run by hand.

## Decision

`deploy.yml` stays the one gated workflow, rearranged:

- **`checks`** audits the lockfile, builds, runs every check, and only then
  uploads `out/`. **`deploy`** publishes that artifact. It has no checkout, no
  install and no repository code, and it alone can write to Pages.
- It also runs on pull requests, which can neither upload nor deploy.
- Every job starts from `permissions: {}` and asks for what it needs; checkouts
  don't persist credentials; actions are pinned to a commit SHA with the version
  in a comment, which Dependabot updates after a 7-day cooldown.
- `pnpm audit --audit-level=high` blocks the deploy. `security.yml` repeats it
  weekly, with a gitleaks scan of the full history: on a push the action only
  scans the pushed commits.

## Alternatives rejected

- **A separate `ci.yml` for pull requests.** Rejected in ADR 0006, for the same
  reason: it duplicates the checks.
- **An audit that only warns.** Nobody reads it. Moderate findings do pass.
- **Rebuilding in `deploy` and comparing.** Twice the time to prove what reusing
  the artifact gives for free.

## Consequences

- A new high-severity advisory, or an npm registry outage, blocks deploys until
  it is dealt with, even for a content change.
- `actions/configure-pages` is gone; `deploy-pages` doesn't need it.
- The checks can only block a merge if `main` has a ruleset requiring them,
  which is a repository setting (`README.md`).
