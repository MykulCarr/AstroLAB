#!/usr/bin/env node
/* ============================================================
   AstroLAB sky alerts — "worth going outside" pings for Home Assistant.

   Run every 30 minutes by Windows Task Scheduler. Each run checks
   four things for your location and POSTs any new alert to a Home
   Assistant webhook, which turns it into a phone push or a lamp cue:

     aurora     NOAA Kp forecast at/above your threshold while it's dark
                (looked up twice a night, not every run)
     clear      a run of dark, low-cloud hours tonight (Open-Meteo)
     iss        a high, sunlit ISS pass against a dark sky (CelesTrak + SGP4)
     sky-event  meteor-shower peaks, eclipses, planet conjunctions and the
                like, from AstroLAB's own calendar (/api/ical)

   LAN-only by design: this runs on your PC and talks to Home Assistant
   on your network. The public site never reaches Home Assistant.

   Config lives in the secrets folder, not the repo, because the webhook
   address works like a password and the repo folder is deployed:
     ~/.secrets/astrolab/astrolab-alerts.json   { "webhook": "http://homeassistant.local:8123/api/webhook/<id>",
                                "lat": 0, "lon": 0, "auroraKp": 6, "issMinAlt": 40,
                                "cloudMax": 20, "clearHours": 3 }
   It also keeps ~/astrolab-alerts-state.json (what was already sent, so
   nothing is sent twice) and ~/astrolab-alerts.log.

   Usage:
     node sky-alerts.js            normal run
     node sky-alerts.js --dry-run  print what would be sent, send nothing
     node sky-alerts.js --test     send one test alert (checks the webhook works)
   ============================================================ */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const sat = require("./vendor/satellite-js-5.0.0/satellite.min.js");

const HOME = os.homedir();
const CONFIG_FILE = path.join(HOME, ".secrets", "astrolab", "astrolab-alerts.json");
const STATE_FILE = path.join(HOME, "astrolab-alerts-state.json");
const LOG_FILE = path.join(HOME, "astrolab-alerts.log");
const DRY = process.argv.includes("--dry-run");
const TEST = process.argv.includes("--test");
const HOUR = 3600e3;

const log = (msg) => {
  const line = `${new Date().toISOString()}  ${msg}`;
  console.log(line);
  try { fs.appendFileSync(LOG_FILE, line + "\n"); } catch {}
};
const readJson = (f, fallback) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return fallback; } };

async function getJson(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20e3) });
  if (!r.ok) throw new Error(`${r.status} from ${new URL(url).host}`);
  return r.json();
}
async function getText(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20e3) });
  if (!r.ok) throw new Error(`${r.status} from ${new URL(url).host}`);
  return r.text();
}

/* ---------- the Sun (low-precision, ~0.01°: plenty for "is it dark") ----------
   Returns a unit vector in the same Earth-centred frame satellite.js uses,
   so it serves both the darkness test and the ISS-in-shadow test. */
function sunVector(date) {
  const d = date.getTime() / 864e5 - 10957.5;               // days since J2000
  const g = (357.529 + 0.98560028 * d) * Math.PI / 180;     // mean anomaly
  const q = 280.459 + 0.98564736 * d;                       // mean longitude
  const L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * Math.PI / 180;
  const e = (23.439 - 0.00000036 * d) * Math.PI / 180;      // obliquity
  return { x: Math.cos(L), y: Math.cos(e) * Math.sin(L), z: Math.sin(e) * Math.sin(L) };
}
// Altitude (degrees) of a direction vector as seen from the observer.
function altitudeOf(vec, cfg, date) {
  const lat = cfg.lat * Math.PI / 180;
  const lst = sat.gstime(date) + cfg.lon * Math.PI / 180;   // local sidereal angle
  const up = { x: Math.cos(lat) * Math.cos(lst), y: Math.cos(lat) * Math.sin(lst), z: Math.sin(lat) };
  return Math.asin(vec.x * up.x + vec.y * up.y + vec.z * up.z) * 180 / Math.PI;
}
const sunAlt = (cfg, date) => altitudeOf(sunVector(date), cfg, date);
const isDark = (cfg, date) => sunAlt(cfg, date) < -12;      // nautical twilight over

/* ---------- checks: each returns [{ key, event, title, message, at, url? }] ---------- */

// Space weather is reviewed twice a day, not every run: two looks a night, the
// first dark run and one at least 6 h later, so both land in the dark.
const AURORA_PER_NIGHT = 2, AURORA_GAP = 6 * HOUR;

async function checkAurora(cfg, now, state) {
  if (!isDark(cfg, now)) return [];
  const night = nightOf(now);
  const seen = state.aurora?.night === night ? state.aurora : { night, count: 0, last: 0 };
  if (seen.count >= AURORA_PER_NIGHT || now - seen.last < AURORA_GAP) return [];
  const rows = await getJson("https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json");
  if (!DRY) state.aurora = { night, count: seen.count + 1, last: now.getTime() };
  const near = rows.filter((r) => Math.abs(Date.parse(r.time_tag + "Z") - now) <= 3 * HOUR);
  const peak = Math.max(...near.map((r) => Number(r.kp) || 0));
  if (peak < cfg.auroraKp) return [];
  return [{
    key: `aurora-${nightOf(now)}`, event: "aurora", at: now.toISOString(),
    title: "Aurora possible", message: `Kp ${peak.toFixed(1)} right now. Look north.`,
    url: "https://astrolaboratory.net/spaceweather",
  }];
}

async function checkClear(cfg, now) {
  const j = await getJson(`https://api.open-meteo.com/v1/forecast?latitude=${cfg.lat}&longitude=${cfg.lon}` +
    "&hourly=cloud_cover&forecast_days=2&timezone=UTC");
  // Find the first run of dark, low-cloud hours that starts in the next 12 h.
  let run = [];
  for (let i = 0; i < j.hourly.time.length; i++) {
    const t = new Date(j.hourly.time[i] + ":00Z");
    if (t < now - HOUR) continue;
    if (t > now.getTime() + 24 * HOUR) break;
    if (isDark(cfg, t) && j.hourly.cloud_cover[i] <= cfg.cloudMax) { run.push(t); continue; }
    if (run.length >= cfg.clearHours) break;
    run = [];
  }
  if (run.length < cfg.clearHours || run[0] > now.getTime() + 12 * HOUR) return [];
  const from = run[0], to = new Date(run[run.length - 1].getTime() + HOUR);
  return [{
    key: `clear-${nightOf(from)}`, event: "clear", at: from.toISOString(),
    title: "Clear skies tonight", message: `Clear from ${clock(from)} to ${clock(to)}.`,
  }];
}

async function checkIss(cfg, now, state) {
  // CelesTrak asks clients not to re-download unchanged data; orbit
  // elements stay good for a day, so refresh twice a day at most.
  if (!state.tle || now - state.tle.at > 12 * HOUR) {
    const lines = (await getText("https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=tle")).trim().split(/\r?\n/);
    if (lines.length < 3 || !lines[1].startsWith("1 ")) throw new Error("CelesTrak returned no orbit data");
    state.tle = { at: now.getTime(), l1: lines[1].trim(), l2: lines[2].trim() };
  }
  const rec = sat.twoline2satrec(state.tle.l1, state.tle.l2);
  const site = { latitude: sat.degreesToRadians(cfg.lat), longitude: sat.degreesToRadians(cfg.lon), height: 0 };

  // Step through the next 75 minutes (30-min runs give at least ~45 min warning)
  // and keep the highest point of any pass that rises in that window.
  let best = null;
  for (let s = 0; s <= 75 * 60; s += 20) {
    const t = new Date(now.getTime() + s * 1e3);
    const pv = sat.propagate(rec, t);
    if (!pv.position) continue;
    const look = sat.ecfToLookAngles(site, sat.eciToEcf(pv.position, sat.gstime(t)));
    const alt = look.elevation * 180 / Math.PI;
    if (alt > 10 && (!best || alt > best.alt)) best = { alt, t, pos: pv.position, az: look.azimuth * 180 / Math.PI };
  }
  if (!best || best.alt < cfg.issMinAlt) return [];
  if (sunAlt(cfg, best.t) > -6 || inEarthShadow(best.pos, sunVector(best.t))) return [];  // too bright / ISS unlit
  return [{
    key: `iss-${best.t.toISOString().slice(0, 15)}`, event: "iss", at: best.t.toISOString(),
    title: "Bright ISS pass", message: `ISS peaks at ${Math.round(best.alt)}° in the ${compass(best.az)} at ${clock(best.t)}.`,
  }];
}
// Cylindrical shadow model: behind the Earth (from the Sun) and within one Earth radius of the axis.
function inEarthShadow(p, s) {
  const along = p.x * s.x + p.y * s.y + p.z * s.z;
  if (along > 0) return false;
  const perp = Math.hypot(p.x - along * s.x, p.y - along * s.y, p.z - along * s.z);
  return perp < 6371;
}

// The calendar holds ~500 events a year; most ("M41 is well placed") aren't worth a ping.
// Tested against two months of the live feed: this leaves a few pings a month.
// Left out on purpose: minor showers (a dozen a year at a few meteors an hour),
// Moon-planet conjunctions (several a month), and "close approach" lines, which
// repeat a conjunction a few hours apart.
const PLANET = "(mercury|venus|mars|jupiter|saturn|uranus|neptune)";
const MAJOR_SHOWER = /^(quadrantid|lyrid|η-aquariid|southern δ-aquariid|perseid|draconid|orionid|leonid|geminid|ursid) meteor shower/i;
function worthAPing(summary) {
  if (MAJOR_SHOWER.test(summary)) return true;
  if (/eclipse|peak brightness|greatest brightness|greatest elongation/i.test(summary)) return true;
  if (new RegExp(`^${PLANET} at opposition|^lunar occultation of ${PLANET}$|^conjunction of ${PLANET} and ${PLANET}$`, "i").test(summary)) return true;
  return false;
}
async function checkEvents(cfg, now) {
  const ics = await getText("https://astrolaboratory.net/api/ical");
  const out = [];
  for (const block of ics.split("BEGIN:VEVENT").slice(1)) {
    const field = (name) => (block.match(new RegExp(`^${name}[^:]*:(.*)$`, "m")) || [])[1]?.trim();
    const summary = field("SUMMARY"), start = field("DTSTART"), uid = field("UID");
    if (!summary || !start || !uid || !worthAPing(summary)) continue;
    const m = start.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2}))?/);
    if (!m) continue;
    const t = new Date(Date.UTC(m[1], m[2] - 1, m[3], m[4] || 12, m[5] || 0, m[6] || 0));
    if (t < now || t - now > 12 * HOUR) continue;
    // Planet events open that planet's card on /planets; the rest go to the calendar's own page.
    const planet = summary.match(new RegExp(PLANET, "i"));
    out.push({ key: `event-${uid}`, event: "sky-event", at: t.toISOString(), title: summary,
      message: `${summary} at ${clock(t)}. Check it's visible from you.`,
      url: planet ? `https://astrolaboratory.net/planets#${planet[1].toLowerCase()}` : field("URL") });
  }
  return out;
}

/* ---------- formatting ---------- */
const clock = (d) => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
// Evening and the small hours after midnight belong to the same night.
const nightOf = (d) => new Date(d.getTime() - 12 * HOUR).toLocaleDateString("en-CA");
const compass = (az) => ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"][Math.round(az / 45) % 8];

/* ---------- main ---------- */
async function send(cfg, alert) {
  const { key, ...payload } = alert;                         // HA sees event/title/message/at/url
  if (DRY) return log(`[dry-run] would send ${key}: ${alert.message}`);
  const r = await fetch(cfg.webhook, { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload), signal: AbortSignal.timeout(10e3) });
  if (!r.ok) throw new Error(`Home Assistant answered ${r.status}`);
  log(`sent ${key}: ${alert.message}`);
}

async function main() {
  const cfg = { auroraKp: 6, issMinAlt: 40, cloudMax: 20, clearHours: 3, ...readJson(CONFIG_FILE, {}) };
  if (!cfg.webhook || !Number.isFinite(cfg.lat) || !Number.isFinite(cfg.lon)) {
    log(`not configured: ${CONFIG_FILE} needs "webhook", "lat" and "lon" (see the header of sky-alerts.js)`);
    process.exit(1);
  }
  const now = new Date();
  if (TEST) {
    await send(cfg, { key: "test", event: "test", title: "AstroLAB test", message: "Sky alerts can reach Home Assistant.", at: now.toISOString() });
    return;
  }
  const state = readJson(STATE_FILE, { sent: {} });

  // Each check is independent: one source being down must not silence the others.
  const checks = { aurora: checkAurora, clear: checkClear, iss: checkIss, events: checkEvents };
  const alerts = [];
  for (const [name, check] of Object.entries(checks)) {
    try { alerts.push(...await check(cfg, now, state)); }
    catch (e) { log(`${name} check failed: ${e.message}`); }
  }

  const fresh = alerts.filter((a) => !state.sent[a.key]);
  for (const a of fresh) {
    try { await send(cfg, a); if (!DRY) state.sent[a.key] = now.getTime(); }
    catch (e) { log(`could not send ${a.key}: ${e.message}`); }
  }
  // Forget sends older than a week so the state file stays small.
  for (const [k, t] of Object.entries(state.sent)) if (now - t > 7 * 24 * HOUR) delete state.sent[k];
  try { fs.writeFileSync(STATE_FILE, JSON.stringify(state)); } catch (e) { log(`could not save state: ${e.message}`); }
  if (!fresh.length) log(`checked: nothing new${alerts.length ? ` (${alerts.length} already sent)` : ""}`);
}

// Run when started directly; a test can require() the checks without side effects.
if (require.main === module) main();
else module.exports = { checkAurora, checkClear, checkIss, checkEvents, worthAPing, sunAlt };
