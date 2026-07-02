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

## Run it for real

1. **Power on** the mount with the tube level and (roughly) pointed north —
   no hand-controller alignment needed; you align from the Telescope page
   (send location, GoTo a bright star, center it, Sync). **Close CPWI /
   SkyPortal** — the mount talks to one app at a time.
2. **Put the mount on your Wi-Fi.** In the SkyPortal app, set the WiFi module to
   *join your home network* ("connect to existing network" / Station mode), and
   make sure this computer is on that same Wi-Fi. This keeps the computer's
   internet on, so the AstroLAB site still loads while you observe.
3. **Run the bridge — it finds the mount for you.** Double-click
   `start-bridge.cmd` (Windows), or:

   ```sh
   node astrolab-bridge.js
   ```

   It scans your network, connects, and remembers the mount for next time. No IP
   to look up.
4. Open the **Telescope** page and **Connect** (default `http://localhost:8765`).

### If it can't find the mount

The bridge prints the subnets it scanned and whether anything answered, e.g.
`Looking for your mount on 192.168.0.0/24… not found.` Use that to tell which
case you're in:

- **Still in AP mode?** By default Celestron WiFi modules broadcast their *own*
  `Celestron-####` / `SkyPortal` network and sit at `1.2.3.4` — they are **not**
  on your home Wi-Fi until you switch them to Station mode (step 2 above). Check
  your phone's Wi-Fi list: if you see a `Celestron-####` network, the mount is in
  AP mode. Either switch it to join your home network, or use AP mode (below).
- Confirm the mount is powered on and on the **same Wi-Fi** as this computer.
- Only one app can talk to the mount at a time — close the **SkyPortal** app on
  your phone if it's connected.
- Pin the IP yourself to skip discovery (PowerShell):

  ```powershell
  $env:MOUNT_HOST="192.168.1.42"; node astrolab-bridge.js
  ```

- Prefer the mount's own **Direct-Connect / AP** network instead (it broadcasts
  a `Celestron-####` Wi-Fi; this computer then has no internet)? Join that
  network and use the AP default: `$env:MOUNT_HOST="1.2.3.4"; node astrolab-bridge.js`.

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
