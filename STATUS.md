# Status — AstroLAB

Read by the Projects Dashboard's sync. Only the `key: value` lines are parsed;
prose around them is ignored. Rewrite this at the end of a session — a STATUS
older than the last commit counts against the project in the ranking.

updated: 2026-12-25
health: ok
next: the content rework on beta: Mike picks one of three site-menu mockups, then it is built for every page (docs/HANDOFF.md); the Apennine Mountains, Aristarchus and Plato wait for approval on /concepts/progress; Clavius, Mare Crisium and Theophilus are next; Mike looks over the 81 impact cards when he likes; flip Roman to science operations once NASA confirms (by Jan 1, 2027; the milestone email flags it); work down the Currents backlog (44 of 56 entries never checked); keep the weekly curation pass; then the Observatory / media / Telescope sit-down with Mike (also the audience decision)
blocked:
capabilities: live space weather, near-Earth object tracking, mission and launch schedules, fireball archive since 1988 and nightly meteor counts, interactive star chart with tap-to-identify and a tonight planner, public sources & freshness page, astrophotography gallery, LAN bridge to a physical telescope mount, owner email alerts, weekly digest with a news-vs-pages check, a Saturday news email (missions + Deep Sky subjects from agency and observatory feeds), 6-hourly site health checks, comet orbits and close approaches (MPC list refreshed daily from OEMMEO + JPL), a public GitHub repo with README and MIT licence, US date/time format site-wide, a site-wide glossary with hover hints and official links, a Deep Sky explainer (12 fact-checked topics) with full pages for supernovae, black holes, fast radio bursts, gamma-ray bursts and magnetars, beta screenshots past Cloudflare Access, owner view included (tools/beta-shot.mjs --owner), a by-hand copy of live data into beta (npm run beta:data), a Planets page plus a full page per planet (tonight, where it is in its orbit, coming events, exploration history) and a Moon page, 13 big-observatory program pages, 12 famous-comet pages, a page per mission (/mission?id=…), Our Place in Space scale tour, a 162-mission catalogue with live positions for 23 spacecraft, scheduled-milestone alerts, a weekly dead-link sweep

Notes on the three judgement lines, so the next session doesn't have to re-derive them:

- **health `ok`** — nothing is broken. Seed caches now retries LL2 gateway
  timeouts (the cause of its November failures), the curation check passes, and
  the 6-hourly Site health job watches uptime, the beta gate, deploy copies and
  free-tier use (about 7% of the Functions allowance on 2026-11-19).
- **`next`** — the feedback form shipped 2026-11-22; on 2026-11-23 the milestone watch and 44 new missions went live; the rest-of-site rework is done and live (see docs/NOTES.md
  2026-11-20); only the owner pages (Observatory/media/Telescope) remain.
- **`blocked` is empty on purpose.** The two real-hardware tests (mount bridge,
  phone-capture upload) wait on physical access to the scope, not on a decision
  or a third party — they don't stall anything else, so they aren't a block.
