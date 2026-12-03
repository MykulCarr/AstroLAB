# AstroLAB Telescope Bridge

A tiny, zero-dependency Node script that lets the AstroLAB website drive your
Celestron NexStar mount. The browser can't talk to the mount directly (no raw
TCP), so this bridge runs on a computer on the same network as the mount and
relays commands. By default it **finds the mount on your Wi-Fi automatically** —
no IP to look up.

```
Browser (AstroLAB Telescope page)
        │  HTTP/JSON  →  http://localhost:8765
        ▼
  astrolab-bridge.js   (this script)
        │  Celestron AUX protocol over TCP (port 2000)
        ▼
  SkyPortal WiFi module  →  NexStar 8SE mount
```

The WiFi module speaks Celestron's internal **AUX packet protocol** — the same
binary language CPWI and SkyPortal use (the friendlier ASCII "hand controller"
protocol only exists on the hand controller's serial port). The motor boards
only know their own axis angles, so the bridge does the sky math itself:
RA/Dec ⇄ Alt/Az from your site location and the clock, one-point sync
alignment, and a software tracking loop that re-aims every few seconds.

## Requirements
- [Node.js](https://nodejs.org) 18+ (one-time install).

## Try it with no hardware (simulator)
```
node astrolab-bridge.js --sim
```
Then open the **Telescope** page on AstroLAB and click **Connect**
(default `http://localhost:8765`). You'll see a simulated mount you can GoTo
and slew — handy for learning the controls.

## Run it for real — step by step

Each step says **where** you do it: 📱 phone, 🔭 the mount itself, or 💻 the
PC (the bridge only listens on `127.0.0.1`, so the browser driving the mount
must be on the same PC that runs the bridge — the phone can't drive it).

**One-time setup — put the mount on your home Wi-Fi**

1. 🔭 Power on the mount, tube level and roughly pointed north. No hand-controller
   alignment is needed; you align from the Telescope page.
2. 📱 Open the Celestron **SkyPortal** app → connect to the mount's own
   `Celestron-####` Wi-Fi → in the app's WiFi settings choose *connect to existing
   network* (Station mode) and pick your home Wi-Fi.
3. 📱 Join your phone back to home Wi-Fi, confirm the app still sees the mount,
   then **fully close the app** (swipe it away). The mount serves one controller
   at a time, so a phone app that is still open will block the bridge.

**Every session**

4. 🔭 Power on the mount. Wait ~30 seconds for its Wi-Fi module to join.
5. 📱 **Force-close the Celestron app** if it is open (see step 3).
6. 💻 Make sure the PC is on the **same Wi-Fi** as the mount (not a guest network).
7. 💻 Double-click `bridge/start-bridge.cmd` (or run `node bridge/astrolab-bridge.js`).
   A black window opens and **must stay open** while you observe.
8. 💻 Read the window. The good outcome is, in order:
   `Checking last-known mount… still there.` (or `Looking for your mount on
   192.168.x.0/24… found at 192.168.x.x.`) → `Connecting to …… connected.` →
   `🔭 AstroLAB bridge running`. If you see `not found` or `FAILED`, jump to
   *If it can't connect* below.
9. 💻 In your browser open the AstroLAB **Telescope** page. The URL box should read
   `http://localhost:8765`; click **Connect**. The badge changes from *Bridge
   offline* to connected and the console panels appear.
10. 💻 **Alignment Assistant → 1. Site:** click **📍 Use my location** (or type lat/lon
    and click **Send**). The bridge needs this for all its sky math.
11. 💻 **Alignment Assistant → 2. Star:** pick a bright star, click **GoTo**, then use
    the ▲ ◀ ▶ ▼ pad (**Manual Slew**, rate slider 1–9) until it is centred in the
    eyepiece, then click **✓ Center & Sync here**. *Alignment* now shows aligned.
12. 💻 Tick **Tracking**. Choose a target under **GoTo** and click **GoTo selected
    target** (or enter RA/Dec and click **GoTo coordinates**).
13. 💻 Keep eyes on the scope while it slews. **■ STOP / ABORT** stops it instantly.
14. 💻 To use the phone app again, release the mount from the Telescope page (the
    bridge keeps running), then open the app. Take it back with the page's Connect.
15. 💻 When finished, close the black bridge window, then power off the mount.

### If it can't connect

Everything the bridge prints is also saved with timestamps to
**`astrolab-bridge.log` in your user folder** (`C:\Users\<you>\astrolab-bridge.log`;
the previous one is kept as `.log.old` once it passes 1 MB). It records each
start, discovery result, connect success or failure, dropped mount connection,
and any command that failed — so after a bad night, open that file first.

Match what the window (or log) said:

- **`Nothing answered on port 2000`** — the mount isn't reachable. Check it is
  powered and ~30 s have passed, the PC is on the same Wi-Fi, then power-cycle
  the mount.
- **`…has port 2000 open but didn't answer as a Celestron mount`** — another app
  is holding it. Force-close the phone app, then restart the bridge.
- **`FAILED (timed out)` / `ECONNREFUSED`** — same two causes; also try
  power-cycling the mount, which clears a stuck connection.
- **Phone shows a `Celestron-####` network** — the mount is still in AP mode
  (step 2 not done). Either redo step 2, or use AP mode below.
- **Pin the IP** to skip discovery (PowerShell):

  ```powershell
  $env:MOUNT_HOST="192.168.1.42"; node astrolab-bridge.js
  ```

- **Prefer the mount's own Direct-Connect / AP network** (this PC then has no
  internet)? Join the `Celestron-####` Wi-Fi from the PC and use the AP default:
  `$env:MOUNT_HOST="1.2.3.4"; node astrolab-bridge.js`.

## Config (environment variables)

| Var | Default | Meaning |
| --- | ------- | ------- |
| `PORT` | `8765` | Bridge HTTP port (must match the URL on the Telescope page) |
| `MOUNT_HOST` | `auto` | Mount IP — or `auto` to discover it on your network |
| `MOUNT_PORT` | `2000` | Mount TCP port |

## Safety
Keep your eyes on the scope while slewing. Hit **STOP / ABORT** immediately if
it heads toward the tripod legs, a cable, or the ground. The bridge listens
only on `127.0.0.1`, so nothing off your computer can command the mount.

## Sky alerts → Home Assistant

`sky-alerts.js` is a separate script that pings your Home Assistant when it's
worth going outside: **aurora** (NOAA Kp at or above your threshold while it's
dark), **clear skies** (3+ dark hours under 20% cloud tonight), a **bright ISS
pass** (above 40°, lit by the Sun, dark sky, ~45–75 min warning) and **major
sky events** (big meteor showers, eclipses, planet conjunctions and the like,
up to 12 h ahead). It runs every 30 minutes from Windows Task Scheduler (task
"AstroLAB sky alerts"), so it only works while this PC is on.

Setup:
1. In Home Assistant, make an automation with a **Webhook** trigger and copy
   its URL (`http://homeassistant.local:8123/api/webhook/<id>`). The alert
   arrives as `trigger.json` with `event` (`aurora` / `clear` / `iss` /
   `sky-event` / `test`), `title`, `message`, `at` and sometimes `url`.
2. Fill in `~/.secrets/astrolab/astrolab-alerts.json` (the secrets folder; **never** the repo,
   because the webhook URL works like a password): `webhook`, `lat`, `lon`, and
   optionally `auroraKp` (6), `issMinAlt` (40), `cloudMax` (20), `clearHours` (3).
3. `node bridge/sky-alerts.js --test` sends one test ping; `--dry-run` shows
   what a real run would send. Every run logs to `~/astrolab-alerts.log`.

It talks to Home Assistant only on your own network. The public site never
does.

## API (for the curious)
- `GET /status` → `{connected, kind, ra, dec, az, alt, slewing, tracking, version}`
- `POST /goto` `{ra, dec}` (degrees)
- `POST /slew` `{axis:"az"|"alt", dir:-1|0|1, rate:1-9}`
- `POST /stop`
- `POST /sync` `{ra, dec}` — one-point alignment: "the scope is centered on this"
- `POST /setsite` `{lat, lon}` — the site the bridge's sky math uses (remembered
  across restarts in a temp file)
- `POST /tracking` `{on:true|false}` — software tracking loop on/off
- `POST /disconnect` — release the mount (drops the TCP link so CPWI/SkyPortal
  can take it; the bridge keeps running and reports `released:true` in /status)
- `POST /connect` — take the mount back after a release

The **Alignment Assistant** on the Telescope page uses `/setsite` and `/sync`:
send location, then GoTo a bright star, center it, and Sync. The last sync wins
(one-point model), so re-sync near your target for best pointing. Verified
against real NexStar 8SE hardware (motor firmware 5.14).
