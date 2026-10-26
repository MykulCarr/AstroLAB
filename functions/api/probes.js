// Cloudflare Pages Function — where the deep-space probes are right now (NASA/JPL Horizons).
//
// One snapshot of every probe below, kept in R2 and rebuilt in the background once it is
// REFRESH old, so a visitor never waits on JPL and JPL never sees a visitor: the Worker is
// the only thing that talks to Horizons. The Missions page reads it to fill each probe's
// "Where it is now" panel.
//
// GET /api/probes → { builtAt, probes: { "<mission id>": { delta, deldot, r, rdot, launched, via? } } }
//   delta  distance from Earth (AU)      deldot  range rate from Earth (km/s, + = moving away)
//   r      distance from the Sun (AU)    rdot    range rate from the Sun (km/s)
import { corsHeaders } from "../lib/cors.js";

const HORIZONS = "https://ssd.jpl.nasa.gov/api/horizons.api";
const KEY = "cache/probes.json";
const REFRESH = 6 * 60 * 60 * 1000;   // these distances change slowly; four rebuilds a day is plenty
// Horizons answers concurrent requests from one client with 503s, so probes are fetched
// one at a time (~0.5 s each), with a single retry after a pause if it still says busy.
const RETRY_AFTER = 1500;

// Keyed by the mission's id in data/missions.json; a card gets the panel only if it is listed
// here. `target` is the Horizons body ID. Perseverance's ephemeris ends at landing (Feb 2026
// in Horizons), so it is tracked by Mars itself — the rover's distance from Earth is Mars's.
const PROBES = {
  "voyager-1":      { target: "-31",  launched: "1977-09-05" },
  "voyager-2":      { target: "-32",  launched: "1977-08-20" },
  "new-horizons":   { target: "-98",  launched: "2006-01-19" },
  "parker":         { target: "-96",  launched: "2018-08-12" },
  "jwst":           { target: "-170", launched: "2021-12-25" },
  "lucy":           { target: "-49",  launched: "2021-10-16" },
  "psyche":         { target: "-255", launched: "2023-10-13" },
  "europa-clipper": { target: "-159", launched: "2024-10-14" },
  "juice":          { target: "-28",  launched: "2023-04-14" },
  "bepicolombo":    { target: "-121", launched: "2018-10-20" },
  "mars-express":   { target: "-41",  launched: "2003-06-02" },
  "mro":            { target: "-74",  launched: "2005-08-12" },
  "mars-odyssey":   { target: "-53",  launched: "2001-04-07" },
  "curiosity":      { target: "-76",  launched: "2011-11-26" },
  "perseverance":   { target: "499",  launched: "2020-07-30", via: "Mars" },
  "lro":            { target: "-85",  launched: "2009-06-18" },
};

const J = (v) => JSON.stringify(v);
const readR2 = async (env, key) => {
  if (!env.MEDIA) return null;
  const o = await env.MEDIA.get(key);
  if (!o) return null;
  try { return JSON.parse(await o.text()); } catch { return null; }
};
const writeR2 = async (env, key, val) => { if (env.MEDIA) try { await env.MEDIA.put(key, J(val)); } catch {} };

// Horizons wants "YYYY-MM-DD HH:MM"; a one-minute window gives exactly the row we need.
const stamp = (ms) => new Date(ms).toISOString().slice(0, 16).replace("T", " ");

// One observer-table row from Earth's centre: quantity 19 (r, rdot) and 20 (delta, deldot).
async function locate(target, nowMs) {
  const q = new URLSearchParams({
    format: "json", MAKE_EPHEM: "YES", EPHEM_TYPE: "OBSERVER", OBJ_DATA: "NO", CSV_FORMAT: "YES",
    COMMAND: `'${target}'`, CENTER: "'500@399'", QUANTITIES: "'19,20'",
    START_TIME: `'${stamp(nowMs)}'`, STOP_TIME: `'${stamp(nowMs + 60000)}'`, STEP_SIZE: "'1m'",
  });
  let r = await fetch(`${HORIZONS}?${q}`, { headers: { Accept: "application/json" } });
  if (r.status === 503) {
    await new Promise((res) => setTimeout(res, RETRY_AFTER));
    r = await fetch(`${HORIZONS}?${q}`, { headers: { Accept: "application/json" } });
  }
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const text = (await r.json()).result || "";
  const body = text.split("$$SOE")[1]?.split("$$EOE")[0];
  if (!body) throw new Error("no ephemeris rows");
  // Row: date, (solar presence), (lunar presence), r, rdot, delta, deldot
  const cols = body.trim().split("\n")[0].split(",").map((c) => c.trim());
  const [r_, rdot, delta, deldot] = cols.slice(3, 7).map(Number);
  if (![r_, rdot, delta, deldot].every(Number.isFinite)) throw new Error("unparseable row");
  return { r: r_, rdot, delta, deldot };
}

// A probe that fails this round keeps its previous reading (with its own `at`), so one
// Horizons hiccup never blanks a card.
async function build(prev) {
  const now = Date.now();
  const probes = {};
  for (const [id, { target, ...meta }] of Object.entries(PROBES)) {
    try { probes[id] = { ...meta, ...(await locate(target, now)), at: now }; }
    catch { if (prev?.probes?.[id]) probes[id] = { ...prev.probes[id], ...meta }; }
  }
  return { builtAt: now, checkedAt: now, probes };
}

function respond(snap, cors) {
  return new Response(J(snap), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=600", ...cors },
  });
}

export async function onRequestGet({ request, env, waitUntil }) {
  const cors = corsHeaders(request, env);
  const snap = await readR2(env, KEY);
  if (snap) {
    if (Date.now() - (snap.checkedAt ?? snap.builtAt ?? 0) >= REFRESH && typeof waitUntil === "function") {
      // Claim the refresh first, so a burst of visitors doesn't start one each. If the
      // rebuild dies, the claim lapses and someone retries in ~10 minutes.
      await writeR2(env, KEY, { ...snap, checkedAt: Date.now() - REFRESH + 10 * 60 * 1000 });
      waitUntil(build(snap).then((fresh) => writeR2(env, KEY, fresh)).catch(() => {}));
    }
    return respond(snap, cors);
  }
  // First request ever: build synchronously this once.
  const fresh = await build(null);
  if (!Object.keys(fresh.probes).length) {
    return new Response(J({ error: "Horizons unavailable", probes: {} }), {
      status: 502, headers: { "content-type": "application/json; charset=utf-8", ...cors },
    });
  }
  await writeR2(env, KEY, fresh);
  return respond(fresh, cors);
}
