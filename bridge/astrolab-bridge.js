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
     MOUNT_HOST  mount TCP host             (default 1.2.3.4 — SkyPortal AP)
     MOUNT_PORT  mount TCP port             (default 2000)
   ============================================================ */
"use strict";
const http = require("http");
const net = require("net");

const CFG = {
  port: Number(process.env.PORT || 8765),
  mountHost: process.env.MOUNT_HOST || "1.2.3.4",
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
      this.sock = net.createConnection({ host: this.host, port: this.port }, () => { this.connected = true; resolve(); });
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
   HTTP server
   ============================================================ */
const mount = CFG.sim ? new SimMount() : new TcpMount(CFG.mountHost, CFG.mountPort);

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
    process.stdout.write(`Connecting to mount at ${CFG.mountHost}:${CFG.mountPort}… `);
    try { await mount.connect(); console.log("connected."); }
    catch (e) { console.log(`FAILED (${e.message}).`); console.log("The bridge will keep running; check MOUNT_HOST/MOUNT_PORT and that you're on the mount's WiFi."); }
  }
  server.listen(CFG.port, "127.0.0.1", () => {
    console.log(`\n🔭 AstroLAB bridge running — ${CFG.sim ? "SIMULATOR" : "mount " + CFG.mountHost + ":" + CFG.mountPort}`);
    console.log(`   Local API: http://localhost:${CFG.port}`);
    console.log(`   Open the Telescope page on AstroLAB and connect to that URL.\n`);
  });
})();
