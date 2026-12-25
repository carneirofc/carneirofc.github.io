# Agent guide

- `CONTEXT.md` has the invariants and `docs/adr/` the reasons: read both before a structural change. When a decision changes, add a superseding ADR; don't edit the old one.
- No code comments. Use names, structure and known patterns; the comment check enforces it.
- Data shapes are Zod schemas with `z.infer` types, never a hand-written `type`/`interface`. Component props and small internal helpers are plain TS.
- Zod-parse at every boundary: JSON, cookies, env, network responses, CLI/script input, exiftool output. `safeParse` where a bad value has a fallback, `parse` where it should fail the build.
- If client-side fetching is ever needed: TanStack Query, a `queryFn` that Zod-parses, and an ADR for the dependency.
- pnpm only (ADR 0011); don't switch on hoisting.
- UI strings live in `src/lib/i18n.ts`, in both `en` and `pt-br`. No mixed-language titles.
- Conventional Commits. Record changes under `## [Unreleased]` in `CHANGELOG.md`.

Before you finish (the build comes first: it generates `.velite/`, which the other checks need):

```sh
pnpm run build && node scripts/check-translations.mjs
pnpm run lint && pnpm run typecheck && pnpm run format:check && pnpm run test
```
