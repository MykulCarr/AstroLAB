# AstroLAB — working rules for Claude

AstroLAB is a personal astronomy dashboard + observatory journal on Cloudflare
Pages (static site + Pages Functions, R2 storage). No framework, no build step.

## Documentation is the source of truth — keep it current

Three docs in `docs/` are the canonical description of this project. **Treat them
as authoritative**, and **update them in the same commit as any major change:**

| Doc | Covers | Update when… |
| --- | ------ | ------------ |
| [docs/EXECUTIVE-SUMMARY.md](docs/EXECUTIVE-SUMMARY.md) | what it is + what each section does (plain language) | a page/section is added, removed, renamed, or its purpose changes |
| [docs/ENGINEERING-SUMMARY.md](docs/ENGINEERING-SUMMARY.md) | how it works — architecture, data flow, per-feature behaviour, gotchas | a feature's mechanism, data source, caching, or auth changes; a new gotcha is learned |
| [docs/STRUCTURE.md](docs/STRUCTURE.md) | file/route map + conventions | a file, page, API route, binding, or convention is added/moved/removed |

**What counts as a "major update":** a new page or section; a new/changed/removed
API route or Pages Function; a new external data source or a change to caching;
an auth/secret change; a new R2 binding or storage key; a change to the deploy
flow or build tooling; anything that makes the existing docs wrong.

**The routine (do this after every major update):**
1. Make the code change.
2. `npm run lint` (must be clean — see `eslint.config.mjs`).
3. Update the affected doc(s) above so they're true again.
4. Commit code + doc together; deploy.

If a change makes a doc wrong and you don't fix it, the doc has failed its job —
fixing the doc is part of "done," not optional follow-up. A weekly scheduled
audit (`.claude/scheduled_tasks`) is a safety net, **not** a substitute for
updating docs as you go.

## Privacy posture — what leaves a visitor's browser

Audited 2026-08-27. The site keeps **nothing** about individual visitors: no
accounts, no visitor cookies, no visitor database, no WebSocket.
Every write route is behind `requireAdmin` except **`POST /api/feedback`**
(2026-11-22): the footer form stores only what the visitor types (email only if
they tick "Contact me back"), never IP/UA/country, and the health job deletes
each note once it has emailed it. Since 2026-10-19 the other exception
by design is **site-analytics** (`analytics.thegnus.net`, our own
collector): a `sendBeacon` of anonymous daily counters, no ID, no cookie, off
for DNT/GPC and skipped on owner-only pages — see docs/ENGINEERING-SUMMARY.md.
Keep it that way — three rules follow from the audit.

- **Never point client code at a third-party asset host.** It is not the obvious
  trackers that leak, it is the convenient ones. The sky chart used to pull six
  scripts, a stylesheet and ~1.3 MB of catalogs from `cdn.jsdelivr.net`, which
  handed a CDN a record of every visit to `/sky` — and executable code on the
  page, so also a supply-chain risk. It is now in `assets/vendor/`. Fonts,
  icons, embeds and image CDNs are all the same trap: vendor them or proxy them.
- **Prefer the Function as a shield.** `/api/{launches,neo,sbdb,fireball,ical,probes,comets}`
  forward **none** of the visitor's headers or IP upstream, so JPL and
  In-The-Sky see the Worker rather than the reader. That is a real privacy
  feature — don't "fix" it by passing headers through.
- **The CSP is load-bearing, in both directions.** It is derived from what the
  site actually loads, so a new host is blocked until listed — which is the
  point, and also how Cloudflare Web Analytics sat silently blocked for months
  while `privacy.html` claimed it ran. Adding a host and updating `privacy.html`
  are one change, never two.

What still legitimately leaves the browser, and why:

| Destination | Carries | Why |
| --- | --- | --- |
| Cloudflare | edge logs (IP/UA/URL), NEL error reports, the `/cdn-cgi/` bot-detection script, the Web Analytics beacon | hosting + cookieless analytics |
| `analytics.thegnus.net` | IP (hashed with a daily-destroyed salt), section names, time-on-page ranges, outbound hostnames, country + city (Cloudflare’s guess; cities under 5 visits grouped) | our own anonymous usage counters, every public page |
| `api.spaceflightnewsapi.net` | IP + referrer | headlines, on **every home page view**, every planet page view (/mars, /jupiter, …), every /moon view and every big-program page view (/jwst, /gaia, …) |
| `api.open-meteo.com`, `geocoding-api.open-meteo.com` | **lat/lon rounded to ~1 km** (2 dp, `coarse()` in `assets/sky.js`), or a typed place name | sky-chart place lookup, time zone and hourly clouds; the home "Tonight" tile's clouds, only once a place is saved on /sky — the only third party that gets a location |
| `services.swpc.noaa.gov` | IP + referrer | space-weather readings and the auroral-oval images |
| `api.helioviewer.org` | IP + referrer | 16 solar frames per filter on Space Weather |
| `www.sgo.fi` | IP + referrer | the Sodankylä all-sky frame |
| `thespacedevs-prod.nyc3.digitaloceanspaces.com` | IP + referrer | one rocket thumbnail per card on Launches |
| `www.youtube-nocookie.com`, `www.dvidshub.net` | IP + referrer, **only after a tap** on a video | fireball YouTube clips; AARO case videos on Skywatch |

Every one of those is named in `privacy.html`. If you add a destination, add it
there too — that page is part of the change, not follow-up.

**Uploads keep originals byte for byte.** `assets/admin.js` posts the `File`
as-is; only the thumbnail goes through a canvas, which is what strips metadata.
So an original in R2 still carries whatever EXIF the camera wrote, GPS included.
That is why `/media/*` is gated (see below) — if you ever un-gate it, strip EXIF
first.

**Two things deliberately not done**, so they don't get re-proposed as ideas:

- *Proxying the launch thumbnails* through a Function like the rest. DigitalOcean
  Spaces is The Space Devs' image host, not an ad network, and a proxy would put
  every thumbnail on the Functions free tier. Disclosure was judged proportionate.
  Revisit only if the volume or the host changes.
- *Removing `'unsafe-inline'`* from `script-src`. One page (the eyepiece tool) carries ~10 KB of
  inline `<script>` and there are 36 inline `style=` attributes; hashes would
  break on every edit. See docs/ENGINEERING-SUMMARY.md.

**Making a public route private is two steps, not one.** Changing the route only
changes future responses; Cloudflare still serves whatever it cached under the
old headers. `/media/*` demonstrated it live — gated, and still returning the
image from edge cache. Purge in the same sitting, then re-check with the bare
URL, not a cache-busted one.

### The owner-only surface is four gates, not one

`/observatory/` and `/telescope/` 404'd correctly while `/api/captures` served
the entire manifest to anyone and `/media/*` streamed every file. Gating a page
does not gate what the page fetches. The full list is in the header comment of
`functions/lib/private-gate.js` — read it before adding anything to that surface.

## Other standing rules

- **Lint before committing JS:** `npm run lint`. No `node_modules` in the repo —
  linting runs via `npx` so direct-upload deploys stay clean.
- **Deploy:** `npm run deploy` (= `wrangler pages deploy . --project-name
  astrolab --branch main`, then `tools/prune-deploys.mjs` deletes all but the
  newest 5 deployment copies). `npm run prune` on its own is a dry run.
- **Beta first:** `npm run deploy:beta` puts the same build on
  `beta.astrolaboratory.net` (behind Access, own `astrolab-beta` bucket). Try
  risky changes there before deploying `main`. `npm run beta:data` copies live's
  launches/fireballs/feed into beta first, so the two compare like for like.
- **Card work (the content rework):** read [docs/HANDOFF.md](docs/HANDOFF.md) first (Mike's credo, where it stands, the next
  card) and rewrite it before you stop. Then follow [docs/CARD-RECIPE.md](docs/CARD-RECIPE.md). It happens on the
  local-only branch `sketches`, checked out at `C:\TEMP\AstroLAB-beta-desk`. Never push that branch.
- **Don't hand-roll the top bar/footer** — `assets/astro-shell.js` owns them.
- **Everything in the deploy root is public, including dotfiles.** Hide
  local-only paths with a `functions/<dir>/_middleware.js` (returns 404);
  `_redirects` can't 404 an existing file.
- **`.gitignore` does not keep a file off the site.** `wrangler pages deploy .`
  uploads the working directory and never reads `.gitignore`, so an ignored file
  is invisible in the repo *and* served in production. `TODO.md` and
  `AstroLAB.code-workspace` both shipped this way and were returning 200 until
  2026-08-27. When auditing what is public, work from `ls`, not `git ls-files`.
- **Open questions** live in `data/open-questions.json`: facts we searched for
  and could not confirm (Juno's status, New Glenn's cause, …). The weekly
  "Curation check" lists every `open` one and the weekly digest email repeats
  them; the check fails only if one sits unresolved for 60 days. On a curation pass, re-search each one: fix the page and delete the entry, or set
  `status: "paused"` with a note when no official word is ever expected. Never
  state an unconfirmed fact as settled — label the page as unconfirmed instead.
- **Staying current with the news:** start every curation pass with
  `node tools/news-vs-pages.mjs --days 14` (the weekly digest repeats it as "In
  the news", and a Saturday "📰 AstroLAB news" email lists the past week's). It lists headlines naming a Missions/Currents entry or a Deep Sky subject (each topic's `news` words), from the aggregator, NASA/ESA and the big observatories' press feeds; check each
  against the page and update it from an official source (NASA/ESA/JAXA, the
  operator), not the headline alone. `node tools/milestones.mjs` lists
  scheduled milestones that have passed or are coming up, and the health job
  emails the day after one passes — so give every scheduled beat a real date
  (`journey.next.when`, or a story date marked "planned …"); an undated "soon"
  can never be caught. Edit `data/missions.json` one entry at a
  time — re-serialising the whole file rewrites `0.0` as `0` across replays.
  Every entry you verify — Missions, Currents or Impacts — gets
  `checked: {date, source, url, changed}` (rendered by `assets/provenance.js`; schema in
  `data/README.md`) — the reader sees it, so name the source you actually used.
  Finish the pass by setting `reviewed` for the sections you checked in
  `data/sources.json` — /sources shows it publicly.
- **Every image shown gets a visible credit** beside it (a `title` tooltip
  doesn't count — phones never show it) plus a line on `/sources`. NASA/NOAA
  are public domain but still named; launch thumbnails are covered by the
  Launch Library 2 credit on `/launches`. No ESA image is used today — if one is
  added, it needs "ESA/<team>" plus a link to CC BY-SA 3.0 IGO, and
  `/sources` must stop saying no ESA imagery is shown. Keep each vendored
  library's licence file beside it (`assets/vendor/`).
- **Secrets** live in the Pages dashboard / `wrangler`, never in the repo. Local
  secret files live in `~/.secrets/astrolab/` (moved there 2026-12-03):
  `beta-access.json` (Access service token, read by `tools/beta-shot.mjs`),
  `beta-admin-token` (beta's `ADMIN_TOKEN`, used by hand), `beta-private-key.txt`
  (beta's Observatory unlock key; keep it letters and numbers — a `#` in `?key=` never reaches the server) and
  `astrolab-alerts.json` (HA webhook, read by `bridge/sky-alerts.js`).
  Logs/state (`~/astrolab-alerts.log`, `-state.json`) stay in home.
- **`YOUR-TURN.md` (git-ignored)** is the checklist of steps only Mike can do —
  hardware tests, sign-ins, posting, watching for replies. Add a line whenever
  you need him; tick one off only after checking it's really done, not on his
  word alone. Project work stays in `TODO.md`. It is 404'd on the site by
  `functions/_middleware.js`, because `.gitignore` alone would not keep it off.
- **Session notes live at `docs/NOTES.md`**, not the repo root — `docs/` is 404'd,
  so internal notes stay off the public site. Append there; don't create a new
  root `NOTES.md`.
- **Owner-only pages** (`/observatory/`, `/telescope/`) are gated by
  `functions/lib/private-gate.js` and hidden from the nav by `astro-shell.js`.
  It's concealment, not auth — never put anything sensitive behind it. Pages in a
  subdirectory need **absolute** asset paths (`/assets/…`).
