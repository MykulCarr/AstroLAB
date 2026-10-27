// Cloudflare Pages Function — where a deep-space probe has been: its path round the Sun
// from launch to today, from NASA/JPL Horizons. Drawn by the Missions page's journey map.
//
// GET /api/probe-paths?id=<mission id> → { id, launched, builtAt, pts: [[x, y, d], …] }
//   x, y  heliocentric ecliptic position (AU)      d  days since launch
//
// Each probe's path lives in its own R2 object, so two visitors refreshing different
// probes can never overwrite each other. A path never fetched before is built on the spot
// (one Horizons request, ~1–2 s); after that it is served from R2 and rebuilt in the
// background once it is a day old — it only ever grows at the end.
import { corsHeaders } from "../lib/cors.js";
import { PROBES, horizons, ephemerisRows, readR2, writeR2 } from "../lib/horizons.js";

const KEY = (id) => `cache/probe-path/${id}.json`;
const REFRESH = 24 * 60 * 60 * 1000;
const KM_PER_AU = 149597870.7;
const DAY = 86400000;

const J = (v) => JSON.stringify(v);
const isoDay = (ms) => new Date(ms).toISOString().slice(0, 10);

// Heliocentric x/y over [start, stop] in `steps` equal intervals. When the target's
// ephemeris doesn't cover the whole span, Horizons says where it starts or ends; the
// request is retried once inside that window and the window is returned with the points.
async function vectors(target, start, stop, steps) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const text = await horizons({
      EPHEM_TYPE: "VECTORS", COMMAND: `'${target}'`, CENTER: "'500@10'", REF_PLANE: "'ECLIPTIC'",
      VEC_TABLE: "'1'", START_TIME: `'${start}'`, STOP_TIME: `'${stop}'`, STEP_SIZE: `'${steps}'`,
    });
    const rows = ephemerisRows(text);
    if (rows) {
      return {
        stop,
        rows: rows.map((row) => {
          const c = row.split(",").map((v) => v.trim());
          return { jd: Number(c[0]), x: Number(c[2]) / KM_PER_AU, y: Number(c[3]) / KM_PER_AU };
        }).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y)),
      };
    }
    // e.g. 'No ephemeris for target "Mars2020 (spacecraft)" after A.D. 2026-FEB-19 00:00:00.0000 TDB'
    const after = text.match(/after A\.D\. (\d{4}-[A-Z]{3}-\d{2} \d{2}:\d{2})/);
    const prior = text.match(/prior to A\.D\. (\d{4}-[A-Z]{3}-\d{2} \d{2}:\d{2})/);
    if (after) stop = after[1];
    else if (prior) start = prior[1];
    else break;
  }
  throw new Error(`no ephemeris for ${target}`);
}

const JD_UNIX_EPOCH = 2440587.5;
const jdToMs = (jd) => (jd - JD_UNIX_EPOCH) * DAY;

// The first years hold the flybys and arrivals, so they get half the points: one request
// for launch + EARLY, one for the rest (a 49-year Voyager path in 120 even steps is one
// point every five months, and the trip to Jupiter becomes a few straight lines).
const EARLY = 3 * 365 * DAY;

async function buildPath(spec, now) {
  const launchMs = Date.parse(`${spec.launched}T00:00:00Z`);
  const steps = spec.samples || 160;
  const target = spec.pathTarget || spec.target;
  // A day after launch: most ephemerides begin a few hours into the flight.
  const start = launchMs + DAY, split = launchMs + EARLY;
  let rows;
  if (now - split < 30 * DAY) rows = (await vectors(target, isoDay(start), isoDay(now), steps)).rows;
  else {
    const early = await vectors(target, isoDay(start), isoDay(split), Math.round(steps / 2));
    // An early window cut short (ephemeris ended) means there is no later part to fetch.
    const lateFrom = jdToMs(early.rows[early.rows.length - 1].jd);
    rows = early.rows;
    if (now - lateFrom > 2 * DAY) {
      try { rows = rows.concat((await vectors(target, isoDay(lateFrom + DAY), isoDay(now), Math.round(steps / 2))).rows); }
      catch { /* the later window is outside this target's ephemeris; the main target picks up below */ }
    }
  }
  // The path target ran out before today (Perseverance): carry on with the main target.
  const lastMs = jdToMs(rows[rows.length - 1].jd);
  if (spec.pathTarget && now - lastMs > 2 * DAY) {
    const rest = Math.max(10, Math.round(steps * (now - lastMs) / (now - launchMs)));
    rows = rows.concat((await vectors(spec.target, isoDay(lastMs + DAY), isoDay(now), rest)).rows);
  }
  const launchJd = launchMs / DAY + JD_UNIX_EPOCH;
  return rows.map((p) => [+p.x.toFixed(4), +p.y.toFixed(4), +(p.jd - launchJd).toFixed(1)]);
}

function respond(body, cors, status = 200) {
  return new Response(J(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": status === 200 ? "public, max-age=3600" : "no-store", ...cors },
  });
}

export async function onRequestGet({ request, env, waitUntil }) {
  const cors = corsHeaders(request, env);
  const id = new URL(request.url).searchParams.get("id") || "";
  const spec = PROBES[id];
  if (!spec) return respond({ error: "unknown probe" }, cors, 404);

  const snap = await readR2(env, KEY(id));
  const now = Date.now();
  if (snap) {
    if (now - (snap.checkedAt ?? snap.builtAt ?? 0) >= REFRESH && typeof waitUntil === "function") {
      // Claim first so a burst of visitors starts one rebuild, not one each.
      await writeR2(env, KEY(id), { ...snap, checkedAt: now - REFRESH + 10 * 60 * 1000 });
      waitUntil(buildPath(spec, now)
        .then((pts) => writeR2(env, KEY(id), { id, builtAt: now, checkedAt: now, pts }))
        .catch(() => {}));
    }
    return respond({ id, launched: spec.launched, builtAt: snap.builtAt, pts: snap.pts }, cors);
  }
  try {
    const pts = await buildPath(spec, now);
    await writeR2(env, KEY(id), { id, builtAt: now, checkedAt: now, pts });
    return respond({ id, launched: spec.launched, builtAt: now, pts }, cors);
  } catch {
    return respond({ error: "Horizons unavailable" }, cors, 502);
  }
}
