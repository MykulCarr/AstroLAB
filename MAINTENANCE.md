# Maintenance — what keeps AstroLAB working

The Projects Dashboard reads only the `- check:` and `- dep:` lines below; the
prose is for people. 404'd on the site by `functions/_middleware.js`.

Most upkeep is automated. **Site health** (`tools/health.mjs`, every 6 h) emails
Mike when the site or beta stops answering, the private pages or old deploy
copies stop being hidden, a scheduled workflow fails twice in a row, Cloudflare
free-tier use nears its limit, the certificate or domain nears expiry, or a
mission milestone we listed as scheduled has gone by with the page unchanged. So
most dependencies below are watched by it; the ones it can't see are marked.

## Recurring checks

- check: Site up, beta and private pages gated, deploy copies gated, free-tier usage | every: 1d | auto: Site health workflow every 6 h (GitHub often runs it only once or twice a day, so 2 days of slack), emails on a problem and on all-clear | run: node tools/workflow-fresh.mjs health.yml 2
- check: Live site answers | every: 1d | auto: the dashboard fetches it | probe: https://astrolaboratory.net/
- check: Seed caches (launch and sky-calendar snapshots, fireball and meteor archives, What's New feed, instant alerts) refresh | every: 1d | auto: Seed caches workflow every 6 h; Site health flags it failing twice running | run: node tools/workflow-fresh.mjs seed-launches.yml 2
- check: Comet list refreshed (home comet tile, /comets) | every: 1d | auto: The dashboard runs it on OEMMEO; the MPC refuses GitHub and Cloudflare, so it can't run in a workflow; Site health emails if the copy is 7+ days old | run: node tools/refresh-comets.mjs
- check: Sky-tonight digest refreshes from the ai-engine | every: 1d | auto: Sky-tonight digest workflow daily 22:00 UTC (over Tailscale); passes only when the live digest says source ai | run: node tools/digest-fresh.mjs 2
- check: Curation pass — run tools/news-vs-pages.mjs, update Missions/Currents/Impacts/Skywatch from official sources, set checked + reviewed | every: 1w | auto: Curation check workflow (Mondays) fails when a curated file is 30+ days unedited or a sentence still looks ahead to a past date; the weekly digest email repeats it | run: node tools/workflow-fresh.mjs curation-check.yml 8
- check: Outbound links resolve (agencies move pages: ESA's 2026 reshuffle broke five) | every: 1w | auto: Curation check workflow (Mondays) runs tools/check-links.js, retries once, emails if anything is still dead | run: node tools/workflow-fresh.mjs curation-check.yml 8
- check: Open questions — re-search each, resolve or pause | every: 2w | last: 2026-12-28 | auto: listed in the Monday Curation check and the Sunday digest; fails if one sits 60 days
- check: Weekly digest email (fireballs, meteors, launches, mission changes) arrives | every: 1w | auto: Weekly digest workflow, Sundays | run: node tools/workflow-fresh.mjs weekly-digest.yml 8
- check: Docs (docs/EXECUTIVE-SUMMARY, ENGINEERING-SUMMARY, STRUCTURE) still match the code | every: 1w | last: 2026-12-28
- check: Deploy tools are current (wrangler; no npm dependencies, so npm outdated/audit have nothing to check — deploy:beta before main) | every: 1m | auto: deploy scripts call wrangler@latest; tools/deploy-tools-fresh.mjs fails if the wrangler they run is behind (npm outdated can't see it: wrangler runs via npx, not a dependency) | run: node tools/deploy-tools-fresh.mjs
- check: Old Cloudflare Pages deployments pruned to the newest 5 | every: 1w | auto: npm run deploy chains tools/prune-deploys.mjs; --check fails if any are left over | run: node tools/prune-deploys.mjs astrolab --check
- check: Planet facts — re-check moon counts on NASA's per-planet moons pages, update data/planet-facts.json `checked` and /sources `reviewed` | every: 3m | last: 2026-11-21
- check: Review vendored libraries (d3-celestial 0.7.35 in assets/vendor) for fixes worth taking | every: 1y | last: 2026-10-11
- check: Clean-up pass — delete scratch/temp files, split files over ~600 lines, make sure nothing (workflows, timers, polling) runs more often than it needs to | every: 1m | last: 2026-12-12

## Dependencies

- dep: Domain astrolaboratory.net, registered at Cloudflare with auto-renew on (confirmed by Mike 2026-11-21) | why: if it lapses the whole site goes down and its site-analytics counts stop; Site health warns 45 days before expiry | expires: 2027-08-18
- dep: HTTPS certificate for astrolaboratory.net | why: browsers refuse the site; Cloudflare renews it itself, Site health warns under 14 days | expires: 2027-01-14
- dep: GH_TOKEN, the fine-grained GitHub token (AstroLAB only, Actions read+write) set as a production Pages secret | why: /admin can't show job runs or Run now without it; the rest of the site is unaffected | expires: 2027-12-13
- dep: Cloudflare Pages project astrolab + R2 buckets (astrolab, astrolab-beta) | why: hosting, Functions, archives; free tier
- dep: Cloudflare Access on beta.astrolaboratory.net and *.astrolab-bud.pages.dev | why: the only thing keeping beta and old deploy copies private (Site health checks they answer 302)
- dep: YouTube Data API key (GitHub secret YOUTUBE_KEY) | why: YouTube finds in the digest's "Media for event cards"; without it the scan quietly uses the news feeds only
- dep: Cloudflare Access service token in ~/.secrets/astrolab/beta-access.json | why: tools/beta-shot.mjs screenshots of beta; not watched by Site health. Expiry assumes the 1-year default duration | expires: 2027-11-19
- dep: GitHub secret CF_API_TOKEN (Cloudflare, Pages + Analytics read) | why: Site health's deploy-copy and free-tier checks; if it was created with an expiry, add it here
- dep: GitHub secrets SMTP_USER / SMTP_PASS (Gmail app password) / ALERT_TO | why: every owner email (health, alerts, digest); an app password dies if the Google password changes or 2-step is turned off — alerts and the digest then fall back to GitHub issues, and Site health fails so GitHub's own failure email goes out
- dep: GitHub secret SEED_TOKEN + Pages secret of the same value | why: the seeders' writes to /api/*-seed are refused without it
- dep: GitHub secrets TAILSCALE_OAUTH_CLIENT_ID / TAILSCALE_OAUTH_SECRET | why: the Sky-tonight digest runner joins the tailnet to reach the ai-engine
- dep: AI Engine and Tools (ai-engine) on the tailnet | why: writes the daily Sky-tonight digest; when down, the last digest stays up
- dep: Free external feeds — JPL (SBDB, CNEOS fireballs, NEO, Horizons), The Space Devs, Spaceflight News API, NOAA SWPC, Helioviewer, Open-Meteo, In-The-Sky.org, Sodankylä all-sky | why: live sections go stale; seeded snapshots in R2 cover short outages
- dep: GitHub Actions on the AstroLAB repo | why: every scheduled job above
- dep: MEOOEM on the tailnet, reached over SSH as `meooem`, with room in ~/Backups/astrolab-card-work | why: holds the only second copy of the unapproved cards; the nightly copy stops without it
- dep: ~/.secrets/astrolab/astrolab-alerts.json and bridge/sky-alerts.js on OEMMEO | why: Home Assistant "worth going outside" pings (only once the webhook is set up)
- check: Skywatch scan queues sightings for /admin review | every: 1w | auto: Skywatch scan workflow, nightly 09:30 UTC | run: node tools/workflow-fresh.mjs skywatch-scan.yml 3
- check: Card work (the `sketches` branch, the beta-desk and card-work folders) copied to MEOOEM | every: 1d | auto: scheduled task "AstroLAB card backup" on OEMMEO, 2:30 am nightly (or when the PC next wakes), keeps the newest 14 copies; fails when the newest is over 2 days old; log in ~/astrolab-backup.log | keep: yes | run: node tools/backup-cards.mjs --check 2
- check: Rework pages answer on Tailscale | every: 1w | auto: scheduled task on OEMMEO restarts them every 30 minutes | probe: http://127.0.0.1:8447/lookups
