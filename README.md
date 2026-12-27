# carneirofc.github.io

[![Deploy](https://github.com/carneirofc/carneirofc.github.io/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/carneirofc/carneirofc.github.io/actions/workflows/deploy.yml)
[![CodeQL](https://github.com/carneirofc/carneirofc.github.io/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/carneirofc/carneirofc.github.io/actions/workflows/codeql.yml)
[![site: carneirofc.github.io](https://img.shields.io/badge/site-carneirofc.github.io-222222?logo=githubpages&logoColor=white)](https://carneirofc.github.io/)
[![blog: read](https://img.shields.io/badge/blog-read-222222?logo=githubpages&logoColor=white)](https://carneirofc.github.io/blog/)
![Next.js 16](https://img.shields.io/badge/Next.js%2016-000000?logo=nextdotjs&logoColor=white)

Personal landing page + blog for **Cláudio Carneiro**, served at
[https://carneirofc.github.io/](https://carneirofc.github.io/).

Next.js static export (`output: "export"`) + [Velite](https://velite.js.org)
MDX content, deployed to GitHub Pages via GitHub Actions.

![The home page in the Night edition: a horned elf knight breaks out of her panel, above panels with the introduction, a castle and the latest posts](docs/screenshots/home-night.webp)

It reads like a comic: art in slanted panels, and three editions to choose from in the header. It is in English and
Brazilian Portuguese, and works as plain static files.

| Print                                                                         | Comic                                                                         | Projects                                                                              |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| ![The same home page as black ink on white](docs/screenshots/home-print.webp) | ![The same home page in flat comic colours](docs/screenshots/home-comic.webp) | ![Featured projects, with screenshots over their art](docs/screenshots/projects.webp) |

This README is the how-to. See [`CONTEXT.md`](./CONTEXT.md) for what the system
is and the invariants it keeps, and [`docs/adr/`](./docs/adr/) for why each
piece was chosen.

## Prerequisites

- **Node 24+** and **pnpm** (the version pinned in `packageManager`).
- **[exiftool](https://exiftool.org/)** — required by the pre-commit hook that
  strips metadata from images/videos (`pacman -S perl-image-exiftool`,
  `apt install libimage-exiftool-perl`, `brew install exiftool`).
- **[gitleaks](https://github.com/gitleaks/gitleaks)** _(optional locally)_ —
  the pre-commit secret scan warns and skips if it is missing; CI enforces it.

## Development

```sh
pnpm install        # also installs the Lefthook git hooks
pnpm run dev        # velite build + next dev
pnpm run build      # velite build + next build -> out/, then the output checks
pnpm run test       # node --test scripts/*.test.mjs
pnpm run lint       # eslint, then no comments in the CSS
pnpm run typecheck  # tsc --noEmit (run `pnpm run velite` first on a fresh clone)
pnpm run format     # prettier --write
```

The build fetches the project cards' stats from the GitHub API and leaves them
out when it can't. Set `GITHUB_TOKEN` if you hit the anonymous rate limit
(60 requests/hour).

## Writing content

- **Blog posts** live in `content/blog/*.mdx`. Frontmatter is Zod-validated by
  Velite (`velite.config.ts`) — a malformed post fails the build:

  ```yaml
  ---
  title: Post title # required, ≤120 chars
  date: 2026-07-12 # required, ISO date
  tags: [platform, devsecops] # optional, lowercase slugs
  excerpt: One-liner shown in lists.
  draft: true # optional, hides the post
  ---
  ```

- **The about/home page** is driven by `content/about.mdx` (bio, role, links,
  skills).

### Languages (en / pt-BR)

English lives at the site root; Brazilian Portuguese mirrors every route under
`/pt-br/`. Locale is derived from the filename: `foo.mdx` is English,
`foo.pt-br.mdx` is Portuguese, and translations share the base slug
(`hello-world.mdx` + `hello-world.pt-br.mdx` become `/blog/hello-world/` and
`/pt-br/blog/hello-world/`, cross-linked via hreflang). UI strings live in
`src/lib/i18n.ts`. Publish every post in **both** languages — the header
language switch maps paths 1:1, so a missing translation lands on a 404.

## Git hooks (Lefthook)

`pre-commit` runs Prettier, ESLint, the CSS comment check, `tsc`, a gitleaks scan,
and **strips all metadata from staged media** (`exiftool -all= -overwrite_original`),
re-staging the clean files. Bypassing with `--no-verify` is discouraged: CI runs
`scripts/check-media-metadata.mjs`, which fails the build if any tracked media
still carries GPS/device/timestamp tags.

## CI/CD

`.github/workflows/deploy.yml` runs on pushes to `main`, and without the last
step on pull requests:

1. **checks** — `pnpm audit`, the build, translation parity, Prettier, ESLint,
   the CSS comment check, `tsc`, tests, media-metadata safety-net. Uploads `out/` if all pass.
2. **gitleaks** — secret scan of the pushed commits.
3. **deploy** — gated on both; publishes the `out/` that `checks` uploaded.

`security.yml` repeats the audit every week and scans the full history for
secrets. Actions are pinned to commit SHAs; after editing a workflow, run
`uvx zizmor .github/workflows`. ADR 0015 has the reasoning.

`codeql.yml` (SAST) and Dependabot (GitHub Actions updates only; dependency
bumps are manual) round out the security tooling. GitHub's dependency graph does
not read pnpm 12's two-document `pnpm-lock.yaml`, so Dependabot security
_alerts_ do not fire for npm packages either; `pnpm audit` in CI takes their
place.

### One-time repo setup

GitHub Pages must be set to build from **GitHub Actions**:

```sh
gh api -X POST repos/carneirofc/carneirofc.github.io/pages -f build_type=workflow
```

Recommended, under **Settings** (none of it can be expressed in committed code):

- **Rules → Rulesets**: on `main`, block force pushes and deletion, and require
  the `checks`, `gitleaks` and `Analyze` status checks.
- **Advanced Security**: secret scanning, push protection, and private
  vulnerability reporting.
- **Actions → General**: require actions to be pinned to a full-length commit
  SHA.
- **Environments → github-pages**: allow deployments from `main` only.
