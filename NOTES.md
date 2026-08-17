# AstroLAB — Notes

## 2026-08-16

**Missions backfill (in progress, 103/115 done).** The Missions page had 93
placeholder entries ("Full mission story coming soon"). Used a background
multi-agent Workflow (93 parallel drafting agents, one per mission, JSON-schema
structured output) to write full stories — significance, story beats,
firsts/challenges/legacy, stats, crew, links — matching the existing hand-written
style (Apollo 8, Apollo 11, Voyager 1, etc.). A Node merge script
(`tools/merge-missions.js`) spliced the drafts back into
`assets/missions-data.js`, live-checking every generated link via HTTP HEAD/GET
and silently dropping any that didn't resolve (a handful did — e.g. Kepler,
Deep Impact, Mir mission pages).

Ran into the account's session/usage limit twice mid-run ("You've hit your
session limit"); resuming a Workflow via `resumeFromRunId` requires re-passing
the full `args` array too — it is *not* carried over automatically, and omitting
it throws `undefined is not an object (evaluating 'args.map')`. Completed
agents replay from cache once `args` matches again.

**10 missions still stub ("Full mission story coming soon"):** `aditya-l1`,
`slim`, `electron`, `inspiration4`, `vss-unity`, `axiom-1`, `new-glenn`,
`starliner-cft`, `im-1`, `beresheet`. To finish: regenerate the stub list from
the current file (see the Node one-liner in `tools/merge-missions.js`'s header
comment... actually just re-run the extraction script below), launch a fresh
Workflow with the same schema/style prompt (see git history on this file's
workflow script, or ask to re-derive it — it's a straightforward per-mission
JSON-schema draft prompt), then run `node tools/merge-missions.js <drafts.json>
assets/missions-data.js` followed by `npm run lint`.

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
