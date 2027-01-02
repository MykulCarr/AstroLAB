# Content plan: every card, done properly

Agreed by Mike, 2026-12-24. Beta first, always. Step 1 (three sample cards) is on beta, waiting for his look.
It replaces the "discovery center" plan in NOTES.md (same date).

## The goal, in Mike's words

All of them, word for word, are at the top of [HANDOFF.md](HANDOFF.md), with where things stand and what the next card needs.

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
8. **Sources:** the official page and the paper where they exist. Wikipedia and Atlas Obscura count as good
   sources too (Mike, 2026-12-24).
9. **Related cards:** the comet links to its mission, the mission to its planet, the planet to tonight's sky.
10. **Checked on** a date, against a named source.

A small card can skip a line that has nothing true to say. It can't skip 1, 2, 8 or 10.

**Robust, not sparse** (Mike, after seeing Chicxulub, 2026-12-24). A famous subject gets the depth it deserves:

11. **The science, field by field:** geology, fossils, archaeology, climate, oceans, chemistry, whatever has
    touched the subject. Each finding has its own source and says whether it's settled or still argued.
12. **Where it is:** on a globe, plus real satellite pictures and the shape of the land, with a scale bar.
    As detailed as we can get.
13. **What nobody knows yet.** If there's no study behind something, say so plainly: the gap is worth showing.
14. **Our own look,** where public data lets us measure something ourselves. Always labeled as ours, with how
    it was done and what it can't show. It's a measurement, never dressed up as a published study.
15. **No picture anywhere?** Draw it from real data, labeled as ours.

**Suspected things get cards too,** in their own group, each with a plain verdict: very likely, still argued,
or not an impact. They're never mixed in as facts.

## The template, and how deep each card goes

Chicxulub is the model (Mike, 2026-12-24: "be thorough and cool and educational and keep me wanting to learn").
Its tabs, in order:

| Tab | What it holds |
| --- | --- |
| At a glance | why it matters, what you'll really see, where it stands, key numbers |
| Story | how people found it and worked it out |
| How it happened | the physics on a clock, with simple drawings labeled as ours |
| The science | each finding under its real branch name with a plain meaning, how settled it is, and its sources; then what nobody knows yet |
| Where | picture from above with places named, the slice line and its traveling dot, the slice, a globe, what's there now, what the drill met |
| Go and see | museums, towns, trails, festivals and dig days, at the site or elsewhere, with a picture, what to expect and links |
| Lore and oddities | the name, beliefs, tales of the finding, strange facts, each with a source |
| Pictures, Sources | everything, credited |

Three tiers (`tier` on each card; `tools/check-cards.mjs` asks for the right things):

1. **The giants:** every tab.
2. **Most cards:** story, science, where, and something odd or unknown.
3. **Small falls and near misses:** story, where it stands, and one bit of science or something odd. New ones
   get this straight away, because what just happened is what we want to know first.

**The smaller cards use one page, or tabs when they outgrow it** (Mike approved it on Sutter's Mill, 2026-12-24).
Tiers 2 and 3 hold: why it matters, where it stands, up to four numbers, the story in 3 or 4 dated steps, two or
three things worth knowing (each with its branch of science, or an odd fact), one or two places to go and see, a
globe, and sources. About 350 to 600 words. `concepts/card-short.js` picks the layout: one page when the words about
fill one, tabs when there are more or the card has its own map. Suspected impacts also give the case for and against.

**Nothing on a card is a dead end** (Mike, 2026-12-24: "like a news site with only headlines" is what to
avoid). Every place, story step, number, finding, open question and odd fact links to somewhere you can
read more. The card checker lists the ones that don't. If a crater has no museum or festival, link the
town and say plainly that none was found; opening hours are always "check before you go".

**Never make it up.** If a tab has nothing true to say, the card doesn't show it.

## What a page looks like

**Tabs, not one long scroll** (Mike's idea, 2026-12-24). A page has a few tabs under its name, for
example Impacts: Cards, Timeline, Map, Latest fireballs, Passing by, How it works. Tapping a card opens its full
story at its own address, with its own tabs: At a glance, Story, Pictures, Sources. Every tab has a
link that can be shared, works from the keyboard, and is still found by the browser's own search.
Related cards and "Take the ride" sit below, whichever tab is open.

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
  in a public area kept apart from the private Observatory photos. Agreed 2026-12-24.
- For the full set, use a separate public bucket with its own address, not the `/pics/` route the
  samples use. That route costs one Function call per picture, out of 100,000 free a day, and a page
  of 60 cards would eat through that. It's fine for the odd video.
- **Done December 26, 2026:** bucket `astrolab-pics` at `pics.astrolaboratory.net`. Mission pictures live there; older cards' can follow.
- Keep the originals somewhere besides that bucket, or a script that can fetch them again.
- A picture on a NASA page isn't always NASA's: its Chelyabinsk photos belong to the photographer. Read
  the credit every time.

## The order

Reordered by Mike, 2026-12-24, once Impacts was finished: the first two pages of the site come next, then the rest.
One section at a time, one card at a time. Each step ends on beta with Mike looking at it. Nothing goes live
without his OK.

**The same for every section (the credo):** everything in "What a finished card has" and "The template" above. Robust,
not sparse. Every field of science by name. What's settled, what's argued, what nobody knows. Lore and odd facts. Real
pictures with credit. Places to go and see. Nothing is a dead end, and nothing is made up. As much as we can know
about each subject.

**Different for every section:** the list of cards, the tabs, how many get the full treatment, and what's live. So each
section starts the same way, before any card is written: list its cards, say which are big and which are small, pick its
tabs, finish **one** card as the sample, and get Mike's OK on that.

**Names are open, in every section** (Mike, 2026-12-24). The section's name, its tabs, its groups and its cards can all
change if a plainer or better one exists. Offer name ideas along with the card list; Mike picks. **Impacts** is now
**Impacts & Near Misses**. Page addresses stay as they are unless Mike says otherwise, because other sites and saved links point at them.

Done: the plan, three sample cards, the card tools, and **Impacts** (81 cards and the Passing by tab on beta; Mike calls it done; not live).

| # | Section | How many | What makes it different |
| --- | --- | --- | --- |
| 1 | **Sun & Space Weather** (was Space Weather) | 14: 6 big, 8 smaller storms. Done: all on beta with the section’s page, all approved by Mike, checked again January 2, 2027. Not live | It's happening now. Each card puts live readings beside the full story, and says how old the reading is. Big: the Sun, sunspots and the 11-year cycle, flares, the solar wind, solar storms, auroras. Smaller: 774, 1859, 1921, 1989, 2003, 2012, 2022, 2024. Auroras get "go and see". Fix the old Sun pictures (#1d9h9) here. The page's asteroid list moves to Impacts as a "Passing by" tab (Mike, 2026-12-25). |
| 2 | **The Record** (home) | a front page, not a set of cards. Done: on beta and approved by Mike December 25, 2026, checked again January 2, 2027. Not live | It picks from the other sections: what's new, headlines, events, this month. Impacts and Space Weather give it finished cards to show; it gains more as each section is done. Mike liked a full page, not an airy one. |
| 3 | **Planets, the Moon, Our Place in Space** | 33: 8 planets (Earth added, a short one), the Moon, 14 Moon features, 10 stops outward | Few and famous, so nearly all are giants. "Where" becomes a map of the world itself, plus where it is tonight. All 33 and the section’s page are on beta (December 26, 2026). |
| 4 | **Missions** | 162 | Too many for all to be giants: about 20 famous ones in full, the rest short, in batches. Unfinished and unchecked ones first. **All 167 and the section’s page are on beta, all OK (December 27, 2026).** "Where" is where the craft is now; "go and see" is museums and launch sites. |
| 5 | **Launches** and **The Frontier** | live list, and 24 | Launches updates itself, so the work is the rockets and launch sites behind it. Frontier's text has to move out of the page into a data file first, so tools can check it. The list: [LAUNCHES-LIST.md](LAUNCHES-LIST.md), waiting for Mike's OK. |
| 6 | **Fireballs** and **Skywatch** | live lists | Mostly live data. They need "how it works" and "how to read this", and links to the impact cards. |
| 7 | **Comets** | 56 | Text and sources are already strong: mostly pictures, lore, and links to their missions and meteor showers. |
| 8 | **Deep Sky** and its five pages | 73 | Nothing to stand on, so "where" is how far and in what direction, and "how it happened" carries the card. |
| 9 | **Messier** | 110 | Many small ones, 63 with no description. A picture, a description, and what you'll really see in a telescope. |
| 10 | **Currents** | 56 | Research still under way, so "where it stands" leads, and the checks come up most often. |
| 11 | **The Sky, Library** | tools and lists | Last: they mainly need links to and from the finished cards. |
| 12 | **Rides** | optional | Only for sections whose content is done. |
| 13 | **Who's in space** (working name) | about 12 | Proposed January 2, 2027, **not OK'd yet**. Space forces, agencies, universities and companies. Very last, as Mike said. See "Who's in space" below. |

Missions moved after the planets because every mission card links to where it went.

Alongside, as each page comes up: US units and dates, and the known bugs in TODO.md.

## Who's in space: a proposal for the very end

Mike asked (to-do #p8pjh): how are the Space Force and other governments handled here, and should we devote anything to
them, and to universities and companies? He put it "way at the end". Nothing here is built or OK'd.

**How it is today** (counted January 2, 2027, in `data/missions.json` and the live pages):

| Who | Where they show up now | What's missing |
| --- | --- | --- |
| Space agencies | Well covered. They run or share 142 of the 162 live missions (NASA is on 94). The Frontier has blocks by country. | No page says who each agency is |
| Companies | 20 missions are theirs alone, and The Frontier has company blocks | No page for a company as a whole |
| US Space Force and other militaries | Only in passing: who a rocket flew for, which base it left from, who tracked something falling. Launches lists military flights as they come | No military program has a card |
| Universities and labs | Named as the operator or in a credit, such as Johns Hopkins APL on DART | Nobody explains that they build and run many of the missions |

**Suggestion: yes, one small page, last.** About 12 short cards, in four groups:

- **Governments:** NASA, Europe (ESA), China, Russia, India, Japan, and one card for the newer ones.
- **Militaries:** the US Space Force, and one card for other countries' military space work.
- **Universities and labs:** one card on who really builds and runs the spacecraft.
- **Companies:** one card on the launchers, one on the landers and stations.

Each card says who they are, what they do up there, what they have flown (links to our own cards), and where it stands now.
Teachers and students, the audience Mike picked, are the ones most likely to ask "who does this?"

- **Link, don't repeat.** The Frontier's planned "Who's building what" tab already covers what's coming. This page is who they are. If the two
  feel like one when we get there, fold these cards into that tab and skip the page.
- **Military cards stay plain:** what is officially public, what is only reported, and what isn't known, each labeled. No taking sides.
- **Before any card:** Mike OKs the list, the name and one sample card (the Space Force), as with every section.

## The figures site: the original keeps its address, the cards get their own

Mike, to-do #tvfzh: "I'd like to keep the original site, maybe revamp the looks a bit but keep the site as a astro events
weather page. Just dedicated to providing the quick stats for right now and historically in non flashy context. Just
straight figures with nice graphics and organization."

**Decided January 2, 2027 (Mike picked "two separate addresses"):**

- `astrolaboratory.net`: the original, as the figures site. Same addresses as now.
- `learn.astrolaboratory.net`: the new card pages, for learning. Each site links to the other.

**What's on the figures site (a proposal):** the pages with live or dated numbers (home, Space Weather, Impacts, Fireballs,
Comets, Launches, The Sky, Planets and the Moon tonight, This Month). Each has the same order: now, what's coming, then
the past as charts and tables. Short labels, no stories; each subject links to its card for those. The reading pages
(Missions, The Frontier, Currents, Deep Sky, Library) belong with the learning side.

**Sample, on beta since January 2, 2027, waiting for Mike's OK:** `https://beta.astrolaboratory.net/concepts/figures-sun`.
No other page changes before that OK. It leaves out two things today's Space Weather page has: the asteroid list (it
belongs with Impacts) and the aurora outlook by latitude (the aurora map is there).

**What the second address needs, all at go-live, none of it done:**

- A home for it: a second Cloudflare Pages project, with its own beta, deploy script and health checks. Attaching the address to
  the site is Mike's OK, as a live change.
- The card pages' own addresses there (`/` for the front page, not `/concepts/record`), and the `/api` and `/data` files they read.
- Places that name the live host and would treat `learn.` as a stranger: `functions/concepts/card.js` (the "don't list me"
  tag), `assets/astro-shell.js` (the visit counter), canonical and share addresses, `sitemap.xml`, `privacy.html`, COMMANDS.md.

## The US / metric button: dropped

Mike dropped it January 2, 2027 (#8n6cv). The site stays in US units with no switch, so don't propose it again. It was never built.

## Decided (Mike, 2026-12-24)

1. The finished-card list is complete.
2. Impacts is the pilot, and it's the place to be creative with layout (tabs).
3. Pictures go in Cloudflare storage.
4. Cards must be robust: every field of study, the place itself from above, the gaps, and our own measurements.
