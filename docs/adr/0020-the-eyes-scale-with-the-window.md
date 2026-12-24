# 20. The eyes scale with the window

- **Status:** Accepted. Supersedes, for the eyes strip on Home only, "never scaled" and the 3440px
  limit in "A page of panels in two editions" and "A comic edition, and pictures that change like
  plates"
- **Date:** 2026-12-24

## Context

The strip had three crops of fixed size and the window cut off the rest. Between 320 and 3840px her
face jumped in size at each breakpoint, sat off centre, and lost an eye on phones. A face is read as
one shape: a crop that suits a landscape does not suit her.

Plates were never scaled because dots turn to moiré. Measured on flat tints in Chromium, at 1x a
print plate shown at 75 to 100% of its size is as even as at 100%. The beat starts just above 100%.
Colour screens stay even at every size.

## Decision

- **One framing.** The picture is always the strip's width plus 128px, centred on the pair of eyes,
  and the strip's height and slant are functions of its width. All editions share this, in CSS.
- **Nine dot plates, scaled down only.** Each is drawn for a range of windows and shown at about 3/4
  to full size. Changing plate changes the size of the dots, not the picture.
- **Print between 1x and 2x** is the exception: browser zoom and scaled desktops. There dots are even
  at 1.4 to 1.95 device pixels per plate pixel, so a smaller plate is shown larger. The file still
  has a pixel for every device pixel, but the dots are up to 1.7 times their usual size.
- **Night is one responsive image**, chosen by the browser from six widths.
- **It opens in time.** The scroll animation ends when the whole strip is on screen.
- Sizes are in `EYES` in `src/lib/art.ts`; `EyesPlate` turns them into sources.

## Alternatives rejected

- **More fixed crops.** To keep each jump under a tenth needs over twenty plates per edition.
- **One fluid file.** Its dots would be below a pixel on phones and enlarged on wide screens.

## Consequences

- New art for the strip needs nine files each for print and comic and six widths, twice, for night,
  all the same crop and centred on what must stay in the middle.
- Past 3968px the picture is wider than its largest dot plate and the source painting. It is
  enlarged from there: no empty ends, but softer.
- Every other plate is still never scaled.
