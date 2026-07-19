# AstroLAB — Real-Hardware Test Plan

Closes the two open TODOs:

- **A.** Telescope mount bridge, end-to-end *(PC at the mount)*
- **B.** Phone-capture upload flow *(phone)*

Tick each box as you go. If a step fails, jot what happened next to it — the
notes matter more than the ticks. When A and B both pass, check off both items
in TODO.md and the job's done.

---

## A. Telescope mount bridge — end-to-end (PC)

The bridge only listens on `127.0.0.1`, so the browser driving the mount must
be **on the same PC that runs the bridge**. The phone can't drive the mount —
that's by design, not a bug.

### Before dark (optional 10-min dry run, indoors)

- [ ] In the repo folder run `node bridge/astrolab-bridge.js --sim`
- [ ] Open the **Telescope** page on the live site *on this PC*, click
      **Connect** (leave the default `http://localhost:8765`)
- [ ] Try GoTo, the slew d-pad, and STOP against the simulated mount — just to
      re-learn the controls before you're doing it in the dark

Stop the simulator (Ctrl-C) before the real run.

### Setup (at the mount)

- [ ] Mount powered on, tube roughly **level and pointed north** (no
      hand-controller alignment — the page does alignment)
- [ ] WiFi module in **Station mode** (joined your home Wi-Fi), PC on the same
      Wi-Fi
- [ ] **SkyPortal app and CPWI fully closed** — the mount accepts one
      controller at a time

### Test steps

1. - [ ] **Start the bridge:** double-click `bridge/start-bridge.cmd` (or
         `node bridge/astrolab-bridge.js`).
         **Expect:** it prints the subnet scan, finds the mount, and connects.
         *If not found:* troubleshooting section of [bridge.md](bridge.md) —
         most likely the module is still in AP mode (a `Celestron-####`
         network visible on your phone gives it away).
2. - [ ] **Connect the page:** open the Telescope page on this PC → **Connect**.
         **Expect:** status flips to connected and the **Position** panel
         starts updating live.
3. - [ ] **Send your site:** **📍 Use my location** (or type lat/lon → Send).
         **Expect:** confirmation — the bridge needs this for all sky math.
4. - [ ] **GoTo a bright star** you can identify, from the Alignment
         Assistant's star list.
         **Expect:** the mount slews and stops with the star *near* the
         eyepiece view. It won't be centered yet — that's what Sync fixes.
         ⚠️ Watch the scope the whole slew; hit **■ STOP / ABORT** if it heads
         for the tripod legs or a cable.
5. - [ ] **Center & Sync:** center the star with the **Manual Slew** d-pad at a
         low rate, then **✓ Center & Sync here**.
6. - [ ] **GoTo a second target** (GoTo panel — pick a target or enter
         coordinates).
         **Expect:** it lands in or very near the eyepiece view — clearly
         better pointing than step 4. *Note roughly how far off it is.*
7. - [ ] **Tracking:** with the **Tracking** checkbox on (Position panel),
         watch the target for 2–3 minutes.
         **Expect:** it stays in the eyepiece (the bridge re-aims every ~3 s —
         tiny periodic nudges are normal).
8. - [ ] **Manual slew:** all four d-pad directions respond; **STOP** halts.
9. - [ ] **Abort mid-slew:** start a long GoTo, hit **■ STOP / ABORT**.
         **Expect:** immediate halt.
10. - [ ] **Release & retake:** click **Disconnect**.
          **Expect:** mount released, bridge still running. *(Optional: confirm
          SkyPortal can now connect — then close it again.)* **Connect**
          retakes the mount.

**Pass =** steps 1–10 all behave as expected. Re-sync near a new target
whenever pointing drifts — last sync wins (one-point model).

---

## B. Phone-capture upload flow (phone)

Any network works — this talks to the live site, not the bridge. Have the
admin passphrase handy.

1. - [ ] On the phone, open **`astrolab-bud.pages.dev/capture`** → enter
         passphrase → **Unlock**.
         **Expect:** live camera preview appears (allow camera permission).
2. - [ ] **Camera controls:** 🔄 switch front/back camera; zoom slider if
         shown; 🔦 torch if shown. *(Torch/zoom are phone-dependent — absent is
         fine, broken is not.)*
3. - [ ] **Photo:** shutter → review screen appears → **↺ Retake** works →
         shoot again.
4. - [ ] **Fill the form:** Title and Target (both required), Type, Date,
         Tags, Notes. Tick **Feature this capture on the gallery hero**.
5. - [ ] **Upload to Observatory.**
         **Expect:** progress, then success — no silent failure.
6. - [ ] **Verify on the phone:** open **Observatory** — the capture is there,
         is the hero (featured), and opens in the lightbox.
7. - [ ] **Video:** switch mode to **Video**, record a *short* clip (keep it
         well under ~95 MB — bigger clips are rejected by design), upload with
         its own title.
         **Expect:** success; clip plays from the Observatory lightbox.
8. - [ ] **Verify on the PC:** Observatory shows both uploads; video plays.
9. - [ ] **Cleanup:** delete the test uploads from the **Admin** page (and
         un-feature anything you don't want on the hero).

**Pass =** photo and video both upload from the phone and play back on both
devices.

---

## Wrap-up

- [ ] Tick both items in `TODO.md` (or the Projects Dashboard)
- [ ] Note any pointing-accuracy numbers or quirks worth keeping in
      `NOTES.md`
