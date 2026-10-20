# Real-hardware test checklists

Two end-to-end tests that can only be done with the real kit. Tick as you go;
note anything odd next to the step. If something fails, the first place to look
is listed under each test.

## 1. Telescope mount bridge

**Setup:** mount powered and on WiFi (home network or its own AP), laptop on the
same network, CPWI / SkyPortal **closed** (the mount takes one controller at a
time). A clear sky with one bright star you can name.

- [ ] Double-click `bridge/start-bridge.cmd`. The window finds the mount on its own (no `MOUNT_HOST` set) and prints its IP
- [ ] Open astrolaboratory.net/telescope/ (unlocked). The badge reads **Connected**, not Simulator
- [ ] **Use my location** fills lat/lon; **Send** — no error
- [ ] Manual Slew: ▲ ◀ ▶ ▼ each move the right way at a low rate; **STOP** halts at once
- [ ] Alignment Assistant: GoTo the bright star, centre it with the slew buttons, **✓ Center & Sync here**
- [ ] GoTo a second object from the list. It lands in (or near) the eyepiece
- [ ] Leave it 5 minutes with tracking on. The object stays in view (bridge nudges every 3 s)
- [ ] **GoTo coordinates** with typed RA/Dec (e.g. M13: 16.69 h, 36.46°) — lands correctly
- [ ] Start a GoTo and hit **■ STOP / ABORT** mid-slew — it stops
- [ ] Open another site page. The top-bar **Mount** badge shows tracking status
- [ ] **Disconnect** on the Telescope page, open SkyPortal — it can take the mount. Close it, **Connect** — the bridge takes it back
- [ ] Stop the bridge window. The badge disappears within ~1 minute

**If it fails:** `~/astrolab-bridge.log` (timestamped, kept across runs). If
auto-discovery misses the mount, set `MOUNT_HOST` to its IP and retry — and note
that as a bug, since discovery should find it.

## 2. Phone capture upload

**Setup:** phone on mobile data *and* once on WiFi, astrolaboratory.net/capture,
the passphrase to hand. Ideally pointed at the Moon or a bright planet through the
eyepiece.

- [ ] Enter the passphrase, **Unlock**. Live view appears; the browser asked for camera permission once
- [ ] 🔄 switches front/back camera; 🔦 torch toggles (if the phone has one); zoom slider works if shown
- [ ] **Photo**: take one, **↺ Retake** works, take again
- [ ] Fill Title / Target / Type / Date / Tags / Notes, **Upload to Observatory** — success message
- [ ] It appears on /observatory/ with a thumbnail, the right title and date; the full image opens
- [ ] **Video**: record ~10 s, upload — plays back on /observatory/
- [ ] **Video, long:** record ~2 minutes and upload. *Expected to fail* — see note below
- [ ] Lock the phone mid-upload of a short video, unlock — note what happens
- [ ] Repeat one photo upload on mobile data (not WiFi)
- [ ] Clean up test uploads from /admin

**Known risk — long videos:** `/capture` always sends the whole file in one
request (`/api/upload`). The function allows 200 MB, but Cloudflare's free plan
rejects any request body over **100 MB** before the function runs, and 1080p
phone video passes 100 MB in roughly a minute. `/admin` already has a chunked
upload for big files; `/capture` doesn't. If the long-video step fails with
413 / "too large", that's this — fix by reusing admin's chunked path.

**If it fails:** browser DevTools on the phone (Chrome → `chrome://inspect` from
the laptop) shows the failing request and its status.
