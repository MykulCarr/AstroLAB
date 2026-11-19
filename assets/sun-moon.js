/* AstroLAB — Sun and Moon positions without d3-celestial (which is ~1 MB).
   The Astronomical Almanac's short series: about 0.01° for the Sun and 0.3° for the
   Moon — plenty for phase, rise/set to a few minutes, and the start of darkness.
   Checked against the 24 Nov 2026 full Moon, 9 Dec new Moon and 3 Mar 2026 eclipse.
   Needs SkyAstro (sky-astro.js) for altitude.

     SunMoon.at(date)            → { sun:[ra,dec], moon:[ra,dec], elong }   (degrees;
                                   elong = Moon's ecliptic longitude minus the Sun's, 0–360:
                                   0 new, 90 first quarter, 180 full, 270 last quarter)
     SunMoon.alt(body, loc, date) → altitude in degrees ("sun" | "moon", loc = {lat, lon})
     SunMoon.nextCrossing(body, loc, from, limit, up, hours = 30)
                                 → first Date when altitude crosses `limit` going up (or down)
     SunMoon.phases(from, days)  → [{ name, emoji, date }] for each quarter in the window */
(() => {
  "use strict";
  const D2R = Math.PI / 180;
  const norm = (x) => ((x % 360) + 360) % 360;
  const sin = (d) => Math.sin(d * D2R), cos = (d) => Math.cos(d * D2R);

  function eclToRaDec(lam, bet, eps) {
    const ra = Math.atan2(sin(lam) * cos(eps) - Math.tan(bet * D2R) * sin(eps), cos(lam)) / D2R;
    const dec = Math.asin(sin(bet) * cos(eps) + cos(bet) * sin(eps) * sin(lam)) / D2R;
    return [norm(ra), dec];
  }

  function at(date) {
    const n = date.getTime() / 864e5 + 2440587.5 - 2451545.0;   // days since J2000
    const eps = 23.439 - 4e-7 * n;
    const g = norm(357.528 + 0.9856003 * n);                     // Sun mean anomaly
    const sunLam = norm(280.460 + 0.9856474 * n + 1.915 * sin(g) + 0.020 * sin(2 * g));
    const L = 218.316 + 13.176396 * n, M = 134.963 + 13.064993 * n;
    const F = 93.272 + 13.229350 * n, Dm = 297.850 + 12.190749 * n;
    // The 14 largest periodic terms (Meeus, ch. 47) — each one left out moved the
    // quarter-phase times by up to a few hours.
    // Signs as in Meeus Table 47.A (term order: D, sun M, moon M', F).
    const moonLam = norm(L + 6.289 * sin(M) + 1.274 * sin(2 * Dm - M) + 0.658 * sin(2 * Dm)
      + 0.214 * sin(2 * M) - 0.186 * sin(g) - 0.114 * sin(2 * F) + 0.059 * sin(2 * Dm - 2 * M)
      + 0.057 * sin(2 * Dm - g - M) + 0.053 * sin(2 * Dm + M) + 0.046 * sin(2 * Dm - g)
      - 0.041 * sin(g - M) - 0.035 * sin(Dm) - 0.031 * sin(g + M) + 0.015 * sin(2 * Dm - 2 * F));
    const moonBet = 5.128 * sin(F) + 0.281 * sin(M + F) - 0.278 * sin(F - M);
    // The Sun's ecliptic longitude and distance (AU) too: the Comets page needs where
    // Earth is, which is just the opposite direction.
    const R = 1.00014 - 0.01671 * cos(g) - 0.00014 * cos(2 * g);
    return { sun: eclToRaDec(sunLam, 0, eps), moon: eclToRaDec(moonLam, moonBet, eps), elong: norm(moonLam - sunLam), sunEcl: [sunLam, R] };
  }

  const alt = (body, loc, date) => { const p = at(date)[body]; return window.SkyAstro.altitude(p[0], p[1], loc.lat, loc.lon, date); };

  function nextCrossing(body, loc, from, limit, up, hours = 30) {
    const step = 5 * 6e4;
    let prev = alt(body, loc, from);
    for (let t = from.getTime() + step; t <= from.getTime() + hours * 36e5; t += step) {
      const a = alt(body, loc, new Date(t));
      if (up ? (prev < limit && a >= limit) : (prev >= limit && a < limit)) return new Date(t);
      prev = a;
    }
    return null;
  }

  // Step an hour at a time to find each quarter, then narrow to the minute.
  const QUARTERS = [[0, "New Moon", "🌑"], [90, "First Quarter", "🌓"], [180, "Full Moon", "🌕"], [270, "Last Quarter", "🌗"]];
  function phases(from, days) {
    const out = [];
    const off = (t, target) => ((at(new Date(t)).elong - target + 540) % 360) - 180;   // −180…180
    for (let t = from.getTime(); t < from.getTime() + days * 864e5; t += 36e5) {
      for (const [target, name, emoji] of QUARTERS) {
        const a = off(t, target), b = off(t + 36e5, target);
        if (a < 0 && b >= 0) {
          let lo = t, hi = t + 36e5;
          while (hi - lo > 6e4) { const mid = (lo + hi) / 2; if (off(mid, target) < 0) lo = mid; else hi = mid; }
          out.push({ name, emoji, date: new Date(hi) });
        }
      }
    }
    return out;
  }

  window.SunMoon = { at, alt, nextCrossing, phases };
})();
