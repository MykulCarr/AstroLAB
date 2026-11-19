# Status — AstroLAB

Read by the Projects Dashboard's sync. Only the `key: value` lines are parsed;
prose around them is ignored. Rewrite this at the end of a session — a STATUS
older than the last commit counts against the project in the ranking.

updated: 2026-11-19
health: ok
next: Recheck the dated open questions (Roman first images 7 Dec, BepiColombo after 10 Dec, Vulcan cause); then start the rest-of-site rework (review all sections, worst first)
blocked:
capabilities: live space weather, near-Earth object tracking, mission and launch schedules, fireball archive since 1988 and nightly meteor counts, interactive star chart with tap-to-identify and a tonight planner, public sources & freshness page, astrophotography gallery, LAN bridge to a physical telescope mount, owner email alerts, weekly digest with a news-vs-pages check, 6-hourly site health checks

Notes on the three judgement lines, so the next session doesn't have to re-derive them:

- **health `ok`** — nothing is broken. Seed caches now retries LL2 gateway
  timeouts (the cause of its November failures), the curation check passes, and
  the 6-hourly Site health job watches uptime, the beta gate, deploy copies and
  free-tier use (about 7% of the Functions allowance on 2026-11-19).
- **`next`** — the Sky rework is done and live; TODO.md holds the rest (comets
  page, richer object cards, more Currents detail views, the site-wide rework).
- **`blocked` is empty on purpose.** The two real-hardware tests (mount bridge,
  phone-capture upload) wait on physical access to the scope, not on a decision
  or a third party — they don't stall anything else, so they aren't a block.
