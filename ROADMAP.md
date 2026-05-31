# AstroLAB Roadmap

> A growing astronomy **library** + a personal **observatory gallery**, with optional
> live **telescope comms** down the road. Built on the existing HAPPENING NOW static site.

## Vision — three pillars
- **A. The Library** — the existing live-data + reference wing (sky map, calendar, events,
  launches, headlines, Artemis), expanded into easy-to-read reference pages.
- **B. My Observatory** — gallery of photos/video captured through the scope. *(active focus)*
- **C. Telescope Comms** — optional admin interface to point/control the mount. *(deferred)*

## Gear → role (these are two different jobs)
| Gear | Job | Output | Native software |
|---|---|---|---|
| Celestron NexStar 8SE | mount / optics | — | NexStar+ HC |
| SkyPortal WiFi | **control** (GoTo/slew, NexStar protocol over TCP) | — | SkyPortal app |
| NexYZ DX 3-axis kit | **capture** (phone over eyepiece) | phone JPEG/HEIC/MP4 | phone camera |
| NexImage 20 | **capture** (USB solar-system imager) | AVI/SER + stacked stills | iCap + AutoStakkert/RegiStax |

## Decisions
- **Phased, gallery-first.** Build the library/gallery before any live mount control.
- **Hosting: Cloudflare** — Pages (site) + R2 (media, no egress fees) + D1/KV (metadata)
  + Access (admin auth). Free → low cost; reuses the existing CF Worker account.
- **Control vs. capture are separate subsystems** — the admin area must not conflate them.
- Browser can't open raw TCP or grab the NexImage USB cam → live control needs a **local bridge**;
  NexImage capture/stacking stays in native software and the site shows the finished uploads.

---

## Phase 0 — Foundations
- [x] Put the project under version control (`git init`)
- [x] Rebrand HAPPENING NOW → AstroLAB; remove dead sibling-site references (`manifest.json`, `robots.txt`, `sw.js`, legal pages)
- [x] New design system + shared shell (`assets/astro.css`, `assets/astro-shell.js`)
- [x] Page scaffold: Home splash + Sky / Observatory / Missions / Library (stubs)
- [x] Home splash wired to live data (launches, headlines, events, calendar)
- [x] Harvest sky map → `sky.html` (clean `assets/sky.js` + `assets/sky.css`, self-contained location)
- [x] Harvest Artemis tracker → `missions.html` (clean `assets/missions.js` + `assets/missions.css`)
- [x] Cloudflare Pages deploy — **live at https://astrolab-bud.pages.dev** (project `astrolab`, direct upload via wrangler). Redeploy: `wrangler pages deploy . --project-name astrolab --branch main`

## Phase 1 — My Observatory gallery  *(ACTIVE)*
- [x] Define media metadata model (`data/observatory.json` schema)
- [x] Public gallery UI — filterable grid + lightbox (`observatory.html` + `assets/observatory.{js,css}`); mock captures with placeholders ready to swap for real media
- [x] R2 bucket `astrolab` (media + `captures.json` manifest), bound as `MEDIA` via `wrangler.toml`
- [x] Admin upload page at `/admin` — passphrase-gated (secret `ADMIN_TOKEN`)
- [x] Functions: `/api/upload`, `/api/captures`, `/api/delete`, `/media/*`; gallery reads live manifest (falls back to sample captures when empty)
- [x] Admin polish: delete button, gear presets, client-side thumbnail generation (image + video), video support
- [x] Big-file chunked upload (>80 MB) via R2 multipart (`/api/mpu-create|part|complete`, 25 MB parts)
- [x] Admin storage meter (R2 usage vs 10 GB) + per-card edit & delete (`/api/storage`, `/api/update`)
- [ ] *(later, optional)* Cloudflare Access hardening, custom domain
- Note: CLI `wrangler r2` and the Pages `MEDIA` binding resolve to different namespaces — manage media **through the app's Functions**, not the CLI.

## Phase 2 — Library  *(complete)*
- [x] Library hub (`library.html`)
- [x] This Month's Sky — moon phases + live "Tonight's Top Targets" from the In-The-Sky feed (`thismonth.html`)
- [x] Messier Catalog — all 110 objects, filterable/searchable (`messier.html`, `data/messier.json`)
- [x] Observing Guides — six how-tos tuned to the NexStar/NexImage/NexYZ kit (`guides.html`)
- [x] Glossary — 39 searchable definitions (`glossary.html`, `data/glossary.json`)

## Phase 3 — Telescope comms  *(in progress)*
- [x] Local bridge — HTTP/JSON ↔ NexStar TCP (`bridge/astrolab-bridge.js`, zero-dep, CORS+PNA, `--sim` mode)
- [x] Operator console (`telescope.html`) — connection status, RA/Dec + Az/Alt readout, manual slew D-pad, GoTo (targets/coords), tracking, STOP/ABORT. Verified against the simulator.
- [ ] **Verify the real NexStar TcpMount against actual hardware** (protocol implemented but untested on the mount)
- [ ] Live GoTo target library with planet ephemeris; sync; safety limits (no slew below horizon)

## Phase 4 — Capture integrations  *(in progress)*
- [x] In-browser phone capture (`capture.html`) — getUserMedia preview, photo/video, zoom/torch, thumbnail, upload via `/api/upload`. Camera path needs a real-device test.
- [x] Folder-watch helper (`tools/nexlab-watch.js`) — auto-uploads new finished stills/clips from the iCap/RegiStax export folder. Verified.
- [x] EXIF auto-extraction (`lib/exif.mjs` → `upload.js`) — fills blank exposure/date from JPEG EXIF. Verified live.
- [ ] *(optional, paid)* Cloudflare Stream for universal video transcoding — deferred; not worth the cost at current scale
