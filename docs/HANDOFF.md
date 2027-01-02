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

> "I am not ready to move in this direction fully. I want the site to be **educationally oriented as a philosophy** of sorts but
> **not functionality**, at least not yet. This is for **the average person wanting to know more and see what's happening**."
> (January 2, 2027. Who every card is written for. No lesson pages or school grades.)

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

## How the work runs now (Mike, January 2, 2027)

**Mike picked (b): "let Claude build cards on its own, one card or a small batch per run, on the beta site only,"** with approvals and feedback on the checklist. So the dashboard's worker builds the next
card in "Next" below without waiting for the last one's OK. Feedback comes first. He can still start a card in a chat any time. The limits below still stand. What follows is how it ran before.

### Before that (Mike, December 25, 2026)

> "Go ahead and get this process going in a running task with **auto approval to continue to next step** of this revamp."
> "**I'll approve from the page updates.** Add a feedback and approved box as well to approve."

**Changed the same evening, about 5 pm:** "let's bring the conversation back to here. Stop the automated run(s) and we'll do this together." So there is no scheduled job and no
helper agents now. Work in the chat with Mike, one step at a time, and show before going on. The checklist, its approvals and the limits below still stand.

- (Paused, see above) **Keep going without waiting.** Finish a step on beta, then start the next. Where this file or the plan says to wait for Mike's pick or OK, choose, write
  down what and why here, and go on. A small choice between looks no longer needs three versions first.
- **Not covered:** the live site, pushing `sketches`, new dependencies or paid services, deleting data, other projects. Those go in `YOUR-TURN.md`, and work moves on.
- **Mike answers on the checklist**, `https://beta.astrolaboratory.net/concepts/progress`: an Approve button and a feedback box on every card and page.
  Read it at the start of every step: `node tools/cards/reviews.mjs` in the workspace. **Feedback comes before new work.** After fixing something, answer in
  `concepts/progress.json`: `"replies": { "card:sun": { "at": "<time with offset>", "text": "What changed." } }`. The item then says "Changed. Have another look."
- Only a person's sign-in can approve. The machine token can read but not write, on purpose. Never write an approval into the store or into `okd` yourself; `okd` is only
  for what Mike said in chat.
- An approval there means good on beta, not "put it live".

## Pages Claude can't open are Mike's to look up

Mike's standing rule, December 25, 2026: **Mike does these lookups.** When a page refuses a script, don't push past it and don't just drop it:

1. Add a row to `PAGES` in `C:\TEMP\AstroLAB-card-work\blocked-list.py`: a short key, a group (1 = a whole story rests on it, 2 = a number or two, 3 = travel and museums), the card, the link,
   what our card says, words to search for, and one question. If the claim was left off the card, say "Nothing yet" and what it would add.
2. Run `python -I blocked-list.py`. It rewrites `from-mike\open-these.html`, the page Mike works from (also at `/lookups` there on his own devices), and prints the new count.
3. Put that count in Mike's step in `YOUR-TURN.md` (`#nhdxc`). Change the words only, never the `<!-- id: -->` part.
4. Tell Mike in the last message how many were added, and for which cards.

**At the start of every session, look for the answers:** `astrolab-notes*.txt` in Downloads, or "check my page notes" in the chat. For each one: if it matches, put the key in `DONE`. If it's different, fix the card on
beta and tell Mike what changed. If it wouldn't open there either, find another source or take the claim off. Now: 11 links waiting, 83 done. Mike has been asked about the two newest, both for Māhia (a step in `YOUR-TURN.md`); the other 9 are old ones nobody is waiting on. Mike answered steps 2 to 19 on December 27 and saved 51 pages; copies are in `from-mike/pages/` in the work folder (Mike has deleted the originals), the text is in `papers/`, `papers2/`, `papers3/`. The last four came back typed or pasted into Word files the same evening (`from-mike/docs4/`, applied by `from-mike/apply5.py`): Alec Brenner’s answer on North Pole Dome, Lonar’s give-or-take of 5,000 years, about four years for plants to recover on Chicxulub, and Russia’s level 4, dated December 29, 2025, on nine cards. Some sites also stop a person from saving the page. **Ask for typed answers, never only for saved pages.**
**Try a blocked page once more on another day before adding it.** 2024 XA1's spin study had refused, then opened on December 25, and it said less than the card did. Fixed.

Things nobody has published yet (Solar Orbiter's flyby, new studies) aren't lookups. Those stay with Claude, in "Recheck".

## Where it stands (December 27, 2026)

- **Impacts & Near Misses:** done, Mike says: 81 cards and the **Passing by** tab, on beta. Not live; that needs his OK.
- **Sun & Space Weather** (address stays `/spaceweather`): all 14 cards are on beta. The section's own page is built, all five tabs: `https://beta.astrolaboratory.net/concepts/sun-cards`. **Mike approved the page and the Sun card on the checklist** (December 25).
  - The Sun, the sample for the section: `https://beta.astrolaboratory.net/concepts/card?id=sun`
  - Sunspots (`?id=sunspots`), solar flares (`?id=flares`) and solar storms (`?id=solar-storms`): **Mike likes them** (December 25).
  - Auroras (`?id=auroras`): **"looks good"** (December 25).
  - The solar wind (`?id=solar-wind`): **"ok"** (December 25).
  - The tree-ring storm of 774 (`?id=storm-774`): **"good, length and all"** (December 25).
  - The Carrington storm of 1859 (`?id=storm-1859`): **"Yes good"** (December 25).
  - The New York Railroad storm of 1921 (`?id=storm-1921`): **"It was good"** (December 25).
  - The Quebec blackout of 1989 (`?id=storm-1989`): **"Yes it is good"** (December 25).
  - The Halloween storms of 2003 (`?id=storm-2003`): **"ok"** (December 25).
  - The storm that missed, 2012 (`?id=storm-2012`): **"ok"** (December 25).
  - The Starlink loss, 2022: `https://beta.astrolaboratory.net/concepts/card?id=storm-2022`: **"ok"** (December 25).
  - The Mother's Day storm, 2024: `https://beta.astrolaboratory.net/concepts/card?id=storm-2024`: **"ok"** (December 25).
- **The Record** (the new home page): on beta since 2:20 pm, December 25: `https://beta.astrolaboratory.net/concepts/record`. **Mike approved it on the checklist** (December 25). "AstroLAB" at the top of the finished pages now leads there.
- **Planets, the Moon and Our Place in Space:** the card list is settled and the sample, Mars, is on beta since about 2:45 pm, December 25: `https://beta.astrolaboratory.net/concepts/card?id=mars`. **Approved on the checklist** (December 25).
- **The Moon**, the second giant, is on beta since 3:15 pm, December 25: `https://beta.astrolaboratory.net/concepts/card?id=moon`. **Approved** (December 25).
- **Tycho**, the sample for the 14 Moon features: **Mike approved it on the checklist** (December 25), so the model for the features stands. `https://beta.astrolaboratory.net/concepts/card?id=moon-tycho`
- **Copernicus, Mare Imbrium and the Sea of Tranquility** are on beta. **All three approved** (December 25): `https://beta.astrolaboratory.net/concepts/card?id=moon-copernicus`, `https://beta.astrolaboratory.net/concepts/card?id=moon-imbrium`, `https://beta.astrolaboratory.net/concepts/card?id=moon-tranquility`.
- **The menu that ran off the page is fixed on every card** (Mike's note of December 25). See "The menu" below. All three of his notes are answered on the checklist.
- **The Apennine Mountains, Aristarchus and Plato** are on beta: `?id=moon-apennines`, `?id=moon-aristarchus`, `?id=moon-plato`. Mike: **"the other stuff all looks good"** (in the chat, December 25).
- **The site menu is on every new page on beta** (evening of December 25). Mike picked the hover one: "i like 3", then of the finished one **"i like the menu seems to work fine"**. See "The site menu" below.
- **Clavius, Mare Crisium and Theophilus (with Cyrillus and Catharina)** are on beta. Mike: **"looks good"** (in the chat, December 25). `https://beta.astrolaboratory.net/concepts/card?id=moon-clavius`, `https://beta.astrolaboratory.net/concepts/card?id=moon-crisium`, `https://beta.astrolaboratory.net/concepts/card?id=moon-theophilus`.
- **The Sea of Serenity, Bay of Rainbows, Kepler and the Ocean of Storms** are on beta. Mike: **"these 4 look great"** (in the chat, December 25): `https://beta.astrolaboratory.net/concepts/card?id=moon-serenity`, `https://beta.astrolaboratory.net/concepts/card?id=moon-rainbows`, `https://beta.astrolaboratory.net/concepts/card?id=moon-kepler`, `https://beta.astrolaboratory.net/concepts/card?id=moon-ocean`. **All 14 Moon features are written.**
- **Venus** is on beta: `https://beta.astrolaboratory.net/concepts/card?id=venus`. Mike: **"looks good"** (in the chat, December 25). The volcano tab: **"OK"** (in the chat, December 25).
- **Jupiter** is on beta: `https://beta.astrolaboratory.net/concepts/card?id=jupiter`. The card with Galileo's notebook: **"looks good"** (in the chat, December 25). Its second own tab, the shrinking spot: **"pretty cool - ok"** (in the chat, December 25). Its third, the ride down: **"ok"** (in the chat, December 25). Its fourth and last, what hits it: **"OK"** (in the chat, December 25). Jupiter is done.
- **Saturn** is on beta: `https://beta.astrolaboratory.net/concepts/card?id=saturn`. Offered five own tabs; Mike: **"lets do a mix"**, taken as: the vanishing rings, then a walk across the rings, then the 293 moons (the white storms are told in the science tab; a ride down to Titan is left out for now). The card with the first of the three, **The vanishing rings**: **"it looks great"** (in the chat, December 25). The second, **A walk across the rings**: **"it looks good"** (in the chat, December 25). The third and last, **293 moons**: **"this is an exceptionally good card"** (in the chat, December 25). Saturn is done, and it's a good one to copy from.
- **Mercury**: the card and "Outwalk the sunset" have Mike's "looks good", "The planet that wasn't there" has "its good" (December 25, in the chat). The third, "The long way to Mercury": **"OK"** (December 25, in the chat). Mercury is done: `https://beta.astrolaboratory.net/concepts/card?id=mercury`. Offered five own tabs; Mike: **"i like your idea - do the mix"**, taken as: **Outwalk the sunset** (OK), then **The planet that wasn't there** (Vulcan and Einstein, OK), then **The long way to Mercury** (BepiColombo and MESSENGER, OK), each shown before the next. The black dot on the Sun is a short part of "When to look"; the ice is in the science tab.
- **Uranus** is on beta since December 26: `https://beta.astrolaboratory.net/concepts/card?id=uranus`. Mike chose its own tabs: **"yes 1, 2 and then 3 as you are thinking"**: The planet everyone missed, then 42 years of day, then One afternoon in 1986, each shown before the next. The card with the first tab: Mike said **"ready to go next"** (December 26, in the chat). The second, **42 years of day**: **"OK"** (December 26, in the chat). The third and last, **One afternoon in 1986**: **"looks good"** (December 26, in the chat). Uranus is done.
- **Neptune** is on beta since December 26: `https://beta.astrolaboratory.net/concepts/card?id=neptune`. Shown the card and four ideas for its own tabs, with "1, then 2, then 3, skip 4" suggested, Mike said **"yes continue"** (December 26, in the chat). So the card is OK, and the order is: The night it was found, then Triton, then Voyager's day in August 1989, each shown before the next. The first, **The night it was found**, is **OK** ("looking good", December 26, in the chat). The second, **The moon that goes backward** (Triton), is **OK** ("looks good", December 26, in the chat). The third and last, **One night in 1989**, is **OK** ("good stuff on the last card", December 26, in the chat). Neptune is done.
- **Earth**, the short one, is on beta since December 26: `https://beta.astrolaboratory.net/concepts/card?id=earth`. The card is **OK** ("looks good", December 26, in the chat). Offered four tabs of its own, Mike: **"1 thru 4"**, so it gets all four, in order, each shown before the next. The first, **Seen from out there**, is on beta since December 26: `https://beta.astrolaboratory.net/concepts/card?id=earth#outthere`. **OK** ("very good", December 26). The second, **4.5 billion years**, is on beta since December 26: `https://beta.astrolaboratory.net/concepts/card?id=earth#ages`. **OK** ("ok", December 26, in the chat). The third, **Where the continents were**, is on beta since December 26: `https://beta.astrolaboratory.net/concepts/card?id=earth#drift`. **OK** ("ok", December 26, in the chat). The fourth and last, **Earthquakes right now**, is on beta since December 26: `https://beta.astrolaboratory.net/concepts/card?id=earth#shaking`. **OK** ("good and ok", December 26, in the chat). Earth is done.
- **Our Place in Space** has begun. Mike was given the table of ten cards (below, "Our Place: the ten stops") in the chat on December 26. The first, **the asteroid belt**, is on beta since December 26 (`sketches` `96ec92b`): `https://beta.astrolaboratory.net/concepts/card?id=asteroid-belt`. **OK** ("ok", December 26, in the chat). The second, **the giant planets**, is on beta since December 26 (`sketches` `704b514`): `https://beta.astrolaboratory.net/concepts/card?id=giant-planets`. **OK** ("looks good", December 26, in the chat). The third, **the Kuiper Belt & Pluto**, is on beta since December 26 (`sketches` `a0f4908`): `https://beta.astrolaboratory.net/concepts/card?id=kuiper-belt`. **OK** ("OK", December 26, in the chat). The fourth, **interstellar space & the Voyagers**, is on beta since December 26 (`sketches` `99bec96`): `https://beta.astrolaboratory.net/concepts/card?id=interstellar`. **OK** ("OK", December 26, in the chat). The fifth, **the Oort Cloud**, is on beta since December 26 (`sketches` `f598eda`): `https://beta.astrolaboratory.net/concepts/card?id=oort-cloud`. **OK** ("OK", December 26, in the chat). The sixth, **the nearest stars**, is on beta since December 26 (`sketches` `d68ef20`): `https://beta.astrolaboratory.net/concepts/card?id=nearest-stars`. **OK** ("OK", December 26, in the chat). The seventh, **the Milky Way**, is on beta since December 26 (`sketches` `fc1f79e`): `https://beta.astrolaboratory.net/concepts/card?id=milky-way`. **OK** ("looks good everywhere", December 26, in the chat). The eighth, **Andromeda & the Local Group**, is on beta since December 26 (`sketches` `05cb8b1`): `https://beta.astrolaboratory.net/concepts/card?id=andromeda`. **OK** ("OK", December 26, in the chat). The ninth, **Laniakea & the cosmic web**, is on beta since December 26 (`sketches` `3509938`): `https://beta.astrolaboratory.net/concepts/card?id=laniakea`. **OK** ("OK", December 26, in the chat). The tenth and last, **the observable universe**, is on beta since December 26 (`sketches` `cf2c728`): `https://beta.astrolaboratory.net/concepts/card?id=observable-universe`. **OK** ("ok", December 26, in the chat). All ten are written and OK. ("Ok to ship" in one of Mike's messages was taken as the Kuiper card's OK, not as leave to change the live site.)
- **The section's own page, Our Place in Space:** done, all five tabs OK in the chat (December 26): `https://beta.astrolaboratory.net/concepts/planet-cards`. The front page's three boxes lead to its tabs, and Planets, The Moon and Our Place in Space are finished rows on the checklist (`sketches` `ba07f32`); **OK** (December 26, in the chat). Mike approved the whole page on the checklist.
- **Missions** has begun. The list of all 162, the tabs, the name and the order are **OK** (December 26, in the chat): [MISSIONS-LIST.md](MISSIONS-LIST.md). The sample card, **Voyager 1**, is on beta since December 26 (`sketches` `5eb3db4`): `https://beta.astrolaboratory.net/concepts/card?id=voyager-1`. **OK** ("OK", December 26, in the chat). The short sample, **Aditya-L1**, is on beta since December 26 (`sketches` `c3bfbbd`): `https://beta.astrolaboratory.net/concepts/card?id=aditya-l1`. **OK** ("OK", December 26, in the chat), so it's the model for the small ones. The next four, **PUNCH, New Shepard, Electron and Gaganyaan G1**, are on beta since December 26 (`sketches` `09e16fe` and `2501149`): `https://beta.astrolaboratory.net/concepts/card?id=punch`, `https://beta.astrolaboratory.net/concepts/card?id=new-shepard`, `https://beta.astrolaboratory.net/concepts/card?id=electron`, `https://beta.astrolaboratory.net/concepts/card?id=gaganyaan-g1`. **All four OK** (December 26, in the chat). The first of giant planets and beyond, **Voyager 2**, is on beta since December 26 (`sketches` `2349ff5`): `https://beta.astrolaboratory.net/concepts/card?id=voyager-2`. **OK** (December 26, in the chat). **Cassini–Huygens** is on beta since December 26 (`sketches` `7a69d73`): `https://beta.astrolaboratory.net/concepts/card?id=cassini`. **OK** (December 26, in the chat). **New Horizons** is on beta since December 26 (`sketches` `546f74e`): `https://beta.astrolaboratory.net/concepts/card?id=new-horizons`. **OK** (December 26, in the chat). The group's seven short ones, **Pioneer 10, Pioneer 11, Galileo, Juno, JUICE, Europa Clipper and Dragonfly**, are on beta since December 26 (`sketches` `020b333`): `https://beta.astrolaboratory.net/concepts/card?id=pioneer-10`, `https://beta.astrolaboratory.net/concepts/card?id=pioneer-11`, `https://beta.astrolaboratory.net/concepts/card?id=galileo`, `https://beta.astrolaboratory.net/concepts/card?id=juno`, `https://beta.astrolaboratory.net/concepts/card?id=juice`, `https://beta.astrolaboratory.net/concepts/card?id=europa-clipper`, `https://beta.astrolaboratory.net/concepts/card?id=dragonfly`. **All seven OK** (December 26, in the chat). Giant planets and beyond is done. The first of Mars, **Spirit & Opportunity**, is on beta since December 26 (`sketches` `19c27e5`): `https://beta.astrolaboratory.net/concepts/card?id=mer`. **OK** (December 26, in the chat). **Curiosity** is on beta since December 26 (`sketches` `fe65cef`): `https://beta.astrolaboratory.net/concepts/card?id=curiosity`. **OK** (December 26, in the chat). **Perseverance & Ingenuity** is on beta since December 26 (`sketches` `f48dd8b`): `https://beta.astrolaboratory.net/concepts/card?id=perseverance`. **OK** (December 26, in the chat). **The nine short ones**, Mariner 4 to Phoenix, are on beta since December 26 (`sketches` `c58bdf7`; ids below). The checklist's Missions row still says "Not started. One sample card" until the section has a page. The nine short Mars ones are **OK** ("ok", December 26, in the chat). **The last eight in Mars** (Mangalyaan, MAVEN, InSight, Hope, Tianwen-1 & Zhurong, ESCAPADE, MMX, Rosalind Franklin) are on beta since December 26 (`sketches` `76844f0`): `https://beta.astrolaboratory.net/concepts/card?id=mangalyaan`, then `maven`, `insight`, `hope`, `tianwen-1`, `escapade`, `mmx`, `rosalind-franklin`. **OK** (December 26, in the chat). The Mars group, all 20, is done. **Comets and asteroids** have begun: **Rosetta & Philae** is on beta since December 27 (`sketches` `d027da7`): `https://beta.astrolaboratory.net/concepts/card?id=rosetta`. **OK** (December 27, in the chat).
- **Comets and asteroids** is done, all 15: Rosetta & Philae, OSIRIS-REx, DART and the twelve short ones. **All OK**, and the new missions menu with them (December 27, in the chat).
- **The Sun, Mercury and Venus** is done, all 19: Parker Solar Probe, with its own tab, The dives, and the 16 short ones. **All OK** (December 27, in the chat).
- **Robots on the Moon** is written, all 26 short ones, on beta since December 27. **All OK** ("great stuff", December 27, in the chat). Ids are in MISSIONS-LIST.md; the address is `https://beta.astrolaboratory.net/concepts/card?id=<id>`. Three commits on `sketches`:
  `2d6fe4e` Luna 2 to Chandrayaan-1 (9), `95dd311` Lunar Reconnaissance Orbiter to Chandrayaan-2 (7), `f22872c` Chang'e 5 to Chang'e 7 (10). The group is in the missions menu.
- **People to the Moon** is done, all 15, and in the missions menu. **All OK** (Artemis II and the 11 short ones: December 27, in the chat). The address is `https://beta.astrolaboratory.net/concepts/card?id=<id>`, with `artemis-2`, `apollo-1` and so on.
- **Stations and shuttles** is done, all 13. **All OK** ("THESE ARE GOOD", December 27, in the chat). Own tabs: Over your house (`iss`) and The night before (`sts-51l`).
- **First steps in orbit** is written, all 12, on beta since December 27, and in the missions menu. **"They look great"** (Mike, December 27), and so are the five extras. Sputnik 1 (`sputnik-1`) has Catch the beep, Vostok 1 (`vostok-1`) has Once around (`sketches` `7d3c52c`). The ten short ones: `d33ff8f`.
- **The five famous ones that were missing** are written, on beta since December 27 (`2ae6d40`, `d1282ea`, `b6b8ca8`): `sputnik-2`, `sts-61`, `vega`, `mars-global-surveyor`, `clementine`, each in its own group. **Not seen yet.**
- **Mike answered lookups 1, 3, 4 and 5** (December 27) and saved the papers. Tianwen-2, Clavius, Theophilus, Crisium, Tunguska, Aguas Zarcas and two source notes are changed on beta (`52fd54e`).
- **The live site's DART and Apollo 11 numbers are fixed** (Mike's yes, December 27; `d1333bb`, live the same day).
- **The site menu**: on a mission card, "More missions" lists its own group and the big ones from the other finished groups. When a group is done, add its `cat` and name to `TRIPS` in `site-menu.js`.
- Mike, December 27: **"after this run continue the rest with the same philosophy and thorough work"**. Taken as: show each card on beta with its link, then go on to the next without waiting. Beta only; the live site still needs his OK.
- **Lookups are Your-turn steps now** (Mike: "make sure i can find them as YTs"): 14 of the 19 are still open, plus one more try for step 2 (ticked, no answer came through) and the Halloween-storms link. An answer shows up in `YOUR-TURN.md` after `— Mike:` on the ticked line; long ones are pages Mike saved to Downloads. **Read those lines at the start of every session.**
- The checklist, the cards and the lookup list also open over Tailscale: port 8447 on OEMMEO's Tailscale name and `/lookups`. It shows the workspace as it is on OEMMEO, deployed or not. Mike asked for this in one garbled line, so both pages went up; how it runs is in COMMANDS.md.
- Mike sometimes pastes the words from one chat earlier. Check the last commits before building anything: Perseverance & Ingenuity was asked for again after it was done.
- Mike often leaves "(OK, or what to change)" blank in the pick-up words. That isn't a verdict: say so in one line, write "not seen yet", and go on.
- The checklist (`/concepts/progress`): when a card is finished, take its name out of `planned` in `concepts/progress.json`. Nobody had, so
  it was listing finished cards as "up next". Fixed December 25.
- Page tabs shown to Mike, built after the cards: Right now, Cards, Aurora tonight, Famous storms, How it works. The asteroid
  list now lives in Impacts, so leave it off the new page and link to `/concepts/impact-cards#passing`.
- **Space telescopes** is written, all 16, and in the missions menu. Hubble and James Webb: **"all good"** (Mike, December 27, in the chat). The 14 short ones, `cobe`, `chandra`, `wmap`, `spitzer`, `swift`, `fermi`, `kepler`, `herschel`, `planck`, `gaia`, `tess`, `euclid`, `spherex`, `roman`, are on beta since December 27 (`sketches` `7dd640f`). **OK** ("good stuff - OK", December 27, in the chat).
- **Rockets and private flights** is written, all 15, and in the missions menu. New Shepard and Electron were OK before. The 12 short ones, `falcon-1`, `dragon-cots`, `falcon9-landing`, `falcon-heavy`, `vss-unity`, `crew-dragon-demo2`, `inspiration4`, `axiom-1`, `starliner-cft`, `vulcan`, `polaris-dawn`, `new-glenn` (`6202d80`), and **Starship** (`starship`), with its own tab Both halves (`f6e1f28`). **OK** (the same message).
- **So all 167 mission cards are written.** **All 167 are OK'd.** What's left of Missions is its own page, begun December 27: `https://beta.astrolaboratory.net/concepts/mission-cards`. The map on top and the first tab, **Flying now**: **OK** (December 27, in the chat). The second tab, **Find one**: **OK** (December 27, in the chat). The third tab, **Where they went**, is on beta (`sketches` `7a08c6a`): `https://beta.astrolaboratory.net/concepts/mission-cards#went`. **OK** ("PK", read as OK, December 27, in the chat). The fourth tab, **Timeline**, is on beta (`sketches` `a661b60`): `https://beta.astrolaboratory.net/concepts/mission-cards#timeline`. **OK** (December 27, in the chat). The fifth and last, **How it works**, is on beta (`sketches` `f6767ed`): `https://beta.astrolaboratory.net/concepts/mission-cards#how`. **OK** (December 27, in the chat). **So Missions is finished** (`c3d3174`): the site menu, the cards' "Missions" link, the front page's box and 35 links on other cards lead to the new page, and it's a finished row on the checklist. See "The section's own page: Missions" below.
- **Launches and The Frontier** have begun. The lists, tabs and order: **OK** ("yes that looks amazing", December 27, in the chat): [LAUNCHES-LIST.md](LAUNCHES-LIST.md). The name "The Frontier" stays. Mike found "rockets" in "Rockets & Launches" a little juvenile, so the name is **Launches & Spaceports**: **OK** (December 27, in the chat).
  The big sample, **Falcon 9**, is on beta since December 27 (`sketches` `519eaf4` and `c557ca4`): `https://beta.astrolaboratory.net/concepts/card?id=falcon-9`. **Mike approved it on the checklist** (December 27). See "The Falcon 9 card" below.
  The short sample, and the first launch site, **Māhia**, is on beta since December 27 (`sketches` `94740e3`): `https://beta.astrolaboratory.net/concepts/card?id=mahia`. **OK** (December 27, in the chat and on the checklist). See "The Māhia card" below.
  The big launch site, **Cape Canaveral and Kennedy**, is on beta since December 27 (`sketches` `089603f`): `https://beta.astrolaboratory.net/concepts/card?id=cape-canaveral`. **OK** (December 27, on the checklist and in the chat). Its own tab, **Where would you stand?**, is on beta too: `https://beta.astrolaboratory.net/concepts/card?id=cape-canaveral#standhere`. **OK** (December 27, in the chat). See "The Cape Canaveral card" below.
  The second big launch site, **Vandenberg**, is on beta since December 27 (`sketches` `ac9d617`): `https://beta.astrolaboratory.net/concepts/card?id=vandenberg`. **OK** (December 27, on the checklist and in the chat). Its own tab, **Seven ships in the dark**, is on beta too (`e4fa82f`): `https://beta.astrolaboratory.net/concepts/card?id=vandenberg#inthedark`. **OK** ("GOOD OK", December 27, in the chat). See "The Vandenberg card" below.
  The third and last big launch site, **Baikonur**, is on beta since December 27 (`sketches` `f41d1bf`): `https://beta.astrolaboratory.net/concepts/card?id=baikonur`. **OK** (December 27, on the checklist and in the chat). Its own tab, **The last night on Earth**, is on beta too (`58dcf5d`): `https://beta.astrolaboratory.net/concepts/card?id=baikonur#lastnight`. **OK** (December 27, in the chat). See "The Baikonur card" below.
  **Soyuz**, the second big rocket, is on beta since January 2, 2027 (`sketches` `aa0dfb9`), built by the worker with its own tab, **Every year since 1957**: `https://beta.astrolaboratory.net/concepts/card?id=soyuz`. **Not seen yet.** See "The Soyuz card" below.
  **Saturn V**, the third and last big rocket, is on beta since January 2, 2027 (`sketches` `2e80477`), built by the worker with its own tab, **Where they all went**: `https://beta.astrolaboratory.net/concepts/card?id=saturn-v#allgone`. **Not seen yet.** See "The Saturn V card" below.
  **The eight short launch sites** are on beta since December 27 (`sketches` `05c1783`): `?id=starbase`, `?id=wallops`, `?id=kourou`, `?id=jiuquan`, `?id=wenchang`, `?id=sriharikota`, `?id=tanegashima`, `?id=andoya-saxavord` after `https://beta.astrolaboratory.net/concepts/card`. **Mike approved all eight on the checklist.** See "The eight short launch sites" below.
- **The checklist has totals** (Mike asked, December 27): cards and pages finished, cards OK'd, pictures, links to read more, and a bar. It counts them itself from the card files. "Up next" lists the 20 launch cards and 23 Frontier cards still to do. **OK** (December 27, in the chat).
- **Mike's second batch of pages** changed about 17 cards on beta (`3623977`): travel advice, museum hours, the Murchison quote, a full-size Perseverance at NASA Headquarters, JPL's free tours.
- **The older public pages are in US style** (January 2, 2027, #shwyu: miles, °F, US spelling, "July 20, 1969"). On `main` and on beta (`sketches` `b061517`), not live. New data goes in the same way; what stays metric is listed in docs/STRUCTURE.md.
- **The Observatory and Telescope pages are off the site** (December 27, Mike's yes in the chat). They live in `C:\TEMP\Projects\Celestron Manager`, which runs on this PC only, with the captures. Live and beta answer 404. `main` is merged into `sketches`.
  Pages kept serving the deleted pages from earlier deployments, so `functions/_middleware.js` answers 404 for them on purpose. A few old scripts under `/assets/` still answer from Cloudflare's cache; they hold nothing private.
  The captures are also still in the `astrolab` bucket, with no address that serves them. Don't delete them without asking.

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
  On 1989 it's "The storm from Colorado", on 2003 "Alaska and Virginia" (two lines: the first in `lines` is the faint one). It fits any storm now: the card gives the tab's name, the file, the lines, the unit and the words in `needles.tab` and `needles.chart`.
  The files are `needles-1859.json`, `compass-1921.json`, `boulder-1989.json` and `needles-2003.json`: one reading a minute, times 100, `null` where there is none.
  Its clock is whatever the file uses. 1989's file is in Quebec time (its start time was moved five hours), so the blackout sits at 2:44 am.
  2003's is in Eastern time and made by `hw03/needles.py`.
  On 2012 it's "The storm, minute by minute" (`needles-2012.json`, made by `ms12/stereo.py`): not a needle on Earth but the wind's magnetism at a spacecraft, in nanoteslas, Eastern Daylight Time.
  `fleet` is "49 satellites" (`card-fleet.js`, 2022): seven days to tap, a grid of all 49 that go dark as they fall, and each one's story. `st22/fleet.py` makes the list from Jonathan McDowell's open catalog.
  `seen` is "Who saw it" (`card-seen.js`, 2024): six times of night to tap on a world map of 618 sightings, and bars for eyes against cameras. `gn24/seen.py` makes `seen-2024.json` from the open ARCTICS survey.
  `replay` is "Second by second" (`card-replay.js`, 1989): a map where places go dark at the speed it really happened, with a Play button, moments to tap,
  and bars for how it came back. Another blackout could use it (not Malmö in 2003: only its start is known to the minute): places, seconds and words are all in the card.
  Each has a chart, something to pick with, a table, what we found, and how we did it.
- `howTab` renames "How it happened": "How it shines", "How a spot happens", "How a flare happens", "How it blows", "How a storm hits", "How it works", "How a tree catches it", "How it unfolded", "How a storm starts a fire", "How the Sun flips a switch", "How it hits three ways", "How it got so strong", "How air pulls one down", "Why it was so strong".
- Side drawings go in `CardDraw` in `card-sun.js`, not in `card-more.js`. There now: `wind`, `arch`, `block`, `drift`, `snap`,
  `slam`, `mute` (radio swallowed), `race` (light against the cloud), `vent` (a coronal hole), `free` (where the wind breaks loose),
  `hose` (the spiral), `shield` (Earth's magnetic shield) `bubble` (the edge of the Sun's reach),
  `open` (the shield splits open), `whip` (the tail snaps and the northern lights flare), `girdle` (the ring current), `grid` (current in power lines)
  `puff` (the air swells past a satellite), `rush` (electrons race down to both poles), `ping` (an atom is hit and glows), `tiers` (the colors by height),
  `halo` (the ring from above), `drape` (a curtain from the side and from below), `spray` (protons ahead of the cloud), `make14` (nitrogen becomes
  carbon-14), `breathe` (a tree takes it in), `ring` (the marked ring), `snow` (the marked layer of ice), `hook` (a needle's line: the flash, then the storm),
  `plow` (a first cloud clears the way for a second), `wire` (a telegraph line running on current from the ground),
  `adds` (every mile of line adds a little push, fire at the end), `flaps` (a switchboard with every flap fallen), `pair` (one wire to the ground, or two that never touch it),
  `rock` (hard rock sends the current up into the line), `core` (a swing pushed off center, its tops cut flat), `props` (a beam losing its props)
  `dark` (houses going out one by one), `speckle` (a camera picture filling with white specks) and `outward` (the blast passing planet after planet to Voyager),
  `merge` (two clouds become one), `turn` (the spot carried around to the back) `eyes` (Earth and the two STEREO craft around the Sun),
  `low` (dropped off low, then climbing), `fin` (a flat satellite edge-on and broadside), `spiral` (an orbit winding down) and `ember` (burning up),
  `pancake` (a cloud pressed flat by the one behind) and `late` (a GPS signal bent by charged gas, and a tractor off its row).
  Only how-steps can show a drawing. A `draw` on a science field is ignored without a word.
- All live data comes from `services.swpc.noaa.gov`, already allowed and named in privacy.html. **Not Helioviewer:** it can
  hand back days-old pictures as if they were new. Today's Space Weather page still uses it (to-do #1d9h9).
- No ESA pictures without the license line and a change to `/sources`. Link to ESA's page instead.

## How big a famous-storm card is

Set by 774, and Mike said its length is good, so the rest match: the same tabs as the big Sun cards, a bit shorter. About 7 to 9 story steps, 5 or 6 how-steps, 6 to 9 fields of
science, 4 unknowns, 5 or 6 places to go, 3 lore items and 3 or 4 oddities, 8 to 11 pictures. `kind` is "Famous storms", the id is `storm-<year>`.
An own-measuring tab only where there is open data for that storm.

## Just built: The Record

`concepts/record.html` and `.css`, with `record.js` (lead, news, cards), `record-now.js` (readings, launches, asteroids) and `record-sky.js` (calendar). Claude made these choices under the approval above:

| Choice | Why |
| --- | --- |
| The name stays **The Record** | It suits a page laid out like a newspaper. Other ideas if Mike wants one: "Tonight & Beyond" (today's subtitle), "The Sky Today" |
| One long page, no tabs | A front page is for looking over. Mike wanted it full, and tabs would hide most of it |
| The lead is picked by rule | A storm, an eclipse, a meteor shower, a finished card's anniversary, a full Moon, a dark sky, or else a bright planet. See each with `?lead=storm`, `eclipse`, `meteors`, `today`, `full`, `dark`, `planet` |
| Nine readings beside it | Today's seven tiles, plus solar storms and bright planets. A reading that fails is left out |
| Headlines are live | The lobby sketch used a saved list, which goes stale. A subject with three headlines from two outlets in two days goes on top. One headline per subject, with a link to our page about it |
| Five weeks from this Sunday, not the calendar month | On December 25 a month view is nearly over. Event names are put in plain words, and each date is in the reader's own time zone |
| "This time of year" and "Three to take with you" | They bring the finished cards to the front: anniversaries near today, then an open question, an oddity and a place to go, new each day. A card whose places carry a "do not travel" warning is never offered as a trip |

- **After finishing any card, run `node tools/cards/record.mjs`** in the workspace. It writes `concepts/record-cards.json`, the front page's small copy of the cards (136 KB instead of 1.3 MB). `check-cards.mjs` fails until you do. A new section's card file has to be
  added in three places: the list in `record.mjs`, the list in `check-cards.mjs`, and `NEWS` in `record.mjs` (the words that link a headline to the section). It also goes in `single()` in `record.mjs`, which writes each card's own file.
- What today's home page does, and where it went: What's New is "New on AstroLAB" plus `/new`; headlines, events, calendar and its filter are here; pop-ups became plain links and the box beside the calendar. This Month keeps its own page: only its darkest nights are marked here, once a place is saved on The Sky.
- Left out on purpose: launch photos (they would send every home page visitor to another company's server), the AI-written "tonight" line (it names a town), and the site's notice banner and feedback form.
  **Before this page goes live** it needs the last two back, from `assets/astro-shell.js`, along with the share tags, the analytics line and the app manifest. `/sources` needs the new pictures. It asks NOAA for more than today's home page does (flares, sunspots, wind, a Sun picture), so check that privacy.html says so.
- Tried with every outside service down: the page still stands, and says what isn't loading.
- The `/api` routes don't exist on the plain local server. To see real readings before a deploy, copy `shots.mjs` to a temp folder and pass `/api/` on to the live site; it's one line in `createServer`.

## The Sun & Space Weather page, in short

`concepts/sun-cards.html`, `.js`, `.css`: today's Sun fills the first screen, then five tabs: Right now, Cards, Aurora tonight, Famous storms, How it works. The other looks are in git at `23db750`.

- A tab's data loads when it's opened, again every five minutes, and once more after 15 seconds if something failed. The page, the cards and The Record share one set of readings (`CardSun(...).reads`) and one picture loader (`Live.photo` in `live.js`).
- Not carried over from today's live page: the solar movie and Helioviewer (old pictures, #1d9h9), the Finnish camera picture (a link list instead), radio flux, and asteroids (in Impacts).
- "Will I see them?" doesn't check whether it's dark at that hour. It says so. Working that out needs each city's position in `nights.rows`.
- Ask Mike: did they see the lights in May 2024? A line in Mike's own words could go on that card.

## Planets, the Moon and Our Place in Space: what was settled

Claude chose these under the approval above. Mike can change any of them.

| Choice | Why |
| --- | --- |
| One card file, `concepts/planet-cards.json` | The three groups share the same tabs and tools |
| One new page later, tabs **Tonight, Planets, The Moon, The way out, How it works**. `/planets`, `/moon` and `/universe` keep their addresses | They are one trip outward. Built after the cards, as with the Sun |
| Seven planets and the Moon are giants | Few and famous |
| Earth gets a card, a short one | Everything else is compared with it. It wasn't in the old plan |
| 14 Moon features, smaller cards | You find them with binoculars; "Go and see" is the point |
| Our Place: 10 cards, not 13 | The stops "The Moon", "The Sun" and "The rocky planets" link to the full cards instead of repeating them |
| The checklist keeps three rows | Each has its own live page to compare with |

That makes 33 cards: 8 planets (Mars done), the Moon (done), 14 features (Tycho done), 10 stops. The names are in `planned` in `concepts/progress.json`.

### The Mars card, the model for a planet

Tabs: At a glance, Story, How it dried out, The science, **The map**, **14 years of weather**, **When to look**, Go and see, Lore and oddities, Pictures, Sources. 24 pictures, 119 outside links.
It's written by `C:\TEMP\AstroLAB-card-work\mars.py` (`python -I -X utf8 mars.py <time added>`); the pages it was read from are in `mars/`.

New fields and files (each file's first lines explain it in full):

| Field | What it makes | File |
| --- | --- | --- |
| `planet` | "Mars right now": the side facing us, distance, where to look, brightness, season, clock at each rover. `pole` and `spin` come from the IAU numbers JPL lists. Worked out in the browser; no other site is asked | `card-planet.js`, sums in `planet-now.js` |
| `globe` | "The map": a globe to turn, zoom and tap. `maps` can hold several skins (color, height) | `planet-globe.js` |
| `look` | "When to look": both orbits, a date to slide, how big it looks in a telescope, the next good times. `look.best` is the size to compare with | `card-planet.js` |
| `weather` | "14 years of weather". Only Mars has it. 714 weeks in `weather-mars.json`, made by `mars/weekly.py` from Curiosity's public readings | `card-weather.js` |

- Drawings for how-steps are in `card-planet-draw.js`: `gather`, `halves`, `shield`, `bulge`, `sea`, `strip`, `hide`.
- Maps are flat pictures, 2048 by 1024, longitude -180 to 180 with 0 in the middle, saved as `concepts/img/<name>.webp`. Mars's are from USGS Astrogeology.
- Season, clocks and the "When to look" words are written for Mars, a planet outside our orbit. **Read `card-planet.js` before the next one:** the Moon has phases, and Mercury and Venus are best when far from the Sun, not when close. Make those parts work for them, don't copy the file.
- Our own findings, in the weather tab: average low -102°F, high 10°F; 480 days above freezing; the 2018 dust storm squeezed day and night together; the pressure falls as the rover climbs (our sum says 2,900 feet, NASA says 3,281).
  Since June 2020 the nightly low jumps far more often (88 times, 7 before). It may be an aging sensor, so the card doesn't call -148°F a record. NASA says the feed is for outreach, not research; the card says so too.
- Checked: our map's facing side against JPL's Horizons (within 0.05 degree), the Mars days against NASA's counts, and the February 2027 distance against ALPO.

### The Moon card

Tabs: At a glance, Story, How it was made, The science, The map, **Eight years of moonquakes**, **Through the month**, Go and see, Lore and oddities, Pictures, Sources. 26 pictures, 139 outside links.
Written by `C:\TEMP\AstroLAB-card-work\moon.py` (`python -I -X utf8 moon.py x`; it keeps its time). Pages it was read from are in `moon/*.txt`, and `moon/urls.json` says which address each one came from. Notes: `moon-notes.md`.

| Field | What it makes | File |
| --- | --- | --- |
| `moon` | "The Moon right now": lit as it is this minute, distance, rise and set for a saved place, what's on the shadow line, next full and new | `card-moon.js` |
| `month` | "Through the month": slide through 30 days; `features` light up when the Sun is less than 12 degrees above them; `eclipses`; how to look | `card-moon.js` |
| `quakes` | "Eight years of moonquakes": `kinds` picks the chart, `days` are the nests against the Moon's closest approach. Data: `quakes-moon.json`, made by `moon/quake-chart.py` from the Apollo catalog | `card-quakes.js` |
| `globe.places[].group` | A heading over that place and those after it, until the next one | `card-planet.js` |

- `PlanetNow.moon(date)` in `planet-now.js` gives distance, the point facing Earth and the point under the Sun. Checked every six hours of 2027 against JPL Horizons (`moon/horizons.mjs`): within 0.08 degree and 160 miles.
- `PlanetGlobe` can now show names (`names: true`) and be changed after it's drawn: `set({ lat, lon, sun, places })`.
- Drawings: `card-moon-draw.js`: `crash`, `debris`, `clump`, `apart`, `basins`, `floods`, `facing`, and `crust`, which no step uses yet.
- Maps: `moon-color.webp` from NASA's CGI Moon Kit, and `moon-height.webp`, colored by us from NASA's height file (`moon/maps.py`), because the ready-made one wouldn't load. The caption says so.
- The checklist is repaired: a row in `progress.json` has `"only": "Planet"` or `"The Moon"`, matched against the card's `kind`. Our Place needs the same when its first card arrives. Headlines about the Moon now lead to the Moon card (`NEWS` in `record.mjs`; "full moon" and other planets' moons don't count).

| Choice | Why |
| --- | --- |
| Top picture: Earth setting, by the Artemis II crew, April 2026 | Current, and people took it |
| Moonquakes as the own-measuring tab | An open, complete list of 13,057 signals that anyone can count, and it shows something: the busiest nest keeps time with the Moon's distance |
| A month slider in place of Mars's "When to look" | The Moon is always near enough. What changes is where the shadow line falls, and that ties the 14 features together |
| Places on the map in four groups, starting with the 14 | You can find those from a yard |
| Plain English names where people use them (Sea of Tranquility), Latin where they don't (Mare Crisium) | Easier to remember, and the Latin is printed with it |
| Only eclipses with a real bite or a red Moon | You can hardly see the faint ones |
| Kennedy's Moon rock is in, with "ask at the door" | The Smithsonian lists it, but we couldn't find it on their own site |

### The menu (the row of tabs), December 25, 2026

Mike: the menu runs off the page. It did on **every** page that had one: all 42 finished cards with tabs, the Impacts page and the Sun page. Most were cut off on phones and tablets; the ones with the most tabs even at 1440 wide. You could slide it sideways, but nothing said so.

- **Now it wraps onto more rows.** No sliding, no "More" button: every tab is in sight. It stays at the top while you scroll, unless it would cover more than a seventh of the screen (phones). Then it scrolls away, and a one-row bar says which tab you're in and "All 9 tabs ↑", which takes you back up.
- Code: `concepts/tabs.js` and `card.css`. `--tabs` is the height covered at the top; anything that scrolls into view or sticks must use it, not a number.
- **Check it with `node ../AstroLAB-card-work/tab-check.mjs`** from the workspace: every page, 14 sizes from 320 to 1920 wide, each button against its bar and the screen, 44-pixel targets, and how the bar behaves when you scroll. `FIRST=1` opens only the first tab (quick). Name pages to check only those: `moon-plato,moon-aristarchus`. Run it on every new card, and on all after any change to shared styles.
- Why nobody noticed: our checks measured the *page's* width. The page was fine; the bar inside it was cut off.

### The site menu, on every new page (December 25, 2026)

Mike: "I feel once we are in a page we are in a hole with nowhere to get out. It just seems more comfortable to have the ability to see menus and where I am and where I can go."
He tried three working mockups and picked the hover one, with "the menus up top will be dynamic to the page we are looking at".

- **What it does:** a slim bar that stays at the top: AstroLAB (goes to The Record), where you are ("The Moon › Plato"), then the menus. They open under the mouse, on a tap or from the keyboard; Esc closes. Below 1020 wide there's one Menu button with everything in it.
- **The first menu follows the page:** On the Moon, Planets, Sun & storms, Impacts (the same kind of impact, plus the page's tabs), or On this page (The Record). The checklist, Voyager and M1 have none. The other three, Look up, Happening now and Exploring, are the same everywhere. Those names are Claude's, not Mike's.
- **Code:** `concepts/site-menu.js` and `.css`. A page needs `<header class="site-bar">` with the AstroLAB link, the script, and the stylesheet **last**. Copy it from `card.html`.
- **A new card shows up by itself:** `record.mjs` writes `concepts/menu-cards.json`, and `check-cards.mjs` fails when it's stale. **A rebuilt section** needs its address changed in `GROUPS` in `site-menu.js`; the ones not rebuilt lead to today's page.
- `--bar` is the bar's height. Anything that sticks to the top or scrolls into view must allow for it.
- The Record's row of section links is gone, because the menu has them. "Every section" at its foot stays.
- **Check:** `node ../AstroLAB-card-work/menu-test.mjs use` (mouse, taps, keys) and `fit 1/3`, `fit 2/3`, `fit 3/3` (every kind of page, nine sizes). Run them side by side: 11 seconds for the three.
- Lesson: the menu's style names (`.side`, `.whole`) were already used by other pages, and The Record ran 226 pixels too wide. Shared styles start with their own block's name.

### The Apennine Mountains, Aristarchus, Plato: what was chosen

- A mountain range has `spot.path` (its crest). "Good" is when the Sun is low over any part of it, and the card says which part. Aristarchus has `spot.glow`: the evenings after new Moon when it shows by earthlight.
- Old reports of glows, mist and plants: each says who claimed it and what later checks found. The 1963 red spots stay "unproven": nobody has repeated or explained them.
- Plato: Patrick Moore wrote that you couldn't see the walls from the middle. Our sum disagrees (the curve hides about 2,200 feet, the peaks are over a mile), and the card gives both.
- Found on the reread: a laugh given to the wrong astronaut. Read the brackets in the transcript, not only the words.

### The Tycho card, the model for a Moon feature

**Mike approved it, December 25.** Tabs: At a glance, Story, How it was made, The science, The map, Go and see, Lore and oddities, Pictures, Sources. 7 story steps, 5 how-steps, 5 fields of science, 3 unknowns, 5 places on the globe, 5 places to go, 2 lore, 3 oddities, 8 pictures.
Written by `C:\TEMP\AstroLAB-card-work\tycho.py` (`python -I -X utf8 tycho.py x`; it keeps its time). The pages it was read from are in `tycho/*.txt`.

**How to make the next one: copy `copernicus.py` (a crater) or `imbrium.py` (a sea or anything wide), change the words, and fill in these fields.** What the cards share (sources, maps, the picture and place helpers, saving) is in `feature.py`. Run it with `python -X utf8 <name>.py <time with offset>`; after that `x` keeps the time.

| Field | What to put in it |
| --- | --- |
| `id`, `kind`, `cat`, `tier` | `moon-<name>`, `"The Moon"`, `"feature"`, 2 |
| `spot.name` | **Exactly** the name the place has on the Moon card's map (`moon.py`). That is how the links appear: the Moon's map, its month list and other features' globes link to the card by themselves |
| `spot.lat`, `spot.lon` | Degrees, north and east are plus, within half a degree of the Moon card's map |
| `spot.low` | One sentence: what to look for when the Sun is low there |
| `spot.bright` | What to look for around full Moon: the rays (Tycho, Copernicus, Kepler, Aristarchus) or the whole dark patch (a sea). Leave it out for the rest and the full-Moon nights disappear |
| `spot.wide` | **Only for a sea:** half its width in degrees, seen from the Moon's middle (miles across ÷ 37.6). Same number as `wide` on the first globe place; the checker insists. It draws a ring, and the good nights become "when the line between day and night is crossing it", with how much is lit |
| `spot.note`, `spot.from` | How we work the nights out, and the sources. Change Tycho's name and the last sentence. **Only say "checked against NASA's numbers for two months and four cities" after running `node tycho/nights.mjs <lat> <lon> [wide]`** for this place. One at a time: NASA's Horizons turns down several at once |
| `globe.zoom` | How close it opens on the first place. Tycho uses 2; a sea needs less |
| `globe.places` | The feature first, then two to four things in or near it |
| `related` | Starts with the Moon. The checker insists |

- `card-spot.js` makes both parts: "Find it on the Moon" in At a glance (now, the next good stretch, the bright-ray nights) and "Its next good nights" at the top of Go and see (tap one, and the Moon is drawn as it will be lit). Without a saved place it lists whole stretches; with one, only hours when the Moon is up and the sky is dark.
- `check-cards.mjs` checks the `spot` fields, the name and position against the Moon's map, and `related`.
- New drawings in `card-moon-draw.js`: `rays` (streaks from above) and `around` (rock flying to the far side). `hole` and `splash` were there already and fit any crater. A sea can use `basins` and `floods`.
- The "Your place" box had no style on any card and filled the screen. It's styled now in `card.css`, for all cards.
- `tycho/look.mjs` photographs the screen after each tap, with or without a saved place (usage in its first lines). `batch-shots.mjs` misses the globes.

| Choice | Why |
| --- | --- |
| The line under the title says "Still argued" about the date and what hit | The usual 108 million years rests on Apollo 17's landslide, and a May 2026 count says 75 |
| The asteroid family (Baptistina) is "Not proven" | In 2007 a team gave it 70%. In 2011 NASA's WISE team seemed to rule it out, and most pages stop there. In 2012 the same lead author said 140 to 320 million years fits. So it's neither in nor out |
| "Good" is the Sun 1 to 12 degrees up | Same rule as the Moon card's month list |
| The people part is Tycho Brahe: the island of Ven and the grave in Prague | They belong to this crater alone, so the 14 cards don't repeat the same museums |
| 8 pictures; the grave and a second view of the mountain were dropped | The size set below |

### Copernicus, Mare Imbrium, Sea of Tranquility: what was chosen

| Choice | Why |
| --- | --- |
| A sea's good nights are the days the shadow line crosses it | The Sun takes two to three days to climb over a sea. "Sun 1 to 12 degrees up at the middle" would have left out the shores, which are the part worth seeing |
| A ring instead of an outline | Neither sea is a perfect circle, and the cards say so. A drawn shore would claim more than we know |
| Each card has its own way in | Copernicus: a *picture* (1966) that changed how the Moon looked, its rescue in an old McDonald's, and dust Apollo 12 walked on. Imbrium: a *crash* and the people who worked it out, from clay balls in 1892 to rocks from the far side in 2026. Tranquility: the *place*, not the landing again: the copy blown up in Arizona, Mount Marilyn, the cave |
| Imbrium's "storm of asteroids" is "Falling out of favor" | The Chang'e 6 rocks (February 2026) show no crowd at 3.9 billion years |
| What made Copernicus is "Strong hint, no proof" | The June 2026 study calls its own evidence compelling but circumstantial |
| "Sea of Tranquility", but "Mare Imbrium" | The names on the Moon card's map, which the links need. The other name is on each card |
| Kept out: "Ocean of Storms Base here" as a quote | It's our own translation of a post's title, so it stands with a question mark |

### Clavius, Mare Crisium and Theophilus: what was chosen

| Choice | Why |
| --- | --- |
| Clavius is the *calendar maker*, a *test flight that found water*, and the base from 2001 | Three things people already half know, all in one crater |
| Crisium is *who came to grief there*: two landers lost, two that worked, and a bridge that was only light | The bridge teaches how eyes get fooled, with nobody made fun of |
| Theophilus is *three craters in age order*, the lander on its nose, and the people of Alexandria | Hypatia has a crater just to the north, so the card gives the astronomer a place beside the bishops |
| Theophilus's top picture is Apollo 11's dark one, not Apollo 16's | White words on the bright one were hard to read |
| "Mantle" is the team's word, with the 2024 "crust" study beside it | The December 2026 studies are new, and we read them only through news reports |
| Left out: Arctic Monkeys naming a song for Clavius Base | Couldn't confirm it |

Four new drawings in `card-moon-draw.js`: `string`, `buckle`, `turnover`, `relay`. Two pictures never came through Wikimedia's limit: the papyrus of Theophilus and a close-up of Catharina. The cards are whole without them.
The writers are `clavius.py`, `crisium.py` and `theophilus.py`; page texts are in `trio2/`.

### Serenity, Rainbows, Kepler and the Ocean of Storms: what was chosen

| Choice | Why |
| --- | --- |
| Serenity is *the place with the most trouble*: a crater that "vanished", a rover killed by dust, a crash with a library aboard | The name does the joke by itself |
| Bay of Rainbows is *the Golden Handle*, an event to plan for | It's the best sight on the Moon in a small telescope |
| Kepler is *the person*: The Dream and the mother's witch trial | The crater is small and nobody has dated it. The card says so |
| The Ocean's good nights are for Reiner Gamma (`spot.of` names the bigger place) | The ocean is too wide for one sunrise |
| Luna 9 stays "lost" | Two teams, two spots, and no newer result found |

Two new drawings: `drown` and `swirl`. The writers are `serenity.py`, `rainbows.py`, `kepler.py` and `ocean.py`; page texts are in `trio3/`.

### The Venus card, the model for a planet nearer the Sun than us

Mike chose both own tabs ("c for sure"): **the ride down** first, then **the 85,000 volcanoes** once the file is in Downloads. Writer: `venus.py`; page texts in `venus/`.

- `planet.inner: true` (with `color` and `faceNote`) gives phases, "Its shape in a telescope" and best days that are far from the Sun, not close. **Mercury can use the same fields.** `next` rows carry `{ close, name, lit, evening, miles, size, say }`.
- `dive` is the ride down (`card-dive.js`; fields in its header). Since Jupiter it also does a planet with no ground: give `line` instead of `landers`, heights may go below zero, and `deep` adds the zooming-out line. Saturn has no probe readings to ride on; Titan does, and has ground.
- `dots` is "85,000 volcanoes" (`card-dots.js`): every volcano on a globe, filter by size, tap anywhere to count within 300 miles. The data is `concepts/volcanoes-venus.bin` (340 KB, loads when seen), made by `venus/volcanoes/pack.py` from Mike's download; `look.py` and `look2.py` there hold the counts behind "What we found".
- `PlanetGlobe` gained `dim`, `over(ctx, view)`, `onTap(lat, lon)`, `redraw()` and `bare` places (ring, no dot). Craters or cities on another planet could use the same tab.
- The list is CC BY 4.0. The credit and license line are on the tab; **`/sources` needs the same line when this goes live.**
- An idea that failed is on the card: giants do not stand in thin crowds. Their slopes do hold over a third fewer small ones; "buried by lava" is our guess and says so.
- Drawings: `twins`, `steam`, `split`, `trap`, `slow`, `pave`, `acid`. Maps: `venus-radar`, `venus-height` (USGS, Magellan).
- Our finding: Venera 9, 11 and 12 didn't die of heat. Their relay ships flew out of range.
- Our sums agree with NASA's sky calculator on four dates (`venus/horizons.mjs`). `venus/press.mjs <outdir>` presses the ride-down controls at phone size.
- The table on the ride says 864°F and 92 at the ground, NASA's page 872 and 93. The card says so.
- Five 2026 studies were read by summary only; four of those aren't reviewed yet or we couldn't tell. The card says "only in summary".

### The Jupiter card, the model for a far, big planet

Writer: `jupiter.py`; page texts, data and checks in `jupiter/`. 22 pictures, 87 links, 14 tabs. All four of its own tabs are built.

- `look.zoom` shrinks the orbit drawing and `look.disk` the planet's disks, for a planet that is far or big. `planet.color` now colors those disks too. `planet.moons` adds "Its four big moons" (Jupiter only).
- `PlanetNow.jupiterMoons(date)` places the four moons. Checked against JPL Horizons 1,249 times across 2027: never off by a tenth of a Jupiter width, never wrong about front or behind.
- `notebook` is "Galileo's notebook" (`card-notebook.js`, `notebook-jupiter.json`, made by `jupiter/data/pack.py`): his 64 drawings over the real sky, tonight's view, the next seven nights, and all 54 nights at once. The measurements are CC BY 4.0: **`/sources` needs that credit when this goes live.**
- `shrink` is "The shrinking spot" (`card-shrink.js`, `spot-jupiter.json`, made by `jupiter/data/spot.py`; needs `xlrd`): 103 photo measurements, 1879 to 2023, beside Earth, and a line the reader draws. CC BY 4.0, so **`/sources` needs that credit too.**
  Our findings: hardly any change before 1930, a big drop from 1936 to 1945, faster since 2014, and every straight line gives a circle between 2042 and 2051, not 2040. Our miles for 1879 (27,500) are more than the team's announcement (24,200); the tab says so.
- `dive` is "The ride down" (`card-dive.js`, shared with Venus): the Galileo probe's own table (`jupiter/data/descent.tab`, read by `jupiter.py`), with speed and minutes. The sky colors are ours. After changing that file, press both planets.
- `strikes` is "What hits it" (`card-strikes.js`): the 1994 comet week replayed on a turning Jupiter, then the other hits with a date. Times and places are Table 5 of Chodas and Yeomans (`jupiter/data/comet.py` makes `comet.json`); `node jupiter/comet.mjs` checks them against JPL and the study. We print no energy for the comet: the sources disagree wildly.
- Drawings: `snow`, `gulp`, `tack`, `squeeze`, `stripes`, `family`. Map: `jupiter-color` (Cassini, 2000), clouds only, so storms have moved since.
- Two good Juno pictures were left out: their makers allow no commercial use.
- The six 2026 studies were read by summary only. Juno's extension is from Wikipedia; NASA's own page still says 2025.
- `jupiter/press.mjs` and `press-shrink.mjs`, `press-dive.mjs`, `press-strikes.mjs <outdir> <p|t|d>` press every control on those tabs and take the photos; run the three sizes at once.

### The Saturn card, for a planet with rings

- Written by `saturn.py` in the work folder; the pages it was read from are `saturn/*.txt`. No map tab: we have no Saturn map, and a globe without rings would look odd.
- `planet.rings: true` draws the live panel, the "When to look" sizes and the brightness with rings. `SaturnView(lean, sun)` in `card-rings.js` is the drawing (true to scale, north up, plus = we see the north side). The rings' light is Meeus's formula; it gives 0.3 for October 4, 2026, as EarthSky does.
- `look.best` needs a `date` on a ringed planet.
- `rings` is "The vanishing rings": fields in the header of `card-rings.js`. The angles are in `rings-saturn.json`, made by `saturn/data/tilt.py`, `tilt2.py` and `pack.py` from JPL Horizons, 1610 to 2047. They match Horizons' own angles from 1749 on to 0.0014 of a degree.
- The old drawings are cut from Huygens's 1659 plate (`concepts/img/saturn-old/`). Who drew which is in the book's Latin, pages 35 to 39.
- No ESA pictures, so none of Titan's ground from the Huygens probe, and none from Webb.
- Horizons refuses several requests at once (503). Ask one at a time.
- `walk` is "A walk across the rings" (`card-walk.js`, fields in its header). `rings-starlight.json` is one Cassini starlight track, `UVIS_HSP_2008_101_BETCEN_E`, turned into light getting through (0 to 1,000, −1 = no reading). Made by the scripts in `saturn/occ/`; miles are counted from the first good reading, partway into the C ring.
- **Don't fetch from the rings archive (`pds-rings.seti.org`) by script.** It refused a script asking for 45 labels, so we stopped. The one track we use is already in `saturn/occ/`.
- `saturn/press-walk.mjs` presses the walk's controls: `saturn/run.sh press-walk` runs three sizes at once.
- `swarm` is "293 moons" (`card-swarm.js`, fields in its header). `moons-saturn.json` is made in `saturn/moons/`: `join.py` (JPL's two tables), `ann.py` (year announced, from Wikipedia's table, checked against JPL's circular numbers), `pack.py` (paths into one frame). `compare.py` checks the newest paths against the Minor Planet Center; the 11 that differ are flagged and say so when tapped.
- When JPL's list grows: save `elem.html` and `disc.html` again, run those in order, add the new year to `swarm.years`, and change 293 and the counts in the "found" texts, the tab's name and the card's numbers.
- `saturn/run.sh press-swarm` presses its controls at three sizes.
- `saturn/press-rings.mjs <outdir> <p|t|d>` presses every control; `press-tabs.mjs` photographs every other tab whole. Run the sizes at once (`saturn/run.sh`).

### The Mercury card

- Written by `mercury.py` in the work folder; pages read are `mercury/*.txt`, positions checked with `mercury/horizons.mjs`, dates from `mercury/look.mjs`.
- `look.disk` now works for an inner planet too (pixels per arcsecond), because Mercury is so small.
- `vulcan` is `card-vulcan.js`. The pull and the crossing count come from `mercury/vulcan/pull.py`, which is about 5 percent high on the known planets (556 where the full work gives 532); the tab says so. The eclipse stars come from the site's own d3-celestial list, because VizieR was down.
- `way` is `card-way.js` (its class on the page is `longway`, because `way` was taken). The tracks are `concepts/tracks-mercury.json`, made by `mercury/way/get.mjs` and `pack.py`; `fly.py` gives the height and speed of each pass. BepiColombo's track stops at its arrival, November 21, 2026.
- `outwalk` is `card-outwalk.js`; the fields are in its header. The ground temperatures come from `mercury/day/heat-disk.py`, which treats the Sun as a disk. Say they're rough: the soil is the Moon's.
- Step drawings share one list with the impact cards: check a new name isn't taken (`crash` was).
- **Go easy on Mike's PC:** it gave a heat warning on December 25 while many jobs ran at once. Two browsers at a time at most, heavy sums alone.

### The Uranus card

- Written by `uranus.py` in the work folder; pages read are `uranus/*.txt`, the 2026 studies' summaries `uranus/arx.xml`, good dates from `uranus/opp.mjs`. Rerun: `python -I -X utf8 uranus.py x`, then `record.mjs`.
- `overlooked` is `card-overlooked.js` (fields in its header). `stars-uranus.json` is made in `uranus/data/`: `table.json` is typed from Forbes's 1982 tables, `collect.mjs` and `more.mjs` ask JPL and NASA's star list, `pack.py` joins them. It needs the star list and Forbes on `/sources` when it goes live.
- `planet.hoops` in `card-planet.js` draws a plain ball with thin rings as it lies tonight. `planet.pole` must be the north pole.
- The return: Uranus was 26 arcseconds from Flamsteed's 1690 spot on December 19, 2026, and passes again on March 30, 2027 (about 1.1 arcminutes).
- Midsummer at the north pole is April 2030 by JPL; many pages say 2028. The card says both.
- For tab 3, 1986: Voyager's pictures are listed with credits in the script; the ones not used yet were taken out of `concepts/img/cards` but `shrink.py` makes them again.
- `longday` is `card-longday.js`: birth year and place in, light and dark out. `sun-uranus.json` is made by `uranus/day/sun.mjs` (JPL's Sun height over Uranus, turned from the squashed planet's latitude into the true angle). `uranus/run.sh press-long "p t"` presses it, 280 states a size. The birth year is never kept or sent.
- `visitday` is `card-visitday.js` (fields in its header): January 24, 1986, minute by minute from Voyager's seat, all 81 pictures, and maps of what stayed dark. `visit-uranus.json` is made in `uranus/v86/`: `hz.mjs` and `sun.mjs` ask JPL (Voyager 2 is -32), `idx1.tab` is NASA's list of 6,538 Uranus pictures, `pack.py` joins them. `uranus/run.sh press-visit "p t"` presses it.
  Neptune's night got its own script instead (`card-night.js`), because its drawings are different. It borrows this tab's styles (`vd-` names), so a change to those touches both.
- The list's "reached Earth" times are for the copy that was kept. Some pictures were sent, lost and sent again (Puck was, says NASA's caption), so don't call those times the first arrival. A broken date in the list is `1986-00-00`.
- Checks behind it: our angles against JPL's own (0.02 degree), the closest passes and shadow times against NASA's 1985 plan (the Travel Guide, Table 9-1, where R means recorded), and our seen-parts (42, 41, 39 percent) against the published 35, 40, 40.
- Left out: that a bad bit in the memory streaked the pictures days before. The famous version of that story wasn't in any page we could open. NASA only says a streak problem was fixed three days before.
- `uranus/run.sh press "p t"` presses every control. Run the helpers from the workspace folder, not the work folder, or pages load empty.

### The Neptune card

- Written by `neptune.py` in the work folder; pages read are `neptune/*.txt`, the 2026 studies' summaries `neptune/arx.xml`, good dates from `neptune/opp.mjs`. Rerun: `python -I -X utf8 neptune.py x`, then `record.mjs`. `uranus.py` now links to Neptune too.
- **Changed for every planet card:** light time shows hours once it passes 60 minutes, big distances have commas, and a planet fainter than magnitude 6.5 says you need binoculars. The rings drawing widens to fit the outermost ring, and its dot marks whichever pole leans toward us (Neptune's is the south one).
- **`assets/planet-orbits.js` is shared with the live site.** Neptune's brightness went from -6.87 to -7.00, so we now say 7.8 as JPL does, not 7.9. Only on `sketches`; it reaches the live pages with the rework.
- `finder` is `card-finder.js` (fields in its header): the Berlin sky of September 23, 1846, beside the real chart, then five people who saw Neptune and missed it, then Le Verrier's path against the real one. Its data, `stars-neptune.json`, is made in `neptune/night/`: `sky.mjs` and `orbit.mjs` ask JPL and NASA's Tycho-2 list, `match.py` lines the 1845 scan up with the stars by its printed grid, `pack.py` joins them and cuts `img/bremiker-1845.webp`. `neptune/press-finder.mjs <outdir> <p|t|d>`, run from the workspace, presses everything.
- Two things on the card were wrong and are fixed: Challis saw it on August **4** and 12 (Challis's own report; Wikipedia says 8 and 12), and the search wasn't "less than an hour" (they swept for about an hour first, then got the chart; first measured at 10:52 pm). The card now says "one evening".
- Checks behind the tab: Challis's two places are within 5 arcseconds of JPL's, and Le Verrier's orbit gives the longitude in his own letter. The hours for Galileo, Lalande, Herschel and Lamont are our guess; the tab says so.
- `backward` is `card-backward.js` (fields in its header): Triton's lap against the six inner moons from above, the side and Earth; a globe with the never-seen third left blank, and a year slider for the sunlight; two studies' dates for its end. `neptune/triton/pack.py` makes `triton-moon.json` and `img/triton-color.webp` from the USGS map and JPL's numbers; `check.mjs` there compares "From Earth" with JPL (worst 0.08 of about 17 arcseconds). `neptune/press-backward.mjs <outdir> <p|t|d>` presses everything.
- `planet-globe.js` has a new option, `shade(up)`: how bright each latitude is. Nothing else uses it yet.
- Triton's shares are our own measuring: 33 percent of the ground is in no picture, and 81 percent of that gets sunlight in 2026 (55 in 1989). The inner moons' places hold to half a degree through 2029; refit with `rate.mjs` and `pack.py` after that.
- The two studies on Triton's end (1989, 2025) we know only from summaries. The USGS place-names site had an expired certificate on December 26, so the tab links Wikipedia's list instead.
- `night` is `card-night.js` (fields in its header): noon August 24 to 10 am August 25, 1989, Eastern, with all 212 raw pictures beside what was just reaching Earth, and three views: the whole sky around Voyager, Triton, and the path from the side. `neptune/v89/` makes `night-neptune.json` and `img/night-neptune.webp`: `hz.mjs` and `tri.mjs` ask JPL, `shots.py` reads NASA's list, `ibg/` holds NASA's 200-pixel copies, `pack.py` joins them and prints its checks. Run Python there with `-X utf8` but without `-I`. `neptune/press-night.mjs <outdir> <p|t|d>` presses everything.
- **NASA's list of Neptune pictures has wrong times:** 25 of the 212 are off, by up to 89 minutes (14 all say 8:38 pm). We use the spacecraft's clock count, also on the list. Then every picture sent straight home took 4 hours 6 minutes. JPL's vector tables run 56.2 seconds ahead of clock time in 1989; `frame.py` takes that out.
- On that tab: what Voyager was busy with comes from the 1989 Travel Guide, a plan printed before the visit. The dust hits (280 and 110 a second) are from a study's summary. Why some raw pictures have ragged sides we couldn't source, and the tab says so.
- The picture at the top is the pale one on purpose: a 2024 study says the famous deep blue was turned up. It's saved at quality 95, because 80 made faint stripes. A rerun of `shrink.py` skips it as long as it's in `sizes.json`.
- Sources disagree on whether Munich shows the telescope before 2028 (the card says ask first).
- No ESA pictures, so no Webb or aurora picture. Of the China proposal we could read only the first lines (SpaceNews is behind a paywall).
- `/sources` will need: the Tycho-2 star list, Bremiker's chart (public domain), Ardenau4 (CC0), tm-md (CC BY-SA 2.0), Mbzt (CC BY 3.0), and the old portraits and chart (public domain).
- Checked: lint, tests, card checker, all links, 14 menu widths, every tab at three sizes, beta. Not checked: a real phone, other browsers.

### The Earth card

- Written by `earth.py` in the work folder; pages read are `earth/*.txt`, the 2026 studies' summaries `earth/arx.txt`. Rerun: `python -I -X utf8 earth.py x`, then `record.mjs`.
- `earth` is `card-earth.js` (fields in its header): the live panel, with day and night over the reader's time zone or saved place. Nothing leaves the browser. Its `next` list of seasons and closest points runs to December 2028; add dates before then.
- `planet-globe.js` has a new option, `night`: a second map for the dark side. It needs `sun`.
- Checked against JPL Horizons (`earth/horizons.mjs`, run from the workspace): distance within 0.00003 of the Earth-Sun distance. JPL's longitude is 2 degrees off ours on purpose: it's seen from the Sun, 8 minutes of light away.
- The three maps are NASA's (SVS 3487 and 30876), kept in `earth/maps`. We colored the sea and the seafloor and brightened the lights; the page says so.
- The Mars and Pale Blue Dot pictures are cut down to the part around Earth. The whole ones are `earth/unused-*-whole.img`.
- The four 2026 studies we know only from summaries, and "Checked" on the card says so. The Oxford water study is linked through ScienceDaily, because Oxford's own page refuses scripts.
- `/sources` will need: Rémih (CC BY-SA 3.0), Even Neuhaus and the U.S. Army (public domain), AIP Emilio Segrè Visual Archives and the Berann map (CC0), and the three NASA maps.
- Checked: lint, tests, card checker, all 97 links, menu widths, every tab at three sizes, beta. Not checked: a real phone, other browsers.

- `outthere` is "Seen from out there" (`card-outthere.js`, fields in its header); the sums are `earth-from.js`: Earth from the Moon, Mars, Jupiter, Saturn or Voyager 1 at any moment. `earth/out/` holds the pages read, `hz.mjs` (asks JPL, writes `jpl.json`) and `check.mjs`
  (compares; run from the workspace). Worst of 40 looks: half a degree in which side faces you, 0.13 percent in distance. Voyager's path is a table that ends in 2030.
- JPL's "leads / trails the Sun" mark isn't left or right for a spacecraft, so `check.mjs` prints WRONG SIDE for Voyager. That's expected: the 1990 Family Portrait agrees with us.
- Six dated photos turn the view to their moment. Two hours are ours, and the tab says so: 2016 (set so Australia is in the middle) and 2014 (from Mars's clock).
- `earth/press-out.mjs <outdir> <p|t|d>`, run from the workspace, presses everything.
- Checked: lint, tests, card checker, all 116 links, 14 menu widths, three sizes. Not checked: a real phone, other browsers.
- `ages` is "4.5 billion years" (`card-ages.js`, fields in its header): one drawn shore, 22 stages, three slider spans (all, 600 million, 5 million). Each stage id needs a row in `LOOKS` there, or the slider breaks. `ages-earth.json` is the AstroGeo22 table (Farhat and others, 2022) thinned to 53 points by `earth/ages/pack.py`; the authors are credited on the tab, and we found no terms of use on their page or in the README.
- What the model says next to counted days: 70 million years ago 23.6 hours (shell: 23.5), 620 million 20.5 (Australian tide layers: 21.9), 1.4 billion 18.7 (China: just over 18). The tab shows the mismatch.
- Left out on purpose: oxygen percentages before the forests (the sources mix two units), and the black-and-turquoise sea, which is named but not drawn.
- `earth/ages/` holds the pages read; `earth/press-ages.mjs <outdir> <p|t|d>`, run from the workspace, presses everything, and `d` also makes `sheet.jpg` with all 22 scenes.
- Checked: lint, tests, card checker, all 159 links, 14 menu widths, every stage and button at three sizes. Not checked: a real phone, other browsers.
- `drift` is "Where the continents were" (`card-drift.js`, fields in its header): a globe for every 5 million years back to 540, 64 cities or any tapped spot that ride along, a north-south chart with a second team's answer, 15 stages, 6 clues.
  - Maps: Scotese and Wright 2018, 109 gray pictures in `concepts/img/ancient/` (128 is the shore; colored in the browser; about 720 KB in all, the current one first, the rest behind it). Motions: `drift-earth.json` (942 KB, 248 zipped). Both are CC BY 4.0, and so is the second team (Merdith and others, 2021): **`/sources` needs all three, plus Natural Earth and the seven new pictures.**
  - Made in `earth/cont/`: `maps.py 0` and `maps.py 1` (run both at once; they need `h5py`, which was put in a throwaway folder, not in Mike's Python), `pack.py`, `plates.py` (reads GPlates files with nothing but numpy and Pillow). `find.py` holds the counts behind "What we found", `align.py` tests the maps against places whose rocks are known.
  - Checked against the GPlates Web Service (`check.py paleomap`, `check.py merdith`): ten cities, six dates, within 0.05 degree, but Cape Town is up to 1.6 off in the first team's. The tab says so.
  - `planet-globe.js` gained `wear(imageData)` (a map made on the page) and `color` on a place. An outline that goes around a pole has to be closed at the pole, or Antarctica has no plate.
  - The second team's file has a step every 10 million years; in between we take the middle. Only north-south is compared, because east-west isn't recorded in old rocks.
  - `earth/press-drift.mjs <outdir> <p|t|d>`, run from the workspace, presses everything. Each size does a third of the cities, so run all three. Two at a time is fine for the PC.
  - The 2023 comparison study is linked through its free copy (EarthArXiv), because Wiley refuses scripts. We read its summary, and only the summary of the June 2026 atlas.
  - Checked: lint, tests, card checker, all links, 14 menu widths, every control at three sizes, beta. Not checked: a real phone, other browsers.

- `shaking` is "Earthquakes right now" (`card-shaking.js`, fields in its header): the USGS's list on a globe, one quake's waves followed to any town, nine famous quakes, and a chart that tests month, hour, weekday, Moon and year.
  - **The browser doesn't contact the USGS.** The plan said it would; our own route does it instead (`functions/api/quakes.js`, CLAUDE.md's "Function as a shield"), so the security header and the table of destinations stay as they are. `privacy.html`, CLAUDE.md, STRUCTURE and ENGINEERING-SUMMARY are updated on `sketches`. Test: `tools/test-quakes.mjs`, part of `npm test`.
  - Made in `earth/quakes/`: `waves.py` (wave times from the ak135 model; `check` compares four with published ones, all within about a second), `count.py` (the counts), `pack.py` (writes `concepts/shaking-earth.json`; about 30 seconds). The public travel-time service (IRIS) has been retired.
  - Counts: 87,864 quakes of 5+ from 1973 to 2025, 46,283 without aftershocks (Gardner and Knopoff). To redo with newer years, download the `m5-*.csv` and `m7.csv` files again from the USGS catalog; the address is in NOTES.md, twelfth session.
  - What will go out of date is in "Recheck". The 2016 tides study is known only from news reports (Nature gave a 503), and the tab says so. It's on Mike's lookup list.
  - `/sources` will need the USGS, ak135, and eight pictures: Z22 (CC BY-SA 3.0) and seven in the public domain.
  - `earth/press-shaking.mjs <outdir> <p|t|d> [down]`, run from the workspace, presses everything, with our own route answering; `down` tries it with no USGS.
  - Checked: lint, tests, card checker, all 235 links (two refuse scripts), 14 menu widths, every control at three sizes, no USGS, beta. Not checked: a real phone, other browsers.

### Our Place: the ten stops

Each card is one question about distance or emptiness, plus one thing to try. The same scale should run through all ten: how far, in miles and in light's travel time, and how empty.

| Stop | The question | The thing to try |
| --- | --- | --- |
| 1 The asteroid belt (built) | How empty is it? | Fly with Psyche; find Ceres again |
| 2 The giant planets (built) | The space between them. Not the four cards again | How they moved early on; the 1977 lineup that let Voyager 2 visit all four |
| 3 The Kuiper Belt & Pluto (built) | The planet that got neighbors | Find Pluto on the 1930 plates; fly past Pluto and Arrokoth |
| 4 Interstellar space & the Voyagers (built) | Where does the Sun stop? | The Voyagers' own readings as they crossed |
| 5 The Oort Cloud (built) | The place nobody has seen | How we know, from comets' paths |
| 6 The nearest stars (built) | Who lives next door? | A 3D map, and how the neighbors change |
| 7 The Milky Way (built) | Mapping a house from inside one room | How the map was made |
| 8 Andromeda & the Local Group (built) | Will we hit it? | The newer odds |
| 9 Laniakea & the cosmic web (built) | Which way is everything flowing? | Follow the flow |
| 10 The observable universe (built) | How far back can you see? | Distance against time |

### The asteroid belt card

- Written by `belt.py` in the card work folder; everything it rests on is in `belt/` there. Three tabs of its own, plus a globe with two worlds:
  - `flight` is "How empty is it?" (`card-ride.js`, data `belt-ride.json`). The field is `flight` because `ride` is already a link on other cards, and the class is `.flythrough` because `.ride` is already a style.
  - `crowd` is "Every one we know" (`card-crowd.js`, `belt-dots.bin`, `belt-counts.json`): 26,007 dots stand for 1,502,055; the counts and bars use all of them.
  - `lost` is "The planet they lost" (`card-lost.js`): find Ceres among real stars, then guess where it went.
  - `globe.tab` names the map tab, and `on` ties a map and its places to one world (Ceres or Vesta).
- Remake the data: `fetch.mjs` (JPL's whole list), `pack.py`, `count.py`, `pull.py` (the ride, with five planets' pull), `check2.mjs` (JPL's own distances), `c1801.py`, then `data.py`.
- **Two sums disagreed until the planets' pull was in.** Plain ovals put the close passes up to a million miles off. The distances shown are JPL's own. Asteroids with short or old records are left out, and the tab says so.
- We read only summaries of the studies; the card says so. Sources disagree on whether Ceres was found again on December 7 or 31, 1801; the tab says so too.
- `belt/press.mjs <outdir> <p|t|d>`, run from the workspace, presses everything.
- Checked: lint, tests, card checker, all 94 links, 14 menu widths, every control at three sizes, beta. Not checked: a real phone, other browsers.
- `/sources` will need: JPL, Minor Planet Center, Tycho-2, USGS (Vesta map), and the pictures' credits (one is CC BY-SA 3.0, H. Raab).

### The giant planets card

- Written by `giants.py` in the card work folder; everything it rests on is in `giants/` there. Three tabs of its own:
  - `between` is "How far apart?" (`card-between.js`, data `giants-tour.json`): any two of the Sun and the four, 1900 to 2100, with 1,484 known small worlds. It also holds the `Giants` helper that the next tab uses.
  - `tour` is "The 1977 lineup" (`card-tour.js`, same data): Voyager 2's real route, launched in any year from 1602 to 2479.
  - `dice` is "Roll the dice" (`card-dice.js`, data `giants-dice.json`): 24 histories we worked out ourselves, 16 with five giants, 8 with four.
- Remake the data: `hz.mjs` (JPL Horizons), `lineup.py`, `dicepool.py` (one roll at a time with rests, about 35 minutes), then `data.py`. `check.mjs` holds the page's sums against JPL: at most 1.5 million miles off.
- The rolls use REBOUND, kept only in `giants/lib`. `giants/runs-bad` holds an earlier batch that measured distances from the wrong point and lost energy; don't use it. The gas, the inner planets and the icy leftovers are left out, and the card says so. A hundred rolls were planned; Mike's PC ran hot, so it's 24, and the card says that too.
- The two sides of the 1977 test: the route is only turned, not redesigned, so "off by" means off from Voyager's own route.
- We read only summaries of the studies; the card says so. `slow.mjs` and `giants/press.mjs <outdir> <p|t|d>` run from the workspace.
- Checked: lint, tests, card checker, all links, menu widths, every control at three sizes, an imitated slow computer, beta. Not checked: a real phone, a real old computer, other browsers.
- `/sources` will need: JPL, REBOUND, and the pictures' credits (two need a license link: KSPFanatic102, CC BY-SA 4.0, and Vincnetas, CC BY-SA 3.0).

### The Kuiper belt card

- Written by `kuiper.py` in the card work folder; everything it rests on is in `kuiper/` there. Three tabs of its own, plus a globe with two worlds:
  - `plates` is "Find Pluto yourself" (`card-plates.js`): Tombaugh's two real prints from January 1930, to blink and tap. `blink.py` lines them up on 65 stars, paints out the two arrows and evens the sky. Pluto's hop was held against JPL: right direction, right size. `flaws` are specks that show on one night only.
  - `flypast` is "The flyby" (`card-flypast.js`, data `kuiper-pass.json`): New Horizons past Pluto, then Arrokoth. Our sums agree with the published distances. The time of "The call" (4:27 pm) is our own: when it was heard, less the light time.
  - `filling` is "It got neighbors" (`card-filling.js`, data `kuiper-dots.json`): the map year by year since 1930, Pluto's gang, the two empty parts, and four rules for what counts as a planet. The empty parts were drawn by eye.
  - `globe`: Pluto (`pluto-color`) and Charon (`charon-gray`). Pluto's NASA map has 180 degrees in the middle, so it was turned; the Charon map wasn't.
- Remake the data: `tno.mjs` (JPL's list), `hz.mjs` (JPL Horizons), then `data.py` and `blink.py` (both without `-I`, for scipy). The year of a find is the year in its temporary name, because JPL's "first seen" includes older pictures.
- We read only summaries of the studies; the card says so. How Pluto got Charon (stuck together, then eased apart) rests on Wikipedia's Charon page: the university's own news page is gone.
- `kuiper/press.mjs <outdir> <p|t|d>`, run from the workspace, presses everything.
- Checked: lint, tests, card checker, links, 14 menu widths, every control at three sizes, an imitated slow computer, beta. Not checked: a real phone, a real old computer, other browsers.
- `/sources` will need: JPL, Lowell Observatory (the plates), NSF–DOE Rubin Observatory/NOIRLab (CC BY 4.0), Pretzelpaws (CC BY-SA 3.0), Louis&Clark1896 (CC BY-SA 4.0), J. Weston & Sons, US Naval Observatory, Roman Tkachenko, and New Horizons's pictures.

### The interstellar space card

- Written by `voyagers.py` in the card work folder; everything it rests on is in `voyagers/` there. Three tabs of its own:
  - `crossed` is "Is it out yet?" (`card-crossed.js`, data `voyager-cross.json`): NASA's daily readings as each ship crossed. The visitor says "it's out" or "not yet" at each drop, then sees the other clues. Then the real sound of the gas outside (`sound/voyager-*.wav`, picture `img/voyager-ring.png`), made by us from 129 raw plasma-wave recordings. Sound only plays on a tap.
  - `outbound` is "The way out" (`card-outbound.js`, data `voyager-way.json`): the five ships leaving, 1977 to 2030. Distances are JPL's; the bubble's outline is our own sketch through the two real crossings, and the page says so.
  - `calling` is "Call Voyager" (`card-calling.js`, same data file): press to say hello, see when it lands and when an answer could come, in the visitor's own time. Nothing is sent or saved. The light-time table ends December 20, 2030.
- Remake the data: `hz.mjs`, `light.mjs` (JPL Horizons), `tone.py`, `sound.py` (the recordings), then `data.py`. Packages for these are in `voyagers/lib` only.
- Our analysis found the tone on the dates and at the pitch NASA published (2.1 to 2.2 kHz in October and November 2012, 2.5 to 2.75 in April and May 2013). The faint smudge above the first note is unexplained; the page says we think it's an echo in the ship.
- We read only summaries of the studies; the card says so. Goldstone's own visitor page and two journal pages wouldn't open. **Try them again another day**, then put what still refuses on Mike's list.
- `voyagers/press.mjs <outdir> <p|t|d>`, run from the workspace, presses everything; `voyagers/links.mjs` opens this card's links.
- Checked: lint, tests, card checker, links, quotes word for word, 14 menu widths, every control at three sizes, an imitated slow computer, beta (sounds too). Not checked: a real phone, real ears on the sounds, a real old computer, other browsers.
- `/sources` will need: NASA's Space Physics Data Facility, the University of Iowa plasma wave team, JPL Horizons, and the pictures (NASA/JPL-Caltech, KSC, Carla Cioffi, Aubrey Gemignani, Canberra Deep Space Communication Complex).

### The Oort Cloud card

- Written by `oort.py` in the card work folder; everything it rests on is in `oort/` there. Three tabs of its own:
  - `pileup` is "How Oort knew" (`card-pileup.js`, data `oort-paths.json`): 369 real comets stacked by how far out their paths reach, as seen, before the planets tugged on them, and after. As seen, 292 seem to be leaving for good; before the planets, 18. Seven comets to follow.
  - `longfall` is "The long fall" (`card-longfall.js`, no data file): let a comet go and watch the time. The sum is ours: a straight fall, only the Sun pulling.
  - `blamed` is "The star they blamed" (`card-blamed.js`, no data file): HD 7977 as told in June 2026 and as told in December, Scholz's Star, Gliese 710.
- The comet paths are from the CODE catalog (`https://apollo.astro.amu.edu.pl/comets/`; its search form gives all the "original" or "future" paths at once). `parse.py` reads the saved tables, `data.py` writes the file, `hz.mjs` checks against JPL. Bernardinelli–Bernstein and Kohoutek agree roughly; McNaught differs by two times, and the card says so.
- The catalog's "West" is a comet from 1977, not the great Comet West of 1976. The great one isn't in it.
- **The newest thing on it is from December 11, 2026** (Stephen Taylor's note on Gaia's fourth release, `10.3847/2515-5172/aeccdb`). The journal page refuses scripts, so we read only its summary, from Crossref. **Try it again another day**, and the Hayden Planetarium show page (amnh.org), then put what still refuses on Mike's list.
- `oort/press.mjs <outdir> <p|t|d>`, run from the workspace, presses everything; `oort/links.mjs` opens this card's links.
- Checked: lint, tests, card checker, links, quotes word for word, every control at three sizes, an imitated slow computer (at most 37 percent busy at six times slower), beta. Not checked: a real phone, a real old computer, other browsers.
- `/sources` will need: the CODE catalog (Królikowska and Dybczyński), JPL Horizons, and the pictures (NASA, Matthew Dominick, NASA/ESA/Hubble, NPS/Jacob W. Frank, Joop van Bilsen CC0, ESO/Sebastian Deiries and P. Stättmayer/ESO, both CC BY 4.0).

### The nearest stars card

- Written by `near.py` in the card work folder; everything it rests on is in `near/` there. Three tabs of its own:
  - `street` is "The neighborhood" (`card-street.js`): a map to turn, with all 94 known systems within 20 light-years.
  - `nextdoor` is "Who's next door, when" (`card-nextdoor.js`): the closest star over 180,000 years, with seven stops.
  - `onemove` is "See one move" (`card-onemove.js`): the real photos from Earth and New Horizons, April 2020, blinked until you find the star that hops; then the sum, then the race of the 1830s. It borrows the ring style of "Find Pluto yourself".
- The first two share `near-stars.json`, made by `out.py` (which uses `data.py`, `enc.py`, `table.py`). Sources: Wikipedia's list, Gaia's fourth release (`dyn.csv`), NASA's planet archive (`planets.csv`). `pair.py` lines up the photos on the background stars. **In NASA's "parallel" files New Horizons is on the left for Proxima and on the right for Wolf 359.** The two animated pictures have labels; trust those.
- **Our own finding, and the card says so:** LHS 288, a dim star now 15.8 light-years off, seems to have been the closest star about 27,500 years ago. We found no one else saying it. Seven of our other passes match published ones to about 3 percent. Some published speeds are bad (hundreds of miles a second); leave out stars with big speed errors.
- NASA's archive still lists planets at Tau Ceti, Kapteyn's Star and Gliese 682. We left them out because later work doubts them; the card says so.
- An older NASA page says Barnard's Star will be the closest in about 9,700 years. Newer numbers say it just misses. The card says so.
- The drawing of Thomas Henderson on Commons is marked public domain, but it was first printed in 1979. We didn't use it. The memorial stone is there instead.
- `near/press.mjs <outdir> <p|t|d>`, run from the workspace, presses everything; `near/links.mjs` opens this card's links. Zenodo turns that script away but opens in a browser and with curl.
- Checked: lint, tests, card checker, links, quotes word for word, every control at phone and desktop size (tablet: the three new tabs), an imitated slow computer (at most 23 percent busy in the runs we saw), beta. Not checked: a real phone, a real old computer, other browsers.
- `/sources` will need: ESA/Gaia/DPAC and the Gaia study's data (CC BY 4.0), the NASA Exoplanet Archive, NASA/Johns Hopkins APL/SwRI (the photo pairs), and the pictures. CC BY 4.0: ESA/Hubble & NASA, Y. Beletsky (LCO)/ESO, Digitized Sky Survey 2/Davide De Martin/Mahdi Zamani. CC BY-SA 4.0: Chi And H. One is from ESA/Hubble, so **`/sources` must stop saying no ESA imagery is shown.**

### The Milky Way card

- Written by `galaxy.py` in the card work folder; everything it rests on is in `galaxy/` there. Three tabs of its own:
  - `gauge` is "Count the stars" (`card-gauge.js`, data `milky-fields.json`): Herschel's telescope view, with real stars, in 24 directions. Guess the count, and Herschel's own formula draws the galaxy. Then the same in infrared.
  - `clusters` is "Find the middle" (`card-clusters.js`, data `milky-map.json`): tap where you think the middle of the star clusters is, against Shapley's answer and the real one.
  - `mapmade` is "Draw the map" (`card-mapmade.js`, same data): star clusters, pulsing stars, star nurseries and the four newest, then NASA's painting over them, and a slider that tips it on its side.
- Remake the data: `gauge.mjs gaia` and `gauge.mjs 2mass` (VizieR's Harvard mirror, two at a time, under a minute), then `data.py`. Also there: `clusters.txt` (Baumgardt's catalog), `mas.txt` and `cep.txt` (the 2019 nurseries and pulsing stars).
- **Our own sums, and the card says so:** 151 stars toward the center against 67 the other way in ordinary light, 6,919 against 44 in infrared; the middle of the clusters at 23,400 light-years; the bend, up 2,650 light-years on the left and down 2,300 on the right (the 2019 study finds the same bend); 79 percent of the near half measured against 31 percent of the far half.
- **Gaps in the map are partly about where the telescopes are**: pulsing stars from Chile, nurseries mostly from the US and Japan. The card says so. Say it again on any later map.
- The painting is laid on by us: center on center, 135,500 light-years from edge to edge. It fits by eye, not by a published number.
- The brightness limit for "what Herschel could see" (about 15th magnitude) is our guess, and the card says so. The sums for ordinary light use Gaia's third release, not the fourth.
- The 1785 paper's own page refuses scripts, but its full text is at jimclifford.ca. Green Bank's own site didn't open. **Try it again another day**, then put it on Mike's list.
- `galaxy/press.mjs <outdir> <p|t|d>`, run from the workspace, presses everything (the three sizes can run at once, under a minute); `galaxy/links.mjs` opens this card's links; `galaxy/sheet.py` puts photos on one sheet.
- Checked: lint, tests, card checker, all 72 links, quotes, menu widths, every control at three sizes, an imitated slow computer (at most 37 percent busy at six times slower), beta. Not checked: a real phone, a real old computer, other browsers.
- `/sources` will need: ESA/Gaia/DPAC, 2MASS, VizieR, Baumgardt's catalog, Reid and others, Skowron and others, and the pictures (NASA, EHT Collaboration CC BY 4.0, NRAO/AUI CC BY 3.0, Jarek Tuszyński CC BY-SA 3.0, Steve Jurvetson CC BY 2.0, Wellcome Collection CC BY 2.0).

### The Andromeda card

- Written by `andromeda.py` in the card work folder; everything it rests on is in `andro/` there. Three tabs of its own:
  - `fate` is "Will it hit?" (`card-fate.js`, data `andromeda-fate.json`): pick one of five measurements of Andromeda's motion, run futures by one, ten or 100, then set the sideways speed yourself.
  - `heartbeat` is "The star that settled it" (`card-heartbeat.js`, data `andromeda-star.json`): slide until Gaia's 38 real readings of Hubble's star line up, then see what 1924's, 1952's and today's rule make of it.
  - `kinfolk` is "The neighborhood" (`card-kinfolk.js`, data `andromeda-family.json`): 114 galaxies on a map to turn, filling up by year found.
- **Our own sum of the crash** is `andro/fate.py`, rebuilt from the 2025 study's Methods. `fate.py check` (15 seconds) compares it with the study: 44.4 against 44 percent (two galaxies), 66.6 against 63 (with Triangulum), 37.9 against 37 (with the Large Magellanic Cloud), 54.6 against 54 (all four). `makefate.py a`, `b`, `c` side by side, then `data.py`, remake the data in about a minute.
- **Only Andromeda's motion changes from team to team.** The rest stays at the 2025 study's values, so our odds (82, 50, 0, 87, 79 percent) aren't the teams' own. The card says so and gives theirs.
- The argument, December 2026: Gaia's team, December 2 (2612.04025, says itself to be careful); Sawala, December 4 (2612.07969); Häkkinen, December 15 (2612.24092); Wu, December 7 (2612.10982); Wempe and Laporte, December 21 (2612.35499). **No answer from Gaia's team found by December 26.** Mostly read as preprints; the card calls it unsettled.
- One star with a 2022 rule gives 2.8 to 2.9 million light-years, against 2.48 from 55 stars. The card says that too. The slope we used is a round 3.2 to 3.4, not one paper's number.
- Galaxy list: Andrew Pace's Local Volume Database (CC0; asks to be cited). Six discovery years in it were wrong or later than the real first sighting, and are set by hand in `data.py` from Wikipedia. The later years weren't checked one by one.
- `andro/press.mjs <outdir> <p|t|d>` and `andro/links.mjs`, run from the workspace. Two of the 70 links refuse scripts there (ESA/Hubble's V1 picture, a server error; Lowell's visit page, 403). Both had opened when we read them.
- The variable-star club's archive (AAVSO) refused the script and Carnegie's page about the plate timed out. Neither was needed. **Try both, and Green Bank, once more another day** before they go on Mike's list.
- Checked: lint, tests, card checker, links, quotes, menu widths, every control at three sizes, an imitated slow computer (at most 22 percent busy at six times slower), beta. Not checked: a real phone, a real old computer, other browsers.
- `/sources` will need: ESA/Gaia/DPAC and VizieR, the Local Volume Database, Sawala and others (the method), and the pictures (NASA, NASA/JPL-Caltech, Matthew Dominick; ESA/Hubble and Rubin's photo CC BY 4.0; Luc Viatour CC BY-SA 2.5; Ken Spencer CC BY-SA 3.0; the Moon montage and the 1885 remnant CC BY-SA 4.0).

### The Laniakea card

- Written by `laniakea.py` in the card work folder; everything it rests on is in `flow/` there. Three tabs of its own:
  - `riverflow` is "Follow the flow" (`card-riverflow.js`, data `laniakea-flow.json`): tap to drop a galaxy and watch where it drifts, on either of the team's two maps.
  - `foam` is "The stick man" (`card-foam.js`, data `laniakea-slices.json`): the 1986 strip of sky, what they expected against what they got, more strips, and bubbles to measure.
  - `curtain` is "What's pulling us?" (`card-curtain.js`, data `laniakea-sky.json`): add up the light of 42,379 galaxies, farther and farther out, and see if it points the way we're going.
- **The flow is the team's own.** It uses the Cosmicflows-4 grids from 2023. Lyon's server is down, so they came from the Wayback Machine. **The array order is [SGX][SGY][SGZ]**; read the other way round, everything is mirrored. Speeds are times 52.
- Checked against the published answers: on the map with each galaxy counted, we end in Laniakea; with groups averaged, at Shapley. Same as the team. Our basin is 1.97 million (Mpc/h)³ against their 1.9. The rebuilt 1986 strip has 1,074 galaxies (the paper says about 1,100).
- Our own sum of the pull: 20 degrees off with the gap behind the Milky Way left empty, 14 with it filled in, and best at 8 to 9 degrees around 260 million light-years.
- The argument, 2026: the January study (2601.08524) says there's no one Great Attractor; Dressler's April study (2604.02470) says it's real. The card gives both and calls it unsettled.
- **Vela's weight: the study says a little over 300 quadrillion Suns, the observatory's own page says 30.** The study's table, its summary and a rough density check agree, so the card uses the study and says the page looks like a slip.
- Andromeda's "Goes with this" link to Laniakea is in `planet-cards.json` only. **Running `andromeda.py` again would drop it.**
- To remake the data: `python -X utf8 data.py` in `flow/`. `flow/press.mjs <outdir> <p|t|d>` and `flow/links.mjs` run from the workspace, and so does `flow/rest2.mjs` (do the maps stop drawing? They do).
- Two of 68 links refuse scripts now, though both opened when read: the Wayback copy of the flow maps (too many requests) and popastro.com (403).
- Refused, and not used on the card: Discover magazine (the stick man, and a 2026 Great Attractor piece), the AIP oral histories (Geller, Dressler), AMNH's Scales of the Universe, a January 1986 article on Papers Past. **Try them once more another day** before they go on Mike's list. AAVSO, Carnegie's plate page and Green Bank still wait for the same.
- Checked: lint, tests, card checker, links, quotes, menu widths, every control at three sizes, an imitated slow computer (48 to 90 percent busy at six times slower, only while something moves, still smooth), beta. Not checked: a real phone, a real old computer, other browsers. If a real phone struggles, make the stick man lighter first.
- `/sources` will need: Cosmicflows-4 (Courtois and others), the Updated Zwicky Catalog and the 2MASS Redshift Survey (through NASA's HEASARC), and the 15 pictures. Their credits and licenses are in `credits.json` (`ln-` names). Some are ESA/Hubble, so `/sources` must stop saying no ESA picture is shown.

### The observable universe card

- Written by `universe.py` in the card work folder; everything it rests on is in `edge/` there. Four tabs of its own:
  - `chase` is "The light that lost ground" (`card-chase.js`): send light toward us from five places and watch it get farther away first. Then send an answer back.
  - `afterglow` is "Turn up the contrast" (`card-afterglow.js`, WMAP's own maps in `img/sky-*.png`, COBE's 43 readings): take out our motion and the Milky Way, and the ripples show. Then find the glow's temperature.
  - `runback` is "Run it backward" (`card-runback.js`, `universe-data.json`): tilt a line through Hubble's 24 dots from 1929, then through today's exploding stars, near and far.
  - `wholewalk` is "The whole walk" (`card-wholewalk.js`): all ten stops in a row, what was happening on Earth when the light left, and the golf ball scale to the end.
- Our sums use the Planck 2018 numbers (67.4, 31.5 percent matter). Checks: age 13.79 billion years, edge 46.15 billion light-years. The near exploding stars give 73.7 (published 73.5). The far ones fit best with 66 to 70 percent dark energy (published 67). A plain line through Hubble's 24 gives 424; Hubble's own answer was about 500.
- The Big Bang's glow is given as 380,000 years old everywhere on the card, as NASA does, though our own sum says about 370,000.
- Laniakea's "Goes with this" link to this card is added by `universe.py`. **Running `laniakea.py` again would drop it**; run `universe.py x` after it.
- To remake the data: `python -X utf8 data.py` in `edge/`. `edge/press.mjs <outdir> <p|t|d>` and `edge/links.mjs` run from the workspace; `edge/q.py` checks the quotes; `edge/fit.mjs` shows how well each dark energy share fits.
- Refused, and other sources used instead: PNAS (Hubble's paper), Smithsonian Magazine (the pigeon trap), Berkeley Lab's newsroom, loc.gov, phys.org, astro.ucla.edu. Mount Wilson's own page didn't open, so its hours are the ones read for the Andromeda card.
- Checked: lint, tests, card checker, all 100 links, quotes, every control at three sizes, an imitated slow computer (the light's 9-second trip keeps it 98 percent busy at six times slower, still smooth, then it stops), beta. Not checked: a real phone, a real old computer, other browsers.
- `/sources` will need: WMAP and COBE (NASA's LAMBDA archive), Pantheon+, Hubble's 1929 paper, and the 14 pictures (`ou-` names in `credits.json`).

### The section's own page: Our Place in Space

`concepts/planet-cards.html`, `.js`, `.css`. One page for the planets, the Moon and the ten stops.

- **On top: tonight's real sky** (`tonight-sky.js`): the Moon, planets, stars and constellations for any minute from sunset to sunrise, on a slider. It opens at "now" if it's dark, or else at the time with the most to see. With no place saved it's drawn for 39 degrees north and the clock's time zone, and says so. South of the equator it faces north. Neptune and Uranus are rings, because eyes alone won't show them.
- **Tonight** (done): a row for each planet and the Moon in the order they show up, with how it looks in one telescope; dates to save, from the cards' own `look.next`; five weeks of In-The-Sky's calendar.
- **Planets** (done): all eight to scale beside the Sun's edge, seven things to compare them by (NASA's fact sheet; the distance is live), the eight cards, and the first three sentences of each card's `now`.
- **The Moon** (done, OK): "Which night for which place" (`moon-nights.js`). The next 30 nights, and which of the 14 places have long shadows on each while the Moon is up in the dark. Pick a night and the Moon is drawn as it will be lit, with those places marked, their hours and what to look for. On a nearly full night it shows the bright and dark patches instead. Then the 15 cards with each one's next good night, who's there and who's going (the Moon card's `now`), and links to the card's month, map and moonquakes. A night is named for its evening and runs on to the next noon, so hours after midnight say "Early on Jan 1". The hours are `SpotNights` from `card-spot.js`, the same as on the cards. It's worked out when the tab is first opened.
- **The way out** (done, OK December 26), four parts:
  - **Zoom out** (`out-zoom.js`, `out-zoom.json`): one picture with Earth always in the middle, from 720,000 miles wide to 100 billion light-years. A slider, "10 times closer / wider", "Go all the way" (about 54 seconds) and 12 places to jump to. The little square is the picture one step ago. 19 short texts, in `SAY`, each for a stretch of the scale. Almost everything drawn is real: planets, Moon and ships for today, 1,445 belt asteroids, 1,460 Kuiper Belt worlds, Sedna's path, the 94 nearest star systems, 1,118 bright stars (Hipparcos), the Local Group, 3,500 galaxies. The Oort haze and the Laniakea circle are guesses and say so. Distances are true; directions are laid flat, on three different levels (planets, galaxy, nearby galaxies).
  - **How empty is it?** Each thing as a golf ball, and how far the next ball is. Stars: 766 miles. Galaxies: 4 feet. Jupiter to Saturn is worked out for today.
  - **The ten stops**, with light times from the card's own `wholewalk`, and **What's new out there**: each card's `status` and the first two sentences of its `now`. Both come through `record.mjs`, so keeping the cards current keeps this current.
  - The data maker is `page/out/data.py` in the card work folder (`gal.py` beside it has the galaxies; `hip.csv` the star distances). Rerun it if the belt, Kuiper, star or galaxy files change.
  - It doesn't repeat "The whole walk" (what was happening on Earth); it links to it.
- **How it works** (done, OK December 26; `planet-how.js`), four parts:
  - **Seven steps**, from what you see any day to the far end of space, each with a drawing and a link. Four drawings are this page's own (`OWN` in the script); three come from `card-planet-draw.js`.
  - **Watch a planet back up:** Mars, Jupiter or Saturn, its track among the stars beside the view from above, with a date slider, Play and Today. It picks the pass nearest to today, so it moves on by itself. Turn dates match JPL's within a day (checked for all three, 2026 and 2027).
  - **Five things people mix up**, with today's distance to the Sun worked out live, and **Where the numbers come from** with eight links. The closest-to-the-Sun dates link to the US Naval Observatory, because timeanddate.com refuses scripts.
- The name "Our Place in Space" is Mike's choice to keep (December 26).
- `place-cards.json` (28 KB) is the page's small copy of the 1.4 MB card file. `record.mjs` writes it and `check-cards.mjs` fails if it's old. `tonight-stars.json` is made by `tools/cards/tonight-stars.mjs`.
- The front page's calendar and this page share `sky-events.js` now. A new kind of event is put in plain words there, once.
- The site menu's "Planets" and "Our Place in Space" lead here. The front page's boxes lead to its tabs (`#moon`, `#planets`, `#out`), as do its "Right now" row, top story and calendar. A link with a tab's name opens at the tabs, not at the sky above them (`toTab` in `planet-cards.js`). The Sun and Impacts pages don't do that yet.
- On the checklist it's three rows, because its cards are counted by kind: Planets, The Moon, Our Place in Space. In `progress.json`, `"page"` inside `okd` means Mike OK'd that page in the chat.
- Tools, in `page/` in the card work folder: `horizons.mjs` holds our positions against JPL's (within about half a degree); `shots.mjs` is the photo script with the live site's `/api/` behind it; `pre.mjs` pretends a place and a time; `slowshots.mjs` imitates a slow computer; `sheet.py` puts photos side by side.
- Checked: positions against JPL, Sydney, Tromsø in December and in June, the middle of the night, lint, tests, card checker, links, 14 menu widths, an imitated slow computer (36 ms a step at six times slower), beta. Not checked: a real phone, a real old computer, other browsers, setting a place through the box on this page.
- `/sources` will need: ESA's Hipparcos star catalog, the 2MASS Redshift Survey, NASA/JPL-Caltech's Milky Way painting, NASA's fact sheet, JPL's orbits, d3-celestial's star list and constellation lines, In-The-Sky.org.

### The section's own page: Missions

`concepts/mission-cards.html`, `.js`, `.css` and `fleet-map.js`. Tabs, settled: Flying now, Find one, Where they went, Timeline, How it works. All five are built.

- **On top: where every working ship is right now**, in three pictures: Near home, The planets, All the way out. Tap a dot for its distance, how long radio takes, how fast the gap is changing and what it's doing. Directions are real, except near Earth, and the page says so. It draws only when something changes.
- **Flying now:** Coming up (dates, with a countdown when the day is known), Everyone still working (41, by place), What the big ones are up to, Farther off, Lately lost.
- **Find one** (`mission-find.js`, loaded the first time the tab opens): all 167, with a search, the ten groups, where to, who sent it, when, People aboard, and four ways to sort. "Start here" is a hand-picked order of the 22 big ones, then newest first.
  - **The search looks inside the whole card**, not just its first lines, so "Laika" or "golden record" works. When the word isn't in what you can see, the row says it's inside. A name typed exactly comes first.
  - `record.mjs` writes `find-cards.json` (51 KB) and `find-words.json` (every word and which cards have it, 274 KB, 85 on the wire). The words load only when someone starts a search. `check-cards.mjs` fails if either is out of date.
  - Where to, who sent it and people aboard are `trip` on the card, set in `page/missions/find.py`. It stops at any label the card's own words don't back up. **"Where to" means where it was sent**; a planet it only swung past for a push doesn't count, and the page says so. The year and "Hasn't left yet" come from the card's date by themselves.
  - On a phone the groups are a pull-down. As buttons they pushed the answers off the screen, so you'd type and see nothing happen.
  - `find-check.mjs` in the card work folder tries the searches and filters and takes the photos, in about 20 seconds.
- **Where they went** (`mission-went.js` and `went-moon.js`, loaded the first time the tab opens): 51 flights, moment by moment, 25 among the planets and 26 to the Moon. That's all 44 from today's `/missions`, plus Cassini, Spirit & Opportunity, Rosetta, DART, OSIRIS-REx, Juno and Hayabusa2. A map, a slider, Play, and a button per moment.
  - **Change a flight in `page/missions/went.py`** (card work folder), run from the beta workspace, then `record.mjs`, which writes `went-cards.json`. The field on the card is `went`. A card that has it links to `mission-cards?fly=<id>#went`. `check-cards.mjs` fails if the file is out of date or a moment lacks its words, order or source.
  - **Among the planets** the path is JPL's: a fine file where a card already had one, then `/api/probe-paths` from there to today (`BOTH` in `went.py`). The planets are where they were that day. Laps where nothing happened are faint. If JPL doesn't answer, 35 flights still work and 16 say so.
  - **To the Moon** it's the shape, not to scale, and the page says so. Times are Eastern.
  - Checks, in the card work folder: `went-check.mjs` opens all 51 and presses all 265 moments at three sizes, checks the tab starts right under the buttons, and takes photos (`NOAPI=1` plays JPL being down). `went/meet.mjs` measures how close each ship comes to its planet on the date we give; all 57 meetings are within 2.2% of its distance from the Sun. `slow2.mjs mission-cards went=#wentPlay` times playing on a slow machine: 16% busy.
  - BepiColombo asks JPL for 1,000 points now, not 500 (`functions/lib/horizons.js`), because it missed Mercury by 1.5 million miles between points. Beta kept its older copy when this went up; it renews itself within a day.
  - **Three mistakes on the live `/missions` are fixed** (December 27, Mike's yes in the chat): two Artemis II moments were a day early, BepiColombo's next date said March 2027 (ESA: April), and Solar Orbiter's had passed. Live's `data/missions.json` still says ESA hasn't reported Solar Orbiter's December 24 pass; change that there too when it does.
  - Checked too: lint, tests, card checker, the 26 source links, 14 menu widths, beta. Not checked: a real phone, a real old computer, other browsers.
- **Timeline** (`mission-time.js`, loaded the first time the tab opens), four parts: a line for every mission from start to end, one year at a time, today's date in other years, and 47 big moments by decade. It opens on 1969.
  - **It comes from the cards' own stories:** 959 steps, each already sourced on its card. `record.mjs` writes `time-cards.json` (246 KB, 80 on the wire). `tools/cards/time.mjs` reads the dates: "April 14" or "That evening" takes its year from the step before.
  - **Change it in `page/missions/time.py`** (card work folder), run from the beta workspace, then `record.mjs`. The field on the card is `time`: `span` (start and end), `years` (a step's date, or 0 to leave it off), `marks` (the big moments), `line`, `lead` and `cap` (other words or picture for one). `check-cards.mjs` fails if a step it names is gone, or the file is out of date.
  - A step dated after the card was last checked (`checked.date`) is a plan, so it's left off until the card is checked again. So are "Next" and "Planned".
  - New step on a card? Look at `node ../AstroLAB-card-work/time/dump.mjs guess`: every date it had to work out. It caught the shuttle's Hubble repair landing in 1990.
  - **The headline of a big moment is new writing, so check it against its card.** "Near the Moon's south pole" was wrong for Chandrayaan-3: our own card says 390 miles away.
  - Checks: `time-check.mjs phone`, `upright`, `desk` (side by side, photos and all 70 years), then `slow` by itself (20 ms a step on a phone six times slower). Not checked: a real phone, a real old computer, other browsers.
- **How it works** (`mission-how.js`, loaded the first time the tab opens), four parts: nine steps with drawings (getting up, the push, when to go, on the way, a free push, calling home, staying alive, getting there, the end), then **When can you leave for Mars?**, five things people mix up, and where it comes from.
  - **When can you leave for Mars?** For any day it finds the easiest path (Lambert's problem) from JPL's orbits, and shows the push it takes, with our real missions as dots. It opens on today. 17 chances, 1964 to 2035, are listed in `CHANCES`; add 2037 and later one day.
  - **Launch dates are in `OUR` in the script**, copied from the cards. A new Mars mission needs a line there. ESCAPADE is shown on the day it left Earth's side, November 7, 2026, not its launch.
  - Held against NASA's planning book for 2026 to 2033 (`how/win.mjs` in the card work folder): best days within two days, push within 1%.
  - How long a hello takes to Mars and Voyager 1 is live. If our service doesn't answer, it gives Mars only.
  - Checks: `how-check.mjs phone`, `upright`, `desk` side by side, then `slow` by itself (6 ms a slider step, 33% busy while flying, 0% after). Not checked: a real phone, a real old computer, other browsers.
- **The tabs don't wait for JPL.** They used to, up to 7 seconds when nobody had asked in a while. `slow-jpl.mjs` in the card work folder plays a slow JPL and a script that won't load.
- **Where links go (December 27):** cards point at `card?id=<mission>`, never the old `/mission?id=`. The old card writers in the card work folder still hold the old addresses, so after rerunning one, put them back.
- **It all comes from the cards.** `fly` says a mission is still going: `in` (earth, moon, sunward, outward, sun, rocks, mars, road, far, or gone), `since`, and `up` (usual height), `at` (its name in `/api/probes`), `crew`, `short`, `until`. `ahead` is `[last day it can still be ahead, words for the date or "" for that exact day, what happens]`. The page drops a date once it passes, and `check-cards.mjs` then asks for a new one. It also fails if a card says "Finished" while `fly` says it's going.
- **Change them in `page/missions/fly.py`** in the card work folder, then run `record.mjs`, which writes `fleet-cards.json`. When a crew changes, change `crew` too.
- **Positions:** `/api/probes` now has eight more craft and which way each one lies (`lon`, `lat`). A craft marked `ended` keeps its last reading and isn't asked about again. JPL has no file for Tianwen-2, so its asteroid stands in. All 31 take JPL about 7 seconds.
- `page/missions/probes.mjs` runs our service for real and saves the answer; `shots.mjs` beside it takes photos with that answer behind the page.
- `class="pic"` belongs to the full-screen pictures in `style.css`: used on a small photo it covers the page in a dark smear.
- Checked: lint, tests, card checker, every link, 14 menu widths, phone, upright and desktop photos, tapping all over the map, JPL not answering, beta. Not checked: a real phone, a real old computer, other browsers.
- `/sources` will need: JPL Horizons for the ships.

### The Voyager 1 card, the model for a mission

- Cards live in `concepts/mission-cards.json` (kind `Mission`, `cat` is the group, here `giants`). The writer is `voyager1.py` in the card work folder; research is in `voyager1/`. The early December 24 version is out of `cards.json`.
- Tabs: At a glance, Story, **The flight**, **What it found**, **Where it is now**, one tab of its own (**Spot it yourself**), Go and see, Lore and oddities, Pictures, Sources.
- **The flight** (`trek`, `card-path.js`) works for any mission between planets. It needs a data file like `voyager1-path.json`: the ship's place and speed, and each planet's, from JPL Horizons. `voyager1/hz.mjs` fetches, `voyager1/data.py` packs. Take 6-hour steps near a planet or the speed jump is lost. The dashed line is the speed that escapes the Sun, our own sum.
- **What it found** is the science tab with another name (`scienceTab`).
- **Where it is now** (`nowat`, `card-nowat.js`) is for a craft still flying: live miles, where to point (from the saved place), instruments on and off, what comes next. `probe` is its name in `/api/probes`. One fixed sky spot is right for Voyager 1, which sways under half a degree. **A nearer craft moves:** give it a live place first.
- **Spot it yourself** (`spotit`, `card-spotit.js`): real frames, a brightness slider, tap the discovery. The Io volcano and the ring are the raw 1979 frames from OPUS. `voyager1/img.py` reads that file format (VICAR). It fits any mission whose find was hiding in a picture.
- The Sun's bubble, the sounds and "Call Voyager" stay on the interstellar card. This one links there.
- **Our own finding:** NASA's history pages say Saturn's push let it escape the Sun. JPL's path says it was fast enough after Jupiter. The card tells both.
- Left out: how close it came to Saturn's clouds is 78,000 miles on one NASA page and 40,000 on another. JPL's path gives 114,384 miles from the middle, which fits 78,000.
- Checked: lint, card checker, both test halves, 50 links, the menu at 14 widths, every button and tap, quotes, an imitated slow computer (44 percent busy at six times slower while playing), beta at three sizes. Not checked: a real phone, a real old computer, other browsers.
- `/sources` will need: OPUS (NASA's Ring-Moon Systems Node), JPL Horizons, Linda Morabito's account (arXiv 1211.2554).

### The Voyager 2 card

- Written by `voyager2.py` in the card work folder (`python -I -X utf8 voyager2.py x`, then `record.mjs`); everything it rests on is in `voyager2/` there. Same tabs as Voyager 1, with **Get it to hear you** in place of "Spot it yourself". 16 pictures.
- **Get it to hear you** (`deaf`, `card-deaf.js`, fields in its header; data `voyager2-pitch.json`): since 1978 the ship's radio hears one note, 96 hertz each way. Three days (1978, 1989, 2026), three ways to send (hold one note, let a computer bend it, steer it yourself), and a slider for the radio's warmth. The pitch is our own sum from JPL's positions (`hz.mjs`, `pitch.py`); near Neptune JPL's incoming speed isn't right for a sent order, so `pitch.py` works out the trip up.
  Our sources don't say which way the note moves when the radio warms. We draw warmer as higher, and the tab says so.
- **The flight** uses `voyager2-path.json` (`data.py`). `card-path.js` is shared with Voyager 1: it now skips years and names that would collide, leaves out Earth's name when it sits on the Sun, and takes `low` for a path that dives. Voyager 1's tab was photographed again on a phone and is fine.
- **NASA's pages disagree on how close it came:** Saturn 26,000 or 63,000 miles, Jupiter 350,000 or 400,000. JPL's path gives about 62,000 and 404,000 above the clouds, so the bigger ones are right, and the card says so.
- Speeds in and out, from JPL (mph): Jupiter 22,163 to 45,077, Saturn 34,854 to 45,786, Uranus 39,992 to 44,093, Neptune 42,211 to 37,431. It could escape the Sun after Jupiter, like its twin.
- NASA's latest word is August 4, 2026: three instruments on, "at least an extra year". Its instruments page still says the cosmic ray counter goes off in 2026; the card follows the newer page.
- The 2025 study on Uranus's radiation was read only as a summary, and the card says so.
- Refused scripts, other sources used: NASASpaceFlight and CSIRO. The study's journal page refuses too; its free copy (arXiv 2611.02221) opens.
- Checked: lint, tests, card checker with links, both quotes, the menu at 14 widths, every tab at three sizes, the buttons and sliders on the new tab, an imitated slow computer (at most 43 percent busy at six times slower), beta at three sizes. Not checked: a real phone, a real old computer, other browsers.
- `/sources` will need: JPL Horizons, JPL's DESCANSO radio handbook, NASA/JPL/USGS (Triton, Enceladus).

### The Cassini–Huygens card

- Written by `cassini.py` in the card work folder (`python -X utf8 cassini.py x` keeps its date, then `record.mjs`). Everything it rests on is in `cassini/` there. 20 pictures, ten tabs. It has **no "Where it is now"**, because the ship burned up. It has two own tabs instead.
- **13 years of loops** (`loops`, `card-loops.js`, fields in its header; data `cassini-loops.bin` and `.json`, made by `data.py`, which needs `loops.py` and JPL's files in `hz/`): all 294 loops from above, from the side, and how steeply they leaned. Three closenesses, two Play buttons, ten moments. A Jupiter orbiter (Juno, Galileo) can use it, but "Titan", "Enceladus", Saturn's size, squash and rings are written into it. Pull those out into fields first.
- **The ride down to Titan** is the `dive` tab Venus and Jupiter use, on Huygens' own readings (HASI, in NASA's archive). `card-dive.js` can now show falling speed and minutes over solid ground, and takes `ground` and `since`. Venus and Jupiter were photographed again and are fine.
- **The flight**: `card-path.js` now fits a ship faster than 95,000 mph (Cassini's 98,500 ran off the top). Both Voyagers' charts were photographed again and look the same.
- **Our own sums, from JPL's path:** 294 loops and 22 dives match NASA. 124 Titan passes within about 17,000 miles of its ground (NASA counts 127 planned ones). They changed its speed or direction by about 200,000 mph in total. Longest loop 119 days. Fastest around Saturn 76,800 mph, August 27, 2017. About 590 crossings of the rings' level.
- **Sources that disagree, and the card says so:** the signatures DVD was on Cassini (NASA) or on Huygens (Wikipedia). NASA's dates for the planet passes differ by a day between its own pages.
- **Titan's ocean is in doubt** since December 2025, though NASA's fact page still counts it. The card asks it as an open question, like the Saturn card.
- It doesn't repeat Saturn's own tabs (vanishing rings, the walk, 293 moons). It links to them.
- **Not confirmed:** whether the full-size Cassini in Los Angeles is on display (the museum's site refuses scripts; the card says "ask first"). The 2025 Enceladus study's page refused too, so the card uses a scientist's write-up of it. Both are on Mike's lookup list. Left out: London's Huygens model (display unconfirmed) and NASA's "27 nations" (its own pages differ).
- Checked: lint, tests, card checker, quotes, 52 links (one refuses scripts), the menu at 14 widths, every tab on beta at phone and desktop size, an imitated slow computer (at most 23 percent busy at six times slower). Not checked: a real phone, a real old computer, other browsers.
- `/sources` will need: **ESA by name** (Huygens' pictures are ESA/NASA/JPL/University of Arizona, so the line that says no ESA imagery is shown must go), DLR, University of Idaho, SSI, Joel Kowsky, JPL Horizons, NASA's planetary data archive.

### The New Horizons card

- Written by `newhorizons.py` in the card work folder (`python -X utf8 newhorizons.py x` keeps its date, then `record.mjs`). Everything it rests on is in `nh/` there. 18 pictures, ten tabs. It links to the Kuiper Belt card for the Pluto and Arrokoth flybys and to the nearest stars card for the star that hops, and doesn't repeat them.
- **The shadow chase** (`shadow`, `card-shadow.js`, fields in its header): July 17, 2017, 24 telescopes in Argentina, five winks. You pick a telescope and watch for the blink (it lasts as long as the real one), let the shadow cross at its real speed, then try four shapes on the five bars. All from tables 4 and 5 of Buie et al. 2020 (arXiv 2001.00125), turned to face the star by `nh/occ.py` with JPL's position for Arrokoth. Our north-south places match the study's to about 45 yards.
- **Our own finds, from those tables:** telescope T14, whose crew was S. Gurovich and S. A. Stern, stood between two that saw the wink, but its star had drifted out of view. By our fit it would have gone dark for about 0.6 seconds. Marc Buie's own was about three miles outside the shadow. Two touching circles fit all ten ends of the bars to half a mile; one circle misses by about three miles.
- **Where it is now** (`card-nowat.js`) can now show a tool in doubt (`unsure`, orange ring) or one with no recent word (`quiet`, gray ring), take its own heading (`toolsHead`), and put the ship's name above the cross (`sky.label`). Voyager 2 was photographed again and is fine.
- **Not confirmed, and the card says so:** whether SWAP and PEPSSI were really switched off on October 1, 2026. Every source is from before that day.
- **The flight** ends on December 16, 2026, the last point in JPL's file.
- Two NASA photos (Zangari, Buie) come from a news page that names no photographer, and the credit says that.
- **A trap, fixed:** `upload.mjs` used to ask for each new picture at its plain address. Cloudflare then remembered "not found" for four hours, and one picture didn't load. It now asks with `?check=` on the end. The first copy, `missions/nh-first`, is still in the bucket, unused. After a deploy, ask for every new picture once and look for anything that isn't 200.
- `nh/play.mjs` plays the shadow chase like a reader and times the wink.
- Checked: lint, tests, card checker, quotes, 42 links, the menu at 14 widths, every tab on beta at phone and desktop size, an imitated slow computer (at most 46 percent busy at six times slower). Not checked: a real phone, a real old computer, other browsers.
- `/sources` will need: Johns Hopkins APL and Southwest Research Institute, Alex Parker, Steve Gribben, Justin Gladden, Joel Kowsky, Bill Ingalls, Roman Tkachenko, Buie et al. 2020, JPL Horizons.

### The Aditya-L1 card, the model for a short mission

- One page, 608 words, tier 3, `cat` `sun`. The writer is `aditya.py` in the card work folder (run it with `python -I -X utf8`; it prints the word count). Research is in `aditya/`. Over 650 words the page turns into tabs.
- What it holds: why it matters, where it stands, five numbers, eight dated steps, one science piece, one oddity, two unknowns, two places to go, six pictures, 18 sources.
- **A short card doesn't print captions.** They show only when a picture is tapped. So a picture beside a step must belong to that step and date. Three didn't at first: the December 2023 Sun sat beside a February 2024 flare, and a model photographed in Bengaluru sat beside a museum in Kolkata. The museum's text now says where the photo is from.
- The top picture is the craft's own, set right of center on black, so the title has room.
- **ISRO's pictures** may be reused free with credit (its Copyright Policy page). The two Suns are marked CC0 on Commons, the others GODL-India or CC BY. `/sources` will need ISRO.
- ISRO's own news pages open for scripts and link the study. Its home page lists every story by name.
- **Our own sum:** the loop is 820,000 miles across, twice ISRO's 663,200 km.
- Left out: the cost (only the Indian press gives it), its weight (sources mean different things by it), and "25 years of fuel" (no official source).
- Checked: lint, card checker, both test halves, 29 links, 14 widths, photos at three sizes here and on beta. Not checked: a real phone, other browsers.

### PUNCH, New Shepard, Electron, Gaganyaan G1

- 524, 557, 524 and 465 words, tier 3. One writer for all four: `cards4.py` in the card work folder (`python -I -X utf8 cards4.py`). Copy it for the next batch: small helpers for sources, steps and pictures keep it short. Research is in `punch/`, `shepard/`, `electron/`, `gaganyaan/`, pictures in `new4/`.
- Groups (`cat`): `sun`, `rockets`, `rockets`, `stations`. Nothing reads `cat` on missions yet; the section's page will.
- **PUNCH:** its half-hour forecast was one old storm worked out afterward, and the study was still in review. The card says so. The Chaco carving "may be" an eclipse with a storm; nobody can be sure. Whether visitors can reach that carving wasn't confirmed, so the card says to ask.
- **New Shepard:** paused, not ended. Wally Funk died July 8, 2026. Wikipedia's page for flight 38 says January 21; Astronomy magazine and Wikipedia's main page say January 22. The card gives neither.
- **Electron:** the count (104, 4 failures) includes short test flights that don't reach orbit. The top lines avoid naming "the last flight" because it goes stale in days.
- **Gaganyaan G1 has not flown.** ISRO says January to March 2027. The robot's picture is a frame from a news video, so its caption says so.
- Checked: lint, card checker with links, both test halves, 74 links, all quotes, 14 widths (PUNCH), photos at three sizes, every picture loading on beta. Not checked: a real phone, other browsers.

### Pioneer 10, Pioneer 11, Galileo, Juno, JUICE, Europa Clipper, Dragonfly

- 377 to 505 words, tier 3, `cat` `giants`. One writer: `cards7.py` in the card work folder (`python -I -X utf8 cards7.py`), the newest to copy. Research and small tools are in `seven/`: `get.mjs`, `rd.py`, `links7.mjs` (link check for mission cards; change its `ids`), `tall.mjs` (one tall phone photo of a whole card).
- Each has its own thing: the feared belt and the heat riddle; the scout and the moon it nearly hit; the stuck umbrella; the camera healed by heat, and finishing its pictures yourself; the 16-month clock; the transistors and the poem; sending your name.
- **JUICE's Europa passes are in doubt** (European Space Agency's own page, December 3, 2026). Decision early 2027. The live site says so too since December 26, 2026 (Mike: "YES"). ESA only says dropping Europa "could open up opportunities for improved Callisto science", so the beta card's "will spend more time at Callisto" was softened (`sketches` `b237ca3`).
- **Juno:** past its end date of September 30, 2025, still in touch. No NASA word found on how long. The card says that.
- **Pioneer 11:** which small moon it nearly hit (Epimetheus or Janus) is still not certain.
- **Galileo's probe:** NASA says 58 minutes, Wikipedia 61.4. The card uses NASA's.
- Pioneer 11's Saturn pictures are from NASA's 1979 booklet at Project Gutenberg, free to use.
- `/sources` will need: ESA (CC BY-SA 3.0 IGO), Benoît Seignovert, Kevin M. Gill, Johns Hopkins APL, Project Gutenberg. **ESA pictures are on beta now, so `/sources` must stop saying there are none when this goes live.**
- Commons allows about a dozen pictures, then wants 10 minutes. Ask for them first, in the background, and write meanwhile.
- Checked: lint, card checker, tests, all 80 links, 14 widths (JUICE), whole cards at phone size here, tops at desktop or upright, every picture on beta. Not checked: a real phone, other browsers.

### The Spirit & Opportunity card

- One card for both rovers, id `mer`, tier 1, `cat` `mars`. Writer: `mer.py` in the card work folder (`python -X utf8 mer.py x` saves again and keeps its time); research and tools in `mer/`. The newest big one to copy.
- Both rovers are dead, so there's no "Where it is now". Two tabs of its own instead:
  - **The drive** (`rove`, `card-rove.js`, `mer-drive.json`): the team's own map tracks on pictures from orbit, by day, and both drives at one scale. For Curiosity and Perseverance the same tab works with new data: the tracks for `rove` are `[[sol, x, y, miles] …]`, x and y in ten-thousandths of the ground picture.
  - **Living on sunlight** (`onsun`, `card-onsun.js`, `mer-sun.json`): 463 power readings from the weekly reports, 2007 to the last day (468, 345, 133, 22), and a before-and-after slider of the dust. InSight could use this one. Curiosity and Perseverance can't: they run on plutonium.
- NASA's printed scale bar on its drive map (PIA23178) is about 18 percent off. The track's own miles and the crater's width agree with each other, so we draw our own bar.
- **Both of Opportunity's records fell in 2026:** distance to Perseverance (October 11), days to Curiosity (December 23). The card says so. Curiosity's card should too.
- Not confirmed: where the Smithsonian shows the test twin now (added to Mike's lookups).
- "My battery is low and it's getting dark" was a reporter's wording. The card says so.
- `/sources` will need: Washington University (tracks), University of Arizona, Malin Space Science Systems, Cornell, Texas A&M, Arizona State, USGS.
- In the picture bucket but unused: `missions/mer-ground-*` and `missions/mer-wash-*` (renamed `mer-map-*` and `mer-wind-*`, see Lessons).
- Checked: lint, card checker, tests, all links (three journal pages refuse scripts; Crossref confirms them), quotes, 14 widths, an imitated slow computer, every tab here and on beta at phone and desktop size. Not checked: a real phone, other browsers.

### The Curiosity card

- Id `curiosity`, tier 1, `cat` `mars`. Writer: `msl.py` in the card work folder (`python -X utf8 msl.py x` keeps its time); research, data and tools in `msl/`. 
- Two tabs of its own, and a rover's "Where it is now":
  - **The climb** (`climb`, `card-climb.js`, `msl-climb.json`): the whole drive from the side, height against miles, all 49 drill holes at their height, and a wall of NASA's 49 hole pictures. Data from the team's `MSL_waypoints.json`. 14 of its 1,400 stops had broken distances and are left out (`mkdata.py`). **Perseverance's file is already saved as `msl/data/M20_waypoints.json`**; its samples could stand where the holes do.
  - **Seven minutes** (`descent`, `card-descent.js`, `msl-landing.json`): the real landing from NASA's NAIF file, 200 readings a second, read without any new package (`data/edl.py`, `mkdata.py`). Checked: our touchdown plus 13.8 light minutes is 10:31:45 pm, the second JPL's engineer saw it. `parts` holds the step times, so Perseverance works if NAIF has its landing file.
  - **Where it is now** (`nowat` with `mars: { lon, sol0 }` and `marks`): live Mars clock, day, distance and signal time, worked out in the page. Orange is live; `marks` are typed in with a date.
- The flight's path file needs planets for every day (`step` 1) unless the length divides evenly, or the last days freeze.
- Added to Mike's lookups: is the Smithsonian's model out (their page refuses scripts)?
- Both hole-wall buttons and "Back / Next hole" pick a hole. On a phone the wall's squares are 50 by 37 pixels, a bit under our 44.
- The live site's Curiosity entry says the record of December 23, 2026 is done, since December 26 (Mike: "Yes").
- `/sources` will need: NASA/JPL-Caltech/MSSS, University of Arizona, NAIF, the MMGIS stops, Wikipedia's hole list.
- Unused in the bucket: `missions/msl-sulfur` (now `msl-sulfur2`).
- Checked: lint, card checker, tests, links (the 2026 study answered 503, Crossref confirms it), quotes, 14 widths, an imitated slow computer (53% busy at most), photos at phone and desktop. Not checked: a real phone, other browsers.

### The Perseverance & Ingenuity card

- Id `perseverance`, tier 1, `cat` `mars`, one card for both. Writer: `m20.py` in the card work folder (`python -X utf8 m20.py x` keeps its time); research, data and tools in `m20/` (`mkdata.py` makes the drive, the flights, the map and the tube pictures; `data/land.py` the landing).
- New tab: **72 flights** (`hops`, `card-hops.js`, `m20-hops.json`): every flight on NASA's color map from orbit, with a close-up, the rover's tracks to that day, and one bar per flight.
- Reused with new data: the flight there (`trek`), **Seven minutes** (`descent`, from NAIF), **The drive and the tubes** (`climb`, 31 samples), and the live "Where it is now".
- `climb` now takes `holes.word` (what to call one), `holes.shape` (width over height of one picture), any `across`, and `land` as a full moment. Curiosity's was photographed again and is unchanged.
- **Films in our own picture storage**, new: a picture with `video: "missions/x.mp4"` plays in the viewer, `words: "x.vtt"` is its captions. `upload.mjs` sends films too; the beta `_headers` lets them play (`media-src`). Three so far: the landing (17 MB), the fourth flight with sound, and NASA's sounds of Mars. They load only after a tap. Live's `_headers` will need the same line.
- What sources disagree on, said on the card: NASA's 10.5 miles flown against 11.3 added up from its own file; 12,500 mph at the top against our 11,930 (without and with the turning of Mars).
- NASA's sample page stops at 30 tubes. Singita (October 24, 2026) is number 31 and has no picture yet: the wall says so.
- The Mars card said "30 rock samples"; it's 31 samples of rock, soil and air now. Fixed in `planet-cards.json` by hand, so `mars.py` is behind on that line.
- We found no place to send people to see one. The Smithsonian's Ingenuity prototype is in storage.
- `/sources` will need: NASA/JPL-Caltech and its partners (MSSS, ASU, University of Arizona, LANL, CNES, CNRS, ISAE-Supaero), Joseph Rebello, the Rupani family, Library of Congress, NAIF, MMGIS.
- Checked: lint, card checker, tests, 76 links, quotes, tab bar at three widths, an imitated slow computer (23% busy at most), photos at phone, upright and desktop, the landing film playing on beta with captions. All three films were played on beta with their captions, and every tab photographed there again, later the same evening. Not checked: a real phone, other browsers.
- On the drive's last stop, 2,072 shows up twice: Mars day 2,072, and 2,072 feet above the landing spot. It's a true coincidence, checked in NASA's file.

### Mariner 4, Mariner 9, Viking 1, Viking 2, Pathfinder, Odyssey, Mars Express, MRO, Phoenix

- 335 to 423 words, tier 3, `cat` `mars`. One writer: `cards9.py` in the card work folder (`python -I -X utf8 cards9.py`), the newest to copy. Research and small tools are in `nine/`: `get.mjs` (many pages), `g.py` (word search), `pic.mjs` (NASA pictures by number), `caps.mjs` (their captions), `links9.mjs` (link check; change its `ids`).
- Ids: `mariner-4`, `mariner-9`, `viking-1`, `viking-2`, `mars-pathfinder`, `mars-odyssey`, `mars-express`, `mro`, `phoenix`.
- Each has its own thing: the first picture colored in by hand; waiting out the dust storm; the life test people still argue about; the quakes confirmed 47 years later; the airbags and the web; the end this month with no fuel gauge; the lake that may be rock, and Beagle 2; asking for your own picture; ice, snow and the library on deck.
- **What sources disagree on:** Mariner 4's pictures took 8 hours each (NASA 2025, used), 10 (NASA 2020) or 6 (Wikipedia). Its last signal is December 20, 21 or 31, 1967, so the card says December. Mariner 9 was to fall in 2020 (NASA) or 2022 (Wikipedia). Viking 1 was renamed in January 1982 (NASA, used) or 1981. Viking 2 tilts 8.2 or 8.5 degrees, so the card says 8. Odyssey made over 100,000 or over 110,000 trips, on the same NASA page; the card says 100,000 and more.
- **Not confirmed:** whether Mariner 9 has fallen; whether Mars Express's money after December 31, 2026 is final (Wikipedia says penciled in to the end of 2028; the conference page that said 2029 was down after a break-in on December 24). Whether Marie Curie, Sojourner's spare, is on display today: the card says check first.
- Left out: Phoenix's contest epitaph (its source refused us) and Mariner 4's lost comet (Wikipedia only).
- Viking pictures are named `k1-` and `k2-`, because `v1-` and `v2-` are the Voyagers.
- `/sources` will need: ESA/DLR/FU Berlin (CC BY-SA 3.0 IGO), geni and Vandencbulek Erik (CC BY-SA 4.0), Smithsonian (CC0), Arizona State University, University of Leicester, Texas A&M, Max Planck Institute.
- Checked: lint, card checker, tests, 104 links (two of ESA's answered slowly or not at all; both pages had been read earlier that day), doubtful lines searched for again in their sources, whole cards at phone size, tops at phone and desktop, every picture on beta. Not checked: a real phone, other browsers, tablet size.

### The last eight in Mars (December 26, 2026)

- Writer: `C:/TEMP/AstroLAB-card-work/cards8.py` (`python -I -X utf8 cards8.py`). Links and saved pages are in `eight/`; `node eight/links8.mjs` checks the links. 337 to 416 words each.
- Each has its own thing: the rocket that was too small and the banknote; how a spacecraft died, from the board's own report; the ear on the ground; the worm-like aurora; the beach under the dirt; the parking lot in space; the dog on Phobos; the rover stranded by a war.
- **MAVEN has a final report, July 17, 2026**, linked from NASA's MAVEN page; news searches missed it. Most likely the computer restarted by itself and woke a worn-out turn sensor, and the craft spun itself up. The board isn't certain. Mike said yes, and it has been on the live site since December 26, 2026 (`main` `81daaba`).
- **What sources disagree on:** the biggest marsquake rang for 10 hours (AGU, used) or 6 (Space.com). MAVEN's orbit lasts well over 100 years (the board, used) or falls in the 2060s to 2110s (Wikipedia). ESCAPADE cost under $80 million (used) or $75 million. MMX lands no earlier than December 2028 (SpacePolicyOnline), its rover around New Year 2029 (German Aerospace Center), or in 2030 (Wikipedia); the card says "by 2030". Hope, MMX and Tianwen-1 have two dates, there and in the US.
- **Not confirmed:** Tianwen-1's orbiter since October 2025; whether India's cabinet approved the Mars lander; whether models of InSight, Hope and Zhurong are on show (left off).
- The ice-layer link on Tianwen-1 (`doi.org/10.5194/egusphere-egu26-15381`) is the official one, but on December 26 it led to the publisher's front page. The summary itself was read on Crossref.
- `/sources` will need: ISRO and Government of India (GODL-India), Reserve Bank of India, Kevin M. Gill, Andrea Luck, Emirates Mars Mission, China News Service, He Zhu, Huang/Xu/Hu (CC BY), Blue Origin, JAXA, Hunini, Artvill, Mike Peel, ESA (CC BY-SA 3.0 IGO), University of Colorado.
- Checked: lint, card checker, tests, 99 links, whole cards at phone size, tops of four at desktop, script errors at three sizes on beta, all 80 picture files. Not checked: a real phone, other browsers.
- **Is beta public? No** (Mike asked). With no sign-in, `beta.astrolaboratory.net`, `beta.astrolab-bud.pages.dev` and every kept copy send you to the sign-in page. Only the pictures at `pics.astrolaboratory.net` are public, on purpose.

### The Rosetta & Philae card (December 27, 2026)

- Writer: `C:/TEMP/AstroLAB-card-work/rosetta.py` (`python -X utf8 rosetta.py x` keeps its date). `cat` is `comets`, for the whole group. Data and research are in `ros/`; `data.py` there makes all four path files (run it from `ros/` the way its first test did: `python -I -X utf8 -c "import sys;sys.path.insert(0,'.');exec(open('data.py',encoding='utf8').read())"`).
- **Two own tabs.** "The landing that bounced" (`card-bounce.js`, `rosetta-bounce.json/.bin`): Philae's real path over the comet's real shape, both from ESA's SPICE archive. The comet is painted dot by dot on a plain canvas, with a note of how near each dot is, so the path can pass behind it. No graphics card needed; 18% busy on the imitated slow computer. "Two years beside it" (`card-beside.js`, `rosetta-beside.json`): ten dated pictures and the distance, read at noon each day (midnight missed the Valentine's Day pass).
- "The flight" (`card-path.js`) got one addition: a third word `true` after a body's color draws its whole real path instead of a circle. Use it for comets and stretched asteroids.
- **What we measured ourselves:** Philae's highest point was about 420 feet from the nearest ground (4:55 pm UTC). ESA, DLR and Wikipedia say about 0.6 mile; ESA's own later path doesn't show that. The card says so under the drawing. Measured three ways (420, 434 and 498 feet).
- **What sources disagree on:** the water (ESA 2014 against a NASA-led team 2024: "Still argued"); how weak the comet's gravity is (left out, our own escape speed used); the temperature swing on ESA's page looks misprinted (left out).
- **Not confirmed:** whether visitors can see the life-size Rosetta in Darmstadt (the card says ask). In-The-Sky's page and the British Museum's refuse scripts; neither is needed, Cambridge and Wikipedia cover them.
- The cliff picture (PIA21564) is **not** the famous Aswan cliff. The words say so.
- `/sources` will need: ESA/Rosetta/NavCam (CC BY-SA 3.0 IGO), ESA/Rosetta/MPS for OSIRIS Team (CC BY-SA 4.0), ESA/Rosetta/Philae/CIVA, Andrea Luck, DLR, ESA SPICE Service, JPL Horizons.
- Live pages it links to: `/comets`, `/67p`.

### The OSIRIS-REx card (December 27, 2026)

- Writer: `C:/TEMP/AstroLAB-card-work/orex.py` (`python -X utf8 orex.py x` keeps its date), research and `data.py` in `orex/`. 26 pictures, 11 tabs.
- **Two own tabs.** "The touch" (`card-bounce.js`, `osiris-touch.json/.bin`, `osiris-site.bin`): the ship's real track to a tenth of a foot over the real crater, from NASA's SPICE files, with a "Play the touch in real time" button. "Life's parts list" (`card-kit.js`, field `kit`, new): what's been found in the sample, ticked off, with "maybe" for what isn't confirmed.
- **`card-bounce.js` now does more** (Rosetta looks the same): its own craft, words and views, a fine ground grid (`site`), a to-scale ship (`ship`), a seconds chart (`sink`). **`card-path.js`** takes `plan`, a day: the map opens there and everything after is dashed and marked "the plan". **`card-nowat.js`** works without a sky chart and takes `closing`.
- `functions/lib/horizons.js` has `osiris-rex` (JPL `-64`). A craft added to that list gets its numbers within the hour now, not six.
- **What we measured ourselves:** by the track, the ship kept going down 2.3 feet; NASA says the collector sank 1.6. We don't know what makes the difference, and the card says so. NASA's two track files miss each other by 13 inches; we slid one to meet the other, and say that too.
- **Not confirmed:** tryptophan in the sample (marked "maybe").
- `/sources` will need: NASA NAIF and the OSIRIS-REx SPICE archive, JPL Horizons, NASA/Goddard/University of Arizona, Shujianyang (CC BY 4.0).

### The DART card (December 27, 2026)

- `card?id=dart`, writer `AstroLAB-card-work\dart.py`; `dart/data.py` makes `dart-path.json`, `dart/sheets.py` the frame sheets and `dart-dive.json`. On `sketches` `4a3a8b6`.
- **Two own tabs.** "The last four minutes" (`card-lastlook.js`, field `lastlook`): 80 of the 236 real camera frames, 16 to a sheet in picture storage, with the clock, and DART drawn to scale where it hit.
  "Did it move?" (`card-nudge.js`, field `nudge`): the new orbit beside a ghost of the old one, and the dips telescopes caught.
- **The well-known last pictures are mirror images** (NASA says so). The archive frames are the right way around; checked by landmarks and by matching NASA's footprint picture.
- Our orbit is a circle, so dips run up to 20 minutes off; the card says so. Orange dots are read off Fig. 4 of Thomas et al. 2023.
- Not confirmed, and the card says so: Dimorphos's weight, where the boulder swarm came from, a DART exhibit anywhere.
- **ESA's Hera pictures** are under the "ESA Standard Licence" (teaching and information use, credit ESA), not CC. Mike was told December 27; if he'd rather not, take out `dart-crater`, `dart-hera`, `dart-full`, `dart-swarm`.
- `/sources` will need: NASA PDS (DRACO), NAIF, JPL Horizons, ESA (Hera), Thomas et al. and Jewitt et al. (CC BY 4.0), SOAR/NOIRLab, Nrco0e (CC BY 4.0), Arecibo (CC0), ASI (LICIACube).
- The live site's DART entry had three wrong numbers. Fixed December 27 with Mike's yes.

### The twelve short comet and asteroid cards (December 27, 2026)

- Writers: `cards10.py` (Giotto to Deep Impact) and `cards11.py` (Dawn to Tianwen-2) in the work folder. Their research is in `c12/`: `x-*.txt` are the Wikipedia pages, `csearch.py` searches Commons for pictures.
- **What sources disagree on:** where Hayabusa2 goes next (the Planetary Society's and DLR's July 2026 pages still say 1998 KY26; JAXA dropped it in November 2026, so the card says 2015 BM510, April 2028). Kamoʻoalewa's size (about 65 feet from Tianwen-2's own picture, used; Wikipedia says 90). Lucy's day at Eurybates (August 11 or 12, 2027, both NASA; the card says August). Lucy's return to Earth (2030 NASA, 2031 Wikipedia; left out). Donaldjohanson's age (155 million years NASA; left out).
- **A picture name can clash.** Tianwen-2's ground picture had the same name as one on Tianwen-1's card, so it showed Mars. `check-cards.mjs` now stops on that. It was only seen by looking at beta with every picture loaded: run `document.querySelectorAll('img').forEach(i=>i.loading='eager')` as the shot's script, because pictures further down don't load by themselves.
- Psyche's cat video is linked, not shown: NASA's picture library had no still of it.
- `/sources` will need: ESA/MPS and ESA (CC BY-SA 3.0 IGO, Giotto), JAXA (CC BY 4.0, Itokawa), Kevin M. Gill (CC BY 2.0), DLR (CC BY 2.0), Meli thev (CC BY 4.0), China News Service / CNSA and Zhang and others (CC BY 4.0), ESA (Hera, ESA Standard Licence).

### The Parker Solar Probe card (December 27, 2026)

- Writer: `parker.py` in the work folder (`x` keeps the date). Research and tools in `parker/`: `data.py` makes `parker-path.json` and `parker-dives.json` from JPL Horizons and the ship's own magnetism and wind files.
- **Its own tab, The dives** (`card-plunge.js`, key `plunge`). `card-path.js` draws the speed chart to 400,000 mph with labels on the left when a ship tops 200,000.
- **UC Berkeley's FIELDS data has "Rules of the Road"** at `fields.ssl.berkeley.edu/rules`, which refused our script (403). Read them, or have Mike read them, before this goes on the live site.
- `/sources` will need: FIELDS (UC Berkeley) and JPL Horizons.

### The sixteen short Sun, Mercury and Venus cards (December 27, 2026)

- Writers: `cards12.py` (Mariner 2 to SOHO) and `cards13.py` (Genesis to IMAP). Research is in `sunv/`: `get.mjs` fetches a list, `txt.py` reads it, `pic.mjs` is NASA's picture library, `cs.mjs` lists a Wikimedia category, `commons.mjs` downloads slowly, `im.mjs` finds pictures on a page, `sheet.py` puts pictures on one sheet to look at.
- **NASA's own history book, "Beyond Earth"** (text in `sunv/be.txt`) covers every deep-space flight to 2016. Best source for the Soviet ones, and it covers the Moon robots too.
- **What sources disagree on:** Venera 13's heat (855°F used, NASA's book says 864). When Genesis opened its trays (November 30 or December 3, 2001; the card says "late 2001"). IKAROS's own photo (June 2010 by the reports of that week, used; Wikipedia says July 14). Solar Orbiter's December 24 Venus pass: no word from ESA found by December 27.
- **ISAS (Japan) pictures** may be used like CC BY 4.0, by its data policy page. JAXA's press pages (`global.jaxa.jp`) refuse scripts.
- `/sources` will need: SOHO (ESA & NASA, non-commercial), ESA (CC BY-SA 3.0 IGO: BepiColombo, Solar Orbiter), JAXA/ISAS (CC BY 4.0), Andrea Luck (CC BY 2.0), Pavel Hrdlička and Naritama (CC BY-SA 3.0), the Sagamihara photographer on Wikimedia (CC BY-SA 4.0), NASA/JHUAPL/Carnegie, and it must stop saying no ESA picture is shown.

### Apollo 11, and the tabs the next flights can use (December 27, 2026)

- **The flight** (`concepts/card-there.js`, field `there`) and **The people** (`concepts/card-aboard.js`, field `aboard`) are made to be reused. A flight that goes around the Moon without staying uses `turn` (an hour) and no `stay`. The landing (`concepts/card-landed.js`) is Apollo 11's own.
- **The flight path is ours.** `people/hzb.mjs` gets the Moon and Sun from JPL Horizons, `people/fly.py` lets gravity pull on the ship, and `people/a11fly.py` is the example. Start and end numbers come from NASA's Apollo by the Numbers. Change the starting speed until it arrives, then check against the report's other numbers, and say on the card how far off it was. One heavy sum at a time.
- **When two records disagree, find a third.** NASA's 2022 rebuild and Aldrin's callouts give different forward speeds. The ship's tilt says Aldrin is right, so the card uses the callouts and says so.
- Sound goes in picture storage as `missions/<name>.mp3`; `upload.mjs` sends it.
- With "use strict" inside a function, the brackets of the function can't unpack things (`(c, {esc})`). Take `(c, tools)` and unpack on the next line.
- NASA's Apollo by the Numbers pages are at `www.nasa.gov/wp-content/uploads/static/history/SP-4029/`. Many NASA journal sound files are gone; the web archive has them. `people/earthrise-transcript.txt` is only a menu page; the real words are in `people/a8/orbit4.txt`.
- **Best source for the Apollo flights: `https://apollojournals.org/afj/`** (`ap08fj/`, `ap13fj/` …): every word with its time, the onboard sound, big scans, and a documents page with the mission reports as PDFs (`…/a13-documents.html`).
- **The picture uploader sends only files a card names.** A cut-out used only by a drawing must be named in the card's own field too, or it's missing on beta. Once its plain address has been asked for and missed, Cloudflare remembers that for 4 hours: rename the file.
- **Upload pictures before opening the card locally** (`node tools/cards/upload.mjs` right after saving it), or Cloudflare remembers them as missing. It happened to Apollo 13's, so its files are named `ap13-…`. A tab opens with `#lifeboat` in the address, not `&tab=`.
- To find when words are spoken in a recording: `people/a13/ev/wav.mjs` makes a WAV and `hear.ps1` gives Windows' speech recognizer the known sentences. Check it against loudness (`apollo/env.mjs`).
- A burn-by-burn flight path (a flight with several course changes): copy `people/a13fly.py`. `people/nid.mjs` fetches NASA pictures by number; Wikimedia limits how fast you can ask.
- To test sound with a script, use `seven/tall-sound.mjs`. Plain `tall.mjs` makes Chrome refuse sound, and the card then says the recording didn't load.
- In Git Bash, give Node `C:/…` paths when `MSYS_NO_PATHCONV=1` is on, not `/c/…`.
- The 1968 mission report's entry longitude for Apollo 8 is a misprint (179.89 W; about 177.1 E fits everything else).
- Work files: `a11.py` (the model for a big flight card), `apollo/`, and `people/` for the other 14.

### The Artemis II card (December 27, 2026)

- Writer `ar2.py` (`python -X utf8 ar2.py x` keeps its date); pictures `people/ar2/pics.py`; `people/ar2/look.sh <size> <minutes>` photographs the window tab.
- **At the window** draws the Moon as the crew saw it, from JPL's path (`concepts/artemis2-window.json`). The hills come from `concepts/img/moon-slopes.webp`, made by `people/ar2/slopes.py` from NASA's real height file. `moon-height.webp` is a rainbow-colored picture, not heights: using it gave gravel.
- It draws fewer dots on a slow computer by itself, and names give way to each other on a phone. It matches the crew's photos.
- **Sources disagree**, and the card says so: NASA's round distance and speed against JPL's, Wikipedia's 57 minutes behind the Moon against 54, five or six impact flashes.
- `/sources` will need the photographers named on the people cards (NASA/Joel Kowsky, Bill Ingalls, Kim Shiflett, Frank Michaux, Cory Huston, Helen Arase Vargas and the ones on Artemis II).

### Hubble and James Webb (December 27, 2026)

- Writers: `hubble.py` and `webb.py` (run with `x` to keep their time). Both are in the group `scopes`. Pages, pictures and tools are in `scopes/`: `get.mjs`, `rd2.py`, `g.py`, `ps.mjs`, `nid.mjs`, `wi.mjs`, `cdl.mjs`, `sheet.py`, `cols.py`.
- **How long it's got** (`concepts/card-sinking.js`, field `sinking`, `hubble-sinking.json`): Hubble's real height every month since 1990 (JPL Horizons) with the Sun's activity (GFZ Potsdam), then a push of your own. Rebuild the data in `scopes/hst/`: `get.mjs`, `pack.py`, `fit3.py`, `data.py`, in that order. The air is Australia's space weather formula, tuned to how Hubble has really fallen. With no push it says 2032 or 2033; NASA says 10 percent by September 2032 and 50 percent by December 2033.
- **Two sets of eyes** (`concepts/card-eyes.js`, field `eyes`): eight pairs that ESA already lined up (`esawebb.org/images/comparisons/`, 42 of them), cut by `scopes/eyes.py`. It fits any two pictures of the same place.
- **Sources disagree, or we left it out:** Webb's budget cuts (the page with the numbers refuses scripts, and nobody said what Congress did). The secret ship and pirates story: no source found.
- **`/sources` will need:** JPL Horizons, GFZ Potsdam (CC BY 4.0), Australia's space weather service, ESA/Webb and ESA/Hubble (CC BY 4.0, with the names on each pair), Arianespace/ESA/NASA/CSA/CNES (CC BY 2.0), Dual Freq (CC BY 2.5), Jud McCranie (CC BY-SA 4.0), Eric Long/Smithsonian (CC0). It must stop saying no ESA picture is shown.
- **Already found for the 14:** Roman went up August 30, 2026, and on December 22 NASA said its coronagraph met its goal. Swift fell on November 4, 2026, after Katalyst's LINK robot couldn't catch it. ScienceDaily (December 14, 2026) has Euclid finding the farthest quasar. `scopes/` has pages on Swift, Spitzer and Roman (`w-nro.txt` is really Roman's Wikipedia page).

### Starship (December 27, 2026)

- Writer `starship.py` (keeps its time); pages in `rockets/` (`f1.txt` and on are Wikipedia's page for each flight), pictures by `rockets/mkss.py`.
- **Both halves** (`concepts/card-halves.js`, field `halves`): 16 flights as buttons, each with a mark for the top and the bottom half, and a drawing of how far each got. Not to scale, and it says so. **A new flight is one more line in `flights`**, plus the numbers, "now" and the score (11 good, 5 bad; 4 bottoms and 2 tops caught).
- **Sources disagree:** flight 15 went around 14 or 15 times, so the card says "most of a day". SpaceX calls flight 1 a success; the list we use doesn't.
- There's no free picture of a top half being caught, or of anything after flight 11. Look again: Wikimedia's categories by flight stop at 10.

### The 14 short telescopes and the 12 short rockets (December 27, 2026)

- Writers: `cards22.py` (COBE to Kepler), `cards23.py` (Herschel to Roman), `cards24.py` (rockets, **the short-card model to copy now**), pictures `rockets/mk24.py`. `rockets/s.py <page> <characters> "<words>"` prints the sentences on a saved page that match: the quickest way to check a number.
- **Memory was wrong half a dozen times** in the first draft of the rockets (which pad, how far, who paid). Each line was checked against a saved page before it went up. Keep doing that.
- New Glenn's cause (an oxygen valve on a BE-4 engine) comes from New Space Economy, not from Blue Origin.
- blueorigin.com, nasaspaceflight.com and spaceflightnow.com refuse scripts; SpacePolicyOnline opens and is careful.
- **`/sources` will need:** SpaceX (CC0), Steve Jurvetson (CC BY 2.0), Ronrosano and Osunpokeh, Nomadd, Shujianyang (CC BY-SA), Hotel Pika and Lars Plougmann (CC BY-SA 2.0), Jeff Foust, Juan Kulichevsky, nagualdesign, and the U.S. Space Force photographers named on the cards.
- **A card that can't load now says so** and offers to try again. Before, one failed file left an empty page (`card.js`).
- **Each card has its own small file** (January 2, 2027): `concepts/card-data/<id>.json`, 4 to 110 KB, instead of 4.6 MB for all of them. `record.mjs` writes them from the big card files. Never edit them by hand.

### First steps in orbit, and the five extras (December 27, 2026)

- Writers: `sputnik.py` (writes `sputnik-1` and `vostok-1`; run with `x` to keep their time), `cards20.py` (the ten short ones), `cards21.py` (the five extras, **the short-card model to copy now**). Pages and tools are in `first/`; pictures come from `first/mk20.py`.
- **Catch the beep** (`concepts/card-beepfit.js`): the reader matches the beep as it goes by, three passes, and gets the orbit out of it. **Once around** (`concepts/card-oncearound.js`, `vostok1-path.json`): the flight minute by minute on the globe. The path is ours: `first/v1path.py`, then always `first/v1fix.py`, which bends the last heights to the ones on record.
- Laika's card is plain and quiet, like Challenger's.
- **Sources disagree:** when Sputnik 2 left (the Laika page gives two times, so no hour on the card); how long Halley's middle is (8.7 or 9.5 miles, so "about 9"); whether Clementine's echo was ice; what makes the gullies on Mars.
- **`/sources` will need:** Museum of Cosmonautics / Moscow Main Archive (CC BY 4.0), RIA Novosti / Alexander Mokletsov (CC BY-SA 3.0), TASS (CC BY 4.0), Andrey Butko (CC BY-SA 3.0), Geoffrey Landis (CC BY-SA 4.0), and the other Wikimedia photographers on these 17 cards.

### Stations and shuttles (December 27, 2026)

- Writers: `iss.py` and `ch.py` (run with `x` to keep their time), `cards19.py` (the ten short ones, safe to rerun). Tools and pages are in `st/`; `cards19.py` is now the short-card model to copy.
- **Over your house** (`concepts/card-overhead.js`, field `overhead`): works out when the space station and Tiangong pass over the reader's place. The place stays in the browser. Orbits come from our own `/api/stations` (`functions/api/stations.js`), which reads CelesTrak and keeps a copy in R2; the math is satellite.js 5.0.0 in `assets/vendor/`. Checked against Heavens-Above to 10 to 15 seconds. `tools/test-stations.mjs` is in `npm test`.
- **The night before** (`concepts/card-nightbefore.js`, field `nightbefore`): the phone call hour by hour, then the engineers' chart in three steps. It fits any story with a call and a chart of dots.
- Soyuz 11, Challenger and STS-107 are plain and quiet: portraits, the crew at work, memorials.
- **Sources disagree:** Mir's visitors (one page says both 104 and 105), so the card doesn't give a number. Salyut 1's length (43 or 66 feet at NASA), so it gives the weight. When Kubasov's X-ray was taken (three or four days before), so it says "early June".
- **When this goes live:** STRUCTURE and ENGINEERING need `/api/stations`, its R2 copy and satellite.js. `/sources` needs CelesTrak, satellite.js, China News Service (CC BY 3.0 and 4.0), China Manned Space Engineering Office (CC BY 4.0), Shujianyang (CC BY-SA 4.0) and the photographers on Challenger.

### The eleven short people-to-the-Moon cards (December 27, 2026)

- Writers: `cards17.py` (Apollo 1, 7, 9, 10) and `cards18.py` (Apollo 12, 14, 15, 16, 17, Artemis I, Artemis III). Either can be rerun alone; put new wording in the writer, not in the JSON.
- Tools in `people/sh/`: `ps.mjs <file> "words"` searches NASA's pictures, `nid.mjs <ids>` fetches them, `sheet.py` puts them on one sheet, `mkpics.py b1.json` copies the chosen ones and writes the credits. `people/sec.py file --grep words` reads a saved page.
- They lean on each flight's Wikipedia page for the story, with NASA's page beside it. What the Moon cards already tell (the golf, the orange dirt, the Genesis Rock, the burned-out TV camera) is linked, not retold.
- Left out for want of a source: which parts of the Artemis I capsule are on show, and any public event for Apollo 1's 60th anniversary.

### The twenty-six robots on the Moon (December 27, 2026)

- Writers: `cards14.py` (Luna 2 to Chandrayaan-1), `cards15.py` (LRO to Chandrayaan-2), `cards16.py` (Chang'e 5 to Chang'e 7); each builds on the one before, and any can be rerun alone. Pictures: `moonbots/pics14.py`, `pics15.py`, `pics16.py`.
- Tools in `moonbots/`: `get.mjs` fetches a list, `rd2.py 3000 page` prints only the readable paragraphs, `g.py` searches them, `wi.mjs "Page"` lists the pictures a Wikipedia page uses with licenses, `commons.mjs` downloads (8 seconds apart), `cr.mjs` gets the credits in one request, `nid.mjs` takes NASA picture ids, `sheet.py` puts pictures on one sheet, `mk2.py` makes sheets of the finished cards.
- `ship.sh "message" id id` in the work folder records, checks, commits, deploys beta and photographs those cards there.
- **What sources disagree on**, said on the card: how far IM-2 missed (NASA's page says both 820 and 1,300 feet). Wikipedia's Chandrayaan-3 page gives Surveyor 6's hop as 1976; it was 1967.
- **Leaned on one source:** the state of Chang'e 7 (China's December 24 list) and Blue Origin's rocket come from azmth.space, a tracker that quotes the official notices; Wikipedia and SpaceNews agree on the delay. The Justice Department's page on the stolen VIPER wheel opens empty to scripts, so its facts were read elsewhere. The card doesn't name the person.
- `/sources` will need: Indian Space Research Organisation (GODL-India), China News Service and Chinese Academy of Sciences (CC BY 4.0), CNSA/Siyu Zhang/Kevin M. Gill (CC BY 2.0), the Wikimedia photographers on the cards (CC BY-SA 4.0), NASA/Goddard/Arizona State University.

### The Falcon 9 card (December 27, 2026)

The model for a rocket, and the first in `concepts/launch-cards.json` (kind `Rocket`; launch sites will be `Launch site`). Writer: `falcon9.py` in the work folder. Its `finish(cards, kind, tier)` and `P()` are the ones to import for the other launch cards: they write to `launch-cards.json` and put pictures in `launches/`.

- **Its flights** (`goingup`, `card-goingup.js`) fits any rocket or launch site: change `match`, a pattern tried on "rocket | payload | pad | place". It shows the countdown, the next six, a year of dots and what they carried. It says so when the list is over a day and a half old. The list has no "how firm is this date" field: `TBD` at midnight universal time on a month's last day means "by the end of", so the tab says that.
- **105 boosters** (`reflown`, `card-reflown.js`, `boosters-f9.json`) is this card's own. To refresh: save Wikipedia's booster list again as `f9/boosth.json`, then `python -X utf8 pack.py` in `f9/`. It leaves out planned flights. Then change the counts in the card: 105, 758, 309, 47, 50, 2 of 133, the waits.
- Step drawings are in `card-rocket-draw.js` (`rkapart`, `rkturn`, `rkbrake`, `rkdown`), and fit any rocket that lands. Styles: `card-launch.css`.
- Wired in: `card.js`, `card.html`, `record.mjs` (`UP` holds the section's name and address), `site-menu.js`, `upload.mjs`, `check-cards.mjs`. The trail's link still goes to today's `/launches` until the new page exists.
- **Left off:** the strut "built for 10,000 pounds that broke at 2,000" (no saved page says it), and B1067 on show at a NASA event (one social post).
- **`/sources` will need:** SpaceX (CC0), Launch Library 2 for the card, Steve Jurvetson, Michael Seeley and Charles Boyer (CC BY 2.0), Shujianyang and Karaj28 (CC BY 4.0), Bubba73 (CC BY-SA 4.0), U.S. Space Force/Gwendolyn Kurzen, NASA/Bill Ingalls, NASA/Tony Gray and Kevin O'Connell.

### The Māhia card (December 27, 2026)

The model for a launch site: one page, 621 words, tier 3, kind `Launch site`. Writer: `mahia.py` in the work folder (`python -X utf8 mahia.py`, without `-I`, because it imports `falcon9.py`; it prints the word count, 650 at most). Research is in `mahia/`.

- **What it holds:** why it matters, where it stands, four numbers, five dated steps, **Its flights**, two science pieces, three oddities, two unknowns, three places to go, seven pictures, 19 sources.
- **Its flights is on the short card too**, between the story and Worth knowing. It isn't counted in the 650 words, because it's live. A launch site gives `goingup` two more fields:
  `split` colors the dots by pad (`[name, color, pattern on "pad | place"]`) and makes the lines name the pad instead of the place; `kinds` names the "What it carried" bars (`[name, pattern on the rocket and payload]`), with "Everything else" last. `match` is a word from the list's own place name, without accents: `Mahia`, `Vandenberg`, `Baikonur`. Look at the list's names first (`mahia/recent.json`).
- **Local people disagree about it, and the card says so with one person's change of mind** (Pauline Tangiora, for it in 2016, against it in 2021) and the company's answer beside it. Do the same at other sites where there's a dispute, such as Starbase: both sides, each with its source.
- **Our own sums:** 17 miles from Blucks Pit Road to the pad and 53 from Napier, from map positions. 22 launches in 2026, from our list.
- **Left off:** a council's idea of sending sewage to space (the only page that had it came up empty), whale sand and Ruawharo (Te Ara refuses scripts; Mike has been asked), and a tonnage of debris (one magazine's figure).
- The list names BlackSky for the December 27 satellite, but the company never said. The card says it wouldn't say.
- **`/sources` will need:** Grumpy Eye (CC BY-SA 2.0), Pam from near Matamata (CC BY 2.0), Pseudopanax (public domain), Rocket Lab for NASA, NASA Landsat.
- Electron's card now says 105 launches and links here.
- **Mike's two pages came in** (December 27) and are on the card: Te Ara on the name (Ruawharo gave it, after a place in his homeland) and Rocket Lab on the closed pad and road. Neither mentions whales or sand, or a place to watch from, so those stay off.

### The Cape Canaveral card (December 27, 2026)

The model for a big launch site: nine tabs, tier 1, kind `Launch site`, id `cape-canaveral`. Writer: `cape.py` in the work folder (`python -X utf8 cape.py`). Research is in `cape/`; `cape/pics.py` made the pictures and the map.

- **The pads** (`launchpads`, `card-pads.js`, styles in `card-launch.css`) is new and fits any launch site: a picture from above with a dot on each pad, tapped or walked north and south, with a word, dates and links for each. The schema is at the top of the script. It stands in for "How it works" on a site's card, and `check-cards.mjs` knows that.
  To make a map: the USGS picture service in `cape/pics.py` (free to use, US only, and blank over military ground like Vandenberg) with the corners in degrees. Anywhere else, use Landsat: `vandenberg/map2.py`. The dots are placed by latitude and longitude, so the picture has to be in the web's usual map shape (Mercator, EPSG:3857), cut exactly to `box`.
  The survey had no picture of the top right corner of the ocean. It's filled with the water's own color, and the credit says so.
- **The land** is the science tab's name here: the Earth's spin, turtles, the lost sparrow, the rising sea.
- **Its flights** splits by pad: 40, 41, 39A, 39B, 36.
- **Where would you stand?** (`standhere`, `card-standhere.js`, styles in `card-launch.css`): pick a rocket and a spot on a map, launch it at real speed, and see how high it gets, when the sound reaches you, and how big it looks beside a full Moon. Fits any launch site: the schema is at the top of the script.
  The climb is SpaceX's CRS-11 (June 3, 2017), read second by second off the webcast by a GitHub project that is in the public domain; it's used for every rocket and the tab says so. Miles are measured from coordinates and were checked against the guide's. The wider map is `cape/big.py` and `cape/wide.py`. `cape/stand.mjs <folder>` tests all 35 pairs and takes the photographs.
  Not known, and said on the tab: whether the ticketed spots will be sold for Artemis.
- **The five ideas for its own tab:** (1) **Where would you stand?** pick a watching spot and a pad: how far, how high it looks, how long until you hear it (suggested; can be reused at other sites); (2) **The slow drive**, the crawler to the pad at 1 mph; (3) **The sea is coming**; (4) **76 years of pads**, a year slider; (5) **What was here before**, the towns and the older people on a map. Number 1 is built. The others only if Mike asks.
- **Starship's dispute** is told from both sides, each with a source.
- **Left off:** the price of Playalinda (two pages disagree: $20 and "$15 to $25"), the 1965 pad explosion, area figures, and whether anyone was hurt in the 1997 Delta explosion (the saved page doesn't say).
- `ccspacemuseum.org` opened once and then refused a script. Its hours were read on the page.
- **`/sources` will need:** USGS The National Map, Blue Origin for NASA, and NASA's Ben Smegelsky, Jamie Peer, Jim Ross, Aubrey Gemignani, Amber Jean Notvest and Rick Wetherington.

### The Vandenberg card (December 27, 2026)

Built on the Cape's plan: nine tabs, tier 1, id `vandenberg`, 13 pads, 16 pictures. Writer: `vandenberg.py` in the work folder (`python -X utf8 vandenberg.py`). Research, pictures and the map are in `vandenberg/` (`pics.py`, `map2.py`, `body.py` for the words of a saved Wikipedia page).

- **Its own tab is Seven ships in the dark** (Mike's pick, December 27, in YOUR-TURN.md): `inthedark`, `card-inthedark.js` (fields in its header), `https://beta.astrolaboratory.net/concepts/card?id=vandenberg#inthedark`. On beta (`sketches` `e4fa82f`). **OK** (December 27, in the chat). The four ideas not picked: Why they go south, Catch it in the air, Will it glow, Where the boom lands.
  - The words are in `vandenberg/honda/tab.py`, which `vandenberg.py` imports. The coast is `honda-1923.json`, made by `coast.py` from OpenStreetMap (the USGS height service was down).
  - Where the wrecks lay: `solve.py` works it out from two Navy photos. They agree to within about 25 meters on four ships; Nicholas, S.P. Lee and Delphy are rougher, and the tab says so.
  - **Our own sum:** at the same speed and headings, turning up to 32 minutes later still hits land; 33 or more clears Point Conception. It leaves out currents. The 300 yards between ships is our assumption. The tab says both.
  - The names of the 23 now have two sources (Shipwrecks and Sea Dogs, and the blog Chant du Départ); all 23 match. The Navy's own list wouldn't open for Mike either.
  - `node dark.mjs <outdir> [base url]` in `vandenberg/honda/` presses everything, one Chrome, and closes it. `node vandenberg/links-l.mjs <card id>` checks one launch card's links.
  - Checked: lint, unit and security tests, card checker, the card's 83 links, every ship, choice and slider stop on phone and desktop, 14 menu widths, phone and tablet photos on beta. Not checked: every control on a tablet, an imitated slow computer, a real phone, other browsers.
  - `/sources` will also need: OpenStreetMap contributors (ODbL), the US Navy, HummersRock88 (CC0).
- **The map** is Landsat 8 in natural color, from Esri's free Landsat service (`map2.py`: corners in degrees, already in the web's map shape). It works anywhere on Earth, so **Baikonur can use it as is**. The USGS service the Cape used is blank over this whole base.
- **Counts.** 83 launches in 2026 and 80 from pad 4 East are from our own list. The base's number is higher because it counts missile tests (72nd on October 27). Don't mix them.
- **Left off:** how many flew from pad 6 (Wikipedia's total and its own list disagree); a Titan explosion picture with Joshua trees in it (they grow in the Mojave, Mike says, so it isn't here); shark attacks at Surf; Falcon Heavy's first date (one page says 2027, another 2030).
- The snowy plover in the picture is in Alabama, and the caption says so.
- `explorelompoc.com` answers `get.mjs` and refuses the link checker. Jalama Beach's right address is `sbparks.org/jalama` (Mike caught the bad `.com` one). It gives no price, so the $10 is still from Explore Lompoc.
- **`/sources` will need:** Landsat (USGS and NASA) through Esri, SpaceX for NASA, NASA's Bill Ingalls, the US Air Force (James R. Pearson, Joe Davila), the US Space Force (Daekwon Stith), the National Reconnaissance Office, the National Archives, the US Fish and Wildlife Service, and Dreamyshade (CC BY-SA 4.0).

### The Baikonur card (December 27, 2026)

The last big launch site, on the Cape's plan: nine tabs, tier 1, id `baikonur`, 13 places on the map, 20 pictures. On beta (`sketches` `f41d1bf`), `https://beta.astrolaboratory.net/concepts/card?id=baikonur`. **OK** (December 27). Writer: `python -X utf8 baikonur.py` in the work folder. Research, pictures (`pics.py`) and the map (`map2.py`) are in `baikonur/`.

- **Its own tab is The last night on Earth** (Mike's pick, "b - good story there", December 27, in the chat): `lastnight`, `card-lastnight.js` (fields in its header), `https://beta.astrolaboratory.net/concepts/card?id=baikonur#lastnight`. On beta (`sketches` `58dcf5d`), **OK** (December 27). Not picked: Follow the track, The shuttles in the shed, October 24, What falls downrange.
  - Two clocks lined up by time to launch: Whitson, Pesquet and Novitskiy's night (November 17 to 18, 2016, from Gagarin's own pad) over Gagarin's morning. A slider, Next and Back. The part can carry any two countdowns.
  - The words are in `baikonur/night.py`, which `baikonur.py` imports; its pages are `ln-*.txt`. The 2016 times are ESA's plan for that day. The wave at 11:45 pm is our own sum (they left at 11:20 and the drive is 25 minutes), and the tab says so.
  - The song, priest, tire and toy are what crews do. No page says this crew did each one, and the tab says that too. Sources differ on which back tire, and on whether Gagarin slept.
  - "Don't say last" rests on one site (RuSpace), which also gives a plainer reason: it's just military talk.
  - Checked: lint, 30 unit tests, security test, card checker, the card's 84 links, 14 menu widths, every stop and every minute of the slider at phone, tablet and desktop size, here and on beta. Not checked: a real phone, other browsers, an imitated slow computer.
  - `/sources` will also need: NASA's Aubrey Gemignani, and Andrey Shelepin of the Gagarin Cosmonaut Training Center.
- **Mike on the shaky parts** (December 27): say both answers about Americans, and go with the one-company facts. The card now says "we got two answers" and "we don't know which one's right", that the prices are one company's, and that the pad's handover couldn't be found anywhere official.
- **Caught while checking the draft:** site 81 sent up the *first* piece of the space station, not the first two (Unity went on a shuttle); "everybody Russia sends" is wrong because some fly with SpaceX; the power cuts were in the 1970s, the water cuts in the 1990s.
- **Counts of the dead in 1960 differ:** 78 (the 1994 commission, the one we use), 126, "60 to 150", and Gruntman's "more than 90". The card says so.
- **The spy photo:** August 5, 1957 got only slanted shots. The one straight down is from later that month, so the caption says "August 1957".
- **The man who died in 2024:** the investigators said dehydration plus long illness, and that the two hid for three days. TASS reports they said they weren't trying to get in. The card keeps to what the AFP story says.
- **Two tour companies disagree** on whether Americans can go in the Russian part. The card says both and says to ask.
- **Rests on one tour company:** prices, the 1.6 miles, the extras, and that Gagarin's Start has really changed hands (Euronews only had the plan, for June 1, 2025).
- **Left off:** the second shuttle's 95 to 97 percent (the caption says "almost done"); a priest blessing the crew (we have the pictures of the rocket and reporters); the museum's hours (none found).
- Refuse scripts: nasaspaceflight.com, spaceflightnow.com, travel.state.gov, osac.gov.
- `node look.mjs <outdir> <card id> [https://beta.astrolaboratory.net]` in `baikonur/`, run from the beta workspace: photographs every tab of any launch-site card at three sizes and presses every pad, one Chrome, always closed. `TAB=pads` does one tab. **Never pipe it into `head`**: that cuts it off before it can close Chrome.
- Checked: lint, 30 unit tests, the security test, card checker, every link on this card and Vandenberg's, the quotes and the facts against the saved pages, the menu at 14 widths, every tab and all 13 pads at phone, tablet and desktop size on beta. Not checked: a real phone, other browsers, an imitated slow computer.
- **`/sources` will need:** NASA (Bill Ingalls, John Kraus), the CIA, the National Reconnaissance Office, the US Air Force (Dave Casey), Panikovskij and Nikolai Bulykin (CC BY-SA 4.0), Yuriy75 (CC BY-SA 3.0), Yuriy Danilevsky, and Landsat through Esri.

### The eight short launch sites (December 27, 2026)

Starbase, Wallops, Kourou, Jiuquan, Wenchang, Sriharikota, Tanegashima, and Andøya with SaxaVord. Model: Māhia (tier 3, one page, 650 words at most). They came out at 416 to 616 words with 5 to 7 pictures each. On beta (`sketches` `05c1783`), **approved on the checklist**.

- **One writer for all eight:** `python -X utf8 sites8.py` in the work folder prints the word counts; add `write` to save. Then `record.mjs`. Saved pages, pictures (`pics.py`) and tools are in `sites8/`.
- `node eight.mjs <.|beta> <outdir> <id,id,…> phone|upright|desktop` photographs many cards full length in one Chrome; `cover.mjs` does the same at real screen height. The stretched cover in `eight.mjs` pictures is only the very tall window. Run both from the beta workspace. `python -X utf8 quotes.py` looks for every quote in the saved pages.
- **The quotes on Kourou and Jiuquan are our own translations** from French and Chinese, so `quotes.py` lists them as not found. Compare them with the original by hand.
- **Told both ways:** whether Boca Chica's people were threatened with losing their homes (some accounts say so, Elon Musk says it never happened).
- **Sam or Miss Sam:** the photo's printed label says Sam, NASA's library says Miss Sam. The card goes with the label.
- **No links yet** to Ariane 6 or H3, because those cards don't exist. Add them to Kourou and Tanegashima when they do.
- **"Its flights" needs beta:** the launch list isn't there on the local copy, so it says it isn't answering.
- Not checked: a real phone, other browsers.
- **`/sources` will need:** NASA (Don Pettit, Joel Kowsky, Terry Zaperach, Bill Ingalls), US Coast Guard/Christopher Evanson, ISRO (GODL-India), China News Service (CC BY 3.0 and 4.0), Stang, 篁竹水声 (CC BY 4.0), Senorelroboto (CC BY 3.0), McKay Savage (CC BY 2.0), Lars Plougmann (CC BY-SA 2.0), Pi3.124, Spooky, Arria Belli, Nyx Ning, ウニウニ, PHGCOM, みっち (CC BY-SA 3.0), Jenny Hautmann, El fosilmaníaco, Shujianyang, Aranyaparva, Hoyd, A. Kardaś, Unstphoto, Latitude (CC BY-SA 4.0), Brücke-Osteuropa (CC0), Sondrekv and Hokusai (public domain).

### The Soyuz card (January 2, 2027)

Model: Falcon 9. Writer: `soyuz.py` in the work folder (`python -X utf8 soyuz.py`); research, pictures (`pics.py`) and the count are in `soyuz/`. Built by the worker, so Mike picked nothing in it.

- **It covers the whole family from Sputnik's rocket on**, not only the ones named Soyuz. "Its flights" matches `^Soyuz 2`, which leaves out Soyuz-5 on purpose: same name, different rocket.
- **Its own tab, Every year since 1957** (`everyyear`, `card-everyyear.js`, `soyuz-years.json`): bars for every year, stacked by version, with a story on eight of them. Why this one: nobody else has flown for 70 years, and the hump around 1980 surprises people. It fits any long-lived family, such as Long March.
- **To refresh the count:** save `https://planet4589.org/space/gcat/tsv/launch/launch.tsv` as `soyuz/launch0.tsv`, run `python -X utf8 count.py write` in `soyuz/`, then change the card's 1,963, 16, 133 in a row, 998, 917, 110, 715 and 2037 (the Falcon 9 card says 1,963 too).
- **Wikipedia's Falcon 9 page says 1,880 for Soyuz; we say 1,963** and say how we counted. Left out: missile tests, two that blew up on the pad, and the Soyuz-2.1v.
- **`GNIIPV` in that list is Plesetsk, not Baikonur.** The first count had 21 launches in the wrong place; the pad numbers (43, 16) gave it away.
- Step drawings `szhang`, `szmatch`, `szcross`, `szstage` are in `card-rocket-draw.js`.
- **Left off:** the only photo of the Korolev cross (tiny, with TV logos), what it costs today (the last price found is from 2018), and the Samara rocket's height (the sources say 50 m and 68 m).
- `state.gov` refused the script; the level 4 line is the one Mike checked (December 29, 2025).
- **`/sources` will need:** NASA (Bill Ingalls, Carla Cioffi), Audin, Jonathan McDowell's launch list (CC BY 4.0), A. Sdobnikov (CC BY 3.0), Arianespace (CC BY 4.0), Michael live (CC BY-SA 4.0).

### The Saturn V card (January 2, 2027)

Model: Soyuz. Writer: `saturnv.py` in the work folder (`python -X utf8 saturnv.py`); saved pages, pictures (`pics.py`) and tools are in `saturnv/`. Built by the worker, so Mike picked nothing in it.

- **Its own tab, Where they all went** (`allgone`, `card-allgone.js`): pick one of the 13 launches and see where its three stages ended up, on an Atlantic map and a Moon picture. Why this one: nobody asks where the pieces are, and five are on the Moon. It fits any rocket that drops its stages in known places.
- **The ocean spots** come from NASA's *Apollo by the Numbers* (`nasa.gov`, SP-4029, a big PDF). We measured each one's distance from the pad: within 8 miles of NASA's own figure, except Apollo 13's middle stage (about 17). Wikipedia's longitude for Apollo 12's first stage is a typo (74.9 for 73.9).
- **Skylab's middle stage fell in the Indian Ocean** (NASA). One Wikipedia page says the Atlantic.
- **The Moon spots** are from NASA's table of what hit the Moon. `concepts/img/moon-near.webp` is our own flat view made from `moon-color.webp`.
- Step drawings `svlight`, `svring`, `svturn` are in `card-rocket-draw.js`.
- **Left off:** exact ocean spots for Apollo 4, Apollo 6 and Skylab's first stages. NASA's report server (`ntrs.nasa.gov`) timed out, so try the flight evaluation reports there again.
- The designers' Nazi past and the Dora camp are in the Story, told plainly.
- Not checked: a real phone, other browsers.
- **`/sources` will need:** NASA (Kim Shiflett), NASA/GSFC/Arizona State University, NASA's Scientific Visualization Studio (the Moon), Natural Earth (coasts), Jim Evans (CC BY-SA 4.0), 350z33 (CC BY-SA 3.0).

### Where mission pictures live (Mike, December 26, 2026: "Own picture storage")

- Cloudflare bucket `astrolab-pics`, public at `https://pics.astrolaboratory.net`, one folder per section (`missions/`). Reason: this repo is public and Git keeps every picture forever.
- A card's `f` with a folder in it (`missions/aditya-sun`) loads from there; a plain name is still in `concepts/img/cards`. `Live.picture()` in `concepts/live.js` decides. Always use it, never build the address by hand.
- Make them: `python -I tools/cards/shrink.py C:/TEMP/AstroLAB-card-work missions` writes to `web/missions` in the work folder, **which is also the only backup**. `npm run deploy:beta` sends missing ones first (`tools/cards/upload.mjs`) and stops if one is nowhere.
- A changed picture needs a new name: browsers keep the old one 30 days. The upload stops and says so.
- Voyager 1's and Aditya-L1's moved too. The other cards' pictures (about 220 MB) can move the same way later, by renaming `f`.
- When this goes live, name the address in `privacy.html` and in the docs' list. It's our own Cloudflare, so no new company sees visitors.

## Next

1. **Read Mike's word** on Soyuz and Saturn V (`node tools/cards/reviews.mjs`, YOUR-TURN.md and the chat).
2. **News:** Artemis III's fueling test (January 6, news conference January 7): the `artemis-3` and Cape cards. The space station's third spacewalk and Solar Orbiter's December 24 Venus pass weren't checked on January 2. Done that day: the rocket's rollout (Cape card) and Kourou's Vega-C, which worked.
3. **Then the rockets.** Falcon 9, Soyuz and Saturn V are done, so the big ones are finished. Next, the short ones, starting with **Long March**, then Ariane 6 and Vega-C, SLS, Atlas V, PSLV and LVM3, H3, China's new private rockets, Goddard's first rocket. Then the Launches page tab by tab. Baikonur's research (`baikonur/`) already has a lot on Soyuz.
   A card page loads only its own file now (`concepts/card-data/`, written by `record.mjs`), so **a card edit shows up only after `record.mjs`**. `npm run deploy:beta` runs it first.
4. The Frontier's text moves out of `frontier.html` into a data file before its cards are written, so tools can check it. LAUNCHES-LIST.md has leads, all still to be checked on official pages.
5. **The live Frontier page is corrected** (Mike's yes, December 27): Griffin-1 and IM-3 early 2027, Blue Ghost 2 in 2027, and the station's end (2030, with Congress's vote for September 2032). **Look up whether the President has signed the NASA bill** (H.R. 7273; open question `iss-2032-signed`). When signed: the Frontier page, the live `iss` mission entry ("through 2030") and beta's `iss` card.

**Steps:** CARD-RECIPE.md, start to end. Take the name out of its row's `planned` in `concepts/progress.json`, run `record.mjs`, raise the stamp, photographs, beta. Crossref (`api.crossref.org/works/<doi>`) has the summary of a study whose page refuses.

If you rerun an old card writer, go in order: `wind.py`, `storms.py`, `auroras.py`, `storm774.py`, `carrington.py`, `newyork.py`, `quebec.py`, `halloween.py`, `missed.py`, `starlink.py`, `mothersday.py`, because each adds its own link to the earlier
cards. `mothersday.py x` (with `python -I -X utf8`) saves again and keeps its time. Any new script or stylesheet needs a new `?v=` stamp everywhere (now `2027-01-02g`; it's also inside `record.js`, `site-menu.js`, `sun-cards.js`, `card.js` and `impact-cards.js`, so search all of `concepts` for the old one). A new card tab also needs its name in the three lists in `tools/check-cards.mjs`, a line in `card.html` and four in `card.js`.
Run `mars.py`, `venus.py`, `jupiter.py`, `saturn.py`, `moon.py`, `tycho.py`, then the other Moon features last; `sun.py` had fallen behind the card (its "Goes with this" list was older) and is right again. **After running any old writer, `git diff` the card before you commit.**
Research tools are in `gn24/`: `get.mjs` (many pages at once: name, space, link), `g.py` (word search with context), `c.py` (a stretch of a page), `q2.py` (the quotation check) and `links.mjs` (`node links.mjs <card id>`).

## Recheck

| What | When |
| --- | --- |
| Where they went: a moment for each new event (`went.py`): Hera at Didymos, Lucy, JUICE, Europa Clipper, BepiColombo's science, Artemis III | when one happens |
| Artemis III: did it roll out December 28? The tanking test is January 6 | January 7, 2027 |
| Starship: each new flight (17 is due in January, the first from Florida). Has a caught top half flown again? Fuel moved between ships? | after each flight |
| Starliner-1, on the calendar for January 19, 2027 | January 20, 2027 |
| New Glenn's return, Vulcan's investigation, Axiom-5 (all hoped for in January) | end of January 2027 |
| Virgin Galactic's new ships | spring 2027 |
| Vandenberg: 83 launches in 2026, 80 from pad 4 East, more than the Cape's 64 (make them full-year numbers in January), 40 landings, the last one from pad 8 | January 2027, then every 3 months |
| Vandenberg: the museum's hours (the page lists autumn 2026 only), Jalama's $10, who's on pads 3 East, 6 and 14, and the beach dates (March 1 to September 30) | March 2027 |
| Baikonur: 7 launches in 2026 (make it a full-year number in January), pad 31’s 449, pad 81’s latest Proton (February 12, 2026), Soyuz MS-30 and Progress MS-37, Kazakhstan’s museum at Gagarin’s Start | January 2027, then every 3 months |
| Baikonur: tour prices ($1,250 and $1,400), who may go in the Russian part, US travel level 1 (August 18, 2026) | every 6 months |
| Kourou: how the December 28 Vega-C went | December 29, 2026 |
| Saturn V: the Huntsville museum’s hours (the page lists them through February 28, 2027), INFINITY’s hours, and how many rockets push harder (three now) | March 2027 |
| The eight short launch sites: “Where it stands”, what’s flown since, and any price, hours or rule for visitors (each carries the year we saw it) | every 3 months |
| Falcon 9: the landing card's count (688 of 701 on December 27), and on its own card the flights (715), good ones (712), the busiest booster (37), the clearance (40), the nose cone record (40) and the booster chart | every 3 months |
| The Cape: 64 flights and 62 good ones in 2026 (make it a full-year number in January), 53 from pad 40, the launch record (109), Artemis III's rollout, New Glenn's return to pad 36 (end of January to March 2027), Starship's first Florida flight, which pads have new tenants | January 2027, then monthly |
| The Cape: turtle count (17,000), museum days, the refuge's $10, the tours' ID rule | every 6 months |
| Māhia: 91 launches, 4 that failed, 22 this year; "about two a month"; the launch limit; the hot springs’ price and days. Electron: 105 launches | every 3 months |
| Roman: its first surveys. SPHEREx: its next maps. TESS: its planet count | every 3 months |
| Euclid's first big release, mid-2027. Gaia's last one, about 2030 | when due |
| JPL's free tours: April dates open January 4, 2027, 9 am Pacific | January 5, 2027 |
| Sputnik 1: 70 years on October 4, 2027; Sputnik 2 and Laika, November 3, 2027 | September 2027 |
| Tianwen-2: 65 or 100 feet? A second sample? It leaves about April 2027 | monthly |
| Hubble: what companies answered NASA (due about November 30, 2026), any mission approved, still on one gyro, its height and forecast (rerun `scopes/hst`). The STS-61 card says it's still taking pictures | January 2027, then every 3 months |
| James Webb: is Hebe confirmed? The three maybe-moons of STORM 58? Still MoM-z14 for the farthest galaxy? TRAPPIST-1e's air? | monthly |
| Space station: the third spacewalk (December 29, 2026 at the earliest) to hook up the new pump's four lines, and is the cooling loop back? Did the President sign the law keeping it to 2032? | December 30, 2026, then monthly |
| Who is aboard the space station and Tiangong: both cards name people. Zhu Yangzhu's year ends about May 2027 | monthly |
| Tiangong: the fourth piece and the Xuntian telescope, both planned for 2027. The gap between American stations: GAO's decision in 2027 | every 3 months |
| STS-107: the Hemphill museum reopens January 5, 2027, and February 1 is 24 years. "Now" says both are coming | January 6 and February 2, 2027 |
| Skylab's twin at the Air and Space Museum: is its hall open? | March 2027, then yearly |
| Artemis III: did the rollout happen (December 28, 2026)? The fueling test (January 6, 2027), one lander or two, the date. Its card, and Apollo 11's "now" | December 29, 2026, January 7, 2027, then monthly |
| Apollo 1: 60 years on January 27, 2027. "Now" says it's coming | January 28, 2027 |
| Artemis II: the official word on the crater names Carroll and Integrity, where the capsule will be shown, and the exhibit that ends March 7, 2027 | March 2027, then every 3 months |
| Who is still living: Aldrin, Scott, Duke, Schmitt (walked on the Moon), Schweickart (Apollo 9). Ages are on Apollo 9's and 17's cards | every 3 months |
| Hours and prices on the Apollo cards: Dallas, San Diego, London, Dayton, Huntsville (winter hours end February 28, 2027), Houston | March 2027, then yearly |
| Apollo 8's bomb flash: posted December 22, 2026, and still unproven on the card. Has a historian or a study settled it? | January 2027, then monthly |
| Apollo 13: Fred Haise's age (93) and news, and the Cosmosphere's hours | April 2027, then yearly |
| Buzz Aldrin turns 97 on January 20, 2027: Apollo 11's card gives an age | January 20, 2027 |
| Chang'e 7: a launch month (its telescope's owners said January to March 2027). Card, menu status and VIPER's card | end of January 2027, then monthly |
| VIPER: did Blue Origin's rocket fly again (February 2027 at the earliest) and its first lander land? The stolen wheel's sentencing is February 25, 2027 | March 2027, then monthly |
| IM-3 and Blue Ghost 2 (both planned 2027), and HAKUTO-R's third (2028): the IM-1, IM-2, Blue Ghost and HAKUTO-R cards | March 2027, then every 3 months |
| Luna 9: has Chandrayaan-2 found it? Yutu-2: is it moving? Neither had an answer on December 27, 2026 | every 3 months |
| Moon ice: Chandrayaan-2's four craters (May 2026), any reply? LRO: fuel to 2040, still paid for? Beresheet 2, on hold | every 6 months |
| SLIM: the five kinds of rock (December 2026), any reply? Chang'e 6: the dry-asteroid study (April 2026), any reply? | Mid-2027 |
| Chang'e 7: the Mid-Autumn Festival date on the card is September 15, 2027 | September 2027 |
| DART: Dimorphos's weight from Hera; the two small ships (Juventas planned January 16, 2027, Milani about two weeks later); where the boulders came from | end of January 2027, then monthly |
| Hera, Tianwen-2: Hera's two small ships (January 2027); Tianwen-2 leaves in April 2027 and its capsule lands about November 2027. Status, "Where it stands" and the story | February 2027, May 2027, December 2027 |
| Hayabusa2: are its engines working again, and is the April 2028 flyby still on? | every 6 months |
| Lucy: Eurybates, August 2027, then Polymele (September 2027), Leucus (April 2028), Orus (November 2028) | September 2027 |
| Psyche: miles, fuel used; it arrives in summer 2029 | yearly |
| DART: China's own test (date, target), NEO Surveyor's launch (late 2027) | every 6 months |
| OSIRIS-REx: the map opens on December 27, 2026 (`trek.plan` 3760 and the words beside it) | with every pass below |
| OSIRIS-REx: the Earth pass of March 15, 2027 (about 2,600 miles, 11:30 pm EDT): did it go well? | March 16, 2027 |
| OSIRIS-REx: closest to the Sun August 2027, April 2028, December 2028; Apophis April 2029; is it still paid for? | after each |
| OSIRIS-REx: new sample studies ("Life's parts list"), tryptophan confirmed or not, the museum pieces | June 2027, then every 6 months |
| Rosetta: new studies ("Where it stands"), Comet Interceptor's launch (August 2028 to July 2029), the water argument | June 2027, then every 6 months |
| Rosetta: the comet's return on April 9, 2028: how bright, and can anyone see it? ("What you'll really see") | January 2028 |
| Rosetta: Kingston Lacy open, the copy in Darmstadt, all 143 comic pictures still up | June 2027, then yearly |
| ESCAPADE and MMX: on course? (status, "Where it stands"; ESCAPADE due September 2027, MMX August 2027) | March 2027, then every 3 months |
| Rosalind Franklin: tests, launch still late 2028? Hope: still working? InSight: solid core or not? | June 2027, then every 6 months |
| Tianwen-1: any word of the orbiter? A full study of the ice layer, and does its link work? | March 2027, then every 6 months |
| Mangalyaan: did India's cabinet approve the lander? MAVEN: anything after the July 2026 report? | June 2027, then every 6 months |
| The sari at the Smithsonian and the half-size rover in Göttingen: still on show? | June 2027, then yearly |
| Mars Express: is the money after December 31, 2026 final? (`now` in `cards9.py`; ESA, or the EPSC2026 page 1142 once it's back) | January 2027, then every 6 months |
| Mars Reconnaissance Orbiter: still working, still passing messages? Odyssey says "It ended this month": reword it | January 2027, then every 6 months |
| Viking 1: any new study or reply on the life tests. Mars Express: any new word on the lake under the south pole. Mariner 9: has anyone said it fell? | June 2027, then yearly |
| Curiosity: day count, miles, feet, holes ("Where it is now" `marks`, the top, numbers, `msl-climb.json` by `mkdata.py`), and did it drive again about January 3? | Mid-January 2027, then every 3 months |
| Curiosity: is the Smithsonian’s model on display? Which instruments still work? New studies of the carbon molecules and the sulfur | March 2027, then every 6 months |
| Curiosity: has it reached the wind-carved ridges (yardangs)? The team hopes to by mid-2028 | Every 6 months |
| Perseverance: miles, samples and empty tubes, the radio, Rainbow Falls (`marks`, the top, numbers; `m20/mkdata.py`), and a picture of tube 31 | March 2027, then every 3 months |
| Perseverance: was the NASA Authorization Act signed? Is there a plan or money for the samples? Is Ingenuity still sending notes? | February 2027, then every 3 months |
| Perseverance: SkyFall's launch (late 2028), any place to see a full-size model or the helicopter prototype | June 2027 |
| Spirit & Opportunity: the "records" lines (Perseverance’s miles, Curiosity’s days), and any new study of Opportunity’s soils from the 2026 team | March 2027 |
| Dragonfly: names close January 15, 2027 (the status line and "Go and see" both need new words) | January 16, 2027 |
| JUICE: are the two Europa passes dropped? Is Kallichore in? ("Where it stands", what nobody knows; and the live entry in `data/missions.json`) | February 2027, then monthly until decided |
| Juno: still working, still paid for? (status, "Where it stands") | March 2027, then every 3 months |
| Europa Clipper: anything new on the way; Dragonfly: building news, launch still July 2028? | June 2027, then every 6 months |
| Gaganyaan G1: has it flown? Is there a date? (almost everything on the card) | Every 2 weeks from January 2027 |
| Electron: the launch count, failures, "23 times in 2026", "about twice a month" (numbers, the "now" part, the top line) | Mid-January 2027, then monthly |
| PUNCH: "this month" in the status and the "now" part; was the forecast study published? | End of January 2027, then every 3 months |
| New Shepard: any word of a restart (the "now" part, the status, what nobody knows) | March 2027, then every 3 months |
| Hours and prices: Air and Space Museum, California Science Center, Chaco ("as of" late 2026) | June 2027, then yearly |
| Aditya-L1: new findings, what the fourth round of requests chose (January to March 2027), still working? (the "now" part, the story) | March 2027, then every 3 months |
| Aditya-L1: "three years on" turns four | September 2, 2027 |
| Aditya-L1: the Kolkata museum's hours and price ("as of June 2024"; its own site didn't answer) | June 2027, then yearly |
| Voyager 2: three instruments still on, any switched off? Its cosmic ray counter first ("Where it is now", the "now" part, 3 of 10) | March 2027, then every 3 months |
| New Horizons: were SWAP and PEPSSI switched off, or paid for? ("Where it stands", "What nobody knows yet", "Where it is now") | January 2027, then every 3 months |
| New Horizons: a new target, the ship's health, the edge of the Kuiper Belt, the "evenings from July to October" line | June 2027, then yearly |
| New Horizons: is the full-size model still in the RTX hall in Washington? | June 2027, then yearly |
| Cassini: Dragonfly's launch (July 2028 at the earliest), the argument over Titan's ocean, new papers in "Where it stands" | June 2027, then yearly |
| Cassini: is the full-size model in Los Angeles on display? | When Mike's lookup comes back |
| Voyager 2: "49 years on" turns 50, and "Fifty years" in "What comes next" needs new words | August 20, 2027 |
| Voyager 2: 13.5 billion miles, 20 hours 11 minutes, "December 26, 2026" on "Get it to hear you" | June 2027, then yearly |
| Voyager 2: the Canberra center's days and hours, and the full-size Voyager ("as of December 2026") | June 2027, then yearly |
| Voyager 1: did the clock and aiming fixes work, are two instruments still on, why was it silent October 18 to 20? (the "now" part, "Where it is now", what nobody knows) | End of January 2027, then monthly |
| Voyager 1: "49 years on" turns 50, and "What comes next" needs new words | September 5, 2027 |
| Voyager 1: the record and the full-size Voyager still on display; rockets still flying from pad 41 ("December 2026") | June 2027, then yearly |
| "The way out" tab: 252,756 miles is still the farthest anyone has been; 94 star systems within 20 light-years; MoM-z14 is still the farthest galaxy (texts in `SAY`, `out-zoom.js`) | With each Artemis flight, and when those cards change |
| Our Place in Space, "Planets": the moon counts, NASA's fact sheet (they changed it November 13, 2026), and each card's `now` text, which this page repeats | March 2027, then every 3 months |
| The observable universe: the farthest galaxy known (MoM-z14), and Hebe's first stars (the "now" part, the status line, the story, the science) | February 2027, then every 2 months |
| The observable universe: DESI's five-year answer and Euclid's first on dark energy, both due in 2027 | March 2027, then every 2 months |
| The observable universe: how fast it grows, 67 or 73.5? (the science, what nobody knows, "Run it backward") | March 2027, then every 3 months |
| The observable universe: did Dr. Robert Wilson Park in Holmdel open? Hours at the Deutsches Museum, Kitt Peak and Mount Wilson ("as of December 2026") | March 2027, then yearly |
| The observable universe, "The whole walk": Voyager's light time, and the Proxima line ("fall 2022", right until about spring 2027) | March 2027, then every 3 months |
| Laniakea: is the Great Attractor real? Any answer to the January and April 2026 studies (the last story entry, the science, what nobody knows, "What's pulling us?") | March 2027, then every 3 months |
| Laniakea: new flow maps. Is the 2025 grid (CF4++) public, and is Lyon's server back? Then remake `laniakea-flow.json` | Every 6 months |
| Laniakea: Vela's weight. Has the observatory's page been corrected? Then drop the line in brackets. Also more from MeerKAT | March 2027, then every 6 months |
| Laniakea: the "now" part (Roman's first map), DESI's count, is Quipu still the largest? | March 2027, then every 3 months |
| Laniakea: hours at Whipple, ʻImiloa and Sutherland ("as of December 2026") | March 2027, then yearly |
| Andromeda: did Gaia's team answer, and did anyone settle the sideways motion? (the "now" part, the status line, "Will it hit?", the science, what nobody knows) | January 2027, then monthly until it's settled |
| Andromeda: new galaxies in the group (114 on our map, "134 or more", "the newest one") from the Local Volume Database (`data.py`) | Every 6 months |
| Andromeda: hours at Mount Wilson, Lowell and Birr Castle ("as of December 2026") | March 2027, then yearly |
| Milky Way: studies from Gaia's fourth release are coming nearly daily. The bar's speed, the weight, the number of arms (the "now" part, the science, what nobody knows, the status line) | February 2027, then every 3 months |
| Milky Way: swap in Gaia's 4,154 pulsing stars once their table is easy to get (then `data.py`, and the counts on the card) | Spring 2027 |
| Milky Way: the Herschel Museum's 2027 price and days (2026's are on the card, and "closed January 4 to 29, 2027") | February 2027, then yearly |
| Nearest stars: did Webb look at Alpha Centauri A again, and what did it see? Is Proxima's third planet settled? Are Gaia's two new suspects (Gliese 65, LP 368-128) real? (the "now" part, the status line, the science, what nobody knows) | March 2027, then every 3 months |
| Nearest stars: did TOLIMAN launch? Is Starshot still on hold? Planet counts (25 systems, 54 planets) and the list of 94 | Every 6 months |
| Oort Cloud: a second look at HD 7977 with Gaia's fourth release (the "now" part, the last story entry, the case, the status line) | February 2027, then every 3 months |
| Oort Cloud: "in 2031" and "falling now" for Bernardinelli–Bernstein; Comet Interceptor's launch and target; is the Hayden show still on? | Yearly |
| Voyagers: was Voyager 1's clock fixed? Is its science still arriving? The "now" part, the light time and the miles | February 2027, then every 3 months |
| Voyagers: which instruments are still on (the bars in "Call Voyager", `rows` in `voyagers.py`; also "three" and "two" in the "now" part) | Every 3 months |
| Voyagers: the light-time table ends December 20, 2030 (`light.mjs`, then `data.py`) | Fall 2030 |
| Voyagers: new IMAP maps, and the shape argument (windsock or croissant) | Every 6 months |
| Kuiper belt: 2026 ED138 (size, dwarf planet or not, a name) and 2002 XV93's air: confirmed or not? | Every 3 months |
| Kuiper belt: "tonight" in "Where it stands", New Horizons's distance and health, and the counts (9,281; 3,148; 511), which will grow fast with Rubin | March 2027, then every 3 months |
| Kuiper belt: does NASA take Pluto to the astronomers' meeting in Rome? | August 2027 |
| Kuiper belt: 2027 dates for the I Heart Pluto Festival; Lowell's hours | January 2027 |
| Kuiper belt: Pluto's best night, about July 26, 2027, needs a new date after that | August 2027 |
| Giant planets: "All four are up on the same evenings in January 2027", the "now" lines, and "All four in one evening" | February 1, 2027 |
| Giant planets: Voyager 2's three instruments ("at least another year" from August 2026) | August 2027 |
| Giant planets: the 2026 studies (dying Sun, Uranus's moons, Chiron's gas), the count (1,484), 2015 FK488, a Uranus mission; Sciencenter hours | Every 6 months |
| Asteroid belt: "NASA’s Psyche is flying into it right now" and "crosses the inner edge around January 4"; Ceres's best night, January 7 | Mid-January 2027 |
| Asteroid belt: the count (1,502,055, December 26, 2026) and Rubin's new finds; Psyche's route from Horizons; the MBR Explorer launch (March 2028) | Every 6 months |
| Asteroid belt: Buseck Center hours in Tempe | Yearly |
| Earth: "Where it stands" (warmest November, 2026 second to 2024). Copernicus gives the whole year in January, and then "ten years before this one" and "hottest year" need checking | January 2027, then yearly |
| Earth: the Hebei rocks (3.95 billion years) and the four 2026 studies; seafloor mapped (28.7 percent); clocks change in May 2027 | June 2027 |
| Earth, Seen from out there: Voyager 1’s table ends in 2030; any new picture of Earth from far away (Psyche, Artemis) | Yearly |
| Earth, 4.5 billion years: the 2026 studies (snowball thaws, first animals, early oxygen, 12,000 fossils), the oldest forest, the oldest Homo sapiens, the length-of-day argument | Yearly |
| Earth: is the Hamelin Pool boardwalk open? Griffith's hours | Yearly |
| Earth, Earthquakes right now: Venezuela's toll (6,509 from the government in August 2026, Anova's estimate of 34,800 in December) and the missing | January 2027, then twice a year |
| Earth, Earthquakes right now: "2026 had 15 of 7 or more by December 26", and the list "since 1900", which ends that day. Download the year, run `count.py` and `pack.py`, change the words | Each January |
| Neptune: the top line and "Find it this winter" (Saturn beside it, gone from about late February) | Late February 2027, then each fall |
| Neptune: replies to the 2026 studies (clay moons, Nereid, what tipped it, its heat, its insides). We read them only in summary | Mid-2027 |
| Neptune: is the USGS place-names site (planetarynames.wr.usgs.gov) back, so Triton's places can link to it? | January 2027 |
| Neptune: China's proposed orbiter, or any approved mission; moon count (16), names for the last two | Twice a year |
| Neptune: is the telescope on show in Munich again? Griffith's and Lowell's hours | Yearly; 2028 for Munich |
| Uranus: "It's light in the north now" and "nobody has photographed those halves up close since" on the 1986 tab hold until a craft gets there. New finds in Voyager's old pictures? | Yearly |
| Uranus: the winter lines at the top and in "Find it this winter" | March 2027, then each fall |
| Uranus: the return on March 30, 2027 ("will again" becomes past) | March 31, 2027 |
| Uranus: the orbiter mission's money and launch years; a name for the 2025 moon | Spring 2027, then twice a year |
| Uranus: Herschel Museum's price and hours (closed January 4 to 29, 2027); is Greenwich's observatory open again? Griffith's hours | February 2027, then yearly |
| Mercury: "Where it stands", BepiColombo's stuck sunshield (ESA promised word by mid-January), its science orbit (March 2027) and the start of its work (April 2027); the status line at the top names February 3 | Mid-January, February 4, then April 2027 |
| Saturn: "Where it stands" (Dragonfly, launch July 2028 at the earliest) and the winter lines at the top and in "Find it this winter", which are only true until March 2027 | March 2027, then twice a year |
| Saturn: moon count (293 in June 2026; also the tab "293 moons"), and any answer to the Titan ocean, ring age and decagon studies | Summer 2027 |
| Saturn: hours at Griffith, Lowell and Lick (main building closed for repairs in December 2026) | Yearly |
| Venus: "Where it stands" (DAVINCI December 2030, VERITAS and EnVision 2032, Rocket Lab late 2027), and "The bright star this winter" at the top, which is only true until spring 2027 | March 2027, then twice a year |
| Venus: has anyone reviewed or answered the 2026 studies (seas at most 300 million years, iron in the clouds, the lost moon)? | Summer 2027 |
| Venus: hours at Griffith and Lowell | Yearly |
| Ocean of Storms: did Intuitive Machines' IM-3 launch to Reiner Gamma (March or April 2027), and land upright? | April 2027 |
| Ocean of Storms: has Chandrayaan-2 or anyone settled where Luna 9 is? Searched December 25: no result found | Spring 2027 |
| Sea of Serenity: any answer to the 2025 study that makes the basin 4.25 billion years old? | Spring 2027 |
| Kepler: the museum's hours in Weil der Stadt; an age for the crater | Yearly |
| Theophilus: has anyone answered the December 2026 studies that say SLIM's rock is mantle? | Spring 2027 |
| Crisium: any published answer on Blue Ghost's glow at sunset, or a reply to the November 2026 heat reading? | Spring 2027 |
| Crisium: Jodrell Bank's hours on the card are for winter 2026-27. Clavius: can you see SOFIA up close at Pima? | March 2027, then yearly |
| Did Solar Orbiter's Venus flyby (December 24, 2026) work? The Sun card says so far unknown; change it when ESA reports. Searched again the evening of December 25: still nothing from ESA | Every session until answered |
| Flares: 2026's strongest (X8.1, February 1), the last X flare (July 4) and the 50-year count. `python flare/count.py` in the card-work folder, after downloading the new GOES list, then `flares.py`. Change the static numbers (854, 36, 12,495) too | January 2027, then yearly |
| Flares: has this cycle had an X10 that faced us? The "giants come late" finding says no | After any big flare |
| Solar wind: rerun the count with the finished year. Download the new `omni2_2026.dat` and `omni2_2027.dat` into `wind/omni`, run `wind/count.py`, then `wind.py`. Also change the static numbers (971,000 mph, 84, "windiest since 2003", 63 years) | January 2027, then yearly |
| Solar wind: who watches it? SOLAR-1 is the main satellite since June 2026, ACE the backup until NASA's IMAP can send around the clock | Spring 2027 |
| Solar wind: three studies marked not yet reviewed (arXiv 2611.34265, 2611.19657, 2611.41516): published, or answered? | Spring 2027 |
| Solar wind: can scientists borrow the Genesis wafers again? | Yearly |
| Solar wind: the Tromsø tour (the museum's page says Tuesdays at 2 pm, 150 kroner, for a season that ended in spring 2026; a travel site says daily, 270) and the Moon foil on display in Washington | Yearly |
| Solar storms: rerun the count with the finished year. Download `kp.gfz.de/app/files/Kp_ap_Ap_SN_F107_since_1932.txt` as `storm/kp.txt`, run `storm/count.py`, then `storms.py`. Also change the static numbers (7,446, 34,692, 277,536, 27 days, 95 years) and the tab's name | January 2027, then yearly |
| Solar storms: a weak glancing cloud is still possible on December 27, 2026 (NOAA's forecast of 7:30 am, December 25, still says so and expects no storm; its newer list shows a brief G1 for that afternoon; a G2 was reached late on December 24). No card change needed. "Where it stands" and the top line name the last G4 (January 20, 2026) | Next session, then after any G4 |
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
| 1989: "Where it stands" leans on the US Geological Survey's February 2026 review (once every four solar cycles) and on nothing like it having happened since. "Almost 38 years ago" turns 38 in March | March 2027, then after any G5 |
| 1989: hours: the Électrium, Robert-Bourassa and Beauharnois (tours change in mid-June), Udvar-Hazy (parking $15) | May 2027, then yearly |
| 1989: a November 2026 study of Virginia's grid (arXiv 2611.23791) isn't reviewed yet, so it's not on the card | Spring 2027 |
| 2003: "Where it stands" says Mars Odyssey "has just retired" (December 7, 2026) and that no flare since has come near | March 2027, then after any big flare |
| 2003: a study comparing it with May 2024 (Solar Physics, April 15, 2026, `doi.org/10.1007/s11207-026-02642-0`) wouldn't open (error 503 every time), so it's not on the card. On Mike's lookup list | When Mike answers |
| 2003: Mills Observatory in Dundee is closed for a water problem since December 14, 2026; Houston's hours; Big Bear's 2027 dates | April 2027, then yearly |
| 2012: "Where it stands" says STEREO-A is about 73 degrees ahead of Earth (it gains roughly 22 a year; `stereo-ssc.nascom.nasa.gov/where.shtml`), still working, and that Vigil is planned for 2031 | June 2027, then every six months |
| 2012: the strongest hour near Earth is still 69 (May 10, 2024) in NASA's hourly record. Rerun after any G5 | January 2027, then yearly |
| 2012: hours: Sands in Cape Canaveral, Goddard, Fiske (closed until January 8, 2027), Lawrence Hall (closed January 4 to 8), Udvar-Hazy | April 2027, then yearly |
| 2012: Baker's full 2013 study is on Mike's lookup list. We read only its summary | When Mike answers |
| 2022: is Starlink 3401 still up? It was at 144 miles on December 24, 2026, and about 141 on the 25th (worked out from CelesTrak's orbit data, checked twice that day), so falling is a matter of time. When it goes: download the three catalog files named in `st22/fleet.py`, run `starlink.py x`, and change "nine", "9", "eight" and the date in "Where it stands", the numbers, the last day in the tab and "One is nearly back where it started" | **Next session**, then every three months for the other eight |
| 2022: NASA's Geospace Dynamics Constellation: which company flies first (NASA says it will decide in early 2027), and the launch, late 2027 at the earliest | Spring 2027 |
| 2022: does NOAA have a warning for satellite drag yet? Its model page named only airlines and GPS (`swpc.noaa.gov/products/wam-ipe`) | Mid-2027 |
| 2022: the storm count (34,692 days, 4,137, 44 a year, 43 in 2025). Same `storm/kp.txt` as the storms count | January 2027, then yearly |
| 2022: is the Starlink still on show in Los Angeles? Hours there, at Kennedy (9 am to 7 pm to December 30, then shorter) and Esperance | April 2027, then yearly |
| MUSE launches: flares says late 2027 at the earliest | Mid-2027 |
| Big Bear Solar Observatory's 2027 tours: flares has the 2026 dates | April 2027 |
| Belgium's cycle 25 page (`stce.be/content/sc25-tracking`): next update due. Sunspots and flares quote the October 2026 one | February 2027 |
| Parker: its science from the December pass comes down January 4 to 26, 2027. Dive 31 is about February 28, 2027. Its card's "Where it stands" and The dives | February, then March 2027 |
| BepiColombo and Mercury: ESA's word on the stuck sunshield, promised by mid-January. Then the science start, April 6, 2027 | **January 16, 2027**, then April |
| Solar Orbiter and the Sun: did the December 24, 2026 Venus pass work? Card, its story and its "17 degrees" | January 2027 |
| SOHO: does Europe agree to 2029? IMAP: the next maps. Genesis: are the samples lent again? | Mid-2027 |
| Parker's 31st pass: update the Sun's "Where it stands". NASA posts at `science.nasa.gov/blogs/parker-solar-probe` | March 2027 |
| The two December 2026 heating studies: any answer or reply? | Spring 2027 |
| Greenwich's Royal Observatory: sunspots says it's closed. A phased reopening was reported for summer 2027, finished in 2028 | Summer 2027 |
| The August 2, 2027 eclipse: becomes "what happened" | August 2027 |
| Griffith, McDonald ($5), Mount Wilson ($20, no tours January to March) and Lowell: days and prices | Each year |
| Cycle 26 forecasts: the English team said it would know better in two years | Mid-2028 |
| Cycle 26 begins: change the `cycle` field on sunspots and flares, the "Fading" line and the static numbers in the count tab | When Belgium or NOAA says so |
| 2024: "Where it stands" says no storm this strong since, and leans on two November 2026 studies. The squeezed-cloud study is accepted, the ten-cloud one (arXiv 2603.00335) not confirmed as published | Spring 2027, then after any G5 |
| 2024: our count (34,692 days, second stormiest day) uses the same `storm/kp.txt` as the storms count | January 2027, then yearly |
| 2024: hours and prices: Headlands, Otago Museum, Hawaii Volcanoes ($30), NOAA's tours. The Sunflare apple is due in 2029 | May 2027, then yearly |
| The Record: meteor showers and eclipses come from `data/astronomy-events.json`, which has no eclipse after August 2, 2027. Add the next ones, with a source | June 2027 |
| Mars: closest on February 19, 2027. The top line, "When to look", "Go and see" and "Find it in 2027" are about that; afterwards point them at March 2029 | **February 20, 2027** |
| Mars: "Where it stands": both rovers, 31 samples and five empty tubes, Curiosity's record (December 23, 2026), and no funded plan to fetch the samples. A bill of December 8 asks for a plan in 180 days; NASA's own study is due no earlier than December 2027 | March 2027, then every three months |
| Mars: rerun the weather: save `mars.nasa.gov/rss/api/?feed=weather&category=msl&feedtype=json` as `mars/rems.json`, run `weekly.py` inside `mars/`, then `mars.py`, and the counts in the tab (480, 88, 7, 14 years) | August 2027, then yearly |
| Mars: ESCAPADE reaches Mars (September 2027) and Japan's MMX reaches its moons (August 2027), if on time | September 2027 |
| Mars: studies from late 2026 (the shelf, Alba Mons, Murphy, Pavlov): any reply? | Spring 2027 |
| Mars: hours and prices for every place in "Go and see", and whether Space Center Houston's Mars rooms are open again | May 2027, then yearly |
| 2024: how rare it was, and Hanle as a place to go (with the travel advice) | When Mike answers |

| Moon: where Artemis III stands: rollout was set for December 28, 2026, a fueling test for January 6, 2027, launch in 2027 (it stays in Earth orbit), first landing planned for 2028. The top panel and "Where it stands" say so | January 2027, then monthly |
| Moon: Astrobotic's Griffin-1 (planned January 2027), Chang'e 7 (slipped to 2027), China's landing with people "before 2030" | January 2027, then every three months |
| Moon: two December 2026 studies (sulfur in the Apollo 17 tube; how fast the Moon moved off, not yet reviewed): any reply? | Spring 2027 |
| Moon: the eclipse list starts January 11, 2028. Take each one off, or say what happened, once it's past | January 2028 |
| Moon: Observe the Moon Night is September 10, 2027; then the next date | September 2027 |
| Moon: hours at the Smithsonian and Lowell, and whether Kennedy's Moon rock is out | May 2027, then yearly |
| Moon: the five pages that refused were tried again December 25 and still refuse. The smell of Moon dust went on Mike's list; the other four would add nothing | Done; when Mike answers |
| Tycho: is the 75-million-year count (May 2026) accepted or answered? "Where it stands", the science and the unknowns lean on it | Mid-2027 |
| Tycho: two October 2026 studies of its far-off craters: any reply? We read only the summary of one (on Mike's list) | Mid-2027 |
| Tycho: the museum on Ven: 2027 dates and prices (2026's are on the card) | April 2027, then yearly |
| Copernicus: is the June 2026 asteroid-shower study accepted or answered? "Where it stands", the story and the science lean on it. We read the summary of the 2025 crater count only | Mid-2027 |
| Imbrium: any reply to the February 2026 Chang'e 6 study? "Where it stands" and "A storm that may never have happened" lean on it; we read it through the academy's own page | Mid-2027 |
| Imbrium: hours at the Air Force museum in Dayton | April 2027, then yearly |
| Tranquility: the hovering cave robot (December 7, 2026) is only a proposal. "Where it stands" names it | Mid-2027 |
| Tranquility: Armstrong museum days (its own pages disagree) and phone number; Cinder Lake, Hornet and Frombork | When Mike answers, then yearly |
| Apennines, Aristarchus: "Where it stands" is the National Academies' list of October 2026; has NASA answered? Also Lowell's hours and which telescopes are open | Spring 2027 |
| Jupiter: does Europe drop Juice's two Europa passes? The top of the card says it decides in early 2027 | March 2027 |
| Jupiter: is Juno still working, and paid for? "Where it stands" says it was on December 16, 2026 | March 2027, then every 3 months |
| Jupiter: closest February 10, 2027. The top line and "Find it in February 2027" need new words after that | March 2027 |
| Jupiter: moon count (115 in December 2026), 13 flashes, the size of the red spot | Mid-2027 |
| Jupiter: is Lick's main building open again? Griffith, Lowell and Yerkes hours; Museo Galileo's hours page didn't open | May 2027, then yearly |


## Lessons that save time

- **`ship.sh`'s photos are 6,500 pixels tall, so the top picture looks far too zoomed.** Judge the top with `seven/real.mjs` (a real phone screen). A picture made of two halves can't be the top one: on a phone you see the line between them.
- **Rerunning a writer re-saves every card in it** and moves them to the end. Compare with git before shipping, and put the others back.
- **Upload new pictures before opening the card anywhere, even in a layout check.** Order: writer, `node tools/cards/upload.mjs`, then checks. The upload only sends pictures a card already names, so running it before the writer sends nothing ("0 new"). `st/stuck.mjs <ids>` finds pictures Cloudflare still calls missing; give those a new name.
- **A very tall photograph stretches the top picture.** Judge it with `shots.mjs` at real phone size: that's how Yang Liwei's cut-off face showed up.
- **Check that everybody in a crew portrait is in the frame on a phone.**
- `st/wi.mjs` lists the pictures a Wikipedia page uses with licenses, and `st/cdl.mjs name="File title.jpg"` downloads Commons files with their credits.
- `menu-test.mjs` expected mission pages to have no menu of their own. Fixed. Run its halves side by side: `use` and `fit`.

- **NASA's picture list says what a picture shows** (`images-api.nasa.gov`). Three captions on OSIRIS-REx were wrong until checked against it.
- **JPL steps of a day or more miss a close pass.** March 2027 looked like 39,000 miles; it's 2,600. Ask again by the minute.
- **After changing a shared part, look at an older card that uses it**, and photograph beta itself: chart labels ran together on a phone there.

- **Long sums heat Mike's PC.** Low priority doesn't help; doing less does. One job at a time, with a rest after each, and tell him before starting.
- **A moving map can work a visitor's computer forever.** The belt's 26,007 dots kept drawing after you scrolled away. Check with `belt/rest.mjs` and `slow.mjs`.
- **Look at every picture before writing its description.** Seven of twelve were wrong when written from the file name.
- **Check a simulation's energy before believing it.** The first batch had lost 96% and looked fine.

- **A safety line needs the official page.** Ours said to leave the beach after a *long* shake. The National Weather Service says after any earthquake, however small.
- **Check the unit of every column.** The big-quake file had depths in kilometers under the word "miles". Chile's 16 miles against the page's 25 gave it away.
- **A bump in a count may be one event.** March looked dangerous because of Japan's aftershocks in 2011.
- Wikipedia's picture list turns away many questions at once. Ask for one page at a time, three seconds apart.

- **Search for ids too, not only class names.** Mercury's tab already had `#outSky` and `#outBall`, and its styles turned Earth's planets gray. No checker noticed; a photo did.
- **`cd folder && job &` moves only that job.** Everything after the `&` still runs in the old folder. Three files landed in the live repo that way and were moved out.
- **Hold a drawing against a dated photo.** NASA's captions say which land is in view. That tests the turning of the Earth better than any table.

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

- **Don't push past a site that says no.** Wiley and the Wayback Machine both turned down the 2019 Quebec study, and a second try dressed up as a browser was
  stopped, rightly. Use the summary, studies that quote it, or the author's own words elsewhere, and say on the card that you only read the summary.
- **A flat top on a chart is a limit, not a peak.** Boulder's reading stood at exactly the same number for 11 minutes: the instrument was out of scale. We only saw it in the
  photo of the finished chart. Count repeats of the highest and lowest value before you write about them.
- **Do a time change on the date too.** A flare early on March 12 in Greenwich is Saturday evening, March 11, in Quebec.
- **Different numbers can all be right.** "Under a minute", 59 seconds and 90 seconds stop the clock at different places. Find where each one stops.
- **Read the terms before you pass data on.** Canada's readings can't be republished without permission. The US Geological Survey's can.
- Old US government reports (`info.ornl.gov`, `ntrs.nasa.gov`) open for scripts and have tables with times. Australia's weather bureau kept Hydro-Québec's statement of March 15, 1989.
- To save time: run all page reads, photo sizes and the slow link check side by side, and check only the new card's links with `curl` if the big check isn't done.

- **Check the holiday in the name.** The Halloween storms were over in the US by Halloween night. Our own chart showed it, and it's the best thing in that tab.
- **Check the victims' dates.** The satellite everyone lists as killed by the Halloween storms went silent three days before the big flare.
- **Reread caught three slips on 2003:** the flare's time (NOAA says about 2:50 pm, a list says 2:53), 12 minutes of warning rather than 13, and "every day" where NOAA wrote "almost daily".
- NOAA's daily reports for 2003 are `.txt`, not `.pdf`: `.../2003/10/20031028RSGA.txt`.
- More sites that refuse scripts: Springer, jaxa.jp, malmo.se (never connects), Space Center Houston (opens with `get.mjs`). Malmö's technology museum was left off for that reason; it's on Mike's list now.
- Don't write "he", "she" or "two men" about someone unless a source does. Use their name or "they".
- Shots: `batch-shots.mjs` photographs every tab at three sizes in about a minute. A wait in the page script that never finishes hangs `shots.mjs`, so put `timeout 60` in front.

- **The famous number may be the top of a range.** "Twice as bad as Quebec" is Baker's worst season and worst hour. The same study's sure answer is about 500, less than Quebec. Look for the low end too.
- **"The strongest ever" needs the older rivals checked.** Our count of NASA's record made 2012 look unmatched, but the study itself names August 1972, which touched about 110 near Earth. The record has a hole there. Say so.
- **Check which column is north.** Spacecraft files list magnetism as R, T, N. The first one points away from the Sun; only N is north and south.
- NOAA's report numbers go by the day they're issued: `2012/07/20120723RSGA.txt` covers 5 pm July 22 to 5 pm July 23, Eastern.
- **NASA's visualization studio moved** to science.nasa.gov and its `/api/` addresses no longer work. Open `https://svs.gsfc.nasa.gov/<number>` and pick the picture addresses out of the page (`assets.science.nasa.gov/content/dam/...`).
- More sites that refuse scripts: solarnews.aas.org, theguardian.com. NASA's Baker summary is on `ntrs.nasa.gov`.
- `card-needles.js` could only label charts that run a few units up and down. It now handles bigger ones (up to about 300).

- **Read the forecast from the day before, not only the warning.** NOAA had warned of a storm for February 2, 2022. On the evening of the 2nd its report expected two quiet days. Both were stormy. The daily reports show it; the press release doesn't.
- **"Not alone" is a finding.** The Kolkata study worked out the fall with and without the storm: two to six hours apart. Look for a study that takes the famous cause away.
- **Two accounts can use one word differently.** SpaceX said drag kept the satellites from *leaving* safe mode; the joint study says only 11 could be put *into* it. Give each its own source.
- Reread caught on 2022: "nobody else had a warning", "every forecast was out of date" and "no one has reported finding a piece". Each said more than we knew. Watch the words every, nobody and never.
- Jonathan McDowell's catalog (`planet4589.org/space/gcat`, CC BY 4.0) lists every satellite: `satcat.tsv` has the tracked ones, `auxcat.tsv` the ones the military never numbered, `currentcat.tsv` today's heights. A `?` after a date means a guess.
- NASA's SDO keeps every day's Sun pictures at `sdo.gsfc.nasa.gov/assets/img/browse/<year>/<month>/<day>/`, public domain.
- More sites that refuse scripts: spaceflightnow.com, californiasciencecenter.org, Wiley, nytimes.com. SpaceX's own updates page opens empty; SatNews reprints the 2022 statement in full.
- `batch-shots.mjs` photographs every tab at three sizes in about a minute, whole pages. Cut the phone ones into columns and three pictures show the lot.

- **This repo is public.** Tailnet names and addresses go in `YOUR-TURN.md` (git-ignored), never in a tracked file. One got pushed on December 25 and was taken out.
- **A big number of sources disagree on small times.** The start of the 2024 storm is 12:06, 12:37 or 1:05 pm depending on the page. "Around noon" is true for all of them.
- **Check a picture inside the tab, not only in the gallery.** The sunspot photo was cropped so the spots were gone. `whole=True` shows all of it.
- Reread caught on 2024: how GPS goes wrong (NOAA says the signal is *bent*), a line about what "many people" saw that no source said, and a photo placed in the wrong town.
- Two measures, two rankings: 2024 is second by one storm index and sixth by the other. Say which ruler.
- Open survey data on `zenodo.org` made the best tab of this card. Look there for the next own-measuring idea.
- More sites that refuse scripts: academic.oup.com (NERC's `nora.nerc.ac.uk` often has the same paper), nature.com (503), sciencedirect.com.

- **"Overflow 0" doesn't prove nothing is cut off.** Look 3 ran off the right side of a phone and the check still said 0. Look at the photo. In a grid, write `minmax(0, 1fr)`, not `1fr`.
- `shots.mjs` names a photo after the script it ran first. Change the script and the old photos stay beside the new ones, so clear the folder.
- A missing live picture with nine browsers open was only slow. Three at a time is fine.
- NOAA's Sun pictures have a pure black background, which shows as a box on our page. `mix-blend-mode: lighten` hides it, but it has to be on the outermost box that has a `transform`.

- **A pattern that rewrites a title should build the whole new title.** Replacing only the matched part left "Venus at" on the calendar. Look at every cell in the photo.
- **In-The-Sky's times are universal time.** The December full Moon fell on the evening of the 23rd in the US, though the list says the 24th. Today's live home page has that slip.
- A column that stretches to match its neighbor can push its words below the first screen. Set the picture's height by the screen, and put more content under it.

- **Open every picture before you write its caption.** About ten of Mars's 24 captions were wrong when checked against the picture. A "storm photo" was a false-color dust map.
- **An odd week may be the instrument.** Mars's coldest week looked like a story until the readings around it jumped too. Count the jumps before naming a record.
- **Tap everything before the data arrives.** The weather buttons ignored a tap made while the readings were loading. Only a photo on beta showed it.
- `mars/links2.mjs <card id>` (from the card-work folder: `node mars/links2.mjs mars`) opens only that card's links, in about a minute. `mars/q2.py` checks quotes.
- Europe PMC's website refuses scripts now. The same paper is usually at `pmc.ncbi.nlm.nih.gov` or `pubmed.ncbi.nlm.nih.gov`.
- More sites that refuse scripts: pure.psu.edu, amnh.org, theconversation.com, and jpl.nasa.gov still. NASA's science.nasa.gov has most of the same news.

- **Two numbers for the same hole can differ by miles.** South Pole-Aitken is 5 or 8 miles deep depending on what you measure from. Read what the number is measured from.
- **A chart's first and last labels run off a phone.** They're centered on their bar, so keep them a few bars in from the edge.
- `batch-shots.mjs` can catch a globe before its map has loaded, and shows an empty space. `shots.mjs` waits longer; look there before worrying.
- `moon/dump.py` prints every sentence of the card with the pages it rests on, for the reread at the end. `moon/g.py '<page>~~<words>'` searches one saved page. `node moon/links2.mjs <card id>` opens a card's links.
- Reread caught on the Moon: "500 miles down, more than halfway" (the catalog's middle depth is 580, and halfway is 540).
- More sites that refuse scripts: news.ucsc.edu, lpi.usra.edu, sciencenews.org.

- **"Ruled out" may be a retelling, too.** Nearly every page says Baptistina was cleared in 2011. The same scientist widened the dates a year later. Look for what the authors wrote *next*.
- **Search all stylesheets before naming a class.** `night-list` and `spot-list` were both taken, and each broke the list in a different way. A photo showed it; no checker did.
- **Press every button in the photos.** The "Your place" box had been broken on earlier cards for a day because nobody had pressed it.
- More sites that refuse scripts: skyandtelescope.org.

- **Measure the thing, not the page.** "No sideways scroll" was true on every page, and the menu was cut off on all of them. When Mike names three pages, check them all.
- **A browser tab in the background gets no scroll or resize events.** The first menu check gave false alarms until each worker had its own Chrome.
- Two careful pages can differ by a day (November 23 or 24, 1966). "November 1966" is true for both.
- "Less than 60 miles" was true but the real distance was 16. Look for the closer number before you round off.
- Full-page photos often miss the globes when the computer is busy. `tycho/look.mjs` shows them.
- More sites that refuse scripts: fs.usda.gov, uss-hornet.org, frombork.art.pl, culture.pl, metmuseum.org, research.polyu.edu.hk. OpenAlex (`api.openalex.org`) often has a study's summary.

- **Read NASA's old picture captions to the end.** Puck's says its only close-up was lost at an Australian station and sent again. No retelling we read had that.
- **An archive's list is a story.** Time taken, target and time received showed that the best Miranda pictures reached Earth more than 29 hours late.
- On a phone, put the picture right under the slider and the words after it. The first try had the words between, and Uranus was off the screen.
- jpl.nasa.gov still refuses scripts; NASA's `ntrs.nasa.gov` has its booklets and guides as PDFs.
- **Look at portraits inside the Story tab.** They were cropped to chins. Give every portrait a `pos` (about `50% 10%`).
- **Check which way every arrow turns.** In the Triton drawing the moon and the planet turned the same way, which was the one thing it had to show.

- **Astronomers' days began at noon until 1925.** "August 4, 13h 36m" in an 1846 report is 1:36 am on August 5. Half a day off looked like a 47-arcsecond error by Challis.
- **An old chart's printed grid is enough to line it up.** Fit the grid lines, turn today's star list to the chart's year, and every dot can be checked. The scan's full size was twice what we had saved.
- **Go to the letter, not the encyclopedia.** Zenodo has the 1846 reports as PDFs with text. They fixed one date and gave the best story on the tab (star 39, star 49).

- **A known rock is the best test of an old map.** The Kansas chalk, the Mesosaurus beds and the Sahara's ice each had to land in the right sea or at the right latitude. A table of numbers wouldn't have shown a shifted map.
- **Compare two answers at the same date.** The second team's number was once from 5 million years away, and the tab said "they agree" beside two different numbers.
- **"Nearest" needs a limit.** "A far-off neighbor: Moscow, 2,670 miles" was true and silly.

- **Search all the code and styles for a new field or class name before using it.** `ride` was already both, and it broke the layout and put the word "undefined" on the page.
- **A press script should also look for the word "undefined" in the page's text.** That's what caught it.

- **A long photo credit can run into the line under the title** at tablet width. Keep `status` under about 50 characters when the credit is long.
- **Move unused originals out of `orig/` before `shrink.py`.** It makes web pictures of everything it finds there.

- **NASA's data archive (spdf.gsfc.nasa.gov) stops answering a PC that downloads several files at once.** One at a time, with pauses. It hadn't come back by the end of the day.
- **The raw recordings are public.** Voyager's plasma-wave sound can be remade from them, so we didn't need NASA's own clip.
- **A test browser refuses sound without a real tap.** "The sound didn't load" there isn't a bug: start Chrome with `--autoplay-policy=no-user-gesture-required --mute-audio`.
- **Look at a reading over its whole range.** The magnetic direction had flipped over for seven weeks before the crossing, and the first chart cut that off.

- **`slow.mjs` takes the card's id only** (`oort-cloud`, not `card?id=oort-cloud`). The Voyager tabs were timed the wrong way at first; done again properly, they're fine (at most 45 percent busy at six times slower).
- **Search for the newest data release behind a claim.** The June study was only half the story: the test it asked for had been done two weeks before we wrote the card. Wikipedia's page for the star had it first.
- **Same name, different comet.** Check the designation and the year, not only the name.
- **`shots.mjs` steps that wait must be wrapped:** `(async()=>{ … return something })()`. A bare `await` fails without a word, and every photo shows the first tab. Have each step return some text, so you can tell it ran.
- **Try one question before asking 48.** A completeness check that was wrong threw away 48 good answers from the star catalog.
- **Ask where the telescopes stood before you explain a gap on a map.** The first words on the map tab blamed dust for a hole that was mostly the edge of the survey.
- **Run checks that don't disturb each other side by side** (lint, links, quotes, the three photo sizes), but `npm test` alone. Give each a time limit, and look for the one the limit cut off.
- **Check the unit in the source once more at the end.** "Tens of millions of kilometres" had become miles.
- **Commons refuses searches when it's busy but still hands over a file by name.** Wikipedia's page of an article's pictures gives the names.

- **Rebuild a study's sum and check it against the study's own answers first.** Four matches out of four made the "Will it hit?" tab safe to build on.
- **Print the first rows of any data you make.** Every galaxy sat at 0, 0, 0 because of a second divide by a thousand. The totals all looked right.
- **A headline in quotation marks must be something somebody said.** `q2.py` flags the ones it can't find; reword them.

- **Check a press page's number against the study itself.** The observatory's page had Vela ten times too light. A sentence beside it on the same card ("out-pulls Laniakea") couldn't be true with it.
- **Test a map on places you know.** The flow was mirrored until known clusters were checked against its thick spots.
- **A dead server's data may be in the Wayback Machine.** Check each file really opens; one zip came cut short.
- **Commons: one request for all the credits, then a file every 5 seconds** (`flow/cget.mjs`). Faster than that and it refuses.
- **A long picture credit can make a page too wide.** Credits now wrap on every card (`card.css`).

- **Press every "you got it" message and see it come up.** The far chart's could never appear, because its limit was stricter than the best fit there is. Every screenshot looked fine.
- **After a beta deploy, new scripts can answer 404 for a minute.** Wait and photograph again before you look for a bug.
- **Read all the card's words in one go at the end** (`edge/words.txt` was made for that). It caught two numbers for one trip.

- **Open a live picture at its best moment, not its first.** At dusk the sky had one planet in it; at 6:10 am it had four.
- **Try a page about the sky in Australia, the far north, and at 3 am** before you call it done.
- **If a filter on a test's output prints nothing, that isn't a pass.** Run it again and look at the exit code. The two halves of `npm test` can run side by side: `node --test tools/test-*.mjs` for admin, review and quakes, and `node tools/test-security.mjs`.

- **A blank picture in a photo can be real.** The Moon stayed empty on the phone for good. An on-screen watcher (`IntersectionObserver`) can hand over two reports at once, "off" then "on", and 13 scripts read only the first. Use the last one: `es.at(-1)`. All are fixed (`082e63f`); don't write `([e]) =>` in a watcher again.

- **Run the full link check to its end and read its exit code.** It had been crashing since "The whole walk" went up, because that tab has no `found` list. Fixed (`adea4d6`).
- **A rounded data file shows as a grid when you zoom in.** The galaxies sat in neat rows until they got a decimal back.
- **Wikipedia now puts the Orion Nebula at 1,267 light-years**, not 1,344. Look up the old familiar numbers too.
- **`page/out/stops.sh <.|beta> <folder> <size>`** photographs all 22 steps of the zoom in half a minute, with three browsers. Set a slider's value directly instead of waiting for its animation.
- VizieR was down on December 26. ESA's archive (`gea.esac.esa.int/tap-server`) has the same Hipparcos table.

- **Search every card file for a field's name before you use it.** `path` was taken by an impact card and `flight` by the giant planets, so the mission one is `trek`.
- **Ask an archive for the raw frame.** The picture NASA shows of Io's volcano is 140 dots wide. The raw one is 800, and the discovery can be done again.
- `page/tall.mjs` (same words as `shots.mjs`: "name@@what to press") photographs each whole tab in one tall picture and warns of "undefined". Pictures lower down look blank unless you load them early.
- **Upload before you photograph.** Asking for a picture that isn’t stored yet makes Cloudflare remember "not found" for four hours, and the only cure is a new name. Run `node tools/cards/upload.mjs` first. It now also finds pictures named inside a tab, not only in `pics`.
- **Look at every picture on one sheet after writing its caption.** Four captions were wrong this time: a "night" rocket in daylight, a square that wasn’t there.
- **NASA’s old pages often read from a feed that still works.** The rover reports for 2015 to 2019 looked lost until the page’s own script gave the address.
- **web.archive.org refuses quick questions (429).** Ask one page every 11 seconds or more.
- `mars/links-m.mjs <card id>` checks one mission card's links.
- **Search again for a museum's opening.** Every page we had said Los Angeles's rocket gallery had no date. One more search found it had opened six weeks earlier.
- **Commons can ask for ten minutes** after about a dozen files. Take NASA's and ISRO's pictures from their own sites first, and only the rest from Commons.
- **A face needs `pos` near `50% 32%`** beside an item on a short card, because that box is wide and low. `50% 10%` cut the eyes off.
- A name that "doesn't exist" right after it's made may just be this PC remembering an old answer. Ask `nslookup <name> 1.1.1.1` before changing anything.

- **A raw data file has bad rows.** Draw it and look: stray lines across the climb were 14 broken readings.
- **One error stops every tab after it.** Empty charts on two tabs came from a third one. Read the error line first.
- **After cropping a picture, read its caption again.** "Second from left" had become first.
- **NAIF (`naif.jpl.nasa.gov/pub/naif`) keeps real landing records.** Look there before drawing from the plan.
- **On a chart with a date slider, photograph every stop.** The names were clear at the end and on top of each other at Saturn.
- **Look at round things for ovals.** The tube wall was stretched because the old one had wide pictures.
- **Check a line about a chart against the chart.** It described a gap that wasn't drawn.
- **When two of NASA's pages disagree, work the number out from JPL's path** and tell the reader which one fits.

- **ESA's and NASA's SPICE archives hold real landing paths and real shapes**, not just flights. They can be read by hand with numpy (`ros/land.py`): no new package. Measure before repeating a famous number.
- **Look at each picture before writing its caption.** A "cliff collapse" picture turned out to be a different cliff from the one in the story.
- **A distance once a day can miss a close pass.** Check the readout against the date's picture.
- **Commons: when it says wait 600 seconds, stop asking completely.** Trying every 200 seconds kept it shut. NASA pictures come straight from `images-assets.nasa.gov`; ESA's picture pages are built by script, so nothing can be fetched from them.
- **ESA moved its pages** to `esa.int/articles/about-us/…` (December 2026). Old links still forward; new cards use the new ones.
- **Look at the mission's own page for a final report.** MAVEN's was there for five months and no news search showed it.
- **An address can say "not found" while the page has only moved.** Two of NASA's had. Run the link check before the photographs.
- **A picture's file name isn't its caption.** "Genesis recovery" was someone sorting crumbs at a table, and two "press conference" pictures were the ship on a stand. Put every new picture on one sheet (`sunv/sheet.py`) and look before writing a word about it.
- **A picture that's changed needs a new name**, and `shrink.py` skips names it knows. Crop first, then shrink.
- **A download that is cut off loses its credits list.** `commons.mjs` writes it at the end; run it in the background, or use `cr.mjs`.
- **Tall pictures lose their top on a wide screen.** Set `pos` (like `50% 20%`) and look at the desktop photo.
- **Read two cards about one place side by side.** Chang'e 7 said a rover can't go in dark craters, and VIPER's whole job is that.
- **The first picture shows again if a science item points at it** (`pic=0`). Story items skip it.
- **Look for the same picture twice on one card.** MMX showed its rover beside two items.

- **When a photo of a page comes out blank, ask what a reader would see.** It was a slow load twice, but looking into it showed that one failed file left an empty page.
- **Some sites won't let a person save the page either** (Mike's browser cancelled four). Ask a question that takes a few typed words.
- **`real.mjs` names a photo from the first 24 letters of its script.** Put a short helper in the fifth argument (`window.q=…`) or the photos overwrite each other.

- **A new script can take over 18 seconds to reach beta after a deploy.** Find one came up empty in the first photo. Wait 30, and give anything loaded later a line that says when it failed.
- **Open the tab the way a reader does, and look at the first screen.** Every count passed while Where they went opened on a blank screen: the closed Find one tab kept its full-screen height. A minimum height on a panel needs `:not([hidden])`.
- **A page on beta can be new while its styles and scripts are still old**, for a minute after a deploy: it sat on "Loading…". `node ../AstroLAB-card-work/beta-same.mjs <files>` says whether beta has your files. Photograph once they all say "same".
- **Put the slider beside what it changes.** On a phone the first try had the chart and slider a screen below the map.
- **Look at a drawn path near the Sun.** Parker turns more than half a circle between two points, so its line crossed on the wrong side of the Sun. `went/meet.mjs` didn't catch it; the photo did.

- **A stuck photo script overheated Mike's PC** (December 27): a loop pressed "Later" forever on a list that hadn't loaded, and a hidden browser ran flat out for minutes. Give every such loop a limit, wrap the script in `timeout 60`, photograph one page at a time, and check for leftover browsers after: `Get-CimInstance Win32_Process` for `chrome.exe` with `shot-` in its command line.
- **Run `test-security.mjs` with nothing else going.** It measures timing, and failed once beside four other jobs. Alone it passes.
- **Beta's live data is a copy that only refreshes by hand.** Run `npm run beta:data` before showing anything that counts down.
- **Photographs with our own data:** `f9/shots-f9.mjs` is `shots.mjs` with a saved launch list.

- **Commons stops answering after about ten quick searches (429).** Use NASA's library first (`cape/ns.mjs "words"`), and leave Commons for single files.
- **`"use strict"` can't go in a function that takes `{ esc, links }` straight in its brackets.** Take `tools`, then unpack it.
- **Count the words before the checks.** Māhia came out at 735, and over 650 a short card turns into tabs.
- **On a card about one place, don't print the place on every line.** The shared chart did, and only the phone photo showed it. Look at an older card that shares the part, too: Falcon 9 was photographed again.
- **Read the test log's own totals.** The filter printed nothing, and "exit 0" alone isn't a pass. (30 of 30 had passed.)

- **Check every line against the saved pages after writing, not only the quotes.** Vandenberg's first draft had about ten lines nobody had said: a "ranch house" that is a golf clubhouse, a missile range from the wrong ocean, famous burgers. All read well.
- **Check links in quarters, side by side:** `node tools/check-cards.mjs --links=1/4` and so on. The whole run takes two and a half minutes. For one card, open just its own.

- **`cd` inside a job sent to the background doesn't move the rest of the command.** The security test ran in the main copy once. Print the folder, or put the `cd` on its own line.
- **Look for the operator's own schedule for one real crew.** ESA's launch-day post turned a list of customs into a story with a clock.
- **Press things where they are.** A script's plain `click()` lands in the corner of the screen, so a map that goes by position picks the same dot 13 times. Send the position too.

## Words to start the next chat with

**Always give Mike these words in the chat too, up to date, for the next section** (his rule, December 26, 2026): when the work starts, and again when a card or tab is done. Leaving them only in this file isn't enough. Put them in one fenced code block (```text), as one paragraph, so he can tap to copy.

```text
Skip the opening sync. My PC runs hot, so one job at a time, and make sure no hidden browsers are left running. Read docs/HANDOFF.md first, then docs/LAUNCHES-LIST.md and docs/CARD-RECIPE.md, and go by the credo in everything. Read my answers with `node tools/cards/reviews.mjs` in C:\TEMP\AstroLAB-beta-desk and my new ones in YOUR-TURN.md, and fix those first. Soyuz: (say OK, or what to change). Saturn V: (say OK, or what to change). Then build Long March, a short rocket card, put it on beta and show me.
```
