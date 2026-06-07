# AstroLAB Telescope Bridge

A tiny, zero-dependency Node script that lets the AstroLAB website drive your
Celestron NexStar mount. The browser can't talk to the mount directly (no raw
TCP), so this bridge runs on the computer connected to the scope's WiFi and
relays commands.

```
Browser (AstroLAB Telescope page)
        │  HTTP/JSON  →  http://localhost:8765
        ▼
  astrolab-bridge.js   (this script)
        │  NexStar protocol over TCP
        ▼
  SkyPortal WiFi module  →  NexStar 8SE mount
```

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
1. **Power on and align** the mount first (SkyAlign on the hand controller, or
   the SkyPortal app). The bridge sends GoTo/slew — it does **not** align.
2. Connect the bridge computer to the mount:
   - **SkyPortal AP mode:** join the `Celestron-####` WiFi. The module is
     usually reachable at `1.2.3.4:2000`.
   - **Station mode** (module joined to your home WiFi): find the module's IP
     on your network and set `MOUNT_HOST` to it. This is nicer because the
     computer keeps its internet connection.
3. Start the bridge:
   ```
   node astrolab-bridge.js
   # or point it explicitly:
   MOUNT_HOST=1.2.3.4 MOUNT_PORT=2000 node astrolab-bridge.js
   ```
   (Windows PowerShell: `$env:MOUNT_HOST="1.2.3.4"; node astrolab-bridge.js`)
4. Open the **Telescope** page and **Connect**.

## Config (environment variables)
| Var | Default | Meaning |
|-----|---------|---------|
| `PORT` | `8765` | Bridge HTTP port (must match the URL on the Telescope page) |
| `MOUNT_HOST` | `1.2.3.4` | Mount TCP host / IP |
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
- `POST /sync` `{ra, dec}` — add an alignment/sync point
- `POST /setsite` `{lat, lon}` — send location + this computer's time to the mount
- `POST /tracking` `{on:true|false}`

The **Alignment Assistant** on the Telescope page uses `/setsite` and `/sync`:
send time & location, then center known stars and sync on them to build/refine
the pointing model. (Implemented to NexStar spec; awaits a hardware test.)
