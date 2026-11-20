# Status — AstroLAB

Read by the Projects Dashboard's sync. Only the `key: value` lines are parsed;
prose around them is ignored. Rewrite this at the end of a session — a STATUS
older than the last commit counts against the project in the ranking.

updated: 2026-11-20
health: ok
next: Resume the stopped Currents detail-views workflow (6 programs) and add them; then the Missions rework; then Observatory/media/Telescope
blocked:
capabilities: live space weather, near-Earth object tracking, mission and launch schedules, fireball archive since 1988 and nightly meteor counts, interactive star chart with tap-to-identify and a tonight planner, public sources & freshness page, astrophotography gallery, LAN bridge to a physical telescope mount, owner email alerts, weekly digest with a news-vs-pages check, 6-hourly site health checks, comet orbits and close approaches (MPC + JPL), a site-wide glossary with tap-to-define terms, beta screenshots past Cloudflare Access (tools/beta-shot.mjs)

Notes on the three judgement lines, so the next session doesn't have to re-derive them:

- **health `ok`** — nothing is broken. Seed caches now retries LL2 gateway
  timeouts (the cause of its November failures), the curation check passes, and
  the 6-hourly Site health job watches uptime, the beta gate, deploy copies and
  free-tier use (about 7% of the Functions allowance on 2026-11-19).
- **`next`** — the rest-of-site rework is mostly done and live (see docs/NOTES.md
  2026-11-20); Currents detail views, Missions and the owner pages remain.
- **`blocked` is empty on purpose.** The two real-hardware tests (mount bridge,
  phone-capture upload) wait on physical access to the scope, not on a decision
  or a third party — they don't stall anything else, so they aren't a block.
