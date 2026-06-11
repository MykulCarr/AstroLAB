#!/usr/bin/env node
/* ============================================================
   AstroLAB Telescope Bridge
   Runs on the computer connected to your Celestron mount's WiFi.
   Speaks the NexStar protocol over TCP to the mount and exposes a
   small HTTP/JSON API the AstroLAB site calls from the browser.

   Usage:
     node astrolab-bridge.js              # connect to a real mount
     node astrolab-bridge.js --sim        # simulator (no hardware)

   Config via env:
     PORT        bridge HTTP port           (default 8765)
     MOUNT_HOST  mount TCP host             (default "auto" — find it on your WiFi)
     MOUNT_PORT  mount TCP port             (default 2000)

   By default the bridge auto-discovers the mount on your local network, so
   keep the mount and this computer on the same Wi-Fi (Station mode) and just
   run it. Set MOUNT_HOST to pin a specific IP, or to 1.2.3.4 for the mount's
   own Direct-Connect/AP network.
   ============================================================ */
"use strict";
const http = require("http");
const net = require("net");
const os = require("os");
const fs = require("fs");
const path = require("path");

const CFG = {
  port: Number(process.env.PORT || 8765),
  mountHost: process.env.MOUNT_HOST || "auto",
  mountPort: Number(process.env.MOUNT_PORT || 2000),
  sim: process.env.SIM === "1" || process.argv.includes("--sim")
};

/* ---------- coordinate helpers (NexStar precise = fraction of 2^32 rev) ---------- */
const REV = 0x100000000;
const norm360 = (d) => ((d % 360) + 360) % 360;
const degToHex = (deg) => (Math.round(norm360(deg) / 360 * REV) >>> 0).toString(16).toUpperCase().padStart(8, "0");
const hexToDeg = (h) => parseInt(h, 16) / REV * 360;
const decTo = (deg) => { const d = hexToDeg(deg); return d > 180 ? d - 360 : d; };
const dms = (deg) => { const a = Math.abs(deg); const d = Math.floor(a); const m = Math.floor((a - d) * 60); const s = Math.round((((a - d) * 60) - m) * 60); return [d, m, s]; };

/* ============================================================
   Simulated mount — exercises the whole pipeline with no hardware.
   Works in RA/Dec degrees; az/alt left null.
   ============================================================ */
class SimMount {
  constructor() {
    this.kind = "simulator";
    this.connected = true;
    this.ra = 101.3; this.dec = -16.7;     // start near Sirius
    this.rate = { az: 0, alt: 0 };          // deg/sec from manual slew
    this.goal = null; this.slewing = false;
    this.tracking = true; this.version = "SIM 1.0";
    this.aligned = false; this.syncPoints = 0; this.siteSet = false;
    setInterval(() => this.tick(0.1), 100);
  }
  tick(dt) {
    if (this.goal) {
      const dRa = ((this.goal.ra - this.ra + 540) % 360) - 180;
      const dDec = this.goal.dec - this.dec;
      const step = 8 * dt; // deg/sec goto slew
      if (Math.hypot(dRa, dDec) < step) { this.ra = norm360(this.goal.ra); this.dec = this.goal.dec; this.goal = null; this.slewing = false; }
      else { this.ra = norm360(this.ra + Math.sign(dRa) * Math.min(Math.abs(dRa), step)); this.dec += Math.sign(dDec) * Math.min(Math.abs(dDec), step); }
    } else {
      // manual slew: az->RA, alt->Dec (sim approximation)
      this.ra = norm360(this.ra + this.rate.az * dt);
      this.dec = Math.max(-90, Math.min(90, this.dec + this.rate.alt * dt));
    }
  }
  async status() { return { connected: true, kind: this.kind, ra: this.ra, dec: this.dec, az: null, alt: null, slewing: this.slewing, tracking: this.tracking, version: this.version, aligned: this.aligned, syncPoints: this.syncPoints, siteSet: this.siteSet }; }
  async gotoEq(ra, dec) { this.goal = { ra: norm360(ra), dec }; this.slewing = true; }
  async slew(axis, dir, rate) {
    const speed = [0, .2, .5, 1, 2, 4, 8, 16, 32, 64][Math.max(0, Math.min(9, rate))] || 0;
    this.goal = null;
    this.rate[axis] = dir === 0 ? 0 : speed * Math.sign(dir);
    if (dir !== 0) this.slewing = true;
    else if (this.rate.az === 0 && this.rate.alt === 0) this.slewing = false;
  }
  async stop() { this.goal = null; this.rate = { az: 0, alt: 0 }; this.slewing = false; }
  async sync(ra, dec) { if (Number.isFinite(ra) && Number.isFinite(dec)) { this.ra = norm360(ra); this.dec = dec; } this.syncPoints++; this.aligned = true; this.goal = null; this.slewing = false; }
  async setSite(lat, lon) { this.siteSet = true; this.lat = lat; this.lon = lon; }
  async setTracking(on) { this.tracking = !!on; }
}

/* ============================================================
   Real mount over TCP (NexStar protocol). Commands are serialized.
   ============================================================ */
class TcpMount {
  constructor(host, port) {
    this.kind = "nexstar"; this.host = host; this.port = port;
    this.connected = false; this.version = "?"; this.queue = Promise.resolve();
    this.sock = null;
  }
  connect() {
    return new Promise((resolve, reject) => {
      this.sock = net.createConnection({ host: this.host, port: this.port }, () => { this.connected = true; this.sock.setTimeout(0); resolve(); });
      this.sock.setTimeout(6000, () => this.sock.destroy(new Error("timed out"))); // fail fast if unreachable
      this.sock.on("error", (e) => { this.connected = false; reject(e); });
      this.sock.on("close", () => { this.connected = false; });
    });
  }
  // Send a command (Buffer/string) and read until '#'.
  send(cmd) {
    this.queue = this.queue.then(() => new Promise((resolve, reject) => {
      if (!this.connected) return reject(new Error("not connected"));
      const buf = Buffer.isBuffer(cmd) ? cmd : Buffer.from(cmd, "binary");
      let acc = Buffer.alloc(0);
      const onData = (d) => {
        acc = Buffer.concat([acc, d]);
        if (acc.includes(0x23)) { // '#'
          this.sock.removeListener("data", onData); clearTimeout(timer);
          resolve(acc.slice(0, acc.indexOf(0x23)).toString("binary"));
        }
      };
      const timer = setTimeout(() => { this.sock.removeListener("data", onData); reject(new Error("timeout")); }, 3000);
      this.sock.on("data", onData);
      this.sock.write(buf);
    }));
    return this.queue;
  }
  async status() {
    try {
      const eq = await this.send("e");                       // "raHex,decHex"
      const [raH, decH] = eq.split(",");
      let az = null, alt = null;
      try { const zz = (await this.send("z")).split(","); az = hexToDeg(zz[0]); alt = decTo(zz[1]); } catch {}
      let slewing = false;
      try { slewing = (await this.send("L")).trim() === "1"; } catch {}
      let tracking = true;
      try { tracking = (await this.send("t")).charCodeAt(0) !== 0; } catch {}
      let aligned = false;
      try { aligned = (await this.send("J")).charCodeAt(0) === 1; } catch {}
      if (this.version === "?") { try { const v = await this.send("V"); this.version = `${v.charCodeAt(0)}.${v.charCodeAt(1)}`; } catch {} }
      return { connected: true, kind: this.kind, ra: hexToDeg(raH), dec: decTo(decH), az, alt, slewing, tracking, version: this.version, aligned };
    } catch (e) { this.connected = false; throw e; }
  }
  async gotoEq(ra, dec) { await this.send("r" + degToHex(ra) + "," + degToHex(dec)); }
  async slew(axis, dir, rate) {
    const dev = axis === "az" ? 0x10 : 0x11;
    const cmd = dir < 0 ? 0x25 : 0x24;          // 36 positive / 37 negative fixed-rate
    const r = dir === 0 ? 0 : Math.max(0, Math.min(9, rate));
    await this.send(Buffer.from([0x50, 0x02, dev, cmd, r, 0, 0, 0]));
  }
  async stop() { await this.send("M"); await this.slew("az", 0, 0); await this.slew("alt", 0, 0); }
  async sync(ra, dec) { await this.send("s" + degToHex(ra) + "," + degToHex(dec)); }
  async setSite(lat, lon) {
    const [laD, laM, laS] = dms(lat), [loD, loM, loS] = dms(lon);
    await this.send(Buffer.from([0x57, laD, laM, laS, lat < 0 ? 1 : 0, loD, loM, loS, lon < 0 ? 1 : 0])); // 'W' set location
    const n = new Date(), off = Math.round(-n.getTimezoneOffset() / 60);
    await this.send(Buffer.from([0x48, n.getHours(), n.getMinutes(), n.getSeconds(), n.getMonth() + 1, n.getDate(), n.getFullYear() - 2000, off & 0xFF, 0])); // 'H' set time
  }
  async setTracking(on) { await this.send(Buffer.from([0x54, on ? 1 : 0])); } // 'T' + mode (1=alt-az)
}

/* ============================================================
   Auto-discovery (Option B — mount on the same Wi-Fi as this PC).
   Scans the local network for a device that answers the NexStar
   echo on the mount port, so you never have to find its IP.
   ============================================================ */
const CACHE_FILE = path.join(os.tmpdir(), "astrolab-mount.json");
const readCache = () => { try { return JSON.parse(fs.readFileSync(CACHE_FILE, "utf8")).host || null; } catch { return null; } };
const writeCache = (host) => { try { fs.writeFileSync(CACHE_FILE, JSON.stringify({ host, at: Date.now() })); } catch {} };

// /24 prefixes for every non-internal IPv4 interface on this machine.
// (Node reports `family` as "IPv4" on most builds but the number 4 on some —
// accept both so discovery doesn't silently scan nothing.)
function localSubnets() {
  const bases = new Set();
  for (const list of Object.values(os.networkInterfaces())) {
    for (const ni of list || []) {
      if ((ni.family === "IPv4" || ni.family === 4) && !ni.internal) {
        bases.add(ni.address.split(".").slice(0, 3).join(".") + ".");
      }
    }
  }
  return [...bases];
}

// Classify host:port — "mount" (answered the NexStar echo 'K'+b -> b+'#'),
// "open" (accepted the connection but didn't answer), or null (no connection).
function probeMount(host, port, timeout = 700) {
  return new Promise((resolve) => {
    const sock = net.createConnection({ host, port });
    let acc = Buffer.alloc(0), done = false, opened = false;
    const finish = (r) => { if (done) return; done = true; sock.destroy(); resolve(r); };
    sock.setTimeout(timeout);
    sock.on("timeout", () => finish(opened ? "open" : null));
    sock.on("error", () => finish(null));
    sock.on("connect", () => { opened = true; sock.write(Buffer.from([0x4b, 0x5a])); }); // 'K','Z'
    sock.on("data", (d) => { acc = Buffer.concat([acc, d]); if (acc.includes(0x23)) finish(acc[0] === 0x5a ? "mount" : "open"); });
  });
}
const speaksNexstar = (host, port) => probeMount(host, port).then((r) => r === "mount");

// Probe every host on the given /24s in parallel. Resolve the first verified
// mount IP; also collect hosts that merely had the port open (diagnostics).
function discoverMount(port, bases) {
  const hosts = [];
  for (const base of bases) for (let i = 1; i <= 254; i++) hosts.push(base + i);
  if (!hosts.length) return Promise.resolve({ host: null, open: [] });
  return new Promise((resolve) => {
    let remaining = hosts.length, settled = false; const open = [];
    hosts.forEach((h) => probeMount(h, port).then((r) => {
      if (r === "mount" && !settled) { settled = true; resolve({ host: h, open }); }
      else if (r === "open") open.push(h);
      if (--remaining === 0 && !settled) resolve({ host: null, open });
    }));
  });
}

// Pick the mount host: explicit env > last-known > network scan > AP fallback.
async function resolveMountHost(port) {
  const env = process.env.MOUNT_HOST;
  if (env && env !== "auto") return env;
  const cached = readCache();
  if (cached) {
    process.stdout.write(`Checking last-known mount at ${cached}… `);
    if (await speaksNexstar(cached, port)) { console.log("still there."); return cached; }
    console.log("moved.");
  }
  const bases = localSubnets();
  const where = bases.length ? bases.map((b) => `${b}0/24`).join(", ") : "no Wi-Fi/LAN detected";
  process.stdout.write(`Looking for your mount on ${where}… `);
  const { host, open } = await discoverMount(port, bases);
  if (host) { console.log(`found at ${host}.`); return host; }
  console.log("not found.");
  if (!bases.length) {
    console.log("  This computer isn't on any network — join your Wi-Fi (the mount's network) first.");
  } else if (open.length) {
    console.log(`  A device at ${open[0]} has port ${port} open but didn't answer as a NexStar mount.`);
    console.log(`  Trying it anyway — if it's wrong, pin the right IP with MOUNT_HOST.`);
    return open[0];
  } else {
    console.log(`  Nothing answered on port ${port}. Check the mount is powered on, joined to`);
    console.log(`  this same Wi-Fi, and that no other app (e.g. SkyPortal on your phone) holds it.`);
  }
  return "1.2.3.4"; // last resort: the mount's own Direct-Connect/AP network
}

/* ============================================================
   HTTP server
   ============================================================ */
let mount = CFG.sim ? new SimMount() : null;

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Private-Network", "true"); // Chrome PNA preflight
}
function json(res, code, obj) { cors(res); res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(obj)); }
function body(req) { return new Promise((r) => { let d = ""; req.on("data", (c) => d += c); req.on("end", () => { try { r(JSON.parse(d || "{}")); } catch { r({}); } }); }); }

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") { cors(res); res.writeHead(204); return res.end(); }
  const url = new URL(req.url, "http://x");
  try {
    if (url.pathname === "/" || url.pathname === "/status") {
      const st = await mount.status().catch((e) => ({ connected: false, kind: mount.kind, error: String(e.message || e) }));
      return json(res, 200, st);
    }
    if (req.method !== "POST") return json(res, 404, { error: "not found" });
    const b = await body(req);
    if (url.pathname === "/goto") { await mount.gotoEq(Number(b.ra), Number(b.dec)); return json(res, 200, { ok: true }); }
    if (url.pathname === "/slew") { await mount.slew(b.axis === "alt" ? "alt" : "az", Number(b.dir) || 0, Number(b.rate) || 0); return json(res, 200, { ok: true }); }
    if (url.pathname === "/stop") { await mount.stop(); return json(res, 200, { ok: true }); }
    if (url.pathname === "/sync") { await mount.sync(Number(b.ra), Number(b.dec)); return json(res, 200, { ok: true }); }
    if (url.pathname === "/setsite") { await mount.setSite(Number(b.lat), Number(b.lon)); return json(res, 200, { ok: true }); }
    if (url.pathname === "/tracking") { await mount.setTracking(!!b.on); return json(res, 200, { ok: true }); }
    return json(res, 404, { error: "not found" });
  } catch (e) { return json(res, 500, { error: String(e.message || e) }); }
});

(async () => {
  if (!CFG.sim) {
    const host = await resolveMountHost(CFG.mountPort);
    mount = new TcpMount(host, CFG.mountPort);
    process.stdout.write(`Connecting to ${host}:${CFG.mountPort}… `);
    try { await mount.connect(); console.log("connected."); writeCache(host); }
    catch (e) {
      console.log(`FAILED (${e.message}).`);
      console.log("  • Power on the mount and set its Wi-Fi to join your home network");
      console.log("    (the same Wi-Fi as this computer), then reload the Telescope page.");
      console.log('  • Or pin the IP yourself:  $env:MOUNT_HOST="192.168.1.42"; node astrolab-bridge.js');
    }
  }
  server.listen(CFG.port, "127.0.0.1", () => {
    console.log(`\n🔭 AstroLAB bridge running — ${CFG.sim ? "SIMULATOR" : "mount " + mount.host + ":" + mount.port}`);
    console.log(`   Local API: http://localhost:${CFG.port}`);
    console.log(`   Open the Telescope page on AstroLAB and connect to that URL.\n`);
  });
})();
