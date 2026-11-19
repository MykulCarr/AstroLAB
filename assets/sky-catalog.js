/* AstroLAB — the chart's own star and constellation data, as a catalogue.
   ------------------------------------------------------------
   d3-celestial already ships (and the chart already downloads) every star it
   draws (stars.6.json: position + magnitude by HIP number), their names and
   designations (starnames.json, including each star's constellation) and the
   88 constellations with a centre and size (constellations.json). The vendor
   files are cached immutably, so reading them again costs no download.

   This joins them into what the Sky page needs:
     stars — every drawn star: { hip, lon, lat, mag, label, desig, con, cat:"Star" }
     cons  — every constellation: { id, label, lon, lat, size, zoomFactor,
             stars: its brightest named/lettered stars, brightest first }
   Labels: proper name if it has one (Betelgeuse), else its Bayer letter or
   Flamsteed number with the constellation's Latin genitive (δ Orionis,
   58 Orionis), else its HD or HIP catalogue number.

     SkyCatalog.load() → Promise<{ stars, cons }>   (fetched once) */
(() => {
  "use strict";
  const BASE = "/assets/vendor/d3-celestial-0.7.35/data/";
  const PER_CON = 10, CON_MAG = 4.5;
  let pending = null;

  // How far to zoom so a constellation of `size` degrees fills the view with
  // some sky around it. Zoom 1 shows roughly horizon to horizon (~180°).
  const fitZoom = (size) => Math.max(1, Math.min(3.5, 180 / (size * 1.6)));

  async function build() {
    const get = (f) => fetch(BASE + f).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const [starsGeo, names, consGeo, linesGeo] = await Promise.all([get("stars.6.json"), get("starnames.json"), get("constellations.json"), get("constellations.lines.json")]);
    if (!starsGeo || !consGeo) return { stars: [], cons: [] };

    const consById = new Map();
    const seen = {};
    const cons = consGeo.features.map((f) => {
      const p = f.properties || {}, d = p.display || f.geometry.coordinates;
      seen[f.id] = (seen[f.id] || 0) + 1;
      // Serpens comes in two separate halves, listed twice.
      // Latin name as the label (what charts and guides use), English meaning alongside.
      const label = f.id === "Ser" ? `Serpens ${seen[f.id] === 1 ? "Caput" : "Cauda"}` : (p.name || p.en || f.id);
      const en = f.id === "Ser" ? `the Serpent (${seen[f.id] === 1 ? "head" : "tail"})` : (p.en && p.en !== p.name ? `the ${p.en}` : "");
      const c = { id: f.id, label, en, gen: p.gen || p.name || f.id, lon: d[0], lat: d[1], size: d[2] || 30, cat: "Constellations", type: "Constellation", stars: [] };
      c.zoomFactor = fitZoom(c.size);
      if (!consById.has(f.id)) consById.set(f.id, c);
      return c;
    });

    // True centre and size of each figure, from its stick-figure lines: the
    // mean direction of every line point (averaged as 3-D unit vectors, so a
    // figure straddling RA 0°/360° comes out right) and the farthest point's
    // distance from it. The "display" size in constellations.json is a zoom
    // hint, not an angular extent (tiny Crux scores 50, Orion 75).
    const D = Math.PI / 180;
    const linesById = {};
    for (const f of (linesGeo && linesGeo.features) || []) (linesById[f.id] = linesById[f.id] || []).push(f);
    const used = {};
    for (const c of cons) {
      const k = used[c.id] = (used[c.id] || 0) + 1;
      const f = (linesById[c.id] || [])[k - 1];
      const pts = f ? f.geometry.coordinates.flat() : [];
      if (!pts.length) continue;
      let x = 0, y = 0, z = 0;
      for (const [ra, de] of pts) { x += Math.cos(de * D) * Math.cos(ra * D); y += Math.cos(de * D) * Math.sin(ra * D); z += Math.sin(de * D); }
      const lon = Math.atan2(y, x) / D, lat = Math.atan2(z, Math.hypot(x, y)) / D;
      const sep = ([ra, de]) => Math.acos(Math.max(-1, Math.min(1,
        Math.sin(de * D) * Math.sin(lat * D) + Math.cos(de * D) * Math.cos(lat * D) * Math.cos((ra - lon) * D)))) / D;
      c.lon = lon; c.lat = lat; c.radius = Math.max(...pts.map(sep));
    }

    const stars = starsGeo.features.map((f) => {
      const n = (names && names[f.id]) || {};
      const con = consById.get(n.c);
      const gen = con ? con.gen : (n.c || "");
      const letter = n.bayer ? `${n.bayer} ${gen}` : n.flam ? `${n.flam} ${gen}` : "";
      const label = n.name || letter || n.hd || `HIP ${f.id}`;
      const desig = n.name && letter ? letter : "";
      const [lon, lat] = f.geometry.coordinates;
      return { hip: f.id, lon, lat, mag: f.properties.mag, label, desig, con: con ? con.label : "", conId: n.c, cat: "Star", type: "Star", zoomFactor: 2.5, named: Boolean(n.name || letter) };
    });

    // Each constellation's brightest stars that have a name or letter to show.
    // A few faint constellations have nothing that bright, so they dip to 5.5.
    for (const s of stars) {
      const c = consById.get(s.conId);
      if (c && s.named && s.mag <= 5.5) c.stars.push(s);
    }
    for (const c of consById.values()) {
      const bright = c.stars.filter((s) => s.mag <= CON_MAG);
      if (bright.length >= 3) c.stars = bright;
    }
    for (const c of consById.values()) c.stars = c.stars.sort((a, b) => a.mag - b.mag).slice(0, PER_CON);
    // The second Serpens half shares the first's star list.
    for (const c of cons) if (!c.stars.length && consById.get(c.id) !== c) c.stars = consById.get(c.id).stars;

    cons.sort((a, b) => a.label.localeCompare(b.label));
    return { stars, cons };
  }

  window.SkyCatalog = { load: () => (pending = pending || build()) };
})();
