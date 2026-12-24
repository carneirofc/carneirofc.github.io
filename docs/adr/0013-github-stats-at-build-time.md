# 13. GitHub stats are fetched at build time

- **Status:** Accepted — supersedes ADR 0009
- **Date:** 2026-12-23

## Context

[ADR 0009](./0009-tanstack-query-for-github-stats.md) had every visitor's
browser fetch the project cards' stats from `api.github.com`. That handed
visitors' IP addresses to a third party for a decoration, cost a runtime
dependency, and would have forced a hole in `connect-src`
([ADR 0014](./0014-csp-meta-tags-from-a-post-build-step.md)).

## Decision

`RepoStats` is an async server component. `src/lib/github.ts` walks
`GET /users/carneirofc/repos` while the pages are prerendered, parses it with
Zod, and memoizes the result, so each build worker fetches it at most once.
`@tanstack/react-query` and the `Providers` wrapper are gone.

- **Optional by design.** The walk has a 10 s timeout. On any failure the build
  logs a warning and the cards are rendered without a stats row.
- **Absolute dates.** The last push is shown as a month and year; a relative
  time would be wrong soon after the build.
- **The token stays in the build.** Shared CI runner IPs exhaust the anonymous
  limit, so the build step, and only that step, gets `GITHUB_TOKEN`. It is sent
  to `https://api.github.com` only, including when following pagination links.
  `repo-stats.tsx` imports `server-only`, and
  `scripts/check-output-secrets.mjs` fails the build if the value is in `out/`.

## Alternatives rejected

- **Keep the client fetch.** Fresher numbers, for the costs above.
- **Rebuild on a schedule to keep the numbers fresh.** Not worth a deploy a
  week; it can be added to `deploy.yml` later without touching the code.
- **`force-cache` to share one fetch between build workers.** It persists in
  `.next/cache`, so local rebuilds would show old numbers.

## Consequences

- The numbers are as old as the last deploy. ADR 0009 rejected build-time
  fetching for that; privacy and less JavaScript now weigh more.
- Pages make no third-party request.
- A deploy during a GitHub API outage publishes cards without stats until the
  next one.
- If client-side fetching is ever needed again, `AGENTS.md` still says how.
