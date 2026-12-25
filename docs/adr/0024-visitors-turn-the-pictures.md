# 24. Visitors turn the pictures

- **Status:** Accepted. Supersedes how pictures change in "Pictures that take turns":
  the timed press, loading one file ahead, and any number of pictures per place
- **Date:** 2026-12-25

## Context

Pictures changed by themselves, in layers of ink that took over a second. The owner
found the effect too heavy, and missed a way to go back and forth.

## Decision

- **Two pictures share a frame, split by a gutter.** The second lies over the first, cut
  along a slanted gutter like those between panels. At rest a slice of the picture not
  on show is left at the edge. Only the gutter moves; both pictures keep their place, so
  the halftone never shimmers.
- **The slice is the control.** Click or tap it and the gutter crosses the panel. Pull the
  gutter and it follows, to compare the two; let go and it settles on the nearer side.
  Enter, Space and the left and right arrow keys work too. The slice widens under the
  pointer, and the gutter lights up under it and on keyboard focus.
- **A panel the visitor has turned is theirs.** The timer leaves it alone until the page
  is left. It still turns the others.
- **The wait shows.** The gutter of the panel that changes next creeps in, one panel at
  a time, and then crosses.
- It also works while pictures are paused and under reduced motion, where the gutter
  jumps. With Save-Data the slice is bare until somebody comes to it.
- `pictures.ts` adds the second picture, so without scripts the first one fills the
  frame. An edition change prints both, each as a plate of its own (`press.ts`).

## Alternatives rejected

- **Arrows and "1/2" in a corner.** Built and dropped: any carousel has them, and they lie
  on the picture.
- **A registration mark, ink dots or a bar that count down.** They announced a change
  nobody could stop or undo.
- **A thumbnail of the other picture.** Halftone cannot be scaled (ADR 0016).

## Consequences

- A place holds two pictures at most: `PLACES` fails the build on a third.
- The second picture of a panel is fetched as soon as the panel is near the window,
  not only when its turn comes.
