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
- **Sun & Space Weather** (address stays `/spaceweather`): nine of 14 cards are finished on beta.
  - The Sun, the sample for the section: `https://beta.astrolaboratory.net/concepts/card?id=sun`
  - Sunspots (`?id=sunspots`), solar flares (`?id=flares`) and solar storms (`?id=solar-storms`): **Mike likes them** (December 25).
  - Auroras (`?id=auroras`): **"looks good"** (December 25).
  - The solar wind (`?id=solar-wind`): **"ok"** (December 25).
  - The tree-ring storm of 774 (`?id=storm-774`): **"good, length and all"** (December 25).
  - The Carrington storm of 1859 (`?id=storm-1859`): **"Yes good"** (December 25).
  - The New York Railroad storm of 1921: `https://beta.astrolaboratory.net/concepts/card?id=storm-1921`. New; Mike hasn't seen it yet.
- 5 cards to go, all famous storms: **Quebec 1989 (next)**, Halloween 2003, the 2012 miss,
  Starlink 2022, Mother's Day 2024.
- The checklist (`/concepts/progress`): when a card is finished, take its name out of `planned` in `concepts/progress.json`. Nobody had, so
  it was listing finished cards as "up next". Fixed December 25.
- Page tabs shown to Mike, built after the cards: Right now, Cards, Aurora tonight, Famous storms, How it works. The asteroid
  list now lives in Impacts, so leave it off the new page and link to `/concepts/impact-cards#passing`.
- Then The Record (home), then the queue in CONTENT-PLAN.md, "The order".

## How this section differs from Impacts

- Cards live in `concepts/sun-cards.json`: `load("sun-cards")` and `save(data, "sun-cards")` in `tools/cards/save.py`.
- `panel` puts live readings at the top of the first tab. Give a card the ones that fit it:
  - Pictures, always first in the list: `suvi` (the Sun in ultraviolet), `white` (ordinary light, with NOAA's spot groups ringed
    and Earth to scale), `hot` (teal light, where flares stand out) `holes` (bronze light, where coronal holes look dark)
    `cloud` (NOAA's live coronagraph: a disk hides the Sun so clouds leaving it show)
    or `oval` (NOAA's map of the northern lights, with a button for the south).
  - Readings: `spots`, `number` (the sunspot number), `biggest` (the biggest group against Earth), `age` (how far into the
    cycle, from the card's `cycle` field), `flare`, `odds` (NOAA's chance of an M or X flare), `wind`, `distance`,
    and for the wind: `rank` (is that a lot?), `left` (when this gust left the Sun), `lands` (when the next one gets here), `thin`
    (particles per cubic inch), `lean` (which way its magnetism points; south sets off storms).
  - For storms: `storm` (is there one now?), `worst` (the last day), `ahead` (NOAA's forecast, about three days). All three and the `kp` chart
    share one small file through `CardStorms.index()`.
  - `protons`: is there a radiation storm now, on NOAA's S scale? For 774, and any storm that had one.
  - For auroras: `reach` (the farthest-south city that has them on its horizon now), `tonight` (the same for the highest forecast in the next 24
    hours) and `moon`. The cities and the index each one needs are the `REACH` list in `card-sun.js`, from SpaceWeatherLive.
  - `kp`: ten days of the storm index, seven past and three forecast (`concepts/card-storms.js`).
  - `week`: a chart of the last seven days of flares, under the panel (`concepts/card-flares.js`).
  - `gale`: the same idea for wind speed (`concepts/card-wind.js`). It waits until the panel is near the screen: its file is 1.1 MB (about 310 KB sent).
  - New readings go in `READS` in `concepts/card-sun.js`: what it is, the value, and a note that says how old it is. One that
    fails is left out and tried again after 15 seconds, because NOAA rewrites its files every minute.
- `inside` makes the "Inside and out" tab (the cutaway). Only the Sun has it.
- Our own measuring, one tab per card that has it: `count` is "The 280-year count" (`card-count.js`, sunspots), `years` is
  "50 years of flares" (`card-flares.js`), `gusts` is "63 years of wind" (`card-wind.js`),
  `storms` is "95 years of storms" (`card-storms.js`), `nights` is "How often, where" (`card-nights.js`, auroras: 18 cities to tap),
  `trees` is "13 trees, one storm" (`card-trees.js`, 774: tap a tree and its line lights up),
  `needles` is "Two needles in London" on 1859 and "A compass in Slovakia" on 1921 (`card-needles.js`: tap a moment and the chart zooms in).
  It fits any storm now: the card gives the tab's name, the file, the lines, the unit and the words in `needles.tab` and `needles.chart`.
  The files are `needles-1859.json` and `compass-1921.json`: one reading a minute, times 100, `null` where there is none.
  Each has a chart, something to pick with, a table, what we found, and how we did it.
- `howTab` renames "How it happened": "How it shines", "How a spot happens", "How a flare happens", "How it blows", "How a storm hits", "How it works", "How a tree catches it", "How it unfolded", "How a storm starts a fire".
- Side drawings go in `CardDraw` in `card-sun.js`, not in `card-more.js`. There now: `wind`, `arch`, `block`, `drift`, `snap`,
  `slam`, `mute` (radio swallowed), `race` (light against the cloud), `vent` (a coronal hole), `free` (where the wind breaks loose),
  `hose` (the spiral), `shield` (Earth's magnetic shield) `bubble` (the edge of the Sun's reach),
  `open` (the shield splits open), `whip` (the tail snaps and the northern lights flare), `girdle` (the ring current), `grid` (current in power lines)
  `puff` (the air swells past a satellite), `rush` (electrons race down to both poles), `ping` (an atom is hit and glows), `tiers` (the colors by height),
  `halo` (the ring from above), `drape` (a curtain from the side and from below), `spray` (protons ahead of the cloud), `make14` (nitrogen becomes
  carbon-14), `breathe` (a tree takes it in), `ring` (the marked ring), `snow` (the marked layer of ice), `hook` (a needle's line: the flash, then the storm),
  `plow` (a first cloud clears the way for a second), `wire` (a telegraph line running on current from the ground),
  `adds` (every mile of line adds a little push, fire at the end), `flaps` (a switchboard with every flap fallen) and `pair` (one wire to the ground, or two that never touch it).
- All live data comes from `services.swpc.noaa.gov`, already allowed and named in privacy.html. **Not Helioviewer:** it can
  hand back days-old pictures as if they were new. Today's Space Weather page still uses it (to-do #1d9h9).
- No ESA pictures without the license line and a change to `/sources`. Link to ESA's page instead.

## How big a famous-storm card is

Set by 774, and Mike said its length is good, so the rest match: the same tabs as the big Sun cards, a bit shorter. About 7 to 9 story steps, 5 or 6 how-steps, 6 to 9 fields of
science, 4 unknowns, 5 or 6 places to go, 3 lore items and 3 or 4 oddities, 8 to 11 pictures. `kind` is "Famous storms", the id is `storm-<year>`.
An own-measuring tab only where there is open data for that storm.

## The next card: the Quebec blackout, 1989

`newyork.py` in `C:\TEMP\AstroLAB-card-work` is the newest writer (`python -I newyork.py x` saves again and keeps its time). If you rerun an old
one, go in order: `wind.py`, `storms.py`, `auroras.py`, `storm774.py`, `carrington.py`, `newyork.py`, because each adds its own link to the earlier cards.
A new tab also needs its name in the three lists in `tools/check-cards.mjs`, a script line in `card.html`, and a new `?v=` stamp everywhere (now `2026-12-25q`).
1921 keeps saved pages in `ny21/`; copy `f.py` and `q2.py` (the quotation check; change the writer's name in it) from there. The id is `storm-1989`.

Already told elsewhere, so only a line and a link: the solar storms card has the March 13 blackout in its story; 1859 and 1921 compare strengths
(589 for 1989). Search `concepts/sun-cards.json` for "1989" and "Quebec".

Leads. Found in a search on December 25; **none read yet**:
- The main one: David Boteler, 2019, "A 21st century view of the March 1989 magnetic storm", `https://doi.org/10.1029/2019SW002278`. Wiley refuses
  scripts, so try the Wayback Machine or Europe PMC. Boteler's 2022 slides are on nationalacademies.org.
- Hydro-Québec's own page: `https://hydroquebec.com/learning/notions-de-base/tempete-mars-1989.html`. It gives 2:44 am and a blackout in under a minute;
  others say 90 or 92 seconds. **Settle the clock first**, in Quebec time and Greenwich time, and say which seconds are being counted.
- `https://arxiv.org/abs/2409.00452` (2024): August 1972 and March 1989 looked at again. Eos has a short version. Longest main phase on record, it says.
- `https://www.swsc-journal.org/articles/swsc/full_html/2025/01/swsc250051/swsc250051.html` (2025) compares May 2024 with March 1989.
- **Likely traps:** which flare and which cloud did it (there were several from the same spots); the damaged transformer at Salem, New Jersey, came later
  in the storm, not with the blackout; and stories about the Cold War or the shuttle need a first report.
- Our own look: 1989 has minute readings from many observatories (Ottawa is the close one; INTERMAGNET, the World Data Centre, Canada's own service).
  `card-needles.js` can draw them as they are. Or the grid itself, second by second, if Hydro-Québec's report gives the times.
- News from the last few months: arXiv and a web search turned up no 2026 study of this storm, only anniversary pieces. Search again.

## Recheck

| What | When |
| --- | --- |
| Did Solar Orbiter's Venus flyby (December 24, 2026) work? The Sun card says so far unknown; change it when ESA reports. Searched again December 25, during the 1921 card: still nothing from ESA | Every session until answered |
| Flares: 2026's strongest (X8.1, February 1), the last X flare (July 4) and the 50-year count. `python flare/count.py` in the card-work folder, after downloading the new GOES list, then `flares.py`. Change the static numbers (854, 36, 12,495) too | January 2027, then yearly |
| Flares: has this cycle had an X10 that faced us? The "giants come late" finding says no | After any big flare |
| Solar wind: rerun the count with the finished year. Download the new `omni2_2026.dat` and `omni2_2027.dat` into `wind/omni`, run `wind/count.py`, then `wind.py`. Also change the static numbers (971,000 mph, 84, "windiest since 2003", 63 years) | January 2027, then yearly |
| Solar wind: who watches it? SOLAR-1 is the main satellite since June 2026, ACE the backup until NASA's IMAP can send around the clock | Spring 2027 |
| Solar wind: three studies marked not yet reviewed (arXiv 2611.34265, 2611.19657, 2611.41516): published, or answered? | Spring 2027 |
| Solar wind: can scientists borrow the Genesis wafers again? | Yearly |
| Solar wind: the Tromsø tour (the museum's page says Tuesdays at 2 pm, 150 kroner, for a season that ended in spring 2026; a travel site says daily, 270) and the Moon foil on display in Washington | Yearly |
| Solar storms: rerun the count with the finished year. Download `kp.gfz.de/app/files/Kp_ap_Ap_SN_F107_since_1932.txt` as `storm/kp.txt`, run `storm/count.py`, then `storms.py`. Also change the static numbers (7,446, 34,692, 277,536, 27 days, 95 years) and the tab's name | January 2027, then yearly |
| Solar storms: a weak glancing cloud is still possible on December 27, 2026 (NOAA's forecast of 7:30 am, December 25, still says so; no storm expected). "Where it stands" and the top line name the last G4 (January 20, 2026) | Next session, then after any G4 |
| Solar storms: is NOAA's G scale being replaced? A rework was under way in 2025; no new scale found | Mid-2027 |
| Solar storms: studies marked not yet reviewed (arXiv 2612.23829, 2612.28912) and TRACERS' first results | Spring 2027 |
| Solar storms: tours in Boulder (NOAA, Tuesdays 1 pm; NCAR, 363 days a year) and Göttingen (first Sunday, 2 pm) | Yearly |
| Auroras: rerun the nights with the finished year. Same `storm/kp.txt` as the storms count, then `python -I aurora/nights.py`, then `auroras.py`. Also change the static numbers (240, 12, 79, 95 years, 277,536) | January 2027, then yearly |
| Auroras: SMILE. "Where it stands" is about its first pictures (September 2026); look for first results | Spring 2027 |
| Auroras: what did the black aurora rocket (February 9, 2026) find? | Spring 2027 |
| Auroras: three studies marked not yet reviewed (arXiv 2608.25764, 2605.24038, 2612.14870) | Spring 2027 |
| Auroras: "it's the middle of the long dark season" in "Where it stands" stops being true | March 2027 |
| Auroras: Poker Flat's 2027 tour dates, the Fairbanks planetarium's show times, Abisko, Headlands | May 2027, then yearly |
| 774: "Where it stands" is about the March 2026 model and the October 2026 tower data. The tower study (Fullola, near Tortosa) had only its data online | Spring 2027 |
| 774: new studies. Search arXiv for "Miyake event" and "774". The month, and whether it was one blast or several, are both still argued | Every six months |
| 774: hours and tours: Yakusugi Museum, the tree-ring lab in Tucson, Parker Library, Ribe (reopens April 26, 2027), L'Anse aux Meadows, the bristlecones (2027 season not confirmed) | May 2027, then yearly |
| 1859: "Where it stands" is about the Kerala readings (September 2026) and the ice (April 2026). Any reply on how strong it was? Search arXiv for "Carrington event" | Spring 2027 |
| 1859: the King's Observatory's 2027 tour dates (not confirmed; price left off the card) and Porthcurno's hours and price | April 2027, then yearly |
| 1921: "Where it stands" is about the April 2026 Swedish grid study. Any new study? A preprint on the largest possible storm (November 2026) uses 1921's numbers but isn't reviewed, so it's not on the card | Spring 2027 |
| 1921: hours and prices: Southeast Museum in Brewster (closed for winter before), Värmlands Museum (120 kronor), Hurbanovo (€10, closed until January 5, 2027), Lowell | April 2027, then yearly |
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
- `check-cards.mjs --links` goes through all 90 cards and is slow. Start it in the background as soon as the card is written, save its output to a file,
  and take the photos meanwhile. If you add a link afterwards, check that one by hand.
- `batch-shots.mjs` (in the card-work folder; ids joined by commas) reports the live picture as "broken" on some tabs. It just
  hasn't loaded yet; `shots.mjs` waits longer and shows it.
- Run `npm test` by itself; its timing check trips on a busy PC. Rerun once before worrying.

- **Check who took a NASA photo.** NASA's picture library also holds pictures marked "© BAE Systems" and the like. Read the photographer
  field, not only the caption.
- **A hidden, empty box never comes into view.** Something that loads "when it's near the screen" has to watch a box that already has a size.
- If a chart looks flat, draw it as above and below the average.
- With many browsers open at once the live parts can be slow, and a photo then shows "0 readings". Look again with one browser before worrying.
- The newest studies: arXiv's own search (`export.arxiv.org/api/query`) finds this month's, which a web search misses.
- **SOHO pictures are partly European**, even in NASA's library. For a cloud leaving the Sun use NASA's SDO, or NOAA's coronagraph.
- **A storm day in UTC isn't a day on the reader's clock.** The chart shows local time, so write "twice" or "for three hours", not a date, when the two could disagree.
- **Don't put "the last one" in the top line** of a card about something that happens every week. It's wrong within days.
- Check a study's summary for *what was tested*. Two of mine said more than the studies did until the reread.
- Work out all the quotes at once: `python -I quotes.py` in `storm/` looks for every quoted phrase in the saved pages.
- `sheet.py`-style contact sheets (all phone shots in one picture) show a whole card at a glance.
- More sites that refuse scripts: jpl.nasa.gov, noaa.gov, si.edu, Travel Alaska, visitnorway.com, darksky.org, Atlas Obscura.
- **A saved page isn't proof that the link works.** Wikipedia's page on blinking auroras was dead when the link check opened it.
- **Read the museum's own page for hours and prices**, not a travel site's. They disagreed about Tromsø, down to the day of the week.
- If a tap changes something farther down, scroll to it. On a phone the reader can't see that anything happened.
- `aurora/f.py "<words>" <width> <hits>` searches every saved page at once and says which file each hit is in.
- Write JSON from Python with `encoding="utf8"`, or Windows turns Tromsø into garbage.

- **A label in a data file can be wrong.** One oak was filed as British; the paper's methods say Dutch. Open the paper for each row you name.
- **Compare two numbers from the same study before writing "close to".** 774's X285 is above that review's own limit for the Sun (X180).
- The tabs are `glance, story, how, science, <own tab>, visit, odd, pictures, sources`: click `#tab-<name>` in `shots.mjs`. Run one screen size per
  command, side by side with `&` and `wait`; it's done in under a minute.
- If a card's page of a study won't open for scripts, `europepmc.org` or arXiv usually has the same text.

- **A famous story may belong to another day.** The spark from the telegraph man's forehead was August 28, 1859, four days before Carrington's flash.
  Read the date in the first report, then say so on the card.
- **Line up two places' clocks.** In 1859 every town kept its own time; Boston was 4 hours 44 minutes behind London. That's how we saw that London's
  wildest readable hours were the ones when Boston worked without batteries.
- **Look for what the chart can't show.** The line at Kew was off the paper just when Bombay had its worst. Say so.

- **Ask whether the famous part is true.** 1921 is named for a Manhattan fire the storm probably didn't start. The railroad's own electrician said so two days
  later. The surest fires were in Karlstad and Brewster. That became the card's first line.
- **A good study can have a slip in it.** The 2019 paper says Albany's station burned to the ground. It's still standing, and the same author's 2025 paper
  says something milder. Look up the building.
- Old magazines and government journals are on archive.org with their full text; the 1921 Weather Bureau report had the operator's own words.
- Newspaper clippings are pictures, so the quote check can't see them. Read them by eye, and type what you quote into a `clips.txt` for `q2.py`.
- Commons search gives up quickly ("too busy", then error 429). Look at a Commons category page for names, wait half a minute, then `pics.mjs get` by exact name.
- `--links` shows 429 for web.archive.org when several of its pages are checked together. Those aren't dead; open one by hand.
- Give `added` the real time, never a round one ahead: 774 was marked as noon and sat on top of the checklist all morning. Fixed December 25.

## Words to start the next chat with

> Skip the opening sync. Read docs/HANDOFF.md first, credo and all, then docs/CARD-RECIPE.md. The New York Railroad card: (OK, or what to change). Then do
> the card for the Quebec blackout of 1989 on beta to the same standard, and rewrite HANDOFF.md before you stop.
