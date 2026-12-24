# 18. A comic edition, and pictures that change like plates

- **Status:** Accepted. Supersedes the edition count, the switch and the UI toggle in "A page of
  panels in two editions", and the view transition and changing label in "Switch editions at once,
  art follows"
- **Date:** 2026-12-24

## Context

The owner likes both editions and asked for a third: printed like a colour comic of the 1990s. A
two-way toggle cannot offer three things. He also wanted the pictures themselves to change when the
edition does; the ink front crossed the whole page and treated them like any other pixels.

## Decision

- **Comic is a process, like print.** A script makes the plates from the same crops: a black line
  plate, flat colour in a few tint steps, and cyan, magenta and yellow dot screens at their own
  angles, slightly off register. Files are WebP at exactly 2x their CSS size and are never scaled.
- **The page is newsprint.** Warm paper, solid black frames, the three accents as inks and a yellow
  narrator's box behind openings. Text sits on flat colour, never on dots.
- **`data-theme` is `light`, `dark` or `comic`.** Print and night keep the names old cookies hold. A
  first visit still follows the system; comic is only ever chosen.
- **A picker, not a toggle.** Three native radios in a group: one tab stop, arrow keys, and Enter
  added. CSS draws the state from `data-theme`, so it is right before hydration; an inline script
  after the group sets `checked`. React never renders `checked`, and until it has hydrated the head
  script answers.
- **Pictures are printed one by one.** The page's colours switch in the press itself. Then each
  picture on screen, nearest the picker first, is printed over the old one: colour proofs that slide
  into register (comic), a violet shade and then the lights (night), a roller of black ink that
  leaves the plate behind it (print).
  `src/lib/press.ts` lays the plates, `src/app/press.css` moves them. A colour separation is the
  picture blended with an ink, so no extra files are needed.
- **`@carneirofc/ui` is no longer imported.** Its toggle knows two themes.

## Alternatives rejected

- **A CSS filter over the painting.** It tints; it cannot draw a line plate or keep a face clean.
- **A cycling button.** Two presses to reach an edition, and it hides the choices.
- **Keeping the view transition.** Its snapshot blocks clicks, and it moves the page, not the
  pictures.
- **Slicing the panels along their gutters, or dots that grow per panel.** Slices shred faces; dots
  looked like the front they would replace.

## Consequences

- A new plate needs its comic files too: one per crop, plus the hero's cut-out. The script is kept
  with the other generators, outside the repo.
- Pointing at or focusing an option loads that edition's on-screen art. Without it (touch) a picture
  is printed when its file arrives; after 700 ms it is just swapped in.
- The `link:` dependency, `DEEDLIT_REF` and the CI steps that check the sibling out are unused and
  can be removed in a change of their own.
