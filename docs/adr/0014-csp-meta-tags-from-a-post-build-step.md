# 14. Content Security Policy in meta tags, added after the build

- **Status:** Accepted
- **Date:** 2026-12-23

## Context

The site had no Content Security Policy. GitHub Pages can't send custom headers,
so a policy can only be a `<meta>` tag. The export has inline scripts on every
page (the theme init script and Next's RSC payload), whose content changes per
page and per build.

## Decision

`scripts/apply-csp.mjs` runs after `next build` as part of `pnpm run build`. It
parses each HTML file in `out/` with parse5, hashes every executable inline
script, and inserts the policy at the top of `<head>` — after `<meta charset>`,
which browsers only look for in the first 1024 bytes — along with a
`strict-origin-when-cross-origin` referrer policy.

- Everything is denied by default. Scripts, fonts, images, styles, the manifest
  and `fetch` are allowed from the site itself, plus `data:` images.
- `script-src` has neither `'unsafe-inline'` nor `'unsafe-eval'`.
- `style-src` has `'unsafe-inline'`: the pages use inline style attributes, whose
  hashes would need `'unsafe-hashes'`.
- The build fails on a page that would have no policy, and on inline event
  handlers, `javascript:` URLs and cross-origin scripts, which the policy would
  otherwise break silently in production.
- `instrumentation-client.js` turns off Zod's JIT in the browser. Zod probes for
  `new Function` when a schema is built; the policy blocks it and Zod copes, but
  each page view would report a violation.

## Alternatives rejected

- **Nonces.** They need a server to make a new one for each response.
- **Next's `experimental.sri`.** It adds `integrity` to script files, but doesn't
  cover inline scripts or write a policy.
- **Regular expressions instead of parse5.** The hash has to be of the text the
  browser's parser sees. A mismatch is a broken page, so this uses a real parser.
- **`upgrade-insecure-requests`.** Pages already enforces HTTPS and every
  subresource is same-origin, so it would add nothing, while browsers that don't
  exempt loopback would break `http://127.0.0.1` previews.
- **A host that can send headers.** Reopens [ADR 0001](./0001-own-repo-root-url.md).

## Consequences

- **No clickjacking protection.** `frame-ancestors`, `sandbox` and `report-uri`
  are ignored in a meta tag, so other sites can still frame the pages. The site
  has no authenticated actions to hijack.
- The policy covers only what comes after it in the document, and only HTML
  pages; `next dev` doesn't have it. Check CSP-sensitive changes against a build.
- Third-party scripts, embeds, images or `fetch` targets need a change here first.
- Pages grow by about 55 bytes per inline script.
- `parse5` is a new build-time dependency.
