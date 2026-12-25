# Architecture decision records

One file per settled decision: the context, what was chosen, what was rejected
and why, and what it costs. Superseded decisions stay — the record of what
changed is the point.

Start from [`CONTEXT.md`](../../CONTEXT.md) for what the system is; come here
for why it is that way.

| #                                                        | Decision                                              | Status                                               |
| -------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------- |
| [0001](./0001-own-repo-root-url.md)                      | Own `<user>.github.io` repo, served at the root       | Accepted                                             |
| [0002](./0002-nextjs-static-export.md)                   | Next.js with static export                            | Accepted                                             |
| [0003](./0003-ui-via-sibling-file-dependency.md)         | `@carneirofc/ui` from a sibling `file:` checkout      | Superseded by 0022                                   |
| [0004](./0004-velite-content-layer.md)                   | Velite as the MDX content layer                       | Accepted                                             |
| [0005](./0005-lefthook-and-exiftool-privacy-gates.md)    | Lefthook hooks + exiftool media stripping             | Accepted                                             |
| [0006](./0006-single-gated-deploy-workflow.md)           | One `deploy.yml` with gated jobs                      | Accepted                                             |
| [0007](./0007-bilingual-en-pt-br-routes.md)              | English at the root, pt-BR under `/pt-br/`            | Accepted                                             |
| [0008](./0008-zod-at-data-boundaries.md)                 | Zod schemas as the source of data types               | Accepted                                             |
| [0009](./0009-tanstack-query-for-github-stats.md)        | TanStack Query for live GitHub stats                  | Superseded by 0013                                   |
| [0010](./0010-ui-sibling-renamed-deedlit-dev-ui.md)      | Sibling checkout renamed to `deedlit.dev.ui`          | Superseded by 0022                                   |
| [0011](./0011-pnpm-with-linked-ui-sibling.md)            | pnpm, with the UI as a `link:` dependency             | Accepted — supersedes 0003/0010's npm                |
| [0012](./0012-ui-sibling-deps-with-pnpm.md)              | The UI sibling's runtime deps via pnpm                | Superseded by 0022                                   |
| [0013](./0013-github-stats-at-build-time.md)             | GitHub stats fetched at build time                    | Accepted — supersedes 0009                           |
| [0014](./0014-csp-meta-tags-from-a-post-build-step.md)   | CSP meta tags from a post-build step                  | Accepted                                             |
| [0015](./0015-build-once-deploy-the-checked-artifact.md) | Build once, deploy the checked artifact               | Accepted — supersedes parts of 0006, 0011            |
| [0016](./0016-two-edition-panel-system.md)               | A page of panels in two editions                      | Accepted                                             |
| [0017](./0017-switch-editions-at-once.md)                | Switch editions at once, art follows                  | Accepted — supersedes 0016's hold                    |
| [0018](./0018-a-comic-edition-and-a-press.md)            | A comic edition, and pictures that change like plates | Accepted — supersedes parts of 0016, 0017            |
| [0019](./0019-depth-layers-over-a-still-picture.md)      | Depth layers over a still picture                     | Accepted                                             |
| [0020](./0020-the-eyes-scale-with-the-window.md)         | The eyes scale with the window                        | Accepted — supersedes parts of 0016, 0018            |
| [0021](./0021-pictures-that-take-turns.md)               | Pictures that take turns                              | Accepted, partly superseded by 0024                  |
| [0022](./0022-no-shared-ui-dependency.md)                | No shared UI dependency                               | Accepted — supersedes 0003, 0010, 0012, part of 0011 |
| [0023](./0023-motion-between-the-big-moments.md)         | Motion between the big moments                        | Accepted — extends 0016's motion                     |
| [0024](./0024-visitors-turn-the-pictures.md)             | Visitors turn the pictures                            | Accepted — supersedes parts of 0021                  |
