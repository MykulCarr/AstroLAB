// Parse the Minor Planet Center's CometEls.txt (one comet per line, fixed columns,
// documented at https://minorplanetcenter.net/iau/info/CometOrbitFormat.html).
// Elements are heliocentric, J2000 ecliptic. Output is trimmed to what the Comets
// page computes with, and to comets whose perihelion is within `years` of now —
// a comet decades from the Sun can't be bright, and it keeps the payload small.
//
//   { name, tp (ms, UTC≈TT), q (AU), e, w, node, i (deg), H, k }
//   magnitude = H + 5·log10(Δ) + 2.5·k·log10(r)

// Where tools/refresh-comets.mjs stores the parsed list and /api/comets reads it.
export const COMETS_KEY = "cache/comets.json";

export function parseCometEls(text, now = Date.now(), years = 4) {
  const out = [];
  const span = years * 365.25 * 864e5;
  for (const line of String(text).split(/\r?\n/)) {
    if (line.length < 103) continue;
    const num = (a, b) => parseFloat(line.slice(a - 1, b));
    const y = num(15, 18), m = num(20, 21), d = num(23, 29);
    if (!Number.isFinite(y) || !Number.isFinite(d)) continue;
    const tp = Date.UTC(y, m - 1, 1) + (d - 1) * 864e5;
    if (Math.abs(tp - now) > span) continue;
    const row = {
      name: line.slice(102, 158).trim().replace(/`/g, "ʻ"),   // the MPC writes ʻOumuamua with a backtick
      tp, q: num(31, 39), e: num(42, 49), w: num(52, 59), node: num(62, 69), i: num(72, 79),
      H: num(92, 95), k: num(97, 100),
    };
    if (!row.name || !Number.isFinite(row.q) || !Number.isFinite(row.e)) continue;
    if (!Number.isFinite(row.H)) continue;   // no magnitude parameters → can't predict brightness
    if (!Number.isFinite(row.k)) row.k = 4;  // MPC's usual default slope
    out.push(row);
  }
  return out;
}
