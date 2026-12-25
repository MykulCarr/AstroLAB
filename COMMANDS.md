# AstroLAB commands

Read by the Projects Dashboard (the >_ button); only the `- cmd:` lines count.
All run from `C:\TEMP\Projects\AstroLAB` unless the line says otherwise. No local
dev server is listed: `wrangler pages dev` does not serve this project (see
docs/NOTES.md), so try changes on beta instead.

## Sites
- site: AstroLAB, the public site | external: https://astrolaboratory.net/
- site: AstroLAB admin page (behind Cloudflare Access) | external: https://astrolaboratory.net/admin
- site: AstroLAB, the public site (www, redirects to the bare domain) | external: https://www.astrolaboratory.net/
- site: AstroLAB, the public site (Cloudflare Pages address) | external: https://astrolab-bud.pages.dev/
- site: AstroLAB beta (behind Cloudflare Access, own R2 bucket) | external: https://beta.astrolaboratory.net/
- site: AstroLAB rework checklist, on beta | external: https://beta.astrolaboratory.net/concepts/progress
- site: AstroLAB rework checklist and cards, straight from OEMMEO | internal: https://oemmeo.tailb6b9cd.ts.net:8447/concepts/progress
- site: AstroLAB pages for Mike to look up | internal: https://oemmeo.tailb6b9cd.ts.net:8447/lookups
- site: AstroLAB beta (Cloudflare Pages address, behind Access) | external: https://beta.astrolab-bud.pages.dev/

The site itself runs only on Cloudflare. The two tailnet addresses show the beta workspace and the lookup
list from OEMMEO (`C:\TEMP\AstroLAB-card-work\tailnet\server.mjs`, read only, tailnet only, started by the
scheduled task "AstroLAB rework pages"). The telescope
bridge (`node bridge/astrolab-bridge.js`) listens on `http://localhost:8765`
only (bound to 127.0.0.1, started by hand), so it has no site line.
`/admin` exists on the custom domains only (`astrolab-bud.pages.dev/admin` is 404).

## Check and test
- cmd: Restart the rework pages on Tailscale | where: OEMMEO, PowerShell | run: Start-ScheduledTask 'AstroLAB rework pages'
- cmd: Run the admin + security tests | where: OEMMEO, PowerShell | run: npm test
- cmd: Lint all JS (must be clean before committing) | where: OEMMEO, PowerShell | run: npm run lint
- cmd: Unit-test the CORS and private-gate security helpers | where: OEMMEO, PowerShell | run: node tools/test-security.mjs
- cmd: Check the CSP in _headers covers every external host the site loads | where: OEMMEO, PowerShell | run: node tools/check-csp.mjs
- cmd: Screenshot a beta page at phone, tablet and desktop size, report script errors | where: OEMMEO, PowerShell | run: node tools/beta-shot.mjs /sky
- cmd: Screenshot the live site page instead of beta | where: OEMMEO, PowerShell | run: node tools/beta-shot.mjs /sky --live

## Deploy
- cmd: Deploy to beta (beta.astrolaboratory.net, own R2 bucket) | where: OEMMEO, PowerShell | run: npm run deploy:beta
- cmd: Copy live's launches, fireballs, meteors, feed, calendar and digest into beta, so beta matches live for a comparison | where: OEMMEO, PowerShell | run: npm run beta:data
- cmd: Deploy to live (astrolaboratory.net), then prune old copies | where: OEMMEO, PowerShell | run: npm run deploy
- cmd: Dry-run the prune of old deployment copies (keeps newest 5) | where: OEMMEO, PowerShell | run: npm run prune
- cmd: Check the wrangler the deploy scripts run is current | where: OEMMEO, PowerShell | run: node tools/deploy-tools-fresh.mjs

## Health and logs
- cmd: Run the site health check without sending email | where: OEMMEO, PowerShell | run: node tools/health.mjs --dry-run
- cmd: Is the Site health workflow passing (within 2 days) | where: OEMMEO, PowerShell | run: node tools/workflow-fresh.mjs health.yml 2
- cmd: Is the Seed caches workflow passing | where: OEMMEO, PowerShell | run: node tools/workflow-fresh.mjs seed-launches.yml 2
- cmd: Is the Sky-tonight digest coming from the ai-engine | where: OEMMEO, PowerShell | run: node tools/digest-fresh.mjs 2
- cmd: Recent runs of every GitHub Actions workflow | where: OEMMEO, PowerShell | run: gh run list --limit 15
- cmd: Re-run a scheduled workflow now (health, seed-launches, sky-digest, weekly-digest, curation-check) | where: OEMMEO, PowerShell | run: gh workflow run health.yml
- cmd: Live log of the Pages Functions on production | where: OEMMEO, PowerShell | run: npx --yes wrangler@latest pages deployment tail --project-name astrolab
- cmd: Sky-alerts log (last 30 lines) | where: OEMMEO, PowerShell | run: Get-Content $HOME\astrolab-alerts.log -Tail 30

## Curation (weekly, by hand)
- cmd: Headlines from the last 14 days that name a Missions/Currents entry | where: OEMMEO, PowerShell | run: node tools/news-vs-pages.mjs --days 14
- cmd: Scheduled mission milestones coming up or passed | where: OEMMEO, PowerShell | run: node tools/milestones.mjs
- cmd: Curated content that has gone quiet or stale | where: OEMMEO, PowerShell | run: node tools/check-curated.js
- cmd: Anything shown as "current" that is out of date | where: OEMMEO, PowerShell | run: node tools/check-currency.js
- cmd: Check every outbound link still resolves | where: OEMMEO, PowerShell | run: node tools/check-links.js

## Sky alerts and telescope bridge (OEMMEO only)
- cmd: Run the sky-alerts task now (every 30 min otherwise) | where: OEMMEO, PowerShell | run: schtasks /run /tn "AstroLAB sky alerts"
- cmd: Show what sky alerts would send, send nothing | where: OEMMEO, PowerShell | run: node bridge/sky-alerts.js --dry-run
- cmd: Send one test alert to Home Assistant | where: OEMMEO, PowerShell | run: node bridge/sky-alerts.js --test
- cmd: Start the telescope bridge (Celestron mount, same network) | where: OEMMEO, PowerShell | run: node bridge/astrolab-bridge.js
- cmd: Let the worker finish one AstroLAB to-do by itself, such as the next card (change 1 to do more) | where: OEMMEO, PowerShell | run: cd C:\Users\mwcdo\source\repos\projects-dashboard; python sync/worker.py --project astrolab --max 1
