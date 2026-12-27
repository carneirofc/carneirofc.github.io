# 25. Screenshots beside the art

- **Status:** Accepted
- **Date:** 2026-12-27

## Context

The project cards showed only painted art, so nobody could see what the apps look like.
Several of them have an interface worth showing.

## Decision

- **A project may have one screenshot**, named in `src/lib/screenshots.ts` and described
  in both languages in its `i18n.ts` entry. It links to the full picture.
- **On a featured card it is an inset panel** over the art, opposite the gutter when the
  card has two pictures. The card keeps its height. In the list of other projects it
  stands beside the text.
- **Screenshots show invented data only.** Each project takes its own from mock data, in
  its own repository, and this site copies the result.
- They are ordinary images: scaled freely, the same in all three editions.

## Alternatives rejected

- **Replacing the art.** The cards would lose the look of the rest of the site.
- **A gallery or lightbox.** More script for what a link does.
- **Loading them from the projects' repositories.** Visitors only contact this origin.

## Consequences

- A screenshot goes stale when its app changes, and has to be copied again.
- A test fails when a named screenshot lacks its full picture or its thumbnail.
