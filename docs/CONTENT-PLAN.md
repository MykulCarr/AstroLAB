# Content plan: every card, done properly

Draft for Mike, 2026-12-24. Nothing here is built until he agrees to it. Beta first, always.
It replaces the "discovery center" plan in NOTES.md (same date).

## The goal, in Mike's words

"Always updating, full rich, accurate, current, historical, referential, full of media and or
links to it, images. I want to hit every card. The smoothest learning site for myself and others."
And: take our time, fully planned.

## What changed from the last plan

- **Content comes first.** Opening a page shows the subject, not a show.
- **Rides become a side trip.** Each page can have one, behind a small "Take the ride" link. It never
  starts itself and nothing on the page depends on it. Storm and Impacts are built and stay as they are.
- "Discovery center", "lobby" and "hall" are dropped as names.

## Where we are (counted 2026-12-24)

| Cards | How many | What's missing |
| --- | --- | --- |
| Missions | 162 | 113 have no "checked" date (10 of those are missions not yet finished), 19 have no links |
| Messier objects | 110 | 63 have no description at all; no links |
| Impacts | 62 | 52 of the 62 use Wikipedia as their link; no checked dates in a shared data file |
| Events in the five Deep Sky pages | 61 | no checked dates (each has a link) |
| Research programs (Currents) | 56 | 13 have a full page, the rest are a paragraph |
| Comets | 56 | text and sources are strong already |
| The Frontier | 24 | written straight into the page, so no tool can check them |
| Moon features | 14 | one line each, no links |
| Our Place in Space | 13 | text and sources are fine |
| Deep Sky subjects | 12 | text and sources are strong already |
| Planets | 8 | facts are fine, highlights are one line each |
| **Total** | **578** | **None of them has a picture or a video** |

Also 83 research papers, 50 glossary terms, Skywatch and the guides, which need links to and from
the cards more than they need rewriting. The live sections (launches, fireballs, space weather) already
have pictures and update themselves.

So the writing is mostly good. The gaps are pictures, video, sources on the thinner cards, and links
between cards.

## What a finished card has

1. **A picture**, with a visible credit. If no real one exists, an artist's view labeled as that.
2. **What it is**, in one plain sentence.
3. **Why it matters**, short.
4. **The story**, in dated steps.
5. **Where it stands now**, with a date. Finished things say how they ended.
6. **Key numbers**, in US units.
7. **More to see:** more pictures, and a video where a good official one exists (plays only after a tap).
8. **Sources:** the official page first, then the paper or archive. Wikipedia is extra, never the only one.
9. **Related cards:** the comet links to its mission, the mission to its planet, the planet to tonight's sky.
10. **Checked on** a date, against a named source.

A small card can skip a line that has nothing true to say. It can't skip 1, 2, 8 or 10.

## What a page looks like

Top to bottom, the same everywhere: what's happening now, then the cards (picture first, searchable
and filterable as today), then the history as a timeline, then sources. Tapping a card opens its full
story at its own address, so it can be shared. "Take the ride" sits quietly near the top.

## Keeping it current without anyone remembering

- **A card checker** (one script) lists which cards miss what. It runs weekly with the existing
  curation check, and /admin shows the score per section.
- **Checked dates expire.** Active subjects come up again after 30 days, finished history after a
  year. The weekly email lists what's due.
- **News matching** already flags headlines that name a mission, program or Deep Sky subject.
  Extend it to comets and impacts.
- **Link checking** already runs weekly. Extend it to pictures and videos.
- What can't be automated: reading a source and deciding what's true. That stays a Claude session, in
  small batches. Anything unconfirmed goes to `data/open-questions.json` and is labeled on the page.

## Pictures and video: the rules

- Mostly NASA, NOAA, USGS and other public-domain sources, then Creative Commons with the credit it
  asks for. Each picture's license is checked and recorded with the card.
- Copies are stored on our own site, never loaded from someone else's, so visitors stay private.
- Two sizes each. At roughly 100 KB apiece, 578 cards come to about 120 MB. That is too much to
  keep in Git comfortably, so they'd go in the Cloudflare storage we already use (free up to 10 GB),
  in a public area kept apart from the private Observatory photos.

## The order

Each step ends on beta with Mike looking at it. Nothing goes live without his OK.

0. **Agree on this plan.**
1. **Three sample cards**, finished completely, to settle the look: one mission, one impact, one Messier object.
2. **The tools:** picture storage, the card checker, the score on /admin.
3. **Impacts, all 62.** The pilot: a real page, small enough to learn from. Fix the recipe here.
4. **Missions, 162**, in batches: the 10 unfinished and unchecked ones first, then the famous ones, then the rest.
5. **Planets, the Moon and Our Place in Space**, 35.
6. **Deep Sky and its five pages**, 73.
7. **Messier**, 110. Mostly pictures, descriptions and "what you'll really see".
8. **Comets**, 56, then **Currents**, 56, then **The Frontier**, 24.
9. **The front page**, last, because by then it has real content to show.
10. **Rides** for the other pages, only once their content is done.

Alongside, as each page comes up: US units and dates, and the known bugs in TODO.md.

## Questions for Mike

1. Is the card list above right? Anything missing or not worth it?
2. Is Impacts the right pilot, or would he rather start with Missions?
3. Can the pictures go in Cloudflare storage as described?
