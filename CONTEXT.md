# Context

Personal landing page + blog for Cláudio Carneiro, served at
`https://carneirofc.github.io/`. Static site, no backend, no analytics.

Setup and day-to-day commands live in [`README.md`](./README.md). This file
covers what the system _is_ and the rules it has to keep. The reasoning behind
each choice — including the alternatives that lost — is in
[`docs/adr/`](./docs/adr/).

## Architecture

| Piece           | Choice                                                 | ADR                                                                                                                        |
| --------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Hosting         | GitHub Pages from `carneirofc/carneirofc.github.io`    | [0001](./docs/adr/0001-own-repo-root-url.md)                                                                               |
| Framework       | Next.js App Router, `output: "export"`                 | [0002](./docs/adr/0002-nextjs-static-export.md)                                                                            |
| Shared UI       | none in use; `@carneirofc/ui` is still a `link:` dep   | [0018](./docs/adr/0018-a-comic-edition-and-a-press.md)                                                                     |
| Content         | Velite → MDX with Zod-validated frontmatter            | [0004](./docs/adr/0004-velite-content-layer.md)                                                                            |
| Local gates     | Lefthook + exiftool + gitleaks                         | [0005](./docs/adr/0005-lefthook-and-exiftool-privacy-gates.md)                                                             |
| CI/CD           | One `deploy.yml`: build once, check, publish that      | [0006](./docs/adr/0006-single-gated-deploy-workflow.md), [0015](./docs/adr/0015-build-once-deploy-the-checked-artifact.md) |
| Visual system   | Slanted panels in print, night and comic editions      | [0016](./docs/adr/0016-two-edition-panel-system.md), [0018](./docs/adr/0018-a-comic-edition-and-a-press.md)                |
| Languages       | en at the root, pt-BR mirrored under `/pt-br/`         | [0007](./docs/adr/0007-bilingual-en-pt-br-routes.md)                                                                       |
| Data types      | Zod schemas + `z.infer`, parsed at boundaries          | [0008](./docs/adr/0008-zod-at-data-boundaries.md)                                                                          |
| GitHub stats    | Fetched at build time, optional                        | [0013](./docs/adr/0013-github-stats-at-build-time.md)                                                                      |
| Security policy | CSP `<meta>` with script hashes, added after the build | [0014](./docs/adr/0014-csp-meta-tags-from-a-post-build-step.md)                                                            |
| Packages        | pnpm; UI as a `link:` dep, scripts allow-listed        | [0011](./docs/adr/0011-pnpm-with-linked-ui-sibling.md)                                                                     |
| UI deps in CI   | pnpm, from the sibling's own lockfile                  | [0012](./docs/adr/0012-ui-sibling-deps-with-pnpm.md)                                                                       |

Build order is always **Velite first, Next second** (`pnpm run build`): the app
imports `#site/content` → `.velite/`, which does not exist until Velite runs.
The scripts that finish and check `out/` come last; a bare `next build` output
has no CSP and must not be published.

## Routes

Every route exists in both locales. English is at the site root (the `(en)`
route group); Brazilian Portuguese mirrors it under `/pt-br/`.

| English             | Portuguese                | Source                                       |
| ------------------- | ------------------------- | -------------------------------------------- |
| `/`                 | `/pt-br/`                 | home — intro, latest post, featured projects |
| `/about/`           | `/pt-br/about/`           | driven by `content/about*.mdx`               |
| `/blog/`            | `/pt-br/blog/`            | post index                                   |
| `/blog/[slug]/`     | `/pt-br/blog/[slug]/`     | `content/blog/*.mdx`                         |
| `/blog/tags/[tag]/` | `/pt-br/blog/tags/[tag]/` | derived from post frontmatter                |
| `/projects/`        | `/pt-br/projects/`        | entries live in `src/lib/i18n.ts`            |
| `/contact/`         | `/pt-br/contact/`         | —                                            |
| `/feed.xml`         | `/pt-br/feed.xml`         | RSS 2.0 of the locale's posts                |
| `/og/en/…/card.png` | `/og/pt-br/…/card.png`    | social cards, registry in `src/lib/og.ts`    |

Page bodies are shared: each route file is a thin wrapper that passes a
`locale` into a component in `src/components/pages/`.

Unmatched URLs get `src/app/global-not-found.tsx` (behind
`experimental.globalNotFound`): with two root layouts there is no single layout
for a `not-found.tsx` to render in. GitHub Pages serves one `404.html` for
every path, so it is English.

## Invariants

These are enforced by tooling, not by discipline. Breaking one fails the build.

- **Locale parity.** Every published post exists in both languages, and both
  `content/about*.mdx` files exist. The header's language switch is a pure path
  transformation and `dynamicParams = false`, so a one-language post makes that
  switch a 404. `scripts/check-translations.mjs` fails CI on a gap.
- **Trailing slashes.** `trailingSlash: true`. Every internal link — including
  the ones `alternatePath()` computes — ends in `/`.
- **No `basePath`.** The site is served from the domain root; asset and link
  paths are absolute. This is why the repo is named `<user>.github.io`.
- **No metadata in committed media.** Pre-commit strips it with exiftool;
  `scripts/check-media-metadata.mjs` fails CI if anything slips through
  (`--no-verify` doesn't get you past it).
- **Tags are URL-safe by construction.** The Velite schema requires
  `/^[a-z0-9-]+$/`, so a tag maps 1:1 onto `/blog/tags/[tag]/`.
- **Fonts are self-hosted.** `next/font` loads Grenze Gotisch (short titles),
  Zen Kaku Gothic New (everything read or clicked) and IBM Plex Mono (code) from
  `assets/fonts/`. Nothing is fetched from Google at runtime. The social
  cards need raw font files (Satori reads WOFF, not WOFF2), so static latin
  instances live in `assets/fonts/` with their OFL licences.
- **Art plates are cropped, never scaled.** Print plates are 1-bit halftone and
  comic plates are colour screens, both at exactly twice their CSS size; any other size turns the dots to moiré. A plate
  must be at least as wide as its widest panel, and `src/lib/art.ts`
  records its CSS size and which page, project or chapter shows it. All pictures of
  one place share that size. Only the active edition's
  file is downloaded (ADR 0016), plus another's once a visitor reaches for it in
  the picker (ADR 0018). The one exception is the eyes strip on Home: it scales
  with the window, and each of its nine dot plates serves only the sizes
  at which its dots stay even (ADR 0020).
- **A place's first picture is enough.** A place in `PLACES` (`src/lib/art.ts`) may hold
  several pictures, which take turns (`src/lib/pictures.ts`, ADR 0021). The first is in
  the HTML; the others load one at a time, shortly before they are shown, and never
  under reduced motion, Save-Data or the visitor's pause.
- **Depth layers lie over a still picture.** Home's hero loads its layers after
  the plate, from the boxes in `src/lib/depth-art.ts`, and the plate alone must
  always be enough. New hero art needs new layers or no `<Depth>` (ADR 0019).
- **Every page has a social card.** `pageMetadata()` links
  `/og/<locale><path>card.png`; `src/lib/og.ts` lists which cards exist, and the
  `src/app/og/[...slug]` route handler renders them at build time. A new route
  needs an entry there too, or its `og:image` is a 404.
- **No third-party requests.** Visitors' browsers only contact the site's own
  origin. The project cards' GitHub stats are fetched during the build,
  Zod-parsed, and left out when GitHub is unreachable; the page is complete
  without them. A `GITHUB_TOKEN` used for that must not reach `out/`
  (`scripts/check-output-secrets.mjs`).
- **Every page has a Content Security Policy.** `scripts/apply-csp.mjs` adds it
  to the HTML in `out/` and fails the build on a page it can't cover, or that
  has something the policy blocks: inline event handlers, `javascript:` URLs,
  cross-origin scripts. No `unsafe-inline` or `unsafe-eval` for scripts. The
  dev server has no policy, so check such changes against a build. It can't stop
  framing: `frame-ancestors` is ignored in a meta tag.

## Content model

Locale is derived from the filename: `foo.mdx` is English, `foo.pt-br.mdx` is
Portuguese, and translations share the base slug. Velite's transform turns that
into `locale`, `slug`, and `permalink` fields.

UI strings and the projects list are code, not content — they live in
`src/lib/i18n.ts` as a `Dictionary` per locale, validated against
`dictionarySchema` at module load so a malformed entry fails the build. Prose (bio, posts) is
content, in `content/`.

## Known constraints

- **The UI dependency needs a sibling checkout.** Nothing imports it any more
  (ADR 0018), but it is still installed. `@carneirofc/ui` is
  `link:../deedlit.dev.ui/deedlit.dev.ui`; CI clones `deedlit.dev.ui` at the
  `DEEDLIT_REF` sha pinned in `deploy.yml` and installs the UI's runtime deps
  from that checkout's `pnpm-lock.yaml`. Adopting UI changes means bumping that
  sha; `pnpm-lock.yaml` here only records the link. See ADRs 0003, 0010, 0011, 0012.
- **Dependabot cannot bump dependencies here.** It can't resolve the `link:`
  dep, so updates are manual. Security _alerts_ don't fire either: GitHub's
  dependency graph skips pnpm 12's two-document lockfile, which pinning the pnpm
  version produces. `pnpm audit` is the check; CI runs it on every
  push and weekly (ADRs 0011, 0015).
