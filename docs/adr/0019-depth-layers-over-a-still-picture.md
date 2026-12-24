# 19. Depth layers over a still picture

- **Status:** Accepted
- **Date:** 2026-12-24

## Context

The owner asked for a 2.5D effect on some pictures, Home's hero first. The hero
is the LCP image, exists per edition, and its print art is 1-bit halftone that
must not be scaled or land between device pixels (ADR 0016).

## Decision

- **Cut layers.** A picture is cut into sky, castle, camp and knight. What each
  one hid is repainted on the layer behind it. They move by `transform` only, as
  if the panel were a window: what lies behind it follows the viewer, she moves
  the other way and over the frame.
- **The still picture stays.** The layers load after the page and lie over the
  plate. A missing file, no script, reduced motion or forced colours leaves the
  plate alone.
- **One list for all editions.** `src/lib/depth-art.ts` holds the layers and
  their boxes per crop. Files are `/art/<scene>-<layer>-<edition><crop>`. Only the
  night edition moves between device pixels.
- **Input.** Pointer, scroll position and one slow drift on arrival, through a
  critically damped spring. No motion sensors.
- **Air.** Snow and embers are drawn on two canvases, between the layers and in
  front of them.

## Alternatives rejected

- **A depth map with a displacement shader.** It has no picture of what she
  hides, so her armour, blade and earrings smear at the edges. With the knight cut
  out it still bends the castle, and it cannot keep halftone dots whole.
- **Flakes as elements with CSS animations.** About 5 ms of style work per frame;
  the canvases take a fraction of it.
- **One canvas for everything.** Redraws large pictures that the compositor
  moves for free.

## Consequences

- A picture with depth needs one more file per layer, edition and crop. The
  tool that cuts them, like the plate generator, is not in the repo.
- A new hero crop needs new boxes, and `.hero .depth` in `globals.css` must place
  them on the plate.
- While the hero is on screen, a frame is drawn on every refresh for the air.
