# Context

Personal landing page + blog for Cláudio Carneiro, served at
`https://carneirofc.github.io/`. Static site, no backend, no analytics.

Setup and day-to-day commands live in [`README.md`](./README.md). This file
covers what the system _is_ and the rules it has to keep. The reasoning behind
each choice — including the alternatives that lost — is in
[`docs/adr/`](./docs/adr/).

## Architecture

| Piece           | Choice                                                  | ADR                                                                                                                        |
| --------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Hosting         | GitHub Pages from `carneirofc/carneirofc.github.io`     | [0001](./docs/adr/0001-own-repo-root-url.md)                                                                               |
| Framework       | Next.js App Router, `output: "export"`                  | [0002](./docs/adr/0002-nextjs-static-export.md)                                                                            |
| Content         | Velite → MDX with Zod-validated frontmatter             | [0004](./docs/adr/0004-velite-content-layer.md)                                                                            |
| Local gates     | Lefthook + exiftool + gitleaks                          | [0005](./docs/adr/0005-lefthook-and-exiftool-privacy-gates.md)                                                             |
| CI/CD           | One `deploy.yml`: build once, check, publish that       | [0006](./docs/adr/0006-single-gated-deploy-workflow.md), [0015](./docs/adr/0015-build-once-deploy-the-checked-artifact.md) |
| Visual system   | Slanted panels in print, night and comic editions       | [0016](./docs/adr/0016-two-edition-panel-system.md), [0018](./docs/adr/0018-a-comic-edition-and-a-press.md)                |
| Languages       | en at the root, pt-BR mirrored under `/pt-br/`          | [0007](./docs/adr/0007-bilingual-en-pt-br-routes.md)                                                                       |
| Data types      | Zod schemas + `z.infer`, parsed at boundaries           | [0008](./docs/adr/0008-zod-at-data-boundaries.md)                                                                          |
| GitHub stats    | Fetched at build time, optional                         | [0013](./docs/adr/0013-github-stats-at-build-time.md)                                                                      |
| Security policy | CSP `<meta>` with script hashes, added after the build  | [0014](./docs/adr/0014-csp-meta-tags-from-a-post-build-step.md)                                                            |
| Packages        | pnpm; install scripts allow-listed, no sibling checkout | [0011](./docs/adr/0011-pnpm-with-linked-ui-sibling.md), [0022](./docs/adr/0022-no-shared-ui-dependency.md)                 |
| Motion          | Panels land, art is printed, controls ease              | [0018](./docs/adr/0018-a-comic-edition-and-a-press.md), [0023](./docs/adr/0023-motion-between-the-big-moments.md)          |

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

`src/app/manifest.ts` does not make the site an installable app: it only gives
platforms that read a manifest the name, icons and colours. One file serves both
languages, so it is English.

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
  Zen Kaku Gothic New (everything read or clicked) and IBM Plex Mono (code, so it
  is not preloaded) from
  `assets/fonts/`. Nothing is fetched from Google at runtime. The social
  cards need raw files (Satori reads WOFF, not WOFF2, and JPEG or PNG, not WebP or
  AVIF), so static latin
  instances live in `assets/fonts/` with their OFL licences.
- **Art plates are cropped, never scaled.** Print plates are 1-bit halftone and
  comic plates are colour screens, both at exactly twice their CSS size; any other size turns the dots to moiré. A plate
  must be at least as large as the largest panel that shows it (1440x420 for a page
  opener, 871x300 for a project, 626x200 for a career chapter), and `src/lib/art.ts`
  records its CSS size and which page, project or chapter shows it. All pictures of
  one place share that size. Only the active edition's
  file is downloaded (ADR 0016), plus another's once a visitor reaches for it in
  the picker (ADR 0018). The one exception is the eyes strip on Home: it scales
  with the window, and each of its nine dot plates serves only the sizes
  at which its dots stay even (ADR 0020).
- **A place's first picture is enough.** A place in `PLACES` (`src/lib/art.ts`) may hold
  a second picture, behind a gutter that the visitor or a timer moves
  (`src/lib/pictures.ts`, ADRs 0021, 0024). The first is in the HTML; the second is
  added by script and loads as its panel comes near, or on demand with Save-Data. It
  never takes over by itself under reduced motion, Save-Data or the visitor's pause.
- **Screenshots show invented data.** A project's screenshot (`src/lib/screenshots.ts`) is
  taken from mock data in its own repository, never from a real machine or account. Unlike
  the plates it may be scaled. Each has a full picture, 1600px wide at most, and an 840x525
  thumbnail in `public/screenshots/` (ADR 0025).
- **Depth layers lie over a still picture.** Home's hero loads its layers after
  the plate, from the boxes in `src/lib/depth-art.ts`, and the plate alone must
  always be enough. New hero art needs new layers or no `<Depth>` (ADR 0019).
  Depth 0 is the panel's own plane and negative lies behind it. The first crop whose
  media query matches wins, and a crop without boxes keeps the still picture.
- **Live cards are measured from layout.** A `.live` card may be leaning, which skews
  `getBoundingClientRect()`, so `press.ts` and `pictures.ts` use layout offsets there
  and `live.ts` measures a card once, before it leans. `pictures.ts` tracks the pointer
  itself: `:hover` sticks after a tap, and misses a panel under its neighbour's link.
- **Every page has a social card.** `pageMetadata()` links
  `/og/<locale><path>card.png`; `src/lib/og.ts` lists which cards exist, and the
  `src/app/og/[...slug]` route handler renders them at build time. A new route
  needs an entry there too, or its `og:image` is a 404. Next replaces a layout's
  `openGraph` and `twitter` instead of merging them, so a page that doesn't send
  complete ones through `pageMetadata()` inherits Home's title and URL.
- **Dates are content dates.** `lastmod` in the sitemap and `lastBuildDate` in the
  feeds come from post dates, never from the build. A page without a date has no
  `lastmod`, and an unchanged feed stays byte-identical across deploys.
- **No third-party requests.** Visitors' browsers only contact the site's own
  origin. The project cards' GitHub stats are fetched during the build,
  Zod-parsed, and left out when GitHub is unreachable; the page is complete
  without them. A `GITHUB_TOKEN` used for that must not reach `out/`
  (`scripts/check-output-secrets.mjs`), so it never gets a `NEXT_PUBLIC_` name, which
  Next inlines into the client bundle. The fetch's timeout has to stay well under the
  60 s after which Next gives up on a page.
- **Every page has a Content Security Policy.** `scripts/apply-csp.mjs` adds it
  to the HTML in `out/` and fails the build on a page it can't cover, or that
  has something the policy blocks: inline event handlers, `javascript:` URLs,
  cross-origin scripts. No `unsafe-inline` or `unsafe-eval` for scripts. The
  dev server has no policy, so check such changes against a build. It can't stop
  framing: `frame-ancestors` is ignored in a meta tag.

## Content model

Locale is derived from the filename: `foo.mdx` is English, `foo.pt-br.mdx` is
Portuguese, and translations share the base slug. Velite's transform turns that
into `locale`, `slug`, and `permalink` fields. The rehype plugin in
`velite.config.ts` edits the tree in place, so its hast schema is only there for the
type: parsing would hand the plugin a copy.

UI strings and the projects list are code, not content — they live in
`src/lib/i18n.ts` as a `Dictionary` per locale, validated against
`dictionarySchema` at module load so a malformed entry fails the build. Prose (bio, posts) is
content, in `content/`. Client components take their strings as props and import
locale helpers from `src/lib/locale.ts`: importing `i18n.ts` would ship every string
to the browser.

## Styles

The stylesheets in `src/app/` hold no comments (`scripts/check-css-comments.mjs`).
`scripts/styles.test.mjs` checks the measures that depend on each other; what neither a
name nor a test can say is here.

- **Layers.** `press.css`, `interactions.css`, `cards.css` and everything inside `.prose`
  are unlayered on purpose: they have to outrank the component rules, and the typography
  plugin emits into the utilities layer. `edition-picker.css` is in the components layer
  and uses two-class selectors, so its place in the import order doesn't matter.
- **The hero's lower edge** passes just above the wreckage in the scene: any lower and
  its spikes show as cut-off specks. From 1200px the horns and blade rise into the empty
  middle of the header, and windows up to 800px high get a shorter hero that keeps the
  links in the first view. Past the page's width `--reach` is what the hero adds on each
  side; its edge keeps the column's slope, so the tier below still follows it.
- **The hero's cut-out** prints the same plates as its panel, through its own silhouette,
  so the two join up and never cross the header's text. The hilt reaches past the panel's
  picture; that strip is the cut-out alone.
- **Chapter titles are plain type**: blackletter hides acronyms like AI and DevSecOps.
- **Slanted boxes overlap their neighbours'**, so only the slanted shape takes the
  pointer, on live cards and in the edition picker.
- **A live card's nearest edge comes forward**, so it never slips from under the pointer.
  Only gothic titles slip off register (small plain type just looks blurred), and a title
  that holds the card's link stays put: moved, it would hold the link's cover too.
- **The pictures switch keeps its room** on a page with nothing to pause, so the header
  doesn't shift.
- **Touch targets** are 44px for links that stand alone; links inside a sentence keep the
  line's height.
- **Forced colours.** Gradients keep their own colours and would hide the system's, so
  controls drop them. A transparent underline would be drawn in the text colour, so it is
  removed instead.
- **Paper** is tuned for About. Nothing eases there: a printout could catch a link halfway
  between its screen colour and black.

## Known constraints

- **Dependency updates are manual.** Dependabot's npm updates are off, and
  security _alerts_ don't fire: GitHub's
  dependency graph skips pnpm 12's two-document lockfile, which pinning the pnpm
  version produces. `pnpm audit` is the check; CI runs it on every
  push and weekly (ADRs 0011, 0015).
