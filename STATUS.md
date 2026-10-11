# Status — AstroLAB

Read by the Projects Dashboard's sync. Only the `key: value` lines are parsed;
prose around them is ignored. Rewrite this at the end of a session — a STATUS
older than the last commit counts against the project in the ranking.

updated: 2026-10-11
health: ok
next: Work the 10 open questions in tools/open-questions.json (first real chance: BepiColombo's Mercury arrival after 21 Nov 2026), then decide on visitor alert subscriptions
blocked:
capabilities: live space weather, near-Earth object tracking, mission and launch schedules, fireball archive since 1988 and nightly meteor counts, interactive star map, astrophotography gallery, LAN bridge to a physical telescope mount, owner email alerts and weekly digest

Notes on the three judgement lines, so the next session doesn't have to re-derive them:

- **health `ok`** — nothing is broken. The six-hourly `Seed caches` workflow has
  run clean since 2026-09-08, the currency check guards against silent staleness,
  and the Cloudflare cost watch closed at ~1.4% of the Functions free tier.
- **`next`** is the last unfinished item from the Space Weather batch; the four
  sibling tiles/hints all shipped.
- **`blocked` is empty on purpose.** The two real-hardware tests (mount bridge,
  phone-capture upload) wait on physical access to the scope, not on a decision
  or a third party — they don't stall anything else, so they aren't a block.
