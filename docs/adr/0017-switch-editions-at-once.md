# 17. Switch editions at once, art follows

- **Status:** Accepted, supersedes the click hold in "A page of panels in two editions"
- **Date:** 2026-12-23

## Context

The toggle held each click until the other edition's art was decoded, 2.5 s at
most. That prevented empty panels, but on a slow connection the button looked
dead, and clicks made meanwhile were dropped. Its label also never changed.

## Decision

- **No waiting.** A click switches the edition in the next frames. The edition
  being left stays underneath each loaded plate (`.plate-both`) and hero layer
  until the new art covers it.
- **The label is the action.** It names the edition a click leads to. Both names
  are in the static HTML and `[data-theme]` shows one, so it is right before
  hydration. There is no `aria-pressed`: a changing name and a changing state
  would contradict each other. `@carneirofc/ui` takes a label per theme for this.
- **Every click counts.** The browser does not hit-test the page during a view
  transition, so a click then is passed to the control under the pointer. Before
  hydration the head script answers the toggle.

## Alternatives rejected

- **A shorter hold.** Still dead time, and still empty panels after it.
- **A loading indicator.** Explains the wait instead of removing it.

## Consequences

- Pointing at or focusing the toggle starts loading the other edition's on-screen
  art, the one exception to downloading only the active edition.
- For a moment the night page can show print art.
- `DEEDLIT_REF` must point at a UI commit whose toggle accepts a label per theme.
