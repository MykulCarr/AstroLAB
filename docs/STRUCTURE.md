# AstroLAB — Site Structure

A personal astronomy dashboard: live launches & space weather, an observatory
gallery of my own captures, and reference tools for planning what to look at.

- **Stack:** vanilla HTML/CSS/JS — no framework, no build step. Each page is a
  static `.html` file with one page-specific IIFE script.
- **Hosting:** Cloudflare Pages (static assets + Pages Functions).
  `pages_build_output_dir = "."` — the repo root *is* the served site; dotfiles
  and `node_modules/` are not served.
- **Deploy:** `wrangler pages deploy . --project-name astrolab --branch main`
  (direct upload — no CI build), or `npm run deploy` — preferred, because it
  also prunes old deployment copies afterwards (`npm run prune` = dry run).
- **Beta:** `npm run deploy:beta` → `beta` branch → `beta.astrolaboratory.net`
  (Cloudflare Access). Preview env binds `MEDIA` to the `astrolab-beta` bucket.
- **Card pictures (beta only so far):** public R2 bucket `astrolab-pics` at `pics.astrolaboratory.net`, filled by
  `tools/cards/upload.mjs` on the `sketches` branch. Not bound to any Function.
- **Storage:** R2 bucket `astrolab`, bound as `MEDIA`, holds Observatory media,
  the `captures.json` manifest, the launch cache (`cache/launches-*.json`), probe positions (`cache/probes.json`) and
  the sky-events calendar (`cache/ical-<year>.ics`).

---

## 1. Logical structure

The top bar ([assets/astro-shell.js](assets/astro-shell.js)) renders two slim
nav rows. The brand is pinned left; the two rows group like with like. When the
owner cookie is set, the two 🔒 pages get a short row of their own between them,
centered, so row 1 never wraps:

```text
Row 1 — the night sky (from the ground)   Row 2 — the Sun & spaceflight
  The Record   (/)                          Space Weather (/spaceweather)
  The Sky      (/sky)                       Launches      (/launches)
  Planets      (/planets)
    └ Mercury … Neptune (/mercury, /venus, /mars, /jupiter, /saturn, /uranus, /neptune) — no nav link; reached from Planets
    └ The Moon (/moon) — no nav link; reached from Planets and the home Moon tile
  Observatory  (/observatory/) 🔒           Missions      (/missions)
                                              ├ The Frontier (/frontier) — who plans what, by country and company; linked from Missions and /moon
                                              └ one page per mission: /mission?id=<id> (one template, mission.html) — no nav link; reached from Missions
  Telescope    (/telescope/)   🔒           Currents      (/currents)
                                              └ the 13 big programs: /jwst, /hubble, /roman, /rubin, /euclid, /gaia, /chandra, /desi, /simons-observatory, /eht, /ligo, /alma, /ska — no nav link; reached from Currents
  Fireballs    (/fireballs)                 Deep Sky      (/deepsky)
                                              └ Supernovae (/supernovae), Black holes (/blackholes), Fast radio bursts (/fast-radio-bursts), Gamma-ray bursts (/gamma-ray-bursts), Magnetars (/magnetars) — no nav link; reached from Deep Sky
                                            Our Place     (/universe)
  Comets       (/comets)
    └ 12 famous comets: /halley, /swift-tuttle, /ikeya-seki, /shoemaker-levy-9, /hyakutake, /hale-bopp, /mcnaught, /67p, /oumuamua, /neowise, /tsuchinshan-atlas, /3i-atlas — no nav link; reached from Comets › Historical comets
  Impacts      (/impacts)
  Skywatch     (/skywatch)
  Library      (/library)
```

```text
AstroLAB
│
├─ The Record ........ landing page: "Right now" tiles (next launch, aurora, Moon,
│                      tonight's darkness + clouds, latest fireball, closest asteroid),
│                      What's New, headlines, events, this-month calendar
│
├─ The night sky (Row 1)
│   ├─ The Sky ....... interactive all-sky star map (d3-celestial)
│   ├─ Planets ....... tonight from your place, 60 days of planet events, a card per planet → its own page (/mars …), and one for /moon
│   ├─ Observatory ... gallery of my own captures (R2-backed, admin upload)
│   ├─ Telescope ..... mount control console (talks to a local bridge)
│   ├─ Skywatch ...... "what did I see?" lookalikes + official UAP record
│   ├─ Fireballs ..... CNEOS archive since 1988 + NASA eyewitness reports: map, chart, log, shower peaks
│   ├─ Comets ........ visible comets, orbit map, coming perihelions (MPC orbits)
│   ├─ Impacts ....... meteorites, craters, airbursts + recent fireballs (both NASA sources), date/region filters
│   └─ Library ....... reference hub
│       ├─ This Month .. 30-night dark-sky planner + month's celestial calendar
│       ├─ Messier ..... Messier-object catalog
│       ├─ Glossary .... astronomy terms
│       └─ Guides ...... how-to articles
│
└─ The Sun & spaceflight (Row 2)
    ├─ Space Weather .. Sun/aurora/geomagnetic conditions + near-Earth-object orbit map
    ├─ Launches ....... upcoming + recent rocket launches (cached LL2)
    ├─ Missions ....... mission catalogue (NASA/intl/commercial); each mission has its own page, /mission?id=<id>, with recaps, launch trackers, probe positions
    ├─ Currents ....... research programs & observatories; big ones have their own page (/jwst …; /currents#<name> opens a card or forwards to its page)
    ├─ Deep Sky ....... 12 researched topics (black holes … dark energy), linked to Currents and the Sky chart
    ├─ Supernovae ..... how stars explode, 15 historic events, 17 landmark studies (DOI-linked)
    └─ Our Place ...... zoom-out journey, Moon → observable universe, 13 checked stops

Footer links:  Help & About · Data Sources · Privacy · Terms
Utility pages: 404 · Admin · Capture  (Eyepiece Tool moved under /telescope/, owner-only)
```

---

## 2. Pages → assets

Every page also loads [astro-shell.js](assets/astro-shell.js) (topbar/footer/nav)
and [astro.css](assets/astro.css) (shell + brand theme). Pages with a map or
graphic worth seeing bigger also load [astro-expand.js](assets/astro-expand.js)
— see [ENGINEERING-SUMMARY.md](ENGINEERING-SUMMARY.md#pop-out-expand-for-maps--graphics).
Page-specific files:

| Page | HTML | Script(s) | CSS | Key data / API |
| ---- | ---- | --------- | --- | -------------- |
| The Record | [index.html](index.html) | [home.js](assets/home.js), [home-now.js](assets/home-now.js), [sun-moon.js](assets/sun-moon.js), [sky-astro.js](assets/sky-astro.js) | [home.css](assets/home.css) | Spaceflight News API, `/api/ical`, `data/astronomy-events.json`; tiles: `/api/launches`, `/api/fireball`, `/api/neo`, NOAA Kp, Open-Meteo (saved place only) |
| Space Weather | [spaceweather.html](spaceweather.html) | [spaceweather.js](assets/spaceweather.js), [neo-map.js](assets/neo-map.js) (NEO orbit map; load first), [spaceweather-explain.js](assets/spaceweather-explain.js) | [spaceweather.css](assets/spaceweather.css) | NOAA SWPC, Helioviewer, NOAA OVATION, Sodankylä cam, `/api/neo`, `/api/sbdb` |
| Fireballs & Meteors | [fireballs.html](fireballs.html) | [fireballs.js](assets/fireballs.js), [skyfalls.js](assets/skyfalls.js), [event-filters.js](assets/event-filters.js) | [fireballs.css](assets/fireballs.css) + impacts.css | `/api/fireball-archive`, `/api/skyfall-archive`, `data/astronomy-events.json`, `data/event-media.json`, `assets/vendor/world/land-110m.json` |
| What's New | [new.html](new.html) + home strip | [whatsnew.js](assets/whatsnew.js) | [whatsnew.css](assets/whatsnew.css) | `/api/feed`, `/rss` |
| Skywatch | [skywatch.html](skywatch.html) | [skywatch.js](assets/skywatch.js) | [skywatch.css](assets/skywatch.css) + impacts.css | `data/uap.json`, `/api/skywatch-public`, `/api/event-media` |
| Impacts | [impacts.html](impacts.html) | [impacts.js](assets/impacts.js), [impacts-fireballs.js](assets/impacts-fireballs.js), [event-filters.js](assets/event-filters.js), [provenance.js](assets/provenance.js) | [impacts.css](assets/impacts.css) | `/api/fireball-archive`, `/api/skyfall-archive` |
| · The Frontier | [frontier.html](frontier.html) | none (static HTML) | library.css, [frontier.css](assets/frontier.css) | none — hand-written; unconfirmed items tracked in `data/open-questions.json` |
| Missions | [missions.html](missions.html) | [missions.js](assets/missions.js) (hub: filters + card grid), [provenance.js](assets/provenance.js) | [missions.css](assets/missions.css) | `data/missions.json` (fetched); cards link to each mission's page |
| Mission pages (/mission?id=…) | [mission.html](mission.html) (one template for all 162; absolute asset paths) | [mission-page.js](assets/mission-page.js), [mission-story.js](assets/mission-story.js) (`MissionStory.html`/`hydrate`), + mission-recap/replay/launch/probe/journey, provenance | missions.css + deep-page.css + library.css | `data/missions.json`, `/api/launches`, `/api/probes`, `/api/probe-paths` |
| Comets | [comets.html](comets.html) | [comets.js](assets/comets.js), [comet-map.js](assets/comet-map.js), [comets-notable.js](assets/comets-notable.js), [comets-history.js](assets/comets-history.js), [comet-orbit.js](assets/comet-orbit.js), [sun-moon.js](assets/sun-moon.js), [messier-tonight.js](assets/messier-tonight.js) | [comets.css](assets/comets.css) | `/api/comets` (MPC via the R2 copy refreshed daily from Mike's PC; 12 h cache), `data/comets-notable.json`, `/api/sbdb?phys=1`, `/api/neo?kind=c` |
| Comet pages (/halley … 12) | [halley.html](halley.html) etc. (one per `comets-history.json` entry with `page:`, `<main data-comet="<des>">`) | comets-history.js (`bodyHtml`, `key`), comets.js (exposes `window.CometsLive`, skips the hub), comet-orbit, comet-map, sun-moon, sky-astro, messier-tonight, provenance, [comet-page.js](assets/comet-page.js) (shared) | comets.css + planets.css + deep-page.css + library.css | `data/comets-history.json`, `/api/comets` |
| Launches | [launches.html](launches.html) | [launches.js](assets/launches.js), [launch-hero.js](assets/launch-hero.js) | [launches.css](assets/launches.css) | `/api/launches` (R2 cache) |
| Deep Sky | [deepsky.html](deepsky.html) | [deepsky.js](assets/deepsky.js), [provenance.js](assets/provenance.js) | [deepsky.css](assets/deepsky.css) | `data/deepsky.json` |
| Supernovae | [supernovae.html](supernovae.html) | [deep-page.js](assets/deep-page.js) (shared) | [deep-page.css](assets/deep-page.css) + impacts.css | `data/supernovae.json` (fetched; `<main data-src>`) |
| Black holes | [blackholes.html](blackholes.html) | [deep-page.js](assets/deep-page.js) (shared) | [deep-page.css](assets/deep-page.css) + impacts.css | `data/blackholes.json` (fetched; `<main data-src>`) |
| Fast radio bursts | [fast-radio-bursts.html](fast-radio-bursts.html) | [deep-page.js](assets/deep-page.js) (shared) | [deep-page.css](assets/deep-page.css) + impacts.css | `data/frbs.json` (fetched; `<main data-src>`) |
| Gamma-ray bursts | [gamma-ray-bursts.html](gamma-ray-bursts.html) | [deep-page.js](assets/deep-page.js) (shared) | [deep-page.css](assets/deep-page.css) + impacts.css | `data/grbs.json` (fetched; `<main data-src>`) |
| Magnetars | [magnetars.html](magnetars.html) | [deep-page.js](assets/deep-page.js) (shared) | [deep-page.css](assets/deep-page.css) + impacts.css | `data/magnetars.json` (fetched; `<main data-src>`) |
| Our Place in Space | [universe.html](universe.html) | [universe.js](assets/universe.js), [provenance.js](assets/provenance.js) | [universe.css](assets/universe.css) | `data/universe.json` |
| Currents | [currents.html](currents.html) | [currents.js](assets/currents.js), [provenance.js](assets/provenance.js), astro-modal | [currents.css](assets/currents.css) | bundled studies list |
| Program pages (/jwst, /gaia, … 13) | [jwst.html](jwst.html) etc. (one per program with `page:` in currents.js, `<main data-program data-news>`) | [currents.js](assets/currents.js) (exposes `window.Currents`, skips the hub), [currents-detail.js](assets/currents-detail.js), [program-page.js](assets/program-page.js) (shared), provenance | currents.css + planets.css + deep-page.css + library.css | `data/currents-detail.json`, Spaceflight News API |
| Observatory 🔒 | [observatory/index.html](observatory/index.html) | [observatory.js](assets/observatory.js) | [observatory.css](assets/observatory.css) | `/api/captures`, `/media/*` |
| The Sky | [sky.html](sky.html) | [sky.js](assets/sky.js), [sky-astro.js](assets/sky-astro.js), [sky-info.js](assets/sky-info.js), [sky-guide.js](assets/sky-guide.js), [sky-hop.js](assets/sky-hop.js), [sky-tonight.js](assets/sky-tonight.js), [sky-jump.js](assets/sky-jump.js), [sky-catalog.js](assets/sky-catalog.js), [sky-tools.js](assets/sky-tools.js) | [sky.css](assets/sky.css) | d3-celestial (self-hosted, `assets/vendor/`) |
| Planets | [planets.html](planets.html) | [planets.js](assets/planets.js), [planets-cards.js](assets/planets-cards.js), [planet-orbits.js](assets/planet-orbits.js), [comet-orbit.js](assets/comet-orbit.js), [sun-moon.js](assets/sun-moon.js), [sky-astro.js](assets/sky-astro.js), [sky-guide.js](assets/sky-guide.js), [provenance.js](assets/provenance.js) | [planets.css](assets/planets.css) | vendored `planets.json`, `data/bright-stars.json`, `data/planet-facts.json`, `/api/ical`, Spaceflight News API |
| Mercury … Neptune | [mercury.html](mercury.html) … [neptune.html](neptune.html) (one per planet, `<main data-planet>`) | [planets.js](assets/planets.js) (filtered to the planet), [planet-page.js](assets/planet-page.js) (shared), [planet-map.js](assets/planet-map.js) (orbit map), + planet-orbits/sun-moon/sky-astro/comet-orbit/sky-guide/provenance | planets.css + deep-page.css + library.css | `data/planet-facts.json` (incl. `highlights`, `exploration`), `data/missions.json`, `/api/ical`, Spaceflight News API |
| The Moon | [moon.html](moon.html) | [moon-page.js](assets/moon-page.js), + sun-moon/sky-astro/provenance | planets.css + deep-page.css + library.css + [moon.css](assets/moon.css) | `data/moon-facts.json`, `data/missions.json`, Spaceflight News API |
| Telescope 🔒 | [telescope/index.html](telescope/index.html) | [telescope.js](assets/telescope.js), + [sky-astro.js](assets/sky-astro.js), [sky-catalog.js](assets/sky-catalog.js), [sky-hop.js](assets/sky-hop.js) for star-hop | [telescope.css](assets/telescope.css) | local bridge (see `bridge/`) |
| Library | [library.html](library.html) | [library.js](assets/library.js) | [library.css](assets/library.css) | the data files it indexes (see ENGINEERING-SUMMARY) |
| · This Month | [thismonth.html](thismonth.html) | [thismonth.js](assets/thismonth.js), [thismonth-nights.js](assets/thismonth-nights.js), [sun-moon.js](assets/sun-moon.js), [sky-astro.js](assets/sky-astro.js) | library.css | `/api/ical`, `/api/digest` |
| · Messier | [messier.html](messier.html) | [messier.js](assets/messier.js), [messier-tonight.js](assets/messier-tonight.js), [sun-moon.js](assets/sun-moon.js), [sky-astro.js](assets/sky-astro.js) | library.css | `data/messier.json` (incl. J2000 `ra`/`dec`) |
| · Glossary | [glossary.html](glossary.html) | [glossary.js](assets/glossary.js), [glossary-link.js](assets/glossary-link.js) | library.css | `data/glossary.json` |
| · Guides | [guides.html](guides.html) | [guides.js](assets/guides.js) | library.css | — |
| Capture 🔒 | [capture.html](capture.html) | [capture.js](assets/capture.js) | [capture.css](assets/capture.css) + admin.css | upload APIs |
| Admin 🔐 (/admin) | [admin/index.html](admin/index.html) | [admin-page.js](assets/admin-page.js) | [admin-page.css](assets/admin-page.css) + admin.css | `/api/admin/*` (health, run, settings) |
| Add a capture 🔐 (/admin/upload) | [admin/upload.html](admin/upload.html) (absolute asset paths) | [admin.js](assets/admin.js) | [admin.css](assets/admin.css) | storage/upload/delete APIs |
| Sources & Freshness | [sources.html](sources.html) | [sources.js](assets/sources.js) | [sources.css](assets/sources.css) | `data/sources.json`, `/api/freshness`, `data/open-questions.json` |
| Help / Privacy / Terms | `help/privacy/terms.html` | *(static)* | library.css | — |
| 404 | [404.html](404.html) | *(static)* | — | — |
| Eyepiece Tool 🔒 | [telescope/eyepiece-tool.html](telescope/eyepiece-tool.html) | *(self-contained)* | — | — (owner-only since 2026-11-19: behind the /telescope/ gate, embedded in the Telescope console) |

---

## 3. Directory tree

```text
AstroLAB/
├─ *.html                     # one file per public page (see table above)
├─ observatory/index.html     # 🔒 owner-only — gated by a Function
├─ observatory/data.json      # 🔒 seed data, gated with the page
├─ _routes.json               # keeps the root middleware off static assets
├─ .github/workflows/         # scheduled reseeds, curation check, weekly digest, nightly Skywatch scan, site health (404'd, see §6)
├─ telescope/index.html       # 🔒 owner-only — gated by a Function
├─ manifest.json              # PWA manifest (app icons, shortcuts)
├─ sw.js                      # service worker: install eligibility + offline fallback only
├─ offline.html               # shown by sw.js when a page load fails offline
├─ sitemap.xml                # generated — see tools/gen-meta.js
├─ _headers                   # CSP + security headers (static assets only)
├─ robots.txt
├─ wrangler.toml              # Pages project + R2 binding (live + beta bucket)
├─ package.json               # lint, deploy, deploy:beta, prune, beta:data (all via npx — no install)
├─ eslint.config.mjs          # flat config: browser=script, server=module
│
├─ docs/                      # human docs — 404'd by a Function, not served
│   ├─ STRUCTURE.md           # ← this file
│   ├─ EXECUTIVE-SUMMARY.md   # plain-language overview (source of truth)
│   ├─ ENGINEERING-SUMMARY.md # architecture & behaviour (source of truth)
│   ├─ DIRECTION.md           # audience + presentation discussion (open, Mike decides)
│   ├─ CONTENT-PLAN.md        # the content rework: what a finished card holds, and the order
│   ├─ MISSIONS-LIST.md       # the content rework: all 162 missions, which are big, tabs, order
│   ├─ HANDOFF.md             # read first for card work: the credo in Mike's words, where it stands, the next card
│   ├─ CARD-RECIPE.md         # how to finish a card (also read by the dashboard's worker)
│   ├─ bridge.md              # how to run the local telescope bridge
│   ├─ TEST-PLAN.md           # real-hardware test checklist (mount + phone capture)
│   ├─ NOTES.md               # dated session notes (moved here — kept off the public site)
│   ├─ private-features.md    # help.html copy for the owner-only pages, kept for restore
│   ├─ screenshots/           # README images for the GitHub page (docs/ is 404'd, so never served)
│   └─ tools.md               # local dev/ops scripts
│
├─ assets/                    # all page CSS + JS
│   ├─ astro-shell.js         # ← shared: topbar, nav, footer, PWA, site-analytics (every page)
│   ├─ feedback.js / .css     # footer Feedback pop-up + survey, loaded on click by astro-shell
│   ├─ place-picker.js        # 📍 "Your place" pop-up (search / GPS → localStorage astrolab_loc), loaded on click by astro-shell
│   ├─ astro-expand.js        # ← shared: "pop out" overlay for maps/graphics
│   ├─ astro.css              # ← shared: shell layout + brand theme vars
│   ├─ <page>.{js,css}        # per-page modules
│   └─ vendor/                # third-party code copied in, served first-party
│       └─ d3-celestial-0.7.35/  # star chart lib + 9 data files (was jsDelivr)
│
├─ brand/                     # logo kit: favicons, app icons, wordmark, logos
│
├─ data/                      # static datasets (served as-is)
│   ├─ missions.json          # mission catalogue (162 entries) — fetched by Missions
│   ├─ currents-detail.json   # expanded views for big Currents programs, keyed by name
│   ├─ deepsky.json           # /deepsky topics: story, programs (→ Currents), examples (→ Sky chart), sources
│   ├─ supernovae.json        # /supernovae: types, historic events, landmark studies (DOIs), watch links
│   ├─ blackholes.json        # /blackholes: same shape (+ typeLabels), rendered by deep-page.js
│   ├─ frbs.json              # /fast-radio-bursts: same shape
│   ├─ grbs.json              # /gamma-ray-bursts: same shape
│   ├─ magnetars.json         # /magnetars: same shape
│   ├─ sky-objects.json       # Sky-page info cards for non-Messier targets
│   ├─ moon-facts.json        # /moon facts (NASA), features to find (name, selenographic `lon`, line), `checked`
│   ├─ planet-facts.json      # Planets page facts (NASA), flyby mission ids, `checked`, per-planet `highlights` (+ `highlightsChecked`), `exploration` timeline (+ `explorationChecked`)
│   ├─ universe.json          # Our Place in Space stops (facts, links, `checked`)
│   ├─ bright-stars.json      # generated by tools/gen-bright-stars.mjs — named stars < mag 3
│   ├─ sources.json           # /sources table: each section, its source, cadence, reviewed date
│   ├─ open-questions.json    # facts we could not confirm — public on /sources, read by check-curated + digest
│   ├─ astronomy-events.json  # celestial calendar (Record + This Month)
│   ├─ event-media.json       # OK'd photo/video/news links for event cards' 🎞 pop-up (from event-media.mjs)
│   ├─ comets-notable.json    # notable comets: des, tags, one-line "why" (Comets page)
│   ├─ comets-history.json    # 56 historical comets: story, facts, sources, unconfirmed, checked; `page` = has its own page
│   ├─ messier.json           # Messier catalog
│   ├─ glossary.json          # astronomy terms
│   └─ (observatory seed data moved to observatory/data.json — gated)
│
├─ functions/                 # Cloudflare Pages Functions (server-side)
│   ├─ api/
│   │   ├─ launches.js        # LL2 launch-cache reader (R2)
│   │   ├─ launches-seed.js   # token-gated cache seeder (POST)
│   │   ├─ neo.js sbdb.js   # NASA/JPL proxies (Space Weather NEO map; sbdb ?phys=1 → comet sizes)
│   │   ├─ fireball.js      # JPL CNEOS fireball proxy (home "Latest fireball" tile)
│   │   ├─ comets.js        # comet orbits: edge cache → R2 copy → MPC live (Comets, home tile)
│   │   ├─ fireball-seed.js # POST: merge fireballs into R2 archive (token-gated)
│   │   ├─ fireball-archive.js # GET: serve the R2 archive
│   │   ├─ feed-seed.js     # POST: merge what's-new items into R2 (token-gated)
│   │   ├─ feed.js          # GET: serve the what's-new feed
│   │   ├─ skyfall-seed.js  # POST: merge NASA eyewitness-fireball reports into R2 (token-gated)
│   │   ├─ skyfall-archive.js # GET: serve them
│   │   ├─ event-media.js   # GET: event-card pictures/clips via our site (allowlisted hosts only)
│   │   ├─ meteor-seed.js   # POST: merge GMN daily summaries into R2 (token-gated)
│   │   ├─ meteor-archive.js # GET: serve the meteor summaries
│   │   ├─ alert-log.js     # GET/POST: sent-alert memory for email alerts (token-gated)
│   │   ├─ feedback.js      # POST public: footer feedback + survey; GET/DELETE token-gated
│   │   ├─ probes.js        # GET: probe positions now (JPL Horizons → R2 snapshot)
│   │   ├─ probe-paths.js   # GET: one probe's path since launch (?id=)
│   │   ├─ freshness.js     # GET: upload time of each public R2 snapshot (/sources)
│   │   ├─ ical.js            # sky-events calendar reader (R2, upstream fallback)
│   │   ├─ ical-seed.js       # token-gated calendar seeder (POST)
│   │   ├─ digest.js          # tonight's-sky digest reader (R2 only, hides if stale)
│   │   ├─ digest-seed.js     # token-gated digest seeder (POST)
│   │   ├─ captures.js        # Observatory manifest (R2)
│   │   ├─ upload.js update.js delete.js storage.js   # admin (passphrase)
│   │   └─ mpu-create.js mpu-part.js mpu-complete.js  # multipart upload
│   ├─ media/[[path]].js      # streams Observatory media from R2
│   ├─ rss.js                 # GET /rss: What's New (notable items) as RSS 2.0
│   ├─ media/_middleware.js   # gates /media/* behind the unlock cookie
│   ├─ lib/cities.js          # GeoNames city lookup (geolocation)
│   ├─ lib/cors.js            # shared CORS policy for the /api/* proxies
│   ├─ lib/ical.js            # iCal trim/validate + R2 key (ical.js + ical-seed.js)
│   ├─ lib/mpc-comets.js      # parse the MPC CometEls.txt fixed-column format + R2 key (comets.js, tools/refresh-comets.mjs)
│   ├─ lib/digest.js          # digest R2 key + validity check (digest.js + digest-seed.js)
│   ├─ lib/admin-auth.js      # constant-time token checks (7 admin + 11 seed-token routes)
│   ├─ lib/access-auth.js     # Cloudflare Access JWT check + same-Origin check (/admin, /api/admin/*)
│   ├─ lib/settings.js        # /admin settings: defaults, validation, R2 settings/<key>.json
│   ├─ lib/skywatch-review.js # Skywatch review: queue / public / rejected in R2 skywatch/review.json
│   ├─ lib/workflows.js       # the GitHub jobs /admin shows and can start (GH_TOKEN)
│   ├─ admin/_middleware.js   # /admin pages: Access JWT or the 404 page
│   ├─ api/admin/             # _middleware (JWT + Origin), health.js, run.js, settings/[key].js
│   ├─ api/settings.js        # GET a setting for the GitHub jobs (seed token)
│   ├─ api/notice.js          # GET the site notice (public, cached 5 min)
│   ├─ api/skywatch-queue.js  # POST the weekly scan's Skywatch finds (seed token)
│   ├─ api/skywatch-public.js # GET the sightings Mike added (for /skywatch)
│   ├─ api/admin/skywatch.js  # GET the review lists / POST a decision (likely, open, reject)
│   ├─ lib/horizons.js        # probe list + Horizons request + R2 helpers (probes, probe-paths)
│   ├─ lib/fireball-enrich.js # nearest-city columns for fireball rows (fireball.js + seed-fireballs)
│   ├─ _middleware.js         # www→apex 301, 404s root config files (incl. gitignored
│   │                         #   ones — .gitignore does not stop the deploy), gates
│   │                         #   /capture
│   ├─ lib/private-gate.js    # shared unlock logic (pages, /media/*, /api/captures)
│   ├─ lib/_middleware.js     # 404s the served /lib/* path (exif.mjs et al.)
│   ├─ {observatory,telescope}/_middleware.js  # gate the owner-only pages
│   └─ {docs,bridge,tools}/_middleware.js  # 404 these subtrees (hide from public)
│
├─ lib/
│   └─ exif.mjs               # EXIF parser (shared module)
│
├─ bridge/                    # LOCAL telescope bridge — relays mount commands
│   ├─ astrolab-bridge.js     #   (runs on my machine; /bridge/* 404'd by middleware)
│   ├─ start-bridge.cmd       #   double-click starter (Windows)
│   ├─ sky-alerts.js          #   "worth going outside" pings → Home Assistant webhook (Task Scheduler, 30 min)
│   └─ vendor/satellite-js-5.0.0/  # SGP4 for ISS passes (MIT, verbatim copy)
│
└─ tools/                     # LOCAL dev/ops scripts (/tools/* 404'd by middleware)
    ├─ nexlab-watch.js
    ├─ check-links.js         # link-liveness sweep over every dataset/page (§6)
    ├─ check-csp.mjs          # verifies _headers CSP against what pages load
    ├─ check-currency.js      # is anything shown as "current" actually stale?
    ├─ seed-launches.js       # rebuild the launch cache from a non-throttled IP
    ├─ seed-ical.js           # rebuild the sky calendar from an un-challenged IP
    ├─ seed-fireballs.mjs     # JPL fireball history + nearest city → /api/fireball-seed
    ├─ seed-skyfalls.mjs      # NASA Skyfalls eyewitness reports → /api/skyfall-seed
    ├─ seed-meteors.mjs       # GMN daily summaries → /api/meteor-seed
    ├─ build-feed.mjs         # What's New items → /api/feed-seed (rules in feed-rules.json)
    ├─ health.mjs             # 6-hourly site health (+ health-cloudflare.mjs, feedback-mail.mjs)
    ├─ alerts.mjs             # owner alerts + weekly digest (rules: the /admin setting via settings-client.mjs; mail via mail.mjs)
    ├─ settings-client.mjs    # a /admin setting for the GitHub jobs, falling back to the built-in default
    ├─ test-admin.mjs         # npm test: Access gate, every settings write path, run now
    ├─ milestones.mjs news-vs-pages.mjs event-media.mjs check-curated.js  # curation helpers (§5)
    ├─ build-digest.js        # tonight's-sky blurb: ai-engine, best-effort, always falls back
    ├─ gen-meta.js            # OG/Twitter/canonical tags + sitemap.xml
    ├─ gen-bright-stars.mjs   # writes data/bright-stars.json from the vendored star catalogue
    ├─ make-og-image.js       # renders og-card.html -> brand/astrolab-og.png
    ├─ og-card.html           # source for the 1200x630 share card
    ├─ shot.js                # screenshot a URL at a real device viewport
    ├─ test-security.mjs      # unit tests for lib/cors.js + lib/admin-auth.js
    ├─ beta-copy-data.mjs     # copy live's seeded R2 data into astrolab-beta (npm run beta:data)
    ├─ prune-deploys.mjs      # delete old Pages deployment copies (dry run unless --yes; --check exits 1 if any left)
    ├─ workflow-fresh.mjs     # exit 0 if a GitHub workflow succeeded within N days (MAINTENANCE.md `run:` checks)
    ├─ digest-fresh.mjs       # exit 0 if the live Sky-tonight digest came from the ai-engine within N days (`run:` check)
    ├─ deploy-tools-fresh.mjs # exit 0 if the wrangler `npm run deploy` runs is the newest release (`run:` check)
    ├─ beta-shot.mjs          # phone, tablet + desktop screenshots of a beta page, and its script errors
    ├─ merge-missions.js      # SUPERSEDED (targeted the old JS catalogue format)
    ├─ factcheck/             # mission-catalogue verification pipeline (see §6)
    │   ├─ layer0-checks.js       # deterministic self-consistency — no model
    │   ├─ layer1-extract.js      # prose → atomic claims (Ollama, local)
    │   ├─ layer2-contradictions.js # figure disagreements (embeddings, local)
    │   ├─ layer3-rank.js         # rank claims by risk before spending anything
    │   ├─ layer3-provenance.js   # claim vs. source sentence, qualifier loss
    │   └─ out/                   # claims.jsonl, verdicts.jsonl, embeddings cache
    └─ hooks/pre-commit       # warns when code changes w/o a docs/ update
```

Root config also includes `.gitattributes` (forces LF on `tools/hooks/*` so the
hook runs under Git for Windows), `README.md` (the public GitHub front page: what it is, screenshots, how to run), `LICENSE` (MIT, code only), `CLAUDE.md` (working rules), `STATUS.md`
(this project's own health/next line, collected by the Projects Dashboard sync) and
`MAINTENANCE.md` (recurring checks and dependencies, shown on the dashboard's Maintenance tab) and
`COMMANDS.md` (the commands the dashboard's >_ button lists). The dashboard's sync also drops
`REQUESTS.md` and `SUGGESTED.md` here (kept out of git). All of them are 404'd on the live site — see below.

> **Not publicly served:** `wrangler pages deploy .` uploads the whole root and
> Pages serves every static file (dotfiles included), and `_redirects` can't
> 404 a file that exists. So a tiny `_middleware.js` Function in
> `functions/{docs,bridge,tools,lib}/` returns 404 for those subtrees —
> Functions run before static serving, so the docs and local-only bridge/tools
> code stay in the repo but are unreachable on the live site.
>
> That trick needs a *directory*. Root-level files (`README.md`, `CLAUDE.md`, `STATUS.md`, `MAINTENANCE.md`, `COMMANDS.md`,
> the sync-written `REQUESTS.md` and `SUGGESTED.md`,
> the git-ignored `TODO.md` and `YOUR-TURN.md`,
> `package.json`, `eslint.config.mjs`, `wrangler.toml`, `.gitignore`,
> `.gitattributes`) are handled by `functions/_middleware.js`, which 404s a
> deny-list. That same middleware 301s `www.astrolaboratory.net` to the apex —
> Pages' `_redirects` cannot match on hostname, and this Function is already
> running once per page view. `_routes.json` keeps that middleware off `/assets/*`, `/brand/*`
> and `/data/*`, so it costs roughly one Function invocation per page view
> rather than one per asset.
>
> Whole trees that ship with the upload but must not be served — `.github/`,
> `.vscode/`, `.claude/` — are matched by prefix in that same middleware, since
> a dotted directory cannot have a `functions/` counterpart.
>
> **`.assetsignore` does not work here** — it was tried first; Pages ignored it
> and served both the listed files and the ignore file itself.
>
> Observatory's seed data lives at `observatory/data.json`, *inside* the gated
> directory, not `data/`. At the old path it was public, which handed anyone
> the contents of a page that is otherwise hidden.

---

## 4. Server-side surface (Pages Functions)

| Route | Method | Auth | Purpose |
| ----- | ------ | ---- | ------- |
| `/api/launches` | GET | — | Read upcoming/recent launches from R2 cache |
| `/api/launches-seed` | POST | `x-seed-token` | Rebuild the launch cache (bypasses LL2 rate limit) |
| `/api/neo` `/api/sbdb` | GET | — | NASA/JPL proxies for the Space Weather near-Earth-object map |
| `/api/fireball` | GET | — | JPL CNEOS fireball/bolide proxy (home "Latest fireball" tile) |
| `/api/probe-paths` | GET | — | One probe's path round the Sun since launch (`?id=`), JPL Horizons, R2 `cache/probe-path/<id>.json`, rebuilt daily |
| `/api/probes` | GET | — | Deep-space probe positions from JPL Horizons, R2 snapshot (`cache/probes.json`) rebuilt every 6 h |
| `/api/fireball-archive` | GET | — | Full CNEOS history from R2 (`history/fireballs.json`) |
| `/api/feed` | GET | — | What's-new items from R2 (`history/feed.json`) |
| `/api/freshness` | GET | — | Upload time of each public R2 snapshot (head only, no bodies) for the /sources table |
| `/api/feed-seed` | POST | seed/admin token | Merge feed items (by id), apply the hide-list |
| `/rss` | GET | — | Same feed as RSS 2.0, `sig >= 2` only, newest 50 (`functions/rss.js`) |
| `/api/alert-log` | GET, POST | `x-seed-token` | Sent-alert memory for email alerts (R2 `history/alerts-sent.json`) |
| `/api/feedback` | POST / GET, DELETE | public / `x-seed-token` | Footer feedback + survey (R2 `feedback/new/<id>.json`), forwarded and deleted by `tools/health.mjs` |
| `/api/skyfall-archive` | GET | — | NASA Meteoroid Environment Office eyewitness-fireball reports from R2 (`history/skyfalls.json`); `?latest=1` → newest only (`history/skyfalls-latest.json`, home tile) |
| `/api/skyfall-seed` | POST | `x-seed-token` | Merge-by-id Skyfalls reports, called by the seed workflow |
| `/api/event-media?u=` | GET | — | Proxy for the 🎞 pop-up's media: NASA Skyfalls stills/clips, YouTube thumbnails, `img`s in `data/event-media.json`; anything else 404. Pictures edge-cached 7 days; clips streamed with `Range` |
| `/api/meteor-archive` | GET | — | Nightly Global Meteor Network summaries from R2 (`history/meteors.json`) |
| `/api/meteor-seed` | POST | `x-seed-token` | Merge-by-date meteor summaries, called by the seed workflow |
| `/api/fireball-seed` | POST | `x-seed-token` | Merge-only archive update, called by the seed workflow |
| `/api/ical` | GET | — | Annual celestial-event calendar, read from R2 (falls back to upstream) |
| `/api/ical-seed` | POST | `x-seed-token` | Rebuild the sky calendar (bypasses in-the-sky.org's bot challenge) |
| `/api/digest` | GET | — | Tonight's-sky blurb, read from R2 (`null` if missing or >36h stale) |
| `/api/digest-seed` | POST | `x-seed-token` | Publish tonight's digest, built by `tools/build-digest.js` |
| `/api/captures` | GET | `PRIVATE_KEY` cookie | Observatory media manifest |
| `/media/*` | GET | `PRIVATE_KEY` cookie | Stream a media object from R2 |
| `/api/upload` `/api/update` `/api/delete` `/api/storage` | POST/GET | passphrase | Observatory admin |
| `/api/mpu-create` `/api/mpu-part` `/api/mpu-complete` | POST/PUT | passphrase | Large-file multipart upload |
| `/observatory/` `/telescope/` `/capture` | GET | `PRIVATE_KEY` cookie | Owner-only pages — 404 unless unlocked |
| `/admin` `/admin/upload` | GET | Cloudflare Access (+ JWT check) | Owner admin page and capture uploader — the 404 page without a valid Access JWT |
| `/api/admin/health` | GET | Access | Snapshot ages, health job's open problems, latest job runs (GH_TOKEN), open questions |
| `/api/admin/run` | POST `{file}` | Access + same Origin | Start a listed GitHub job (workflow_dispatch); 409 without GH_TOKEN (beta) |
| `/api/admin/settings/<key>` | GET / PUT / DELETE | Access (+ same Origin for writes) | `alerts`, `notice`: read, save a validated value, back to default |
| `/api/settings?key=` | GET | `x-seed-token` | Effective setting for the GitHub jobs |
| `/api/notice` | GET | — | Site notice `{on, text, level}` for astro-shell.js |
| `/api/skywatch-queue` | POST | `x-seed-token` (SEED or ADMIN) | Weekly digest queues Skywatch finds `{finds:[{url,title,site,date}]}`; skips anything queued, shown or rejected |
| `/api/skywatch-public` | GET | — | Sightings Mike added: `[{url,title,site,date,where,note,suspect}]` |
| `/api/admin/skywatch` | GET / POST | Access (+ same Origin) | Review lists; POST `{id, action: likely/open/reject, where, note, suspect}` |

The whole owner-only surface sits behind one cookie: the four pages, the
manifest, and the media files. Gating only the pages left `/api/captures`
listing every capture and `/media/*` serving every file to anyone who asked —
see the header comment in `functions/lib/private-gate.js`.

**Bindings:** `MEDIA` (R2 bucket `astrolab`). Secrets are set in the Pages
dashboard / `wrangler` (e.g. upload passphrase, `SEED_TOKEN`/`ADMIN_TOKEN`,
`PRIVATE_KEY`, optional `LL2_TOKEN`).

---

## 5. Conventions

- **Shared shell:** never hand-roll a topbar/footer — `astro-shell.js` injects
  them and highlights the current tab via the page's `key`.
- **One script per page:** page logic lives in `assets/<page>.js` as an IIFE;
  shared helpers are the exception, not the rule.
- **Library sub-pages** share `library.css`.
- **Pop-up cards** are one component site-wide: `assets/astro-modal.js` →
  `AstroModal.open({ icon, title, sub, facts, body, actions, onClose })`, a native
  `<dialog>` styled by `.am-*` in `astro.css` (centred card; bottom sheet under 560px).
  Any card that has more to say opens one — never a page-local modal. Cards stay real
  links where they have a destination, and a plain click opens the pop-up instead, so
  middle-click and no-JS still work. In use on: home (headlines, events, calendar days),
  Launches (cards, Next-up Details, week chips), This Month (targets, events, nights),
  Messier, Comets. Pages still to get it do so in their rework.
- **Glossary terms link themselves site-wide.** `astro-shell.js` adds `glossary-link.js`
  (and `astro-modal.js` if a page lacks it) to every page; it underlines the first mention
  of each term in every section of `<main>` (each `main > *` child keeps its own set),
  in content a page draws later (a `MutationObserver` on `main`, debounced) and in every
  pop-up (`astro-modal:open` event). Italic + dotted underline; a mouse hover shows a hint
  (`.gl-tip`) with in-site and official links and *Full definition* (opens the pop-up in place); a tap opens the term's pop-up, stacked over any open pop-up (`AstroModal.open({stack})`).
  It skips anything interactive or framing (`SKIP` in the file) — but **not**
  `tabindex="-1"`, which every page's `<main>` carries as the skip-link target; matching
  `[tabindex]` there silently linked nothing anywhere. New terms go in `data/glossary.json`; how a term is
  written in running text, or that it must never auto-link (everyday words like "seeing"),
  goes in `ALIASES` in `glossary-link.js`.
- **Dates and times shown are US style, always with an explicit `"en-US"`** (Dec 22, 2026 · 7:24 PM): never `undefined` (follows the visitor's device, so a European browser got day-first dates) or `"en-GB"` (was the Sky chart's 24-hour clock until 2026-12-22). Use `hour: "numeric"`, not `"2-digit"` (no 07:24 PM). Stored dates and the countdown timers stay as they are.
- **`astro.css` is versioned** (`?v=` on every page) like `sky.css`: bump it on every
  edit, or returning visitors run new pages against a stale stylesheet for up to 4 h.
- **About sections** are one format site-wide: `<section class="page-note"><h2>About …</h2><p>…</p>…</section>`
  at the bottom of the page, styled in `astro.css` as a full-width card with a header
  bar and its paragraphs in columns. Open a paragraph with `<b>Lead.</b>` to give it a
  small heading. Never restyle it per page; every page that gains an About uses this.
- **Deep links into a page** (what the Library search links to): `/messier#m42`,
  `/mission?id=<id>` (old `/missions#<id>` forwards there), `/guides#<details id>`, `/glossary?q=<term>`, `/sky?find=<name>`
  (also `?ra=&dec=&name=`, and `?t=<ISO time>` to set the chart's moment). A `#id` naming a `<details>` (or a block holding one) is
  opened, scrolled to and flashed by `AstroShell.openHash()` in `astro-shell.js`;
  pages that render their list late call it again once the list exists (Missions does).
- **Pages in a subdirectory must use absolute asset paths** (`/assets/…`, not
  `assets/…`). Observatory and Telescope live one level down, where a relative
  path would resolve to `/observatory/assets/…` and 404. This applies to
  `fetch()` calls in their JS too.
- **Link to other AstroLAB pages without the `.html`** — `/messier`, not
  `messier.html`. Pages 308s the extensioned form to the clean one, which the
  sitemap and canonical tags already use, so the old style made Googlebot crawl
  a redirect on every link; Search Console flagged it as "Page with redirect" in
  August 2026. Use an absolute path (`/help`) so the link also works from
  `/observatory/` and `/telescope/`.
- **A JS-rendered page needs standing prose in the HTML.** Pages whose content
  arrives by `fetch` served barely 30 words to a crawler, which reads as thin
  content. `/glossary`, `/messier`, `/launches`, `/missions` and `/sky` each end
  with a `<section class="page-note">` — a heading and a paragraph or two of real
  background, styled once by `.page-note` in `astro.css`. Give any new data-driven
  page the same, and write it for a reader, not a crawler.
- **`bridge/` and `tools/`** run locally and are *not* part of the deployed
  site (they're listed here for completeness).
- **Lint before committing JS:** `npm run lint` (config in
  [eslint.config.mjs](eslint.config.mjs)) flags unused vars / dead code.
- **Share metadata is generated, not hand-edited.** The block between
  `<!-- share:start -->` and `<!-- share:end -->` in each page comes from
  `node tools/gen-meta.js`; edits there are overwritten. Change a page's
  `<title>` or `<meta name="description">` and re-run.
- **Moving to a custom domain** is two edits and one command: `SITE` at the top
  of `tools/gen-meta.js`, the `Sitemap:` line in `robots.txt`, then
  `node tools/gen-meta.js`. Nothing else hard-codes the origin — the CORS check
  matches the request's own origin, so it needs no change.
- **Before deploying, run the three checks** — none need a network service
  beyond the link sweep, and each has caught a real bug:
  `node tools/check-csp.mjs` (a new third-party resource that CSP would block),
  `node tools/test-security.mjs` (CORS + admin-token logic),
  `node tools/check-links.js` (dead and lossy outbound links — also runs weekly in the "Curation check" workflow, with one retry),
  `node tools/check-currency.js` (stale feeds and expired dataset entries),
  `node tools/check-curated.js` (hand-curated files untouched for 30 days, or
  sentences still looking ahead to a past date — a bare year can clear a sentence,
  as in "expected in early 2027", but never flags one — plus every `open` entry in
  `data/open-questions.json` (listed, and repeated in the weekly digest; fails only
  after 60 days unresolved) — runs weekly as the "Curation check" workflow and
  emails on failure),
  `node tools/alerts.mjs instant|weekly` (owner alerts + weekly digest as GitHub
  issues; thresholds are the Email alert rules on `/admin`),
  `node tools/health.mjs [--dry-run]` (site up, beta gated, private paths 404,
  workflows not failing twice, cert/domain expiry, a scheduled mission milestone gone by — the 6-hourly "Site health"
  workflow; email via the shared `tools/mail.mjs`; also forwards visitor feedback via `tools/feedback-mail.mjs`),
  `node tools/news-vs-pages.mjs [--days 7]` (this week’s headlines that name a
  Missions/Currents entry — the digest’s “In the news” section; run it at the
  start of a curation pass; reads the Spaceflight News API plus ESA's and NASA's own RSS),
  `node tools/event-media.mjs [--days 7]` (the same headlines matched to event
  cards — fireballs, launches, sky events, impacts — plus YouTube search when `YOUTUBE_KEY` is set — the digest’s “🎞 Media” section;
  OK'd links go in `data/event-media.json`),
  `node tools/milestones.mjs` (scheduled mission milestones in `data/missions.json`
  that have passed or are coming up — read by `health.mjs` and the weekly digest).
  Add `node tools/gen-meta.js --check` when pages changed — it exits non-zero
  if the share tags or sitemap are stale.
- **Check mobile with `tools/shot.js`, not `chrome --screenshot`.** Plain
  `--window-size=390,844` crops a *desktop-width* render, which looks exactly
  like broken mobile CSS; and headless never applies `:focus` unless focus
  emulation is on, which makes a working skip link look dead. Both cost real
  debugging time here. `shot.js` sets device metrics and focus emulation, and
  prints viewport vs document width so overflow is obvious.
- **Dates in `data/missions.json` are UTC.** Several launches and landings fall
  on a different local date — Falcon 9's first landing was the evening of 21 Dec
  2015 in Florida, 22 Dec UTC — and the catalogue uses the UTC day throughout.
  `missions.html` states this on the page so the odd-looking dates read as
  deliberate. When adding a mission, convert before entering the date.
- **Docs are source of truth:** update the summaries in this `docs/` folder in
  the same commit as any major change (rule in [`/CLAUDE.md`](../CLAUDE.md)). A
  `tools/hooks/pre-commit` hook warns if code is committed without a doc update —
  install once with `git config core.hooksPath tools/hooks`.

## 6. Fact-check pipeline (`tools/factcheck/`)

Local-first verification of the 115-mission catalogue, ordered so everything
decidable for free is decided before anything costs tokens. Layers 0–2 run
entirely on localhost via Ollama; only the Layer 3 verification spends anything.

| Layer | Does | Cost |
| --- | --- | --- |
| 0 | Self-consistency: crew counts vs crew list, launch stat vs `when`, link shape, placeholder text | free |
| 1 | Prose → atomic claims, each naming its mission (`out/claims.jsonl`) | free, local |
| 2 | Near-identical claims with disagreeing figures (`out/embeddings.json` cache) | free, local |
| 3 | `layer3-rank.js` scores claims by risk; `layer3-provenance.js` pairs each claim with its source sentence; verification itself is manual/web (`out/verdicts.jsonl`) | tokens |

### Link sweep — `node tools/check-links.js`

Separate from the layers above and worth running before any deploy: scans every
`data/*.json`, `assets/*.js`, and root `*.html` for outbound URLs and reports
four buckets. Exit code is non-zero if anything is dead, so CI could gate on it.

- **dead** — 4xx, or a hostname that no longer resolves (DNS).
- **lossy** — 200, but the redirect landed somewhere generic. *This is the
  bucket that matters*: NASA retired the NSSDCA master catalogue, so nine deep
  links returned 200 while dropping the visitor on an index page. A plain link
  checker calls those healthy.
- **inconclusive** — 403/429 (bot walls, e.g. timeanddate.com), 400 (API
  bases called without parameters), 5xx, and timeouts/refused connections.
  The last two were "dead" until 2026-11-23, when the weekly run failed on four
  sites (pku.edu.cn, hawaii.edu, gov.br, heavens-above) that turn away GitHub's
  datacenter IPs but load fine from home. Never auto-"fix" these.
- **redirected** — moved but intact; adopt the target when convenient.

Known and deliberate: `helioviewer.org` redirects to an internal NASA hostname
(their infrastructure, not ours) and stays as the canonical link.

Two rules learned the hard way, both documented in the scripts:

- **Never verify a claim without reading the sentence it came from.** Layer 1
  paraphrases, and a paraphrase can drop the qualifier that made the original
  true. One claim read "first spacecraft to carry six people" (false — STS-9,
  1983) from a source saying "most people aboard a single *commercial*
  spacecraft" (true). "Correcting" the data there would have introduced an error.
- **A clean result is a reason to check the checker.** Layer 0's first date rule
  produced 32 false positives; Layer 2's first zero was measuring malformed
  claims. Both looked like good news.
