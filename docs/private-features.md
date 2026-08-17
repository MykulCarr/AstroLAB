# Owner-only feature copy (removed from the public site)

This is the verbatim `help.html` copy describing **Observatory**, **Capture**, and
**Telescope** — the pages gated by
[`functions/lib/private-gate.js`](../functions/lib/private-gate.js).

It was removed from `help.html` when the site went public (launch Phase 1) so
visitors don't read about features they can't reach. It is kept here — `docs/` is
404'd by `functions/docs/_middleware.js` and never served — so it can be pasted
straight back if those pages are ever released publicly.

**To restore:** drop the "What's inside" entries back into the list in `help.html`
(after The Sky, before Missions), restore the fuller wording in the About and
How-it-was-built paragraphs, and re-add the Companion tools section.

---

## What's inside — entries

```html
<p><b>🔭 Observatory</b> — a gallery of astrophotography captured through the scope, with filtering, search, and a featured hero. A private, passphrase-gated admin area uploads photos and video (auto-generated thumbnails, chunked big-file upload, per-capture edit/delete, and a storage meter), and a shot's exposure and date are read automatically from its EXIF.</p>
<p><b>📸 Capture</b> — a mobile page that uses your phone's camera to shoot straight through the eyepiece on the NexYZ and upload to the Observatory on the spot — best for the Moon and bright planets.</p>
<p><b>🛰️ Telescope</b> — an operator console that drives a NexStar mount through a small local bridge: alignment assistant (send time/location, sync on stars), GoTo, manual slew, position readout, and tracking.</p>
```

## About AstroLAB — original opening line

```html
<p>AstroLAB is a personal astronomy dashboard, observatory, and sky guide — a single place that pulls together what's happening overhead right now, a gallery of everything captured through the telescope, a reference library, and an operator console to drive the mount.</p>
```

## How it was built — original second and third paragraphs

```html
<p>It runs on <b>Cloudflare Pages</b> (static hosting). The Observatory's uploads, storage, and gallery data are powered by <b>Cloudflare Functions</b> and an <b>R2</b> bucket, with a passphrase-gated admin area; uploads can come from the admin form, straight from a phone's camera, or an automatic folder watcher, and EXIF is read on the server to fill in a shot's settings. Live data comes straight from public APIs in the browser; the astronomical calendar is proxied through a small Function. The Telescope feature adds a zero-dependency local Node "bridge" that relays the NexStar protocol over TCP to the mount.</p>
<p>It was built in phases — foundations, the Observatory and its upload backend, the Library, the telescope comms, and capture integrations — as an evolving personal project, and it keeps growing.</p>
```

## Companion tools — whole section

```html
<!-- COMPANION TOOLS -->
<section class="card legal">
  <h2>Companion tools (run on your computer)</h2>
  <p>Two small, zero-dependency Node scripts live alongside the site for the things a browser can't do on its own. Both run locally, talk to the site over the network, and need nothing installed beyond <a href="https://nodejs.org" target="_blank" rel="noopener">Node.js</a>.</p>
  <p><b>🔭 Telescope bridge</b> — <code>bridge/astrolab-bridge.js</code>. Relays the NexStar protocol to your mount so the Telescope page can drive it. Run <code>node astrolab-bridge.js</code> (or <code>--sim</code> to try it with no hardware); full setup is in <code>bridge/README.md</code>.</p>
  <p><b>📁 Folder watcher</b> — <code>tools/nexlab-watch.js</code>. Watches your iCap / AutoStakkert / RegiStax export folder and auto-uploads new finished stills and clips to the Observatory. Run <code>TOKEN=yourpassphrase node nexlab-watch.js "C:\path\to\exports"</code>. It skips non-web formats (TIFF, AVI, SER) with a reminder to export them to PNG/JPG/MP4.</p>
</section>
```
