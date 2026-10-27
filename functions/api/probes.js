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
import { PROBES, horizons, ephemerisRows, readR2, writeR2 } from "../lib/horizons.js";

const KEY = "cache/probes.json";
const REFRESH = 6 * 60 * 60 * 1000;   // these distances change slowly; four rebuilds a day is plenty
// The probe list lives in ../lib/horizons.js, shared with /api/probe-paths.

const J = (v) => JSON.stringify(v);

// Horizons wants "YYYY-MM-DD HH:MM"; a one-minute window gives exactly the row we need.
const stamp = (ms) => new Date(ms).toISOString().slice(0, 16).replace("T", " ");

// One observer-table row from Earth's centre: quantity 19 (r, rdot) and 20 (delta, deldot).
async function locate(target, nowMs) {
  const rows = ephemerisRows(await horizons({
    EPHEM_TYPE: "OBSERVER", COMMAND: `'${target}'`, CENTER: "'500@399'", QUANTITIES: "'19,20'",
    START_TIME: `'${stamp(nowMs)}'`, STOP_TIME: `'${stamp(nowMs + 60000)}'`, STEP_SIZE: "'1m'",
  }));
  if (!rows) throw new Error("no ephemeris rows");
  // Row: date, (solar presence), (lunar presence), r, rdot, delta, deldot
  const cols = rows[0].split(",").map((c) => c.trim());
  const [r_, rdot, delta, deldot] = cols.slice(3, 7).map(Number);
  if (![r_, rdot, delta, deldot].every(Number.isFinite)) throw new Error("unparseable row");
  return { r: r_, rdot, delta, deldot };
}

// A probe that fails this round keeps its previous reading (with its own `at`), so one
// Horizons hiccup never blanks a card.
async function build(prev) {
  const now = Date.now();
  const probes = {};
  for (const [id, { target, launched, via }] of Object.entries(PROBES)) {
    const meta = via ? { launched, via } : { launched };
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
