# Status — AstroLAB

Read by the Projects Dashboard's sync. Only the `key: value` lines are parsed;
prose around them is ignored. Rewrite this at the end of a session — a STATUS
older than the last commit counts against the project in the ranking.

updated: 2027-01-02
health: ok
next: the content rework on beta: Missions is finished, all 167 cards and its page; Launches and The Frontier are under way, built by the dashboard's worker since January 2 (Mike's pick): 12 launch sites, Falcon 9, Soyuz and Saturn V are on beta, Long March is next (docs/LAUNCHES-LIST.md); Mike looks over the 81 impact cards when he likes; flip Roman to science operations once NASA confirms (not yet as of Jan 2, 2027; it is on the open-questions list, re-searched weekly); work down the Currents backlog (44 of 56 entries never checked); keep the weekly curation pass; then shape the site for teachers and students, the audience Mike picked
blocked:
capabilities: live space weather, near-Earth object tracking, mission and launch schedules, fireball archive since 1988 and nightly meteor counts, interactive star chart with tap-to-identify and a tonight planner, public sources & freshness page, owner email alerts, weekly digest with a news-vs-pages check, a Saturday news email (missions + Deep Sky subjects from agency and observatory feeds), 6-hourly site health checks, comet orbits and close approaches (MPC list refreshed daily from OEMMEO + JPL), a public GitHub repo with README and MIT licence, US date/time format site-wide, a site-wide glossary with hover hints and official links, a Deep Sky explainer (12 fact-checked topics) with full pages for supernovae, black holes, fast radio bursts, gamma-ray bursts and magnetars, beta screenshots past Cloudflare Access, a by-hand copy of live data into beta (npm run beta:data), a Planets page plus a full page per planet (tonight, where it is in its orbit, coming events, exploration history) and a Moon page, 13 big-observatory program pages, 12 famous-comet pages, a page per mission (/mission?id=…), Our Place in Space scale tour, a 162-mission catalogue with live positions for 23 spacecraft, scheduled-milestone alerts, a weekly dead-link sweep

Notes on the three judgement lines, so the next session doesn't have to re-derive them:

- **health `ok`** — nothing is broken. Seed caches now retries LL2 gateway
  timeouts (the cause of its November failures), the curation check passes, and
  the 6-hourly Site health job watches uptime, the beta gate, deploy copies and
  free-tier use (about 7% of the Functions allowance on 2026-11-19).
- **`next`** — the feedback form shipped 2026-11-22; on 2026-11-23 the milestone watch and 44 new missions went live; the rest-of-site rework is done and live (see docs/NOTES.md
  2026-11-20) and the telescope pages moved to their own project, Celestron Manager, on 2026-12-27.
- **`blocked` is empty on purpose.** Nothing waits on a third party.
