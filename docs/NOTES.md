# AstroLAB — Notes

## 2026-08-16

**Missions backfill — complete (115/115).** The Missions page had 93
placeholder entries ("Full mission story coming soon"). Used a background
multi-agent Workflow (one drafting agent per mission, JSON-schema structured
output, run in three batches across two account session-limit resets) to write
full stories — significance, story beats, firsts/challenges/legacy, stats,
crew, links — matching the existing hand-written style (Apollo 8, Apollo 11,
Voyager 1, etc.). A Node merge script (`tools/merge-missions.js`) spliced the
drafts back into `assets/missions-data.js`, live-checking every generated link
via HTTP HEAD/GET and silently dropping any that didn't resolve (about a dozen
did — Kepler, Deep Impact, Mir, Electron, New Glenn, Explorer 1, and others —
those entries just have no `links` block rather than a dead one).

Every mission on the page now has a full story; `npm run lint` is clean.

Ran into the account's session/usage limit twice mid-run ("You've hit your
session limit"); resuming a Workflow via `resumeFromRunId` requires re-passing
the full `args` array too — it is *not* carried over automatically, and omitting
it throws `undefined is not an object (evaluating 'args.map')`. Completed
agents replay from cache once `args` matches again — this is how the run was
split into three passes without redoing already-drafted missions.

## 2026-08-05

**Impacts catalogue refresh.** Grew the Impacts page from 33 to 46 events. Added
a new "Predicted impacts" category — all 10 asteroids ever detected before
hitting Earth (2008 TC3 through 2024 XA1) — plus three recent witnessed falls
(Charlottetown 2024, Koblenz and Houston 2026). All facts verified against
Wikipedia/ESA/NASA sources before writing, since this ships with real links.

**Architecture map.** Built and published an Artifact
(`docs/EXECUTIVE-SUMMARY.md`/`ENGINEERING-SUMMARY.md`/`STRUCTURE.md` are still
the source of truth in-repo; the Artifact is a visual companion, not a
replacement) after reading every page's own header comment and cross-checking
against the docs. Found two stale spots and fixed them: the Missions page docs
never mentioned its live Artemis II tracker (the page's actual headline
feature), and `telescope.js`'s comment still said "NexStar commands" though the
bridge switched to the Celestron AUX protocol a while back.

**Trim-the-fat audit.** Did a real audit (every Function route, every page
link, every asset/data file, DOM-id and CSS-class cross-references) — the
codebase came back clean. No orphaned code found beyond the Artemis II tracker
(dormant on purpose, since `missions.html` doesn't currently render its
container — kept as-is per instruction, presumably for the next mission).

**Pop-out expand for maps/graphics.** New shared `assets/astro-expand.js`:
click a small ⛶ button and a panel's *actual DOM node* relocates into a
full-size overlay (true fullscreen on phones) instead of being rebuilt, so any
pan/zoom/rotate state and event listeners survive untouched. Wired to the NEO
orbit map, solar disk viewer, and aurora ovals on Space Weather, and The Sky's
star chart. Left the Arctic cam row alone (it's a link list, not a graphic to
enlarge) and Observatory alone (already has its own working lightbox).

Testing this for real (Playwright + `wrangler pages dev`, both desktop and
iPhone emulation — not just eyeballing screenshots) caught three real bugs
before they shipped: the overlay's close button collided with the NEO map's
own zoom buttons; a panel that redraws on its own 5-min timer could nest a
second overlay if clicked at the wrong moment; and the trigger button stayed
visible inside its own expanded view because `astro-expand.js`'s own
`display: flex` CSS outranked the `hidden` attribute at equal specificity.

Also corrected the record on an earlier claim this session: I initially
reported a "pre-existing mobile layout bug" on the Impacts page, based on a
headless-Chrome screenshot method that — it turned out — wasn't honoring the
viewport meta tag and wasn't actually rendering at phone width at all. Re-
tested with proper Playwright device emulation; there was no bug. Worth
remembering for next time: `msedge --headless --screenshot --window-size=W,H`
does **not** reliably emulate a narrow mobile viewport — use Playwright's
`devices[...]` presets instead when phone-width behavior actually matters.

**Next up:** nothing queued from this session. The two pre-existing open
items (real-hardware test of the mount bridge, real-hardware test of the
phone-capture flow) are still open in `TODO.md`.

## 2026-08-27 — Privacy audit: what leaves the browser, and what the gate missed

Prompted by the open TODO ("is my site collecting any data … can u identify any
data being sent out"), and modelled on the same pass just done in happening-now.

**The headline: the site collects nothing of its own.** No accounts, no visitor
cookies, no visitor database, no forms, no `sendBeacon`, no WebSocket, and every
write route is behind `requireAdmin`. The `/api/*` proxies forward none of the
visitor's headers or IP upstream, so JPL and In-The-Sky see the Worker, not the
reader — that is a real privacy feature, not an accident. No Google or Bing
involvement beyond search-console verification.

Four things were wrong anyway.

1. **The star chart loaded from jsDelivr** — six scripts, a stylesheet and
   ~1.3 MB of catalogs on every `/sky` visit. Third-party *executable* code, and
   a per-visitor record handed to a CDN. Now vendored to
   `assets/vendor/d3-celestial-0.7.35/`. `celestial.js` requests all nine data
   files unconditionally whatever the config says — that's why all nine are
   copied. `cdn.jsdelivr.net` is out of the CSP entirely.
2. **Cloudflare Web Analytics had never once run.** Pages injects the beacon from
   `static.cloudflareinsights.com`; the CSP didn't list it, so the browser
   blocked it on every page view since launch. Nothing surfaced the failure —
   a blocked script is silent — while `privacy.html` told visitors it ran. Both
   hosts added; `privacy.html` now says outright that the section was wrong.
3. **Two destinations were undisclosed** — DigitalOcean Spaces (a rocket
   thumbnail per card on Launches) and `sgo.fi`'s all-sky camera, plus
   Cloudflare's `/cdn-cgi/` bot-detection script and NEL reporting. All named now.
4. **The owner-only gate covered the pages and nothing else.** `/observatory/`
   404'd correctly while `/api/captures` handed any unauthenticated GET the whole
   manifest and `/media/*` streamed every file. `/capture` and `/admin` were
   served to anyone. Now four gates share one cookie.

### Things worth remembering

- **A page gate is not a data gate.** Gating `/observatory/` felt done and wasn't;
  what the page *fetches* needed gating separately. Ask that question every time.
- `/media/*` was also answering `cache-control: public`, which invites a shared
  cache to hand an owner-only file to a browser with no cookie. Now `private`.
- **Uploads keep originals byte for byte** (`admin.js` posts the `File` as-is;
  only the canvas thumbnail loses metadata), so an original still carries camera
  EXIF, GPS included. The one image live today has EXIF but no GPS. Fine behind
  the gate; strip EXIF first if `/media/*` is ever opened up.
- `wrangler pages dev` would not serve this project at all — even untouched
  assets 404'd, on both `pages dev .` and `pages dev`. Worked around by
  exercising the middleware modules directly in Node with synthetic `Request`s,
  which turned out to be a sharper test anyway: locked/unlocked on all four
  surfaces, public pages and hidden config files unaffected, `?key=`/`?lock=1`
  still behaving. Worth revisiting why dev is broken before the next Functions
  change — losing local Functions testing is a real cost.
- **I repeated the mistake this file already warns about.** Used
  `chrome --headless --screenshot --window-size=390,844` for the phone check,
  which does not honour the viewport meta tag, and reported a "pre-existing 390px
  overflow" on `/sky` off the back of it. That claim is unverified — treat it as
  unknown, not as a known bug. What *is* sound is the comparison: local and
  production rendered pixel-identical under the identical method (259,114 vs
  259,121 bytes), so the vendoring changed nothing visually. Use Playwright
  device presets when phone-width behaviour actually matters.

**Next up:** the four commits are on `main` and **not deployed** — production
still serves the old code, so `/api/captures`, `/media/*`, `/capture` and
`/admin` are open right now. `wrangler pages deploy . --project-name astrolab
--branch main` finishes it. After deploying, confirm from a private window that
all five owner-only paths 404, then confirm in an unlocked window that the
Observatory gallery still loads its thumbnails — that media-with-cookie path is
the one thing verified only against the middleware, not end-to-end in a browser.

### Deploy, same day — two things the deploy itself turned up

Deployed at last. Two problems surfaced that the local verification could not
have caught, both worth remembering:

1. **`TODO.md` and `AstroLAB.code-workspace` were live on the public site**,
   returning 200. Both are in `.gitignore`, and `wrangler pages deploy .` never
   reads `.gitignore` — it uploads the working directory. So they were invisible
   in the repo *and* served in production, and the `HIDDEN` list in
   `functions/_middleware.js` missed them precisely because that list was built
   from what git tracks. Caught in the pre-deploy check, which mattered: the
   TODO line added an hour earlier named exactly which owner-only endpoints were
   still open, and would have gone public in the deploy meant to close them.
   **Audit what is public with `ls`, not `git ls-files`.**
2. **The gate shipped, and `/media/*` kept serving anyway.** The old response
   carried `cache-control: public, max-age=31536000, immutable`, so Cloudflare
   had the objects at the edge for a year. A cache-busted request 404'd while
   the bare URL returned `cf-cache-status: HIT`. Only one URL is affected —
   `/media/neo-tokyo-2020-01-01-sy9h9.jpg`, warmed by my own EXIF check earlier
   in the session; the other five media paths were never requested and 404
   cleanly. Needs a manual purge (dashboard → Caching → Purge Cache); no API
   token on this machine. **Turning a public route private is two steps.**

Verified live after deploy: `/observatory/`, `/telescope/`, `/capture`,
`/admin`, `/api/captures` all 404 without the cookie; `/TODO.md`,
`/AstroLAB.code-workspace`, `/CLAUDE.md` all 404; ten public pages all 200.

Edge cache purged and re-verified the same day. Final state on production, with
no unlock cookie: all four owner-only pages, `/api/captures`, and every
`/media/*` path (originals and thumbs) return 404; `/TODO.md`,
`/AstroLAB.code-workspace` and `/CLAUDE.md` return 404; fifteen public pages
return 200; the star chart loads from `/assets/vendor/`; and `script-src` lists
only `'self'`, `'unsafe-inline'` and `static.cloudflareinsights.com`.

## 2026-08-30 — Launch-prep: the first-week cost watch, answered from the API

Closed the `LAUNCH PREP: watch Cloudflare Analytics for the first week` item.
Verdict: **no runaway cost risk, by a wide margin.** But getting there turned up
four things worth keeping, one of which is a real problem.

### The 2026-08-27 entry above is wrong about one thing: there *is* an API token

That entry says "no API token on this machine", which is why the edge-cache
purge was done by hand in the dashboard. Not true — **the `wrangler` OAuth
login works as a bearer token against the Cloudflare GraphQL analytics API.**
Read it out of the wrangler config and pass it straight through:

```
TOK=$(grep -m1 '^oauth_token' \
  "$APPDATA/xdg.config/.wrangler/config/default.toml" | sed 's/.*= *"//; s/"$//')
curl -s -X POST https://api.cloudflare.com/client/v4/graphql \
  -H "Authorization: Bearer $TOK" -H "Content-Type: application/json" \
  --data '{"query":"query { viewer { accounts(...) { ... } } }"}'
```

Account `3949da63d9ab140c1997f85b14086013`, zone `astrolaboratory.net` =
`62d5d8ec2c62b48b27c9f78c076a91dd`. It covers
`pagesFunctionsInvocationsAdaptiveGroups`, `r2OperationsAdaptiveGroups`,
`r2StorageAdaptiveGroups`, `httpRequests1dGroups`, `httpRequestsAdaptiveGroups`
and `rumPageloadEventsAdaptiveGroups`. It does **not** cover billing —
`/accounts/{id}/subscriptions` returns an auth error, so "are there any paid
subscriptions" is still a dashboard question. Never echo the token; pull it
inside the command that needs it.

**Free-plan retention is the gotcha, not permission.** `httpRequests1dGroups`
goes back weeks, but the *adaptive* zone datasets refuse anything older than
**3 days** and any window wider than **1 day** — so a spike has roughly a
three-day forensic window before the detail is gone for good. Ask early.

### The numbers (14 days to 2026-08-30)

| | |
| --- | --- |
| Pages Functions | mean **680/day**, peak day 1,364, peak hour 532 |
| against free tier | **1.4%** of 100,000/day at the worst |
| errors | **0** in 10,206 invocations |
| R2 | 130 GetObject, 111 PutObject in 14 days; 445 MB / 10 objects |
| zone | 82–274 page views/day, 3–7 MB/day |

Ratio worth remembering: **~5.5 Function invocations per counted page view.**
At that rate the 100k/day free tier is ~18,000 page views/day. That is the
number to hold against the `SHARE: Show HN` item — it is the only one on the
list that could plausibly deliver that in a day.

**The Web Analytics beacon is confirmed working** — 8–70 page loads/day since
the CSP fix. The months-long silent block is properly closed.

Also: zone counts 82–274 page views/day while the RUM beacon sees 8–70. The gap
is bots, which don't run JavaScript. **Real human traffic is ~10–30 views/day.**
Judge reach by the beacon, not the zone log.

### The real finding: cost scales with open tabs, not page views

`/api/neo` took **322 requests in 24 hours** against ~90 page views for the
whole site. Cause is [assets/spaceweather.js:1324](../assets/spaceweather.js#L1324):

```js
const REFRESH_MS = 5 * 60 * 1000;
setInterval(refreshAll, REFRESH_MS);   // no visibility check
```

`refreshAll` re-runs all five loaders every five minutes for as long as the tab
is open, including a hidden background tab — browsers throttle a background
`setInterval`, they don't stop it. So **one Space Weather tab left open for
eight hours costs ~96 refresh cycles**, and `loadSun` pulls 16 Helioviewer
frames per cycle. The Cloudflare side of that is affordable; the third-party
side is the exposure, because Helioviewer, NOAA SWPC and sgo.fi are free
keyless APIs whose failure mode is being throttled or blocked, and that lands
as a broken page rather than a bill. With 50 concurrent viewers it is tens of
thousands of Helioviewer requests in a working day, all traceable to this site.
Worth gating on `document.visibilityState` before the SHARE items start.

Related: NEO close-approach data covers a 7-day window and does not move on a
five-minute cadence. It is on the fast loop for no reason.

### Two smaller things

- **WordPress scanners are the single most-requested path.** `/wp-admin/install.php`
  took 184 hits in 24 hours, plus `//site/wp-includes/wlwmanifest.xml` and
  friends — more than the home page. Because `_routes.json` includes `/*`, every
  one of them wakes the root Function. That is roughly a fifth of daily
  invocations spent 404ing vulnerability probes. Harmless at this volume;
  cheapest fix if it ever matters is a free-plan WAF rule, or `_routes.json`
  excludes so Pages serves its own static 404 without an invocation.
- **2026-08-27 shipped 396 MB of egress**, against 3–7 MB every other day. The
  bucket is 445 MB across 10 objects, so that looks like essentially the whole
  media bucket being served once — consistent with walking every `/media/*` path
  to test the gate that day. **Unconfirmed and now unconfirmable:** the adaptive
  data aged out at 3 days. Not recurring. The durable point is that media
  originals average ~44 MB each — fine behind the gate, a bandwidth problem the
  day `/media/*` is ever opened up.

## 2026-09-04 — The sky calendar went blank, and the workflow email was right

A "Seed launch cache: All jobs have failed" email. The seeding was fine; what
failed was `check-currency.js` at the end of the workflow, reporting
`/api/ical: 0 events still upcoming this year`. It was correct, and it had been
correct since 2026-09-02 — four failed runs before the mail got opened.

### What happened

**in-the-sky.org deployed Anubis**, the proof-of-work interstitial small sites
use against AI scrapers. It challenges clients whose User-Agent looks like a
browser and waves through anything that identifies itself plainly:

| From | UA | Result |
| --- | --- | --- |
| This machine | curl / descriptive | 182 KB, 513 events |
| This machine | browser | 7.5 KB challenge |
| **Cloudflare Worker** | *anything, including descriptive* | **7.5 KB challenge** |
| **GitHub runner** | curl / descriptive | **182 KB, 513 events** |

I was wrong first: I assumed a polite `User-Agent` on the Worker's fetch would
fix it, deployed that to a preview, and it still got the challenge — from
Cloudflare's egress the UA makes no difference. Worth the ten minutes; it would
have been a bad thing to recommend on a hunch. Uncached years failed too, so it
was not a stale-cache artifact either.

### Why it was silent for two days

**Anubis answers with HTTP 200.** `/api/ical` checked only `r.ok`, so it took a
7 KB HTML page, relabelled it `text/calendar`, and returned it. Both consumers
parse zero events out of that, and the edge cached it for six hours. Nothing
threw anywhere.

Worse, the fallback message lied. `thismonth.js` assumed the only reason a feed
could be empty was a `file://` preview, so **production told visitors "the live
feed only loads on the deployed site — check it at astrolaboratory.net"**, on
astrolaboratory.net. Three of the page's four panels said that for two days
while the header still read "live from the In-The-Sky.org global calendar".

On the home page the damage was narrower than it first looked. The six event
*cards* are built from `data/astronomy-events.json` by design and were never
live; what actually broke was the **calendar grid**, which merges the feed on
top of the curated set and quietly lost 34 populated days. Worth stating
plainly because the cards look like the live feature and are not.

### The fix — the one already in the repo

Same shape as the launch cache, because it is the same problem: an upstream that
will not talk to Cloudflare's shared egress but will talk to a GitHub runner.

- `tools/seed-ical.js` fetches the current and next year, POSTs them raw.
- `functions/api/ical-seed.js` (mirrors `launches-seed.js`) validates, trims,
  and stores at `cache/ical-<year>.ics`.
- `functions/api/ical.js` reads R2 first; upstream stays as a fallback for an
  unseeded year, and takes over by itself if the challenge is ever lifted.
- `functions/lib/ical.js` holds the trim, the calendar check and the R2 key, so
  the writer and reader cannot disagree about any of them.
- One more step in the workflow, now named **Seed caches** rather than
  "Seed launch cache" — the file name stays so the run history is continuous.

Trimming happens in the endpoint, not the seeder. First attempt had the tool
`await import()` the shared lib, which works but makes Node print a
MODULE_TYPELESS_PACKAGE_JSON warning into the CI log — noise in the one place
whose job is a clean signal. Moving the trim server-side removed the import
entirely and made the shared module genuinely single-source.

### Three rules this earned

1. **Validate the shape of a response, not just its status.** A 200 proves the
   server answered, not that it answered *you*. Anything crossing a trust
   boundary gets a sanity check on the body — `isCalendar` here.
2. **An error message must not assert a cause it has not checked.** The
   local-preview text now only appears when `location.protocol === "file:"`.
   A wrong explanation is worse than "something went wrong": it sent the reader
   in a circle and made the outage look like a known limitation.
3. **When an upstream blocks Cloudflare's egress, seed it from a runner.**
   That is now twice. Assume it will happen a third time.

### Verified

- Preview deploy: empty R2 → honest 502; `/api/ical-seed` 403s with no token,
  a wrong token, and an out-of-range year; GET on the seed route 404s.
- `node tools/seed-ical.js --dry-run` → 2026: 513 events, 2027: 454, ~48%
  smaller after trim.
- Post-deploy production checks are in the commit that follows.

**Still open:** worth emailing in-the-sky.org — it is a volunteer site and
AstroLAB is not what Anubis is aimed at. If they allowlist us or point at a
supported feed, the seeder becomes belt-and-braces rather than the only path.

### The fix un-masked a mobile bug that the outage had been hiding

With the calendar repopulated, the home page overflowed **400px horizontally at
390px wide**. Not a regression from this change, and not pre-existing in any
simple sense either — it needed events to appear at all:

| state | cell width | overflow |
| --- | --- | --- |
| feed blocked (the last two days) | 40px | 0px |
| feed restored | 102px | 400px |

`.cal-grid` used `grid-template-columns: repeat(7, 1fr)`. A bare `1fr` means
`minmax(auto, 1fr)`, and that `auto` floor stops a track shrinking below its
content — so with `white-space: nowrap` chips in the cells, every column grew to
fit the longest event title and seven of them burst the viewport. `.cal-evt`
already had `overflow: hidden` and `text-overflow: ellipsis`; they had simply
never been reachable, because the track always widened instead. One word —
`minmax(0, 1fr)` — and the ellipsis finally engages.

Verified at 390px (iPhone 13), 393px (Pixel 5) and 1280px: zero overflow
everywhere, chips ellipsised on phones, full titles still shown on desktop.

**The general lesson:** an outage can hide a layout bug, because empty panels
always fit. Any check of "does this page work on a phone" is only as good as the
data behind it — measure with the feed populated, or you are measuring nothing.

## 2026-09-08 — The seeder emailed about someone else's reboot

Two failure emails overnight (runs `34163482164` at 21:32 and `34187746064` at
04:39), then two clean runs. The second log was the useful one, because the
retry logic added on the 4th did its job and printed the real cause three times:

```
2026: fetch failed (Connect Timeout Error (attempted address: in-the-sky.org:443, timeout: 10000ms))
```

**Nothing was wrong with AstroLAB, and nothing was wrong with the data.** The
currency check run afterwards showed the calendar seeded 4.4 h ago with 173
events still upcoming. in-the-sky.org is a single box (`93.93.128.240`, no AAAA,
no CDN) and it simply stopped answering for a few minutes.

Three things follow, and they generalise past this seeder.

**A minute is not patience.** The old backoff was 10 s then 20 s, which rides out
a dropped packet and nothing else. What actually happens to a small self-hosted
site is a reboot, and the signature is a *connect* timeout — no SYN-ACK at all,
not a slow reply. Backoff is now 30/60/120 s. Note the 10 s in the log is
undici's own connect timeout, not the script's 30 s `AbortSignal`: raising the
signal would have changed nothing, and there is no knob for the other. Ten
seconds to open a socket is already generous.

**A refresh that didn't happen is not stale data.** This was the real bug. The
snapshot in R2 covers a whole year; missing one six-hourly run is invisible to
every visitor. Failing the job for it meant an email about a third party's bad
minute — and, worse, it *skipped the currency check*, so the one step that could
have said "the site is fine" never ran. The seeder now logs the reason and exits
0 when the upstream won't answer, skips the second year without asking again,
and stays fatal for a bot challenge or a 4xx, which are real answers that won't
fix themselves.

**Silence needs a watcher, or it's just silence.** Exiting 0 on unreachable
trades a false alarm for the risk of a real outage going quiet — in-the-sky.org
firewalling Azure ranges for good would look identical, run after run, and the
existing check ("are there upcoming events this year?") wouldn't notice for
months. So `check-currency.js` now reads the `last-modified` on `/api/ical`,
which `functions/api/ical.js` was already setting from the R2 object's upload
time, and fails past 3 days — a dozen missed runs. The infrastructure for that
was in place; nothing was reading it. And the check now runs with
`if: ${{ !cancelled() }}`, because a watchdog the first failure switches off is
not a watchdog.

Job timeout 10 → 15 min to leave room for the longer waits. Verified: dry run
514 + 454 events, currency check all green including `seeded 4.4 h ago`.

## 2026-09-20 — Reminder emails: decided against, closing the TODO

Checked the standing question from `TODO.md` (whether AstroLAB needs the
reminder-email pattern the Projects Dashboard uses for things that expire
silently). Went looking for a manual step or a deadline here and found none:

- The only recurring job (`Seed caches`) already runs on a schedule and
  already fails loudly — `check-currency.js` emails on staleness, and the
  seeder itself emails on a real failure (a bot challenge or a 4xx), just not
  on a transient network blip (see 2026-09-08 above).
- Secrets (`ADMIN_TOKEN`, `SEED_TOKEN`, `PRIVATE_KEY`, `LL2_TOKEN`) are static
  Cloudflare Pages secrets with no rotation policy and no expiry date to miss.
- The one genuinely manual step in the docs — purge the edge cache when a
  public route becomes private — is event-triggered by a code change, not
  time-triggered, so a scheduled reminder can't watch for it; it's already a
  standing rule in `CLAUDE.md` instead.

Nothing here fails silently on a clock. Closing the TODO rather than building
a reminder system with nothing to watch.

## 2026-10-11 — fireball archive, meteors, curation check
- Currents fixed (Roman launched 30 Aug; LIGO O4 ended Nov 2025). Impacts list: added 2026 RW1 (13th predicted impact). 11th/12th predicted impacts unverified — not added.
- New `/fireballs` page. Archive of all CNEOS fireballs since 1988 in R2 `history/fireballs.json` (merge-only, seeded by the "Seed caches" workflow); nightly Global Meteor Network summaries in `history/meteors.json` (backfilled 60 days).
- `tools/check-curated.js` + weekly "Curation check" workflow: flags curated files with no commit in 30 days and future-tense sentences whose date has passed. Control-tested against the old Currents file (it caught Roman). First real run flagged `data/missions.json` (54 days).
- Picked up next: alerts (owner-only first; needs a channel decision — ntfy push vs email), refresh Missions, UAP brainstorm, optional map overlay of GMN meteors.

## 2026-10-11 (later) — Missions pass and owner alerts
- Missions: MAVEN → LOST (Dec 2025, declared unrecoverable June 2026), Unity → RETIRED, New Shepard → PAUSED (Jan 2026, ≥2 yrs), Artemis III restructured into a late-2027 Earth-orbit test with the first landing on Artemis IV (2028). **Not verified, left alone:** Juno's status after its extended mission expired 30 Sep 2025; Starship Flight 14 (late Sep, secondary sources only); New Glenn's May 2026 static-fire explosion (single source); Artemis III crew names.
- Alerts: `tools/alerts.mjs` opens GitHub issues assigned to the owner (GitHub emails them). Instant step in "Seed caches", weekly digest workflow (Sundays). Control-tested by forcing a low threshold (issues #1, #2, closed as tests); repeat run correctly skipped them.
- Pick up next: visitor subscriptions (needs a privacy decision), optional GMN meteor overlay on the map, Juno status check.
- Open-questions list added (`tools/open-questions.json`): unconfirmed facts (Juno, New Glenn cause, the 11th/12th pre-impact asteroids, Voyager 2, Odyssey, Chandra/Hubble, Mars fleet, deep-space cruisers, LRO/NH/Parker/TESS, Roman checkout) are reported by every weekly curation check until resolved or set to `paused`. Verified this session: Artemis III crew (NASA, 9 Jun 2026), New Glenn explosion (28 May 2026), Starship Flight 14 (28 Sep 2026).
- Pending decision: swap GitHub-issue alerts for real email (Gmail SMTP via curl + three secrets the owner adds).
- Open questions no longer turn the curation check red: they are listed each run and repeated in the weekly digest email ("Still unconfirmed"). The check fails only if one sits open 60 days (forces resolve-or-pause). Control-tested both ways.
- Email alerts confirmed working by the owner (Gmail SMTP -> ALERT_TO). Issue fallback only applies if the SMTP secrets are removed.

### Wrap-up 2026-10-11
Done this session: Currents fixes; `/fireballs` page + merge-only R2 fireball archive (1,074 events) + nightly Global Meteor Network summaries; Impacts refresh (2026 RW1); Missions pass (MAVEN lost, Unity retired, New Shepard paused, New Glenn grounded, Starship Flight 14, Artemis III restructured with crew, Juno UNCONFIRMED); weekly curation check with 30-day age + passed-date drift + open-questions list; owner email alerts and weekly digest (Gmail SMTP, confirmed received); `STATUS.md` refreshed.
Decisions: alerts are owner-only; visitor subscriptions deferred (need stored contact details, conflicts with the no-visitor-data rule). Proton not used as a sender (SMTP needs a paid plan/Bridge); it can still receive.
Pick up next: (1) the 10 open questions; (2) optional GMN meteor overlay on the fireball map; (3) pin workflows from `ubuntu-latest` before the 19 Oct 2026 migration to Ubuntu 26 if desired; (4) visitor subscriptions decision.

## 2026-10-12 — Skywatch, What's New, map overlay
- Fireballs: faint-meteor overlay (GMN top-12/night) + full-screen view for the map and nightly bars (landscape lock works on Android only; iOS gets the overlay).
- `/skywatch`: lookalike cards + AARO FY2025 / NASA 2023 record (`data/uap.json`, figures from press coverage; open question `aaro-fy2025-pdf`). No citizen-sightings map: NUFORC terms reportedly forbid copying; TODO to ask permission.
- What's New: `tools/build-feed.mjs` -> `/api/feed-seed` -> R2 `history/feed.json`; home strip + `/new`. Auto by rule; hide via `tools/feed-rules.json`. No nav badges (would add a Function call per page view).
- Decision: visitor subscriptions will NOT be built (TODO #42 closed).
- Open questions rechecked 12 Oct: none resolved; Roman recheck due Dec 2026, BepiColombo after 21 Nov.

## 2026-10-21 — Beta
- Added a beta per the global "beta for anything live" rule: the `beta` branch of the same Pages project -> `beta.astrolaboratory.net`. `wrangler.toml` `[env.preview]` binds `MEDIA` to its own bucket `astrolab-beta` (verified: beta digest empty, live full). `npm run deploy:beta` / `npm run deploy`.
- Decision: a branch, not a second Pages project, because a second project would read the same `wrangler.toml` and bind the live bucket.
- Access: custom-domain app on `beta.astrolaboratory.net` + Pages "Preview access" (covers `*.astrolab-bud.pages.dev`). Verified all 302 to login; live still 200. Note the pages.dev subdomain is `astrolab-bud`.
- Preview env has its own `ADMIN_TOKEN` (stored at `~/.astrolab-beta-admin-token` on OEMMEO, not in the repo); no `SEED_TOKEN`, so seeded sections show fallbacks on beta.
- site-analytics now loads only on the apex hostname.
- Pick up next: open questions (BepiColombo after 21 Nov); real-hardware tests when at the scope.


## 2026-11-19

**Curation, news catch-up, notifications, and the Sky rework.**
- Fixed Seed caches (retry LL2 5xx) and worked every open question: Juno ACTIVE, New Glenn cause + NG-3, Impacts 10th/12th impactors, Voyager, Odyssey, Hubble/Chandra budgets, Mars fleet + Mars Sample Return cancelled, deep-space cruisers, AARO figures checked against the PDF. Added Vulcan, ESCAPADE, MMX.
- Staying current: weekly digest "In the news" (tools/news-vs-pages.mjs); provenance `checked` tags on Missions/Currents/Impacts; /sources became Sources & Freshness with /api/freshness and the public open-questions list (moved to data/).
- Owner notifications: tools/health.mjs every 6 h (uptime, beta gate, hidden paths, failing workflows, cert/domain, deploy copies, free-tier) — one email per problem plus an all-clear; uses a read-only CF_API_TOKEN secret.
- Beta fixed: the Access app had no policy (why PIN codes never arrived) — GitHub login added; and the beta DNS record pointed at production until repointed to beta.astrolab-bud.pages.dev.
- Sky page rebuilt: correct time zones, real Moon phase, darkness + hourly clouds, tap-to-identify any star, Jump to (88 constellations with their stars), Tonight list, fly-to framing from the stereographic geometry, 3-column desktop and landscape layout, full view with a big map, hover strip, night vision, time-lapse, layers and a zoom scale. Help, About and README updated to match.
- Decisions: keep d3-celestial; keep Cloudflare Access (GitHub login) rather than app-level auth; layout was tuned from Mike's screenshots because local headless rendering is blocked by the permission check.
- Pick up next: the dated open questions; then the rest-of-site review.

## 2026-11-20 — Rest-of-site rework, round one

**Shipped and live:** home "Right now" tiles (+ wide comet tile) and calendar Show picker; nav regrouped (night sky / Sun & spaceflight); Library search + index by type with deep links; Launches Next-up hero, compact week agenda, ticking countdowns; This Month 30-night dark-sky planner; Messier up-tonight + Show on the Sky chart (HEASARC positions); new **Comets** page (MPC orbits via /api/comets, big map with journeys/arrows/picker, notable + interstellar incl. ʻOumuamua as a non-comet, JPL Close to Earth, 56 **historical comets** researched + fact-checked by workflow); Sky round two (hover tooltip + ring, richer card, How to find it star-hop); one shared pop-up (astro-modal.js) on every card page; one About-card format; glossary A–Z with site-wide tap-to-define terms (50 terms incl. space weather); Guides as cards → reading pop-up ("my rig" voice); Space Weather "What it means tonight" + pop-ups + title/About; Currents cards → pop-ups; eyepiece tool moved owner-only under /telescope/.
**Fixed:** sun-moon.js Moon terms (4 flipped signs, ~2°); About-card CSS voided by a stray comment; pop-up closing on keyboard-pressed buttons; NOAA retired solar-wind 1-day feeds (summary feeds now); /api/comets cache key versioned.
**New tooling:** `tools/beta-shot.mjs` — screenshots + script errors of beta (Access service token in ~/.astrolab-beta-access.json), `--live`, `--click`, `--eval`, `--widths`. Use it on every UI change.
**Decisions:** keep the MPC for comet brightness (closer to COBS observations than JPL); typical comet make-up said once in About, per-comet "What's been found" only when studied; page widths all measure 1180 px — Sky only *looks* different (single bordered panel).
**Pick up next:** the Currents detail-views workflow was stopped to save credits after both research batches finished; resume it with `Workflow({scriptPath: ".../workflows/scripts/currents-details-wf_b01d8433-b70.js", resumeFromRunId: "wf_b01d8433-b70"})` (re-pass the same args — see the script header/journal), then add the 6 entries to data/currents-detail.json. Then Missions rework, then Observatory/media/Telescope (incl. the Observatory half of the star-hop helper). Mike's Drive copy of the beta token (`My Drive/Back-Ups/WORKING/betatoken.txt`) should be deleted.

## 2026-11-20 (later) — Rework round two: Missions, Currents details, glossary everywhere, Deep Sky

**Shipped and live:** Missions filter bar (agency, destination, decade, status, crewed) + card grid + story pop-ups, `dest` on all 118 entries; Currents detail views for 12 programs (6 new, fact-checked); pop-up header (title + ✕) pinned while long pop-ups scroll; glossary terms linked at first mention in every section of every page (italic, dotted underline), mouse-hover hint, tap for the pop-up, and an official link per term (50, each confirmed to load); /sources audit (21 rows incl. on-device and reference kinds, fuller prose, Library index of sources); new **Deep Sky** page — 12 topics researched + independently fact-checked (85 corrections), linked to Currents (`/currents#<name>` now opens a program) and the Sky chart; `astro-shell.js` now versioned on every page.
**Gotchas learned:** every `<main>` carries `tabindex="-1"` (skip-link target), so a `[tabindex]` skip rule silently linked nothing; an unversioned shared script keeps a stale nav for up to 4 h (and beta-shot's Chrome profile caches too). Workflow agents can stall silently — check the agent's .jsonl timestamp, and verify a stalled checker's job by hand if it's cheap.
**Pick up next:** Observatory / media / Telescope pages (deferred by Mike for a longer session), incl. the Observatory half of the star-hop helper and to-do #62 (phone-assisted alignment / live scope).

## 2026-11-23 — Catching developing stories; Missions 118 → 162

**Why:** BepiColombo sat on "planned 21 November" two days after its Mercury orbit insertion. The aggregator feed never carried the story and the weekly checks hadn't run yet, though our own data already held the date.
**Shipped and live:** `tools/milestones.mjs` reads `journey.next` and story dates still marked planned/expected in `data/missions.json`. `health.mjs` (every 6 h) emails the day after one passes and clears once the page is pushed; the weekly digest lists the next 14 days. `news-vs-pages.mjs` also reads ESA TopNews + NASA RSS (JAXA 403s scripts) and matches hyphen/apostrophe name variants. BepiColombo updated from ESA (insertion burn cut short at ~77%, orbit secured, 75-h orbit). 44 new missions: active (Hera, Tianwen-2, Roman, Euclid, ISS, Solar Orbiter, SOHO, Hope, Chandrayaan-2, Fermi, SPHEREx, PUNCH, IMAP), planned (Chang'e 7, Dragonfly, Rosalind Franklin, VIPER, Gaganyaan G1), and historic gaps (Swift, which re-entered 4 Nov, plus Columbia, Spirit & Opportunity, Mariner 2, …). 7 more probes tracked live (23 in total; Tianwen-2 is not in Horizons). ESA moved its mission pages: 7 dead links fixed site-wide, 15 moved ones adopted, and `check-links.js` now runs weekly in the Curation check with one retry.
**Gotchas:** new entries are appended as text (scratch `append.js`) so existing ones aren't re-serialised. Under Git Bash, `beta-shot.mjs "/missions#id"` needs `MSYS_NO_PATHCONV=1` or it shoots the home page. A link checker's "blocked" (bot 403) is not "dead".
**Open questions added:** Tianwen-2 sampling, Chang'e 7 new date, Gaganyaan G1 date, VIPER delivery option; BepiColombo narrowed to the 9 Dec separation.
**Pick up next:** watch the milestone emails (Hera images 25 Nov, Europa Clipper flyby 3 Dec, Roman first images 7 Dec, Bepi separation 9 Dec, Solar Orbiter Venus flyby 24 Dec) and update each page from the operator. Then the Observatory / media / Telescope session with Mike.

## 2026-12-03 — Sky-tonight digest back on the ai-engine (#la4at / #wimwm)
- Mike remade the Tailscale OAuth client (Your-turn #ojgsw). The 2026-12-03 04:47 dispatch run joined the tailnet and the engine answered; `node tools/digest-fresh.mjs 2` now reports `source: ai` and exits 0. The 2026-12-02 scheduled run was still refused ("invalid key"), which is what the dashboard saw.
- No code change needed. To-do #1zuev (same failure, "find out why") is answered by this too.

## 2026-12-03 — secrets moved to ~/.secrets/astrolab/ (#qfsxb, unattended)
- Moved the three local secret files on OEMMEO: `~/.astrolab-beta-access.json` → `beta-access.json`,
  `~/.astrolab-beta-admin-token` → `beta-admin-token`, `~/astrolab-alerts.json` → `astrolab-alerts.json`.
  No secret files were in the repo itself. Logs/state stay in the home folder.
- `bridge/sky-alerts.js` and `tools/beta-shot.mjs` read the new path first, old path as a fallback for one
  release (TODO to drop it). Tested: sky-alerts `--dry-run` configured, beta-shot got past Access.
- Your-turn: copy the three into LastPass.

## 2026-12-03 — secrets fallback dropped
- `bridge/sky-alerts.js` and `tools/beta-shot.mjs` now read only `~/.secrets/astrolab/`; the old home-folder fallback paths and the CLAUDE.md note about them are gone (OEMMEO had already moved, old files absent).

## 2026-12-05 — Milestones caught up; Gaia DR4 across the site (#g5kvg, #kk4nc)
- Europa Clipper: Earth flyby done 3 Dec (3,228 km, NASA blog); next = Jupiter April 2030. Gaia: DR4 out 2 Dec; story, stats, DR5 (not before end-2030). Hera already current. `milestones.mjs` shows none passed.
- Gaia to-do: new Currents detail view (13 programs now); Deep Sky black holes (BH15 new Milky Way record ~37 Suns, BH21 closest at 650 ly), white dwarfs, and a Gaia blurb under extreme exoplanets (~9,600 candidates). Sources: ESA press release + cosmos.esa.int dr4-black-holes / dr4-exoplanets.
- Currents got a 4th status, `data` ("Releasing data"), because Gaia was showing "Observing" after retiring.
- Digest check (#tg7yx/#1zuev) passes (source ai); COMMANDS.md (#ckfpy) already existed — ticked.
- Pick up next: Roman first images (7 Dec) and BepiColombo separation (9 Dec) when the emails arrive; #8y8fb (rare-objects section) needs Mike's OK on the structure.
- #8y8fb, Mike chose the "Deep Sky hub": Supernovae left the top nav; its Deep Sky card says "full page" and the pop-up leads with a link (`page` field in deepsky.json); on /supernovae the nav lights Deep Sky (`parent` in NAV) and a "← Deep Sky" link sits above the title. Next: build full pages for other rare objects one at a time (magnetars / FRBs / GRBs / black holes) — ask Mike which first.

## 2026-12-05 (later) — News watch + Black holes page
- Mike wants to keep up with discoveries (e.g. Gaia's black holes). `news-vs-pages.mjs` now also watches Deep Sky subjects (each topic's `news` words) and reads ESO, NOIRLab, NASA Science, ESA/Hubble, ESA/Webb and ALMA press feeds. New daily "📰 AstroLAB news — <yesterday>" email (instant job, `dailyNews` in alerts.config.json), ⚠ on pages checked before the news. First catch: Euclid's z = 8.13 quasar → Quasars topic + Euclid detail view.
- Rare-object full pages, Mike's order = alphabetical: Black holes done (/blackholes, 15 black holes, 20 studies with Crossref-checked DOIs, facts checked against each link; fixes: Cyg X-1 7,300 ly, Gaia BH1 9.6 Suns, 3C 273 mag 12.9, two wrong ESA/Hubble links). `supernovae.js/css` became shared `deep-page.js/css` (`<main data-src>`).
- Next: Fast radio bursts, then Gamma-ray bursts, then Magnetars — same recipe (docs/ENGINEERING-SUMMARY.md, Deep Sky full pages row).
- Fast radio bursts page live (/fast-radio-bursts, data/frbs.json): 9 bursts, 15 studies. Nature/Science pages refuse scripts, so every paper claim was checked against its arXiv abstract instead (curl export.arxiv.org with title words AND-ed; Node's fetch to it failed here). Dropped numbers the sources didn't carry (M81 cluster distance, "8 billion years", host distances). Next: Gamma-ray bursts, then Magnetars.
- Gamma-ray bursts page live (/gamma-ray-bursts, data/grbs.json): 13 bursts, 16 studies (Metzger 1997 dropped — not in Crossref). deep-page.js now hides the galaxy filter when no event is in the Milky Way. Removed Boötes (not on Penn State page) and "by Swift" for GRB 050509B (not in the abstract). Next: Magnetars, the last of #8y8fb.
- Magnetars page live (/magnetars, data/magnetars.json): 8 objects/flares, 15 studies. Caught a wrong DOI before use (10.1038/nature00791 is a physics paper; Gavriil 2002 is 10.1038/nature01011). #8y8fb done: all four rare-object pages (Black holes, Fast radio bursts, Gamma-ray bursts, Magnetars) plus Supernovae now hang off Deep Sky.

## 2026-12-05 — news email weekly
- Mike: keep curation manual, make the news email weekly on Saturdays. `dailyNews` → `weeklyNews` (Saturday UTC, past 7 days, title "week to <Friday>"). The Sunday digest still has its own "In the news" section.
- Next: curation pass when the first Saturday email lands (⚠ Hera, Artemis III, Starship); Roman 7 Dec, BepiColombo 9 Dec milestones. Option offered: drop the Sunday digest's duplicate "In the news" section.

## 2026-12-05 (late, unattended) — #g5kvg milestone check
- `node tools/milestones.mjs`: none passed. Hera's 25 Nov images are already on the page; Roman (7 Dec) and BepiColombo separation (9 Dec) are still ahead, so nothing to update yet — health.mjs emails the day after each. The Observatory / media / Telescope part waits on Mike's sit-down (Your-turn #z0yxy).
- 2026-12-05 (unattended, #p8gz3): Planets broken out into /mercury … /neptune — shared planet-page.js, planets.js filters itself via <main data-planet>, NASA-facts highlights in planet-facts.json (moon counts left out: NASA facts pages lag the moons pages). /planets cards are links; #jupiter forwards. Plan for the rest in docs/PAGES-PLAN.md; steps 2–4 queued in TODO.md, step 5 (per-mission route) needs Mike. Not deployed.
- 2026-12-05 (unattended, #ktp4h): PAGES-PLAN step 3 — 13 Currents program pages (/jwst, /hubble, /roman, /rubin, /euclid, /gaia, /chandra, /desi, /simons-observatory, /eht, /ligo, /alma, /ska). Shared program-page.js; currents.js exposes window.Currents and skips the hub on <main data-program>; cards with `page:` link out, old #name links forward; the hub no longer fetches currents-detail.json. Beta deployed + screenshotted (no script errors). /desi rarely has headlines (searching "DESI" would match "design"). Step 2 (Moon) still open. Not deployed to production.
- 2026-12-05 (unattended, #au3fi): PAGES-PLAN step 4 — 12 famous-comet pages (/halley, /swift-tuttle, /ikeya-seki, /shoemaker-levy-9, /hyakutake, /hale-bopp, /mcnaught, /67p, /oumuamua, /neowise, /tsuchinshan-atlas, /3i-atlas). Shared comet-page.js; comets-history.js now exports bodyHtml/key (pop-up and page share markup); comets.js exposes window.CometsLive and skips the hub on <main data-comet>. `page:` added to those 12 entries in comets-history.json (line inserts, no re-serialise); their Historical cards are links. No new outside call. Choice of the 12 was mine (the "great"/visited/interstellar headliners) — Mike can add `page:` to more. Beta deployed + screenshotted (no script errors). Not deployed to production.
- 2026-12-05 (unattended, #quw1k): PAGES-PLAN step 2 — /moon. moon.html + moon-page.js + moon.css + data/moon-facts.json (facts checked against NASA Moon facts + NSSDC fact sheet). Tonight's phase/age/rise-set, 31 days of quarters, 14 features flagged when on tonight's terminator, missions (active/planned/earlier), SNAPI news. Moon card on /planets; home Moon tile now links /moon; nav entry parent planets; privacy + CLAUDE.md table + /sources updated. Logic checked in Node with a fake DOM (local server was blocked this run). Not deployed to production.
- 2026-12-05 (unattended, #ymaa3): PAGES-PLAN step 5 — per-mission pages as ONE template: mission.html at /mission?id=<id> (mission-page.js; the story renderer moved out of missions.js into mission-story.js). /missions cards are now links; old /missions#<id> forwards; Library, planet and Moon links point at the new page. Tested on a local static server (phone + desktop, Voyager 1 + Apollo 11 replay, unknown id); Deployed to beta and checked there with beta-shot: Voyager 1 live probe + journey map, Artemis III, and /missions#apollo-11 forwarding all render with no script errors. Not deployed to production. Not in sitemap (query-string pages).
- 2026-12-05 (unattended, #8lvz2 / Mike's #60iop): planet pages get an "Exploration so far" timeline — every visit from the first flyby on, with its key finding, linked to /mission?id=…. Data is `exploration` in planet-facts.json; each finding was checked against that mission's own record in missions.json (source named "AstroLAB mission pages"). Current missions and news were already on the pages. On beta, checked at 390px and desktop; not deployed live. Noticed: "Visited before by" on /mars lists Rosalind Franklin (status `profile`, not launched) — the past filter treats any non-active mission as past; worth a fix later.

## 2026-12-05 — Planet pages tightened (#slesm)
- Short sections now sit in pairs (`.pl-pair` in `assets/planets.css`): Tonight | Coming up on /planets,
  each planet page and /moon; also At a glance | What you'll see (Features to find on /moon) and
  Missions | Latest in the news. Two columns from 641px up, stacked on phones; 641–1000px uses the phone row layout inside each half.
- Deployed to beta and checked at 1440 and 390 px (no script errors). Comet/Currents pages only got the stylesheet cache-bump.
- Noticed: on planet pages "Coming up" (12 months) is much longer than "Tonight", so the left column has empty space.
  Capping that list (e.g. first 6 + "show all") would tighten it further — left for Mike to decide.

## 2026-12-05 (night) — Page breakouts released
- Mike reviewed and approved everything waiting on beta (#p8gz3 planets, #quw1k /moon, #ktp4h 13 program pages, #au3fi 12 comet pages, #ymaa3 /mission template, #8lvz2 exploration, #slesm/#5pqiq/#jq09c layout). All ticked.
- Redeployed beta on wrangler 4.171.0 (was 4.170), spot-checked, then deployed production. Live /planets, /jupiter, /moon, /jwst, /halley, /mission?id=voyager-1: no script errors; Jupiter checked by eye at 390px and desktop.
- Fixed same night: planned (`profile`) missions no longer show under "Visited before by"; they get a "Planned" line (Rosalind Franklin on /mars, Dragonfly on /saturn).
- Same night: launched-but-not-arrived missions (`when` contains "en route": ESCAPADE, MMX, Europa Clipper, JUICE) show an orange "ON THE WAY" badge on planet pages instead of ACTIVE; Missions subtitle now "there now, on the way, and earlier visitors". BepiColombo stays ACTIVE (arriving at Mercury).

## 2026-12-07 — Maintenance + Roman first images
- Prune check (#f0y0e): already at 5 copies, all 302. Gave `tools/prune-deploys.mjs` a `--check` flag (exit 1 if any copy is left to prune) and made it the MAINTENANCE.md `run:` for that check, so the dashboard confirms it instead of a hand-kept `last:`.
- Docs audit (#7pef1): every file, page, Function and API route added since 2026-11-30 is in STRUCTURE/ENGINEERING/EXECUTIVE; counts (162 missions) match. No fixes needed beyond documenting `--check`.
- Roman (#g5kvg): NASA released the first seven views on 7 Dec at AGU (RELEASE26-101). Mission page, /roman, Currents card and two Deep Sky lines updated; status stays Commissioning, because NASA says full science operations start by 1 Jan 2027 — now a dated story beat ("planned January 1, 2027") that milestones.mjs tracks. The `roman-checkout` open question was deleted: it now has an official date, and at 58 days it would have failed the curation check on 9 Dec. No Roman images added to the site (would need credits: "NASA, STScI, Caltech/IPAC").
- Next: BepiColombo separation (9 Dec), then on 2 Jan flip Roman to active.
- Inbox item from project-manager (beta data stale; Observatory/Telescope tabs on beta) still open — not started this session.
- Later: answered the project-manager request on stale beta data. Cause confirmed: beta's own R2 bucket is never refreshed. Added `npm run beta:data` (tools/beta-copy-data.mjs, allowlisted copy live → astrolab-beta); ran it and every front-page API now matches live byte for byte. Comet card was only still loading. Observatory/Telescope can't show on beta: no PRIVATE_KEY in the preview env, now a Your-turn step.
- Mike set beta's PRIVATE_KEY; the unlock 404'd because Pages secrets only apply from the next deployment. Redeployed beta. If it still 404s, suspect URL-unsafe characters in the key (& # + % space). Pick up next: confirm Mike's beta unlock works, then tick that Your-turn step; BepiColombo separation 9 Dec.
- Beta unlock solved: Mike's key works but contains a URL-special character, so the raw `?key=` link 404s; URL-encoded it unlocks (tested through Access). Copy kept at `~/.secrets/astrolab/beta-private-key.txt`. Tick the Your-turn step once Mike confirms in his browser.
- Root cause of the beta unlock 404: the key had a `#`, and the browser never sends anything after `#`. Mike set a letters-and-numbers key; beta redeployed and the plain `?key=` link now unlocks (tested through Access).

## 2026-12-12 — BepiColombo separation (#g5kvg, unattended)
- ESA confirmed on 10 Dec that MPO and Mio separated at 22:47 UTC on 9 Dec, 8,847 km above Mercury, with both healthy. The story beat no longer says "planned", the journey has a 9 Dec event, journey.next is now the sunshield ejection on 16 Dec, an ESA link was added, and checked is set to 12 Dec. The open question now asks only about the 16 Dec sunshield ejection.
- With this, all three milestones are on their pages (Hera 25 Nov and Roman 7 Dec were done before). `milestones.mjs` shows none passed. Checked on beta (phone + desktop, no script errors).
- Seen on beta: the "Journey so far" slider date reads Nov 23 because beta's Horizons data is old. That's beta data, not the page.
- Next: confirm the sunshield ejection after 16 Dec, then flip Roman to active on 2 Jan. The Observatory / media / Telescope session still waits on Mike (Your-turn #z0yxy).

## 2026-12-12 — clean-up pass (unattended, #59xvm)
- Added a monthly "Clean-up pass" check to MAINTENANCE.md.
- What runs: GitHub workflows (health + seed every 6 h, digest daily, curation/weekly digest weekly) are already justified in their comments; page timers already pause in background tabs and the bridge badge gives up after ~1 min. Only change: /spaceweather's NEO list refreshes hourly instead of every 30 min.
- No scratch to delete: `.wrangler/` is wrangler's local dev state, `tools/factcheck/out/` holds the fact-check run's outputs (embeddings are costly to rebuild) — both gitignored and 404'd.
- Not split yet: assets/spaceweather.js (1,366 lines) — to-do added to move the NEO orbit map into its own file, verified on beta.

## 2026-12-12 — spaceweather.js split (#bzaqc)
- NEO orbit map moved verbatim into `assets/neo-map.js` (528 lines); spaceweather.js is now 868. Shared helpers are passed in via `window.makeNeoMap(...)` so none is duplicated.
- Lint clean, plus a one-off `no-undef` lint of both files. Beta deployed; `beta-shot` phone + desktop show no script errors, the orbit map draws, card tracing and the 🌙 close-up work. Not deployed to main.
- 2026-12-12 (unattended, #uojl6): checked phone-assisted alignment. Already built on 2026-11-30: the Telescope manual's "Aligning with your phone" (NexYZ + /capture's ⌖ crosshair as the live screen, PC Syncs via the bridge; SkyPortal for phone-only). Nothing more to build until Mike picks (a) a real phone->PC live view (WebRTC + a relay Function — new feature, needs his OK) or (b) keep Phone Link mirroring, which is Your-turn #f49sa along with the at-the-scope test.
- 2026-12-13 (unattended, #7bg2e): event-media scan + alert already built (2026-12-12): `tools/event-media.mjs` matches feed headlines to every event card, the Sunday digest lists finds under "🎞 Media for event cards", OK'd links go into `data/event-media.json`. Re-ran `--days 14`: finds for launch cards from the feeds. YouTube search is built but off — `YOUTUBE_KEY` repo secret not set yet (Your-turn #p5rfd).
- 2026-12-13 (unattended, #uojl6 again): nothing new to build — same state as 2026-12-12. Still waits on Your-turn #f49sa (at-the-scope test + live-view pick (a) WebRTC build or (b) Phone Link).
- 2026-12-14 (unattended, #lrzhb): the public-media feature is already built (Dec 13–14): "Seen by the public" on /skywatch, the nightly Skywatch scan (headlines + YouTube) queues finds on /admin, Mike marks each likely explained / unverified / not real. Re-checked today: lint clean, test-admin 18/18, beta redeployed, /skywatch phone + desktop no script errors; section reads "Nothing added yet" until Mike approves a find. Live `/api/skywatch-public` answers `[]`. YouTube search still needs the `YOUTUBE_KEY` secret (Your-turn #p5rfd).
- 2026-12-14 (unattended, #uojl6): Mike picked (b) on the telescope test step: keep Windows Phone Link screen mirroring as the PC live view, no WebRTC build. Telescope manual's "Live view on the PC" now says so as the settled way (was "not yet"). No failures reported from the hardware test. Not deployed to production (unattended); goes out with the next deploy.
- 2026-12-14 (unattended, #c1y3t): /skywatch reordered — "Seen by the public" now sits right under the intro; the usual suspects, official record and cases fold into tap-to-open `<details class="sw-fold">` panels, closed by default. Beta only; checked phone + desktop, no script errors.

## 2026-12-14 — curation pass (#7o71m, unattended)
- BepiColombo separation (9 Dec) was already on the page (checked 12-12); next beat 16 Dec sunshield, tracked by milestones.
- Roman stays ACTIVE with "Science operations begin — planned January 1, 2027"; it hasn't happened yet. Re-check after Jan 1.
- `news-vs-pages.mjs` crashed: the Spaceflight News API took ~13 s per request, so a 100-article page went past the 20 s limit. Raised the aggregator timeout to 60 s (the Saturday email uses the same code).
- ISS: added Starliner-1 (uncrewed, as early as Jan 2027, NASA M26-093). Missions `reviewed` set to today.
- Not done: Starship Flight 16 ("Sunday", per Ars, 12/14). SpaceX's page needs JavaScript and Ars refused the fetch, so I couldn't confirm it. Pick it up after it flies.
- Observatory/media/Telescope sit-down + audience decision still need Mike (YOUR-TURN #z0yxy).
- 2026-12-14: Skywatch (#c1y3t, Mike's feedback): "The usual suspects" panel now starts open so the page opens on content even when the public list is empty; the other two panels stay closed. On beta only.
- 2026-12-14 (unattended, #ufi68): re-checked, nothing new to do. BepiColombo separation was put on the page 12 Dec. Roman flips to active only after 1 Jan 2027, and milestones.mjs will flag it the next day. Today's curation pass is done (#7o71m above). The sit-down still waits on Mike (Your-turn #z0yxy).

## 2026-12-14 (evening) — Skywatch countries, Set-place button

- Mike answered the four UAP Your-turn steps (#y1wb4 #s0pe1 #i13p2 #bzwrz). Skywatch's
  world list (data/uap.json) now adds Chile (SEFAA, DGAC — renamed from CEFAA 2021),
  Argentina (CIAE, Air Force), Japan (2020 MoD reporting rule, linked via UAPedia —
  mod.go.jp 403s automated reads) and Peru (DIFAA, via Disclosure Archives). Mike's call:
  "official enough" research summaries are fine where no government page exists; the
  `who` line names the summary source. Uruguay left off (no link given). /sources updated.
- Top bar bug: with the owner pages in row 1 the nav (auto grid column) spread over the
  📍 Set place chip, was painted on top and swallowed its clicks. Nav column is now
  minmax(0,1fr) with wrapping rows; the owner's menu wraps to 3 lines, Mike OK'd that.
  astro.css cache-bust -> 2026-12-14. beta-shot.mjs gained `--owner` (sets the
  astrolab_private cookie) — use it to check the owner's view.
- Next: Roman flips to science ops by 1 Jan 2027 (milestone email will fire); then the
  Observatory sit-down with Mike (#z0yxy).

## 2026-12-19 — news check (Mike: "check our feeds")
- `news-vs-pages --days 14`: most hits were already on the pages from the 12-12/13 passes.
- OSIRIS-REx: added Dec 2026 story, Bennu triphosphate (Nature Astronomy 12-11, Naraoka/JAXA) + C-O-P bonds (Nature 12-02, Hirakawa/JAMSTEC): all ATP components found, not ATP itself, not evidence of life. checked -> NASA.
- Hera: ESA 12-17 matches the page (13-25 km, CubeSats in January); checked bumped, unchanged.
- ISS: Starliner-1 matches M26-093. Crew-13 Dragon port move Mon Dec 21 (M26-092), not added — it only clears the port for Starliner.
- BepiColombo: ESA has posted nothing since 10 Dec, so the 16 Dec sunshield ejection is still unconfirmed; open question stays, page unchanged.
- Starship Flight 16: NASASpaceflight 403s automated reads; still unconfirmed. Pick up after it flies.
- Analytics moved to analytics.thegnus.net (#elgkv): astro-shell.js loader, CSP (old host kept until Apr 9, 2027 — to-do added), privacy.html, CLAUDE.md, ENGINEERING-SUMMARY; astro-shell cache-bust -> 2026-12-19.
- #rojlw (digest check): the 12-17 run fell back because the ai-engine's own web search (DuckDuckGo) timed out; 12-18 and 12-19 were source ai again. Nothing to fix here; ticked.
- 2026-12-22 (unattended, #w1rvz): digest check failed on the 02:59 UTC run — the ai-engine's own web search returned "No results found", so the fallback was published. The one-retry fix (ec9b2dd, pushed) landed after that run; the 06:12 run with it got `source: ai`, and `node tools/digest-fresh.mjs 2` passes again. No further change. If it fails again despite the retry, the cause is on the ai-engine side (its web search) — send a `to ai-engine` request rather than patching here.

## 2026-12-22 — repo made public
- Mike asked for the GitHub repo to go public and look good. History scanned first: the only secrets ever committed were the Finnhub/Twelve Data keys from the HAPPENING NOW baseline (537ed29, removed 3fe0feb), both confirmed dead (401) on 2026-12-22, so history was left as-is. The tailnet engine IP moved to the `AI_ENGINE_URL` repo secret (digest run 51189343973 confirmed the engine still answers).
- New README (screenshots in docs/screenshots/), MIT LICENSE, description/website/11 topics, secret scanning + push protection on. All workflows are schedule/workflow_dispatch only, so fork PRs can't reach secrets — keep it that way (never add `pull_request_target`).
- Gotcha for a public repo: GitHub disables scheduled workflows after 60 days with no commits. Not a risk while curation runs weekly.
- Production deployed 2026-12-22 with Mike's OK (Frontier page + today's curation passes), after beta-shot of /, /frontier, /missions showed no script errors.
- Later 2026-12-22: US date/time site-wide (#ijada, live). Comet feed was dead on live (/api/comets 502 ~20 s): the MPC times out data-center traffic (our zone and GitHub runners) while a home IP works. First tried a runner seeder (wrong: never tested the runner could reach the MPC; it couldn't). Now tools/refresh-comets.mjs writes R2 from OEMMEO via wrangler, run daily by the dashboard (MAINTENANCE.md); health alerts at 7 days stale. If the MPC ever answers Cloudflare again, /api/comets falls back to it by itself.
- Curation pass (3): Voyager 1 science back, Hera extended (Benguella May 8, 2028), ISS spacewalks Dec 24/26, Roman coronagraph, Webb Pop III, Starship ship caught (open question removed); 7 open questions rechecked, none resolved. news-vs-pages.mjs now reads Currents `checked` dates; 44 of 56 Currents entries have never been checked, a real backlog. Not reviewed individually: discovery-only headlines (Chandra BH pair, ALMA, IMAP, rover blogs, APODs).
## 2026-12-24 — Observatory buttons, owner menu, and "what is this site for?"

- Live: "Add a capture" and "Shoot from phone" moved from /admin to the Observatory toolbar; opening /admin turns on the owner menu; the owner tabs sit in their own centered middle row.
- Mike: the public site is "incredibly busy" and "cool content [is] hidden in the midst". Looked at all 62 public pages as a first-time visitor: 64,000 words on view, 1,942 outlined boxes, 412 phone-screens of scrolling, no sizeable picture on 49 of 62. Home alone: 69 boxes, no picture. The site is sorted by kind of thing; people arrive wanting what's up tonight, what's happening, or a good story.
- Three sketches on beta at `/concepts/`: **The way out** (the whole site as one trip, backyard to the edge), **Tonight** (a front page that picks its own lead by rule), **The gallery** (told stories; Voyager 1 is built in full). Claude's suggestion, not decided: Tonight as the front door, The way out as the signature, the gallery format for the best stories. All 62 pages stay; the menu goes from 14 items to 4 groups.
- The sketches live on the **local-only branch `sketches`** (this repo is public, so ask Mike before pushing it). To work on them: `git worktree prune`, `git worktree add <temp folder> sketches`, then `npm run deploy:beta` from that folder. A beta deploy from `main` takes them off beta until that is repeated.
- Before any of it goes live: Mike's OK, picture credits on /sources, docs updated.
- Found on the way, not fixed. To-dos added: time zone sign on /sky, the storm line on /spaceweather, spacecraft distances not refreshing on a schedule, leftover metric/British style. Smaller: home shows junk text under the picture-of-the-day headline and "Unknown Payload" as the lead launch; "Mercury at superior solar conjunction" is listed twice; the Voyager 1 page still says a ~20-hour delay (now 24); Venus and Mars symbols turn into emoji; the Apollo 11 page has an empty left column; /skywatch opens on an empty section.
- Pick up next: Mike's pick (YOUR-TURN), then build it on beta.
### Later the same day: the discovery center idea

- Mike likes all three sketches and named the goal: "almost like walking into a discovery center for science", where "depending on which major page you go to you have a different journey almost, different experience but still part of the site". So nothing has to be picked; each sketch has a place in the building:
  - **Tonight** is the lobby, **The way out** is the big ride everyone takes once, **the gallery** is how an exhibit tells its story.
  - Each major page becomes a **hall with one hands-on thing**. Every hall shares one frame: same lettering, colors and menu, short signs, orange only for live readings, full lists one tap away.
- Halls talked about: Space Weather (ride a solar storm from the Sun to your own sky; the page already reads flares, solar wind, magnetic field and Kp live), Impacts (a dial from a 3-foot rock up to Chicxulub), Deep Sky (live a star's whole life; most of the 12 topics are how stars end), Observatories (the same sky in radio, infrared, X-ray), Missions (fly one; 44 have a replay). Not discussed yet: Comets (ride one in and back out), Skywatch (solve "what was that light?"), Moon (drag the sunrise across), Launches (a countdown), Planets (stand on each one).
- One engine, not one per hall: `concepts/trip.js` and `style.css` already do stops, rail and readout. Let the scale change per hall (miles, years, size, wavelength).
- Size of the job: the public pages are about two dozen layouts, and five shared ones cover 43 pages (13 observatory programs, 12 comets, 7 planets, 6 library-style, 5 deep-sky). Keep it on beta until front page, menu and shared layouts match, so nobody sees a half-done mix.
- News on the front page: Mike wants "a little bit", "not always a thing maybe, just as news items come up". On beta in the Tonight sketch. `tools/front-news.mjs` (branch `sketches`) lets a subject in only with 3+ headlines from 2+ outlets in two days, and only if we have a page that tells its story; two at most. On the last 14 days of real headlines it showed news on 7 and stayed hidden on 7. `concepts/news.json` is a Dec 24 snapshot. For real: a scheduled job writes it to R2 and the page reads it from our own server, so home-page visitors stop contacting the news API (then update privacy.html and the table in CLAUDE.md).
- Mike on the airy Tonight page: "too little content for such a site with so much content to share", "too much space". So a second front page is on beta at `/concepts/lobby`: same lead, news and facts, plus twelve picture doors and three stories (459 words and 16 pictures against 180 and 2, at about the same height on a desktop). The rule it follows: **the lobby is full, the rides are quiet, and every hall keeps its full collection under the ride.**
- Mike: plan for the tablet held sideways too. It is close to desktop but not the same: shorter (about 750 px once the browser bar is out), no mouse (nothing may appear only on hover, targets 44 px), and held by the edges (keep controls where thumbs are). Every new page gets checked at four sizes: phone, tablet sideways, tablet upright, desktop. `tools/beta-shot.mjs` now shoots the sideways tablet by itself. All sketches pass at all four; upright needed its own picture aim (`--pos-t`), or Earth fell out of the Saturn shot.
- Sketch styles and scripts carry a `?v=` stamp: beta is cached for 4 hours, and without it the new lobby loaded with the old styles. Bump it on every change.
- **Mike approved the full lobby** ("yes that is it a nice balance"). `/concepts/lobby` is the model for the front page; `/concepts/tonight` was only for comparison.
- Next, waiting on Mike's go: the **solar storm hall** at `/concepts/storm` on beta. Its scale is time (how long until it reaches you), not miles. Six stops, then today's full Space Weather page underneath as the collection:
  1. The Sun today: live picture, spots facing us (`solar_regions.json`).
  2. The flash: its light takes 8 minutes; latest flare (`xray-flares-latest.json`).
  3. The cloud: one to three days to cross 93 million miles. The quiet stop.
  4. The warning post, about a million miles out: live wind speed and magnetic field (`summary/solar-wind-*.json`), up to an hour's notice.
  5. The shield: Earth's field takes the hit; live Kp.
  6. Your sky: how far south the aurora reaches tonight, and your own odds if a place is saved.
  - The hands-on part: a slider from calm to the strongest storm there is, showing how far south the aurora comes and whether it reaches you (`reachOf` and `magLat` in `assets/spaceweather-explain.js` already do the math). Fix that file's "No geomagnetic storm" line first, so the hall and the page agree.
### Later the same day: the solar storm hall is on beta

- Built at `/concepts/storm` (branch `sketches`): six stops, a countdown readout ("44 minutes to go"), a storm dial with a globe, then today's Space Weather page underneath, fetched from `/spaceweather` when you scroll near it, so there is one copy to maintain. The lobby's Sun door and the ride's Sun stop now lead there. `trip.js` runs either scale (`data-mi` or `data-min`).
- **Helioviewer can be days behind and doesn't say so.** On Dec 24 its newest 171 and 193 pictures were from Dec 22, 12:00 UTC, served as if current. The hall uses NOAA's GOES-19 SUVI picture instead (minutes old, a host we already use, readable `Last-Modified`). The live /spaceweather time-lapse still has this problem; to-do added.
- NOAA's sunspot-region positions (`solar_regions.json`) are for the END of `observed_date` (UTC). Checked against the picture: the ring lands on the region only that way.
- Aurora math fixed in `spaceweather-explain.js` live since Dec 24: the storm line now takes the higher of NOAA's G and Kp, and "high in the sky" uses NOAA's overhead rule (66 degrees magnetic at Kp 0, 2 less per step, 48 at Kp 9). It used to read the "visible to" table as overhead, which promised too much.
- Before the hall goes live: credits on /sources for the flare (SDO), DSCOVR, aurora (ISS) and GOES-19 pictures, and privacy.html should say the Sun picture also comes from NOAA.
- Asteroids came out of the hall (Mike: they don't fit a story about the Sun). They stay on the live /spaceweather page until the Impacts hall can take them.
- The concept pages stay on beta and off GitHub until the whole design is ready. Only fixes to existing pages go live.
- Mike rode the storm hall: "love it". The Impacts hall followed the same day.

### The Impacts hall (beta only, `/concepts/impacts`)

- Seven stops by size of rock: dust, 3 feet, Chelyabinsk, Meteor Crater, the dinosaurs, "What if it hit here?" (drag the size, circles on a map of your saved town, Kansas City without one) and DART. The collection underneath is the asteroid list from Space Weather plus all of today's /impacts page.
- **The dial is a table, not a formula.** Textbook formulas gave Chelyabinsk no broken windows. The 60-foot step is what Chelyabinsk did (50 miles), the 160-foot one what Tunguska did (16 miles); only the bigger steps are calculated (Collins et al. 2005). The page calls them rough.
- The Chicxulub picture is NASA's Shuttle radar map with the contrast raised, the sea recolored and a dashed ring drawn on. The credit says enhanced and ring added.
- Halls now share `concepts/hall.css` and `hall.js`. On the branch the asteroid list moved out of `spaceweather.js` into `assets/neo-list.js`, and Space Weather still works with it on beta. `main` is unchanged.
- State lines, borders and lakes are Natural Earth (public domain), stored on our own site.
- Before it goes live: /sources credits (Perseid, Space Station meteor, Meteor Crater, Chicxulub, Dimorphos, Natural Earth), docs, and the asteroid list's km and UTC to US style.
- **Direction change (Mike, same day):** the rides are fun once but get in the way of the content. They become an optional side trip, and the real work is the content of every card. Plan: [CONTENT-PLAN.md](CONTENT-PLAN.md). No rush, fully planned.
- Mike agreed to the plan and asked for tabs instead of one long page. Three sample cards are on beta at `/concepts/cards` (Chelyabinsk, Voyager 1, the Crab Nebula): one data file `concepts/cards.json`, drawn by `card.js`.
- The dust video (30 MB, over the 25 MB file limit) is in the beta bucket at `pics/chelyabinsk/dust.mp4`, served by `functions/pics/[[path]].js` on the branch. Source: NASA SVS 11325, `11336-540-MASTER_high.mp4`.
- Found on the way: today's Messier page doesn't have Hubble's March 2026 Crab result, and one NASA page gives Chelyabinsk's weight as 24,000 pounds (JPL: about 11,000 tons, which is right for its size).
- Pick up next: Mike's look at the cards, then plan step 2 (picture bucket, card checker) and the Impacts page with tabs.

### The Impacts page with tabs (beta only, `/concepts/impact-cards`)

- Mike on the sample cards: "looking great, let's move forward with this concept". Five tabs: Cards, Timeline, Map (a globe to drag and tap), Latest fireballs (the live page's own script), How it works. The ride is a link at the top.
- All 62 cards are rewritten in US units and plain words, in `concepts/impact-cards.json`. 12 of 62 are finished: the "Start here" set. The other 50 have a picture or map and what it is, but no full story yet, and say so on the card. 40 still rest on Wikipedia alone. Edit that file directly from now on.
- `node tools/check-cards.mjs` (branch) says what each card still lacks; `--all` lists every card, `--links` opens every source.
- Pictures are in `concepts/img/cards` on the branch for now. The picture bucket waits until the set is bigger; its public address needs a short Cloudflare step.
- Wikimedia limits full-size downloads: one at a time, and wait as long as its Retry-After says (10 minutes).
- **Fixed live the same day (Mike OK'd):** Houston's tag said 26 kilotons (it was 26 tons, NASA ARES); Zagami is no longer the largest Mars meteorite (NWA 16788, 54 pounds, is); Gancedo isn't clearly the second-heaviest (Ahnighito is about equal).
- Pick up next: the next batch of cards, the 12 other asteroids caught before they hit (ESA and NASA pages for each).

### Chicxulub in depth, and the suspected impacts (beta only)

- Mike found the cards sparse: "robust is the word". Chicxulub is now the model: 13 findings by field (each says settled, new or still argued, with its own source), what nobody knows yet, and a Where tab.
- **Where tab** (`concepts/card-where.js`): a globe on every card with a place; 20 sites also get a satellite picture, and 18 of those a relief map and a measured slice you can slide along. Pictures and heights come from `python tools/crater-maps.py [id]` on the branch: Sentinel-2 cloudless 2016 (later EOX years are non-commercial), AWS Terrain Tiles, and USGS aerial photos and heights for Meteor Crater and Upheaval Dome. Luna and Patom have no relief: the height data is too coarse.
- **19 suspected impacts**, each with a verdict; hollow dots on the map, left out of the timeline. Recent changes to know: Silverpit very likely since 2025, North Pole Dome re-dated in 2026, the Tall el-Hammam ("Sodom") paper withdrawn in April 2025, and a 2026 study calling Luna a Bronze Age copper works.
- Wikipedia and Atlas Obscura count as sources now. The card checker asks for the science and the unknowns instead, so only Chicxulub passes the new bar.
- Not read directly because the sites refuse scripts: Esri's Maya settlement count, the 2026 Luna paper, Smithsonian on North Pole Dome. Their claims come from search summaries or Wikipedia.
- Pick up next: bring the other 11 finished cards up to Chicxulub, then the rest in batches. Before live: /sources credits for EOX, USGS, the height data and the new photos.

### Chicxulub becomes the template (beta only)

- Mike wanted known places on the slice and the picture, then the geology, physics, lore, named sciences and oddities. New tabs: How it happened (`card-more.js`) and Lore and oddities. The template and its three tiers are in CONTENT-PLAN.md.
- The slice now runs north to south through Chicxulub Puerto and Merida, not west to east along the coast. Places come from Wikipedia's coordinates; positions on the picture are calculated, not placed by eye (except Lonar town and Meteor Crater's visitor center, read off the satellite picture).
- The minutes (0, 1, 3, 4, 5, 10) are the frames of the computer model in Morgan et al. 2016. The drill depths are from GSA Today.
- Left out for lack of a source we could read: how deep the first bowl was, and "a peak higher than Everest".

### Every item links somewhere, and "Go and see" (beta only)

- Mike: text with nothing behind it is "like a news site with only headlines". Every place, story step, number and open question on Chicxulub now has a link, and `tools/check-cards.mjs` lists dead ends on the other cards.
- New tab, Go and see: seven places in the crater, plus Trinidad Lake (Colorado), Edelman Fossil Park (New Jersey) and Stevns Klint (Denmark). No festival about the crater itself turned up.
- Corrected on beta: the crater is named for the village of Chicxulub Pueblo, not the port; the first-day rock in the 2016 core is about 425 feet, not 300.
- Unsettled: the Sierra Papacal crater museum is listed as closed for remodeling by Mexico's culture ministry, while its own site takes sign-ups. The card says to ask first.
- Pick up next: Tunguska, Chelyabinsk and Meteor Crater to the same template.

### Tunguska, the second full card (beta only)

- Mike approved the template and the Chicxulub card. Tunguska now has every tab; 2 of 83 cards are finished.
- New for blasts in the air: four drawings in `card-more.js` (`streak`, `squash`, `blast`, `wings`), and a card can say what its dashed ring means (`ring`), so a place with no crater still gets a map and slice. Chelyabinsk can use both.
- "80 million trees" is a mistake copied since the 1930s (Boslough, 2025 and 2026). Don't repeat it on any page.
- The 2019, 2025 and 2026 studies were read through Wikipedia, because the journals refuse scripts. The card's "checked" line says so.
- Places in Russia carry the State Department's "do not travel" notice. Do the same on Chelyabinsk and Popigai.
- Pick up next: Chelyabinsk, then Meteor Crater.

### Chelyabinsk, the third full card (beta only)

- 3 of 83 cards finished. New for any card: `middle` (measure distances from a chosen spot), `path` (a dashed line of ours on the map), `up` (label above its dot), and pictures on lore and oddities.
- JPL puts the brightest flash at 14.5 miles up, the 2013 study at 18.5. The card gives both.
- The Science paper itself refuses scripts; its figures were checked through Wikipedia, UC Davis and The Watchers.
- Pick up next: Meteor Crater.

### Meteor Crater, the fourth full card (beta only)

- 4 of 83 cards finished. New drawing `flap` (the rim's layers folded back over themselves).
- It has its own festivals: Asteroid Day (listed for June 26, 2027) and Sci-Fi Fest (listed for July 24, 2027). Floor tours opened to the public in 2026, $125. Prices and dates like these need a yearly re-check.
- New science worth knowing: a 2025 study in Geology ties the impact to a landslide lake in the Grand Canyon, 56,000 years ago. Labeled "new, not proven".
- The Basket Meteorite story comes from the museum's own sign, read off a photo.
- Pick up next: the other giants (Vredefort, Sudbury, Popigai, Chesapeake Bay, Manicouagan, Nördlinger Ries, ALH 84001, Hoba, Australasian).
- `npm test` failed once while other checks ran beside it, then passed four times alone. Likely the timing check in `tools/test-security.mjs`; run the tests by themselves.
- Vredefort is researched (page text, 8 pictures), card not written yet. Hooks: San carvings on rock the impact melted, about 15 miles of crust tipped on its side, the visitor center still unopened (June 2026).

### Cards can now be built by the dashboard's worker

- Mike asked for the card work to run by itself, with pauses when credits run out. The Projects Dashboard's worker already does that; AstroLAB now has a recipe (`docs/CARD-RECIPE.md`), a permanent workspace (`C:\TEMP\AstroLAB-beta-desk`), stored tools and one to-do per giant card.
- Not started. Mike starts it. Asked the dashboard for an AstroLAB-only start button and an alert when the worker needs him.
- **The checklist:** `https://beta.astrolaboratory.net/concepts/progress` lists finished cards and pages with links and the time each was added. It fills itself from `added` in the card file; `check-cards.mjs` fails a finished card without one.
- **Worker stopped the same evening.** Mike tried one card, then chose to do the big ones here together and make a lighter template for the 68 smaller ones. The worker wrote no card.

### A lighter layout for the smaller cards (beta, waiting for Mike's look)

- Mike picked a mix: one page when the content about fills one, tabs when there's more. `concepts/card-short.js` decides (under 650 words and no map of its own; big impacts always keep tabs). The sample is Sutter's Mill, `/concepts/card?id=sutters-mill`.
- Once he's happy with it: write it into CONTENT-PLAN.md and CARD-RECIPE.md, then do the other 67. Vredefort is the next big one.

### Vredefort finished on beta, small-card layout approved

- 6 of 83 cards are finished. New drawing `roots`: what's left when a crater wears away.
- The visitor center there was still shut in June 2026. Its opening, and the 2027 races, need a yearly re-check.
- Mike approved the smaller layout ("perfect"). It's in CONTENT-PLAN.md and CARD-RECIPE.md now.
- Pick up next: Sudbury, then the other seven big ones, then the 67 smaller cards in batches.

### Sudbury finished on beta

- 7 of 83 cards are finished. New drawings: `sink` (metal settling in melted rock) and `squeeze` (a round crater pushed into an oval).
- Best sources were Ontario's own free GeoTours leaflets (PDF). The "astronauts came because it looked like the Moon" story is a myth, per a geologist who was there.
- Comet or asteroid is still open, so the card says so. Laurentian's hot-springs page was down; another source is used.
- Needs a yearly re-check: the Superstack coming down, Dynamic Earth prices, the July 10 and 11, 2027 festival.
- Pick up next: Popigai, then the other six big ones, then the 67 smaller cards in batches.

### Popigai finished on beta

- 8 of 83 cards are finished. New drawing `shell`: the thin zone where graphite became diamond.
- Best sources: the 1997 expedition's own report (PDF) and a declassified 1967 satellite picture. River and village positions came from OpenStreetMap.
- The date (35.7 or 33.7 million years) and any link to an extinction are still argued; the card says so.
- Go and see carries the State Department's do-not-travel notice for Russia, plus Arkansas, Nördlingen and Massignano. Yearly re-check: Arkansas prices, the travel notice.
- Pick up next: Chesapeake Bay (it hit about the same time), then Manicouagan, Nördlinger Ries, ALH 84001, Hoba, Australasian, then the 67 smaller cards.

### Chesapeake Bay finished on beta
- Full card: story, six-step physics with a new `buried` drawing, seven sciences, places on the map, visits. Nine new pictures, four of them USGS photos taken out of its 2015 fact sheet PDF (public domain).
- Width is given as "about 23 miles" for the deep crater and "53 to 83" for the disturbed ground, because sources count differently.
- Left out for lack of a source: where the tektites are on show today beyond visitors' photos (Griffith, Odessa), marked "check first".
- Recheck in spring 2027: Cape Charles Museum hours (closed for winter), LOVE Run on April 24, 2027.
- Pick up next: Manicouagan, then Nördlinger Ries, ALH 84001, Hoba, Australasian, then the 67 smaller cards.

### Manicouagan finished on beta
- Full card with nine new pictures (one is a declassified US satellite photo from about 1964, before the lake filled) and a new `moat` drawing of the water rising.
- Age kept at "about 214 million" to match NASA; the newer 215.4 date is explained on the card. Asteroid size is listed as open: 3 miles (NASA) against 4.5 to 6.5 (2026 model).
- The Innu of Pessamit's side of the dam is told from Université Laval and Hydro-Québec's own page.
- Recheck in spring 2027: dam tour dates, Baie-Comeau painting symposium (June 16 to 20, 2027), Festival Eau Grand Air's 2027 date.
- Pick up next: Nördlinger Ries, then ALH 84001, Hoba, Australasian, then the 67 smaller cards.

### Nördlinger Ries finished on beta
- Full card with eleven new pictures, one of them the Apollo 14 crew in a quarry there in 1970, and a new `blanket` drawing of the two layers of thrown-out rock.
- NASA's old page for that field trip now lands on a general Apollo page; the card uses apollojournals.org and a NASA history article instead.
- The "72,000 tons of diamonds" figure has no study behind it that we could find. The card says so, and gives Bavaria's own figure for the church (about a pound).
- Listed as open: whether Steinheim hit at the same time (a 2020 study says 500,000 years later), and which way the asteroid came from.
- Wikipedia's crater article is flagged for AI-written text, so check anything taken from it. The glass distance, the 2,000-year cooling and the metal traces rest on it alone.
- Recheck in spring 2027: Daniel tower hours (sources disagree), Harburg Castle season, Nördlinger Mess dates, the Town Wall Festival (September 10 to 12, 2027).
- Pick up next: ALH 84001, then Hoba, Australasian, then the 67 smaller cards.

### ALH 84001 finished on beta
- 12 of 83 cards are finished. Full card with five new pictures and two new drawings: `spall` (rock thrown off Mars) and `belt` (ice gathering meteorites).
- `tools/crater-maps.py` can now do Antarctica (`ICE`): USGS Landsat mosaic plus REMA heights. That Landsat server stretches any box that isn't the picture's shape and shows a coarse layer unless asked, so the tool asks in strips and names the sharp layers. Map labels turn dark on ice.
- Corrected: Clinton spoke on August 7, 1996, not August 6. Time since it left Mars is given as about 16 million years (sources say 15 to 17).
- The Morris and Rowlands leak story is told as wrong about the leak: Space News had it first (The Space Review).
- Not confirmed: whether the Smithsonian's piece is on show today. Its pages refuse scripts; a May 2026 newspaper story lists it there. The card says to ask.
- Left out: a Commons photo of a meteorite being picked up, because its caption names a different photographer than its credit.
- Recheck in spring 2027: Mars New Year festival (June 11 and 12, 2027), Space Center Houston and Maine museum prices, and what the 2026-27 meteorite season found.
- Pick up next: Hoba, then Australasian, then the 67 smaller cards.

### Hoba finished on beta
- 13 of 83 cards are finished. Six new pictures, a map, and two new drawings: `brake` (a slab falling flat side first) and `erased` (a hole worn away around it).
- Corrected: the famous plow-and-ox story isn't how the finder told it. His signed 1954 statement says he was hunting and sat on it, and that Mrs. Brits did the first digging.
- Corrected: Wikipedia's 6,200 mph landing speed doesn't fit the 2013 study. Our own math for a slab this size gives about 700 mph; the card labels it as ours.
- Weight is now 66 US tons (60 metric, Spencer's 1932 measurement). The date of New York's offer to buy it is given as unsettled.
- Not read directly: the 2013 landing study, Spargo's 2008 history and the 1968 dating paper (their sites refuse scripts). The card's "checked" line covers the first two; the third is under "What nobody knows".
- Skipped a Commons picture filed under Hoba that comes from a 1901 leaflet, before Hoba was found.
- Where tab: a card with its own `middle` now starts the slice at that spot (this also moves Chelyabinsk's start to under the flash).
- Recheck in spring 2027: entry fee, museum hours, Tsumeb Copper Festival's 2027 dates.
- Pick up next: Australasian, the last big one, then the 67 smaller cards.

### Australasian (the missing crater) finished on beta
- 14 of 83 cards are finished, and all the big ones are done. Eight new pictures, a map of the Bolaven Plateau, and two new drawings: `button` (glass melting again as it falls) and `lava` (a crater buried by volcanoes).
- The crater is still unconfirmed, and the card says so. Laos (2019, 2023), a Chinese desert (2022, 2023) and a 2024 mineral grain pointing to the Philippines or coastal south China each get their case and their critics.
- The map measures distances from the town of Paksong, because we found no published coordinates for the proposed crater.
- The flight time (about 25 minutes from Laos to southern Australia) is our own math, labeled as ours. It leaves out the air and Earth's spin.
- Not read directly: the 2019 dating study, NASA's 1962 report, Clarke's 2019 review, and all but the summary of the 2024 grain study. The card's "checked" line says so.
- Not confirmed: whether tektites are on show today in Tempe, Washington or Adelaide. The card says to ask.
- Commons search was busy, so there's no picture of a Bose hand ax or the Badain Jaran Desert. Worth another try.
- Recheck in early 2027: Vat Phou Festival dates (expected February 19 to 21, 2027). Also watch for any drilling in Laos.
- Pick up next: the 67 smaller cards, in batches, in the layout approved on Sutter's Mill.

### First batch of smaller cards on beta: seven asteroids seen before they hit
- 21 of 83 cards are finished; 60 smaller impact cards are left. New: 2008 TC3, 2014 AA, 2018 LA, 2019 MO, 2022 EB5, 2022 WJ1, 2023 CX1. Each has a story, science, an odd fact, somewhere to go, and real pictures.
- Corrected: 2018 LA was about 5 feet wide, not 9 to 12 (2021 study). 2022 WJ1 was about 20 inches, not 3 feet (2024 study). Nobody was warned about 2019 MO; it was matched to its telescope pictures after it hit.
- Dropped: "minerals never seen in a meteorite before" on 2008 TC3. We found no source for it.
- 2022 EB5's size is given as unsettled (3 to 13 feet), and so is who saw it, because ESA and other reports disagree.
- Not confirmed: whether pieces are on show today in Tempe or Paris. The cards say to ask.
- A picture can now carry `whole` (never cropped) as well as `pos`. Every phone crop needs a look: two had to be fixed.
- `check-cards.mjs --links` used to hang after finishing. It now closes its connections and takes about 50 seconds.
- The writer is `C:/TEMP/AstroLAB-card-work/seen-coming-1.py`; copy it for the next batch.
- Recheck in spring 2027: Mount Lemmon day tours, Piszkéstető's 2027 visiting season.
- Mike's idea: "astro-pedia" as the concept for the site. It fits what the cards are becoming. As a name it clashes with the US Geological Survey's Astropedia (planet maps). For the audience talk.
- Pick up next: the other six seen coming (2024 BX1, 2024 RW1, 2024 UQ, 2024 XA1, 2026 JN4, 2026 RW1), and the Bering Sea fireball.

### Second batch of smaller cards on beta: the other six seen coming, and the Bering Sea fireball
- 28 of 83 cards are finished; 53 smaller impact cards are left. New: 2024 BX1, 2024 RW1, 2024 UQ, 2024 XA1, 2026 JN4, 2026 RW1, Bering Sea. All 13 asteroids seen before they hit are now done.
- Corrected: NASA's list now gives the Bering Sea blast as 49 kilotons, not 173. A 2020 sound study got about 50. We found no announcement of the change. NASA's record also gives two speeds that disagree (about 30,000 and 72,000 mph), so speed and size are listed as unknown. **The live Impacts page still says 173** (`assets/impacts.js`); it's a to-do.
- Corrected: 2024 BX1 was about 17 inches wide (2024 study). 2024 XA1 now holds the record for fastest spin, 1.63 seconds (2026 study, read only through Wikipedia and a news report; the card says so).
- 2024 RW1's size is given as unsettled (3 to 11 feet). Dropped "green" from its line: we didn't find a source.
- 2026 JN4: ESA left it off its list in June 2026, then added it on one witness in Darwin.
- Not confirmed: whether Ribbeck pieces are on show in Berlin today. The card says to ask.
- Fixed: the globe on a card sometimes stayed blank (2 of 6 loads of Bering Sea at tablet size). Chrome drops the drawing now and then; we don't know why, but the globe now draws itself again (0 blank of 12).
- New tools in `C:/TEMP/AstroLAB-card-work`: `batch-shots.mjs` (whole-page pictures of many cards in seconds), `globe-check.mjs`, `cat.mjs` (lists a Commons category; works when its search is busy). The writer is `seen-coming-2.py`; copy it next time.
- Recheck in spring 2027: Astro Tours Broome, Kitt Peak prices, whether Apache Point's neighboring visitor center reopened.
- Pick up next: the third batch of the 53 smaller cards.

### Third batch of smaller cards on beta: seven seen to fall, Ensisheim to Carancas
- 35 of 83 cards are finished; 46 smaller impact cards are left. New: Ensisheim, Sikhote-Alin, Allende, Murchison, Tagish Lake, Park Forest, Carancas.
- **Hijacked link:** the Earth Impact Database's address (passc.net, also earthimpactdatabase.com) now shows an online-casino page. We found no new address. Replaced with Impact Earth (impact.uwo.ca, Western University) on beta and in `impacts.html` on `main`. Never link passc.net again. A link checker can't catch this: the page answers normally.
- Corrected: Sikhote-Alin's old "25 tons reached the ground" is less than the 30 or so tons collected, so the total is listed as unknown.
- Given as argued or unknown: Park Forest's size (1 to 12 tons), Carancas's speed (800 to 15,000 mph) and what made people sick there.
- Not confirmed, and the cards say so: whether pieces are on show today at the Adler, Meteor Crater, the Royal Ontario Museum, Melbourne Museum and Tucson; the Murchison Heritage Centre's hours.
- Globe: still blank in 3 of 21 photographs, but `globe-check.mjs` found 0 blank of 32 loads. The photo tool caught it between Chrome dropping the drawing and the redraw.
- The writer is `C:/TEMP/AstroLAB-card-work/witnessed-1.py`; copy it next time.
- Recheck in spring 2027: Ensisheim's meteorite show (June 19 and 20, 2027) and museum prices.
- Pick up next: the fourth batch, the rest of the ones seen to fall (Hamburg Michigan, Aguas Zarcas, Winchcombe, Charlottetown, Koblenz, Houston, Jalandhar and so on).

### Fourth batch of smaller cards on beta: seven more seen to fall, Jalandhar to Houston
- 42 of 83 cards are finished; 39 smaller impact cards are left. New: Hamburg (Michigan), Aguas Zarcas, Winchcombe, Charlottetown, Koblenz, Houston, Jalandhar.
- The hijacked passc.net link is off the **live** Impacts page too (deployed December 24, Mike's OK).
- Koblenz: probably a eucrite, perhaps from Vesta. It has no official name, because the owners of the house can't be reached and a 20-gram sample is required.
- Houston: the stone has been on show, free, at the Houston Museum of Natural Science since November 6, 2026. Corrected "landed on the bed" to "by the bed".
- Corrected: Hamburg's first stones were found by hunters from Arizona, not Michigan collectors. Its size is listed as unknown (NASA said 6 feet, a 2019 study 1 to 1.6 feet).
- Not confirmed, and the cards say so: whether pieces are out today at Houghton (Michigan), Tempe and Oberwesel; an official name for Houston. Jahangir's knife is listed as not on view.
- The Smithsonian's photo of the knife has unclear terms ("usage conditions apply"), so the card shows a public-domain painting instead.
- The writer is `C:/TEMP/AstroLAB-card-work/witnessed-2.py`; copy it next time. Commons allows only a few downloads at a time: ask for three, then wait.
- Recheck in spring 2027: whether Koblenz has a name yet, whether the Oberwesel museum (closed until March 31) shows the crumbs, and Winchcombe Museum's hours.
- Pick up next: the fifth batch (Nakhla, Zagami, Valera, Jilin, Mbale, Wolfe Creek, Lonar and so on).

### Fifth batch of smaller cards on beta, and a recheck of the finished ones
- 49 of 83 cards are finished; 32 smaller impact cards are left. New: Nakhla, Zagami, Valera, Jilin, Mbale, Wolfe Creek, Lonar.
- Not proven, and the cards say so: Nakhla's dog, Valera's cow (the signed statement was made 29 years later), and Mbale stones eaten as medicine.
- Lonar's age is disputed (37,500 or 570,000 years). The 2014 paper refused our scripts, so its figure comes from a search summary; read the paper by hand sometime. In March 2026 temples there were under water; nothing newer found.
- Rechecked the finished impact cards. Claims: `claim-check.py` lists the ones not found in their cited pages, and those were read by hand (some sites refuse scripts: doi.org, amnh.org, Smithsonian Magazine). Pictures: `check-cards.mjs` now catches items pointing at a missing one.
- Fixed in the recheck: links for Chelyabinsk's windows, the Ries church and Vredefort's Venterskroon; Hoba's "New York wanted it"; a Sudbury date.
- Reading pass over headlines, "why" and opening lines: reworded Allende (it clashed with Murchison over "oldest"), Jilin (biggest *stony* meteorite), Wolfe Creek (not a perfect circle), Vredefort (repeated its headline) and 2026 RW1 (would go out of date). The full body text hasn't had that pass.
- Writers, in `C:/TEMP/AstroLAB-card-work`: `witnessed-3.py`, then `fix-older.py` and `polish-1.py`. Don't rerun `witnessed-3.py` alone: it starts from an older copy and undoes the polish.
- Pick up next: the sixth batch (Kaali, Gosses Bluff, Kamil, Wabar, Tswaing, Zhamanshin, Bosumtwi).
- **Pages that block scripts: a running list for Mike.** `C:/TEMP/AstroLAB-card-work/blocked-list.py` makes `from-mike/open-these.html`; add a row for each new blocked page. When Mike says "check my page notes", read `astrolab-notes.txt` in Downloads (newest copy), compare each article with its card, fix the card on beta, then put the key in `DONE` and rerun it. Pasted articles are for checking only, never for publishing.
- Papers read on a second try, and they match: Hoba (Spencer's study) and Valera. Also fixed: Chelyabinsk's "14 to 19 miles" carried the broken-windows label; `check-cards.mjs` now catches two numbers sharing one.

### Sixth batch of smaller cards on beta: Kaali to Bosumtwi
- 56 of 81 impact cards are finished; 25 smaller ones are left (earlier entries said 83; the file holds 81). New: Kaali, Gosses Bluff, Kamil, Wabar, Tswaing, Zhamanshin, Lake Bosumtwi.
- Dates and sizes shown as unsettled: Kaali (1530 to 1450 BC in 2016; the same team said 100 to 200 years younger in 2018), Wabar's blast (1,000 tons or Hiroshima-sized), Zhamanshin's width (8 miles, or 16.5 in a 2026 preprint no other team has confirmed that we found), whether anyone saw Kamil.
- Wabar is about 290 years old by a 2004 study, so the 1863 fireball is too late to be it. The card's sorting year is still 1750.
- Labeled unproven: Kaali in the Kalevala and in Pytheas, and the 1648 Bosumtwi legend beside the 1400 to 1750 drought.
- Not confirmed: Kaali museum's winter hours, whether Riyadh still shows the Wabar iron, and Tnorala's visiting rules (from a search summary; nt.gov.au refuses scripts).
- Reading pass: the full body text of the smaller finished cards from the first five batches up to Mbale is done. One fix: 2024 RW1 is "the fastest of the first nine seen coming".
- Mike's running list of blocked pages now has 25, none done yet.
- Writers, in `C:/TEMP/AstroLAB-card-work`: `craters-1.py`, then `polish-2.py`. Next time copy `craters-1.py` and read `before-batch-7.json`. `claim-check.py` takes ids joined by commas, no spaces.
- Recheck in spring 2027: Tswaing's hours and prices, Northern Territory pass prices, Kaali museum hours, Zhamanshin's size, land clearing and mining at Bosumtwi.
- Pick up next: the seventh batch, the big irons (Cape York, Campo del Cielo, Gancedo, Willamette, Bacubirito, Gibeon, Nantan).

### Seventh batch of smaller cards on beta: the big irons
- 63 of 81 impact cards are finished; 18 smaller ones are left. New: Cape York, Campo del Cielo, Gancedo, Willamette, Bacubirito, Gibeon, Nantan.
- News: in September 2026 Denmark and Greenland agreed to return Agpalilik (the 20-ton Cape York piece in Copenhagen). No date or place yet.
- Corrected: Gibeon's "iron cools for millions of years, nobody can fake it" (a 2011 study's speeds work out to about 80 to 5,600 years per °F, our math); Bacubirito's map position and weight (21 tons, by laser scan); Nantan was found in 1958, and "largest piece in Tokyo" is gone. Gancedo is third by published weights, about 165 pounds behind Ahnighito, and we found no later weighing.
- Unsettled or not confirmed, and the cards say so: when Cape York fell, whether Nantan is the star of 1516, where the Mesón de Fierro is.
- We found no usable photo of Gancedo, so its card shows El Chaco and says so. Try Commons again (its search was too busy).
- Bacubirito is in Sinaloa, "do not travel" (level 4), so the card offers the museum's online tour.
- Reading pass: the full body text of ten finished cards (Wolfe Creek, Lonar, Meteor Crater, Vredefort, Sudbury, Popigai, Chesapeake Bay, Manicouagan, the Ries, Hoba). Fixed: two headlines in quote marks that nobody said (Meteor Crater, Vredefort) and two dates that would go stale (Sudbury, the Ries). `claim-check.py` was run on seven of them; its 37 flags were looked over, but not every cited page was reopened. Still without a body pass: Kaali to Bosumtwi (batch six), Tunguska, Chelyabinsk, Chicxulub.
- Mike's running list of blocked pages now has 28, none done yet.
- Writers, in `C:/TEMP/AstroLAB-card-work`: `irons-1.py`, then `polish-3.py`. Don't rerun `irons-1.py` alone: it undoes the polish. Next time copy `irons-1.py` and read `before-batch-8.json`. The one-page layout shows picture credits but not captions, so anything important about a photo goes in the text.
- Recheck in spring 2027: Agpalilik's return and whether Copenhagen's new museum (opens March 6) shows it, Campo del Cielo park hours, Sinaloa's travel level, Grand Ronde's June visit to Willamette.
- Pick up next: the eighth batch (Nadir, Silverpit, Upheaval Dome, Hiawatha, Eltanin, North Pole Dome, Luna). After that: Deniliquin, Wilkes Land, Lake Cheko, Bedout, Shiva, Burckle, Younger Dryas, Mahuika, Tall el-Hammam, Richat, Patom.

### Eighth batch of smaller cards on beta: Nadir to Luna
- 70 of 81 impact cards are finished; 11 smaller ones are left. New: Nadir, Silverpit, Upheaval Dome, Hiawatha, Eltanin, North Pole Dome, Luna.
- Corrected: Nadir was "Confirmed in 2024"; now "Very likely, not drilled yet" (its finder says most experts want physical proof, and the drilling program calls it a candidate). News: the "Into the Nadir" drilling trip is planned for early 2028.
- Still argued, and the cards say so: Silverpit (two shocked grains in 2025; no published reply found from the salt side), North Pole Dome (3.02 billion years, or under 2.7), Luna (a 2024 impact claim against a 2026 copper-slag study; no reply found from the 2024 team). Hiawatha is 58 million years old but undrilled.
- Upheaval Dome: the park's own page and its overlook sign give different ages. The rocks say under 170 million years.
- Not read directly (sites down or refusing scripts): the 2024 Nadir, 2025 Silverpit, 2026 Luna and 2026 North Pole Dome studies. Those cards rest on university pages, summaries and news. Most are on Mike's running list, which now has 34, none done yet.
- Chicxulub: added the 2028 drilling and "Did the sky cook them?" (one team's model, July 2026). Removed the crater museum's "2016 drilling" exhibit, which we couldn't confirm; added the Mérida museum's hours.
- Reading pass: full body text of Kaali to Bosumtwi, Tunguska, Chelyabinsk and Chicxulub is done, so every card finished before this batch has now had one. `claim-check.py` ran on the seven new cards and Chicxulub only; four Chicxulub claims still cite pages that refuse scripts.
- Writers, in `C:/TEMP/AstroLAB-card-work`: `suspects-1.py`, then `polish-4.py`. Don't rerun `suspects-1.py` alone: it undoes the polish. Next time copy `suspects-1.py` and read `before-batch-9.json`.
- Recheck in spring 2027: Nadir's applications and dates, replies on North Pole Dome, Luna and Silverpit, the Canyonlands fee, next season's Rann Utsav dates.
- Pick up next: the ninth and last batch of smaller ones (Deniliquin, Wilkes Land, Lake Cheko, Bedout, Shiva, Burckle, Younger Dryas, Mahuika, Tall el-Hammam, Richat, Patom).

### Ninth and last batch of smaller cards on beta: Deniliquin to Patom
- All 81 impact cards are finished on beta. New: Deniliquin, Wilkes Land, Lake Cheko, Bedout, Shiva, Burckle, the Ice Age comet (Younger Dryas), Mahuika, the "Sodom" airburst (Tall el-Hammam), the Eye of the Sahara (Richat), Patom. Beta only; the branch is committed, not pushed.
- Corrected: Patom was "Probably a volcano's work"; now "Not an impact", because no volcanic rock was found there and how it grew is still open. Wilkes Land is no longer "under the thickest ice on Earth" (it's more than a mile).
- News: two Younger Dryas papers were withdrawn on February 11, 2026, and an April 2026 Texas A&M study favors volcanoes.
- Unsettled, and the cards say so: Deniliquin and Wilkes Land (no drilling or rock sample found), Lake Cheko (at least 280 years of mud against the Italian team), and whether the Tall el-Hammam authors have republished.
- Not read directly: the Bedout and Shiva critics' studies (through Wikipedia), Mahuika's 2022 survey and the US level for Mauritania (both from search summaries).
- No usable photo found for Wilkes Land, Bedout or Burckle, so they open with a map. The card checker still lists those three as needing one.
- Recheck of finished cards: `claim-check.py` ran on all 81 (1,656 claims, 250 flagged). The flags on the eleven new cards were read by hand. On the older cards only part were: nine big or early cards at a glance, plus quotes. The rest are unread; the output isn't kept, so rerun it. Body text of batch eight was read, so every card finished before this batch has had that pass.
- Fixed: three headlines in quote marks that nobody said (two on Australasian, one on 2019 MO), and North Pole Dome now says where "under 2.7 billion" comes from.
- Globes: white in the phone photos of Deniliquin and Wilkes Land, but blank in 0 of 66 loads across the eleven new-batch and tabbed cards tested on this PC. Chrome drops the drawing and the page redraws it; the photo catches the gap. `globe-check.mjs` reports a false "blank" on cards with tabs, so use `globe-check-tabs.mjs` for those.
- Mike's running list of blocked pages now has 40, none done yet.
- Writers, in `C:/TEMP/AstroLAB-card-work`: `suspects-2.py`, then `polish-5.py`. Don't rerun `suspects-2.py` alone.
- Recheck in 2027: the Deni Ute Muster (October 1 and 2), any Deniliquin drilling, Blackwater Draw's hours, Mauritania's travel level, Tall el-Hammam.
- Pick up next: Mike looks over the impact cards. Then step 4 of docs/CONTENT-PLAN.md, the 162 missions, unfinished and unchecked ones first.

### The leftover fact-check flags on the older impact cards
- All 81 cards rerun: 1,656 claims, 247 flagged for a reading plus 47 on pages that refuse scripts. All read; about 45 doubtful figures and quotes were compared with the source text.
- Fixed on beta: Tunguska's size (150 to 300 feet by the page it links to; another NASA page says 130), Sudbury's width (80 to 160 miles), and Chelyabinsk's windows (no cited page gives the 55 miles, so it's gone).
- Chelyabinsk's 2013 study is readable at csu.ru: 570 kilotons, 1,210 hurt in the city, 3,613 buildings, 18 miles up and the 570 kg piece all match. Off Mike's list, which now has 39.
- The energies we show for 2019 MO, 2022 EB5, 2024 RW1 and the Bering Sea match NASA's fireball list as of today.
- Live page: the Bering Sea entry now says 49 kilotons and "almost three months" (`assets/impacts.js`). Live since the same evening, Mike's OK.
- Writer: `polish-6.py` in `C:/TEMP/AstroLAB-card-work`.

### What comes after Impacts (Mike's call)
- Order agreed: Space Weather, then The Record (home), then the rest. The full queue, with how each section differs, is in docs/CONTENT-PLAN.md under "The order". Same philosophy for all, a different approach for each.
- Claude's part of that queue, for Mike to change: the order from 3 on, and the seven Space Weather cards.
- The integrity check is a session with Mike (YOUR-TURN.md). A US/metric switch is for later. Mike works through the blocked pages over time.
- Pick up next: Space Weather's card list and tabs, then the Sun card as the sample.

### Sun & Space Weather begins: the Sun card is on beta
- Mike named the section "Sun & Space Weather" and opened up names in every section. Impacts keeps its name.
- 14 cards agreed: 6 big, 8 smaller storms. The Sun is finished on beta at `/concepts/card?id=sun`, as the sample for the section: live picture and readings from NOAA with their age, a cutaway to scale, 11 fields of science, 13 pictures.
- Current as of December 2026: Parker's 30th pass, two new studies on why the atmosphere is so hot, the August 2026 eclipse. Sunspot, New Mexico turned out to be closed, so the card says not to go.
- New `docs/HANDOFF.md`: Mike's credo word for word, a check for each word, and leads for the next card. Every session reads it first and rewrites it last.
- Writer: `sun.py` in `C:/TEMP/AstroLAB-card-work`. Card files: `concepts/sun-cards.json`, `card-sun.js`, `card-sun.css` on branch `sketches`.
- Still open: today's Space Weather page can show old Sun pictures as current (#1d9h9). The card doesn't have that problem.
- Pick up next: Mike looks at the Sun card, then sunspots and the 11-year cycle.

### Impacts: the Passing by tab (December 25, 2026)
- The asteroid list and map moved to Impacts on beta. Two views: near Earth (how close, against the Moon's orbit) and around the Sun. Sort by soonest or closest.
- On branch `sketches` the shared list, map and pop-up now use miles, mph, feet and local time. The list says when JPL isn't sure of a path, and says so when it shows only 30.
- Today's Space Weather page keeps its own copy of the list until that page is rebuilt. `main` and the live site are unchanged.
- When this goes live: update ENGINEERING-SUMMARY, STRUCTURE and EXECUTIVE-SUMMARY for the moved list.
- Mike renamed the section **Impacts & Near Misses** (it was Impacts); addresses stay the same. The Sun card had its last pass: live readings, links and layout checked, times now say am/pm. Pick up next: sunspots and the 11-year cycle.

### The sunspots card is on beta (December 25, 2026)
- `/concepts/card?id=sunspots`: today's Sun in ordinary light with each spot group ringed and Earth to scale, the day's sunspot number, 12 story steps from 364 BC to 2024, 11 fields of science, 11 pictures.
- New tab, "The 280-year count": every month since 1749, with a slider through the cycles. Our own measuring, labeled as ours: 24 finished cycles average 11.0 years, but only 9 came within half a year of 11.
- Checked: lint, tests and the card checker pass; layout looked at on phone, tablet and desktop. 74 of its 76 links answer; EurekAlert and McDonald Observatory refuse scripts.
- The Sun card shares the panel code and still works.
- Writer: `sunspots.py` in `C:/TEMP/AstroLAB-card-work`. Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike looks at sunspots, then solar flares. Leads are in docs/HANDOFF.md.

### The solar flares card is on beta (December 25, 2026)
- `/concepts/card?id=flares`: the Sun in the light where flares show, the last flare, NOAA's odds for the day, a chart of the past week, 9 story steps from 1859 to February 2026, 12 fields of science, 9 pictures.
- New tab, "50 years of flares": our own count of NOAA's lists since September 1975, on one scale. 854 X flares; 29 of the 36 biggest came after their cycle's peak. Totals for 1989 and 1991 match Belgium's.
- All Sun cards: a NOAA reading that fails is tried again after 15 seconds. Sun and sunspots now link to flares, and both still work.
- Checked: lint, tests and the card checker pass; every tab opened at phone, upright and desktop sizes. All the card's links answer except five that refuse scripts but were read.
- Sunspots still has no verdict from Mike.
- Writer: `flares.py` in `C:/TEMP/AstroLAB-card-work` (the count is `flare/count.py`). Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike looks at sunspots and flares, then the solar wind. Leads are in docs/HANDOFF.md.

### The solar wind card is on beta (December 25, 2026)
- `/concepts/card?id=solar-wind`: the Sun in the light where coronal holes look dark, six live readings (speed, is that a lot, when it left the Sun, when the next gust lands, how thick, which way its magnetism points), a chart of the past week, 12 story steps from 1610 to December 2026, 11 fields of science, 9 pictures.
- New tab, "63 years of wind": our own count of NASA's hourly record, 431,741 hours since 1963. Average 971,000 mph; 2025 was the windiest year since 2003; the same wind tends to come back after 27 days.
- Sun, sunspots and flares now link to it, and all three still work.
- One NASA library photo turned out to be © BAE Systems and was swapped before anything went up.
- Checked: lint, tests and the card checker pass; every tab opened at phone, upright and desktop sizes, then the first screen, chart and count again on beta.
- The live site doesn't use the NOAA solar wind files that are gone.
- Sunspots and flares still have no verdict from Mike. ESA hasn't said yet how Solar Orbiter's Venus flyby went.
- Writer: `wind.py` in `C:/TEMP/AstroLAB-card-work` (the count is `wind/count.py`). Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike looks at the three cards, then solar storms. Leads are in docs/HANDOFF.md.

### The solar storms card is on beta (December 25, 2026)
- `/concepts/card?id=solar-storms`: NOAA's live coronagraph (clouds leaving the Sun), six live readings, a chart of the last seven days of storms and the next three, 12 story steps from 1741 to January 2026, 9 steps of how a storm hits, 10 fields of science, 7 pictures, 5 new drawings.
- New tab, "95 years of storms": our own count of the Kp index from GFZ in Germany, 277,536 readings since 1932. About one day in five has a storm; 27 days reached G5; the stormiest year came after the sunspot peak in all nine cycles; March, April, September and October are stormiest. The seasons were checked against Kyoto's separate record and hold.
- Christmas Eve 2026 had a small storm (G1 to G2) while the card was being made.
- Left out: a SOHO picture (partly European) and a SpaceX photo.
- Checked: lint, tests and the card checker pass, no dead links; every tab opened at phone and upright sizes, the first screen, charts and steps at desktop too, then again on beta. The solar wind card still works.
- Sunspots, flares and the solar wind still have no verdict from Mike.
- Writer: `storms.py` in `C:/TEMP/AstroLAB-card-work` (the count is `storm/count.py`). Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike looks at the four cards, then auroras. Leads are in docs/HANDOFF.md.

### The auroras card is on beta (December 25, 2026)
- `/concepts/card?id=auroras`: NOAA's live map of the ring (north and south), which city can see them now and in the next day, the Moon, the ten-day storm chart, 12 story steps from about 960 BC to July 2026, 8 steps of how it works, 10 fields of science, 11 pictures, 5 new drawings.
- New tab, "How often, where": our own count of dark nights with northern lights for 18 cities since 1932. Yellowknife 240 a year (its tourist board says up to 240), Minneapolis 12, New York 1.4, Denver seven in 95 years. Clouds, the Moon and city light are not taken off, and the card says so.
- Mike wrote "The 3 solar pages look great". Which three of the four (sunspots, flares, solar wind, solar storms) isn't clear yet.
- Fixed on the way: the checklist listed finished cards as "up next"; the solar wind card had the wrong day and price for the Tromsø tour.
- Checked: lint, tests and the card checker pass. The link check found one dead link, now replaced. Every tab opened at phone, upright and desktop sizes, then the first screen and the new tab again on beta.
- ESA still hasn't said how Solar Orbiter's Venus flyby went.
- Writer: `auroras.py` in `C:/TEMP/AstroLAB-card-work` (the count is `aurora/nights.py`). Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike looks at auroras, then the tree-ring storm of 774. Leads are in docs/HANDOFF.md.

### The 774 storm card is on beta (December 25, 2026)
- `/concepts/card?id=storm-774`, the first of the famous storms: 9 story steps from 774 to 2026, 6 steps of how a tree catches a storm, 9 fields of science, 4 unknowns, 6 places to go, 11 pictures, 5 new drawings, and a new live reading (is there a radiation storm now?).
- New tab, "13 trees, one storm": open measurements from 13 trees, drawn ring by ring. All 13 jump from 774 to 775 (average 1.2%); 10 peak in 776; the northern six rose a bit more than the southern six.
- Told as "probably the Sun, not everybody is sure". The red sign in the Anglo-Saxon Chronicle was most likely seen after the storm (775 to 777), so the card says so.
- Caught on the reread: an oak labeled British is Dutch, and the flare estimate (X285) is above the same review's limit for the Sun (X180).
- Mike's verdicts: sunspots, flares and solar storms liked; auroras "looks good". The solar wind slot was blank again.
- Checked: lint, tests and the card checker pass; no dead links on this card (three sites refuse scripts: nature.com, the Tucson lab, the 2026 study's DOI). Every tab opened at phone and desktop sizes (most at upright too), some of them again on beta.
- Writer: `storm774.py` in `C:/TEMP/AstroLAB-card-work` (the count is `trees/count.py`). Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike looks at 774 and the solar wind, then Carrington 1859. Leads are in docs/HANDOFF.md.

### The Carrington storm card is on beta (December 25, 2026)
- `/concepts/card?id=storm-1859`: 9 story steps, 6 steps of how it unfolded, 8 fields of science, 4 unknowns, 6 places to go, 9 pictures, 3 new drawings.
- New tab, "Two needles in London": the British Geological Survey's minute-by-minute readings from Kew and Greenwich, August 25 to September 5, 1859. Tap a moment to zoom in. London's wildest readable hours were the same ones when Boston and Portland worked the telegraph without batteries.
- Its size is told as still argued: 1,760 in the old estimate, about 950 in new ones, and others defend the big one.
- Left out: Church's aurora painting (its link to 1859 doesn't hold up) and a flare size we couldn't confirm.
- Mike's verdicts: the solar wind "ok"; 774 "good, length and all", so that's the size for famous storms.
- Checked: lint, tests and the card checker pass; no dead links on any card (on this one, two study pages refuse scripts). Every tab photographed at phone, upright and desktop sizes, then the first screen and new tab again on beta at phone and desktop.
- ESA still hasn't said how Solar Orbiter's Venus flyby went.
- Writer: `carrington.py` in `C:/TEMP/AstroLAB-card-work` (the readings are made by `carr/needles.py`). Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike looks at Carrington, then New York Railroad 1921. Leads are in docs/HANDOFF.md.

### The New York Railroad storm card is on beta (December 25, 2026)
- `/concepts/card?id=storm-1921`: 9 story steps, 6 steps of how a storm starts a fire, 8 fields of science, 4 unknowns, 6 places to go, 10 pictures, 3 new drawings.
- Its point: the Manhattan fire that gave the storm its name was probably a bad cable, hours after the storm's worst. The fires in Karlstad (Sweden) and Brewster (New York) are the ones blamed on it with good reason. Told as still argued, since the US team is less sure than the British study.
- New tab, "A compass in Slovakia": open readings from Stará Ďala, now Hurbanovo, May 13 to 15, 1921. Its biggest swing ends two minutes after the storm's worst moment.
- `card-needles.js` now takes its words, file and unit from the card, so any storm can use it. The 1859 chart is the same as before, compared view by view.
- Fixed on the way: 774's "added" time was in the future.
- Mike's verdict on Carrington: "Yes good".
- Checked: lint, tests and the card checker pass. Quotes checked against the saved pages; newspaper quotes read by eye. No dead links on this card (two study pages refuse scripts, and six archive.org clippings were rate-limited in the check; one was reopened by hand and all six were downloaded for the card). Every tab photographed at phone, upright and desktop sizes, then the first tab and new tab again on beta at phone and desktop.
- ESA still hasn't said how Solar Orbiter's Venus flyby went.
- Writer: `newyork.py` in `C:/TEMP/AstroLAB-card-work` (the readings are made by `ny21/compass.py`). Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike looks at 1921, then the Quebec blackout of 1989. Leads are in docs/HANDOFF.md.

### The Quebec blackout card is on beta (December 25, 2026)
- `/concepts/card?id=storm-1989`: 9 story steps, 6 steps of how the Sun flips a switch, 8 fields of science, 4 unknowns, 5 places to go, 9 pictures, 4 new drawings.
- Its point: the province went dark in about 90 seconds, and the storm's worst was still 17 hours away. The seven machines that failed first weren't broken; they switched themselves off.
- New tab, "Second by second" (`card-replay.js`): the grid falls on a map at the speed it really fell. It also shows why some say 59 seconds and others 90.
- New tab, "The storm from Colorado": open readings from Boulder on Quebec's clock. The wildest recorded minute came 14 hours after the blackout. The instrument ran out of scale for 11 minutes, and the card says so.
- Found on the way: a table in the 1991 report seems to mix two time zones.
- Not read: the full 2019 Boteler study (the publisher refuses scripts). The card says so. "People feared a nuclear attack" is told as something we couldn't trace to 1989.
- Mike's verdict on New York 1921: "It was good".
- Checked: lint, tests and the card checker pass (the timing test tripped once on a busy PC and passed alone). Quotes checked against the saved pages. On this card two study links refuse scripts; the rest open. Most tabs photographed at phone, upright and desktop sizes; the first tab and both new tabs again on beta at phone and desktop.
- ESA still hasn't said how Solar Orbiter's Venus flyby went.
- Writer: `quebec.py` in `C:/TEMP/AstroLAB-card-work` (the readings are made by `qc89/boulder.py`). Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike looks at 1989, then the Halloween storms of 2003. Leads are in docs/HANDOFF.md.

### The Halloween storms card is on beta (December 25, 2026)
- `/concepts/card?id=storm-2003`: 9 story steps from the 1% forecast of October 18, 2003 to Voyager 2 in April 2004, 6 steps of how it hits, 8 fields of science, 4 unknowns, 5 places to go, 10 pictures, 2 new drawings.
- Tab "Alaska and Virginia": two US observatories, minute by minute, over eleven days. Alaska swung 31%, Virginia 4%. By Halloween night it was over, and the biggest flare ever measured left no mark.
- Mike on the Quebec card: "Yes it is good".
- Left off because we couldn't read it: a 2026 study comparing 2003 with May 2024, and Malmö's museum.
- Checked: lint, tests and the card checker pass, all 56 of the card's links opened, every quote was found on its saved page. Every tab photographed at phone, upright and desktop sizes, then the main ones again on beta.
- ESA still hasn't said how Solar Orbiter's Venus flyby went.
- Writer: `halloween.py` in `C:/TEMP/AstroLAB-card-work` (the readings are `hw03/needles.py`). Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike looks at the card, then the 2012 storm that missed. Leads are in docs/HANDOFF.md.

### The storm that missed is on beta (December 25, 2026)
- `/concepts/card?id=storm-2012`: 8 story steps, 5 steps of how it got so strong, 8 fields of science, 4 unknowns, 5 places to go, 10 pictures, 3 new drawings.
- Its point: the same spots had already hit us ten days earlier, NOAA's report for the day begins "Solar activity was low", and "twice as bad as Quebec" is only the worst case.
- Tab "The storm, minute by minute": the magnetism the STEREO-A spacecraft measured. It pointed north first, then south for 23 hours without a break.
- Mike on the Halloween card: "ok".
- **New standing rule from Mike:** pages Claude can't open are Mike's to look up. It's in HANDOFF.md and CARD-RECIPE.md. Seven links from the famous storms added to the list, then 14 more from a sweep of all earlier cards and notes; 60 waiting.
- 2024 XA1 corrected on beta: its 2026 spin study opened this time. It says "a coherent fragment or a cohesive aggregate", not surely one solid rock.
- Read only in summary: Baker's 2013 study, and the ones on radiation, odds and ozone. The card says so.
- Checked: lint, tests and the card checker pass, every quote was found on its saved page, this card's links all open (two slow NOAA ones by hand). The link check over all cards found no 404s: what didn't open refuses scripts, was busy, or (two or so) never answered. Every tab photographed locally at three sizes; the first tab and the chart again on beta at phone and desktop.
- ESA still hasn't said how Solar Orbiter's Venus flyby went.
- Writer: `missed.py` in `C:/TEMP/AstroLAB-card-work` (the readings are `ms12/stereo.py`). Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike looks at the card, then the Starlink loss of 2022. Leads are in docs/HANDOFF.md.

### The Starlink loss is on beta (December 25, 2026)
- `/concepts/card?id=storm-2022`: 9 story steps, 6 steps of how air pulls one down, 7 fields of science, 4 unknowns, 5 places to go, 10 pictures, 4 new drawings.
- Its point: the storm was ordinary. By our count one day in eight since 1932 was as stormy at its worst, about 44 days a year. One study says the storm alone wasn't to blame.
- New tab "49 satellites": tap a day and watch them go, or tap a satellite for its story. Nine of the 49 were still up on December 24, 2026.
- Mike on the 2012 card: "ok".
- Lookup list: 3 added (the Los Angeles museum, a 2022 study, Spaceflight Now), 63 waiting. No notes from Mike yet.
- Read only in summary or by word search: the 523-satellite study and the May 2024 one.
- Checked: lint, tests and the card checker pass, and all 45 of the card's links opened. Every tab photographed locally at three sizes; the first tab and the new one again on beta at phone and desktop.
- ESA still hasn't said how Solar Orbiter's Venus flyby went.
- Writer: `starlink.py` in `C:/TEMP/AstroLAB-card-work` (the satellites are `st22/fleet.py`). Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike looks at the card, then the Mother's Day storm of 2024. Leads are in docs/HANDOFF.md.

### The Mother's Day storm of 2024 is on beta, and the rework pages are on Tailscale (December 25, 2026)
- `/concepts/card?id=storm-2024`: 10 story steps, 6 steps of why it was so strong, 8 fields of science, 4 unknowns, 5 places to go, 10 pictures, 2 new drawings. **All 14 Sun cards are now built.**
- Its point: people saw it. By our count May 11, 2024 is the second stormiest day since 1932, and farmers were the ones caught out.
- New tab "Who saw it": 618 sightings from an open survey, hour by hour on a map, and eyes against cameras. 544 of 618 saw pink or purple by eye.
- Mike on the Starlink card: "ok".
- Mike asked for "this revMp project update page" on Tailscale instead of local. Taken to mean the rework checklist, the lookup list, or both, so both are up: port 8447 on OEMMEO's Tailscale name and `/lookups` there. Tailnet only, read only. Needs OEMMEO awake. Tailscale's own folder sharing needs an administrator, so a tiny Node server does it, kept alive by the scheduled task "AstroLAB rework pages".
- Lookup list: 3 added (how rare the storm was, Hanle, India travel advice), 66 waiting. No notes from Mike yet.
- Read only by word search or in part: most of the long studies. Lockwood's was read on NERC's copy, because the journal refuses scripts.
- Checked: lint, tests and the card checker pass, every quote was found on its saved page, and all of the card's links opened except the journal page above. Every tab photographed locally at three sizes; four views again on beta at phone and desktop.
- Starlink 3401 is still up (about 144 miles, December 24). ESA still hasn't said how Solar Orbiter's Venus flyby went.
- Writer: `mothersday.py` in `C:/TEMP/AstroLAB-card-work` (the map data is `gn24/seen.py`). Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike looks at the card, then the section's own page. The plan is in docs/HANDOFF.md.

### Three looks for the Sun & Space Weather page (December 25, 2026)
- On beta at `/concepts/sun-look?look=1`, `2` and `3`: like Impacts, today's Sun filling the screen, and the trip from the Sun to Earth. Live readings in all three. "Right now" and "Cards" work; the other three tabs wait for Mike's pick.
- Mike on the Mother's Day card: "ok". That makes all 14 seen.
- The reading "The best chance in the next day" is now "Best chance for northern lights, next 24 hours", on the auroras card too.
- Checked: lint and tests pass. Photographed at phone, upright tablet and desktop, locally and on beta.
- No lookup notes from Mike yet (66 waiting). ESA still silent on Solar Orbiter's flyby. Starlink 3401 still up, about 142 miles.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike picks a look, then the whole page gets built.

### The Sun & Space Weather page, and an Approve button (December 25, 2026)
- Mike: keep going with auto approval to the next step, and "I'll approve from the page updates". The rules for that are in HANDOFF.md, "How the work runs now".
- `/concepts/sun-cards` on beta: all five tabs. Claude picked the look: today's Sun on top, the trip from the Sun to Earth inside "Right now".
- `/concepts/progress` has Approve and a feedback box on every finished card and page. Saved by `/api/review` in beta's own bucket; reading and writing both need the Cloudflare sign-in, and only a person can write.
- Checked: lint, 24 tests (6 new, for the approval box), security tests and the card checker pass. Photographed at phone, upright and desktop. On beta: the machine token was refused when it tried to approve, and a signed-out visitor is sent to sign in.
- Not checked: a real approval by a signed-in person. Only Mike can do that one.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike's answers, then The Record.

### The Record, the new home page, is on beta (December 25, 2026)
- `/concepts/record`: a lead picked by rule, nine live readings, headlines, launches, a five-week calendar, the Sun today, asteroids passing, and anniversaries and daily picks from the 95 finished cards. One full page, no tabs. The choices and reasons are in HANDOFF.md.
- `tools/cards/record.mjs` makes the front page's small copy of the cards. The card checker fails if it's out of date.
- The checklist can now hold a page that has no cards of its own. "AstroLAB" on the finished pages leads to The Record.
- Checked: lint, tests and the card checker pass. Photographed at phone, upright tablet and desktop, locally and on beta: no sideways scroll, no small targets, no script errors. Also tried with a saved place, with every outside service down, and with each of the other six leads.
- Not checked: a real approval (only Mike's sign-in can), other browsers than Chrome, and the card links one by one (they come from cards already checked).
- Found on the way: today's live home page can show an event a day late for US readers, because it takes In-The-Sky's universal-time date as it stands. Fixed in the new page only.
- No feedback, approvals or lookup notes from Mike yet (66 waiting).
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Planets, the Moon and Our Place in Space: the card list, then Mars as the sample.

### Mars, the first planet card, is on beta (December 25, 2026)
- `/concepts/card?id=mars`: 24 pictures, a live panel, a globe of Mars to turn and tap, 14 years of Curiosity's weather, and a "When to look" slider for the next good times. Waiting for Mike's Approve on the checklist.
- The card list for the section is settled: 33 cards in one file, `planet-cards.json`. The choices and reasons are in HANDOFF.md.
- Checked: lint, 24 tests and the card checker pass. All 119 outside links opened. Mars's facing side and day count match NASA's. Photographed at phone, upright tablet and desktop, locally and in part on beta: no sideways scroll, no small targets. A tap on a weather button before the readings loaded was ignored; fixed.
- Not checked: other browsers than Chrome, a real phone, and a real approval on Mars (only Mike can do that).
- Mike approved the Sun card, the Sun page and The Record on the checklist. No feedback, no lookup notes (67 links waiting, 1 new for Mars).
- Looked up again: no word yet on Solar Orbiter's Venus flyby. Starlink 3401 was still being tracked early on December 25.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: the Moon card.

### The Moon card is on beta (December 25, 2026)
- `/concepts/card?id=moon`: 26 pictures, the Moon as it's lit right now, a globe with 28 places, eight years of Apollo moonquakes counted from NASA's open list, and a slider through the next 30 days. Waiting for Mike's Approve on the checklist.
- The checklist now counts cards by their kind, so the Moon isn't counted under Planets. The Mars and Sun cards link to the Moon. Moon headlines on The Record lead to it.
- Checked: lint, tests and the card checker pass. All 139 outside links opened. Quotes found on their pages. The Moon's tilt, light and distance match JPL's numbers for all of 2027. Every tab photographed at phone, upright tablet and desktop: no sideways scroll, no broken pictures. Checked again on beta.
- Not checked: other browsers than Chrome, a real phone, the saved-place rising time against another source, and a real approval (only Mike can do that).
- No feedback or lookup notes from Mike. Five pages refused or didn't answer; nothing on the card rests on them. They're in HANDOFF.md to try once more.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: the 14 Moon features, Tycho first.

### Tycho is on beta, the first of 14 Moon features (December 25, 2026)
- `/concepts/card?id=moon-tycho`: 8 pictures, its next good nights to look, a globe that opens close up, and links both ways with the Moon card. Waiting for Mike's Approve on the checklist.
- The good nights and the links are shared code. The other 13 cards only fill in fields; HANDOFF.md says which.
- The story that Tycho came from the Baptistina asteroid family is "not proven": the 2011 study that seemed to rule it out was widened a year later.
- Checked: lint, tests, card checker; 48 links on the card (four journal pages refuse scripts, so we used their published summaries); the Sun's height over Tycho against JPL for 61 days (within 0.05 degree) and the good hours for four cities (within 0.1 hour); photos at three sizes, here and on beta.
- Not checked: other browsers than Chrome, a real phone, the "Use my location" button.
- Fixed on the way: the "Your place" box filled the whole screen, unstyled, on every card.
- Two pages added to Mike's lookup list (69 now).
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Copernicus, Mare Imbrium and the Sea of Tranquility.

### Three more Moon cards, and the menu that ran off the page (December 25, 2026)
- Mike's note: the row of tabs runs off the page. Measured: it did on all 44 finished pages that had one (42 cards, Impacts, the Sun page). It wraps onto more rows now, and on phones a small bar takes you back up to it. Checked at 14 widths from 320 to 1920: all fit. His three notes are answered on the checklist.
- Mike approved Tycho, so the model for the Moon features stands.
- On beta, waiting for Approve: Copernicus, Mare Imbrium and the Sea of Tranquility (`/concepts/card?id=moon-copernicus`, `moon-imbrium`, `moon-tranquility`).
- New shared piece for seas: a ring on the globe, and good nights that follow the shadow line across the sea. Checked against JPL for two months and four cities; Tycho's nights didn't change.
- Checked: lint, tests, card checker, 117 links (two journal pages refuse scripts), quotes and numbers against their pages, every tab photographed at three sizes, then again on beta.
- Not checked: other browsers than Chrome, a real phone.
- Three pages added to Mike's lookup list (72 now). Code is on branch `sketches`, committed, not pushed.
- Pick up next: the Apennine Mountains, Aristarchus and Plato.

### Back to working together; three more Moon cards; a menu to pick (December 25, 2026, evening)
- Mike stopped the automatic run. The scheduled check is deleted and the helper was stopped partway; the rest was done in the chat.
- On beta, waiting for Mike: the Apennine Mountains, Aristarchus and Plato (`/concepts/card?id=moon-apennines`, `moon-aristarchus`, `moon-plato`). Mike has approved Mars, the Moon and the first four features.
- Mike's note: a card feels like a hole with no way out. Three working menu mockups are on beta: add `&menu=1`, `2` or `3` to a Moon card's address.
- Checked: lint, 24 tests, card checker, 113 links (four journal pages refuse scripts), quotes and the main numbers against their pages, phone photos of every tab, the menu with a real mouse, keys and scrolling.
- Not checked: other browsers than Chrome, a real phone.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike's menu pick, then Clavius, Mare Crisium and Theophilus.

### The site menu is built (December 25, 2026, evening)
- Mike picked mockup 3, the hover menu, and said the Apennine Mountains, Aristarchus and Plato cards look good.
- It's on every new page on beta. The first menu changes with the page, the other three stay the same, phones get one Menu button. The mockups are gone, and so is The Record's row of section links, which the menu replaces.
- Checked: lint, 24 tests, card checker, the menu with a real mouse, taps and keys, and its fit on 14 kinds of page at nine sizes. Not checked: a real phone, other browsers than Chrome.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: how the menu feels to Mike, then Clavius, Mare Crisium and Theophilus.

### Clavius, Mare Crisium and Theophilus (December 25, 2026, night)
- Mike likes the finished menu, and asked for these three cards. They're on beta, waiting for a look. Ten of the 14 Moon features are done.
- Checked: lint, tests, card checker, links (some journal pages refuse scripts), quotes against their pages, every tab photographed at three sizes, the globes on a phone size, then again on beta. The good nights agree with NASA's numbers for two months and four cities, to within about an hour for Crisium.
- Caught by looking: the Crisium line said three spacecraft were lost (it's two), and an Apollo 16 caption named a crater the photo doesn't clearly show.
- Not checked: a real phone, other browsers than Chrome. Four studies are known only secondhand or by summary; the cards say so for most, and all four are on Mike's lookup list (77 now).
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Sea of Serenity, Bay of Rainbows, Kepler, Ocean of Storms.

### The last four Moon features (December 25, 2026, late)
- Mike said the Clavius, Crisium and Theophilus cards look good. The Sea of Serenity, Bay of Rainbows, Kepler and the Ocean of Storms are now on beta, waiting for a look. All 14 Moon features are written.
- Checked: lint, tests, card checker, links, every tab at three sizes, the tab bars at 14 sizes, the menu, each globe on its own, then again on beta. The good nights agree with NASA's numbers for two months and four cities.
- Caught by looking: a photo captioned as a view from above that was really taken on the ground, a portrait cropped to no head, green beads drawn for orange ones.
- Not checked: a real phone, other browsers than Chrome. Four studies were read by summary only and are on Mike's lookup list (81 now).
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Venus, if Mike agrees.

### Venus (December 25, 2026, evening)
- Mike said the last four Moon cards look great, and chose both own tabs for Venus: the ride down through the air first, then the 85,000 volcanoes.
- The Venus card is on beta with the ride down. The volcano tab waits for a file Mike has to download (YOUR-TURN.md).
- Checked: lint, tests, card checker, 94 links (one journal link refuses scripts), every tab at three sizes, tab bar at four, the ride-down controls pressed at phone size, then beta. Venus's position agrees with NASA's on four dates.
- Caught by looking: ride-down text squeezed into a thin column on phones; two tabs that disagreed on "half lit"; a museum photo without its photographer's name.
- Not checked: a real phone, other browsers than Chrome.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike's look at Venus, then the volcano tab or Jupiter.

### Venus: the volcano tab (December 25, 2026, evening)
- Mike said Venus looks good and downloaded the volcano list. All 85,021 are now on a globe you can turn, by size, with a count around any spot you tap. On beta, waiting for a look.
- What the count shows: 95 volcanoes wider than 100 miles but only 47 from 25 to 100; half of them on about 15% of the ground; the high ground nearly bare.
- Checked: lint, tests, card checker, 97 links (one refuses scripts), every spot and size pressed at phone size, all tabs at three sizes, then beta. Mike's download was copied, not moved.
- Not checked: a real phone, other browsers than Chrome.
- Pick up next: Mike's look at the volcano tab, then Jupiter, starting with which own tab it gets.

### Jupiter, with Galileo's notebook (December 25, 2026, night)
- Mike wants all four of the tabs offered for Jupiter. The card and the first one, Galileo's 64 drawings of 1610 against the real sky, are on beta, waiting for a look.
- What the count shows: 191 dots, only one on the wrong side; 65 times a moon is missing, and 38 of those were lost in Jupiter's glare.
- Checked: lint, tests, card checker, 75 links, quotes, every tab at three sizes, tab bar at four, every notebook control pressed at phone size, then beta. The moons agree with JPL's numbers all through 2027.
- Caught by looking: Mars-red disks on Jupiter's "When to look", and "before dawn" when it was up most of the night. The wording fix also applies to Mars.
- Not checked: a real phone, other browsers than Chrome.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike's look at Jupiter, then the shrinking spot, the ride down, and the things that hit it.

### Jupiter: the shrinking spot (December 25, 2026, night)
- Mike said the Jupiter card and Galileo's notebook look good. The second of its four own tabs is on beta, waiting for a look: all 103 photo measurements of the Great Red Spot beside Earth, and a line you draw to see when it becomes a circle.
- What the numbers show: hardly any change from 1879 to 1930, then a big drop; four fifths of the area gone; every line we tried says a circle between 2042 and 2051.
- Checked: lint, tests, card checker, 76 links, every control pressed at three sizes, then beta. Not checked: a real phone, other browsers than Chrome.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike's look at the spot, then the ride down with no ground, then the things that hit Jupiter.

### Jupiter: the ride down (December 25, 2026, night)
- Mike said the shrinking spot is "pretty cool - ok". The third of Jupiter's four own tabs is on beta, waiting for a look: fall with the Galileo probe on its own readings, then step back to see how shallow 93 miles is.
- What the numbers show: 70 degrees about 40 miles down, at six times our air pressure; at the end the air pressed 22 times as hard as ours but was only about a sixth heavier; the trip was a fifth of one percent of the way to the middle.
- Caught against the sources: a first draft said nothing has gone in since, but the ship Galileo itself did in 2003. Pressure is called "How hard the air presses" here, not "Weight of the air", because this air is light.
- The ride-down script now serves Venus and Jupiter; Venus was pressed and photographed again and is unchanged.
- Checked: lint, tests, card checker, 81 links, every control pressed at three sizes, then beta. Not checked: a real phone, other browsers than Chrome.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike's look at the ride, then the things that hit Jupiter.

### Jupiter: what hits it (December 25, 2026, night)
- Mike said ok to the ride down. The fourth and last of Jupiter's own tabs is on beta, waiting for a look: the week in July 1994 when a comet fell in, piece by piece, on a turning Jupiter, and 12 entries for the other hits people have caught.
- What the numbers show: all 20 pieces landed just out of our sight and turned into view 8 to 20 minutes later; two of them hit about 500 miles apart, four days between them.
- Checked: our Jupiter against JPL for that week (within 0.14 degrees) and against the study for all 20 pieces (within 0.6); lint, tests, card checker, 87 links, every control pressed at three sizes, then beta. Not checked: a real phone, other browsers than Chrome.
- Left out: how much energy the comet released. Two sources differ wildly.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike's look at this tab, then Saturn, starting with which own tab it gets.

### Saturn: the card and the vanishing rings (December 25, 2026, night)
- Mike said OK to Jupiter's last tab, so Jupiter is done. For Saturn's own tabs Mike picked "a mix": the vanishing rings, a walk across the rings, the 293 moons, in that order.
- On beta, waiting for a look: Saturn's card with the first one. It shows how far open the rings were on any date from 1610 to 2047, beside what Galileo, Huygens and others drew.
- What the numbers show: Galileo's rings of December 1612 weren't edge-on to us; the Sun was level with them. 30 vanishing seasons from 1612 to 2039, 13 of them single, and Saturn was lost near the Sun in 11 of those 13. Next good one: April 1, 2039.
- Checked: our angles against JPL's from 1749 on (within 0.0014 degrees), the 2025 to 2039 dates against Abrams Planetarium; lint, tests, card checker, 81 links, every control on the new tab at three sizes, every other tab at phone and desktop size, then beta. Not checked: a real phone, other browsers than Chrome.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike's look at Saturn, then the walk across the rings.

### Saturn: a walk across the rings (December 25, 2026, late night)

- Mike on Saturn and the vanishing rings: "it looks great".
- On beta, waiting for a look: the second own tab. You walk outward under the rings while a star dims and brightens overhead, from Cassini's readings of April 10, 2008 (one every six miles). 13 stops.
- What the numbers show: 306 ups and downs of 10 parts in 100 or more; the Cassini Division lets through as much light (89 in 100) as the part of the C ring we walked; the B ring averages 13 in 100. On foot, 467 days.
- Limits, said on the page: one track of 275, it starts partway into the C ring, and 205 miles of the A ring have no reading.
- Checked: lint, tests, card checker, links, 14 page sizes, every control at three sizes, then beta. Not checked: a real phone, other browsers.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike's look at the walk, then the 293 moons.

### Saturn: 293 moons (December 25, 2026, late night)

- Mike on the walk across the rings: "it looks good - continue".
- On beta, waiting for a look: Saturn's third and last own tab. Every known moon moving on its own path, with a slider from 1655 (1 moon) to 2026 (293). Tap a dot for who found it and when.
- The slider uses the year a moon was announced, not JPL's year of the picture. The totals match the known ones: 62, 82, 83, 146, 274, 293.
- What the list shows: 210 of 292 go backward; nothing between 2.2 and about 7 million miles; no far path tilted 51 to 136 degrees; 21 of the 128 moons of 2025 sit in pictures from 2004 to 2007.
- Limits, said on the page: S/2009 S1 has no path in the list, so 292 are drawn. 11 of 105 new paths differ between JPL and the Minor Planet Center, S/2023 S38 badly.
- Checked: lint, tests, card checker, links, 14 page sizes, every control at three sizes, then beta. Not checked: a real phone, other browsers.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike's look at the moons, then Mercury, starting with which own tab it gets.

### Mercury, with "Outwalk the sunset" (December 25, 2026, late night)

- Mike picked the mix of own tabs: "i like your idea - do the mix". The card and the first tab are on beta, waiting for a look.
- The tab: one Mercury day from four spots, then a walk that tries to stay ahead of the dark. Our own sum, within 0.11 degrees of JPL for all of 2026.
- What it shows: the well-known "double sunrise" is only ever the Sun's edge, in strips about 29 miles wide at the equator. At 3 mph you need about 18 hours a day at the equator to keep up, 5 near the pole.
- Fixed on every planet card: light time could read "11 minutes 60 seconds".
- Checked: lint, tests, card checker, links, 14 page sizes, every control at three sizes, then beta. Not checked: a real phone, other browsers.
- Mike's PC gave a heat warning during the work; jobs run lighter since.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike's look, then "The planet that wasn't there".


### Mercury, "The planet that wasn't there" (December 25, 2026, late night)

- Mike on the card and "Outwalk the sunset": "looks good".
- The new tab is on beta: build the hidden planet Vulcan (distance and size) until its pull comes to 43, then judge three cases: the doctor's dot of 1859, the eclipse of 1878, and Einstein's sum of 1915.
- Our own sums: any planet from 4 to 26 million miles out that fits would shine at least 60 times brighter than Theta Cancri. Le Verrier's Vulcan would have crossed the Sun about 73 times from 1859 to 1908. One as dim as Watson's would be about 150 miles wide, and it would take about 24,000 of them.
- Checked: lint, tests, card checker, links, 14 page sizes, every control at three sizes, then beta. Not checked: a real phone, other browsers.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike's look, then "The long way to Mercury".


### Mercury, "The long way to Mercury" (December 25, 2026, late night)

- Mike on "The planet that wasn't there": "its good".
- The new tab is on beta: try to go straight to Mercury and fail to stop, then follow the real routes of MESSENGER and BepiColombo from JPL, pass by pass.
- From JPL's data: BepiColombo went past Mercury at 14,800 mph the first time and 4,200 the sixth. MESSENGER flew 4.9 billion miles in 15 trips around the Sun, BepiColombo 6.3 billion in 22. Our own sum: going straight, 87 percent of the craft would have to be fuel to stop.
- Checked: lint, tests, card checker, links, 14 page sizes, every control at three sizes, then beta. Not checked: a real phone, other browsers.
- Code is on branch `sketches`, committed, not pushed.
- Pick up next: Mike's look, then Uranus, starting with which own tab it gets.

**December 26, 2026: Uranus.** The card and its first own tab, "The planet everyone missed", are on beta (`sketches` `588a684`, not
pushed). Our own find: Uranus was back within 26 arcseconds of Flamsteed's 1690 "star" on December 19, 2026. Next: Mike's word, then
"42 years of day", then "One afternoon in 1986".

**December 26, 2026, later.** Mike on the first tab: "ready to go next". "42 years of day" is on beta (`sketches` `6ad9e7b`, not pushed).
Next: his word, then "One afternoon in 1986".

**December 26, 2026, third session.** Mike on "42 years of day": "OK". The last Uranus tab, "One afternoon in 1986", is on beta
(`sketches` `bd29656`, not pushed): January 24, 1986, from Voyager 2's seat, with all 81 pictures on NASA's list and maps of what stayed
dark. Our own finds: the closest Miranda pictures reached Earth over 29 hours late, and only 21 of 80 pictures came straight home.
Checked: lint, tests, card checker, every link, menu widths, every control at three sizes, beta. Not checked: a real phone, other browsers.
Mike: "looks good". Uranus is done. Next: Neptune.

**December 26, 2026, fourth session.** The Neptune card is on beta (`sketches` `2fb1e12`, not pushed), with 24 pictures and links both
ways with Uranus. On every planet card, light time now shows hours and big distances have commas. Neptune's brightness formula was
0.13 too faint against JPL and is fixed on the branch. Checked: lint, tests, card checker, links, menu widths, every tab at three
sizes, beta. Not checked: a real phone, other browsers. Next: Mike's look, and which of the four offered tabs he wants.

**December 26, 2026, fifth session.** Mike OK'd the Neptune card ("yes continue") and its tabs in this order: the night it was found,
Triton, Voyager's day. The first is on beta (`sketches`, not pushed): the Berlin sky beside the real 1845 chart, five people who saw Neptune
and missed it, and how long Le Verrier's prediction stayed good. Reading the 1846 reports fixed two lines on the card: Challis saw it on
August 4 and 12, and the search took an evening, not under an hour. Next: Mike's look, then Triton.

**December 26, 2026, sixth session.** Mike: "looking good" on the night it was found. Triton's tab, "The moon that goes backward", is on
beta (`sketches` `193ad63`, not pushed): its lap against the other moons, the third nobody has seen and when sunlight reaches it, and two very
different dates for its end. Our own find: 81 percent of the unseen part is in sunlight now. Checked: lint, tests, card checker, links,
every tab and control at three sizes, JPL's places, beta. Not checked: a real phone, other browsers. Next: Mike's look, then Voyager's day.

**December 26, 2026, seventh session.** Mike: "looks good" on Triton. Neptune's last tab, "One night in 1989", is on beta (`sketches`
`75f07dd`, not pushed): Voyager 2's flyby with all 212 raw pictures as taken and as they reached Earth, the sky around it, Triton and the
path. Our own find: 25 times on NASA's list are wrong, by up to 89 minutes; the spacecraft's clock count on the same list gives the right
ones. Checked: lint, tests, card checker, links, menu widths, every control at three sizes, JPL's places, beta. Not checked: a real phone,
other browsers. Next: Mike's look, then Earth (short).

**December 26, 2026, eighth session.** Mike: "good stuff" on Neptune's last tab, so Neptune is done. Earth's card, a short one, is on beta
(`sketches` `56b54ad`, not pushed): a live globe with day, night and city lights right now, how we found out what Earth is, and a globe you
can see by day, without water or at night. Checked: lint, tests, card checker, links, menu widths, every tab at three sizes, JPL's
distance and Sun position, beta. Not checked: a real phone, other browsers. Next: Mike's look, then the ten stops of Our Place.

**December 26, 2026, ninth session.** Mike: Earth's card "looks good", and it gets all four tabs. The first, "Seen from out there", is on beta
(`sketches`, not pushed): Earth live from the Moon, Mars, Jupiter, Saturn and Voyager 1, and six real pictures that turn the view to their
moment. New rule from Mike: always give the words for the next chat, in a copy box. Checked: JPL (40 looks), NASA's captions, lint, tests,
card checker, 116 links, menu widths, every control at three sizes, beta. Not checked: a real phone, other browsers. Next: Mike's look,
then all 4.5 billion years on one slider.

**December 26, 2026, tenth session.** Mike: Earth's first tab is "very good". The second, "4.5 billion years", is on beta (`sketches`, not
pushed): one drawn shore through 22 stages, with the Moon's size and the length of the day from the AstroGeo22 table, the Sun's strength,
the air, who's alive, how sure each part is, six things you can still see, and all of it as one calendar year. The press script caught a stage with no
drawing and a slider that skipped the last two stages; both fixed. Checked: lint, tests, card checker, 159 links, menu widths, every control
at three sizes, beta. Not checked: a real phone, other browsers. Next: Mike's look, then where the continents were.

**December 26, 2026, eleventh session.** Mike: "4.5 billion years" is "ok". Earth's third tab, "Where the continents were", is on beta (`sketches`,
not pushed): a globe for every 5 million years back to 540, from Scotese and Wright's open maps, and any town or tapped spot that rides along
on its plate, with a second team's answer beside it, 15 stages and 6 clues with pictures. Our own count: the two teams differ by 250 to 400
miles for the last 450 million years, and about 1,600 at 540. Checked: our sums against the GPlates service, the maps against rocks of known
kind, lint, tests, card checker, all links, menu widths, every control at three sizes, beta. Not checked: a real phone, other browsers.
Next: Mike's look, then earthquakes right now (the browser will contact the USGS, so `privacy.html` and CLAUDE.md change with it).

**December 26, 2026, twelfth session.** Mike: "Where the continents were" is "ok". Earth's fourth and last tab, "Earthquakes right now", is on
beta (`sketches` `9a57f0b`, not pushed): the USGS's live list on a globe, any quake's waves followed through the Earth to your town, nine famous
quakes, and a test of the old beliefs about season, hour and Moon. Decision: the list comes through our own `/api/quakes`, so the USGS never
sees a reader and no new outside address is needed. Our own count: 87,864 quakes since 1973 keep no calendar worth the name; March stands out
only because of Japan in 2011. Catalog address: `https://earthquake.usgs.gov/fdsnws/event/1/query?format=csv&eventtype=earthquake&orderby=time-asc&starttime=...&endtime=...&minmagnitude=5`
(at most 20,000 rows a request, so about seven years at a time). Checked: wave times against published ones, lint, tests, card checker, links,
menu widths, every control at three sizes, the USGS being down, beta. Not checked: a real phone, other browsers. Next: Mike's look, then Our Place.

**December 26, 2026, thirteenth session.** Mike: "Earthquakes right now" is "good and ok", so Earth is done. Our Place in Space has begun: the ten
cards are laid out in HANDOFF.md, and the first, the asteroid belt, is on beta (`sketches` `96ec92b`, not pushed). Own tabs: a ride with
NASA's Psyche past every known asteroid, all 1.5 million counted since 1801, and the hunt for Ceres after it was lost. Our own counts: the
closest well-tracked asteroid passes the ship at 62,372 miles (May 9, 2028), and six come nearer than our Moon is to us. Checked: distances
against JPL, lint, tests, card checker, links, menu widths, every control at three sizes, beta. Not checked: a real phone, other browsers.
Next: Mike's look, then the giant planets.

**December 26, 2026, fourteenth session.** Mike: the asteroid belt is "ok". The second stop of Our Place, the giant planets, is on beta (`sketches`
`704b514`, not pushed). Own tabs: the distance between any two in any year, Voyager 2's 1977 route launched in any year, and 24 histories of the
giants we worked out ourselves. Our own counts: this route works only in mid-1977 out of almost 900 years; rolls that start with four giants
never kept four (0 of 8), and 7 of 16 that start with five ended with four. A hundred rolls were planned, but Mike's PC ran hot, so we stopped
at 24, one at a time with rests. Also fixed: the asteroid belt's moving map kept drawing out of sight; now it rests, and every new moving part
is timed on an imitated slow computer (in CARD-RECIPE.md). Checked: distances against JPL, lint, tests, card checker, links, menu widths, every
control at three sizes, beta. Not checked: a real phone, a real old computer, other browsers. Next: Mike's look, then the Kuiper Belt and Pluto.

**December 26, 2026, fifteenth session.** Mike: the giant planets card "looks good". The third stop of Our Place, the Kuiper Belt and Pluto, is on
beta (`sketches` `a0f4908`, not pushed). Own tabs: Clyde Tombaugh's two real plates to blink until you find Pluto, New Horizons past Pluto and
Arrokoth minute by minute, and a map that fills up year by year since 1930, with four rules for what counts as a planet. Plus Pluto and Charon
to turn. Our own counts from JPL's list: 9,281 worlds known beyond Neptune, a third of them from pictures taken in 2025 and 2026. Checked:
Pluto's hop and the flyby distances against JPL, lint, tests, card checker, links, menu widths, every control at three sizes, an imitated slow
computer, beta. Not checked: a real phone, a real old computer, other browsers. Next: Mike's look, then interstellar space and the Voyagers.

**December 26, 2026, sixteenth session.** Mike: the Kuiper Belt and Pluto card is "OK". The fourth stop of Our Place, interstellar space and the
Voyagers, is on beta (`sketches` `99bec96`, not pushed). Own tabs: decide when each ship is out from NASA's real daily readings, then hear the gas
between the stars, which we made from the ship's raw recordings; a map of the five ships leaving, 1977 to 2030; and "Call Voyager", which shows
when a hello sent now would land and when an answer could come. Checked: the tone's dates and pitch against NASA's, the light-day date against
JPL, quotes, lint, tests, card checker, links, menu widths, every control at three sizes, an imitated slow computer, beta. Not checked: a real
phone, real ears on the sounds, a real old computer, other browsers. Next: Mike's look, then the Oort Cloud.

**December 26, 2026, seventeenth session.** Mike: the interstellar space card is "OK". The fifth stop of Our Place, the Oort Cloud, is on beta
(branch `sketches`, not pushed). Own tabs: 369 real comets that pile up in one place once the planets' pull is taken away, which is how Jan
Oort knew; a comet you let go and watch fall for up to five million years; and the star blamed in June 2026 for shaking the cloud, which new
measurements from December 2026 don't confirm. Also: the Voyager tabs' slow-computer check was done wrong last time; done again, they pass.
Checked: counts against the catalog, some paths against JPL, quotes, lint, tests, card checker, links, every control at three sizes, an imitated
slow computer, beta. Not checked: a real phone, a real old computer, other browsers. Next: Mike's look, then the nearest stars.

**December 26, 2026, eighteenth session.** Mike: the Oort Cloud card is "OK". The sixth stop of Our Place, the nearest stars, is on beta
(`sketches` `d68ef20`, not pushed). Own tabs: a map to turn with all 94 known star systems within 20 light-years; who is the closest star at
any time in 180,000 years; and two real photo pairs, from Earth and New Horizons, where you find the star that hops. Our own sums: not one of
the 94 has the Sun as its closest neighbor, and a dim star called LHS 288 seems to have been the closest about 27,500 years ago (we found no one
else saying it). Checked: seven star passes against published ones, quotes, lint, tests, card checker, links, controls at three sizes, an
imitated slow computer, beta. Not checked: a real phone, a real old computer, other browsers. Next: Mike's look, then the Milky Way.

**December 26, 2026, nineteenth session.** Mike: the nearest stars card is "OK". The seventh stop of Our Place, the Milky Way, is on beta
(`sketches` `fc1f79e`, not pushed). Own tabs: count real stars through William Herschel's telescope and get the wrong map of 1785, then see
why in infrared; tap the middle of the star clusters, as Harlow Shapley did in 1918; and lay NASA's famous painting over what has really been
measured, then tip the galaxy on its side and see that it's bent. Our own sums: 151 stars toward the center against 67 the other way in ordinary
light, but 6,919 against 44 in infrared; and only 31 percent of the far half of the galaxy has anything measured in it on our map. Checked: the
bend against the 2019 study, Herschel's formula against Herschel's own number, quotes, lint, tests, card checker, links, menu widths, every
control at three sizes, an imitated slow computer, beta. Not checked: a real phone, a real old computer, other browsers. Next: Mike's look, then
Andromeda and the Local Group.

**December 26, 2026, twentieth session.** Mike: the Milky Way card "looks good everywhere". The eighth stop of Our Place, Andromeda and the Local
Group, is on beta (`sketches` `05cb8b1`), with three tabs of its own: "Will it hit?" (our own four-galaxy sum, checked against the 2025 study's four
published odds, run with five teams' measurements), "The star that settled it" (Gaia's 38 real readings of Hubble's 1923 star) and "The neighborhood"
(114 galaxies, filling up by the year they were found). The heart of it is this month's argument over Andromeda's sideways motion, which isn't settled.
Next: Mike's look, then Laniakea and the cosmic web.

**December 26, 2026, twenty-first session.** Mike: the Andromeda card is "OK". The ninth stop of Our Place, Laniakea and the cosmic web, is on beta
(`sketches` `3509938`, not pushed). Own tabs: "Follow the flow" (drop a galaxy on the team's own two maps; on one we end in Laniakea, on the other at
Shapley), "The stick man" (the 1986 strip of sky that showed the universe looks like soap suds) and "What's pulling us?" (add up the light of
42,379 galaxies and see where it points). Whether the Great Attractor is real is still argued, and the card says so. Caught at the end: the
observatory's page has the Vela Supercluster ten times too light; the card uses the study. Checked: our sums against the published ones, quotes, lint,
tests, card checker, links, every control at three sizes, an imitated slow computer, that the maps stop when done, beta. Not checked: a real phone, a
real old computer, other browsers. Next: Mike's look, then the observable universe.

**December 26, 2026, twenty-second session.** Mike: the Laniakea card is "OK". The tenth and last stop of Our Place, the observable universe, is on
beta (`sketches` `cf2c728`, not pushed). Own tabs: "The light that lost ground" (light that starts toward us and gets farther away first), "Turn up the
contrast" (the real map of the Big Bang's glow), "Run it backward" (Hubble's 24 dots, then today's exploding stars) and "The whole walk" (all ten stops
in a row). Caught at the end: the third chart's "that's about right" could never appear, because its limit was too strict. Checked: our sums against the
published ones, quotes, lint, tests, card checker, 100 links, every control at three sizes, an imitated slow computer, that the charts stop when done,
beta. Not checked: a real phone, a real old computer, other browsers. Next: Mike's look, then the section's own page.

**December 26, 2026, twenty-third session.** Mike: the observable universe card is "ok", so all ten stops are. The section's own page, Our Place in
Space, is begun on beta (`sketches` `eb761e0`, not pushed): `/concepts/planet-cards`. On top is tonight's real sky from the visitor's place, with a slider
from sunset to sunrise. The Tonight and Planets tabs are done; The Moon and The way out only list their cards, and How it works isn't built. Our
positions match JPL's to about half a degree. Next: Mike's look and the name, then the other three tabs, one at a time.

**December 26, 2026, twenty-fourth session.** Mike: the Our Place in Space page so far is "OK", and the name stays. The Moon tab is on beta (`sketches`
`082e63f`, not pushed): pick any of the next 30 nights and see which of the 14 places have long shadows, on a Moon lit as it will be. Found on the way:
the Moon could stay blank for good, because the shared globe script read only the first of two on-screen reports. The same slip was in 12 other
scripts; all are fixed and one card for each was opened again. Checked: lint, card checker, tests, 14 menu widths, Sydney, an imitated slow computer
(1.3 seconds to open the tab at six times slower), beta at three sizes. Not checked: a real phone, a real old computer, other browsers. Next: Mike's
look, then The way out, then How it works.

**December 26, 2026, twenty-fifth session.** Mike: The Moon tab is "OK". The way out tab is on beta (`sketches` `adea4d6`, not pushed): one zoom from the
Moon to the edge of what we can see, "How empty is it?" in golf balls, the ten stops with light times, and what's new at each. Star distances come from
ESA's Hipparcos catalog; of the 1,169 brightest stars, half are within about 250 light-years and nine in ten within 1,000 (our own count). Found on the
way: the full link check had been crashing since "The whole walk" went up; fixed. Checked: lint, card checker, tests, 14 menu widths, every button, an
imitated slow computer (8 percent busy at six times slower), beta at three sizes. Not checked: a real phone, a real old computer, other browsers.
Next: Mike's look, then How it works, the last tab.

**December 26, 2026, twenty-sixth session.** Mike: The way out tab is "OK". How it works, the last tab of Our Place in Space, is on beta (`sketches`
`a97df01`, not pushed): seven steps with drawings, "Watch a planet back up" (Mars, Jupiter or Saturn, on real dates), five things people mix up, and
where the numbers come from. The turn dates match JPL's within a day. Checked: lint, card checker, tests, menu widths, every date and planet, an
imitated slow computer (14 percent busy at six times slower), beta at three sizes. Not checked: a real phone, a real old computer, other browsers.
Next: Mike's look, then the front page's boxes and the checklist row.

**December 26, 2026, twenty-seventh session.** Mike: How it works is "OK", so all five tabs of Our Place in Space are. On beta (`sketches` `ba07f32`, not
pushed): the front page's Moon, Planets and Our Place boxes lead to the new page's tabs, with card counts, and so do its "Right now" row, top story and
calendar. Found on the way: those links landed on the sky at the top, a full phone screen above the tab; they now open at the tab. The checklist called
Planets and The Moon "Not started"; all three rows now say finished. Checked: lint, card checker, tests, the menu check, menu widths, beta. Not checked:
a real phone, other browsers. Next: Mike's look, then Missions, starting with the list.

**December 26, 2026, twenty-eighth session.** Mike: the front page's boxes and the checklist rows are "OK", and the whole Our Place in Space page is approved on
the checklist. Missions begun: all 162 sorted into ten groups, 22 big and 140 short, with tabs, names and an order, in `docs/MISSIONS-LIST.md`. No card
written. Next: Mike's OK on the list, then Voyager 1 as the sample.

**December 26, 2026, twenty-ninth session.** Mike: the Missions list, tabs, name and order are "OK". Voyager 1, the sample card, is on beta (`sketches`
`5eb3db4`, not pushed): the real flight from JPL's numbers, where it is now with where to point, and "Spot it yourself", where you find Io's volcano,
Jupiter's ring and Earth in the real frames. By JPL's path it was fast enough to leave the Sun after Jupiter, not after Saturn as NASA's history pages
say; the card gives both. Checked: lint, card checker, tests, links, menu widths, every tap, an imitated slow computer, beta at three sizes. Not checked:
a real phone, a real old computer, other browsers. Next: Mike's look, then the short sample, Aditya-L1.

**December 26, 2026, thirtieth session.** Mike: Voyager 1 is "OK". Aditya-L1, the short sample for Missions, is on beta (`sketches` `c3bfbbd`, not pushed):
one page, 608 words, with the craft's own pictures of the Sun, the plan dreamt up in a tea shop, and its findings up to November 2026. Found on the way: the
live site says it "arrived less than a month after" India's Moon landing (it launched ten days after and arrived in January 2024); waiting for Mike's OK. Checked: lint, card
checker, tests, 29 links, 14 widths, beta at three sizes. Not checked: a real phone, other browsers. Next: Mike's look, then where the pictures live.

**December 26, 2026, thirty-first session.** Mike: Aditya-L1 is "OK"; mission pictures get their "own picture storage", now working at
`pics.astrolaboratory.net` (bucket `astrolab-pics`, free up to 10 GB). PUNCH, New Shepard, Electron and Gaganyaan G1 are on beta (`sketches` `09e16fe`, not
pushed). G1 hasn't flown: ISRO now says January to March 2027. Checked: lint, card checker with links, tests, quotes, three sizes, every picture on beta. Not
checked: a real phone, other browsers. Next: Mike's look, then giant planets and beyond.

**December 26, 2026, thirty-second session.** Mike: PUNCH, New Shepard, Electron and Gaganyaan G1 are "OK". Voyager 2 is on beta (`sketches` `2349ff5`, not
pushed): the real flight past four planets, where it is now, and "Get it to hear you", where you try to reach a ship whose radio hears one note. NASA's pages
disagree on how close it came to Jupiter and Saturn; JPL's path backs the bigger numbers, and the card says so. The live-site slips had no answer, so nothing live
was touched. Checked: lint, card checker with links, tests, quotes, 14 menu widths, an imitated slow computer, beta at three sizes. Not checked: a real phone,
other browsers. Next: Mike's look, then Cassini–Huygens.

**December 26, 2026, thirty-third session.** Mike: Voyager 2 is "OK". Cassini–Huygens is on beta (`sketches` `7a69d73`, not pushed): the real flight, "13 years of
loops" (all 294 around Saturn, steered by Titan) and "The ride down to Titan" on the Huygens probe's own readings. Our count of loops and of the last dives matches
NASA's. The live-site slips again had no answer, so nothing live was touched. Checked: lint, card checker, tests, quotes, links, 14 menu widths, an imitated slow
computer, every tab on beta at phone and desktop size; Venus, Jupiter and both Voyagers again, since they share parts. Not checked: a real phone, other browsers. Next: Mike's look, then New Horizons.

**December 26, 2026, thirty-fourth session.** Mike: Cassini–Huygens is "OK". New Horizons is on beta (`sketches` `546f74e`, not pushed): the real flight, where it is
now, and "The shadow chase", where you stand with the 24 telescopes in Argentina in 2017 and build Arrokoth's shape from five blinks. From the study's own tables:
the mission leader's telescope stood in the shadow, but its star had drifted out of view. No word found on whether two instruments were switched off on October 1.
Fixed: the picture uploader could make Cloudflare remember "not found" for a new picture. The live-site slips again had no answer, so nothing live was touched.
Checked: lint, card checker, tests, quotes, links, 14 menu widths, an imitated slow computer, every tab on beta at phone and desktop size, Voyager 2 again. Not
checked: a real phone, other browsers. Next: Mike's look, then the group's seven short ones.

**December 26, 2026, thirty-fifth session.** Mike: New Horizons is "ok", and "Yes fix those pages first" on the live slips, so Aditya-L1, Gaganyaan G1 and PUNCH
were corrected on the live site. The seven short giant-planet missions are on beta (`sketches` `020b333`, not pushed): Pioneer 10, Pioneer 11, Galileo, Juno, JUICE,
Europa Clipper, Dragonfly. Found on the way: JUICE may drop its two Europa passes (decision early 2027), and names for Dragonfly close January 15, 2027. No NASA word
found on Juno's future. Checked: lint, card checker, tests, 80 links, 14 widths, photos, every picture on beta. Not checked: a real phone, other browsers.
Next: Mike's look, then Mars, starting with Spirit & Opportunity.

**December 26, 2026, thirty-sixth session.** Mike: the seven short giant-planet missions are OK. JUICE on the live site had no answer, so nothing live was touched.
Spirit & Opportunity is on beta (`sketches` `19c27e5`, not pushed), one card for both, with "The drive" (their real tracks on pictures from orbit) and "Living on
sunlight" (463 power readings, down to 22 watt-hours on the last day, and a slider that shows the wind cleaning the panels). NASA's reports for 2015 to 2019 looked
lost, but the feed behind the old page still works. New this year: both of Opportunity's records fell, and a study found missed minerals in Spirit's old readings.
Fixed: the picture uploader skipped pictures named inside a tab. Checked: lint, card checker, tests, links, quotes, 14 widths, an imitated slow computer, photos on
beta. Not checked: a real phone, other browsers. Next: Mike's look, then Curiosity.

**December 26, 2026, thirty-seventh session.** Mike: Spirit & Opportunity is OK. JUICE on the live site had no answer again, so nothing live was touched.
Curiosity is on beta (`sketches` `fe65cef`, not pushed), with "The climb" (the whole drive from the side, 3,501 feet, all 49 drill holes with their pictures),
"Seven minutes" (the real landing from NASA's own motion record, second by second) and a live "Where it is now" for a rover. Noticed: the live Curiosity entry still
calls December 23's record "planned". Checked: lint, card checker, tests, links, quotes, 14 widths, an imitated slow computer, photos on beta. Not checked: a real
phone, other browsers. Next: Mike's look, then Perseverance & Ingenuity.

**December 26, 2026, thirty-eighth session.** Mike: Curiosity is OK. JUICE on the live site had no answer again, so nothing live was touched.
Perseverance & Ingenuity is on beta (`sketches` `f48dd8b`, not pushed), one card for both: all 72 flights on NASA's color map, the drive from the side with what's
in 30 of its 31 tubes, the landing second by second with the real film, and a live "Where it is now". Films now live in our own picture storage and play in the card.
Fixed on the Mars card: it said 30 rock samples, it's 31 samples. Checked: lint, card checker, tests, links, quotes, an imitated slow computer, photos on beta.
Not checked: a real phone, other browsers. That's the last big one in Mars. Next: Mike's look, then the 17 short ones.

**December 26, 2026, thirty-ninth session.** Mike: "YES" on JUICE, so the live site now says its two Europa passes may be dropped (ESA, December 3; decision early
2027). The JUICE card on beta said it "will" spend more time at Callisto; ESA only says "could", so it was softened (`sketches` `b237ca3`, not pushed). The words asked for
Perseverance & Ingenuity again, but it was already on beta, so it was checked instead of rebuilt: every tab at phone and desktop size, and all three films play with
captions. Not checked: a real phone, other browsers. Next: Mike's look at it, and a yes or no on the live Curiosity entry, then the 17 short Mars missions.

**December 26, 2026, fortieth session.** Mike: Perseverance & Ingenuity is OK, and yes to the live Curiosity entry, which now says the December 23 record is done (live).
Nine short Mars cards are on beta (`sketches` `c58bdf7`, not pushed): Mariner 4, Mariner 9, Viking 1, Viking 2, Pathfinder, Odyssey (it ended December 7), Mars Express,
Mars Reconnaissance Orbiter and Phoenix. Checked: lint, card checker, tests, links, phone and desktop photos, every picture on beta. Not checked: a real phone, other
browsers. Next: Mike's look, then the last eight in Mars, which finishes the group.

**December 26, 2026, forty-first session.** Mike: the nine short Mars cards are "ok". The last eight in Mars are on beta (`sketches` `76844f0`, not pushed): Mangalyaan,
MAVEN, InSight, Hope, Tianwen-1 & Zhurong, ESCAPADE, MMX and Rosalind Franklin, so all 20 Mars missions are written. Found on the way: MAVEN's final report (July 17, 2026),
which the live site doesn't mention yet; Mike was asked. Mike also asked if beta is public: it isn't, every address asks for a sign-in. Checked: lint, card checker, tests,
links, phone and desktop photos, every picture on beta. Not checked: a real phone, other browsers. Next: Mike's look, then Rosetta & Philae.

**December 27, 2026, forty-second session.** Mike: the last eight Mars cards are "OK", and "yes" to MAVEN's July 2026 report on the live site; it went live December 26 (`81daaba`). Comets and asteroids
begun: Rosetta & Philae is on beta (`sketches` `d027da7`, not pushed), with two tabs of its own: Philae's real bounce over the comet's real shape, from ESA's files, and two years of pictures and
distances. Our own measurement puts the bounce at about 420 feet, not the often-quoted 0.6 mile; the card says so. Checked: lint, card checker, tests, 78 links, phone and desktop photos, an imitated slow
computer. Not checked: a real phone, other browsers. Next: Mike's look, then OSIRIS-REx.

**December 27, 2026, forty-third session.** Mike: Rosetta & Philae is "ok", and to keep going through the rest the same way. OSIRIS-REx is on beta (`sketches` `30519d7`, `b36d997`, not pushed), with
"The touch" (the ship's real track over the real crater, down to the second), "Life's parts list" (what's in the sample so far) and live distances. A craft newly added to the live list gets its numbers within
the hour now. Checked: lint, card checker, tests, 67 links, quotes, phone, tablet and desktop photos, an imitated slow computer. Not checked: a real phone, other browsers. Next: DART.

**December 27, 2026, forty-fourth session.** DART is on beta (`sketches` `4a3a8b6`, not pushed), with "The last four minutes" (the ship's own pictures, right way around, with DART drawn to scale) and
"Did it move?" (the new orbit beside the old). Hera's November and December 2026 pictures are in it. Checked: lint, card checker, tests, 57 links, quotes, layout at 14 sizes, phone, tablet and desktop
photos, an imitated slow computer. Not checked: a real phone, other browsers. Next: the 12 short comet and asteroid missions.

**December 27, 2026, forty-fifth session.** The twelve short comet and asteroid cards are on beta (`sketches` `285af33`, `b0cc1d2`, `15a052e`, not pushed): Giotto to Deep Impact, then Dawn,
Hayabusa2, Lucy, Psyche, Hera and Tianwen-2. That's all 15 in the group. The site menu now lists the finished mission groups. Found by looking at beta: Tianwen-2 was showing a picture of Mars, because two
pictures had the same name; fixed, and the card checker stops on it now. Checked: lint, card checker, tests, links, tablet or phone photos of each card, the menu on phone and desktop. Not checked: a real
phone, other browsers. Next: Mike's look, then the Sun, Mercury and Venus, starting with Parker Solar Probe.

**December 27, 2026, forty-sixth session.** Mike: OSIRIS-REx, DART, the 12 short comet and asteroid cards and the missions menu are OK. All of the Sun, Mercury and Venus is on beta (`sketches`
`eebef7d`, `8308e22`, `0530cd7`, `67548eb`, not pushed): Parker Solar Probe, with its own tab The dives, and 16 short ones, Mariner 2 to IMAP. The group is in the missions menu. Found on the way: NASA's
history of every deep-space flight, good for the Moon robots next. Checked: lint, card checker, tests, links, phone, tablet and desktop photos, the menu, pictures on beta. Not checked: a real phone, other
browsers. Open: the live DART entry's three numbers need Mike's yes. Next: Mike's look, then robots on the Moon, 26 short ones, Luna 2 first.

**December 27, 2026, forty-seventh session.** Mike: Parker Solar Probe and the 16 short Sun, Mercury and Venus cards are OK. All 26 robots on the Moon are on beta (`sketches` `2d6fe4e`, `95dd311`,
`f22872c`, not pushed), Luna 2 to Chang'e 7, and the group is in the missions menu. Freshest finds: SLIM's five kinds of rock (December 17, 2026), Chang'e 7 called off hours before launch and put on China's
2027 list on December 24, and the VIPER test wheel sold on Facebook. Checked: lint, card checker, tests, every link, layout at 14 sizes, phone and desktop photos, a sample of pictures on beta. Not checked: a real
phone, other browsers. Open: the live DART entry's three numbers need Mike's yes. Next: Mike's look, then people to the Moon, Apollo 11 first.

**December 27, 2026, forty-eighth session.** Mike: the 26 robots on the Moon are "great stuff". Apollo 11 is on beta (`sketches` `1ff544d`, not pushed), with three new tabs: The flight (our own worked-out
path, checked against the 1969 report), The landing (the last 138 seconds with the real recording) and The people. Found on the way: NASA's 2022 rebuild and Aldrin's callouts disagree on forward speed, and the
ship's tilt sides with Aldrin. Checked: lint, card checker, tests, 84 links, 54 quotes, layout at 14 sizes, phone and desktop, an imitated slow computer, sound loading on beta. Not checked: a real phone, the
sound by ear, other browsers. Open: the live DART and Apollo 11 entries need Mike's yes to fix. Next: Apollo 8.

**December 27, 2026, forty-eighth session, continued.** Apollo 8 is on beta (`sketches` `31bc065`, not pushed), with its own tab Earthrise: Earth coming up at its true size and speed, with the ship's own
recording. Freshest find: on December 22, 2026, somebody at Anthropic posted that three of its pictures seem to show China's December 27, 1968 hydrogen bomb, spotted by Claude. The card says it isn't proven. Checked:
lint, card checker, tests, 47 links (one refuses scripts now), quotes, layout, phone, tablet and desktop, an imitated slow computer, and the recording playing in step on beta. Not checked: a real phone, the sound by
ear, other browsers. Next: Apollo 13.

**December 27, 2026, forty-eighth session, end.** Apollo 13 is on beta (`sketches` `37b4ae5`, not pushed), with its own tab The night it broke. We made the curve of the last oxygen tank from readings the crew and
Houston gave that night and Glynn Lunney's handwritten log. Our flight path matches the 1970 report to better than a tenth of a percent in speed, and says that with nothing fixed they'd have missed Earth by roughly
2,700 miles. Checked: lint, card checker, tests, 50 links, 39 quotes, layout at four widths, phone and desktop photos, an imitated slow computer, pictures and the recording on beta. Not checked: a real phone, the sound
by ear, other browsers. Open: the live DART and Apollo 11 entries need Mike's yes to fix. Next: Artemis II.

**December 27, 2026, forty-ninth session.** Mike OK'd Apollo 11, Apollo 8 and Apollo 13, and said yes to the two live corrections: DART's speed, weight and minutes, and Apollo 11's fuel left (`d1333bb`, live and checked).
Artemis II is on beta with its own tab, At the window. So are the 11 short ones, which finishes people to the Moon, all 15 (`sketches` `58abeef`, `04ee3ad`, `f354202`, not pushed). Checked: lint, card checker, links, phone
photos on beta. Not checked: a real phone, other browsers, the short cards on a desktop screen. One museum page refuses scripts (Apollo 12's capsule), so it's on Mike's lookup list. Next: Artemis III's rollout news, then stations and shuttles.

**December 27, 2026, fiftieth session.** Mike OK'd Artemis II and the 11 short ones, so people to the Moon is done. Stations and shuttles is written, all 13, on beta (`sketches` `238038b`, `ff7d05a`, `017268c`, `d83878f`, not
pushed). The space station card works out when it and Tiangong pass over your house, from a new route of ours, `/api/stations`. Challenger tells the phone call of the night before, with the chart the engineers should have been
shown. Artemis III's card has the rollout date, and the space station's has the day's spacewalk: the spare pump is in, its lines come next. Checked: lint, tests, card checker, links, layout at 14 sizes, the menu, phone photos on
beta. Not checked: a real phone, other browsers, the short cards all the way down on a desktop. One museum page refuses scripts, so it's on Mike's lookup list (92). Next: first steps in orbit, Sputnik 1 first.

**December 27, 2026, fifty-first session.** Mike OK'd stations and shuttles. First steps in orbit is written, all 12, on beta (`sketches` `7d3c52c`, `d33ff8f`, not pushed): Sputnik 1 with Catch the beep, Vostok 1 with Once around, and ten
short ones. Mike said yes to all five famous missions that were missing, so those are on beta too (`2ae6d40`). The blocked lookups became 19 Your-turn steps; Mike answered four the same day and saved the papers, and the cards were
corrected from them (`52fd54e`): Tianwen-2's asteroid is 65 to 100 feet, Blue Ghost's heat has its give-or-take, and Clavius, Theophilus and Tunguska say only what the studies say. Artemis III and the station's pump were already right.
Checked: lint, tests, card checker, links, phone photos at real size. Not checked: a real phone, other browsers, the short cards on a desktop. Next: Mike's look at the 17, then space telescopes, Hubble first.

**December 27, 2026, fifty-second session.** Mike on first steps in orbit and the five extras: "They look great", so all 17 are OK'd. Hubble and James Webb are on beta (`sketches` `c481fe5`, `c987a61`, not pushed), each with its own tab.
Hubble's How long it's got shows its real height since 1990 and lets you push it. Webb's Two sets of eyes puts a window into Webb's picture over Hubble's, for eight places. Artemis III's rollout and the station's pump: nothing changed.
Checked: lint, tests, card checker, layout at 14 sizes, phone, upright and desktop photos, an imitated slow computer, and Webb's 62 links. Not checked: a real phone, other browsers. Next: the 14 short space telescopes.

**December 27, 2026, fifty-third session.** Mike on Hubble and James Webb: "all good". The 14 short space telescopes, 12 short rockets and private flights, and Starship are on beta (`sketches` `7dd640f`, `6202d80`, `f6e1f28`, not pushed), so all 167 mission cards are written.
Starship has its own tab, Both halves: 16 flights and how far each half got. Mike saved 51 more pages; about 17 cards were corrected from them (`3623977`), and copies are kept in the work folder. A card that can't load now says so instead of coming up empty.
The STS-61 movie line now names the film, and Starliner has its January 19 date. Artemis III and the space station: nothing changed. Mike is leaning toward taking the Observatory and Telescope pages off the site; nothing removed, it needs a yes and a safe place for the captures.
Mike's last four lookups came back typed the same evening and are on beta: North Pole Dome now has the other team's answer.
Checked: lint, tests, card checker with links, phone and desktop photos on beta. Not checked: a real phone, other browsers. Next: Mike's look at the 27, then the Missions page itself.

**December 27, 2026, fifty-fourth session.** Mike OK'd the 14 short telescopes, the 12 short rockets and Starship, so all 167 mission cards are OK'd. The Missions page is begun on beta (`sketches` `66f62c2`, not pushed): a map of where all 41 working
ships are right now, and the first tab, Flying now. It's built from two new fields on the cards, `fly` and `ahead`, and the card checker says when a date has passed. `/api/probes` knows eight more craft and their directions. Artemis III's rollout and the station's
third spacewalk: nothing had changed by 5:50 pm. Mike decided the Observatory and Telescope pages come off the public site, kept but untied; the three captures are copied to `C:\TEMP\AstroLAB-captures`, and nothing is removed yet.
Checked: lint, tests, card checker, links (now in four parts, about a minute), 14 menu widths, phone, upright and desktop photos, tapping all over the map, NASA's numbers missing, beta. Not checked: a real phone, other browsers. Next: Mike's look, then Find one.

**December 27, 2026, fifty-fifth session.** The Observatory, Telescope, Capture and upload pages moved out to their own project, `C:\TEMP\Projects\Celestron Manager` (this PC only, no copy on GitHub yet), and came off the live site (`996978f`, `3669e9d`). All 7 capture files match the originals.
Deleting the pages wasn't enough: beta still served them from an earlier deployment, so the middleware now answers 404. Live and beta checked, page by page. The captures stay in the bucket, unserved.
Mike OK'd the Missions page's map and Flying now. The second tab, Find one, is on beta (`sketches` `2c4436c`, not pushed): a search that looks inside all 167 cards, the ten groups, where to, who sent it, when, people aboard.
Artemis III's rollout and the station's third spacewalk: neither had happened, and both cards already say so. `tools/check-csp.mjs` fails on `assets/skyfalls.js` and `fireballs.ndc.nasa.gov`; that file wasn't touched today, and it wasn't looked into.
Checked: lint, tests, card checker, 7 menu widths, 15 searches, every filter, phone, upright and desktop photos. Not checked: a real phone, other browsers, the real telescope mount from its new home. Next: Mike's look at Find one, then Where they went.

**December 27, 2026, fifty-sixth session.** Mike OK'd Find one. The Missions page's third tab, Where they went, is on beta (`sketches` `7a08c6a`, not pushed): 51 flights, moment by moment, all 44 from today's page plus seven more.
Photos caught what the counts didn't: a blank first screen, and Parker drawn on the wrong side of the Sun. Both fixed. News: Artemis III's rollout and the third spacewalk hadn't happened yet, so no dates changed.
Fixed on the live Missions page, with Mike's yes: two Artemis II moments a day early, BepiColombo's next date, Solar Orbiter's passed date. Next: Mike's word on this tab, then Timeline.

**December 27, 2026, fifty-seventh session.** Mike OK'd Where they went. The Missions page's fourth tab, Timeline, is on beta (`sketches` `a661b60`, not pushed): a line for every mission, any year since 1957, today's date in other years, and 47 big moments.
It's built from the 959 dated steps already on the cards. Artemis III's rollout, the station's third spacewalk and Solar Orbiter's Venus pass: no news by 7 pm, and all three cards already say so, so nothing changed.
Checked: lint, tests, card checker, 14 menu widths, all 70 years, tapping the chart, phone, upright and desktop photos, an imitated slow phone, beta. Not checked: a real phone, other browsers. Next: Mike's word on Timeline, then How it works.

**December 27, 2026, fifty-eighth session.** Mike OK'd Timeline. The Missions page's fifth and last tab, How it works, is on beta (`sketches` `f6767ed`, not pushed): nine steps with drawings, and "When can you leave for Mars?", which works out the easiest path from any day and shows when our missions really left.
The sums were held against NASA's own planning book for 2026 to 2033. Artemis III's rollout, the station's third spacewalk and Solar Orbiter's Venus pass: no news, so no cards changed.
Checked: lint, tests, card checker with links, 14 menu widths, all 17 chances, phone, upright and desktop photos, an imitated slow phone, beta. Not checked: a real phone, other browsers. Next: Mike's word on it, then finish Missions and begin Launches and The Frontier.

**December 27, 2026, fifty-ninth session.** Mike OK'd How it works, so Missions is finished on beta (`sketches` `c3d3174`, not pushed): the menu, the cards' "Missions" link, the front page's box and 35 links on other cards lead to the new page, and the checklist says so.
The missions menu ran 6 pixels off a 1021-wide screen, from before today; fixed. Artemis III's rollout, the third spacewalk and Solar Orbiter's Venus pass: no news by 7:30 pm, so no cards changed.
The list, tabs and names for Launches and The Frontier are in LAUNCHES-LIST.md, waiting for Mike's OK. Today's live Frontier page is behind on three company landers and on the space station's end date; not changed yet.
Checked: lint, tests, card checker with links, the menu by mouse, tap and keyboard and at nine sizes, photos on beta. Not checked: a real phone, other browsers. Next: Mike's word on the list, then the Falcon 9 card.

**December 27, 2026, sixtieth session.** Mike OK'd the lists, tabs and order for Launches and The Frontier. The first card, Falcon 9, is on beta (`sketches` `519eaf4`, `c557ca4`, not pushed), with two new tabs: Its flights, which any rocket or launch site can use, and 105 boosters.
The section is called Launches & Spaceports on beta, not confirmed yet. The checklist has totals now, counted by itself: 296 of 341 planned cards done.
Artemis III's rollout, the third spacewalk and Solar Orbiter's Venus pass: no news by 7:35 pm, so no cards changed. Beta's launch list was an old copy; refreshed, and the tab now says when its list is old.
A stuck test script of Claude's ran the PC hot; stopped, and the lesson is in HANDOFF.md.
Checked: lint, tests, card checker, links (explorelompoc.com refuses scripts), all 105 boosters and 133 flights pressed on phone and tablet sizes, photos, beta. Not checked: a real phone, other browsers, an imitated slow phone. Next: Mike's word on Falcon 9, then Mahia.

**December 27, 2026, sixty-first session.** Mike OK'd Falcon 9, the totals on the progress page and the name Launches & Spaceports. The first launch site and short sample, Māhia, is on beta (`sketches` `94740e3`, not pushed), one page with its flights on it.
The flights chart can now split by pad and name the kinds of cargo, for the other launch sites. Two pages about Māhia refuse scripts, so they're a step in YOUR-TURN.md. Artemis III's rollout, the third spacewalk and Solar Orbiter's Venus pass: no news by 8 pm, so no cards changed.
Checked: lint, tests, card checker with links, quotes and figures against the saved pages, 14 menu widths, phone, upright and desktop photos on beta. Not checked: a real phone, other browsers. Next: Mike's word on Māhia, then Cape Canaveral and Kennedy.

**December 27, 2026, sixty-second session.** Mike OK'd Māhia. The big launch site, Cape Canaveral and Kennedy, is on beta (`sketches` `089603f`, not pushed): nine tabs, 20 pads, 17 pictures.
New and reusable: The pads, a map from above with a dot on every pad. The card checker accepts it in place of "How it works" on a launch site. Five ideas for the card's own tab are with Mike; none is built.
Artemis III's rollout, the third spacewalk and Solar Orbiter's Venus pass: no news by 8:20 pm, so no cards changed.
Checked: lint, tests, security test, card checker, this section's links (two museum and travel pages refuse scripts), quotes against the saved pages, 14 tab-bar widths, all 20 pads tapped, phone, upright and desktop photos, a phone photo on beta. Not checked: a real phone, other browsers, an imitated slow phone. Next: Mike's word on the card and a pick for its own tab, then Vandenberg.
Then, with Mike's yes, the live Frontier page was corrected: the three company landers' dates and the space station's end. The bill keeping the station to 2032 has passed Congress; no word of a signature, so it's an open question now.

**December 27, 2026, sixty-second session, later.** Mike OK'd the Cape Canaveral card. Its own tab, Where would you stand?, is on beta (`sketches`, not pushed): pick a rocket and a spot, launch it at real speed, and wait for the sound. It can be reused for Vandenberg.
Mike's two saved pages changed the Māhia card: who gave the place its name, and that the pad is closed to visitors.
Checked: lint, tests, card checker, all 35 pad-and-spot pairs, distances against the guide's, phone and desktop photos, a launch on beta itself (it caught one small error, fixed). Not checked: a real phone, other browsers. Next: Mike's word on the tab, then Vandenberg.

**December 27, 2026, sixty-third session.** Mike OK'd the Cape's own tab, Where would you stand? The second big launch site, Vandenberg, is on beta (`sketches` `ac9d617`, not pushed): nine tabs, 13 pads, 16 pictures. Five ideas for its own tab are with Mike; none is built.
The USGS map service is blank over the base, so the map is Landsat, which will work for Baikonur too. Mike caught a picture with Joshua trees in it: wrong desert, dropped.
Artemis III's rollout, the third spacewalk and Solar Orbiter's Venus pass: still no news, so no cards changed.
Checked: lint, tests, card checker, links (only Explore Lompoc refuses the script), quotes and figures against the saved pages, the tab bar at 5 widths, every tab at phone width, phone, tablet and desktop photos on beta. All 13 pads walked through. Not checked: a real phone, other browsers. Next: Mike's word and a pick for the tab, then Baikonur.

**December 27, 2026, sixty-fourth session.** Mike OK'd the Vandenberg card and picked its own tab. Seven ships in the dark (Honda Point, 1923) is on beta (`sketches` `e4fa82f`, not pushed): the choice on the bridge, a map that plays the turn, the wreck photo with names, and a slider for turning later.
Our own sums on it: where the wrecks lay, from two Navy photos, and that turning up to 32 minutes later would still have hit land. Jalama Beach's link is fixed (Mike caught it).
Artemis III's rollout, the third spacewalk and Solar Orbiter's Venus pass: still no news, so no cards changed.
Checked: lint, unit and security tests, card checker, the card's 83 links, every control at phone and desktop width, 14 menu widths, phone and tablet photos on beta. Not checked: every control on a tablet, an imitated slow computer, a real phone, other browsers. Next: Mike's word on the tab, then Baikonur.

**December 27, 2026, sixty-fifth session.** Mike OK'd Vandenberg's own tab, Seven ships in the dark; its 23 names now have two sources. The last big launch site, Baikonur, is on beta (`sketches` `f41d1bf`, not pushed): nine tabs, 13 places, 14 pictures. Five ideas for its own tab are with Mike; none is built.
Artemis III's rollout, the third spacewalk and Solar Orbiter's Venus pass: still no news, so no cards changed.
Checked: lint, unit and security tests, card checker, links on both cards, facts and quotes against the saved pages, 14 menu widths, every tab and pad at three sizes on beta. Not checked: a real phone, other browsers, a slow computer. Next: Mike's word and a pick for the tab, then the eight short launch sites.

**December 27, 2026, sixty-fifth session, second half.** Mike picked Baikonur's own tab, The last night on Earth. It's on beta (`sketches` `58dcf5d`, not pushed): one real crew's last seven hours in 2016 beside Gagarin's morning. The card now gives both answers on whether Americans can go in, and says which facts come from one tour company.
Checked: lint, unit and security tests, card checker, links, menu widths, every stop at three sizes on beta. Not checked: a real phone, other browsers, a slow computer. Next: Mike's word, then the eight short launch sites, starting with Starbase.

**December 27, 2026, sixty-sixth session.** Mike OK'd Baikonur and its own tab, The last night on Earth. The eight short launch sites, Starbase to Andøya and SaxaVord, are on beta (`sketches` `05c1783`, not pushed): one page each, 416 to 616 words, 48 pictures in all.
Artemis III's rollout, the third spacewalk and Solar Orbiter's Venus pass: still no news, so no cards changed.
Checked: lint, 30 unit tests, security test, card checker, every link on the eight, quotes against the saved pages (the French and Chinese ones by hand), phone and desktop photos on the local copy, phone and tablet photos on beta. Not checked: a real phone, other browsers. Next: Mike's word, then the rockets, starting with Soyuz.

**December 28, 2026, maintenance.** Open questions re-searched: the Mengzhou and Gateway one is settled and gone (China's space agency listed Mengzhou-1 and Chang'e 7 for 2027 on Dec 24; NASA's own March release says it intends to pause Gateway). The Frontier page and Chang'e 7 updated; the Frontier page also still called Tiangong's first foreign visitor "planned". Five stay open, nothing new on them.
Docs check: fixed what the uploader's removal left behind (`requireAdmin`, the upload page, the owner nav row, nexlab-watch) and added the missing files.
`check-csp.mjs` reports `fireballs.ndc.nasa.gov` in `skyfalls.js`: a false alarm, those pictures go through `/api/event-media`.
Checked: lint, 18 admin tests, security test, curated check, share tags, both pages at phone width on a local copy (not beta: it holds the card rework). When The Frontier's cards are written on `sketches`, use these facts.

**December 28, 2026, quick fixes.** Sky page: New York reads UTC -5 (the sign was flipped). Space Weather's Sun pictures now carry their real time, from the new `/api/sun-time`; Helioviewer's newest was 2 days old. NOAA's current pictures were left out: about 11 MB a filter.
Spacecraft distances: the 6-hourly Seed caches job now asks for them, and fails if they're over a day old. Moon phase: ours is right (Waning Gibbous, 69% on Dec 28 at 7 PM ET), so any fix is in news-pages.
Checked: lint, unit and security tests, the refresh test (its asteroid wait was out of date: 30 minutes, the page uses 60), the Sun panel at phone width with the lookup working and failing. Not on beta, which holds the card rework.
Mike approved the eight short launch sites on the checklist, so nothing there is waiting. Next card: Soyuz.

**January 2, 2027, unattended (#1jasm).** Each card page now loads its own small file (`concepts/card-data/<id>.json`, 4 to 110 KB) instead of all 4.6 MB. `record.mjs` writes them, `check-cards.mjs` fails when one is old, and
`npm run deploy:beta` runs `record.mjs` first. All 309 files were compared with what the old page worked out: identical. On beta, on the local-only branch `sketches`, not live. The old sketch list `/concepts/cards` still loads everything.

**January 2, 2027, unattended (#3cuwh).** Mike picked the US / metric button that changes measurements in the text on every page. Written into
docs/CONTENT-PLAN.md as step 14; nothing is built, because he wants it after the new cards go live and the US units cleanup is done. It has its own to-do.

**January 2, 2027, unattended (#shwyu).** US style cleanup of the public pages: about 600 metric figures, 500 day-first dates and 150 British spellings changed in the data files, the page text and the live readings
(missions, comets, impacts, planets, Deep Sky, Currents, fireballs, Space Weather, Universe). The list of what stays metric on purpose is in docs/STRUCTURE.md. One fact fixed on the way: Our Place in Space said the Moon drifts
"about an inch (2.5 cm)" a year; it is about an inch and a half (3.8 cm), as the Moon page already said. Not deployed live. Space Weather's asteroid list was already in miles on `sketches`; that version wins when `main` is merged.

**January 2, 2027, unattended (#ni1eo).** Roman is not flipped: NASA's blog has nothing after December 22, and STScI's Roman News Hub still says science operations are "anticipated on January 1, 2027". Two small sites say it began, citing only the schedule.
The pages now say so, and Roman and Solar Orbiter's Venus flyby are both on the open-questions list. Weekly curation pass, from NASA: the station's cooling loop is fixed (three spacewalks), Starliner-1 has a date (January 19), Artemis III's short stack is at the pad (fueling test January 6).
The NASA Authorization Act was signed December 30, so the station runs through September 2032: the station's page and The Frontier changed, that open question is gone. Starship's "latest flight" said 15, now 16. The sit-down is settled: the telescope pages moved out, and Mike picked teachers and students.
Gotcha: `tools/gen-meta.js` has no `--help`; any run rewrites every page's header.

**January 2, 2027, unattended (#st110).** Check-up of the whole revamped site on beta: 376 pages (309 cards, 5 new section pages, 62 older pages) and 972 tabs, at phone size, before and after the fixes. New tool: `tools/site-check.mjs`.
- **Found and fixed on beta:** two cards (HAKUTO-R, Chang'e 3) came up blank in the first pass because one of a card's 124 script files never arrived (both were fine on a second try, so chance, perhaps my test browser). The 122 shared ones now go out as one file, `concepts/card-all.js`. On an imitated slow phone (4G, processor 4x slower; three cards) the first words show at about 1 second instead of 5, the main picture at 4 to 5 instead of about 7.
  Comets, The Record and Our Place in Space jumped while loading (layout shift 0.6, 0.5, 0.24; under 0.1 is good) and now hold their space (all under 0.03). The auroras table was cut off on a phone; the sky search had no label; the skip link was too faint; beta lacked the 2028 sky calendar.
- **After:** no script errors, missing files, broken pictures, sideways scrolling or unnamed buttons. 994 outside links on the site's older data: none dead, 60 refuse scripts. Private files answer 404, security headers are on.
- **Left, in TODO.md:** the main picture still takes 4 to 5 seconds on a slow phone; cards need their own titles and share pictures before going live. Today's Space Weather page is the heaviest, 5 MB, mostly 16 Sun pictures.
- **Known false alarms:** `check-csp.mjs` names fireballs.ndc.nasa.gov, but `skyfalls.js` only hands that address to our own proxy. `/sky` repeats two ids because of the chart library's hidden form. ALH 84001's dark words sit on white Antarctica.
- **Gotchas:** the first version stopped measuring while big files were still coming, which flattered the numbers. Two screenshot runs side by side once shared one browser (random port); Chrome picks its own port now. Three hidden browsers ran for a short while, one over the limit. Not checked: a real phone, other browsers, live.

**January 2, 2027, unattended (#l87dd).** A card's main picture shows sooner, on beta. The page used to learn which picture to get only after its scripts and words had arrived. Now `functions/concepts/card.js` (branch `sketches`) puts the top of the card (picture, name, first line, credit) into the page as it is sent, and `card.js` adds the rest under it.
- **Imitated slow phone, before and after:** Saturn 6.1 and 1.6 seconds, Voyager 1 3.9 and 1.8, Apollo 11 8.9 and 2.2, HAKUTO-R 4.4 and 1.8. One reading each. Nothing jumps, no script errors.
- The top is ready made by `record.mjs`, as `top` in each `concepts/card-data/<id>.json`. An address with no such card, or a server without Functions (`shots.mjs .`), gets the plain page, and `card.js` builds the top itself.
- **Gotcha:** beta went on sending the old page for a short while after the deploy said it was done. Check that the new one is there before measuring.

**January 2, 2027, unattended (#r9eag).** Every card page now has its own title, description and share picture, on beta (branch `sketches`). `record.mjs` writes them into each `concepts/card-data/<id>.json` as `title` and `head`, and `functions/concepts/card.js` puts them in the page, because search engines and link previews don't run scripts.
- The description is the card's first line plus as many whole sentences of its "why" as fit in about 200 characters. The picture is the card's main one. The two cards called Kepler say which they are: "Kepler (Mission)" and "Kepler (The Moon)".
- The "don't list me" tag (noindex) comes off only at astrolaboratory.net, and only for a real card. Beta, pages.dev and addresses with no such card keep it.
- **Checked on a local copy answering as the live address:** all 309 have a different title, a description, a picture that opens, and no noindex. Not checked: a real link preview, because beta is behind the sign-in. The pictures are WebP; most apps show those, but one that doesn't would show the link without a picture.
- **Left for the go-live:** the cards in `sitemap.xml`, and share tags for the section pages. Both are in HANDOFF.md.

**January 2, 2027, unattended (#8n6cv).** Mike dropped the US / metric button. Its step and its how-to are out of docs/CONTENT-PLAN.md, with one line left saying it was dropped. Nothing had been built, so no page changed. The site stays in US units.

**January 2, 2027, unattended (#xp374).** The to-do to rework The Record was already finished: built on beta and approved by Mike on the checklist, both December 25, 2026. Only the list was behind, so no page changed. Checked again today on beta at phone, tablet and desktop size: no script errors, nothing too wide, readings, headlines and calendar filled in, all finished cards in its copy. In a full-length phone shot the top picture looks huge; that is the tall test window (the picture is 46% of screen height), not a fault. What it needs before going live is in HANDOFF.md, "Just built: The Record".

**January 2, 2027, unattended (#2tnbg).** The to-do to rework Space Weather, starting with the Sun card, was already finished: all 14 cards and the section's page are on beta and approved by Mike, with no feedback waiting. Only the list was behind, so no page changed. Loaded all 15 again on beta at phone, tablet and desktop size: no script errors, nothing too wide. Looked at the shots of the section page and the Sun card: readings were minutes old and today's Sun picture was current. The other 13 cards' shots were not looked at one by one. Not live; that needs Mike's OK.

**January 2, 2027, unattended (#e90ra).** The direction talk: the audience is settled (teachers and students), so docs/DIRECTION.md and the Executive Summary now say so. How the site is presented to them is Mike's to decide: grades, and how much to make for classrooms. Asked in `YOUR-TURN.md`; nothing built. Next after the answer: one sample path on beta.

**January 2, 2027, unattended (#tvfzh).** Mike decided where the two sites live: the original keeps astrolaboratory.net as a plain figures site, and the new cards get learn.astrolaboratory.net. Built the promised sample on beta (branch `sketches`): Space Weather in figures, `/concepts/figures-sun`. Readings now, NOAA's three-day and 27-day forecasts, and eight charts going back to 1749, each with its numbers in a table. It waits for Mike's OK before any other page changes. What the second address will need is in docs/CONTENT-PLAN.md, "The figures site".
- **Data:** everything live comes from NOAA files the site may already read, so there is no new outside service. Yearly storm and flare counts are copied from the cards by `record.mjs`, so the two can't disagree.
- **Gotcha:** NOAA's 7-day X-ray file is 700 KB even compressed. The flare list (5 KB) has all the chart needs.

**January 2, 2027, unattended (#rnwa1).** Mike picked (b): Claude builds the remaining cards on its own, one card or a small batch per run, on beta only, and Mike answers on the checklist. That rule is now in docs/CARD-RECIPE.md and docs/HANDOFF.md. Built the first one under it: **Soyuz**, a big rocket card with every tab, 16 pictures, four step drawings and its own tab, Every year since 1957 (branch `sketches`, `aa0dfb9`). Next: Saturn V.
- **Counted ourselves from Jonathan McDowell's launch list:** 1,963 launches, 91 failed, none since October 2018. The Falcon 9 card's borrowed 1,880 now says the same. First split by launch site was wrong by 21, because one old code for Plesetsk looked like Baikonur's; the pad numbers showed it.
- **Also brought up to date:** Kourou (its December 28 launch worked), the Cape (Artemis III's rocket rolled out), and a dead link on Jupiter.
- **Checked:** lint, 30 of 30 tests, security, the card checker, and every tab at phone and desktop size. NASA's report server (ntrs.nasa.gov) wasn't answering, so its links on older cards weren't checked. Not checked: a real phone.

**January 2, 2027, unattended (#clyir).** The card work now has a second copy. `tools/backup-cards.mjs` copies the `sketches` branch with its full history, the beta-desk folder (uncommitted files included) and the card-work folder to MEOOEM, in `~/Backups/astrolab-card-work`. The scheduled task "AstroLAB card backup" runs it at 2:30 am, or when the PC next wakes. Nothing went to GitHub.
- **Fourteen dated copies are kept.** Unchanged files are shared between them, so the first took 12 GB and 14 minutes, and a repeat took 13 seconds and about 6 MB.
- **It protects the good copy:** a run that stops halfway doesn't count as a copy, and it refuses to run if over half the files have gone (`--shrunk-ok` says that was meant).
- **Left out on purpose:** `__pycache__`, `.wrangler` and one leftover test-browser profile (`trio2/ch`, which holds cookies).
- **Checked:** all 35,529 files have the same contents on both PCs. Restored the branch (888 commits, same last commit), the beta-desk folder and three card-work folders into a new folder, and they matched. Changed a file and ran the job from the scheduler: the older copy kept the old version. A full 12 GB restore was not run. Restore commands are in COMMANDS.md.

**January 2, 2027, unattended (#mar9h).** Built the **Saturn V** card on beta: every tab, 21 pictures, three new step drawings and its own tab, Where they all went, which shows where each of the 13 rockets' stages ended up, five of them on the Moon (branch `sketches`, `2e80477`, not pushed).
- **Checked:** lint, tests, the card checker, all 61 links, the quotes against the saved pages, the menu at many widths, and phone, upright-tablet and desktop photos on the local copy and on beta. Not checked: a real phone, other browsers.
- **Fixed on the way:** the heading under the launch buttons was too close to them, and a few lines said more than their source did.
- Mike approved the eight short launch sites on the checklist; HANDOFF.md says so now. Next card: Long March, the first of the short rockets.

**January 2, 2027, unattended (#e90ra, answered).** Mike settled the direction: the site is for the average person who wants to know more and see what's happening. Educational is its philosophy, not a set of features, so nothing gets built for classrooms for now. This replaces "teachers and students" in DIRECTION.md, the Executive Summary, HANDOFF.md (his words are in the credo), CONTENT-PLAN.md, sharing.md and STATUS.md. No page changed. His step about sharing the site was waiting on this, so it's rewritten; it now suggests waiting until the new cards are live.
