#!/usr/bin/env node
/* ============================================================
   AstroLAB Telescope Bridge
   Runs on a computer on the same network as your Celestron mount.
   Speaks the Celestron AUX packet protocol over TCP (port 2000 on
   the mount's WiFi module — the same language CPWI/SkyPortal use)
   and exposes a small HTTP/JSON API the AstroLAB site calls.

   The motor boards only know their own axis angles, so the bridge
   does the sky math itself: RA/Dec ⇄ Alt/Az using your site
   location and the clock. Set your site on the Telescope page,
   GoTo a bright star, center it, and Sync — that one-point
   alignment calibrates everything.

   NOTE: the mount talks to ONE controller at a time — close
   CPWI/SkyPortal before running this.

   Usage:
     node astrolab-bridge.js              # connect to a real mount
     node astrolab-bridge.js --sim        # simulator (no hardware)

   Config via env:
     PORT        bridge HTTP port           (default 8765)
     MOUNT_HOST  mount TCP host             (default "auto" — find it on your WiFi)
     MOUNT_PORT  mount TCP port             (default 2000)
   ============================================================ */
"use strict";
const http = require("http");
const net = require("net");
const os = require("os");
const fs = require("fs");
const path = require("path");

// Timestamped log file, so a failed night can be diagnosed afterwards. Every
// line the bridge prints to the console is copied here (partial lines like
// "Connecting… " are joined to their result). Lives in your home folder, not
// the repo, because everything in the deploy root is public.
const LOG_FILE = path.join(os.homedir(), "astrolab-bridge.log");
try { if (fs.statSync(LOG_FILE).size > 1e6) fs.renameSync(LOG_FILE, LOG_FILE + ".old"); } catch {}
let pending = "";
const consoleWrite = process.stdout.write.bind(process.stdout);
process.stdout.write = (chunk, ...rest) => {
  pending += chunk;
  const lines = pending.split("\n"); pending = lines.pop();
  const stamped = lines.filter((l) => l.trim()).map((l) => `${new Date().toISOString()}  ${l}\n`).join("");
  if (stamped) try { fs.appendFileSync(LOG_FILE, stamped); } catch {}
  return consoleWrite(chunk, ...rest);
};

const CFG = {
  port: Number(process.env.PORT || 8765),
  mountHost: process.env.MOUNT_HOST || "auto",
  mountPort: Number(process.env.MOUNT_PORT || 2000),
  sim: process.env.SIM === "1" || process.argv.includes("--sim")
};

/* ---------- angle helpers ---------- */
const norm360 = (d) => ((d % 360) + 360) % 360;
const wrap180 = (d) => ((d % 360) + 540) % 360 - 180;   // shortest signed angle

/* ---------- sky math (all degrees) ----------
   Standard spherical-astronomy conversions between equatorial
   (RA/Dec) and horizontal (Az from north, Alt) coordinates. */
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
function lstDeg(lonEast, date) {
  const d = date.getTime() / 86400000 - 10957.5;         // days since J2000
  return norm360(280.46061837 + 360.98564736629 * d + lonEast);
}
function raDecToAA(ra, dec, lat, lon, date) {
  const ha = (lstDeg(lon, date) - ra) * D2R, de = dec * D2R, la = lat * D2R;
  const alt = Math.asin(Math.sin(de) * Math.sin(la) + Math.cos(de) * Math.cos(la) * Math.cos(ha));
  const az = Math.atan2(-Math.cos(de) * Math.sin(ha), Math.sin(de) * Math.cos(la) - Math.cos(de) * Math.sin(la) * Math.cos(ha));
  return { az: norm360(az * R2D), alt: alt * R2D };
}
function aaToRaDec(az, alt, lat, lon, date) {
  const a = az * D2R, al = alt * D2R, la = lat * D2R;
  const dec = Math.asin(Math.sin(al) * Math.sin(la) + Math.cos(al) * Math.cos(la) * Math.cos(a));
  const ha = Math.atan2(-Math.cos(al) * Math.sin(a), Math.sin(al) * Math.cos(la) - Math.cos(al) * Math.sin(la) * Math.cos(a));
  return { ra: norm360(lstDeg(lon, date) - ha * R2D), dec: dec * R2D };
}

/* ---------- AUX protocol framing ----------
   Frame: 0x3B, len, src, dst, cmd, [data…], checksum
   len counts src..data; checksum makes the sum of len..checksum ≡ 0.
   Axis positions are signed 24-bit fractions of a revolution. */
const DEV = { AZM: 0x10, ALT: 0x11, APP: 0x20 };
const MC = { GET_POSITION: 0x01, GOTO_FAST: 0x02, SLEW_DONE: 0x13, GOTO_SLOW: 0x17, MOVE_POS: 0x24, MOVE_NEG: 0x25, GET_VER: 0xFE };

function auxFrame(dst, cmd, data = []) {
  const body = [3 + data.length, DEV.APP, dst, cmd, ...data];
  const ck = (0x100 - (body.reduce((a, b) => a + b, 0) & 0xFF)) & 0xFF;
  return Buffer.from([0x3B, ...body, ck]);
}
// Pull complete, checksum-valid frames out of a byte stream.
function auxParse(buf) {
  const frames = [];
  let i = 0;
  while (i < buf.length) {
    if (buf[i] !== 0x3B) { i++; continue; }
    if (i + 1 >= buf.length) break;
    const len = buf[i + 1], end = i + 2 + len + 1;
    if (len < 3) { i++; continue; }
    if (end > buf.length) break;                        // incomplete — wait for more
    const body = buf.slice(i + 1, end - 1);
    const ck = (0x100 - (body.reduce((a, b) => a + b, 0) & 0xFF)) & 0xFF;
    if (ck !== buf[end - 1]) { i++; continue; }
    frames.push({ src: buf[i + 2], dst: buf[i + 3], cmd: buf[i + 4], data: buf.slice(i + 5, end - 1) });
    i = end;
  }
  return { frames, rest: buf.slice(i) };
}
const degToSteps = (deg) => { const s = Math.round(deg / 360 * 0x1000000) & 0xFFFFFF; return [s >> 16 & 0xFF, s >> 8 & 0xFF, s & 0xFF]; };
const stepsToDeg = (d) => { let v = (d[0] << 16) | (d[1] << 8) | d[2]; if (v & 0x800000) v -= 0x1000000; return v / 0x1000000 * 360; };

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
  async status() {
    if (this.released) return { connected: false, kind: this.kind, released: true };
    return { connected: true, kind: this.kind, ra: this.ra, dec: this.dec, az: null, alt: null, slewing: this.slewing, tracking: this.tracking, version: this.version, aligned: this.aligned, syncPoints: this.syncPoints, siteSet: this.siteSet };
  }
  async release() { this.released = true; this.goal = null; this.rate = { az: 0, alt: 0 }; this.slewing = false; }
  async take() { this.released = false; }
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
   Real mount over TCP — Celestron AUX protocol.
   Commands are serialized; one persistent socket, lazy reconnect.

   Alignment model: one-point sync. The axis counters are relative
   to wherever the mount was powered on, so we keep software offsets
   (sky angle = axis angle + offset) computed when you Sync on a star.
   Tracking is a software loop: every few seconds, gently re-aim at
   the held RA/Dec target with a slow goto.
   ============================================================ */
class AuxMount {
  constructor(host, port) {
    this.kind = "nexstar"; this.host = host; this.port = port;
    this.connected = false; this.connecting = null; this.sock = null;
    this.queue = Promise.resolve(); this.version = "?";
    this.off = { az: 0, alt: 0 };           // sky = axis + offset (set by sync)
    this.aligned = false; this.syncPoints = 0;
    this.site = null;                        // { lat, lon } from the page
    this.tracking = true;
    this.holdTarget = null;                  // RA/Dec the tracking loop holds
    this.gotoActive = false;
    this.manual = { az: false, alt: false };
    this.released = false;                   // true = mount handed over to another app
    setInterval(() => this.trackTick().catch(() => {}), 3000);
  }

  // Drop the TCP connection so another app (CPWI/SkyPortal) can take the
  // mount — it only accepts one controller at a time. The bridge keeps
  // running; /connect takes the mount back.
  async release() {
    this.released = true;
    try { await this.stop(); } catch {}      // don't hand over a moving scope
    if (this.sock) this.sock.destroy();
    this.connected = false;
  }
  async take() {
    this.released = false;
    try { await this.connect(); }
    catch {
      // Can't reach the remembered host (mount moved, or discovery failed at
      // startup) — find it again rather than staying stuck on a dead IP.
      this.host = await resolveMountHost(this.port);
      await this.connect();
    }
    writeCache(this.host);
  }

  connect() {
    if (this.connected) return Promise.resolve();
    if (!this.connecting) {
      this.connecting = new Promise((resolve, reject) => {
        if (this.sock) this.sock.destroy();
        const sock = this.sock = net.createConnection({ host: this.host, port: this.port }, () => {
          this.connected = true; sock.setTimeout(0); resolve();
        });
        sock.setTimeout(6000, () => sock.destroy(new Error("timed out"))); // fail fast if unreachable
        sock.on("error", (e) => { this.connected = false; console.log(`Mount socket error: ${e.message}`); reject(e); });
        sock.on("close", () => { if (this.connected) console.log("Mount connection dropped."); this.connected = false; });
      }).finally(() => { this.connecting = null; });
    }
    return this.connecting;
  }

  // Send one AUX command and wait for the matching reply frame.
  cmd(dst, c, data) {
    const run = () => new Promise((resolve, reject) => {
      if (!this.connected) return reject(new Error("not connected"));
      let acc = Buffer.alloc(0);
      const onData = (d) => {
        acc = Buffer.concat([acc, d]);
        const { frames, rest } = auxParse(acc);
        acc = rest;
        for (const f of frames) if (f.src === dst && f.cmd === c) { cleanup(); return resolve(f.data); }
      };
      const cleanup = () => { this.sock.removeListener("data", onData); clearTimeout(timer); };
      const timer = setTimeout(() => { cleanup(); reject(new Error("timeout")); }, 3000);
      this.sock.on("data", onData);
      this.sock.write(auxFrame(dst, c, data));
    });
    this.queue = this.queue.then(run, run);  // keep the queue alive after a failure
    return this.queue;
  }

  async axisDeg(dev) { return stepsToDeg(await this.cmd(dev, MC.GET_POSITION)); }

  // Where the scope points on the sky right now (axis angles + sync offsets).
  async skyPos() {
    const az = norm360(await this.axisDeg(DEV.AZM) + this.off.az);
    const alt = wrap180(await this.axisDeg(DEV.ALT) + this.off.alt);
    return { az, alt };
  }

  async isSlewing() {
    if (this.manual.az || this.manual.alt) return true;
    if (!this.gotoActive) return false;
    const a = await this.cmd(DEV.AZM, MC.SLEW_DONE);
    const b = await this.cmd(DEV.ALT, MC.SLEW_DONE);
    if (a[0] === 0xFF && b[0] === 0xFF) this.gotoActive = false;
    return this.gotoActive;
  }

  async status() {
    if (this.released) return { connected: false, kind: this.kind, released: true };
    try {
      await this.connect();
      const { az, alt } = await this.skyPos();
      let ra = null, dec = null;
      if (this.site) ({ ra, dec } = aaToRaDec(az, alt, this.site.lat, this.site.lon, new Date()));
      if (this.version === "?") {
        try { const v = await this.cmd(DEV.AZM, MC.GET_VER); this.version = `${v[0]}.${v[1]}`; } catch {}
      }
      const slewing = await this.isSlewing();
      return {
        connected: true, kind: this.kind, ra, dec, az, alt, slewing,
        tracking: this.tracking, version: this.version,
        aligned: this.aligned, syncPoints: this.syncPoints, siteSet: !!this.site
      };
    } catch (e) { this.connected = false; throw e; }
  }

  requireSite() { if (!this.site) throw new Error("set your site (lat/lon) on the Telescope page first"); }

  async gotoEq(ra, dec) {
    this.requireSite();
    const t = raDecToAA(ra, dec, this.site.lat, this.site.lon, new Date());
    if (t.alt < 0) throw new Error("target is below the horizon");
    await this.cmd(DEV.AZM, MC.GOTO_FAST, degToSteps(t.az - this.off.az));
    await this.cmd(DEV.ALT, MC.GOTO_FAST, degToSteps(t.alt - this.off.alt));
    this.holdTarget = { ra, dec };
    this.gotoActive = true; this.manual = { az: false, alt: false };
  }

  async slew(axis, dir, rate) {
    const dev = axis === "alt" ? DEV.ALT : DEV.AZM;
    if (dir === 0) {
      await this.cmd(dev, MC.MOVE_POS, [0]);            // rate 0 = stop this axis
      this.manual[axis] = false;
      this.recapture();
    } else {
      this.gotoActive = false; this.manual[axis] = true;
      await this.cmd(dev, dir < 0 ? MC.MOVE_NEG : MC.MOVE_POS, [Math.max(1, Math.min(9, rate))]);
    }
  }

  async stop() {
    this.gotoActive = false; this.manual = { az: false, alt: false };
    await this.cmd(DEV.AZM, MC.MOVE_POS, [0]);
    await this.cmd(DEV.ALT, MC.MOVE_POS, [0]);
    this.recapture();
  }

  // Center a known star, then sync: the difference between where the star IS
  // and where the axes SAY we point becomes the alignment offset.
  async sync(ra, dec) {
    this.requireSite();
    const t = raDecToAA(ra, dec, this.site.lat, this.site.lon, new Date());
    const azAxis = await this.axisDeg(DEV.AZM);
    const altAxis = await this.axisDeg(DEV.ALT);
    this.off.az = wrap180(t.az - azAxis);
    this.off.alt = wrap180(t.alt - altAxis);
    this.aligned = true; this.syncPoints++;
    this.holdTarget = { ra, dec };
    this.gotoActive = false;
  }

  async setSite(lat, lon) {
    this.site = { lat, lon };
    writeCache(this.host, this.site);        // survive bridge restarts
  }

  async setTracking(on) {
    this.tracking = !!on;
    if (on) await this.recaptureNow();
    else if (!this.gotoActive) { await this.cmd(DEV.AZM, MC.MOVE_POS, [0]); await this.cmd(DEV.ALT, MC.MOVE_POS, [0]); }
  }

  // Remember what we're pointing at so the tracking loop can hold it.
  recapture() { this.recaptureNow().catch(() => {}); }
  async recaptureNow() {
    if (!this.site || !this.tracking || this.gotoActive) return;
    const { az, alt } = await this.skyPos();
    this.holdTarget = aaToRaDec(az, alt, this.site.lat, this.site.lon, new Date());
  }

  // Software tracking: the sky drifts ~0.004°/s at most, so every 3 s nudge
  // the axes back onto the held target with a slow goto once the error is
  // noticeable. Skips itself during gotos, manual slews, or if aim is way
  // off (safety: never auto-command a big move).
  async trackTick() {
    if (!this.connected || !this.tracking || !this.site || !this.holdTarget) return;
    if (this.gotoActive || this.manual.az || this.manual.alt) return;
    const t = raDecToAA(this.holdTarget.ra, this.holdTarget.dec, this.site.lat, this.site.lon, new Date());
    if (t.alt < 0) return;                                  // target has set
    const { az, alt } = await this.skyPos();
    const err = Math.max(Math.abs(wrap180(t.az - az)), Math.abs(t.alt - alt));
    if (err < 0.02 || err > 5) return;
    await this.cmd(DEV.AZM, MC.GOTO_SLOW, degToSteps(t.az - this.off.az));
    await this.cmd(DEV.ALT, MC.GOTO_SLOW, degToSteps(t.alt - this.off.alt));
  }
}

/* ============================================================
   Auto-discovery — mount on the same Wi-Fi as this PC.
   Scans the local network for a device that answers an AUX
   version query on the mount port, so you never hunt for its IP.
   ============================================================ */
const CACHE_FILE = path.join(os.tmpdir(), "astrolab-mount.json");
const readCache = () => { try { return JSON.parse(fs.readFileSync(CACHE_FILE, "utf8")); } catch { return {}; } };
const writeCache = (host, site) => { try { fs.writeFileSync(CACHE_FILE, JSON.stringify({ host, site: site || readCache().site || null, at: Date.now() })); } catch {} };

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

// Classify host:port — "mount" (answered the AUX version query),
// "open" (accepted the connection but didn't answer), or null (no connection).
function probeMount(host, port, timeout = 700) {
  return new Promise((resolve) => {
    const sock = net.createConnection({ host, port });
    let acc = Buffer.alloc(0), done = false, opened = false;
    const finish = (r) => { if (done) return; done = true; sock.destroy(); resolve(r); };
    sock.setTimeout(timeout);
    sock.on("timeout", () => finish(opened ? "open" : null));
    sock.on("error", () => finish(null));
    sock.on("connect", () => { opened = true; sock.write(auxFrame(DEV.AZM, MC.GET_VER)); });
    sock.on("data", (d) => {
      acc = Buffer.concat([acc, d]);
      if (auxParse(acc).frames.some((f) => f.src === DEV.AZM && f.cmd === MC.GET_VER)) finish("mount");
      else if (acc.length > 64) finish("open");
    });
  });
}
const speaksAux = (host, port) => probeMount(host, port).then((r) => r === "mount");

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
  const cached = readCache().host;
  if (cached) {
    process.stdout.write(`Checking last-known mount at ${cached}… `);
    if (await speaksAux(cached, port)) { console.log("still there."); return cached; }
    console.log("moved (or busy — is CPWI/SkyPortal connected to it?).");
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
    console.log(`  A device at ${open[0]} has port ${port} open but didn't answer as a Celestron mount`);
    console.log(`  — usually that means another app (CPWI, SkyPortal) is holding it. Close that app.`);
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
    if (url.pathname === "/connect") { console.log("Telescope page asked to (re)connect."); await mount.take(); return json(res, 200, { ok: true }); }
    if (url.pathname === "/disconnect") { console.log("Telescope page released the mount."); await mount.release(); return json(res, 200, { ok: true }); }
    return json(res, 404, { error: "not found" });
  } catch (e) { console.log(`${url.pathname} failed: ${e.message || e}`); return json(res, 500, { error: String(e.message || e) }); }
});

(async () => {
  console.log(`--- bridge starting (${CFG.sim ? "sim" : "real mount"}, port ${CFG.port}) ---`);
  if (!CFG.sim) {
    const host = await resolveMountHost(CFG.mountPort);
    mount = new AuxMount(host, CFG.mountPort);
    const cachedSite = readCache().site;
    if (cachedSite) { mount.site = cachedSite; console.log(`Using saved site ${cachedSite.lat.toFixed(2)}, ${cachedSite.lon.toFixed(2)}.`); }
    process.stdout.write(`Connecting to ${host}:${CFG.mountPort}… `);
    try { await mount.connect(); console.log("connected."); writeCache(host); }
    catch (e) {
      console.log(`FAILED (${e.message}).`);
      console.log("  • Power on the mount and make sure it's on the same Wi-Fi as this computer.");
      console.log("  • Close CPWI/SkyPortal — the mount only talks to one app at a time.");
      console.log('  • Or pin the IP yourself:  $env:MOUNT_HOST="192.168.1.42"; node astrolab-bridge.js');
    }
  }
  server.listen(CFG.port, "127.0.0.1", () => {
    console.log(`\n🔭 AstroLAB bridge running — ${CFG.sim ? "SIMULATOR" : "mount " + mount.host + ":" + mount.port}`);
    console.log(`   Local API: http://localhost:${CFG.port}`);
    console.log(`   Open the Telescope page on AstroLAB and connect to that URL.\n`);
  });
})();
