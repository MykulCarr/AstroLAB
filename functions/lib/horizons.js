// Shared by /api/probes (where each probe is now) and /api/probe-paths (where it has been):
// the list of tracked probes, a polite Horizons request, and the R2 helpers both use.

export const HORIZONS = "https://ssd.jpl.nasa.gov/api/horizons.api";

// Keyed by the mission's id in data/missions.json; a card gets the panels only if it is
// listed here. `target` is the Horizons body ID. `samples` is how many points the path
// gets — Parker loops the Sun every 88 days, so it needs far more than a Voyager.
// Perseverance's own ephemeris ends at landing (Feb 2026 in Horizons), so it is placed by
// Mars itself (`via`); its path follows the rover (`pathTarget`) until that ephemeris
// runs out, then Mars.
export const PROBES = {
  "voyager-1":      { target: "-31",  launched: "1977-09-05" },
  "voyager-2":      { target: "-32",  launched: "1977-08-20" },
  "new-horizons":   { target: "-98",  launched: "2006-01-19", samples: 200 },
  "parker":         { target: "-96",  launched: "2018-08-12", samples: 900 },
  "jwst":           { target: "-170", launched: "2021-12-25" },
  "lucy":           { target: "-49",  launched: "2021-10-16", samples: 240 },
  "psyche":         { target: "-255", launched: "2023-10-13", samples: 200 },
  "europa-clipper": { target: "-159", launched: "2024-10-14", samples: 200 },
  "juice":          { target: "-28",  launched: "2023-04-14", samples: 240 },
  "bepicolombo":    { target: "-121", launched: "2018-10-20", samples: 500 },
  "mars-express":   { target: "-41",  launched: "2003-06-02" },
  "mro":            { target: "-74",  launched: "2005-08-12" },
  "mars-odyssey":   { target: "-53",  launched: "2001-04-07" },
  "curiosity":      { target: "-76",  launched: "2011-11-26" },
  "perseverance":   { target: "499",  launched: "2020-07-30", via: "Mars", pathTarget: "-168" },
  "lro":            { target: "-85",  launched: "2009-06-18" },
  "hera":           { target: "-91",  launched: "2024-10-07", samples: 200 },
  "solar-orbiter":  { target: "-144", launched: "2020-02-10", samples: 500 },
  "hope":           { target: "-62",  launched: "2020-07-19" },
  "soho":           { target: "-21",  launched: "1995-12-02" },
  "euclid":         { target: "-680", launched: "2023-07-01" },
  "roman":          { target: "-211", launched: "2026-08-30" },
  "imap":           { target: "-43",  launched: "2025-09-24" },
};

// Horizons answers concurrent requests from one client with 503s, so callers go one at a
// time, and a busy answer gets a single retry after a pause. Returns the `result` text.
const RETRY_AFTER = 1500;
export async function horizons(params) {
  const url = `${HORIZONS}?${new URLSearchParams({ format: "json", MAKE_EPHEM: "YES", OBJ_DATA: "NO", CSV_FORMAT: "YES", ...params })}`;
  let r = await fetch(url, { headers: { Accept: "application/json" } });
  if (r.status === 503) {
    await new Promise((res) => setTimeout(res, RETRY_AFTER));
    r = await fetch(url, { headers: { Accept: "application/json" } });
  }
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return (await r.json()).result || "";
}
// The rows between $$SOE and $$EOE, or null when Horizons explains why there are none.
export const ephemerisRows = (text) => text.split("$$SOE")[1]?.split("$$EOE")[0]?.trim().split("\n") ?? null;

export const readR2 = async (env, key) => {
  if (!env.MEDIA) return null;
  const o = await env.MEDIA.get(key);
  if (!o) return null;
  try { return JSON.parse(await o.text()); } catch { return null; }
};
export const writeR2 = async (env, key, val) => { if (env.MEDIA) try { await env.MEDIA.put(key, JSON.stringify(val)); } catch {} };
