# AstroLAB — Executive Summary

> **Source-of-truth doc.** Plain-language overview of *what AstroLAB is and what
> each part does*. For *how it's built*, see [ENGINEERING-SUMMARY.md](ENGINEERING-SUMMARY.md);
> for the file map, see [STRUCTURE.md](STRUCTURE.md). Keep this current — see the
> update rule in [`/CLAUDE.md`](../CLAUDE.md).

## What it is

AstroLAB is a **personal astronomy dashboard and observatory journal** — one
private site that answers "what's happening in the sky and in space right now,
what can I see tonight, and what have I captured through my own telescope." It
pulls live data from public space agencies and pairs it with a growing gallery
of the owner's own astrophotography.

- **Audience:** one person (the owner) — a hobbyist astronomer. It's tuned for
  personal use, not a public product.
- **Promise:** open it any night and get a clear picture of current space
  conditions, upcoming events, and a home for everything captured through the scope.
- **Where it lives:** a fast static website on Cloudflare (no app to install;
  works on phone and desktop, installable as a PWA).

## The three pillars

1. **The wider cosmos (live feeds)** — real-time conditions and events from
   official sources: solar/space weather, near-Earth objects, active missions,
   rocket launches, and the world's major research programs.
2. **My observatory (personal tools)** — plan and record personal observing:
   a star map, a telescope console, and a gallery of captured images.
3. **The library (reference)** — the month's celestial calendar, the Messier
   catalog, a glossary, and how-to guides.

## What each section does (in plain terms)

**Your place, from anywhere.** A 📍 chip at the right of the top bar shows the
place the site works from (or "Set place"). Tap it on any page — or any "set your
place" link — to search for a town or use the phone's location; the page reloads
with rise/set times, darkness and clouds for that place. It is kept on the device only.

| Section | What it gives the owner |
| ------- | ----------------------- |
| **The Record** (home) | Tonight-and-beyond snapshot. Six "Right now" tiles up top — countdown to the next launch, aurora odds, the Moon, tonight's darkness and clouds (once you've set your place on The Sky), the latest fireball (from either NASA source, whichever is newer) and this week's closest asteroid, plus a wide comet tile (the brightest comet visible now, or the next one due) — each opening the page with the full story; then What's New, space headlines and the month's celestial calendar, with a **Show** menu to pick which kinds of event it lists (Moon, planets, meteor showers, eclipses, comets, deep sky). |
| **Space Weather** | Opens with *What it means tonight* — aurora odds for your place, any storm, whether radio/GPS/satellites are affected, the closest asteroid — then the details; every reading, scale, region, alert and asteroid opens a plain-words pop-up. Current Sun activity — storm scales, a live rotatable solar disk, a recent-activity time-lapse, flare watch, and an aurora outlook (polar maps + Arctic cams) telling you if auroras are likely. It also tracks **near-Earth objects**: a top-down map of asteroids passing close by, where clicking one (in the list or on the map) traces its orbit and marks where it is now and where it comes closest to Earth. A 🌙 button swaps that solar-system view for an Earth-centred close-up of the traced pass — Earth in the middle, the Moon's orbit drawn as a dashed ring, so you can see at a glance whether an asteroid passes inside or well outside the Moon's distance; press it again to go back. |
| **Fireballs & Meteors** | Every fireball NASA/JPL has logged since 1988 on a world map, with a yearly chart, a sortable log and the next meteor-shower peaks — plus nightly counts of the thousands of fainter everyday meteors seen by a hobbyist camera network. The site keeps its own archive, which grows daily. A **Fireballs people saw** section lists NASA's own write-ups of the bright fireballs that drew many eyewitness reports — the ones that make the local news, which the government-sensor archive mostly misses — filterable by date (quick ranges or custom dates) and by region or distance from your saved place — each card's 🎞 button pops up a short account with links to witness reports, photos and video (American Meteor Society), NASA's report and news coverage — and marks them on the map in green; a new one also shows in What's New and emails the owner. An optional "Faint meteors" switch adds the biggest camera-tracked meteor of each night to the map. The map and the nightly chart each have a full-screen button (landscape on phones). |
| **What's New** | A strip on the home page and a full page at `/new` listing what is new — fresh fireballs, launches, mission status changes, busy meteor nights, new pages — filterable by Today / This week / Notable. Items appear automatically by rule; the owner can hide one. The notable items are also an **RSS feed** at `/rss`, so visitors can follow along in a feed reader without signing up for anything. |
| **Skywatch** | "What did I see?" — the usual suspects behind odd lights in the sky (satellite trains, the ISS, planets, launch plumes, re-entries, drones), filterable by how long it lasted, plus what official investigators have actually concluded about UAP (AARO, France's GEIPAN, NASA, and released presidential records such as the George W. Bush Library's 2026 UAP collection), a short list of official programs worldwide, and "Cases on the record": AARO's released unresolved-case videos, each with AARO's own note, played from DVIDS only after a tap; and "Seen by the public": sightings people filmed, found by the weekly scan and added only after Mike reviews each on /admin, each tagged Unverified or "Likely explained: <suspect>". Unexplained cases are treated as open research questions — labeled explained, unexplained or unverified, with no leap to aliens and no waving away. The public sightings come first; the other three sections fold away and open with a tap. Still no map or database of citizen reports. |
| **Impacts** | The history of things that have struck Earth — major meteorites, impact craters, airbursts, and the fast-growing list of asteroids spotted before they hit — plus every fireball from both NASA sources (government sensors worldwide, and the North American ones people saw), newest first. Both lists filter by date (quick ranges or custom) and by region or distance from your saved place. |
| **Missions** | Browse 162 missions by agency, destination, decade, status or crewed/robotic, or search them; each has its own page (`/mission?id=…`) with its full story, replays, launch trackers and live probe positions. A story-driven catalogue of milestone space missions — crewed and uncrewed, historic and ongoing — grouped by NASA, international agencies, or commercial operators, each expandable into its full story. Finished missions open with a **mission recap** — a tap-through timeline of the flight and its headline numbers. 26 of the Moon flights in the catalogue — Apollo, Artemis, and the robotic landers, orbiters and impactors — also get a **flight replay**: an Earth–Moon drawing with the spacecraft moving along its path, a mission clock, and the event it has reached (drag the slider or press Replay). Missions with launches still to come (Artemis III, Starship, Tiangong crews, Electron, New Glenn) open with a **live launch tracker**: the next launch with a countdown, the rest of the manifest, and how the last one went. Twenty-three active spacecraft (the Voyagers, New Horizons, Parker, JWST, Roman, Euclid, Hera, Solar Orbiter, SOHO, IMAP, the Mars fleet and others) show **where they are now**: distance from Earth and the Sun, how long a radio signal takes to reach them, and their mission day — plus a **journey map**: their real path round the Sun since launch, with flybys and arrivals marked at their dates and a stepped replay. Each card says when it was last checked and against which source; recently changed ones carry an "Updated" tag for 30 days. |
| **Comets** | The comets in the sky right now — predicted brightness, what you need to see each (eye, binoculars, telescope), whether it is an evening or morning object and when it is highest tonight from your place, with *Find in the sky* — plus a top-down orbit map of the inner solar system and the comets reaching the Sun in the next year; a tap-to-enlarge map of whole journeys with speed, size and make-up; **Notable comets** (Halley, Swift-Tuttle, the meteor-shower parents, spacecraft targets, and the three interstellar visitors including ʻOumuamua, which is not a comet); **Close to Earth**, every comet pass within 0.1 AU from 1900 to 2100; and **Historical comets** — 56 researched and fact-checked entries from Halley to 3I/ATLAS, filterable by kind, each with its story, facts, what study found, sources and what could not be confirmed. Twelve of the most famous (Halley, Hale-Bopp, Shoemaker-Levy 9, Rosetta's 67P, NEOWISE, ʻOumuamua, 3I/ATLAS, …) open their own page, which adds where that comet is now — distance, speed, predicted brightness, tonight from your place, a small orbit map when it is near — and *Find in the sky*. Brightness is labelled a prediction. |
| **The Frontier** (`/frontier`, under Missions) | Who is building what on the Moon and in space: one card per country (US, China, India, Japan, Europe, Russia, others) and per company (SpaceX, Blue Origin, Intuitive Machines, Firefly, Astrobotic, ispace, …) for the Moon, then space stations (ISS, Tiangong, India, Russia, the commercial stations) and Mars & beyond. Each plan is tagged Done / Now / Planned / Unconfirmed and each card links its official source. Linked from Missions and the Moon page. |
| **Launches** | A *Next up* card with a live countdown to the second, the rocket photo, what its status means and a Watch button; a compact *This week* agenda — a row per busy day, a chip per launch; then upcoming and recent launches with site, operator, agency and purpose, each card counting down live — always fast because it's served from a cache. |
| **Sources & Freshness** | Where every section gets its data, how often it refreshes and when it last did (live), how hand-written sections are checked, and a public list of the facts we haven’t been able to confirm yet. |
| **Deep Sky** | The strangest things out there, in plain language — black holes, pulsars, magnetars, white dwarfs, quasars, gamma-ray and fast radio bursts, supernovae, gravitational waves, dark matter, dark energy and extreme exoplanets. Each opens into what it is, how it was discovered, key numbers, which observatories are working on it now (linked to Currents), examples with what it takes to see them (linked to the Sky chart), what isn't confirmed yet, and sources. |
| **Black holes** | A full page under Deep Sky, reached from its Black holes card: the three sizes (stellar, intermediate, supermassive), fifteen famous black holes from Cygnus X-1 and Sagittarius A* to Gaia's 2026 record-holders, filterable by our galaxy or others, twenty landmark studies from Oppenheimer & Snyder (1939) to Euclid's most distant quasar (2026), and links to follow new discoveries. |
| **Fast radio bursts** | A full page under Deep Sky: the three kinds (one-offs, repeaters, the burst from a magnetar in our own galaxy), nine famous bursts from the 2007 Lorimer burst to 2025's brightest, and fifteen landmark studies, each linked to the paper. |
| **Gamma-ray bursts** | A full page under Deep Sky: long bursts, short bursts and the oddballs, thirteen famous bursts from the 1967 Vela flash to the BOAT and 2025's day-long repeater, and sixteen landmark studies, each linked to the paper. |
| **Magnetars** | A full page under Deep Sky: soft gamma repeaters, anomalous X-ray pulsars and radio-loud magnetars, eight famous ones from the 1979 flash to giant flares in other galaxies, and fifteen landmark studies, each linked to the paper. |
| **Supernovae** | A full page under Deep Sky (its card there links to it; it is no longer in the top nav). Exploding stars in plain language: the two ways a star blows up (and why a nova isn't one), fifteen famous supernovae from SN 185 and the Crab to SN 1987A and SN 2023ixf — filterable by our galaxy or others — and seventeen landmark studies from Baade & Zwicky (1934) to JWST's neutron star in SN 1987A (2024), each linked to the paper and filterable by topic (dark energy, neutrinos, elements, light echoes…). Ends with where to catch the next one. |
| **Our Place in Space** | A zoom-out journey in thirteen stops, from the Moon to the edge of the observable universe — the Sun, the rocky and giant planets, the asteroid and Kuiper belts, Voyager in interstellar space, the Oort Cloud, the nearest stars, the Milky Way, Andromeda, the cosmic web. Each stop gives its distance (with how long light takes), a few checked facts with their source, and links to the pages here that go deeper; a sticky ruler shows how far out you are. |
| **Currents** | A curated directory of the world's ongoing astronomical research programs and instruments, filterable by theme and status. The thirteen biggest observatories (Webb, Hubble, Rubin, Gaia, …) each have their own page: what it is, its story so far, key numbers, sources and the latest headlines naming it. |
| **Observatory** 🔒 | The owner's own captured images — a browsable gallery with a private upload flow (`/admin/upload`). |
| **Admin** 🔐 | The owner's control page at `/admin`, behind a Cloudflare sign-in: whether the site and its data are healthy and fresh, the scheduled jobs with a "run now", open curation questions, the Skywatch review queue (sightings people filmed: likely explained, unverified, or not real), and two settings — the email alert rules and a one-line site notice. |
| **The Sky** | An interactive star chart for the owner's place and time. Point at anything for its name; tap it to learn what it is, where it is now, when it rises and sets, what it looks like by eye, binoculars and telescope, and the best time of year — and *How to find it* walks you there hop by hop from a bright star; search or *Jump to* planets, bright stars, all 88 constellations (each with its brightest stars), galaxies, nebulae and clusters — every jump frames the object closely with its neighbours in view. Beside the chart: the Moon's real phase, how dark it is, the cloud forecast for the chosen hour, and **Tonight** — planets up in darkness, the best deep-sky objects and the next few nights' events. Full screen adds a bigger chart, a mouse-over readout, night-vision red, a time-lapse and layer toggles. Works on phones, including turned sideways. |
| **Planets** | Mercury to Neptune tonight from the owner's place — when each is up and where, how bright, its phase and size, the nearest bright star to find it by, and a tap into the Sky chart at its best moment. Below: the planet events of the next 60 days (oppositions, elongations, conjunctions, the Moon passing by), each with a line on why it matters, and a card per planet that opens its own full page (/mars, /jupiter, …): that planet tonight with a small map of the solar system showing where it and Earth are in their orbits today (and how long its light takes to reach us), its events for the next year beside it, NASA facts and highlights (Olympus Mons, the Great Red Spot, Saturn's hexagon…), what you'll see by eye, binoculars and telescope, an *Exploration so far* timeline (every visit from the first flyby on, with what each one found, linked to its mission page), the spacecraft there now and before, and the latest headlines naming it. Major planet events also appear in the What's New feed and the owner's Home Assistant pings. **The Moon** has its own page too (/moon, also where the home page's Moon tile goes): tonight's phase and when it rises and sets, the month's quarters, NASA facts, fourteen seas and craters to find with binoculars — the ones on the day/night line tonight marked as best now — the spacecraft there, coming and before, and the latest headlines. |
| **Telescope** 🔒 | A control console that talks to the owner's physical mount (via a small program running on their own computer). *Star-hop there* lists a route from a bright star to the chosen target — directions by eye or finder, and a GoTo on every step so the mount walks you there and a drifting alignment shows up early. Alongside it, a small sky-alerts script on that computer pings the owner's Home Assistant when it's worth going outside: aurora, clear skies, a bright ISS pass, or a major sky event. |
| **Library** | One search box across everything you can look up on the site — 110 deep-sky objects, constellations, planets, 162 missions, sky events, guides, glossary terms, Skywatch lookalikes — with each result opening the exact item; below it, the same index browsed by type. Messier entries show whether each object is up tonight from your place and open it on the Sky chart. Glossary is an A–Z list whose terms pop up their definitions — and those terms are linked (in italics) at their first mention in every section of every page: hover for a quick hint, tap for the full definition with links to more on the site and the official source. The Library also lists where every section's data comes from. Guides are cards that open into a reading view. Reference hub → This Month (a 30-night *best nights* planner for your saved place — how long each night is truly dark with the Moon down, best nights highlighted, tap one to see that sky — then the month's calendar, plus a short daily "Tonight" blurb written by an AI helper when it's reachable), Messier catalog, Glossary, Guides. |

🔒 **Observatory and Telescope are owner-only**, along with the eyepiece
capture page (/capture). They don't appear in the navigation and return a normal
"page not found" for anyone else. The owner unlocks them once per device by
visiting the page with a key in the URL, which remembers the choice for a year.
The lock covers the captured photos and videos themselves, not just the pages
that show them. This hides everything from visitors and search engines; it is
not a security boundary, so nothing sensitive should go there.

🔐 **Admin is different:** /admin and the upload page behind it need a real
Cloudflare sign-in, checked again by the site itself.

Every page's footer carries the © AstroLAB notice, a credit pointing to Data
Sources for third-party space data and imagery, the Privacy and Terms pages, and
**💬 Feedback**, a small pop-up: pick a face, write a note, and optionally tick
"Contact me back" to leave an email. After sending, a 1-minute, three-tap survey
asks what brings them here, what they observe with and what they'd like more of.
Nothing about the visitor is recorded beyond what they type; notes are emailed to
the owner within about 6 hours and then deleted from the site.

The main maps and live imagery — the near-Earth-object orbit map, the solar
disk viewer, the aurora polar maps, and The Sky's star chart — can each be
popped out to a much bigger view with a small expand button in the corner; on
a phone that view fills the whole screen.

## Why it's built the way it is

- **Personal-first:** because it serves one person, data can be aggressively
  cached and tailored rather than generalized.
- **Resilient to rate limits:** key live feeds (e.g. launches) are cached so the
  site stays fast and never breaks when an upstream API throttles requests.
- **Low-cost & low-maintenance:** static hosting + serverless functions means
  near-zero running cost and nothing to patch or keep online manually.
- **Owns its data:** captured images and their details live in the owner's own
  cloud storage, not a third-party gallery service.

## Status

Feature-complete and deployed. The only open items are real-hardware tests of the
telescope mount and the phone-capture upload flow. (See the project memory for
live status.)
