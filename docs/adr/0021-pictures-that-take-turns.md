# 21. Pictures that take turns

- **Status:** Accepted
- **Date:** 2026-12-24

## Context

There is more good art than there are places for it. The owner asked for places
that hold several pictures and change them now and then, with a transition that is
fun to watch and belongs to the site.

## Decision

- **A place holds pictures.** `PLACES` in `src/lib/art.ts` has one row per place: its
  size and the names of its pictures. The first one is in the HTML and is what
  visitors without scripts or with reduced motion see. Adding or dropping a picture
  is an edit to that row plus its files.
- **One change at a time.** `src/lib/pictures.ts` changes one panel about every 9 s, and
  a panel keeps a picture for at least 14 s after it comes into view. The numbers are
  in `TIMING`. Nothing changes while the tab is hidden, the panel is mostly out of
  view, the pointer or focus is in it, an edition is changing, or the visitor saves
  data or is on 2G. A page without a second picture sets no timer.
- **One file ahead.** The next picture loads about 2.5 s before its change, only for the
  edition and crop on screen, and is decoded before anything moves. A file that fails
  is out for that visit; the old picture stays.
- **The same press, in no hurry.** `press.ts` lays the plates, `press.css` moves them, for
  1.1 to 1.4 s. Comic: cyan, magenta and yellow proofs are rolled on one by one and slide
  into register. Night: a violet shade, then the lights bank by bank. Print: a roller
  whose wet ink dries into the print. Either direction, at random.
- **Inks that add up to white.** Each layer is the new picture multiplied by one ink, and
  the layers are added. No layer can be brighter than the picture, and together they
  are exactly it.
- **A pause button** next to the edition picker, remembered in a cookie (WCAG 2.2.2). The
  head script answers it and sets `html[data-pictures]`, so it is right before hydration.
  Reduced motion hides it: nothing changes by itself.

## Alternatives rejected

- **A crossfade or a carousel.** Generic, and arrows and dots ask for attention the
  pictures should not have.
- **The edition's own gesture, slower.** Its proofs are screened, so over a dark picture
  they flash brighter than either.
- **Proofs that slide in from three sides, one lamp whose circle of light grows, a clean
  roller.** Prototyped: the first covers the panel before one can see what happens, the
  second is a hard-edged iris wipe, the third is what the edition change already does.
- **React state per panel.** `press.ts` already owns the plates' DOM; two owners would fight.

## Consequences

- All pictures of a place share its size, or the panel would show bare paper.
- A new picture is swapped in as a new `<picture>` that React does not know. `<Plate>`
  must stay a server component whose props never change.
- An `animation` shorthand without a keyframes name is minified to `none`. The rules in
  `press.css` keep `var(--at)` in it for that reason.
