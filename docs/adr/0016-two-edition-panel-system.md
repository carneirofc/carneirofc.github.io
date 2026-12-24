# 16. A page of panels in two editions

- **Status:** Accepted
- **Date:** 2026-12-23

## Context

The site looked like its design system's demo: rounded cards, uppercase labels
and pale gradients shared with every other `@carneirofc/ui` consumer. The owner
wanted a site with its own art and kept its cyan, pink and lavender.

## Decision

- **Two editions.** Light is a print edition: art is 1-bit halftone. Dark is a
  night edition: the same crops in colour. Everything keys on
  `html[data-theme="dark"]`.
- **Panels.** `.panel` draws a frame and a face as two clipped layers. Eight
  corner variables (`--tl-x` … `--bl-y`) make the slants. Children are never
  clipped, so text and focus rings cannot be cut.
- **Plates.** Print files are lossless WebP at exactly 2x their CSS size on a 45
  degree lattice; night files are AVIF with a WebP fallback. Plates are cropped
  by their panel and never scaled.
- **One edition on the wire.** The inactive `<img>` is `display: none` and
  lazy. Home's hero, the LCP image, is a CSS background under the theme
  attribute. On other pages the opening plate is a lazy image already in the
  viewport.
- **Type.** Grenze Gotisch 500 for short titles only; Zen Kaku Gothic New for
  body, navigation, buttons and post titles; IBM Plex Mono for code. All are
  self-hosted.
- **Motion.** Panels landing on Home, the eyes strip opening on a view timeline
  behind `@supports`, and the edition switch: a front of halftone dots drawn as a
  mask on the view transition. All off under reduced motion.
- **No half-drawn pages.** The toggle holds its click until the other edition's
  on-screen art is decoded (2.5 s at most). On first load the hero's cut-out
  stays hidden until its plate is decoded. Scripts find the hero's files through
  `src/lib/hero-art.ts`, which must match `.hero` in `globals.css`.
- **Wide screens.** The hero shows more of the scene at the same scale, up to
  2268px; the eyes strip bleeds to 3440px. Nothing is enlarged past its pixels.
- **Paper.** Either edition prints as black on white, without art.
- **The UI package.** Only its theme toggle is imported. Its stylesheet brings a
  page background and a second set of tokens, so `globals.css` owns both here.

## Alternatives rejected

- **A CSS filter over one set of images.** Browser-made halftone shimmers when
  scaled and cannot keep a face readable.
- **Scaling plates to fluid widths.** Moiré at every width but one.
- **Borders with `clip-path` on the content.** Cuts slanted borders and focus
  rings.

## Consequences

- A new plate needs four files (six to eight with a phone crop) and an entry in
  `src/lib/art.ts`, which also says where it is used. The full-size sources and the generator are not in the repo.
- `DEEDLIT_REF` must point at a UI commit that exports `./theme-toggle`
  (`744ffb8` or later).
