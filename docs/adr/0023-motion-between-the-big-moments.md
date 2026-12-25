# 23. Motion between the big moments

- **Status:** Accepted. Extends "Motion" in "A page of panels in two editions"
- **Date:** 2026-12-25

## Context

Pictures are printed with care (ADRs 0018, 0021), but everything around them
jumped: links and buttons changed in one frame, and only Home had an entrance, so
following a link from it felt like leaving the site.

## Decision

- **Every page opens like Home.** The panels at the top of a page land in 0.55 s,
  the art first. It is a CSS animation, so it needs no script and also runs when
  a link is followed. Text that belongs to no panel does not move.
- **Controls ease.** Colours take 0.14 s. A button still drops in one frame, like
  a stamp, and is eased only when let go.
- **Arrows lean the way they lead**, on hover and on keyboard focus.
- **What can be used answers the pointer** (`interactions.css`, no script). A
  button's ink is wiped off at a slant while it lifts. A marker is drawn under a
  link.
- **An entry is one live card** (`cards.css`, `live.ts`). It leans a little
  towards the pointer, its frame lights up there, a hard shadow falls away from it,
  and its title slips off register. Nothing is laid over its picture. A row in a list
  has no panel until then: one is printed under it. The whole card opens the entry's main link and is stamped down when pressed.
- **Cards swing in as they are scrolled to**, tied to the scroll and never faded.
- **Keyboard focus gets the same answer** on links, buttons and what holds them.
  Touch gets the press only: hover sticks after a tap.
- **An edition still changes at once.** Its new colours would start all of those
  transitions, so `press.ts` switches them off for that one style change.
- Under `prefers-reduced-motion` only the colours ease. Nothing eases on paper.

## Alternatives rejected

- **A view transition between pages.** Its snapshot takes clicks away while it
  runs, the reason ADR 0018 dropped it.
- **Fading sections in on scroll.** Tried and removed before: it delays reading.
- **Scaling or shifting art inside its frame.** Plates have no spare edge, and
  halftone shimmers between device pixels. A whole card may lean while it is
  touched; at rest it is flat and sharp again.

- **Halftone dots over a card, a band of them rolling across its picture, a new
  picture on hover.** Built and dropped: too heavy, and the page acted on its own.

## Consequences

- A new page's opening panels must be added to the list in `globals.css`.
- A new control that eases its colours needs no extra care: the rule that holds
  transitions back covers the whole page.
- Text on a card that opens from anywhere cannot be selected by dragging.
- Reduced motion stops all of it but the click.
