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

He's also "open to changing names" in every section. Impacts is now **Impacts & Near Misses** (Mike picked it, December 25, 2026). Its addresses stay the same.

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

- **Impacts & Near Misses:** done, Mike says: 81 cards and the **Passing by** tab, on beta. Not live; that needs his OK.
- **Sun & Space Weather** (address stays `/spaceweather`): two of 14 cards are finished on beta.
  - The Sun, the sample for the section: `https://beta.astrolaboratory.net/concepts/card?id=sun`
  - Sunspots and the 11-year cycle: `https://beta.astrolaboratory.net/concepts/card?id=sunspots`. Mike hasn't seen it yet.
- 12 cards to go. Big: **solar flares (next)**, the solar wind, solar storms, auroras. Smaller: 774, Carrington 1859,
  New York Railroad 1921, Quebec 1989, Halloween 2003, the 2012 miss, Starlink 2022, Mother's Day 2024.
- Page tabs shown to Mike, built after the cards: Right now, Cards, Aurora tonight, Famous storms, How it works. The asteroid
  list now lives in Impacts, so leave it off the new page and link to `/concepts/impact-cards#passing`.
- Then The Record (home), then the queue in CONTENT-PLAN.md, "The order".

## How this section differs from Impacts

- Cards live in `concepts/sun-cards.json`: `load("sun-cards")` and `save(data, "sun-cards")` in `tools/cards/save.py`.
- `panel` puts live readings at the top of the first tab. Give a card the ones that fit it:
  - Pictures: `suvi` (the Sun in ultraviolet) or `white` (ordinary light, with NOAA's spot groups ringed and Earth to scale).
  - Readings: `spots`, `number` (the sunspot number), `biggest` (the biggest group against Earth), `age` (how far into the
    cycle, from the card's `cycle` field), `flare`, `wind`, `distance`.
  - New ones go in `READS` in `concepts/card-sun.js`: what it is, the value, and a note that says how old it is.
- `inside` makes the "Inside and out" tab (the cutaway). Only the Sun has it.
- `count` makes "The 280-year count" tab (`concepts/card-count.js`): a chart of every month since 1749, a slider through the
  cycles, and what we found. Only sunspots has it. It's the model for "do our own measuring".
- `howTab` renames "How it happened": "How it shines", "How a spot happens".
- Side drawings go in `CardDraw` in `card-sun.js`, not in `card-more.js`. Sunspots added `wind`, `arch`, `block` and `drift`.
- All live data comes from `services.swpc.noaa.gov`, already allowed and named in privacy.html. **Not Helioviewer:** it can
  hand back days-old pictures as if they were new. Today's Space Weather page still uses it (to-do #1d9h9).
- No ESA pictures without the license line and a change to `/sources`. Link to ESA's page instead.

## The next card: solar flares

Copy `C:\TEMP\AstroLAB-card-work\sunspots.py`, the newest writer. These are leads from search results and quick looks, so
read each page before using it:

- **Live** (all answered December 25, under `services.swpc.noaa.gov/json/`): `goes/primary/xray-flares-latest.json` (the last flare, already
  the `flare` reading), `goes/primary/xray-flares-7-day.json` (a week of flares, 7 KB, good for a small chart), and
  `solar_probabilities.json` (NOAA's odds of an M or X flare for the next three days; a natural new reading). Skip
  `xrays-7-day.json`: 4.6 MB, too heavy for a phone.
- **Current:** the strongest flare found so far for 2026 is February 1, region 4366. NASA and NOAA say X8.1, Space.com says X8.3. Not
  confirmed as the year's biggest. NASA posts each strong one at `science.nasa.gov/blogs/solar-cycle-25`.
- **New science:** ESA, January 2026, "Magnetic avalanches power solar flares" (Solar Orbiter). St Andrews, September 2025:
  flares may be over six times hotter than thought. December 2024: loops that flicker hours before a flare. No study from
  November or December 2026 turned up in one search; look again.
- **Story:** Carrington and Hodgson each saw the first one on September 1, 1859. The biggest measured was November 4, 2003: it maxed
  out the detectors, was first put at X28, and later at about X45. Keep Carrington short, because 1859 gets its own card.
- **Worth explaining:** the letters (A, B, C, M, X, each ten times the last), and why a flare isn't the same as a solar storm.
- **Our own look:** a flare list long enough to count would show how flares follow the cycle, or how much rarer each step up is.
  `ngdc.noaa.gov/stp/space-weather/solar-data/solar-features/solar-flares/x-rays/goes/xrs/` answers; what's in it is unread.
- **Pictures:** none chosen yet. NASA's Solar Dynamics Observatory is the first place to look.

## Recheck

| What | When |
| --- | --- |
| Did Solar Orbiter's Venus flyby (December 24, 2026) work? Searched again December 25: nothing yet. The Sun card says so; change it when ESA reports. | Every session until answered |
| Belgium's cycle 25 page (`stce.be/content/sc25-tracking`): next update due. Sunspots quotes the October 2026 one | February 2027 |
| Parker's 31st pass: update the Sun's "Where it stands". NASA posts at `science.nasa.gov/blogs/parker-solar-probe` | March 2027 |
| The two December 2026 heating studies: any answer or reply? | Spring 2027 |
| Greenwich's Royal Observatory: sunspots says it's closed. A phased reopening was reported for summer 2027, finished in 2028 | Summer 2027 |
| The August 2, 2027 eclipse: becomes "what happened" | August 2027 |
| Griffith, McDonald ($5) and Mount Wilson ($20, no tours January to March): days and prices | Each year |
| Cycle 26 forecasts: the English team said it would know better in two years | Mid-2028 |
| Cycle 26 begins: change sunspots' `cycle` field, its "Fading" line and the static numbers in the count tab | When Belgium or NOAA says so |

## Lessons that save time

- **Old pages lie politely.** Sunspot, New Mexico still advertises tours, but it closed in January 2026. Look up every place to visit.
- **Reread your own sentences against the page at the end.** On sunspots about ten small touches ("nobody followed it up")
  went further than the source did.
- NOAA's sunspot positions are for the end of the day listed, so the page has to turn the Sun to match the picture.
- `card.js` loads other stylesheets too. Name new classes after their file (`count-say`, not `say`), or they pick up stray rules.
- NASA's picture library (`images-api.nasa.gov`) is faster than Commons and its credits are clear; its files need `https`, not `http`.
  Commons search is often busy; `pics.mjs get` with an exact file name still works then, and a Wikipedia page's picture list gives the names.
- Pages that refuse scripts: Smithsonian Magazine, phys.org, SciTechDaily, State Department, EurekAlert, McDonald Observatory. The university's own
  page usually has the same story. A 403 from these isn't a dead link. `mtwilson.edu` needs `curl -k`.
- `batch-shots.mjs` reports the live picture as "broken" on some tabs. It just hasn't loaded, because that tab isn't open.
- Run `npm test` by itself; its timing check trips on a busy PC.

## Words to start the next chat with

> Skip the opening sync. Read docs/HANDOFF.md first, credo and all, then docs/CARD-RECIPE.md. I've looked at the sunspots card:
> (OK, or what to change). Then do the solar flares card on beta to the same standard, and rewrite HANDOFF.md before you stop.
