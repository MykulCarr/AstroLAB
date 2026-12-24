# AstroLAB — Engineering Summary

> **Source-of-truth doc.** *How AstroLAB works* — architecture, data flow, and
> the behaviour of each function. For the file/route map see
> [STRUCTURE.md](STRUCTURE.md); for the plain-language overview see
> [EXECUTIVE-SUMMARY.md](EXECUTIVE-SUMMARY.md). Keep current — see the update rule
> in [`/CLAUDE.md`](../CLAUDE.md).

## Architecture at a glance

```text
            ┌──────────────── Cloudflare Pages ────────────────┐
 Browser ──▶│  Static assets (HTML/CSS/JS, served from root)   │
            │  Pages Functions  (functions/**  →  /api/*, …)   │──▶ R2 (MEDIA)
            └───────────────────────┬──────────────────────────┘
                                    │ server-side fetch (hides keys, caches)
        ┌───────────────────────────┼───────────────────────────────┐
   NOAA SWPC / Helioviewer / OVATION   NASA-JPL (NEO/SBDB/CNEOS)   Spaceflight News API

   Two upstreams refuse Cloudflare's shared egress — Launch Library 2 rate-limits
   it, in-the-sky.org serves it a bot challenge — so a GitHub runner fetches them
   instead and pushes snapshots into R2, which the Functions then read:

   GitHub Actions (every 6 h) ──▶ /api/launches-seed ──▶ R2 cache/launches-*.json
     seed-launches.js, seed-ical.js   /api/ical-seed        R2 cache/ical-<year>.ics
     then check-currency.js verifies the site actually serves fresh data

   The Minor Planet Center refuses runners too (Dec 2026), so the comet list comes
   from Mike's PC instead: tools/refresh-comets.mjs → wrangler → R2 cache/comets.json,
   run daily by the Projects Dashboard from MAINTENANCE.md.
```

- **No framework, no build.** Each page is a static `.html` that loads one
  page-specific IIFE from `assets/`. The shared top bar/footer/nav is injected at
  runtime by [`assets/astro-shell.js`](../assets/astro-shell.js); the brand theme
  lives in [`assets/astro.css`](../assets/astro.css). A NAV entry with `parent` (Supernovae → `deepsky`) is left out of the nav rows and lights up its parent instead; Deep Sky topics with a `page` field link to such pages. The footer carries the ©
  line and **💬 Feedback**. **📍 Your place** (2026-12-12, #39b36): the top bar's
  right-hand chip shows the place in `localStorage.astrolab_loc` (`{lat, lon, label,
  timezone}`, the record /sky has always written and every place-aware page reads once
  on load). Clicking it — or any `a[href="/sky"]` whose text mentions "place" (the
  existing "Set your place on The Sky" / "change place" links) — loads
  `assets/place-picker.js` and opens a `<dialog>`: a town search (Open-Meteo geocoding,
  5 matches to pick from, zone included) or *Use my location* (browser GPS; the zone
  comes from Open-Meteo's forecast `timezone=auto` with coordinates rounded to 2 dp).
  Saving writes the record and **reloads the page**, since no page re-reads it live.
  `sky.js` fires an `astrolab:place` event when its own box saves, so the chip keeps
  up there. Gotcha: Open-Meteo has **no reverse geocoder** (`/v1/reverse` is a 404),
  so a GPS or typed-coordinates place is labelled by its numbers — in both the picker and the /sky place box (which no longer calls it). Styles live in `astro.css`; the
  Telescope bridge badge sits in the same `.astro-right` slot. Clicking the footer's Feedback loads `assets/feedback.js` + `feedback.css`
  on demand (a `<dialog>`: centred card, bottom sheet ≤ 600 px) — a 4-face rating,
  free text, and a **Contact me back** checkbox that alone reveals the email/name
  fields; after sending, an optional 3-step survey (what brings you, what you
  observe with, what you want more of). The two files are fetched when the footer comes within 300 px of the screen (IntersectionObserver), so the first open doesn’t wait on the network (~0.5 s in Firefox otherwise). Faces and survey options are native radios/checkboxes styled as pills (`:has(:checked)`) — scripted `aria-pressed` toggles lagged seconds per click in one Firefox. It posts to **`/api/feedback`**, the site's
  only public write route: no IP, UA, country or cookie is stored, only what the
  visitor typed plus the page name. Guards: same-origin `Origin` + JSON-only
  (forces a preflight it never approves), 8 KB cap, a hidden `website` honeypot,
  and a 300-note flood cap (503 past it). Notes sit in R2 `feedback/new/<id>.json`
  (time-sortable id + random tail; the survey attaches once via that id) until the
  6-hourly health job emails them (`tools/feedback-mail.mjs`) and DELETEs them —
  a failed send leaves them for the next run. The link is still a real `mailto:`
  naming the page, used if the script can't load; the address is assembled in JS.
- **Server logic = Cloudflare Pages Functions** under `functions/` (file-based
  routing). They proxy third-party APIs (to hide keys and add caching/CORS),
  back the Observatory media flow, and serve the launch cache.
- **Storage = one R2 bucket** (`astrolab`, bound as `MEDIA`): Observatory media
  + `captures.json` manifest, and the launch cache at `cache/launches-*.json`.
- **Deploy = direct upload:** `wrangler pages deploy . --project-name astrolab
  --branch main`. No CI build step; `pages_build_output_dir = "."` means the repo
  root *is* the site. The npm scripts call `npx --yes wrangler@latest`: wrangler
  is not a dependency, and a bare `npx wrangler` reuses whatever npx cached
  (found 4.169.0 running while 4.169.1 was out), so `npm outdated` can't see
  it. `tools/deploy-tools-fresh.mjs` (MAINTENANCE.md `run:` check, monthly)
  exits 1 if the wrangler the deploy runs isn't the newest release.
- **Every deploy leaves a permanent copy** at `<hash>.astrolab-bud.pages.dev`,
  running that build's code against the *current* bindings. They all answer 302
  to the Access login, but that one rule is the only thing guarding them, so
  `npm run deploy` / `deploy:beta` finish by running `tools/prune-deploys.mjs`,
  which deletes all but the newest 5 plus whatever is live (rollback still
  works). `npm run prune` alone is a dry run that lists each copy with its HTTP
  status — anything but 302 on an old copy means the guard has slipped. The
  copy holding the `beta` alias refuses deletion and is skipped on purpose. A
  bare `wrangler pages deploy` skips the prune; use the npm scripts. `--check`
  is the dry run that exits 1 if any copy is left to prune; the Projects
  Dashboard runs it as MAINTENANCE.md's weekly check.
- **Beta = the `beta` branch of the same Pages project:** `npm run deploy:beta`
  uploads exactly what production would, to `beta.astrolaboratory.net` (behind
  Cloudflare Access, team `happening-now`; login is GitHub or an emailed
  one-time PIN, and a reusable Allow policy lists the owner’s emails — an app
  with **no** policy refuses everyone *and* silently sends no PIN, which is why
  codes “never arrived” until 2026-11-18). **The `beta` DNS record must be a CNAME to
  `beta.astrolab-bud.pages.dev`.** A Pages custom domain otherwise serves the
  *production* deployment — with production bindings, i.e. the live bucket —
  and that is what `beta.astrolaboratory.net` did until 2026-11-18. To check:
  the beta should show changes that `astrolaboratory.net` does not. Every non-`main` deploy runs in Pages' *preview*
  environment, which `wrangler.toml` binds to its own bucket `astrolab-beta` —
  never the live one — and which has its own `ADMIN_TOKEN`/`SEED_TOKEN` (unset =
  all writes refused). No cron or email reaches it: the GitHub Actions jobs only
  ever call the apex. `astro-shell.js` loads site-analytics only on the apex
  hostname, so beta visits aren't counted.
  *Gotcha:* a separate Pages project for beta would read the same
  `wrangler.toml` and bind the **live** bucket — that's why it's a branch.
  *Gotcha:* since nothing seeds `astrolab-beta`, anything read from R2 is empty
  there — Launches (LL2 throttles Cloudflare egress, so the cold build fails) and
  What's New showed "unavailable"/nothing. **`npm run beta:data`**
  (`tools/beta-copy-data.mjs`, 2026-12-07) copies live's seeded objects — launch
  snapshots and agencies, this and next year's `cache/ical-<year>.ics`, the digest,
  `history/feed.json` and the fireball, eyewitness-fireball and meteor archives — from
  `astrolab` into `astrolab-beta` with `wrangler r2 object get`/`put --remote`. It is an
  allowlist: never media, captures, `feedback/` or the alert log. No upstream API, no
  email. Run it before comparing beta with live; between runs beta is a frozen copy
  (launches do *not* self-refresh there — LL2 throttles Cloudflare egress).
  *Gotcha:* beta has no `PRIVATE_KEY`, so Observatory/Telescope can't be unlocked
  there until one is set for the preview environment; the unlock cookie is per
  hostname, so being unlocked on live doesn't carry over.

## How each feature works

| Feature | Client | Server / data | Notes |
| ------- | ------ | ------------- | ----- |
| **The Record** | `assets/home.js` (headlines, events, calendar), `assets/home-now.js` ("Right now" tiles) | Spaceflight News API (headlines), `/api/ical` (calendar), `data/astronomy-events.json`; tiles reuse `/api/launches`, `/api/fireball?limit=1`, `/api/neo?days=7`, NOAA planetary Kp, and Open-Meteo hourly clouds | Calendar served from an R2 snapshot seeded by GitHub Actions (see the Anubis gotcha below); events JSON is a static fallback dataset. A **Show** picker (native `<details>` menu) filters the month grid by category — Moon, eclipses, meteor showers, comets & asteroids, planets, deep sky, other — classified from the title (`catOf`; eclipses and meteors win over Moon, "Moon and M44" is a Moon event); the choice lives in `localStorage.astrolab_cal_show`. About half the feed is Moon events, which is why it exists. **Tiles:** Sun and Moon positions come from `sun-moon.js` (shared with This Month), not d3-celestial, which is ~1 MB the front door shouldn't load; `SkyAstro` (sky-astro.js) does altitude/phase/darkness. Moon rise/set and the astronomical-dark window (Sun below −18°) are found by 5-minute stepping. The Tonight tile only uses a place the visitor saved on /sky (`localStorage.astrolab_loc`); with none it makes no request. Aurora bands mirror the Space Weather page's Kp table. |
| **Space Weather** | `assets/spaceweather.js` + `assets/neo-map.js` | NOAA SWPC (indices/flares), Helioviewer `takeScreenshot` (solar disk + 16-frame time-lapse), NOAA OVATION (aurora ovals), Sodankylä all-sky still, `/api/neo` + `/api/sbdb` (near-Earth objects) | Solar disk is drag-rotatable; aurora shows N+S polar ovals plus 3 Arctic cams. The **near-Earth-object alerts** panel draws a top-down orbit map (its own file, `neo-map.js`, since 2026-12-12: a `window.makeNeoMap(shared)` factory that spaceweather.js calls once with the helpers both use — `$`, `esc`, `getJSON`, `innerPlanets`, NEO size/date formatting — so each stays defined once; the NEO list talks to the map only through the returned object): geometry is re-rendered on a fixed viewBox under a `{z, panX, panY, rot}` transform (strokes stay crisp at any zoom). `neoZoomAt` must preserve `rot` — dropping it made `cos/sin(NaN)` fling the map to the top-left. Pan = 1 pointer, pinch-zoom = 2 pointers, wheel/`+−` also zoom, `↺↻` rotate. Each listed asteroid gets a stable colour: its orbit line + dot and the list-card swatch share it (`neoColor(i)`, index = position in the first 16 mappable objects). Click a line/dot/card (or hover) to **trace** that object — its path is highlighted and marked with ◦ current position and ✦ closest-approach point (`helioXYZ` at the close-approach JD); the locked selection survives panel refreshes by designation (`neoSelDes`). The 🌙 button (`neoToggleCloseup`) swaps the heliocentric frame for an **Earth-centred close-up** of the traced object (auto-tracing the tightest pass if none is traced): Earth fixed at the centre, the Moon's orbit as a dashed reference ring, geostationary added once it's big enough to label, the pass as a straight track at its published miss distance with hour/day ticks either side of closest approach. Both frames share `neoProject()`; `neoBaseScale()` returns AU-per-px in the solar view and km-per-px in the close-up (frame = `max(miss, 1 LD) × 1.35`), so zoom/pan/rotate need no special-casing. **The close-up is drawn from JPL's own miss distance and relative speed, not from `helioXYZ`** — two-body propagation's geocentric error can be a good fraction of a lunar distance, which would visibly contradict the quoted figure; only the path's compass orientation is schematic, and the legend says so. Toggling off restores the exact solar-system transform saved on the way in (`neoSaveT`). Render is wrapped defensively so one failing panel doesn't abort the others. |
| **Fireballs & Meteors** | `assets/fireballs.js`, `assets/skyfalls.js`, `assets/event-filters.js` | `/api/fireball-archive` (R2 `history/fireballs.json`), `/api/skyfall-archive` (R2 `history/skyfalls.json`), `data/astronomy-events.json` | Canvas world map (vendored Natural Earth coastlines in `assets/vendor/world/`), per-year bars, sortable log. The archive is **merge-only**: `tools/seed-fireballs.mjs` (runs in the "Seed caches" workflow) pulls JPL's full history, adds nearest-city columns on the runner (the Function CPU budget can't afford ~1,000 searches), and POSTs to `/api/fireball-seed`, which merges by date+lat+lon and never drops a row. Refuses a changed column layout (409). **Everyday meteors:** `tools/seed-meteors.mjs` summarises the Global Meteor Network's daily trajectory files (CC BY 4.0, ~4,000 meteors/night; columns found by header name; mixed CR/LF line endings) into per-day `{count, showers, top 12 by mass}` and POSTs to `/api/meteor-seed` → R2 `history/meteors.json`, served by `/api/meteor-archive`. GMN fills a day in over several days, so the workflow re-posts the last 3 days and the server keeps whichever count is larger. One-off backfill: run the workflow with `meteor_days=60`. **Map overlay:** the "Faint meteors" checkbox (off by default, revealed once `/api/meteor-archive` loads) plots each day's stored `top` rows — they already carry lat/lon, so no new route or data. Blue dots, honouring the period filter; only the ~12 most massive per night are kept, so it is a sample of notable meteors, not a density map. **Full screen:** the map and the nightly bars (`.fb-box`) get a ⤢ button (`setupExpand` in `fireballs.js`): a fixed overlay plus native `requestFullscreen()` and a landscape `screen.orientation.lock` where supported (Android Chrome). iOS Safari has neither, so there it is the overlay only, with a "rotate your phone" hint in portrait. The map is re-fitted to the box (2:1); bar heights scale by `--bs`. **Fireballs people saw** (added 2026-12-01, after the 25 Nov Great Lakes fireball — 1,300 witnesses, all over the news — never appeared: CNEOS logs what U.S. Government sensors catch, mostly large events over ocean, and held 8 of NASA's 215 eyewitness write-ups since 2018): `tools/seed-skyfalls.mjs` (a "Seed caches" step) reads the NASA Meteoroid Environment Office's **Skyfalls** HTML at `fireballs.ndc.nasa.gov/skyfalls` — no API exists — taking id + place from the list pages and NASA's summary paragraphs + data table from each event page (path from `NASA Camera …` rows when NASA's cameras saw it, else `Chicken Little …`, NASA's fit to witness reports). Public-domain NASA text. Only new ids plus the last 21 days are re-read (NASA fills a page in after first posting); `--all` re-reads everything; a full backfill is ~215 pages at 0.5 s apart, ~2 min. **Gotcha:** a list page number past the end re-serves the last page, so the walk stops on a page that brings no new id. `/api/skyfall-seed` merges by NASA id (re-post replaces, nothing is dropped). **Shared filters — `assets/event-filters.js`** (`window.EventFilters`, 2026-12-02): `when()` builds a quick-range dropdown plus *Custom…* From/To inputs (dates for recent events, years for the Impacts catalogue) and returns a test; `where()` builds a region dropdown with counts plus *Near my place* (distance to `localStorage.astrolab_loc`, in the browser) and returns a test; `worldRegion()` gives a continent from a country name or place text, and names the ocean (by lat/lon) for a sensor event more than 400 km from any city — Russia counts as Asia. Used by The log (500 mi), Fireballs people saw (300 mi, its own North-American regions), and both Impacts sections (500 mi). Styles `.ef-range`/`.ef-showing` live in `impacts.css`, which both pages load. `skyfalls.js` renders the cards (10, then Show more) under two filters — **when** (all, last 30/90 days, each year, or custom From/To dates, compared in UTC like the cards) and **where** (a region, or *Near my place*: within 300 mi of the place saved on /sky in `localStorage.astrolab_loc`, measured to the burn-out point in the browser, nothing sent). NASA's places are free text ("TN-NC Border", "West Virgina"), so `regionOf()` takes the first state/province named, offshore words winning outright. **Media button** (2026-12-12, #w26je; gallery 2026-12-13, #y6y4k): each card's button reads **"Media · n"** when there is something to see on our page, else **"Links"**, and opens an `AstroModal` "Photos, video & news": NASA's lead paragraph, a gallery, and links out — the AMS event page (`fireball.amsmeteors.org/members/imo_view/event/<year>/<n>`, built from the `ams` field NASA's table gives), NASA's report, and a Google News search for "fireball <place> <date>". The gallery holds (1) NASA's camera stills and their mp4 clips — the seed's `parseMedia()` reads the "Images and Video from …" block of each event page into `media: {credit, items: [{img, video}]}` (site paths; the heading names the camera network, often a partner such as Western University's Southern Ontario Meteor Network, and is the credit); the seed re-reads any archived event with no `media` key, so the first run after the change backfilled itself. **Gotcha — unplayable clips:** some partner cameras encode H.264 *High 4:4:4* (profile 244), which no browser decodes (Chrome and Firefox report the file as corrupted; 17 of 89 clips on 2026-12-13). `vetMedia()` reads each clip's profile from its `avcC` box with one or two small `Range` reads (the moov box is at the start or the end), drops the `video` of anything but Baseline/Main/Extended/High so the tile stays a still, and marks the set `vetted: true`; unvetted sets are re-read, and a failed read leaves the set unvetted to retry next run. In the pop-up a `<video>` `error` swaps in the still plus a link to NASA's report; (2) YouTube links in `data/event-media.json`, thumbnail first, the `youtube-nocookie.com` player only after a tap (CSP `frame-src`); (3) news links there with an `img` (the scan prints the aggregator's `image_url` as "picture:"). Every picture and clip goes through **`/api/event-media?u=`** (`functions/api/event-media.js`), which takes only NASA Skyfalls media paths, `i.ytimg.com/vi/<id>/hq|mqdefault.jpg`, or an `img` listed in `event-media.json` — never an open proxy — forwards no visitor header but `Range` (phones need it to seek), edge-caches pictures a week, and streams clips uncached (~10 MB each). AMS media stays a link: its terms forbid reuse, and its API (which might say which events have media) is for paid members only. Links Mike OKs from the weekly digest's media scan go in `data/event-media.json` (key `skyfall:<id>`, `[{label, url, img?}]`); ones with no picture and not YouTube show as extra buttons. Seeding beta: `SITE=https://beta.astrolaboratory.net` plus `CF_ACCESS_CLIENT_ID/SECRET` (the service token) and beta's admin token as `SEED_TOKEN`. It fires a `skyfalls` DOM event; `fireballs.js` plots them as green dots at the end point, only under "Any energy" (NASA gives no energy), and its "Latest" stat tile shows the newer of CNEOS and NASA's reports. The seed route also writes `history/skyfalls-latest.json` (the newest event only), served by `/api/skyfall-archive?latest=1`, so the **home "Latest fireball" tile** (`home-now.js`) can compare it with CNEOS's newest without downloading the ~250 KB archive; when the eyewitness one is newer the tile links to `/fireballs#seen`. Added after the tile sat on CNEOS's 4 Oct event for eight weeks. The feed adds each one from the last `skyfallDays` (sig 2, so RSS), and alerts email each from the last `skyfallLookbackDays`. **The AMS's own fireball data is not used:** its viewer's terms forbid scraping or reuse in another site, and its API needs a paid membership key. |
| **Alerts & weekly digest** *(no page)* | `tools/alerts.mjs`, rules = the `alerts` setting on /admin (`tools/settings-client.mjs`) | `/api/fireball-archive`, `/api/skyfall-archive`, `/api/launches`, `/api/meteor-archive`, `data/missions.json` | Owner-only. **Delivery:** plain email through Gmail SMTP (`curl`, no dependency) when the repo secrets `SMTP_USER` (sending Gmail), `SMTP_PASS` (a Google *app password*) and `ALERT_TO` (any recipient address) exist; with no `SMTP_USER` it **falls back to GitHub issues assigned to the owner (closed immediately — the creation email is the delivery, and dedup reads `--state all`)** so nothing goes silent during setup. The password reaches curl on stdin, never argv. Email has no record to dedupe against, so sent titles are kept in R2 (`history/alerts-sent.json`) via the token-gated `/api/alert-log`; a failed send is not recorded and so is retried. Manual test: run the "Weekly digest" workflow with `test_email` ticked. **News vs pages:** the digest’s “In the news” section comes from `tools/news-vs-pages.mjs`, which pulls the last 7 days of Spaceflight News API headlines **plus ESA’s TopNews, NASA’s RSS and the observatories’ press feeds (NASA Science, ESO, NOIRLab, ESA/Hubble, ESA/Webb, ALMA)** (the aggregator never carried BepiColombo’s Mercury orbit insertion; JAXA answers 403 to scripts so it is not read; an agency feed failing is skipped, the aggregator failing still errors) and lists those naming a Missions or Currents entry (name variants split from parentheses and `&`; acronyms and mixed-case names like InSight match case-sensitively; everyday-word names such as Hope or Dragon are skipped), **plus Deep Sky topics by subject** — each topic’s `news` words in `data/deepsky.json` ("black hole", "FRB"…, a short ending allowed for plurals), because discoveries often name no mission we list. Each hit carries its entry’s `checked` date. It only flags — a session decides whether a page needs an edit. **Media for event cards** (#7bg2e, 2026-12-12): `tools/event-media.mjs` matches the same headlines to every event card — skyfalls and CNEOS fireballs (a fireball/meteor word plus a place or country word), recent launches (the mission name after `|`), this month's eclipses and showers (`data/astronomy-events.json`), each only from the event day to 10 days after, and the Impacts catalogue by name at any date. **YouTube** (added 2026-12-12, Mike's pick): when the `YOUTUBE_KEY` repo secret exists (a free YouTube Data API key; locally `~/.secrets/astrolab/youtube-key`), each dated card with a search phrase also gets one YouTube search in the same window, results kept only if they pass the card's test; at most 30 searches a run (100 quota units each of the free 10,000/day), and the first failure turns YouTube off for that run so the feed finds still go out. Without the key it silently runs on the feeds alone. It runs on GitHub, never in a visitor's browser, so it adds nothing to `privacy.html`. The Sunday digest lists finds under “🎞 Media for event cards”, each with its card key, 🎥 on photo/video-sounding headlines; nothing reaches the site until Mike OKs a link and a session adds it to `data/event-media.json`. Space-news feeds rarely cover local fireballs, so most fireball finds will be empty — the pop-up's Google News link covers those. *Instant* alerts run as a step of the 6-hourly "Seed caches" workflow: a fireball over `fireballMinKt` seen in the last `fireballLookbackDays`, a NASA eyewitness-fireball report (Skyfalls) from the last `skyfallLookbackDays` (21 — NASA posts days late), or a launch matching `launchKeywords` within `launchHoursAhead`; and, when `weeklyNews` is on, **on Saturdays (UTC) one “📰 AstroLAB news — week to <Friday>” email** listing the past seven days’ news hits, with ⚠ on pages whose `checked` date is older than their newest headline (dated title = sent once by the first Saturday run; a feed failure just retries next run). Curation stays manual: Mike reads it and starts a session. So "immediate" = within one seeder run, and JPL itself lags by hours to days. *Weekly digest* (`weekly-digest.yml`, Sundays): fireballs, meteor nights, launches, and mission status changes (diffed against the commit from 7 days ago, so it needs `fetch-depth: 0`). **Dedupe key is the alert title** (issue titles in fallback mode, the R2 log in email mode). Control-test by dispatching "Seed caches" with a low `alert_min_kt`. Meteorite *falls* have no automatable feed, so they are not alerted. **Milestones:** the digest also lists scheduled milestones in the next 14 days (and any already passed) from `tools/milestones.mjs`, so the page can be checked the day after. Visitor-facing subscriptions are deliberately not built — they would need stored contact details. |
| **Site health** *(no page)* | `tools/health.mjs`, `tools/mail.mjs`, `.github/workflows/health.yml` | the live site, both beta hosts, RDAP, the TLS certificate, GitHub Actions run history | Owner-only, every 6 hours. Problems: a page or `/api/launches` down; the beta (`beta.astrolaboratory.net`, `beta.astrolab-bud.pages.dev`) not answering 302 to `*.cloudflareaccess.com`; an owner-only path not 404; any active workflow failing its last **two** runs (one failure is usually a flaky upstream); certificate < 14 days (Cloudflare renews ~a month ahead, so that means renewal is stuck); domain < 45 days; **a scheduled mission milestone gone by** — `tools/milestones.mjs` reads `journey.next.when` and story dates still marked planned/expected/no earlier than in `data/missions.json`, and flags one a day after the end of its stated period ("2029" is due in 2030). It reads the repo checkout, so it clears once the updated entry is pushed. Added 2026-11-23 after BepiColombo sat on “planned 21 November” two days past its orbit insertion: the weekly checks hadn’t run yet and no headline named it. **One email per problem, one all-clear when it ends:** state is kept in the same append-only `/api/alert-log` list as episode keys `health:open:<id>:<n>` / `health:clear:<id>:<n>`. If the log is unreachable (often because the site is down) every problem is emailed every run, and the email says so. No email configured → the job fails, so GitHub’s own failure email is the fallback. Control test: dispatch “Site health” with `simulate` set, then let the next scheduled run send the all-clear. **With the read-only `CF_API_TOKEN` secret** (`tools/health-cloudflare.mjs`; Pages Read + Account Analytics Read only, so it cannot list accounts — the workflow passes `CF_ACCOUNT_ID`): every `<hash>.astrolab-bud.pages.dev` deployment must answer 302 to Access, and account-wide Workers/Pages Functions requests (yesterday and today, GraphQL `workersInvocationsAdaptive`) and R2 storage (`r2StorageAdaptiveGroups`) are flagged above 80% of the free plan — these limits are shared with every project on the account. A failed measurement is logged, never emailed. Baseline 2026-11-19: 6,742 requests/day, 0.42 GB. **Also forwards visitor feedback** (`tools/feedback-mail.mjs`, see the footer note above) at the end of each run. **Not covered:** the “needs you” list (`YOUR-TURN.md` is git-ignored, so the runner can’t see it — the Projects Dashboard tracks it). `tools/mail.mjs` is the shared Gmail-SMTP sender for this and `alerts.mjs`. |
| **Admin** (`/admin`, 2026-12-13, #7ffjm) | `admin/index.html`, `assets/admin-page.js`, `functions/api/admin/*`, `functions/lib/{access-auth,settings,workflows,skywatch-review}.js` | R2 heads, the alert log, GitHub Actions API, `data/open-questions.json`, R2 `settings/<key>.json` | Owner-only, per the house rule "an admin page for every deployed web app". **Gate:** Cloudflare Access on `/admin*` and `/api/admin/*` (production: its own Access app; beta: the whole-host app), and checked again in code — `verifyAccess()` verifies the `Cf-Access-Jwt-Assertion` RS256 signature against the `happening-now` team certs (cached 1 h), the audience (`ACCESS_AUD`, a Pages secret per environment), issuer and expiry, so a gap in the Access setup fails closed (pages 404, API 403); writes also need `Origin` = the site. `/admin/upload` (the old `/admin` capture uploader, moved) sits behind the same gate and still needs the passphrase for its writes. **Health:** snapshot ages vs 13 h (Seed caches, every 6 h) or 30 h (digest); the health job's open problems read from the alert log's `health:open/clear` keys (ids only); each job's latest run and a **Run now** (`workflow_dispatch`) via `GH_TOKEN` — a fine-grained token, Actions read+write on this repo, **production only**: beta must not start live jobs, so it shows a note instead. **Settings** (`lib/settings.js`): each one validated JSON value in R2 with its default in code; a missing, broken or unreachable value means the default; DELETE = back to default. `alerts` (was `tools/alerts.config.json`; the GitHub jobs read it via `/api/settings` with the seed token, falling back to the defaults) and `notice` (a banner under the top bar; `astro-shell.js` asks `/api/notice` at most every 10 min per tab via sessionStorage). The page edits a draft with a live preview and one Save. Tests: `npm test` (`tools/test-admin.mjs`: forged/expired/wrong-aud tokens, Origin, every bad field, reset, broken stored value, run-now limits). |
| **Curation check** *(no page)* | `tools/check-curated.js`, `tools/check-links.js`, `.github/workflows/curation-check.yml` | git history of the curated data files, every outbound link | Owner-only, Mondays. `check-curated.js` flags a hand-curated file (Currents, Missions, Impacts) with no commit for 30 days, a future-tense sentence whose date has passed (how Roman sat as "awaiting launch" a month after it flew), and an open question unresolved for 60 days; `check-links.js` finds dead or lossy outbound links, retried once after 60 s; it skips our own `astrolaboratory.net` URLs (a committed-but-undeployed page's canonical would 404) and counts a 404 from a host in its `FAKE_404` set (EurekAlert, which 404s GitHub's runners on live pages) as inconclusive, not dead. A non-zero exit fails the run, so GitHub emails; MAINTENANCE.md's `run:` checks read the run history through `tools/workflow-fresh.mjs`. Needs `fetch-depth: 0`. |
| **Sources & Freshness** | `assets/sources.js`, `sources.html` | `data/sources.json`, `/api/freshness`, `data/open-questions.json` | The old attribution page, now with a live table on top. Each section in `data/sources.json` is `live: <snapshot>` (time from `/api/freshness`, which `head()`s a fixed list of public R2 objects — never the bodies, never the alert log — so one small call replaces downloading several archives), `"visit"` (fetched by the browser each visit), `"device"` (worked out in the browser — Sun/Moon, Up tonight), `"fixed"` (one-time reference copy; shows `every`) or `"curated"` (shows `reviewed`). The Library indexes these rows too, so a search for "NOAA" or "JPL" finds what they feed. Fresh < 24 h, running late < 72 h, stale after — snapshots rebuild every 6 h. Below it, every `open`/`paused` entry of `data/open-questions.json` is listed publicly as “What we couldn’t confirm yet”. **That file moved from `tools/` (404’d) to `data/` on 2026-11-18 for this**; `check-curated.js` and `alerts.mjs` read it from there. `data/sources.json` is in `check-curated.js`, so a stale `reviewed` date gets flagged. No new third party. |
| **What's New** | `assets/whatsnew.js` | `/api/feed` (R2 `history/feed.json`) | Built by `tools/build-feed.mjs`, a step of the 6-hourly "Seed caches" workflow, and POSTed to token-gated `/api/feed-seed`, which merges by item id, **keeps the first-seen time (`added`)** so "today" stays honest across reruns, drops hidden ids, and forgets items older than 45 days. Sources: the fireball archive (last 14 days), launches (next 7 days, successes of the last 3), mission changes (git history of `data/missions.json`, so the checkout needs `fetch-depth: 0`), meteor nights ≥ 1.5× the 30-night average, and hand-written `manual` notes. Significance 1-3 comes from `tools/feed-rules.json` (fireball kt, watched launch keywords from the `alerts` setting, status changes = 3). **Owner control is post-hoc:** add an id to `hidden` in `feed-rules.json` and commit; the next run purges it. One source failing is logged and skipped, never blanks the feed. Home strip = 5 items; `/new` = all, grouped by day. No per-visitor state, no nav badges (they would add a Function call to every page view). **`/rss`** (`functions/rss.js`) re-serves the same R2 object as RSS 2.0 — Notable only (`sig >= 2`), newest 50, `max-age=600` — and is the site's answer to "subscriptions": readers poll, nothing about them is stored (email sign-up was ruled out 2026-10-12 for the no-visitor-data rule). Unseeded R2 → a valid empty channel, not a 404. |
| **Skywatch** | `assets/skywatch.js` | `data/uap.json` | Static, curated, no API route and no third-party calls. Layout (2026-12-14, #c1y3t): "Seen by the public" sits first under the intro; the usual suspects, the official record and the cases are each a native `<details class="sw-fold">`; the usual suspects starts open (so the page never opens on only closed bars when the public list is empty) and the other two start closed. `data/uap.json` holds the lookalike cards, the sourced AARO FY2025 / GEIPAN (`geipan`, A/B/C/D grades) / NASA 2023 records, `records` (released presidential UAP records — the Bush Library 2026 collection; the Library's finding aid plus The Black Vault, accepted as a source on this page because it is a FOIA document archive) `world` (official programs by country, links only) and `cases` (AARO unresolved-case videos: the DVIDS player iframe is only inserted after a tap, so CSP `frame-src` lists `https://www.dvidshub.net`; DVIDS's CloudFront blocks headless Chrome, so a beta-shot of a tapped player shows "Request blocked" while real browsers play). "Seen by the public" reads `/api/skywatch-public`. The weekly event-media scan's one Skywatch card (UAP/odd-lights headlines plus one YouTube search asking for news reports, clickbait titles dropped) is posted to `/api/skywatch-queue` nightly by `skywatch-scan.yml` (`event-media.mjs --queue --skywatch`: one YouTube search, after the quota resets at midnight Pacific; the Skywatch card is scanned first in full runs too) and by the weekly digest, which says how many are waiting; Mike decides each on /admin (likely explained + cause, unverified, or not real, which is remembered so it is never re-queued). All three lists live in R2 `skywatch/review.json` (`functions/lib/skywatch-review.js`); tests in tools/test-admin.mjs, pictures via `/api/event-media`, YouTube via youtube-nocookie after a tap; every number needs a link, and where sources disagree the page says so rather than picking (an optional `disputed` field renders a "Sources disagree" box only when present). AARO figures were checked against the report PDF on 2026-11-18; the old 205-vs-191 "dispute" turned out to be the report’s own breakdown (191 of 205 unresolved went to the active archive). `data/uap.json` is in `check-curated.js`, so it is flagged after 30 days without a commit. **No citizen-sightings map on purpose:** NUFORC data is unverified and its terms are reported to forbid scraping/redistribution; revisit only with written permission. |
| **Impacts** | `assets/impacts.js`, `assets/impacts-fireballs.js`, `assets/event-filters.js` | `/api/fireball-archive`, `/api/skyfall-archive` | Curated meteorite/crater/airburst/predicted-impact catalogue (static `EVENTS`, 6 categories) with search, category chips, sort and the shared when/where filters: **year** ranges (last 10 yrs, 1900–today, 1500–1899, before 1500 & deep time, custom From/To years against each entry's decimal `year`) and world region from `loc`. All 62 entries carry `at: [lat, lon]` for *Near my place* (500 mi): from their Wikipedia article or Wikidata (2026-12-02), predicted impactors from NASA/JPL CNEOS fireball data or Wikipedia's predicted-impacts table citing the MPECs (2026-12-03). The Meteoritical Bulletin refuses scripts, so six falls/finds use the named place's coordinates (lake, district, town, strewn field) — a few km off, which the 500 mi filter cannot tell apart; the header comment in `impacts.js` lists which. **Recent fireballs & bolides** (`impacts-fireballs.js`, 2026-12-02) merges both archives — CNEOS rows (☄️ government sensors) and Skyfalls (🌠 seen by people, region defaults to North America) — newest first or by energy (eyewitness last: no energy), 12 then Show more, with when/where filters; either source failing leaves the other. It used to read `/api/fireball?limit=18` (CNEOS only), which sat on 4 Oct while November's fireballs were in the news. |
| **Missions** | `assets/missions.js` (hub), `assets/mission-page.js` + `assets/mission-story.js` (each mission's page, `/mission?id=`), `assets/mission-recap.js`, `assets/mission-replay.js`, `assets/mission-launch.js`, `assets/mission-probe.js`, `assets/mission-journey.js` | `data/missions.json` (fetched); `/api/launches`; `/api/probes` | Mission catalogue is static curated data **fetched after first paint**, grouped by interest (`nasa`/`intl`/`commercial`) and sorted live-first. If the fetch fails the page says so rather than rendering empty. **Recap:** an entry whose `status.label` is COMPLETE / LOST / RETIRED and that has ≥ 2 `story` beats gets `mission-recap.js`'s horizontal timeline in place of the vertical story list, with its `stats` moved into the recap (so neither shows twice). Built purely from existing fields — no new data. Deliberately static (an animated draw-in, Play button and count-up were tried and judged overkill for 4-beat stories, 2026-10-26). Wired on the card's first `toggle`, caught in the capture phase since `toggle` doesn't bubble. **Flight replay:** an entry with a `replay` block (schema in the header of `mission-replay.js` and in `data/README.md`) gets an Earth–Moon SVG inside its recap. The path is generated from a named flight shape (`free-return`, `orbit-return`, `dro-return`, `direct`, `direct-orbit`, `phased`, `low-energy`, `flyby-loop`) — **drawn for shape, not to scale**, so the readout shows only mission clock + current event, never a distance or speed it would have to invent. Events pin real mission times (hours after launch) to path anchors; between events the craft moves evenly along the path and the clock interpolates, the scrubber runs evenly in path length so long coasts don't swallow the short events, and **Replay is stepped**: an eased move to each event (2.5–6 s by leg length) then a 3 s hold on it, with passed events lit and the current one pulsing — a whole flight takes ~45 s. (A continuous 14 s sweep was tried first and judged too fast, 2026-10-26.) Times are hours after launch, computed from published UTC times (Wikipedia/agency figures; Apollo cross-checked against SP-4029, whose PDF text has rows shifted against their values so it is never trusted alone). An event known only to the day is flagged `approx` and placed at 12:00 UTC; a mission with one, or longer than 20 days, shows "Day N" instead of an h/m clock so it never claims precision the source lacks. 26 missions have replays (every Apollo flight from 8 on, Artemis I/II, and 16 robotic Moon missions); LRO is left out because the recap — and so the replay — only applies to finished missions. **Launch tracker:** an entry with a `launches` array (substrings matched case-insensitively against LL2 names, which read `"Vehicle | Mission"`) gets `mission-launch.js`'s panel, fed by `/api/launches?scope=upcoming` + `recent` — fetched once per page, on the first such card opened, so no new upstream calls. Only `status === "GO"` gets a clock time and minute countdown; TBD/TBC NETs are often month- or year-end placeholders, so they show as "No earlier than <UTC date>" with a day count. No match in either feed → the panel hides itself; both feeds failing → it says so. **Where it is now:** `mission-probe.js` puts a hidden placeholder on every `active-mission` card and fills it from `/api/probes` if that returns the id. The list of tracked probes (mission id → Horizons body ID + launch date) lives in `functions/lib/horizons.js` (shared by `/api/probes` and `/api/probe-paths`), which is therefore the one place to add a probe. Look an ID up by name with `COMMAND='<name>'` and check it has an ephemeris for today; not every mission is in Horizons (Tianwen-2 is not, so its card has no live panel). 23 probes as of 2026-11-23. That Function keeps one snapshot in R2 (`cache/probes.json`), rebuilt in the background via `waitUntil` once `checkedAt` is 6 h old (claimed first so a burst doesn't start several). **Horizons returns 503 to concurrent requests from one client**, so probes are fetched one at a time (~8 s for 16) with one retry after 1.5 s; a probe that fails keeps its previous reading and timestamp. Perseverance is tracked as Mars (`499`) because Horizons' rover ephemeris stops at landing. Earth orbiters (Hubble, Chandra, TESS) are left out — distance from Earth says nothing there. The probe list (ids, Horizons targets, launch dates, path sample counts) is shared by both probe Functions from `functions/lib/horizons.js`. **Journey map:** `/api/probe-paths?id=` returns a probe's heliocentric ecliptic x/y (AU) from launch to today, one R2 object per probe (`cache/probe-path/<id>.json`, so concurrent rebuilds of different probes can't clobber each other), built on first request (~1–2 s) and rebuilt in the background daily. Half the samples cover the first three years, where the flybys are. When an ephemeris doesn't cover the window, Horizons names its edge ("prior to"/"after A.D. …") and the request is retried inside it; Perseverance follows `-168` until its ephemeris ends, then Mars. `mission-journey.js` draws it top-down with log-compressed radius (directions true), planet rings by importance with crowded ones dropped, and events from `journey.events` placed on the path **by date**; Today is labelled with the live distances from `/api/probes`. **Laps:** counted by unwrapping the angle round the Sun; only laps with an event, plus the current one, are drawn at full strength — the rest are a faint ghost (`.jm-quiet`), so a Mars orbiter's 25 years riding with Mars or Parker's uneventful loops don't bury the story. **Densify:** where consecutive samples are > ~7° apart as seen from the Sun, points are interpolated in angle and log-distance — without it, Parker's perihelion passes (130°+ between day-spaced samples) drew straight chords through the Sun and late Mars laps came out as polygons. The flattened view makes out-of-plane probes look nearer the Sun (Voyager 1: 141 AU projected vs 172 true) — the caption says so and true distances live in the panel above. The bespoke Artemis II tracker (trajectory animation, phase scrubber, NASA video) was removed in 2026-10 once the flight was over; its NASA feed had never worked (CSP blocked `www.nasa.gov`, the `/v1/artemis/updates` worker never existed). Its phase-profile model is in git history (`assets/missions.js` before the removal commit) if a future flight publishes a profile worth animating. |
| **The Frontier** (`/frontier`, 2026-12-22, #ntez3) | none — static HTML + `assets/frontier.css` | none | Hand-written cards, no fetch and no third-party calls. Status tags: DONE/NOW/PLANNED from the builder's own word, UNCONFIRMED when only news reports exist — each Unconfirmed item has an entry in `data/open-questions.json` so the curation pass chases it. Listed in `data/sources.json` (curated, `reviewed`). Links checked by `tools/check-links.js` like every page. Re-check the cards on a curation pass; dates slip constantly. |
| **Comets** | `assets/comets.js`, `assets/comet-orbit.js` (+ `sun-moon.js`, `messier-tonight.js` for "tonight") | `/api/comets` → Minor Planet Center `CometEls.txt` (parsed by `functions/lib/mpc-comets.js`, comets within 4 years of perihelion, composed response edge-cached 12 h; **served from an R2 copy** (`cache/comets.json`) that `tools/refresh-comets.mjs` writes daily from Mike's PC with wrangler (a `run:` check in MAINTENANCE.md, so the Projects Dashboard runs it). Since Dec 2026 the MPC times out data-center traffic: from the astrolaboratory.net zone the fetch hung ~20 s and 502'd, and a GitHub runner can't even connect (tried, Dec 22), while a home connection gets the file in under a second. The home comet tile and /comets were blank until it was found. The live MPC fetch (10 s cap) is only the fallback when R2 is empty; `tools/health.mjs` emails if the feed is empty or its copy is over 7 days old) | Two-body Kepler (ellipse / Barker parabola / hyperbola) from J2000 ecliptic elements; Earth = −Sun from `SunMoon.at().sunEcl` with precession taken back out. **Checked against JPL Horizons** for 161P on 2026-11-20: position within 0.01°, r and Δ to 0.003 AU. **Brightness is the weak part:** MPC H/k gave 161P mag 10.6, JPL's own M1/K1 16.2, and COBS observers measured ~11.9 (visual 10.2–12.3) — so MPC, labelled a prediction everywhere. **Historical comets** (`comets-history.js`, `data/comets-history.json`): 56 entries (great comets, spacecraft targets, shower parents, close passers, break-ups, interstellar objects, Phaethon as a rock comet) researched 2026-11-19 by a 4-way workflow from official/primary sources, then each batch handed to an adversarial fact-checker that corrected 89 claims or moved them to `unconfirmed`. Every entry has ≥ 2 sources it actually opened and a `checked` tag (provenance.js). The pop-up shows the unconfirmed list openly ("Couldn't be confirmed, so left out") — the page never states those. "Where is it now" appears when the MPC list has a current orbit for it. **Notable + Close to Earth** (`comets-notable.js`): `data/comets-notable.json` names ~14 comets with a one-line "why"; each is matched to the MPC list (so `/api/comets` now returns all ~1,000 comets, no perihelion window, ~120 KB) and the four the MPC file lacks (109P, 55P, 46P, 289P) come from JPL (`/api/sbdb?phys=1`, which now also returns `tp` and M1/K1 → H, k = K1/2.5). JPL's `tp` is the latest perihelion at its epoch, so the next return is stepped forward one period at a time — two-body, so a year out over a century (Halley read 2062 from JPL vs the MPC's 2061; the MPC copy is preferred). Interstellar visitors (1I/ʻOumuamua — labelled an interstellar *object*, not a comet, with its own "make-up unknown" text — 2I, 3I) close the list under their own heading. Close to Earth = `/api/neo?kind=c` (JPL CAD, kind=c, ≤ 0.1 AU, 1900–2100, one fixed cache entry), fragments of one pass grouped (73P's 2006 break-up is ~70 rows). **`/api/comets` cache key is versioned (`?v=2`)** — bump it when the response changes, or the edge serves the old one for 12 h. The big map opens with every comet in view showing; picking one (list or map) shows only that comet's path (`svg.solo`), and "Show all comets" brings the rest back. **Pop-up backdrop gotcha:** `astro-modal.js` closes only when the click target is the `<dialog>` itself — testing the click's x/y against the card closed the pop-up whenever a button inside it was pressed from the keyboard (those clicks report x = y = 0). The map (`comet-map.js`) draws direction arrows; tap it for a wide pop-up out to Saturn with each comet's whole journey (leg towards the Sun solid, away dotted, arrows every ~4 months) and a side panel per comet: speed by vis-viva (`CometOrbit.speed`, km/s), inbound/outbound, size from `/api/sbdb?des=&phys=1` (JPL `phys-par`: diameter, rotation, density — only for measured comets; otherwise said so) and **What's been found** only when someone studied it: the `studied` line from `comets-notable.json` (what a mission or major telescope found) and/or JPL's measured size, spin and density; with neither, one line says it hasn't been studied up close. The typical comet make-up is said once, in the page's About card. `CometOrbit.peak()` ignores moments < 20° from the Sun (342P/SOHO is "mag 7" only beside it). Brightest now = mag ≤ 15, top 8; home tile = mag ≤ 12 and ≥ 25° from the Sun, else the next whose visible peak reaches 12. **Comet pages** (/halley, /hale-bopp, /3i-atlas … 12): near-identical HTML files, each `<main data-comet="<exact des>">`; the matching `comets-history.json` entry carries `page: "<slug>"`, which turns its Historical card into a link. `comet-page.js` fills the facts and story with `CometsHistory.bodyHtml` (the same markup as the pop-up) and *Where it is now* from `/api/comets` (matched with `CometsHistory.key`, as the hub does) through `CometsLive.details` — `comets.js` publishes `window.CometsLive = { details, factRows }` and returns before the hub when it sees `data-comet`. A small `CometMap.svg` is drawn only within 6 AU of the Sun; a comet with no MPC orbit (broken up, or too old) says so. No outside request. A new comet page = `page:` on the entry (insert the line; don't re-serialise the file), copy a page and change `data-comet`, title, h1 and description, add the slug to the lists in `astro-shell.js` (parent `comets`) and `gen-meta.js`, run `node tools/gen-meta.js`. |
| **Launches** | `assets/launches.js`, `assets/launch-hero.js` | `/api/launches` → R2 cache | Two scopes (upcoming/recent), chunked rendering, client-side sort/filter. Never calls LL2 directly (see caching below). `ensureData` shares one in-flight request per scope, so the hero and the list cost one fetch. One 1-second interval re-reads every `.countdown[data-net]`. The hero (`launch-hero.js`) reads `LaunchesPage.upcoming()` and picks the soonest future launch (or one `IN FLIGHT` within 3 h); the week strip shows the next 7 local days as agenda rows (one row per busy day, a chip per launch; TBD/TBC show the status instead of a time; empty days fold into one line). Both call `LaunchesPage.reveal(id)`, which waits for the list's first render, switches to Upcoming, clears filters if they hide the card, pages through *Show more* until it exists, then scrolls and flashes it. |
| **Deep Sky** | `assets/deepsky.js`, `assets/provenance.js` | `data/deepsky.json` (fetched at load) | 12 topic cards → a wide `AstroModal` per topic: explanation, key numbers, timeline, *Who's working on it now* (each `currentsName` links `/currents#<name>`, which `currents.js` opens after its detail file loads), *Where to look* (badge from the start of `see`; `ra`/`dec` link `/sky?ra=&dec=&name=`), *Not yet confirmed*, sources and `checked`. `/deepsky#<id>` deep-links; the Library indexes topics and examples. Content from a research + independent fact-check workflow (2026-11-20, 85 corrections logged); unconfirmed claims stay on the topic rather than in `open-questions.json`, since none is a dated status claim. No new third party — sources are plain outbound links. |
| **Supernovae**, **Black holes**, **Fast radio bursts**, **Gamma-ray bursts**, **Magnetars** (Deep Sky full pages) | `assets/deep-page.js` + `deep-page.css`, shared: each page names its data in `<main data-src>`; optional `typeLabels` relabels the type cards (Black holes: Forms/Mass) | `data/supernovae.json`, `data/blackholes.json`, `data/frbs.json`, `data/grbs.json`, `data/magnetars.json` (fetched at load; the galaxy filter is hidden when no event has `scope: "milky"`) | A new full page = copy `blackholes.html`, write its JSON, add a NAV entry with `parent: "deepsky"`, a `page` field on the Deep Sky topic, a `gen-meta.js` row, a `/sources` row and a `check-curated.js` entry. Static, curated, no API route and no third-party calls — studies and events are plain outbound links. Studies carry a `doi` (rendered as `https://doi.org/<doi>`); every DOI's title/authors/year was checked against the Crossref API (Supernovae 2026-11-30, Black holes, Fast radio bursts, Gamma-ray bursts and Magnetars 2026-12-05). Nature and Science pages refuse scripts, so claims are checked against each paper's arXiv abstract (`export.arxiv.org/api/query`, title words joined with AND). Two chip filters (event scope: our galaxy / other galaxies; study topic, built from the data). Deeper physics stays on Deep Sky's `supernovae` topic, which this page links to (`/deepsky#supernovae`). `data/supernovae.json` is in `check-curated.js`. |
| **Our Place in Space** | `assets/universe.js` | `data/universe.json` (curated) | Static: thirteen stops rendered from the JSON, each with `facts`, `links` into the site and `checked` (provenance line). `m` (metres) drives only the sticky ruler — a log scale from the Moon to the observable universe — and the "N× farther" lines between stops. An IntersectionObserver (band 30–50% down the screen) picks the stop you are reading; the ruler sits under the top bar by measuring `#astro-topbar` into `--uv-top`. Light-travel times are worked from the sourced distances; where sources disagree the cautious figure is used. |
| **Currents** | `assets/currents.js`, `assets/currents-detail.js`, `assets/provenance.js` | bundled `STUDIES` list; `data/currents-detail.json` (fetched once at load) | Curated research programs; filter chips by theme + status (active/commish/building/data — `data` = retired but still publishing releases, e.g. Gaia). A card opens a pop-up (`astro-modal.js`) — except the 13 big programs, which carry `page: "<slug>"` in `STUDIES` and open their **own page** (`/jwst`, `/gaia`, …; an old `/currents#<name>` link forwards with `location.replace`). **Program pages** are thirteen near-identical HTML files, each `<main data-program="<exact name>" data-news="<headline words>">`: `currents.js` publishes `window.Currents = { STUDIES, STATUS_LABEL, CAT_LABEL }` and returns before the hub code when it sees `data-program`; `program-page.js` fills About (status, desc, facts, tags, official link, ✓ Checked) from that entry, Story & numbers from the program's key in `currents-detail.json` (via `CurrentsDetail.html`, timeline + “By the numbers” + sources), and headlines from the Spaceflight News API (`title_contains` = `data-news`; pick words that can't match inside other words — DESI would match “design”, SKA “Alaska”). The hub no longer loads the detail file. A new program page = add its detail entry, `page:` on the entry, copy a page and change both data attributes, add the slug to the lists in `astro-shell.js` (parent `currents`) and `gen-meta.js`. `currents-detail.json` is in `check-curated.js`. |
| **Observatory** | `assets/observatory.js` | `/api/captures`, `/media/*` | Reads the manifest, streams media from R2; lightbox gallery. |
| **The Sky** | `assets/sky.js`, `assets/sky-astro.js`, `sky-info.js` (card, hover tooltip + ring), `sky-guide.js` (what you'll see, best season), `sky-hop.js` (star-hop routes) | d3-celestial (self-hosted); Open-Meteo hourly `cloud_cover` | **Time:** the `datetime-local` box has no zone, so it is read and written in the *location’s* zone through `SkyAstro.fromZonedInput/toZonedInput` (Intl offsets, two passes for DST) — never `new Date(box.value)`, which silently used the device’s zone while the label showed the location’s. Changing place keeps the same instant (`setTz`). **Readouts follow the chart’s moment:** Moon phase from the real Sun–Moon angle (`Celestial.getPlanet` ephemeris → `SkyAstro.moonPhase`; the old mean-month count from 2000 could be a day out), darkness band from the Sun’s altitude, clouds from the hourly forecast at that hour (16 days ahead, 1 back; “no forecast that far” outside it). The invented cloud+humidity “visibility %” is gone. A notice says when no location is set (defaults to 40°N 98°W) or the Sun is up. `getPlanet` returns nothing until the planet data has loaded, so the first readout retries for ~6 s. Coordinates are rounded to 2 dp (`coarse()`) before any Open-Meteo call. **Tap to identify** (`assets/sky-info.js`): d3-celestial has no hit-testing, so a tap projects every catalogue target the way the library draws it — `Celestial.mapProjection(Celestial.getPoint([RA,Dec], "horizontal"))`, skipping points > 90° from the view centre, canvas units scaled by `Celestial.metrics().width` — and takes the nearest within 22 CSS px; a drag over 6 px is not a tap. The card (also opened from the list/search) shows type and facts from `data/messier.json` or `data/sky-objects.json` (keyed by label minus emoji), altitude + compass bearing at the chart moment, and the next rise/set (10-min scan over 24 h, planets re-positioned per step). Target buttons for objects below the horizon are dimmed (`.is-down`), refreshed with the readouts. **Jump to** (`assets/sky-jump.js`, top of the side column, above Tonight): two native `<select>`s — Type, then Object — styled dark (arrow drawn with CSS, no image), because on a phone they open the system picker; the chosen type is remembered (`localStorage` `astrolab_sky_cat`). Picking an object flies there and opens the card; a detail panel below shows where it is now and, for a constellation, its Latin name with English meaning and its brightest named/lettered stars (≤ mag 4.5, or 5.5 for faint constellations) as chips that fly to each star. Constellations zoom to fit their size (`180/(size×1.6)`, 1–3.5). **Sizing:** the map is `min(100%, 650px, max(340px, (100vh − 170px) × 0.9))` — chosen by eye on a 17" laptop (the earlier 100vh − 380px was too small); the side column has `contain: size` inside a stretched grid row, so it is exactly the map column’s height and scrolls inside rather than running off the page. **`assets/sky-catalog.js`** joins the vendor `stars.6.json` + `starnames.json` + `constellations.json` (cached immutably, so no second download) into labelled stars — proper name, else Bayer/Flamsteed + Latin genitive (δ Orionis), else HD/HIP — and constellations; Serpens appears twice in the data and is labelled Caput/Cauda. The same catalogue extends search to every named star and constellation, and lets a tap identify any drawn star when no listed target is within reach (nearest, biased toward brighter). **Fly-to framing** (`framing()` in `sky.js`, used by every jump): the chart is stereographic, so at zoom z the view edge is `2·atan(1/z)` from centre and showing `half` degrees each side needs `z = 1/tan(half/2)` (clamped 1–9). Points (stars, planets, Moon, deep sky) get a ~30° field; constellations get their measured radius × 1.25 + 2°, never under 15°, centred on their true centre — both measured in `sky-catalog.js` from the stick-figure lines (`constellations.lines.json`, mean of unit vectors so RA 0/360 is safe), because the `display` size in `constellations.json` is a zoom hint, not an extent (Crux 50, Orion 75). **Full view (≥ 1200 px):** pure CSS, no measuring — one grid `260px | --map | 52px | 280px` × `search | map | hover strip`, with `.sky-mapcol` set to `display: contents` so search, map, zoom bar and hover strip are placed individually. `--map = min(100vh − 210px, 100vw − 740px)`; Tonight (`.sky-side`, `contain: size`) spans search+map rows so it ends at the map’s bottom; the zoom bar is `--map / 2`, centred. The **hover strip** (`#skyHover`, full view only) shows the object under a mouse pointer — `SkyInfo` reuses its tap hit-test once per animation frame — as name, type, constellation, magnitude and current altitude/bearing. (An earlier attempt measured the left cards with a ResizeObserver; it was replaced.) **Zoom gradations:** `.zoomTicks` labels (10×…1×) sit at `(v − 0.5)/9.5` of the range, inset 7 px (the thumb radius) because a range thumb’s centre never reaches the track ends; upright on desktop and landscape, along the bottom elsewhere. On the page the ⛶ button sits under Home in the upright bar. **Full-view tools** (`assets/sky-tools.js`, a `.sky-tools` block in the controls column shown only under `.sky-full`): night vision toggles `html.sky-night`, which puts a red `filter` on the overlay sheet (canvas and controls alike); time-lapse steps `setChartDate` by 10/30/60 min every 600 ms (⏮ ▶/⏸ ⏭; closing the full view stops it); layers call `Celestial.apply()` for constellation lines/names, DSOs, Milky Way, RA/Dec graticule (the library has no alt/az grid), ecliptic and star magnitude limit, remembered in `localStorage` `astrolab_sky_layers` (so they also show on the page). **Tonight** (`assets/sky-tonight.js`, below Jump to): the dark window (Sun below −12°, 10-min steps) containing or after the chart moment; Moon/planets above 10° in it with span and best altitude; the 5 highest catalogue galaxies/nebulae/clusters (> 35°); and `/api/ical` events for the next 3 nights, dropping bookkeeping (perihelion, apogee, solar conjunction…) and linking each to a target by label part or alias, or to a shower radiant table. Tapping an item sets the chart to that moment if it is dark then and flies at a 1.4× “context” zoom so surrounding constellations stay in view. Re-rendered 400 ms after time/place changes. The old fixed “Tonight’s Highlights” links are gone; the outside links remain as real `<a>` elements. **Layout:** ≥ 1200 px a 2-row, 3-column grid — left: controls (“Where & when”, “Conditions” blocks) over Jump to; middle: the map spanning both rows (it sets the height); right: Tonight spanning both rows. `.sky-side` is `display: contents` there so its two sections can be placed separately; both use `contain: size` and scroll inside. Every block shares `.sky-block` (one card style), headings share `.sky-h`, and fields/buttons share one height and radius (`--sky-h`, `--sky-r`) — the “polish” block at the end of `sky.css`. Earlier (superseded) wording: three columns — controls and readouts (moved inside `.sky-stage`), map with the zoom bar standing upright beside it (`writing-mode: vertical-lr` range input; page only, not the full view), and the side column — at the site’s normal 1180 px width (side columns 255 px, map capped at 490 px; an earlier 1560 px wide variant looked out of place); the side column is a flex column whose Jump-to detail (max 220 px) and Tonight scroll separately, so picking an object never pushes Tonight off. 1000–1199 px: the controls span the top over the two columns. ≥ 1000 px the map column and side column (`.sky-side`: Tonight + picker) form one centred group (`grid-template-columns: auto 300px; justify-content: center`), the side scrolling within the map height; landscape phones (≤ 540 px tall, ≥ 600 px wide) get the same two-column layout, map sized to the screen height; the map is sized `min(100%, 720px, max(340px, 100vh − 170px))` so it fits a laptop screen; ⛶ moves the whole stage into an edge-to-edge overlay (`astroExpandWire` `className: "sky-full"`). Interactive all-sky map; geolocation via `functions/lib/cities.js`. The **go-to panel** below the map holds 87 targets in six categories — far too many to show at once, so each category is a collapsible `<details>`, closed on a first visit (same accordion idiom as the observing guides). Which ones you left open is remembered in `localStorage` under `astrolab_sky_open` as a JSON array; it's filtered against the live category list on read, so a stale or hand-edited value can't matter. `toggle` doesn't bubble, so it's bound per `<details>` rather than once on the panel the way the target clicks are. **d3-celestial's zoom is relative, and a redraw cancels it.** `animate`'s `zoom` step runs the same internal function `zoomBy()` does, so its `value` is a *factor*, never an absolute level — multiplying the current zoom by a target's `zoomFactor` compounded, and a few jumps in a row pinned the map at the 8x ceiling. `jumpToObject` now resets to 1 first (`zoom 1/current` → `center` → `zoom factor`, every step `duration: 0`), which is d3-celestial's own sequence for constellation jumps: the factor becomes absolute and idempotent, and the map pans at 1x before zooming rather than zooming into the sky it's leaving. `duration` only *delays* the following step, it can't shorten the underlying transition, so a flight takes ~5s either way. Separately, `Celestial.date()` + `redraw()` cancel any zoom transition still in flight — which is why Home recentred but never reset the zoom. Home now runs the zoom reset first and hangs its recentre off `animate`'s per-step `callback`, so the redraw can't land early. **Any edit to a page's own JS/CSS needs a `?v=` bump** on that page's asset URLs, in the same commit (see `sky.html`): Pages serves `/assets/*` with `max-age=14400` while an HTML page revalidates on every request, so for up to four hours a returning visitor keeps the old script and stylesheet. It is worst when the markup changed too and the new HTML meets stale JS. Here that combination rendered the go-to panel empty — the old script looked for `#skyTargetsLeft`/`#skyTargetsRight`, found neither and returned early. Only `/assets/vendor/*` is safe without it, since its version lives in the path. **The zoom bar wraps below 560px**: its five children want ~393px inside a ~316px column on a phone, which pushed the ⛶ expand button outside `.sky-panel`'s `overflow: hidden` — clipped, so unreachable rather than merely scrolled away. |
| **Planets** | `assets/planets.js` (Tonight, Coming up), `assets/planets-cards.js` (link cards), `assets/planet-page.js` (each planet's own page), `assets/planet-orbits.js` (positions) | vendored `planets.json` (JPL Standish elements), `data/bright-stars.json`, `data/planet-facts.json`, `data/sky-objects.json`, `/api/ical`; on a planet page also `data/missions.json` and the Spaceflight News API | **No d3-celestial:** `PlanetOrbits` turns each date's Standish elements (J2000 + rate × centuries) into the perihelion form `CometOrbit.helio` solves (q, e, i, node, w, tp from the mean anomaly), so Kepler maths and Earth's position are shared with Comets; magnitudes and disc sizes are Meeus ch. 41 without Saturn's rings. Validated against the 2026–27 calendar: every greatest elongation is a local maximum, oppositions 177–180° from the Sun, planet–planet conjunctions within ~1°. **Tonight** = dusk to dawn with the Sun below −6°, from now if already dark; altitudes sampled every 10 min at the window's mid-night position, visible = ≥ 5°. Place from `localStorage` `astrolab_loc` (set on /sky); without one, rows show evening/morning sky and Sun distance. **Nearest star** comes from `data/bright-stars.json` — the 172 named stars brighter than mag 3, generated by `tools/gen-bright-stars.mjs` from the vendored catalogue so the 1.3 MB catalogue is never loaded. **Find** links are `/sky?find=<planet>&t=<best moment>`. **Coming up** filters `/api/ical` to planet events, dropping bookkeeping (aphelion, perigee, dichotomy, "close approach", which repeats a conjunction). The list shows at most 9 events and scrolls the rest (`fitComing()` sets its `max-height`, re-run by a `ResizeObserver` on the Tonight section — window resizes and the map drawing both change its height); side by side it is also capped at Tonight's height so the two sections end level. This applies on /planets and on each planet page. **Where it is now** (planet pages, `assets/planet-map.js`, under Tonight): plain SVG, Sun-centred top-down ecliptic view, square-root distance scale zoomed so the planet's orbit fits (never closer than 1.75 AU, so Earth's orbit shows); orbits from `PlanetOrbits.path` (one lap with the elements frozen at today), positions from `PlanetOrbits.helio`, Earth from `CometOrbit.earth`; a dashed Earth→planet sight line and a caption with Sun/Earth distance and light time. `.pm-map` has `aspect-ratio: 1` so its space is reserved before it draws. **Cards** link to each planet's own page (`/mercury` … `/neptune`); old `/planets#jupiter` links forward there (`location.replace`). **Planet pages** are seven near-identical HTML files, each `<main data-planet="Mars">`: `planets.js` reads that and shows only that planet in Tonight and Coming up (12 months ahead instead of 60 days); `planet-page.js` fills facts, what you'll see (`SkyGuide`), **highlights** (`highlights` + `highlightsChecked` in `planet-facts.json`, from NASA's facts page per planet — those pages lag the moons pages on counts, so moon counts are left out of highlights), **exploration so far** (`exploration` + `explorationChecked`: a hand-curated timeline of `{when, id, s}` — each `id` a Missions id, rendered as a link to `/mission?id=…`, its finding taken from that mission's own checked record; an unknown id is skipped), missions and news. A new planet page = copy one, change `data-planet`, add highlights, a NAV entry with `parent: "planets"` and a `gen-meta.js` row. Missions there now = `dest` match + `active-mission`, missions whose `when` says "en route" get an orange "ON THE WAY" badge instead of their status label, planned = status `profile` (not launched; its own "Planned" line), earlier visitors = the rest plus `flybys` ids in the facts file. **Alerts:** `tools/build-feed.mjs` adds major planet events (oppositions, greatest elongations and brightness, planet–planet conjunctions, occultations; `planetDaysBack`/`planetDaysAhead` in `feed-rules.json`) to What's New/RSS linking to `/<planet>`; `bridge/sky-alerts.js` still points planet pings at `/planets#<planet>`, which forwards. **The Moon** (`/moon`, `moon.html` + `assets/moon-page.js`, styles `moon.css`) has its own page, linked from a card after the planets and from the home Moon tile: phase, % lit, age (elong ÷ 360 × 29.53 d) and next rise/set (`SunMoon.nextCrossing`, horizon +0.13°) for the saved place; the next 31 days of quarters (`SunMoon.phases`); facts and features from `data/moon-facts.json`; missions = `dest: "moon"` split into active / planned (`profile`) / earlier; Spaceflight News headlines with "Moon" in the title. A feature is flagged "on the day/night line" when its selenographic `lon` is within 10° of the terminator, taken as 90 − elong waxing and 270 − elong waning (libration ignored). |
| **Telescope** | `assets/telescope.js`, plus `sky-astro.js`, `sky-catalog.js`, `sky-hop.js` (shared with The Sky) | local **bridge** (`bridge/astrolab-bridge.js`) | **Star-hop there** (GoTo panel) runs the Sky chart's `SkyHop.route` on the selected target (or typed coordinates); the catalogue loads on first press, not page load. Each step is a row with its own GoTo — catalogue RA is −180…180°, so it is wrapped to 0…360° before `/goto`. Directions use the Alignment Assistant's lat/lon, else the Sky chart's saved place (`localStorage` `astrolab_loc`), else `SkyHop.step(…, null)` falls back to compass points on the sky. Talks to a Node program on the owner's machine that drives the mount over TCP using the **Celestron AUX packet protocol** (what CPWI/SkyPortal speak — the WiFi module does *not* answer the ASCII hand-controller protocol; verified on real hardware). The bridge does the sky math itself (RA/Dec ⇄ Alt/Az from site + clock), one-point sync alignment via software offsets, and a 3-second software tracking loop (slow-goto nudges). It **auto-discovers the mount** on the LAN (subnet scan + AUX version query on port 2000; last-known IP and site cached in tmp); `MOUNT_HOST` pins a specific IP / `1.2.3.4` for AP mode. Gotcha: the mount accepts one controller at a time — so the page's Connect/Disconnect toggle (`/connect`, `/disconnect`) releases/retakes the mount without stopping the bridge (page reloads poll only, so they don't steal a released mount back). A top-bar badge polls reachability. **Alignment** is the bridge's own one-point sync (last sync wins); one done in SkyPortal or the hand controller does not carry over. The manual's *Aligning with your phone* walks through it using `/capture`'s ⌖ crosshair (a CSS overlay on the live view, `#capCross` — never drawn into a photo) as the centring screen. There is no phone→PC video stream; the page says so. |
| **Library** | `library.js` (hub) + `thismonth/messier/glossary.js` | `data/*.json` | **Hub:** one search + an index by type, built in the browser from files the site already serves — `messier`, `sky-objects`, `missions` (~144 KB compressed, the heaviest), `astronomy-events`, `glossary`, `uap` lookalikes, `currents-detail` keys, the chart's own `constellations.json` (89 entries: Serpens is two), and `guides.html` itself (parsed for `details.guide[id]`, so a new guide needs only an `id`). Ranking: name starts with the word > a word in the name > name contains > description only; every word must match. Results deep-link (see the deep-link convention in STRUCTURE.md). **This Month:** Moon phase times from `SunMoon.phases()` (bisected to the minute); the **night planner** (`thismonth-nights.js`) samples each of 30 nights noon→noon every 10 min at the saved `/sky` place: dark = Sun < −18°, *truly* dark = also Moon below +0.13° or under 5% lit; best = ≥ 2 h and ≥ 75% of the month's best; ~3 ms a night, no request. Event icons come from `ThisMonth.feed` (the same `/api/ical` fetch); cells link to `/sky?t=` at the start of the dark window. The feed now fetches next year only when the 30-day window reaches it. **Glossary:** A–Z rows (gist = first sentence; "e.g."/"i.e." are not sentence ends) → the shared term pop-up in `glossary-link.js` (related terms = either definition mentions the other; "read more" links by category). Site-wide linking: first mention per `main > *` section (plus content drawn later, via a debounced `MutationObserver`) and per pop-up, skipping anything interactive, headings, a paragraph's bold lead, SVG, code and the shell — `<main tabindex="-1">` is the skip-link target, so the skip rule excludes `tabindex="-1"`; mouse hover shows a `.gl-tip` hint (definition, the category's in-site link, `official` link when the term has one, and *Full definition*, which opens the pop-up in place rather than navigating to /glossary, so ✕ returns to the page you were on), touch gets the pop-up; the term pop-up opens with `stack: true`, so over another pop-up it covers rather than replaces it and ✕ brings that one back, scroll and all (one level: a related term replaces the covering card); `ALIASES` maps how terms appear in text and blocks everyday words (seeing, gain, tracking, stacking). It also links a pop-up already open when it loads — a deep link can open one first and the `astro-modal:open` event would otherwise be missed. **Guides:** `guides.js` builds a card per `details.guide[id]` (reading time at ~200 words/min), hides the list (kept for no-JS and crawlers) and opens a guide in a wide pop-up; `/guides#id` deep-links. Voice is "my rig" for the owner's kit. This Month → events JSON; Messier → `messier.json`, whose J2000 `ra`/`dec` were imported once (2026-11-19) from the NASA HEASARC `messier` table via its TAP service (BINARY VOTable, decoded locally); M102 is absent there and uses HEASARC `ngc2000` NGC 5866. Cross-checked: every NGC number and constellation agreed with our file. `messier-tonight.js` samples each object every 15 min through tonight's darkness (Sun < −18°, −12° if it never gets that dark) at the saved `/sky` place → card badge (≥ 20° = "up"), an *Up tonight* chip, a *Highest tonight* sort and a line in the detail sheet; ~4 ms for all 110, no request. The sheet's *Show on the Sky chart* links `/sky?ra=&dec=&name=`. Glossary → `glossary.json`. This Month also shows a "Tonight" blurb from `/api/digest` when one exists (see the digest gotcha below) — the block is `hidden` in the markup and only revealed if a usable response comes back, so a missing digest is invisible rather than an empty box. |

## Pop-out expand for maps & graphics

[`assets/astro-expand.js`](../assets/astro-expand.js) is a small shared helper —
`astroExpandWire(trigger, panel, opts)` — wired to the NEO orbit map, solar
disk viewer, and aurora ovals on Space Weather, and the star map on The Sky.
Clicking the trigger **relocates** the panel's existing DOM node into a
full-size overlay (and back on close) instead of rebuilding it, so any
pan/zoom/rotate state and event listeners already bound to it keep working
untouched — the NEO map's drag/scroll/pinch handlers, for instance, need zero
changes. On a phone (≤640px) the overlay skips the floating modal and goes
straight to true fullscreen.

Two things a panel-specific integration has to handle itself:

- **Panels that redraw on a timer** (the aurora ovals refresh every 5 min,
  the NEO map every 60) reprint a fresh trigger button in place — `wireExpand` guards
  against this by checking whether the panel is already inside an overlay
  before opening a second one, and hides the trigger (`hidden` attribute; see
  `astro.css` for why a plain `display` rule would otherwise outrank it)
  while its panel is expanded, so it can't reappear redundant inside its own
  overlay.
- **A bot challenge is an HTTP 200, so `r.ok` will happily accept one.**
  in-the-sky.org deployed Anubis — an anti-scraper proof-of-work interstitial —
  in early September 2026. It challenges clients whose User-Agent looks like a
  browser and waves through anything that identifies itself plainly. From
  Cloudflare's egress it challenges *regardless* of what the Worker sends,
  verified by deploying a polite User-Agent and still being handed the
  challenge; a GitHub runner is let through untouched.

  The old `/api/ical` checked only `r.ok`, so it relabelled a 7 KB HTML
  challenge page `text/calendar`, both consumers parsed zero events out of it,
  and the edge cached that for six hours. Nothing threw. This Month showed three
  empty panels for two days, and — worse — its error message assumed the only
  possible cause was a `file://` preview, so **production told visitors to go to
  the page they were already on.** The home page degraded silently to its six
  curated fallback events. What caught it was `tools/check-currency.js` running
  in the seed workflow, which is the entire reason that step exists.

  Three lessons, all now enforced in code: **validate the shape of a response,
  not just its status** (`isCalendar` in `functions/lib/ical.js`); **an error
  message must not assert a cause it has not checked** (`thismonth.js` only
  claims the local-preview explanation when `location.protocol === "file:"`);
  and when an upstream blocks Cloudflare's shared egress, the fix is already in
  the repo — **seed it from a GitHub runner**, exactly as the launch cache does.
  `tools/seed-ical.js` posts the current and next year to `/api/ical-seed`,
  which trims and stores them at `cache/ical-<year>.ics`; `/api/ical` reads R2
  first and keeps the upstream path only as a fallback for an unseeded year or
  the day the challenge is lifted.

  **The seeder distinguishes a blip from an answer.** Run 34163482164 died with
  the two-word log `fetch failed` — Node's fetch reports every network-layer
  failure that way and hides the real reason (`ECONNRESET`, `ENOTFOUND`, a TLS
  error) in `e.cause`, so both seeders now unwrap it before printing. The fetch
  also had no timeout, and a single blip against a small volunteer site failed
  the whole run and sent the notification email. `fetchYear` retries, but
  **only** for a network error or a 5xx: a bot challenge or a 4xx is a real
  answer, and retrying it would be both rude and pointless. What did work is the
  guard — the run refused to post, and R2 kept the good snapshot (514 + 454
  events) throughout.

  **And an unreachable upstream is a skip, not a failure.** Run 34187746064 then
  failed the *retries* — three connect timeouts to `in-the-sky.org:443` in a
  minute — and the two runs after it succeeded untouched. in-the-sky.org is one
  box in the UK on a single A record with no CDN, so what a failure looks like
  is nothing answering the SYN at all: a reboot, not a slow reply. Two changes
  follow. The backoff is now 30/60/120 s, because a minute is too short a window
  to ride out a machine restarting; and once a year has exhausted it, the seeder
  **prints the reason and exits 0**, leaving the snapshot already in R2 — a
  refresh that did not happen is not a stale calendar, and a whole-year snapshot
  loses nothing by missing one six-hourly run. The second year is skipped
  without another request, since the site is either answering or it is not.

  That silence is only safe because something else is watching: `check-currency.js`
  now reads the `last-modified` on `/api/ical` — which `functions/api/ical.js`
  sets from the R2 object's upload time — and **fails if the served snapshot is
  more than 3 days old**, a dozen missed runs in a row. So a blip is quiet and
  the runner route closing for good still emails within days, rather than in the
  months it would take this year's events to run out. Note the timeout in that
  log is undici's own 10 s connect timeout, not the script's 30 s
  `AbortSignal` — there is no knob to raise, and none worth raising.

- **Space Weather's timers stop when the tab is hidden.** `refreshLive` (scales,
  sun, solar cycle, alerts) runs every 5 min and `refreshNeo` every 60; both
  return early unless `document.visibilityState === "visible"`. Without the
  guard a background tab kept running — browsers throttle a background
  `setInterval`, they don't stop it — so one tab left open for a workday pulled
  ~96 rounds of 16 Helioviewer frames. That made upstream load scale with *open
  tabs* rather than with readers, and the exposure is the free keyless APIs
  (Helioviewer, NOAA SWPC, sgo.fi) throttling the site, not a Cloudflare bill.
  NEO is on the slower timer because close-approach data covers a 7-day window
  and cannot change in five minutes.

  **A bare visibility check is not enough** — it breaks two cases, which is why
  `lastLive`/`lastNeo` timestamps gate the `visibilitychange` handler. A page
  opened in a background tab (ctrl-click, restored session) starts hidden, so
  the initial `refreshAll()` no-ops and *nothing ever loads*; a `last*` of 0
  reads as infinitely stale, so both panels fill on first reveal. And a handler
  that refreshed unconditionally would refetch on every alt-tab, so returning to
  a tab only refetches what has actually expired. Both cases, plus the hidden
  60-minute case, are asserted by `docs/sw-refresh-test.mjs` — a Playwright
  virtual-clock test with every upstream call stubbed, so it runs in seconds and
  hits no real API. Run it after touching the orchestration block.
- **`1fr` grid tracks do not shrink; `minmax(0, 1fr)` does.** A bare `1fr` is
  `minmax(auto, 1fr)`, and that `auto` floor keeps a track at least as wide as
  its content. The home page calendar (`.cal-grid`, 7 columns of `nowrap` event
  chips) therefore grew each column to the longest title and pushed the page
  400px past a 390px viewport — while `.cal-evt`'s `overflow: hidden` and
  `text-overflow: ellipsis` sat unreachable, because the track widened instead
  of the text clipping. Any grid whose cells hold non-wrapping content wants an
  explicit zero minimum. It stayed hidden for two days because the In-The-Sky
  outage left the calendar empty, and empty cells always fit: **measure phone
  layout with the data present, or you are measuring nothing.**

- **Canvas-based graphics don't resize for free.** The Sky's map is a
  d3-celestial canvas (`adaptable: true`), which only recomputes its size on
  a real `window` `resize` event — moving it into the overlay doesn't fire
  one, so `wireExpand`'s `onOpen`/`onClose` hooks dispatch a synthetic resize
  event and call `Celestial.redraw()`. An SVG (NEO map) or `<img>` (solar
  disk, aurora ovals) needs neither hook — a fixed `viewBox` / percentage
  sizing scales for free with CSS alone.

## Caching strategy (the load-bearing bit)

The Space Devs **Launch Library 2** free tier is rate-limited **per IP**, and
Cloudflare's shared egress IP is persistently throttled (HTTP 429). So the
Launches page **never** hits LL2 at request time:

1. `functions/api/launches.js` serves launches from R2 (`cache/launches-*.json`).
2. `functions/api/launches-seed.js` (POST, token-gated via `x-seed-token` →
   `SEED_TOKEN`/`ADMIN_TOKEN`) rebuilds the cache. An external routine re-seeds
   roughly every 6 h. An optional `LL2_TOKEN` adds an auth header if ever set.

This keeps the page instant and immune to upstream throttling.

## Server-side surface

See the route table in [STRUCTURE.md](STRUCTURE.md#4-server-side-surface-pages-functions).
Summary of auth tiers:

- **Open (public GET):** `/api/neo`, `/api/sbdb`, `/api/fireball`, `/api/comets`,
  `/api/ical`, `/api/digest`, `/api/launches`, `/api/probes`, `/api/probe-paths`,
  `/api/freshness`, `/api/feed`, `/api/fireball-archive`, `/api/skyfall-archive`,
  `/api/meteor-archive`, `/api/event-media`, `/api/notice`, `/api/skywatch-public`, `/rss`. The JSON ones share `functions/lib/cors.js` (see below).
- **Public write, by design:** `POST /api/feedback` (footer form; see the privacy rules).
- **Owner-only (unlock cookie, `functions/lib/private-gate.js`):** `/api/captures`,
  `/media/*`, `/observatory/`, `/telescope/`.
- **Passphrase-gated (admin):** `/api/upload`, `/api/update`, `/api/delete`,
  `/api/storage`, and the multipart trio `/api/mpu-{create,part,complete}` —
  all via `requireAdmin()` in `functions/lib/admin-auth.js`.
- **Token-gated (`x-seed-token`, `secretEquals()` from the same file):** the
  seeders `/api/{launches,ical,digest,fireball,skyfall,meteor,feed}-seed`, `/api/alert-log`,
  `GET /api/settings`, `POST /api/skywatch-queue`, and `GET`/`DELETE /api/feedback`.
- **Cloudflare Access + JWT (`functions/lib/access-auth.js`):** `/admin`, `/admin/upload`
  and `/api/admin/*` (writes also check `Origin`); see Admin above.
- **Path-hiding middleware:** `functions/{docs,bridge,tools}/_middleware.js`
  return 404 for those subtrees (see below).
- **Owner-only pages:** `functions/{observatory,telescope}/_middleware.js` gate
  `/observatory/` and `/telescope/` (see next section).

### CORS — `functions/lib/cors.js`

The six JSON proxies used to send `access-control-allow-origin: *`, which let
any site on the internet use this deployment as a free uncapped proxy on this
account's bill. They now echo the origin back only when it is the request's own
origin (so the custom domain and every preview deployment work with no config),
an explicitly configured `SITE_ORIGIN`, or localhost.

Two things worth remembering before "fixing" this again:

- **It cannot break the site.** Every page fetches `/api/…` as a relative path,
  and browsers don't apply CORS to same-origin requests at all.
- **It is not a security control.** CORS is enforced by browsers; curl and
  servers ignore it. This stops casual embedding. Rate limiting (Cloudflare
  dashboard, still to do) is what stops actual abuse.

`vary: Origin` is set on every response, allowed or denied — without it a shared
cache can serve one origin's allowance to another. For the same reason
`/api/fireball` stores its cached copy *without* CORS headers and re-applies
them per request.

### Admin token — `functions/lib/admin-auth.js`

Eight routes each compared `token !== env.ADMIN_TOKEN` inline. Now they call
`requireAdmin(request, env)`, which compares SHA-256 digests in constant time:
`!==` on strings stops at the first differing character, so response timing
leaked how many leading characters of a guess were correct, and comparing
digests also hides the length of the guess. `/api/launches-seed` uses
`secretEquals()` directly and always evaluates both candidate tokens, so timing
doesn't reveal which one matched.

**Rate limiting is still the missing control, and it is deliberately open.**
Constant-time comparison removes the timing signal; it does nothing to slow a
guesser down. `GET /api/storage` remains an unlimited 401/200 oracle until a
rule exists. This is dashboard configuration, not code:

> Cloudflare dashboard → the zone → **Security → WAF → Rate limiting rules →
> Create rule**. Match `URI Path starts with /api/`, choose a counting period
> of 1 minute with a threshold around 60 requests per IP, action **Block** for
> 10 minutes. Add a second, tighter rule for the admin routes — match
> `URI Path` in `/api/storage /api/upload /api/update /api/delete`, ~10
> requests per minute per IP. The free plan allows one rule, so if only one can
> exist, make it the admin one.

### Security headers — `_headers`

CSP, HSTS, `Permissions-Policy`, `Referrer-Policy`, `nosniff`, and
`frame-ancestors 'none'`. The CSP allowlist is derived from what the site
actually loads, not guessed — adding a new third-party script, API, or media
host will be blocked until it is listed.

Four things to know before editing it:

- **Sky round two (2026-11-19).** All 110 Messier objects are searchable and tappable:
  sky.js appends those not already in `SKY_TARGETS` to search and to `SkyInfo.addTargets()`
  only, never to `SKY_TARGETS`, because Jump-to buttons index that array (`data-tid`).
  Hover (mouse only) shows a tooltip and a ring at the projected position; the ring is
  dropped on drag/zoom rather than left pointing at the wrong place. *What you'll see* is
  rules by type and magnitude tuned to an 8-inch and binoculars; *best season* = when it
  culminates at ~10 pm (Sun's RA = RA − 150°). **Star-hop:** anchor = nearest named star
  ≤ mag 2.2 within 35° (distance + 3×mag), stepping stones ≤ mag 4.5, hops ≤ 8°, Dijkstra
  with cost = length + 0.8 per magnitude fainter than 2 + 1.5 per hop, and the **final hop
  costs length²/2** — without that M57 was "6.7° from Vega" instead of via Sheliak, and
  M13 skipped η Herculis. Checked on M31, M13, M57, M42, M1, M33: each now follows the
  textbook route. Directions are up/down/left/right from alt-az at the chart's time; when
  the target is below the horizon they fall back to compass points, and the panel says so.
- **Seeing beta (`tools/beta-shot.mjs`).** A Cloudflare Access *service token* (Zero Trust →
  Service Auth, plus a Service Auth policy on the beta app) gets a machine past the login;
  its id/secret live in `~/.secrets/astrolab/beta-access.json`, never the repo or the chat. The
  script drives headless Chrome over the DevTools protocol (Node's built-in WebSocket) and
  adds the token **only** to requests for the beta host — a global extra header would send
  the secret to every third party the page calls. Output: full-page PNGs at 390 px and
  1440 px in the temp folder (not the repo: the deploy uploads the working tree whatever
  `.gitignore` says) and every console error / exception. In Git Bash run it with
  `MSYS_NO_PATHCONV=1`, or "/comets" arrives as a Windows path. First run caught what no
  test did: a stray comment line had silently voided the whole `.page-note` rule, so every
  About section was missing its card.
- **CSS has no linter here.** `npm run lint` checks JS only; a bad comment or brace in a
  stylesheet fails silently, rule by rule. After a CSS edit, screenshot the page.
- **Space Weather in plain words (`spaceweather-explain.js`, 2026-11-20).** spaceweather.js hands
  over the NOAA scales, Kp and the asteroid list; this renders **What it means tonight**
  (aurora odds, storm, radio/GPS/satellites, closest asteroid) and the pop-ups. Aurora
  odds use **magnetic** latitude (dipole pole ≈ 80.8°N, 72.7°W) against the aurora panel's
  Kp→reach table: at/above reach = likely, within 5° = low on the horizon. Every
  `details.has-why` (scales, readings, cycle tiles, alerts, flare explainer) opens in the
  shared pop-up — one delegated handler; without scripts they still unfold. Region cards
  carry their NOAA record in `data-ar`; NOAA writes the magnetic class as words or letters
  ("BG" = Beta-Gamma), both decoded. Asteroid cards keep "tap to trace the path" and gain
  **ⓘ More** (stopPropagation, so it doesn't trace). The asteroid safety line quotes NASA's
  actual claim (no known asteroid > 140 m with a significant chance of impact in 100 years).
  Solar-wind density is gone since NOAA's 1-day feeds were retired (summary feeds only).
  Storm grade = the higher of NOAA's G scale and the grade Kp implies, because the two feeds can
  disagree for hours. "High in the sky" uses NOAA's overhead rule (66° magnetic at Kp 0, 2° less per
  Kp step); the page's Kp table is the wider "visible to" limit (2026-12-24).
- **Missions browse (2026-11-20).** A filter bar (search, agency, destination, decade,
  status, crewed/robotic, sort) over a card grid. **Each card links to the mission's own
  page (2026-12-05, #p8gz3 step 5):** one template, `mission.html`, served at
  `/mission?id=<id>` — a query string rather than 162 files or a Function for
  `/missions/<id>`, so it stays a plain static page with no build step and no Functions
  cost. `mission-page.js` fetches `data/missions.json`, finds the id (unknown id → a "not
  found" note linking back), sets the title, renders `MissionStory.html()`
  (`mission-story.js`, the renderer the old pop-up used) and calls `MissionStory.hydrate()`,
  which runs the panel modules (recap, launch tracker, probe position, journey map) on the
  page — they only ever query inside what they're given. It also hands the catalogue to
  `MissionReplay.setCatalogue()`, which the replay and journey maps look missions up in.
  Old `/missions#<id>` links forward to `/mission?id=<id>` (unless the hash names an
  element on the page, e.g. the skip link's `#main`). The template has no share/canonical
  block and is not in the sitemap: `gen-meta.js` writes static tags per file, and these
  pages differ only by query string. `dest` was added to all 118
  entries as a text insert after each `"group"` line (never re-serialise missions.json).
  The About card's counts are filled from the data so they can't go stale.
- **Currents detail views** now cover 13 programs (Gaia added 2026-12-05 for DR4); the 6 added 2026-11-20 (DESI, Simons
  Observatory, EHT, Advanced LIGO, ALMA, SKA) were researched and adversarially
  fact-checked by workflow (28 corrections) and carry `checked` tags.
- **`sun-moon.js` accuracy:** the Moon uses the 14 largest Meeus (ch. 47) longitude terms.
  Check any edit against Meeus Example 47.a (1992-04-12 0h TD, λ = 133.163°) and a known
  eclipse (elongation ≈ 0°/180°): a first version had four term signs flipped and was
  ~2° off — enough to move quarter-phase times by 3 h — while "99.8% at full Moon" still
  looked right. Illumination near full or new Moon is a poor test; use the phase *times*.
- `script-src` and `style-src` carry `'unsafe-inline'`. One page
  (`telescope/eyepiece-tool.html`, owner-only) has a ~10 KB inline `<script>` block (the home page's moved
  to `assets/home.js` in 2026-11) and
  there are 36 inline `style=` attributes. Removing `'unsafe-inline'` means
  externalising those first; hashes would break on every edit.
- `media-src` is `'self' blob: data:` only. It listed `https://svs.gsfc.nasa.gov`
  for the Artemis II mission video until that tracker was removed (2026-10). A
  page that adds off-site `<video>`/`<source>` again needs the host back here
  *and* in `privacy.html`.
- **`script-src` must list `https://static.cloudflareinsights.com`, and
  `connect-src` `https://cloudflareinsights.com`.** Pages injects the Cloudflare
  Web Analytics beacon into every page from that host. The CSP did not list it
  from launch until 2026-08-27, so the browser blocked it on every page view:
  no analytics were ever collected, nothing surfaced the failure, and
  `privacy.html` described a beacon that never ran. If Web Analytics is ever
  switched off in the Pages dashboard, remove both hosts *and* fix
  `privacy.html` in the same change — the mismatch is invisible otherwise.
- **`https://analytics.thegnus.net` is in both `script-src` and
  `connect-src`** for site-analytics, our own anonymous counter (added
  2026-10-19). `astro-shell.js` injects the script on every page *except* the
  owner-only ones (first path segment in `PRIVATE`), so their names never reach
  the counts. The script posts daily-counter batches by `sendBeacon` to
  `/v1/collect` on the host it was loaded from — which is why it can't be
  vendored into `assets/vendor/`: a local copy would beacon to this site. It
  stands down on localhost and for DNT/GPC. Same rule as Web Analytics: drop
  the host and the `privacy.html` paragraph together. Moved from
  `analytics.happening-now.net` on 2026-12-19. The old host left the CSP the
  same day, before the move reached production, so both go live in one
  deploy (that domain lapses Apr 9, 2027). `astro-shell.js` is loaded with a
  `?v=` stamp and the service worker is network-first, so a stale copy at
  worst misses a few counts; it can't break a page.
- `_headers` is applied by the static-asset pipeline. Pages Functions build
  their own responses, so anything that must hold on `/api/*` belongs in the
  Function.

### Sharing, indexing, accessibility

**Open Graph / Twitter / canonical** are real static tags in each page's
`<head>`, generated by `node tools/gen-meta.js` between `share:start` and
`share:end` markers. They cannot be injected by `astro-shell.js`: a crawler
fetching a page never runs the script, so a client-side approach would leave
every shared link a bare grey URL — the exact problem this fixes.

The share image is `brand/astrolab-og.png` (1200x630), rendered from
`tools/og-card.html` by `node tools/make-og-image.js` using headless Chrome —
no image library. Regenerate after a brand change.

**sitemap.xml** lists the 17 public pages only. Observatory and Telescope are
absent by design, and so are they from `robots.txt`: they 404 without the
unlock cookie, and a `Disallow:` line would announce that they exist.
`robots.txt` does disallow `/api/` — crawling it indexes nothing and costs a
Function invocation plus an upstream request each time.

**Internal links are extensionless, and that is load-bearing.** Pages serves
`/spaceweather.html` as a 308 to `/spaceweather`, while the sitemap and every
canonical tag name the clean URL. For months the nav in `astro-shell.js` linked
to the `.html` form, so Googlebot met a redirect on every link on every page and
Search Console raised *"Page with redirect"* against both properties (August
2026). Nav, footer, brand and in-page links all use the clean path now. When
adding a link to another AstroLAB page, write `/messier`, never `messier.html` —
the redirect still works for humans, but it costs a crawl hop each time.

**www 301s to the apex** in `functions/_middleware.js`. Both hostnames resolve to
this Pages project, so every page was previously served twice; the canonicals
pointed at the apex, so the duplicates were not ranked, but they still consumed
crawl budget. Pages' `_redirects` cannot match on hostname — domain-level
redirects are explicitly unsupported — and the root middleware already runs once
per page view, so the redirect lives there for free. Caveat: `_routes.json`
excludes the static asset paths, so www copies of `/robots.txt`, `/sitemap.xml`
and `/assets/*` are not redirected. Both files name apex URLs regardless.

**Pages carry static prose because crawlers see the page before the JavaScript
does.** `/glossary` served 23 words of real text, `/messier` 34, `/launches` 39 —
everything else arrived by `fetch`. Google renders JS, but thin first-pass HTML is
the usual road to *"Crawled – currently not indexed"*. Each of those pages now
ends with a `.page-note` block (styled once in `astro.css`) carrying a couple of
paragraphs of genuine background, which lifted them to 130–240 words before any
script runs. It is real page copy, not crawler bait — write it that way.

**Accessibility.** `astro-shell.js` injects a skip link as the first focusable
element on every page, targeting `#main` (added to every `<main>`).
`aria-live` is deliberately narrow: the Space Weather update stamp and alerts
panel, and the box under a mission recap's timeline (so a step announces itself during Play). Marking the whole refreshing panels
live would make a screen reader re-read everything every five minutes, which is
worse than saying nothing.

### `/api/fireball` cost

Each result row is annotated with the nearest populated place, because most
fireballs are over open ocean and a plain reverse-geocode returns nothing. That
lookup used to scan all 12,181 bundled GeoNames cities per row — ~609,000
haversine calls at `limit=50` — and `cf: { cacheTtl }` cached only the upstream
JPL fetch, so it re-ran on *every* request.

Two changes: cities are bucketed by whole degree of latitude and the search
walks bands outward, stopping once the next band cannot beat the best distance
found (exact, since great-circle distance is never less than the latitude
separation) — measured at 10.5× fewer calls, verified identical to the linear
scan across 4,012 points including Point Nemo, both poles, and the antimeridian.
And the *composed* response is now cached under its normalised parameters, so
the enrichment runs at most once per hour per edge instead of per request. The
cache surface is bounded at 50 limits × 10 sorts, so the query string can't be
varied to force endless misses.

## Owner-only surface (hide, not secure)

Observatory (a personal journal), Telescope (drives real hardware) and the two
upload pages are not part of the public site. The shared logic is in
[`functions/lib/private-gate.js`](../functions/lib/private-gate.js), applied at
four places:

| Surface | Gated by |
| ------- | -------- |
| `/observatory/`, `/telescope/` | their own `_middleware.js` (directory pattern) |
| `/capture` | `functions/_middleware.js` — it sits at the root, where the directory pattern can't reach; matched after stripping `.html` and a trailing slash |
| `/admin`, `/admin/upload` | **not** this gate: Cloudflare Access plus a JWT check in `functions/admin/_middleware.js` (see Admin above). Once past it, that middleware also sets the unlock cookie (`unlockCookie()`), so opening `/admin` shows Observatory/Telescope in the menu on that host |
| `/api/captures` | `isUnlocked()` checked in the route |
| `/media/*` | `functions/media/_middleware.js` |

**Gating a route does not evict what the edge already cached.** `/media/*` used
to answer `cache-control: public, max-age=31536000, immutable`, so Cloudflare
held those objects at the edge for a year. After the gate shipped, a
cache-busted request 404'd correctly while the bare URL still returned the
cached image — `cf-cache-status: HIT`, `Age:` climbing. The header is now
`private`, which stops *new* responses being shared, but existing entries have
to be purged by hand (Cloudflare dashboard → Caching → Purge Cache). **Any time
a public route becomes private, purge it in the same sitting.**

**It has to be all of them.** Until 2026-08-27 only the two pages were gated,
which hid the curtain and not the door: `/api/captures` answered any
unauthenticated GET with the entire manifest — every title, target, gear note,
date and media path — and `/media/*` streamed each file to anyone holding one of
those paths. Uploads also keep originals byte for byte (`assets/admin.js` posts
the `File` as-is; only the canvas-generated thumbnail loses metadata), so an
original still carries whatever EXIF the camera wrote, GPS included. Fine behind
the gate; not fine in front of it.

| Request | Result |
| ------- | ------ |
| `?key=<PRIVATE_KEY>` | Sets cookie `astrolab_private=1` (1 year), 302 to the clean URL |
| Cookie present | `next()` — page serves normally |
| Neither | Serves `404.html` with status 404, identical to any missing page |
| `?lock=1` | Clears the cookie — preview the site as the public sees it |

`assets/astro-shell.js` reads the same cookie and filters both entries out of the
nav when locked, so the public site shows no trace of them. It also suppresses the
bridge-status badge, which links to Telescope.

> **This is concealment, not authentication.** The cookie is deliberately
> JS-readable (the nav needs it) and the key travels in a URL. It defeats crawlers
> and casual discovery — nothing more. Don't put anything sensitive behind it; use
> the `ADMIN_TOKEN` tier for that.

`PRIVATE_KEY` is a Pages secret, never committed:
`wrangler pages secret put PRIVATE_KEY --project-name astrolab`. **If it is unset,
both pages 404 for everyone including the owner** — that's the failure mode to
check first if they stop loading.

## Important behaviours & gotchas

- **Everything in the root is public — including dotfiles.** Pages serves the
  whole deploy directory (`/.gitignore` is publicly readable). `_redirects`
  **cannot** 404 a file that exists (404 isn't a valid redirect status). To hide
  local-only paths (`/docs`, `/bridge`, `/tools`) we use a Pages Function
  (`_middleware.js`), which runs *before* static serving and returns a 404.
- **`bridge/` and `tools/` run on the owner's machine**, not on Cloudflare —
  they're in the repo for convenience and 404'd from the live site.
  The bridge tees its console output, timestamped, to `~/astrolab-bridge.log`
  (home folder, not the repo — the deploy root is public); it's the only record
  of a failed connection, since the site never sees the bridge.
- **`bridge/sky-alerts.js`** ("worth going outside" pings) is a separate script
  from the bridge, because the bridge only runs while the owner is already at
  the mount. Windows Task Scheduler runs it every 30 min (`conhost --headless`,
  so no window flashes). It checks NOAA Kp (dark + Kp ≥ threshold; only twice a night, the first dark run and one ≥6 h later, tracked as `aurora` in the state file — space weather is reviewed twice a day, while the ISS check needs the 30-min cadence), Open-Meteo
  hourly cloud (3+ dark hours ≤ 20%), the ISS (CelesTrak elements, cached 12 h
  in state as CelesTrak asks; SGP4 via vendored `bridge/vendor/satellite-js-5.0.0`;
  low-precision Sun + cylindrical Earth shadow for "lit ISS, dark sky"), and the
  site's own `/api/ical`, filtered to ~50 events a year (major showers, eclipses,
  planet–planet conjunctions, occultations of planets, oppositions, elongations,
  comet peaks — the feed has ~500, mostly noise). Each new alert is POSTed as
  `{event,title,message,at,url}` to a Home Assistant webhook on the LAN. The
  public site never reaches Home Assistant, and must not. Config
  (`~/.secrets/astrolab/astrolab-alerts.json`: webhook, lat/lon, thresholds), sent-keys state and
  log all live in the home folder, because the webhook URL is effectively a
  password. Each check is try/caught alone so one dead source doesn't silence
  the rest; an alert that fails to send isn't marked sent, so it retries next
  run. `--dry-run` prints, `--test` sends one ping; `require()`-ing the file
  exposes the checks without running them, for forcing each one to fire.
- **No `node_modules` in the project.** Linting runs via `npx` (`npm run lint`)
  so a direct upload never sweeps up a dependency tree.
- **Defensive rendering:** space-weather panels load independently; wrap new
  panels in try/catch so one upstream outage can't blank the page.
- **Fireball freshness is judged against NASA, not the calendar.** CNEOS posts
  sporadically and in batches, so a fixed 30-day age rule failed a run
  (2026-11-03) whose copy matched NASA's exactly. `check-currency.js` now also
  asks the JPL API for its newest event and is stale only if ours is older.
- **The launch seeder retries LL2's 5xx, not just its 429.** LL2's gateway
  times out (504, after ~60 s) on roughly one page in a few runs; with no retry
  that one page failed the whole "Seed caches" run and emailed the owner — five
  times in November 2026. `tools/seed-launches.js` now waits 20 s and retries a
  5xx up to twice. Fetched pages are cached, so a retry costs one request.
- **The currency check retries before it cries wolf.** `tools/check-currency.js`
  gates the seed workflow, so a third party's bad minute emails the owner about
  data that was never stale — one 504 from the news API did exactly that. Each
  request is now bounded (15 s) and retried 3× with a 3 s backoff: a 429 is
  forgiven outright, a 5xx only if it clears. Bodies the check doesn't read are
  cancelled; an unread one holds its socket open and once left the job idling
  four minutes past its final line, against what was then a 10-minute cap (now
  15, to leave room for the seeders' longer backoffs). The check also runs with
  `if: ${{ !cancelled() }}`, so a seeder failing above it doesn't switch off the
  step that says what the site is actually serving — the job still fails, the
  email just arrives with the diagnosis in it.
- **Clean URLs:** Pages 308-redirects `/page.html` → `/page`. Because of this, any
  new gated directory must be verified at *both* `/thing` and `/thing/` — a gate
  that only catches one form leaves the page reachable.
- **The sky-tonight digest is the one feature that depends on a machine
  Cloudflare can never reach.** The ai-engine (AI Engine and Tools project)
  answers only on its owner's Tailscale network, and even there it can be
  asleep. `.github/workflows/sky-digest.yml` joins that tailnet for the one job
  that needs it (`tailscale/github-action`, an ephemeral device tagged
  `tag:ci`), then runs `tools/build-digest.js` once a day. The engine call is
  never load-bearing: any failure to reach it, or a reply with no recognisable
  answer field, falls straight through to a plain-data blurb built from
  AstroLAB's own `/api/ical` + moon phase, and that's what gets published
  instead. `/api/digest` (R2 only, no live upstream to fall back to the way
  `/api/ical` has one) returns `null` if the digest is missing or more than 36h
  old, and `thismonth.js` treats `null` the same as "nothing to show" — the
  block just stays hidden, exactly like an unreachable feed elsewhere on the
  site. See `docs/tools.md` for the secrets this workflow needs.
  Because a green run proves nothing about the engine, the MAINTENANCE.md
  check reads the published `source` instead (`tools/digest-fresh.mjs`: fails
  unless it is `ai` and under 2 days old). The engine call is tried twice, 20 s
  apart: on 2026-12-22 the engine was reachable but its own web search came
  back empty ("No results found"), a one-off that a second try usually clears.

## Installable app (PWA)

`assets/astro-shell.js` injects `<link rel="manifest">` and registers `/sw.js` on
every page, so Chrome offers "Install app". `sw.js` is **not a cache**: all
content is live data, so it handles only failed page navigations (serving
`/offline.html`) and passes everything else through. Don't add page or API
caching there without thinking about stale launch / space-weather data. `/sw.js`
and `/offline.html` are excluded in `_routes.json` so the root middleware
doesn't run on them.

## Tooling & conventions

- **Lint:** `npm run lint` / `npm run lint:fix` — ESLint 9 flat config
  ([`/eslint.config.mjs`](../eslint.config.mjs)); browser scripts lint as
  `script`, Functions/tools as `module`. Rules: `no-unused-vars`,
  `no-unreachable`. Run before committing JS.
- **One IIFE per page**; shared helpers are the exception. Never hand-roll the
  top bar/footer — `astro-shell.js` owns them and highlights the active tab.
- **Secrets** (upload passphrase, `SEED_TOKEN`/`ADMIN_TOKEN`, optional
  `LL2_TOKEN`) are set in the Pages dashboard / `wrangler`, never committed.
- **Docs stay in sync:** these summaries are source of truth (rule in
  [`/CLAUDE.md`](../CLAUDE.md)). A `tools/hooks/pre-commit` hook (enable with
  `git config core.hooksPath tools/hooks`) warns when code is committed without a
  `docs/` update; `.gitattributes` keeps the hook LF for Git-for-Windows.
