/* AstroLAB — where a comet is, from its Minor Planet Center orbital elements.
   Two-body Kepler motion around the Sun (no planetary perturbations, no light-time):
   good to a fraction of a degree for the months either side of the elements' epoch,
   which is what a "visible now" list needs. Elements are J2000 ecliptic.

     CometOrbit.helio(c, date)   → { x, y, z, r }  heliocentric ecliptic J2000, AU
     CometOrbit.observe(c, date) → { ra, dec, r, delta, mag, elong }  geocentric J2000,
                                   degrees / AU; mag = H + 5·log10 Δ + 2.5·k·log10 r
     CometOrbit.earth(date)      → { x, y, z }   from SunMoon (sun-moon.js) */
(() => {
  "use strict";
  const D2R = Math.PI / 180, K = 0.01720209895;   // Gaussian gravitational constant (rad/day)
  const EPS = 23.4392911 * D2R;                    // J2000 obliquity

  // True anomaly ν (rad) and distance r (AU) at `dt` days from perihelion.
  function anomaly(q, e, dt) {
    if (Math.abs(1 - e) < 1e-6) {                  // parabola: Barker's equation
      const W = (3 * K / Math.sqrt(2 * q * q * q)) * dt;
      const Y = Math.cbrt(W / 2 + Math.sqrt(W * W / 4 + 1));
      const s = Y - 1 / Y;
      return { nu: 2 * Math.atan(s), r: q * (1 + s * s) };
    }
    if (e < 1) {                                   // ellipse
      const a = q / (1 - e);
      let M = (K * dt) / Math.pow(a, 1.5);
      M = Math.atan2(Math.sin(M), Math.cos(M));    // wrap to −π…π
      let E = e > 0.8 ? Math.PI * Math.sign(M || 1) : M;
      for (let n = 0; n < 60; n++) {
        const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
        E -= dE;
        if (Math.abs(dE) < 1e-12) break;
      }
      return { nu: 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2)), r: a * (1 - e * Math.cos(E)) };
    }
    const a = q / (e - 1);                         // hyperbola
    const M = (K * dt) / Math.pow(a, 1.5);
    let H = Math.asinh(M / e);
    for (let n = 0; n < 60; n++) {
      const dH = (e * Math.sinh(H) - H - M) / (e * Math.cosh(H) - 1);
      H -= dH;
      if (Math.abs(dH) < 1e-12) break;
    }
    return { nu: 2 * Math.atan(Math.sqrt((e + 1) / (e - 1)) * Math.tanh(H / 2)), r: a * (e * Math.cosh(H) - 1) };
  }

  function helio(c, date) {
    const { nu, r } = anomaly(c.q, c.e, (date.getTime() - c.tp) / 864e5);
    const u = c.w * D2R + nu, O = c.node * D2R, i = c.i * D2R;
    return {
      x: r * (Math.cos(O) * Math.cos(u) - Math.sin(O) * Math.sin(u) * Math.cos(i)),
      y: r * (Math.sin(O) * Math.cos(u) + Math.cos(O) * Math.sin(u) * Math.cos(i)),
      z: r * Math.sin(u) * Math.sin(i),
      r,
    };
  }

  // Earth = the Sun's geocentric direction reversed. SunMoon's longitude is of date,
  // so take precession back out (~1.397° a century) to match the J2000 elements.
  function earth(date) {
    const [lam, R] = window.SunMoon.at(date).sunEcl;
    const T = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / (36525 * 864e5);
    const l = (lam - 1.397 * T) * D2R;
    return { x: -R * Math.cos(l), y: -R * Math.sin(l), z: 0 };
  }

  function observe(c, date) {
    const p = helio(c, date), E = earth(date);
    const x = p.x - E.x, y = p.y - E.y, z = p.z - E.z;
    const delta = Math.hypot(x, y, z);
    const yq = y * Math.cos(EPS) - z * Math.sin(EPS), zq = y * Math.sin(EPS) + z * Math.cos(EPS);
    const ra = ((Math.atan2(yq, x) / D2R) + 360) % 360, dec = Math.asin(zq / delta) / D2R;
    // Elongation: angle Sun–Earth–comet (the Sun is at −E as seen from Earth).
    const se = Math.hypot(E.x, E.y, E.z);
    const elong = Math.acos(Math.max(-1, Math.min(1, (-E.x * x - E.y * y - E.z * z) / (se * delta)))) / D2R;
    const mag = c.H + 5 * Math.log10(delta) + 2.5 * c.k * Math.log10(p.r);
    return { ra, dec, r: p.r, delta, mag, elong };
  }

  /* The brightest a comet gets within ±60 days of perihelion, sampled every 5 days —
     `peak` counts only moments ≥ 20° from the Sun, where it can actually be seen;
     `glare` is the brightest it gets closer in. A sungrazer like 342P/SOHO is "mag 7"
     only beside the Sun, where just space telescopes see it. `at` is when `peak` happens. */
  function peak(c) {
    let best = { peak: 99, glare: 99, at: c.tp };
    for (let t = c.tp - 60 * 864e5; t <= c.tp + 60 * 864e5; t += 5 * 864e5) {
      const o = observe(c, new Date(t));
      if (o.elong >= 20) { if (o.mag < best.peak) { best.peak = o.mag; best.at = t; } }
      else best.glare = Math.min(best.glare, o.mag);
    }
    return best;
  }

  // Speed around the Sun, km/s (vis-viva: v² = GM(2/r − 1/a), with 1/a = (1 − e)/q so it
  // also holds for open orbits). 1 AU/day = 1731.46 km/s.
  function speed(c, date) {
    const r = helio(c, date).r;
    return Math.sqrt(K * K * Math.max(0, 2 / r - (1 - c.e) / c.q)) * 1731.46;
  }
  // Heading toward the Sun (before perihelion) or away from it (after).
  const inbound = (c, date) => date.getTime() < c.tp;

  window.CometOrbit = { helio, observe, earth, peak, speed, inbound };
})();
