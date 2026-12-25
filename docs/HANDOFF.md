# Handoff: read this first, rewrite it last

For whoever does the next card, batch or section. One page, always about *now*: the session that finishes something
rewrites "Where it stands" and "The next card" before it stops. History goes in NOTES.md, not here.

## The credo, in Mike's words

His own words from December 24, 2026, with typos fixed and some quotes shortened. They apply to every card in every section.
Read them before writing, and hold the finished card up against them.

> "In the end I want the content to be **always updating, full rich, accurate, current, historical, referential, full of
> media and or links to it, images**. I want to hit **every card**. Just really make this the **smoothest learning site
> for myself and others** if they happen upon that."

> "**Robust** is the word." (About a card that was "sparse of info": "so much about this, for example archaeology and other
> fields of study linked to this.")

> "We can take our time and be **thoughtful about every piece** of this."

> "Be **thorough and cool and educational and keep me wanting to learn**."

> "But **we don't want to make things up**."

> "Some of these may not have papers or studies behind them. Maybe we **present the lack** because of that? (Start doing our
> own?)"

> "It may need to be **more referential**: for the items listed and presented, links to the town and maybe some festival or
> museum or other dedicated to the crater or item in the card." "Just shouldn't be text and it not being referenced or
> elaborated upon further, **like a news site with only headlines**."

> "The story thing is maybe **not very informational or gripping**, but also **distracting to the site and its content**."
> (Why the splashy rides are only a side link.)

> "I want **all the credo items I said** applied to this as was for Impacts, same philosophy and such. However, we have to
> **approach each section differently** because of the content itself and number of items."

> "Make this **relevant, current and always current, and always gripping and accurate. Referential is key.**"

> "All handoffs between sessions, cards and sections have to be **descriptive enough for success on the next page, with
> consistency, accuracy, gripping content**: our credo."

He's also "open to changing names" in every section. Impacts may get a wider name now that it
  also lists passing asteroids: Mike floated "Impacts & Wanderers" on December 25, 2026, and was offered "Impacts & Near Misses"
  and "Impacts & Flybys". Not decided, so ask before touching it.

## The credo as a check, before a card is called done

| His word | What to check |
| --- | --- |
| Accurate | Every number and quote was read on the page it links to, this session. Not from memory, not from a search summary. |
| Current | Searched for news from the last few months. "Where it stands" has a date. Live readings show their age, and old ones say so. |
| Always current | Anything that will go out of date is in "Recheck" below, or reads from a live source. |
| Historical | The story runs from the first people who noticed to this year. |
| Referential | Every item links somewhere. `node tools/check-cards.mjs --links` finds the ones that don't. |
| Robust | Each field of science by name, how settled it is, what nobody knows, lore, oddities, places to go. |
| Media | Real pictures, each one opened and looked at, with a visible credit. |
| Gripping | Each heading makes you want the next line. Tell what happened to someone, then the fact. Short, plain sentences. |
| Never made up | No source, no sentence. Nothing found? Say that on the card. |
| Consistent | Same tabs, fields and tone as the model card. Differences are on purpose, and written down here. |

## Where it stands (December 25, 2026)

- **Impacts:** done, Mike says (December 25, 2026): 81 cards and the new **Passing by** tab, on beta. Not live; that needs his OK.
  Passing by is `assets/neo-list.js` and `neo-map.js` (shared with today's Space Weather page and the ride) plus
  `concepts/passing.css`. US units, local time, JPL's own uncertainty shown, reloads hourly.
- **Sun & Space Weather** (Mike's name for it; address stays `/spaceweather`): **the Sun card is done on beta** and is the
  sample for the section: `https://beta.astrolaboratory.net/concepts/card?id=sun`. It needs his OK before the next card.
- 13 cards to go. Big: sunspots and the 11-year cycle, solar flares, the solar wind, solar storms, auroras. Smaller: 774,
  Carrington 1859, New York Railroad 1921, Quebec 1989, Halloween 2003, the 2012 miss, Starlink 2022, Mother's Day 2024.
- Page tabs shown to Mike, built after the cards: Right now, Cards, Aurora tonight, Famous storms, How it works. The asteroid
  list now lives in Impacts, so leave it off the new page and link to `/concepts/impact-cards#passing`.
- Then The Record (home), then the queue in CONTENT-PLAN.md, "The order".

## How this section differs from Impacts

- Cards live in `concepts/sun-cards.json`: `load("sun-cards")` and `save(data, "sun-cards")` in `tools/cards/save.py`.
- `panel` puts live readings at the top of the first tab: `suvi` (the Sun's picture), `spots`, `flare`, `wind`, `distance`. Give a card the ones that
  fit it. Add a new one to `READS` in `concepts/card-sun.js`: what it is, the value, and a note that says how old it is.
- `inside` makes the "Inside and out" tab (the cutaway). Only the Sun has it.
- `howTab` renames "How it happened". The Sun's says "How it shines".
- New side drawings go in `CardDraw` in `card-sun.js`, not in `card-more.js`.
- All live data comes from `services.swpc.noaa.gov`, already allowed and named in privacy.html. **Not Helioviewer:** it can
  hand back days-old pictures as if they were new. Today's Space Weather page still uses it (to-do #1d9h9).
- No ESA pictures without the license line and a change to `/sources`. Link to ESA's page instead.

## The next card: sunspots and the 11-year cycle

Copy `C:\TEMP\AstroLAB-card-work\sun.py`, the Sun's writer. Leads, to be read again before use:

- **Live:** `spots`, plus where we are in the cycle. NOAA has the daily sunspot number (`json/solar-cycle/swpc_observed_ssn.json`), every
  month since 1749 (`observed-solar-cycle-indices.json`) and the forecast (`predicted-solar-cycle.json`). All three answered on December 24.
- **Current:** `stce.be/content/sc25-tracking` tracks this cycle monthly. It peaked at 160.9 in October 2024.
- **The number is odd, and worth explaining:** ten for each group plus one for each spot. On December 25 that was 2 groups and
  6 spots, so 26.
- **Story:** China 364 BC, John of Worcester's drawing in 1128, Harriot in December 1610, the years the spots nearly vanished,
  Herschel comparing spots with wheat prices. Wikipedia's Sunspot page covers most of these.
- **Our own look:** we have almost 280 years of monthly counts. Measure how long the cycles really run, and label it as ours.
- **Pictures already here:** `sun-bigspot` (October 2014) and `sun-loops2`. The Inouye telescope has sharp sunspots on Commons, CC BY.

## Recheck

| What | When |
| --- | --- |
| Did Solar Orbiter's Venus flyby (December 24, 2026) work? The Sun card says we haven't seen ESA confirm it. | Next session |
| Parker's 31st pass: update the Sun's "Where it stands". NASA posts at `science.nasa.gov/blogs/parker-solar-probe` | March 2027 |
| The two December 2026 heating studies: any answer or reply? | Spring 2027 |
| Griffith and McDonald: days and the $5 price | Each year |
| The August 2, 2027 eclipse: becomes "what happened" | August 2027 |

## Lessons that save time

- **Old pages lie politely.** Sunspot, New Mexico still advertises tours, but it closed in January 2026. Look up every place to visit.
- NASA's picture library (`images-api.nasa.gov`) is faster than Commons and its credits are clear. Commons search is often busy;
  `pics.mjs get` with an exact file name still works then.
- Pages that refuse scripts: Smithsonian Magazine, phys.org, SciTechDaily, State Department. ScienceDaily and the university's own page usually have the same story.

## Words to start the next chat with

> Skip the opening sync. Read docs/HANDOFF.md first, credo and all, then docs/CARD-RECIPE.md. I've looked at the Sun card:
> (OK, or what to change). Then do the sunspots card on beta to the same standard, and rewrite HANDOFF.md before you stop.
