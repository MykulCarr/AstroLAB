/* AstroLAB — a planet page's "Where it is now" map: the solar system from above, Sun in
   the middle, every orbit that fits, this planet highlighted and Earth marked, with a
   dashed line for our line of sight. Positions come from planet-orbits.js (the same JPL
   elements as Tonight), so nothing new is loaded. Distances use a square-root scale like
   the Comets map, so the inner orbits don't shrink to a dot on Neptune's page.
   Fills #ppMap on <main data-planet="…">. */
(() => {
  "use strict";
  const ONLY = document.querySelector("main").dataset.planet, box = document.getElementById("ppMap");
  if (!ONLY || !box) return;
  const NAMES = ["Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"];
  const SIZE = 320, C = SIZE / 2, R = C - 12, f = (v) => v.toFixed(1);

  function render() {
    const now = new Date();
    // Zoom so this planet's whole orbit fits; never closer than Mars, so Earth's orbit shows.
    const far = Math.max(1.75, Math.max(...PlanetOrbits.path(ONLY, now).map((p) => p.r)) * 1.04);
    const sc = (r) => Math.sqrt(r / far) * R;
    const pt = (x, y) => { const r = Math.hypot(x, y), k = r ? sc(r) / r : 0; return [C + x * k, C - y * k]; };
    const ring = (pts, cls) => `<polygon points="${pts.map((p) => pt(p.x, p.y).map(f).join(",")).join(" ")}" class="${cls}"/>`;

    let orbits = `<circle cx="${C}" cy="${C}" r="${f(sc(1))}" class="pm-orbit pm-earth-orbit"/>`, dots = "";
    for (const name of NAMES) {
      const lap = PlanetOrbits.path(name, now);
      if (Math.min(...lap.map((p) => p.r)) > far) continue;   // outside this view
      const me = name === ONLY, p = PlanetOrbits.helio(name, now), [x, y] = pt(p.x, p.y);
      orbits += ring(lap, me ? "pm-orbit pm-me" : "pm-orbit");
      if (!me) dots += `<circle cx="${f(x)}" cy="${f(y)}" r="3" class="pm-other"><title>${name}</title></circle>`;
    }
    const E = CometOrbit.earth(now), P = PlanetOrbits.helio(ONLY, now);
    const [ex, ey] = pt(E.x, E.y), [px, py] = pt(P.x, P.y);
    // Labels go on the outer side of each dot, so they don't sit on the Sun.
    const lbl = (x, y, text, cls) => {
      const right = x >= C;
      return `<text x="${f(x + (right ? 8 : -8))}" y="${f(y + (y < C ? -6 : 14))}" text-anchor="${right ? "start" : "end"}" class="pm-lbl ${cls}">${text}</text>`;
    };
    box.innerHTML = `<svg viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-label="Map of the solar system seen from above: where ${ONLY} and Earth are in their orbits today">
      ${orbits}<circle cx="${C}" cy="${C}" r="6" class="pm-sun"><title>Sun</title></circle>
      <line x1="${f(ex)}" y1="${f(ey)}" x2="${f(px)}" y2="${f(py)}" class="pm-sight"/>
      ${dots}<circle cx="${f(ex)}" cy="${f(ey)}" r="4" class="pm-earth"/>
      <circle cx="${f(px)}" cy="${f(py)}" r="6.5" class="pm-planet"/>
      ${lbl(ex, ey, "Earth", "")}${lbl(px, py, ONLY, "pm-me-lbl")}</svg>`;
    const o = PlanetOrbits.at(ONLY, now), light = o.delta * 499 / 60;   // light-seconds per AU
    document.getElementById("ppMapNote").textContent =
      `Today: ${o.r.toFixed(2)} AU from the Sun, ${o.delta.toFixed(2)} AU from Earth — light from ${ONLY} takes `
      + `${light < 90 ? `${Math.round(light)} minutes` : `${(light / 60).toFixed(1)} hours`} to reach us. `
      + `Seen from above the Sun's north pole; planets go round anticlockwise. Distances are square-root scaled so the inner orbits show.`;
  }

  PlanetOrbits.load().then(render).catch(() => { box.innerHTML = ""; document.getElementById("ppMapNote").textContent = "Couldn't load the planet orbits."; });
})();
