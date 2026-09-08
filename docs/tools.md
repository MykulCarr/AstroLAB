# AstroLAB tools

Small, zero-dependency Node helpers that run on your own computer. They need
nothing installed beyond [Node.js](https://nodejs.org) 18+.

## nexlab-watch.js — auto-upload folder watcher

Watches a folder (e.g. your iCap / AutoStakkert / RegiStax export folder) and
automatically uploads new finished stills and clips to the Observatory.

```
TOKEN=yourpassphrase node nexlab-watch.js "C:\path\to\exports"
```

- Uploads new **.jpg / .png / .mp4 / .webm** files as they appear.
- **Skips** non-web formats (**.tif/.tiff, .ser, .avi, .fits**) with a reminder
  to export them to PNG/JPG/MP4 first.
- Files in the folder when it starts are treated as already-handled unless you
  set `UPLOAD_EXISTING=1`.

### Config (environment variables)

| Var | Default | Meaning |
|-----|---------|---------|
| `TOKEN` | — | Your Observatory upload passphrase (**required**) |
| `WATCH_DIR` | — | Folder to watch (or pass as the first argument) |
| `SITE` | `https://astrolaboratory.net` | Site base URL |
| `TYPE` | `planet` | Default object type (`planet`/`lunar`/`dso`/`solar`) |
| `CAMERA` | `NexImage 20` | Default camera |
| `TELESCOPE` | `NexStar 8SE` | Default telescope |
| `PROCESSING` | `Stacked in AutoStakkert!3 + RegiStax 6` | Default processing note |
| `UPLOAD_EXISTING` | — | Set to `1` to also upload files already present at start |

Everything it uploads can be re-titled or edited later from the gallery's admin
controls. The matching telescope-control helper lives in [`../bridge/`](../bridge/README.md).

## seed-launches.js / seed-ical.js — refresh the caches Cloudflare can't

Two upstreams refuse Cloudflare's shared egress: Launch Library 2 rate-limits it,
and in-the-sky.org challenges it with Anubis. A GitHub runner has its own address
and gets past both, so `.github/workflows/seed-launches.yml` runs these every six
hours and pushes the results into R2. You rarely need to run them by hand.

```
SEED_TOKEN=<seed or admin token> node tools/seed-ical.js
SEED_TOKEN=<...> node tools/seed-launches.js
node tools/seed-ical.js --dry-run          # build without posting; no token needed
```

`SEED_TOKEN` is a repository secret on GitHub and a Pages secret on Cloudflare —
the two must match, and neither belongs in the repo. `ADMIN_TOKEN` also works.

**When a run emails you, read which step failed.** The seeders treat an upstream
that won't answer as a skip, not a failure: they log the reason, leave the
snapshot already in R2 alone, and exit 0, because a refresh that didn't happen is
not stale data. So a red run means something that won't fix itself — a bot
challenge, a 4xx, a rejected token — or the last step, `check-currency.js`,
finding that what the site actually serves has gone out of date. That last step
runs even when a seeder above it failed, so the email carries the diagnosis.
