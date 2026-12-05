# Full-page breakouts — plan (#p8gz3)

Mike, 2026-12-05: "do up the other pages like Deep Sky — explode the planets into
their own full pages and so on; plan it, do it in order." The Deep Sky recipe: a hub
page keeps the overview and links to one full page per subject, all sharing one
renderer and one data file shape.

Order — most value for least new machinery first:

1. **Planets → /mercury … /neptune** — DONE 2026-12-05. Seven pages, one renderer
   (`assets/planet-page.js`); /planets cards now link to them; old `#jupiter` links forward.
2. **The Moon → /moon** — DONE 2026-12-05. `moon.html` + `assets/moon-page.js` +
   `data/moon-facts.json`; a Moon card on /planets, and the home Moon tile now links here. Was: the one big naked-eye object with no page. Tonight's phase and
   rise/set (`sun-moon.js` already has it), the month's phases, named features to find
   with binoculars, missions there (Artemis, Chang'e, …) from `missions.json`, news.
   Hub: Planets (a Moon card beside the planets). Facts from NASA's Moon facts page.
3. **Currents → a page per big program** — DONE 2026-12-05 (step 2, the Moon, is still open).
   Thirteen pages (/jwst, /gaia, …), one renderer (`assets/program-page.js`) reading the
   list in `currents.js` and `currents-detail.json`; the cards link out and old `#name` links forward.
4. **Comets → a page per famous comet** — DONE 2026-12-05 (step 2, the Moon, is still open).
   Twelve pages (/halley, /hale-bopp, /3i-atlas, …), one renderer (`assets/comet-page.js`):
   the `comets-history.json` entry (marked `page:`) + where it is now from the MPC orbit.
   The other 44 historical comets keep their pop-up; give one `page:` to promote it.
5. **Missions → a page per mission** (93). Highest value, but 93 static files is too many:
   needs one template route (e.g. `/mission?id=` or a Pages Function for `/missions/<id>`).
   That is a structural/routing choice — **ask Mike first**.

Each step: lint, docs (the three in `docs/`), /sources and privacy.html if a new
outside call appears, phone + desktop screenshot, commit. One step per session.
