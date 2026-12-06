/* AstroLAB — where the planets are, without loading the Sky chart (d3-celestial).
   Orbits: JPL's "approximate positions of the planets" (Standish), the table d3-celestial
   itself ships as assets/vendor/…/data/planets.json — elements at J2000 plus their drift
   per century, good to a few arcminutes for 1800–2050. Each date's elements are turned
   into the perihelion form comet-orbit.js already solves (q, e, i, node, w, tp), so the
   Kepler maths and the Earth position are shared with the Comets page.
   Brightness and disc size: Meeus, Astronomical Algorithms ch. 41 (Saturn's rings left
   out — they add up to ~0.5 mag when wide open, little near edge-on as in 2025–27).
   Needs SunMoon (sun-moon.js) and CometOrbit (comet-orbit.js).

     await PlanetOrbits.load()       → the planet names, Mercury … Neptune
     PlanetOrbits.at(name, date)     → { ra, dec, r, delta, elong, mag, size, illum, evening }
                                       degrees / AU / arcsec; illum 0–1 lit fraction;
                                       evening = east of the Sun (an evening-sky planet)
     PlanetOrbits.helio(name, date)  → { x, y, z, r } heliocentric ecliptic J2000, AU
     PlanetOrbits.path(name, date)   → [{ x, y }…] one whole orbit, for drawing (planet-map.js) */
(() => {
  "use strict";
  const D2R = Math.PI / 180, K = 0.01720209895;   // Gaussian gravitational constant (rad/day)
  const SRC = "/assets/vendor/d3-celestial-0.7.35/data/planets.json";
  const IDS = { mer: "Mercury", ven: "Venus", mar: "Mars", jup: "Jupiter", sat: "Saturn", ura: "Uranus", nep: "Neptune" };
  // [V(1,0), phase coefficients for i, i², i³] and equatorial diameter at 1 AU (″), Meeus ch. 41.
  const MAG = { Mercury: [-0.42, 0.0380, -0.000273, 0.000002], Venus: [-4.40, 0.0009, 0.000239, -0.00000065],
    Mars: [-1.52, 0.016, 0, 0], Jupiter: [-9.40, 0.005, 0, 0], Saturn: [-8.88, 0.044, 0, 0], Uranus: [-7.19, 0, 0, 0], Neptune: [-6.87, 0, 0, 0] };
  const SIZE = { Mercury: 6.74, Venus: 16.92, Mars: 9.36, Jupiter: 196.94, Saturn: 165.6, Uranus: 70.48, Neptune: 68.3 };
  const els = {};
  let loading = null;

  function load() {
    loading = loading || fetch(SRC).then((r) => r.json()).then((d) => {
      for (const [id, name] of Object.entries(IDS)) els[name] = d[id].elements[0];
      return Object.values(IDS);
    });
    return loading;
  }

  // The elements on `date`, in the perihelion form CometOrbit.helio takes.
  function orbit(el, date) {
    const T = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / (36525 * 864e5);
    const a = el.a + el.da * T, e = el.e + el.de * T, W = el.W + el.dW * T, N = el.N + el.dN * T;
    const M = ((((el.L + el.dL * T) - W) % 360) + 540) % 360 - 180;   // mean anomaly, −180…180°
    const n = K / Math.pow(a, 1.5);                                     // rad/day
    return { q: a * (1 - e), e, i: el.i + el.di * T, node: N, w: W - N, tp: date.getTime() - (M * D2R / n) * 864e5, H: 0, k: 0 };
  }

  function at(name, date) {
    const o = CometOrbit.observe(orbit(els[name], date), date);
    const E = CometOrbit.earth(date), R = Math.hypot(E.x, E.y, E.z);
    // Phase angle: Sun–planet–Earth.
    const cosI = Math.max(-1, Math.min(1, (o.r * o.r + o.delta * o.delta - R * R) / (2 * o.r * o.delta)));
    const i = Math.acos(cosI) / D2R, [v, c1, c2, c3] = MAG[name];
    const sun = SunMoon.at(date).sun;
    return {
      ra: o.ra, dec: o.dec, r: o.r, delta: o.delta, elong: o.elong,
      mag: v + 5 * Math.log10(o.r * o.delta) + c1 * i + c2 * i * i + c3 * i * i * i,
      size: SIZE[name] / o.delta,
      illum: (1 + cosI) / 2,
      evening: ((o.ra - sun[0] + 360) % 360) < 180,
    };
  }

  const helio = (name, date) => CometOrbit.helio(orbit(els[name], date), date);

  // One lap with the elements frozen at `date`: drift over a lap is far below a pixel.
  function path(name, date, n = 120) {
    const o = orbit(els[name], date), lap = 2 * Math.PI / (K / Math.pow(els[name].a, 1.5)) * 864e5;
    return Array.from({ length: n }, (_, k) => CometOrbit.helio(o, new Date(date.getTime() + lap * k / n)));
  }

  window.PlanetOrbits = { load, at, helio, path };
})();
