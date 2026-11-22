/* AstroLAB — star-hopping: how to find something from a star everyone can find.
   Start at the nearest bright, named star (magnitude ≤ 2.2), then hop between stars
   of magnitude ≤ 4.5 — bright enough for a city-ish sky or a finder scope — in jumps of
   at most 7°, to the target. Shortest path by Dijkstra, where each hop costs its length
   plus a little extra, and fainter stars cost more, so the route prefers few, bright
   stepping stones. Stars come from SkyCatalog (the chart's own data).

     SkyHop.route(pos, stars) → [{ label, lon, lat, mag }, …, target] or null
                                (pos = [RA°, Dec°]; null = target is itself a bright star)
     SkyHop.step(a, b, date, place) → "4° up and to the right — about four finger-widths"
                                (place = [lat, lon], or null → compass points on the sky)
   Used by the Sky chart (sky-info.js) and the Telescope console (telescope.js). */
(() => {
  "use strict";
  const ANCHOR_MAG = 2.2, HOP_MAG = 4.5, MAX_HOP = 8, NEAR = 35;
  const sep = (a, b) => SkyAstro.separation(a, b);

  function route(pos, stars) {
    const anchors = stars.filter((s) => s.mag <= ANCHOR_MAG && s.named);
    if (anchors.some((s) => sep([s.lon, s.lat], pos) < 0.3)) return null;   // it IS a bright star
    const anchor = anchors
      .map((s) => ({ s, d: sep([s.lon, s.lat], pos) }))
      .filter((x) => x.d < NEAR)
      .sort((a, b) => (a.d + a.s.mag * 3) - (b.d + b.s.mag * 3))[0];
    if (!anchor) return [];                                                 // nothing bright nearby
    // Candidate stepping stones: bright-enough stars in the band between anchor and target.
    const span = anchor.d / 2 + MAX_HOP;
    const mid = [anchor.s.lon, anchor.s.lat];
    const nodes = [anchor.s, ...stars.filter((s) => s.mag <= HOP_MAG && s !== anchor.s
      && (sep([s.lon, s.lat], pos) < anchor.d + 1) && sep([s.lon, s.lat], mid) < anchor.d + span)];
    const target = { label: "target", lon: pos[0], lat: pos[1], mag: 0, isTarget: true };
    nodes.push(target);
    const n = nodes.length, dist = new Array(n).fill(Infinity), prev = new Array(n).fill(-1), done = new Array(n).fill(false);
    dist[0] = 0;
    for (let it = 0; it < n; it++) {
      let u = -1;
      for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
      if (u < 0 || dist[u] === Infinity) break;
      done[u] = true;
      if (nodes[u].isTarget) break;
      for (let v = 0; v < n; v++) {
        if (done[v]) continue;
        const d = sep([nodes[u].lon, nodes[u].lat], [nodes[v].lon, nodes[v].lat]);
        if (d > MAX_HOP) continue;
        // The last hop lands on something faint, so it counts double: a route that ends
        // a finger-width from the target (M57 between β and γ Lyrae, M13 from η Herculis)
        // beats one long leap — growing with the square of its length.
        const cost = (nodes[v].isTarget ? d * d / 2 : d + Math.max(0, nodes[v].mag - 2) * 0.8) + 1.5;
        if (dist[u] + cost < dist[v]) { dist[v] = dist[u] + cost; prev[v] = u; }
      }
    }
    const end = n - 1;
    if (dist[end] === Infinity) return [anchor.s, target];   // no chain of stars: one long hop
    const path = [];
    for (let i = end; i >= 0; i = prev[i]) path.unshift(nodes[i]);
    return path;
  }

  // Which way, and how far, as you look at the sky: up/down from altitude, left/right
  // from azimuth (facing it, azimuth grows to the right). Below the horizon there is
  // no up, so fall back to compass directions on the sky.
  const WAYS = ["to the right", "up and to the right", "up", "up and to the left", "to the left", "down and to the left", "down", "down and to the right"];
  const SKY = ["east", "north-east", "north", "north-west", "west", "south-west", "south", "south-east"];
  function reach(d) {
    if (d < 1.5) return "about one finger-width";
    if (d < 7.5) return `about ${["", "", "two", "three", "four", "five", "six", "seven"][Math.round(d)]} finger-widths`;
    const fists = Math.round(d / 10 * 2) / 2;
    return `about ${fists <= 1 ? "one fist" : `${String(fists).replace(".5", "½")} fists`}`;
  }
  function step(a, b, date, place) {
    const [lat, lon] = place || [];
    const d = sep([a.lon, a.lat], [b.lon, b.lat]);
    const alt1 = place ? SkyAstro.altitude(a.lon, a.lat, lat, lon, date) : -1;
    const alt2 = place ? SkyAstro.altitude(b.lon, b.lat, lat, lon, date) : -1;
    let way;
    if (alt1 > 0 && alt2 > 0) {
      const az1 = SkyAstro.azimuth(a.lon, a.lat, lat, lon, date), az2 = SkyAstro.azimuth(b.lon, b.lat, lat, lon, date);
      const dAz = ((az2 - az1 + 540) % 360 - 180) * Math.cos(((alt1 + alt2) / 2) * Math.PI / 180);
      way = WAYS[Math.round(((Math.atan2(alt2 - alt1, dAz) * 180 / Math.PI) + 360) % 360 / 45) % 8];
    } else {
      const dRa = ((b.lon - a.lon + 540) % 360 - 180) * Math.cos(((a.lat + b.lat) / 2) * Math.PI / 180);
      way = `towards the ${SKY[Math.round(((Math.atan2(b.lat - a.lat, dRa) * 180 / Math.PI) + 360) % 360 / 45) % 8]}`;
    }
    return `${d < 10 ? d.toFixed(1) : Math.round(d)}° ${way} — ${reach(d)} at arm's length`;
  }

  window.SkyHop = { route, step };
})();
