/* AstroLAB — Messier: how each object fares tonight at the place saved on /sky.
   Tonight's darkness = Sun below −18° (or −12° on nights that never get fully dark),
   from now if it is already dark. Each object is sampled every 15 minutes through it
   (SkyAstro.altitude, positions from data/messier.json). No request leaves the page.

     MessierTonight.loc                → the saved place, or null
     MessierTonight.compute(objects)   → { [n]: { max, at, now } }   (degrees, Date, degrees)
                                         or null when there is no saved place / no darkness
     MessierTonight.label(t)           → { text, tone } for a card badge */
(() => {
  "use strict";
  const loc = (() => { try { return JSON.parse(localStorage.getItem("astrolab_loc") || "null"); } catch { return null; } })();
  const tz = (loc && loc.timezone) || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const clock = (d) => d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", timeZone: tz });

  function darkWindow() {
    const now = new Date();
    for (const limit of [-18, -12]) {
      const dark = SunMoon.alt("sun", loc, now) < limit;
      const start = dark ? now : SunMoon.nextCrossing("sun", loc, now, limit, false, 24);
      if (!start) continue;
      const end = SunMoon.nextCrossing("sun", loc, start, limit, true, 24);
      if (end) return { start, end };
    }
    return null;
  }

  function compute(objects) {
    if (!loc || !window.SunMoon || !window.SkyAstro) return null;
    const w = darkWindow();
    if (!w) return null;
    const now = new Date(), out = {};
    for (const o of objects) {
      if (!Number.isFinite(o.ra)) continue;
      let max = -90, at = w.start;
      for (let t = w.start.getTime(); t <= w.end.getTime(); t += 15 * 6e4) {
        const a = SkyAstro.altitude(o.ra, o.dec, loc.lat, loc.lon, new Date(t));
        if (a > max) { max = a; at = new Date(t); }
      }
      out[o.n] = { max, at, now: SkyAstro.altitude(o.ra, o.dec, loc.lat, loc.lon, now) };
    }
    out._window = w;
    return out;
  }

  // 20° is about where haze and the horizon stop eating faint objects.
  function label(t) {
    if (!t) return null;
    if (t.max >= 20) return { text: `Up tonight · ${Math.round(t.max)}° at ${clock(t.at)}`, tone: "up" };
    if (t.max > 0) return { text: `Low tonight · ${Math.round(t.max)}°`, tone: "low" };
    return { text: "Not up after dark", tone: "down" };
  }

  window.MessierTonight = { loc, compute, label, clock };
})();
