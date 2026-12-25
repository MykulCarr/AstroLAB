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
- **Sun & Space Weather** (address stays `/spaceweather`): six of 14 cards are finished on beta.
  - The Sun, the sample for the section: `https://beta.astrolaboratory.net/concepts/card?id=sun`
  - Sunspots (`?id=sunspots`), solar flares (`?id=flares`), the solar wind (`?id=solar-wind`), solar storms (`?id=solar-storms`).
    **On December 25 Mike wrote "The 3 solar pages look great"**, without saying which three of these four. No changes asked for.
    The verdict slots in that same message were blank. Ask which one he hadn't looked at; until then, don't call any single one approved.
  - Auroras: `https://beta.astrolaboratory.net/concepts/card?id=auroras`. New; Mike hasn't seen it yet.
- 8 cards to go, all smaller: **774 (next)**, Carrington 1859, New York Railroad 1921, Quebec 1989, Halloween 2003, the 2012 miss,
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
  `storms` is "95 years of storms" (`card-storms.js`), `nights` is "How often, where" (`card-nights.js`, auroras: 18 cities to tap).
  Each has a chart, something to pick with, a table, what we found, and how we did it.
- `howTab` renames "How it happened": "How it shines", "How a spot happens", "How a flare happens", "How it blows", "How a storm hits", "How it works".
- Side drawings go in `CardDraw` in `card-sun.js`, not in `card-more.js`. There now: `wind`, `arch`, `block`, `drift`, `snap`,
  `slam`, `mute` (radio swallowed), `race` (light against the cloud), `vent` (a coronal hole), `free` (where the wind breaks loose),
  `hose` (the spiral), `shield` (Earth's magnetic shield) `bubble` (the edge of the Sun's reach),
  `open` (the shield splits open), `whip` (the tail snaps and the northern lights flare), `girdle` (the ring current), `grid` (current in power lines)
  `puff` (the air swells past a satellite), `rush` (electrons race down to both poles), `ping` (an atom is hit and glows), `tiers` (the colors by height),
  `halo` (the ring from above) and `drape` (a curtain from the side and from below).
- All live data comes from `services.swpc.noaa.gov`, already allowed and named in privacy.html. **Not Helioviewer:** it can
  hand back days-old pictures as if they were new. Today's Space Weather page still uses it (to-do #1d9h9).
- No ESA pictures without the license line and a change to `/sources`. Link to ESA's page instead.

## The next card: the tree-ring storm of 774

The first of the eight famous storms. These are single events, so they are nearer to an Impacts card than to the five big ones: what happened, who
noticed, how we know, what it would do today. Decide with the first one how big they should be, and say so here, so the other seven match.
`storms.py` and `auroras.py` in `C:\TEMP\AstroLAB-card-work` are the newest writers (`python -I auroras.py x` saves again and keeps its time).

Run them in order if you rerun an old one: `wind.py`, then `storms.py`, then `auroras.py`, because each adds its own link to the earlier cards.

Already told elsewhere, so only a line and a link: the Assyrian tablets and their tree-ring match, 679 to 655 BC (solar storms); what a storm does to
power lines, GPS and satellites (solar storms); northern lights in old writings, and the study that uses them to rebuild the Sun's cycles (auroras).

Leads, **none of them read yet**:

- The discovery: a jump in radioactive carbon in Japanese cedars, published 2012 (Fusa Miyake). How a tree keeps the year. Other events like it.
- The argument: was it the Sun at all? Look for who says no, and what else they propose. Do not call it settled without a source.
- The "red crucifix" in the Anglo-Saxon Chronicle, and the student who connected it. Check what the Chronicle says and which year.
- Ice cores (beryllium, chlorine) as the second witness. How much stronger than 1859, and how sure anyone is.
- Our own look: is there an open set of tree-ring measurements we can chart, 774 against an ordinary century?
- News from the last few months. arXiv's own search, then the web.
- Pictures: tree rings, a page of the Chronicle (check the library's license), an ice core. NASA has the Sun but not the event, so say what a picture shows.

## Recheck

| What | When |
| --- | --- |
| Did Solar Orbiter's Venus flyby (December 24, 2026) work? The Sun card says so far unknown; change it when ESA reports. Searched again December 25, midmorning: still nothing from ESA | Every session until answered |
| Flares: 2026's strongest (X8.1, February 1), the last X flare (July 4) and the 50-year count. `python flare/count.py` in the card-work folder, after downloading the new GOES list, then `flares.py`. Change the static numbers (854, 36, 12,495) too | January 2027, then yearly |
| Flares: has this cycle had an X10 that faced us? The "giants come late" finding says no | After any big flare |
| Solar wind: rerun the count with the finished year. Download the new `omni2_2026.dat` and `omni2_2027.dat` into `wind/omni`, run `wind/count.py`, then `wind.py`. Also change the static numbers (971,000 mph, 84, "windiest since 2003", 63 years) | January 2027, then yearly |
| Solar wind: who watches it? SOLAR-1 is the main satellite since June 2026, ACE the backup until NASA's IMAP can send around the clock | Spring 2027 |
| Solar wind: three studies marked not yet reviewed (arXiv 2611.34265, 2611.19657, 2611.41516): published, or answered? | Spring 2027 |
| Solar wind: can scientists borrow the Genesis wafers again? | Yearly |
| Solar wind: the Tromsø tour (the museum's page says Tuesdays at 2 pm, 150 kroner, for a season that ended in spring 2026; a travel site says daily, 270) and the Moon foil on display in Washington | Yearly |
| Solar storms: rerun the count with the finished year. Download `kp.gfz.de/app/files/Kp_ap_Ap_SN_F107_since_1932.txt` as `storm/kp.txt`, run `storm/count.py`, then `storms.py`. Also change the static numbers (7,446, 34,692, 277,536, 27 days, 95 years) and the tab's name | January 2027, then yearly |
| Solar storms: a glancing cloud was possible on December 27, 2026. "Where it stands" and the top line name the last G4 (January 20, 2026) | Next session, then after any G4 |
| Solar storms: is NOAA's G scale being replaced? A rework was under way in 2025; no new scale found | Mid-2027 |
| Solar storms: studies marked not yet reviewed (arXiv 2612.23829, 2612.28912) and TRACERS' first results | Spring 2027 |
| Solar storms: tours in Boulder (NOAA, Tuesdays 1 pm; NCAR, 363 days a year) and Göttingen (first Sunday, 2 pm) | Yearly |
| Auroras: rerun the nights with the finished year. Same `storm/kp.txt` as the storms count, then `python -I aurora/nights.py`, then `auroras.py`. Also change the static numbers (240, 12, 79, 95 years, 277,536) | January 2027, then yearly |
| Auroras: SMILE. "Where it stands" is about its first pictures (September 2026); look for first results | Spring 2027 |
| Auroras: what did the black aurora rocket (February 9, 2026) find? | Spring 2027 |
| Auroras: three studies marked not yet reviewed (arXiv 2608.25764, 2605.24038, 2612.14870) | Spring 2027 |
| Auroras: "it's the middle of the long dark season" in "Where it stands" stops being true | March 2027 |
| Auroras: Poker Flat's 2027 tour dates, the Fairbanks planetarium's show times, Abisko, Headlands | May 2027, then yearly |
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
- `check-cards.mjs --links` goes through all 88 cards and is slow. Start it in the background as soon as the card is written, save its output to a file,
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

## Words to start the next chat with

> Skip the opening sync. Read docs/HANDOFF.md first, credo and all, then docs/CARD-RECIPE.md. Of sunspots, solar flares, solar wind and solar
> storms, the three I liked were: (which). The fourth: (OK, or what to change). Auroras card: (OK, or what to change). Then do the card for the
> tree-ring storm of 774 on beta to the same standard, and rewrite HANDOFF.md before you stop.
