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
- **Sun & Space Weather** (address stays `/spaceweather`): three of 14 cards are finished on beta.
  - The Sun, the sample for the section: `https://beta.astrolaboratory.net/concepts/card?id=sun`
  - Sunspots and the 11-year cycle: `https://beta.astrolaboratory.net/concepts/card?id=sunspots`. **No verdict yet:** his last
    message still had the blank "(OK, or what to change)" in it.
  - Solar flares: `https://beta.astrolaboratory.net/concepts/card?id=flares`. Mike hasn't seen it yet.
- 11 cards to go. Big: **the solar wind (next)**, solar storms, auroras. Smaller: 774, Carrington 1859,
  New York Railroad 1921, Quebec 1989, Halloween 2003, the 2012 miss, Starlink 2022, Mother's Day 2024.
- Page tabs shown to Mike, built after the cards: Right now, Cards, Aurora tonight, Famous storms, How it works. The asteroid
  list now lives in Impacts, so leave it off the new page and link to `/concepts/impact-cards#passing`.
- Then The Record (home), then the queue in CONTENT-PLAN.md, "The order".

## How this section differs from Impacts

- Cards live in `concepts/sun-cards.json`: `load("sun-cards")` and `save(data, "sun-cards")` in `tools/cards/save.py`.
- `panel` puts live readings at the top of the first tab. Give a card the ones that fit it:
  - Pictures: `suvi` (the Sun in ultraviolet), `white` (ordinary light, with NOAA's spot groups ringed and Earth to scale) or
    `hot` (teal light, where flares stand out).
  - Readings: `spots`, `number` (the sunspot number), `biggest` (the biggest group against Earth), `age` (how far into the
    cycle, from the card's `cycle` field), `flare`, `odds` (NOAA's chance of an M or X flare), `wind`, `distance`.
  - `week`: a chart of the last seven days of flares, under the panel (`concepts/card-flares.js`).
  - New readings go in `READS` in `concepts/card-sun.js`: what it is, the value, and a note that says how old it is. One that
    fails is left out and tried again after 15 seconds, because NOAA rewrites its files every minute.
- `inside` makes the "Inside and out" tab (the cutaway). Only the Sun has it.
- Our own measuring, one tab per card that has it: `count` is "The 280-year count" (`card-count.js`, sunspots), `years` is
  "50 years of flares" (`card-flares.js`). Each has a chart, a slider, a table, what we found, and how we did it.
- `howTab` renames "How it happened": "How it shines", "How a spot happens", "How a flare happens".
- Side drawings go in `CardDraw` in `card-sun.js`, not in `card-more.js`. There now: `wind`, `arch`, `block`, `drift`, `snap`,
  `slam`, `mute` (radio swallowed) and `race` (light against the cloud).
- All live data comes from `services.swpc.noaa.gov`, already allowed and named in privacy.html. **Not Helioviewer:** it can
  hand back days-old pictures as if they were new. Today's Space Weather page still uses it (to-do #1d9h9).
- No ESA pictures without the license line and a change to `/sources`. Link to ESA's page instead.

## The next card: the solar wind

Copy `C:\TEMP\AstroLAB-card-work\flares.py`, the newest writer. These are leads from search summaries and quick looks, **not
read yet**, so read each page before using it:

- **Live**, under `services.swpc.noaa.gov`: `products/summary/solar-wind-speed.json` (already the `wind` reading),
  `products/summary/solar-wind-mag-field.json`, and `products/geospace/propagated-solar-wind-1-hour.json` (7 KB). The old
  `products/solar-wind/plasma-7-day.json` files are **gone (404)**, and `json/rtsw/rtsw_wind_1m.json` is 2.5 MB, too heavy for a phone.
  Does anything on the live site still use the gone ones? Check.
- **Current:** NOAA's SOLAR-1 (it was SWFO-L1) reportedly became the working solar wind monitor on June 10, 2026
  (`ospo.noaa.gov/data/messages/2026/06/MSG_20260610_2105.html`). Whether it replaces DSCOVR and ACE wasn't clear.
- **New science:** NASA's PUNCH put out what's called the first 3D view of the solar wind, December 2026 (find NASA's own page).
  University of Arizona, January 29, 2026: the shell where the wind breaks free. Mid-2026: tiny "jetlets" may feed it. No study
  from November or December on where it starts turned up in one search; look again.
- **Story:** comet tails (Biermann, 1951), Eugene Parker's 1958 paper, turned down until the editor stepped in, then Luna 2 in
  1959 and Mariner 2 in 1962. NASA's `pwg.gsfc.nasa.gov/Education/whsolwi.html` and Physics Today's piece on Parker are good starts.
  Also look up May 1999, when the wind is said to have nearly stopped for a day; the search didn't confirm it.
- **Worth explaining:** fast and slow wind, holes in the outer atmosphere, what "one million mph" means when the gas is almost
  nothing, and where it ends (Voyager; link that card).
- **Our own look:** NASA's OMNI data has hourly solar wind since 1963. Speed against the cycle, or the fastest and slowest day
  ever. Not looked at yet.

## Recheck

| What | When |
| --- | --- |
| Did Solar Orbiter's Venus flyby (December 24, 2026) work? The Sun card says so far unknown; change it when ESA reports. Not searched again during flares. | Every session until answered |
| Flares: 2026's strongest (X8.1, February 1), the last X flare (July 4) and the 50-year count. `python flare/count.py` in the card-work folder, after downloading the new GOES list, then `flares.py`. Change the static numbers (854, 36, 12,495) too | January 2027, then yearly |
| Flares: has this cycle had an X10 that faced us? The "giants come late" finding says no | After any big flare |
| MUSE launches: flares says late 2027 at the earliest | Mid-2027 |
| Big Bear Solar Observatory's 2027 tours: flares has the 2026 dates | April 2027 |
| Belgium's cycle 25 page (`stce.be/content/sc25-tracking`): next update due. Sunspots and flares quote the October 2026 one | February 2027 |
| Parker's 31st pass: update the Sun's "Where it stands". NASA posts at `science.nasa.gov/blogs/parker-solar-probe` | March 2027 |
| The two December 2026 heating studies: any answer or reply? | Spring 2027 |
| Greenwich's Royal Observatory: sunspots says it's closed. A phased reopening was reported for summer 2027, finished in 2028 | Summer 2027 |
| The August 2, 2027 eclipse: becomes "what happened" | August 2027 |
| Griffith, McDonald ($5), Mount Wilson ($20, no tours January to March) and Lowell: days and prices | Each year |
| Cycle 26 forecasts: the English team said it would know better in two years | Mid-2028 |
| Cycle 26 begins: change the `cycle` field on sunspots and flares, the "Fading" line and the static numbers in the count tab | When Belgium or NOAA says so |

## Lessons that save time

- **Read the original, not the retelling.** A search summary said a 1705 "flash of lightning" was maybe the first flare. The
  letter itself says each flash lasted a second and he'd seen it more than once, which changed the story.
- **Reread your own sentences against the page at the end.** On flares that caught a made-up year, a wrong total and "indoors".
- **Check a count against someone else's.** Our flare totals for 1989 and 1991 match Belgium's exactly. Old flare reports (before
  2017) need times 1.43, and before 1981 the files hold whole numbers in a different layout.
- **Old pages lie politely.** Sunspot, New Mexico still advertises tours, but it closed in January 2026. Look up every place to visit.
- On a wide screen the title covers the lower left of the top picture. Crop so the interesting part sits right of center.
- After a beta deploy wait 15 seconds. Sooner, you get a mix of old and new files and a script error that isn't real.
- To replace a picture that's already shrunk, take its name out of `sizes.json` first, or `shrink.py` skips it.
- NOAA's sunspot positions are for the end of the day listed, so the page has to turn the Sun to match the picture.
- `card.js` loads other stylesheets too. Name new classes after their file (`count-say`, not `say`), or they pick up stray rules.
- NASA's picture library (`images-api.nasa.gov`) is faster than Commons and its credits are clear; its files need `https`, not `http`.
  Commons search is often busy; `pics.mjs get` with an exact file name still works then, and a Wikipedia page's picture list gives the names.
- Pages that refuse scripts: Smithsonian Magazine, phys.org, SciTechDaily, State Department, EurekAlert, McDonald Observatory. The university's own
  page usually has the same story. A 403 from these isn't a dead link. `mtwilson.edu` needs `curl -k`. Lowell, St Andrews and
  AGU news refuse a plain check but open in `tools/cards/read.mjs`.
- `check-cards.mjs --links` goes through all 84 cards and is slow. Run it once at the end, and let all of its output show.
- `batch-shots.mjs` (in the card-work folder; ids joined by commas) reports the live picture as "broken" on some tabs. It just
  hasn't loaded yet; `shots.mjs` waits longer and shows it.
- Run `npm test` by itself; its timing check trips on a busy PC. Rerun once before worrying.

## Words to start the next chat with

> Skip the opening sync. Read docs/HANDOFF.md first, credo and all, then docs/CARD-RECIPE.md. Sunspots card: (OK, or what to
> change). Solar flares card: (OK, or what to change). Then do the solar wind card on beta to the same standard, and rewrite
> HANDOFF.md before you stop.
