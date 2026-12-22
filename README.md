# AstroLAB

**A hobbyist's astronomy dashboard: what's up tonight, what's launching, and what we actually know about space, checked against the sources.**

🔭 Live at **[astrolaboratory.net](https://astrolaboratory.net)**

![AstroLAB home page: next launch countdown, aurora, Moon, fireball, asteroid and comet tiles](docs/screenshots/home.png)

## What's in it

| | |
| --- | --- |
| **The Sky** | An interactive star chart for your place and time. Tap anything to learn what it is and when it's best seen, and get star-hop directions from a bright star. Tonight's planets, deep-sky picks, Moon phase and cloud forecast sit beside it. |
| **Launches** | Live countdowns, this week's agenda, and recent results. |
| **Missions** | 162 missions, each with its own story page. Moon flights get an animated flight replay, and 23 active spacecraft show where they are right now on a map of their real path around the Sun. |
| **Space Weather** | Aurora odds for your place, solar activity, and a map of near-Earth asteroids you can trace orbit by orbit. |
| **Fireballs & Impacts** | Every fireball NASA/JPL has logged since 1988 on a world map, eyewitness fireballs, meteor showers, and the history of things that hit Earth. |
| **Comets** | What's visible now, orbit maps, and 56 researched historical comets. Twelve famous ones get their own page. |
| **Planets & the Moon** | Each planet tonight, its events for the year, and every spacecraft visit since the first flyby. |
| **Deep Sky & Currents** | Black holes, magnetars, fast radio bursts and more in plain language, plus the big observatories (Webb, Rubin, Gaia…) and what they're working on. |
| **Skywatch** | "What did I see?": the usual suspects behind odd lights, and what official UAP investigators have actually concluded. |
| **Library** | One search across everything, plus a glossary that links its terms throughout the site. |

<p>
  <img src="docs/screenshots/sky.png" alt="The interactive star chart with tonight's planets" width="49%">
  <img src="docs/screenshots/missions.png" alt="The missions catalog" width="49%">
</p>

## What makes it different

- **Facts carry their receipts.** Every hand-curated entry shows when it was last checked and against which source. Facts that couldn't be confirmed are labeled unconfirmed and listed publicly on [/sources](https://astrolaboratory.net/sources), never stated as settled.
- **Private by design.** No accounts, no cookies, no tracking IDs. The site's own server functions call NASA/JPL and other APIs on your behalf, so those services never see your IP address. Every third-party library is self-hosted, and a strict Content Security Policy (a browser rule listing the only hosts a page may load from) blocks everything else. Details are on [/privacy](https://astrolaboratory.net/privacy).
- **Keeps itself current.** Scheduled jobs refresh launches and fireballs, archive data, run health checks, and flag news that mentions a mission so the page gets re-checked.
- **Works on a phone** and installs as an app (PWA).

## How it's built

Plain HTML, CSS and JavaScript. No framework and no build step.

- **Hosting:** Cloudflare Pages, with Pages Functions for the API proxies and R2 for cached feeds, archives and images.
- **Automation:** GitHub Actions for seeding caches, health checks, the nightly "tonight's sky" blurb and weekly digests.
- **Data:** NASA/JPL (SBDB, CNEOS fireballs and close approaches), NOAA SWPC, Launch Library 2, Spaceflight News API, Open-Meteo, Helioviewer and others. The full list with refresh times is on [/sources](https://astrolaboratory.net/sources).
- **Star chart:** [d3-celestial](https://github.com/ofrohn/d3-celestial), vendored with its license in `assets/vendor/`.

The docs in [`docs/`](docs/) describe it in depth:

- [EXECUTIVE-SUMMARY.md](docs/EXECUTIVE-SUMMARY.md): what each section does, in plain language.
- [ENGINEERING-SUMMARY.md](docs/ENGINEERING-SUMMARY.md): architecture, data flow and the gotchas learned along the way.
- [STRUCTURE.md](docs/STRUCTURE.md): the file and route map.

## Run it locally

```sh
npx wrangler pages dev .     # serves the site and Functions at http://127.0.0.1:8788
npm run lint                 # ESLint, must be clean before committing
npm test                     # admin and security tests
```

Functions that read cached data need the R2 bindings in `wrangler.toml`, so a fresh clone shows empty feeds until its caches are seeded. Deploys go to a beta site first (`npm run deploy:beta`), then to production (`npm run deploy`).

## License

Code is [MIT](LICENSE). Vendored libraries in `assets/vendor/` keep their own licenses. Images and data belong to the sources credited beside them on the site.

Built by [@MykulCarr](https://github.com/MykulCarr) as a hobby project, with a lot of help from Claude.
