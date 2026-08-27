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
