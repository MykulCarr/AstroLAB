/* NEO orbit map for Space Weather — split out of spaceweather.js (2026-12-12).
   Draws the top-down orbit map of near-Earth objects (JPL SBDB elements →
   two-body orbits + live positions), with zoom/pan/rotate, path tracing and the
   🌙 Earth-centered close-up. Mechanism notes live in docs/ENGINEERING-SUMMARY.md.

   It is a factory rather than a self-starting IIFE because it shares helpers
   with spaceweather.js ($, esc, getJSON, the inner-planet ephemeris, NEO size
   and date formatting). spaceweather.js passes those in once, so each helper
   still has exactly one definition. Load this file before spaceweather.js. */
window.makeNeoMap = (shared) => {
  "use strict";
  const { $, esc, getJSON, innerPlanets, AU_KM, AU_LD, estDiameter, sizeStr, neoDate } = shared;

  /* ── NEO orbit map: JPL SBDB elements → top-down trajectories + live positions ── */
  const JD_UNIX = 2440587.5;
  const nowJD = () => Date.now() / 86400000 + JD_UNIX;
  const EARTH_EL = { a: 1.00000102, e: 0.0167086, i: 0, om: 0, w: 102.9373, ma: 357.529, epoch: 2451545.0, per: 365.256363 };
  const PLANET_REF = [
    { name: "Mercury", a: 0.387, col: "#b9b0a3" },
    { name: "Venus", a: 0.723, col: "#e6c887" },
    { name: "Earth", a: 1.0, col: "#5aa0ff" },
    { name: "Mars", a: 1.524, col: "#e07a4f" },
  ];
  const sbdbCache = new Map();

  // ---- map zoom/pan: re-render geometry with a {z, panX, panY} transform on a FIXED viewBox,
  // so stroke widths and labels stay crisp at any zoom (no viewBox scaling). Persists across refresh.
  const NEO_S = 360, NEO_C = NEO_S / 2;
  let neoT = { z: 1, panX: 0, panY: 0, rot: 0 };
  let neoState = null; // { scene, sc0, planetsGeo, objsGeo, tip, defZ, legend, cuBtn }
  let neoUserInteracted = false; // once true, stop forcing the default zoom on refresh
  let neoSel = null, neoSelDes = null, neoHover = null; // traced object: locked index (click) / its designation / transient hover
  // Earth-centered close-up (🌙): swaps the heliocentric frame for a to-scale flyby
  // diagram of the traced object — Earth fixed at the centre, the Moon's orbit as the
  // yardstick. Zoom/pan/rotate keep working; toggling back restores the saved view.
  const MOON_KM = 384400, EARTH_R_KM = 6371, GEO_KM = 42164;
  let neoCU = false, neoSaveT = null;
  const NEO_LEGEND = `Top-down view, orbits to scale · ☉ Sun · rings = planet orbits · each colored line &amp; dot is a listed asteroid (matching swatch). Click a line, dot, or list entry to trace its path — it marks ◦ current position and ✦ closest approach to Earth. Hover for live distance. Scroll / pinch / +− to zoom, drag to pan, ↺↻ to rotate, 🌙 for an Earth-centered close-up of the traced pass.`;
  // Per-object line colours so each listed asteroid maps to its orbit (and a swatch in the list).
  const NEO_COLORS = ["#5eead4", "#a78bfa", "#f472b6", "#fbbf24", "#38bdf8", "#4ade80", "#fb7185", "#c084fc", "#facc15", "#22d3ee", "#e879f9", "#a3e635", "#fb923c", "#60a5fa", "#34d399", "#f0abfc"];
  const neoColor = (i) => NEO_COLORS[((i % NEO_COLORS.length) + NEO_COLORS.length) % NEO_COLORS.length];
  // How wide the close-up frame is (km each side of Earth): the pass itself, or the
  // Moon's orbit when the pass is wider — so the Moon ring is always a visible yardstick.
  const cuFrameKm = (o) => Math.max(o.missAU * AU_KM, MOON_KM) * 1.35;
  // px per data unit at z = 1 — AU in the solar-system frame, km in the close-up.
  function neoBaseScale() {
    if (!neoState) return 1;
    const o = neoCU && neoSel != null ? neoState.objsGeo[neoSel] : null;
    return o ? (NEO_C - 18) / cuFrameKm(o) : neoState.sc0;
  }
  // Both frames share one projection: rotate about the origin, then scale + pan → screen.
  function neoProject() {
    const sc = neoBaseScale() * neoT.z, cr = Math.cos(neoT.rot || 0), sr = Math.sin(neoT.rot || 0);
    return [(x, y) => { const rx = x * cr - y * sr, ry = x * sr + y * cr; return [NEO_C + neoT.panX + rx * sc, NEO_C + neoT.panY - ry * sc]; }, sc];
  }
  // Legend text and the 🌙 button's pressed state follow whichever frame is showing.
  function neoSetLegend(html, key) {
    const l = neoState && neoState.legend;
    if (!l || l.dataset.k === key) return;
    l.innerHTML = html; l.dataset.k = key;
  }
  function neoSetCUBtn() {
    const b = neoState && neoState.cuBtn;
    if (!b) return;
    b.classList.toggle("on", neoCU);
    b.setAttribute("aria-pressed", neoCU ? "true" : "false");
  }
  function neoRenderScene() {
    if (!neoState) return;
    neoSetCUBtn();
    if (neoCU) return neoRenderCloseup();
    neoSetLegend(NEO_LEGEND, "solar");
    const { scene, planetsGeo, objsGeo } = neoState;
    const [P, sc] = neoProject();
    const [sx, sy] = P(0, 0);
    const active = neoSel != null ? neoSel : neoHover;   // the object whose path is being traced, or null
    const hasA = active != null;
    const rings = planetsGeo.map((p) => `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${(p.a * sc).toFixed(1)}" class="sw-pl-ring"/>`).join("");
    const orbits = objsGeo.map((o) => {
      const on = o.i === active, dim = hasA && !on;
      return `<polyline points="${o.pts.map(([x, y]) => { const [X, Y] = P(x, y); return `${X.toFixed(1)},${Y.toFixed(1)}`; }).join(" ")}" class="sw-neo-orbit${o.near ? " near" : ""}${on ? " sel" : ""}${dim ? " dim" : ""}" style="stroke:${o.color}" data-i="${o.i}"/>`;
    }).join("");
    const planetDots = planetsGeo.map((p) => {
      const [x, y] = P(p.x, p.y), isE = p.name === "Earth";
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isE ? 4.5 : 3.5}" fill="${p.col}" stroke="rgba(0,0,0,.55)"/><text x="${x.toFixed(1)}" y="${(y - 7).toFixed(1)}" class="sw-pl-lbl${isE ? " earth" : ""}">${esc(p.name)}</text>`;
    }).join("");
    const marks = objsGeo.map((o) => {
      const on = o.i === active, dim = hasA && !on;
      const [x, y] = P(o.pos[0], o.pos[1]);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${on ? 5.5 : 4.5}" class="sw-neo-dot${o.near ? " near" : ""}${on ? " sel" : ""}${dim ? " dim" : ""}" style="fill:${o.color}" data-i="${o.i}"/>`;
    }).join("");
    // For the traced object, annotate its path: ◦ current position and ✦ closest approach to Earth.
    let anno = "";
    const ao = hasA ? objsGeo[active] : null;
    if (ao) {
      const [nx, ny] = P(ao.pos[0], ao.pos[1]);
      if (ao.ca) {
        const [cx, cy] = P(ao.ca[0], ao.ca[1]);
        anno += `<line x1="${nx.toFixed(1)}" y1="${ny.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" class="sw-neo-annoline"/>`
          + `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" class="sw-neo-ca" style="stroke:${ao.color}"/>`
          + `<text x="${cx.toFixed(1)}" y="${(cy - 9).toFixed(1)}" class="sw-neo-annolbl">closest</text>`;
      }
      anno += `<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="8.5" class="sw-neo-nowring" style="stroke:${ao.color}"/>`
        + `<text x="${nx.toFixed(1)}" y="${(ny + 19).toFixed(1)}" class="sw-neo-annolbl now">now</text>`;
    }
    scene.innerHTML = `${rings}${orbits}<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="7" fill="#ffb02e"/><circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="7" fill="none" stroke="#ff7a18" stroke-width="2" opacity="0.6"/>${planetDots}${anno}${marks}`;
  }
  function neoZoomAt(factor, ux, uy) {
    if (!neoState) return;
    const base = neoBaseScale();
    const sc = base * neoT.z;
    const dataX = (ux - NEO_C - neoT.panX) / sc, dataY = -(uy - NEO_C - neoT.panY) / sc;
    // The close-up starts framed on the Moon's orbit, so it needs far more headroom than
    // the solar view to reach Earth-scale detail on a pass measured in thousands of km.
    const z2 = Math.min(neoCU ? 60 : 14, Math.max(1, neoT.z * factor));
    const sc2 = base * z2;
    // Keep rot — dropping it here was leaving neoT.rot undefined, so cos/sin(NaN) flung the
    // whole map to the top-left on the first zoom/pinch with no way to pan back.
    neoT = { z: z2, rot: neoT.rot || 0, panX: z2 === 1 ? 0 : ux - NEO_C - dataX * sc2, panY: z2 === 1 ? 0 : uy - NEO_C + dataY * sc2 };
    neoRenderScene();
  }
  // Selection / hover are shared between the map and the list cards (same object index).
  function neoHighlightList() {
    const host = document.querySelector("#swNeo");
    if (!host) return;
    host.querySelectorAll(".sw-neo[data-i]").forEach((c) => {
      const on = +c.dataset.i === neoSel;
      c.classList.toggle("sel", on);
      c.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function neoSelect(i) {
    if (!neoState) return;
    const o = neoState.objsGeo[i];
    if (!o) return;
    // In the close-up the traced object IS the frame, so a click switches subject
    // (refitting the view) instead of clearing the selection out from under it.
    if (neoCU) {
      if (i === neoSel) return;
      neoSel = i; neoSelDes = o.des; neoHover = null;
      neoT = { z: 1, panX: 0, panY: 0, rot: neoT.rot || 0 };
      neoRenderScene(); neoHighlightList();
      return;
    }
    if (neoSel === i) { neoSel = null; neoSelDes = null; }
    else { neoSel = i; neoSelDes = o.des; }
    neoHover = null;
    neoRenderScene();
    neoHighlightList();
  }

  /* -- Earth-centered close-up --------------------------------------------
     A flyby at these distances is a straight line to the eye, so the diagram is
     built from JPL's own published numbers — miss distance and relative speed —
     rather than from our two-body propagation, whose geocentric error can be a
     good fraction of a lunar distance. Everything quantitative (the miss gap,
     the hour ticks, where the object is now) is therefore accurate; only the
     compass orientation of the path is schematic, and the legend says so. */
  const niceStep = (target) => {                     // round 1/2/5 number <= target
    const p = Math.pow(10, Math.floor(Math.log10(target))), m = target / p;
    return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * p;
  };
  const KM_MI = 1.609344;
  const milesStr = (km, mi = km / KM_MI) => mi >= 1e6 ? `${(mi / 1e6).toFixed(2)} million miles` : `${(Math.round(mi / 1000) * 1000).toLocaleString("en-US")} miles`;
  const TICK_H = [0.25, 0.5, 1, 2, 3, 6, 12, 24, 48, 72, 120, 240, 480];
  const hStr = (h) => h < 1 ? `${Math.round(h * 60)} min` : h < 48 ? `${+h.toFixed(1)} h` : `${+(h / 24).toFixed(1)} d`;
  function durStr(days) {
    const h = Math.abs(days) * 24;
    if (h < 1) return `${Math.round(h * 60)} min`;
    if (h < 48) return `${Math.floor(h)} h ${Math.round((h % 1) * 60)} min`;
    return `${Math.floor(h / 24)} d ${Math.round(h % 24)} h`;
  }
  // Ring captions hang below the ring; once a ring outgrows the canvas the caption slides
  // to where the ring crosses the bottom edge, so a zoomed-in ring is never left unnamed.
  function ringLabelAt(ex, ey, rad) {
    if (ey + rad <= NEO_S - 16) return [ex, ey + rad + 12];
    const y = NEO_S - 26, dx2 = rad * rad - (y - ey) * (y - ey);   // above the scale bar's row
    if (dx2 <= 0) return null;
    const x = ex - Math.sqrt(dx2) + 30;
    return x > 14 && x < NEO_S - 14 ? [x, y] : null;
  }
  function neoRenderCloseup() {
    const { scene, objsGeo } = neoState;
    const o = neoSel != null ? objsGeo[neoSel] : null;
    if (!o) { neoCU = false; neoRenderScene(); return; }   // object gone after a refresh -> fall back
    const [P, sc] = neoProject();                          // sc = px per km here
    const missKm = o.missAU * AU_KM, R = cuFrameKm(o);
    const v = Number.isFinite(o.v) && o.v > 0 ? o.v : null; // km/s, drives ticks + "now"
    const f = (n) => n.toFixed(1);
    const [ex, ey] = P(0, 0);
    let g = "", hug = Math.max(2.5, EARTH_R_KM * sc);

    // Reference rings. The Moon's orbit is the yardstick this whole view exists for, so it
    // draws at any size — on a 15 LD pass it shrinks to a dot round Earth, which is the point.
    // Geostationary only joins in once it's big enough to read.
    [{ km: MOON_KM, cls: "moon", lbl: "Moon's orbit", min: 3 }, { km: GEO_KM, cls: "geo", lbl: "geostationary", min: 26 }].forEach((r) => {
      const rad = r.km * sc;
      if (rad < r.min || rad > 4000) return;
      if (rad < 18) hug = Math.max(hug, rad);          // a ring this tight shares Earth's space
      g += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(rad)}" class="sw-cu-ring ${r.cls}"/>`;
      const lp = ringLabelAt(ex, ey, rad);
      if (lp) g += `<text x="${f(lp[0])}" y="${f(lp[1])}" class="sw-cu-lbl">${r.lbl}</text>`;
    });

    const er = Math.max(2.5, EARTH_R_KM * sc);
    g += `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(er)}" fill="#5aa0ff" stroke="rgba(0,0,0,.55)"/>`
      + `<text x="${f(ex - hug - 6)}" y="${f(ey + 3.5)}" class="sw-cu-lbl earth">Earth</text>`;

    // the pass: a straight track at the published miss distance, arrow = direction of travel
    const [ax, ay] = P(-R * 3, missKm), [bx, by] = P(R * 3, missKm);
    g += `<line x1="${f(ax)}" y1="${f(ay)}" x2="${f(bx)}" y2="${f(by)}" class="sw-cu-track" style="stroke:${o.color}"/>`;
    const tp = P(R * 0.78, missKm), t2 = P(R * 0.66, missKm + R * 0.035), t3 = P(R * 0.66, missKm - R * 0.035);
    g += `<polygon points="${f(tp[0])},${f(tp[1])} ${f(t2[0])},${f(t2[1])} ${f(t3[0])},${f(t3[1])}" style="fill:${o.color}"/>`;

    // hours before/after closest approach, ticked along the track
    if (v) {
      const want = R / (v * 3600) / 2.2;                 // hours per tick to get ~2 a side
      const stepH = TICK_H.find((h) => h >= want) || TICK_H[TICK_H.length - 1];
      for (let k = -3; k <= 3; k++) {
        const x = k * stepH * 3600 * v;
        if (!k || Math.abs(x) > R * 1.05) continue;
        const a1 = P(x, missKm - R * 0.022), a2 = P(x, missKm + R * 0.022), al = P(x, missKm + R * 0.075);
        if (al[0] > 296 && al[1] < 196) continue;        // that corner belongs to the button cluster
        g += `<line x1="${f(a1[0])}" y1="${f(a1[1])}" x2="${f(a2[0])}" y2="${f(a2[1])}" class="sw-cu-tick"/>`
          + `<text x="${f(al[0])}" y="${f(al[1])}" class="sw-cu-lbl">${k > 0 ? "+" : "−"}${hStr(Math.abs(k) * stepH)}</text>`;
      }
    }

    // closest approach, with the miss distance drawn as the gap it actually is
    const [cx, cy] = P(0, missKm);
    const missTxt = o.missAU * AU_LD < 0.25 ? milesStr(missKm) : `${(o.missAU * AU_LD).toFixed(2)} LD`;
    const roomy = missKm * sc > 22;                        // is the gap tall enough to label inside?
    const gx = cx - ex, gy = cy - ey, glen = Math.hypot(gx, gy) || 1;   // perpendicular, in px
    const ml = roomy ? [(ex + cx) / 2 - gy / glen * 8, (ey + cy) / 2 + gx / glen * 8] : [cx, cy - 23];
    g += `<line x1="${f(ex)}" y1="${f(ey)}" x2="${f(cx)}" y2="${f(cy)}" class="sw-cu-missline"/>`
      + `<text x="${f(ml[0])}" y="${f(ml[1])}" class="sw-cu-miss${roomy ? " start" : ""}">${missTxt}</text>`
      + `<circle cx="${f(cx)}" cy="${f(cy)}" r="5" class="sw-neo-ca" style="stroke:${o.color}"/>`
      + `<text x="${f(cx)}" y="${f(cy - 10)}" class="sw-neo-annolbl">closest</text>`;

    // where it is right now, when that still falls on the drawn stretch of track
    const dtNow = o.cdJD != null ? nowJD() - o.cdJD : null;  // + = the pass already happened
    if (dtNow != null && v) {
      const xNow = dtNow * v * 86400;
      if (Math.abs(xNow) <= R * 3) {
        const n = P(xNow, missKm);
        g += `<circle cx="${f(n[0])}" cy="${f(n[1])}" r="8.5" class="sw-neo-nowring" style="stroke:${o.color}"/>`
          + `<text x="${f(n[0])}" y="${f(n[1] + 19)}" class="sw-neo-annolbl now">now</text>`;
      }
    }

    // scale bar — screen space, so rotation doesn't skew it
    const bar = niceStep(110 / sc / KM_MI) * KM_MI, bw = bar * sc, y0 = NEO_S - 16;
    g += `<line x1="14" y1="${y0}" x2="${f(14 + bw)}" y2="${y0}" class="sw-cu-scale"/>`
      + `<line x1="14" y1="${y0 - 4}" x2="14" y2="${y0 + 4}" class="sw-cu-scale"/>`
      + `<line x1="${f(14 + bw)}" y1="${y0 - 4}" x2="${f(14 + bw)}" y2="${y0 + 4}" class="sw-cu-scale"/>`
      + `<text x="14" y="${y0 - 7}" class="sw-cu-lbl start">${milesStr(bar)}</text>`
      + `<text x="14" y="20" class="sw-cu-title">${esc(o.name)}</text>`;
    scene.innerHTML = g;

    const ld = o.missAU * AU_LD;
    const when = dtNow == null ? "" : ` (${dtNow >= 0 ? durStr(dtNow) + " ago" : "in " + durStr(dtNow)})`;
    const vsMoon = ld < 1 ? `${Math.round(ld * 100)}% of the Moon's distance` : `${ld.toFixed(1)}× the Moon's distance`;
    neoSetLegend(`<b>${esc(o.name)}</b> · closest ${esc(o.cdStr)}${when} · <b>${ld.toFixed(2)} LD</b> (${milesStr(missKm)}) — ${vsMoon}${v ? " · " + Math.round(v * 2236.936).toLocaleString("en-US") + " mph" : ""}<br>
      Earth-centered close-up, drawn to scale from JPL's miss distance and relative speed. Dashed ring = the Moon's orbit; ticks mark time before and after closest approach. Distances are true — the path's compass orientation is schematic. Zoom, pan and rotate still work; press 🌙 again for the solar-system view.`, "cu:" + o.des + ":" + neoSel);
  }
  // The toggle: into the close-up (tracing the tightest pass if nothing is traced yet),
  // or back out to exactly the solar-system view that was on screen before.
  function neoToggleCloseup() {
    if (!neoState) return;
    if (neoCU) {
      neoCU = false;
      neoT = neoSaveT || { z: neoState.defZ, panX: 0, panY: 0, rot: 0 };
      neoSaveT = null;
      neoRenderScene();
      return;
    }
    if (neoSel == null) {
      let best = null, bd = Infinity;
      neoState.objsGeo.forEach((o) => { if (o.missAU < bd) { bd = o.missAU; best = o.i; } });
      if (best == null) return;
      neoSel = best; neoSelDes = neoState.objsGeo[best].des;
    }
    neoHover = null;
    neoSaveT = Object.assign({}, neoT);
    neoCU = true;
    neoT = { z: 1, panX: 0, panY: 0, rot: 0 };
    neoRenderScene();
    neoHighlightList();
  }

  async function getElements(des) {
    if (sbdbCache.has(des)) return sbdbCache.get(des);
    let el = null;
    try {
      const d = await getJSON(`/api/sbdb?des=${encodeURIComponent(des)}`);
      if (d && Number.isFinite(+d.a) && Number.isFinite(+d.e)) el = d;
    } catch { /* leave null */ }
    sbdbCache.set(des, el);
    return el;
  }

  function keplerE(M, e) { // mean anomaly (rad) → eccentric anomaly
    let E = e < 0.8 ? M : Math.PI;
    for (let i = 0; i < 12; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    return E;
  }
  // Rotate perifocal (xp, yp) into heliocentric ecliptic [x, y, z] using Ω, i, ω.
  function perifocalToEcliptic(xp, yp, O, I, w) {
    const cO = Math.cos(O), sO = Math.sin(O), cI = Math.cos(I), sI = Math.sin(I), cw = Math.cos(w), sw = Math.sin(w);
    return [
      (cO * cw - sO * sw * cI) * xp + (-cO * sw - sO * cw * cI) * yp,
      (sO * cw + cO * sw * cI) * xp + (-sO * sw + cO * cw * cI) * yp,
      (sw * sI) * xp + (cw * sI) * yp,
    ];
  }
  function helioXYZ(el, jd) {
    const a = +el.a, e = +el.e;
    const per = Number.isFinite(+el.per) && +el.per > 0 ? +el.per : 365.25 * Math.pow(a, 1.5);
    const M = ((((+el.ma + (360 / per) * (jd - +el.epoch)) % 360) + 360) % 360) * Math.PI / 180;
    const E = keplerE(M, e);
    const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
    return perifocalToEcliptic(xp, yp, (+el.om) * Math.PI / 180, (+el.i) * Math.PI / 180, (+el.w) * Math.PI / 180);
  }
  function orbitPoints(el) {
    const a = +el.a, e = +el.e, O = (+el.om) * Math.PI / 180, I = (+el.i) * Math.PI / 180, w = (+el.w) * Math.PI / 180;
    const pts = [];
    for (let k = 0; k <= 128; k++) {
      const E = k / 128 * 2 * Math.PI;
      const p = perifocalToEcliptic(a * (Math.cos(E) - e), a * Math.sqrt(1 - e * e) * Math.sin(E), O, I, w);
      pts.push([p[0], p[1]]);
    }
    return pts;
  }
  // Geocentric apparent RA/Dec (equ. of date approx) so the object can be located in a scope.
  function geoRaDec(el, jd) {
    const o = helioXYZ(el, jd), e = helioXYZ(EARTH_EL, jd);
    const gx = o[0] - e[0], gy = o[1] - e[1], gz = o[2] - e[2];
    const eps = 23.4393 * Math.PI / 180;
    const xe = gx, ye = gy * Math.cos(eps) - gz * Math.sin(eps), ze = gy * Math.sin(eps) + gz * Math.cos(eps);
    let ra = Math.atan2(ye, xe) * 12 / Math.PI; if (ra < 0) ra += 24;
    const dec = Math.atan2(ze, Math.hypot(xe, ye)) * 180 / Math.PI;
    return { ra, dec };
  }
  const raStr = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return `${hh}h ${String(mm).padStart(2, "0")}m`; };
  const decStr = (d) => `${d >= 0 ? "+" : "−"}${Math.abs(d).toFixed(1)}°`;

  function renderNeoMap(rows) {
    const host = $("#swNeoMap");
    if (!host) return;
    if (!rows || !rows.length) { host.innerHTML = `<div class="sw-err">No tracked close approaches to map in this window.</div>`; return; }
    const subset = rows.slice(0, 16);
    if (!host.querySelector("svg")) host.innerHTML = `<div class="sw-err">Computing orbits…</div>`;
    Promise.all(subset.map((o) => getElements(o.des).then((el) => Object.assign({}, o, { el }))))
      .then((objs) => drawNeoMap(host, objs.filter((o) => o.el)));
  }

  function drawNeoMap(host, objs) {
    if (!objs.length) { host.innerHTML = `<div class="sw-err">Orbit data for these objects is unavailable right now.</div>`; return; }
    const jd = nowJD();
    const lonByName = {};
    innerPlanets(new Date()).forEach((p) => { lonByName[p.name] = p.lon; });
    const earth = helioXYZ(EARTH_EL, jd);

    let maxAU = 1.7;
    objs.forEach((o) => { const ap = Number.isFinite(+o.el.ad) ? +o.el.ad : +o.el.a * (1 + +o.el.e); maxAU = Math.max(maxAU, ap); });
    maxAU = Math.min(maxAU, 3.1);
    const sc0 = (NEO_C - 18) / maxAU;

    const planetsGeo = PLANET_REF.filter((p) => p.a <= maxAU + 0.05).map((p) => {
      const lon = (lonByName[p.name] || 0) * Math.PI / 180;
      return { name: p.name, col: p.col, a: p.a, x: p.a * Math.cos(lon), y: p.a * Math.sin(lon) };
    });

    const tip = [];
    const cdToJD = (cd) => { const d = new Date(cd + " UTC"); return Number.isFinite(d.getTime()) ? d.getTime() / 86400000 + JD_UNIX : null; };
    const objsGeo = objs.map((o, i) => {
      const pos = helioXYZ(o.el, jd);
      const curAU = Math.hypot(pos[0] - earth[0], pos[1] - earth[1], pos[2] - earth[2]);
      const cj = cdToJD(o.cd), ca = cj != null ? helioXYZ(o.el, cj) : null; // object's position at closest approach
      tip[i] = {
        name: o.el.name || o.des, cd: neoDate(o.cd),
        missLD: (o.dist * AU_LD).toFixed(1), missMi: (o.dist * AU_KM / 1.609344e6).toFixed(2),
        curLD: (curAU * AU_LD).toFixed(1), curAU: curAU.toFixed(4),
        v: Math.round(o.v * 2236.936).toLocaleString("en-US"), size: sizeStr(estDiameter(o.h)),
      };
      return {
        i, des: o.des, name: o.el.name || o.des, color: neoColor(i),
        pts: orbitPoints(o.el), pos: [pos[0], pos[1]], ca: ca ? [ca[0], ca[1]] : null,
        near: o.dist * AU_LD < 5,
        missAU: o.dist, v: o.v, cdJD: cj, cdStr: neoDate(o.cd),   // close-up inputs (JPL's own figures)
      };
    });

    host.innerHTML = `
      <svg viewBox="0 0 ${NEO_S} ${NEO_S}" class="sw-neo-svg" role="img" aria-label="Top-down map of near-Earth asteroid orbits"><g class="sw-neo-scene"></g></svg>
      <div class="sw-neo-zoom">
        <button type="button" data-z="in" aria-label="Zoom in">+</button>
        <button type="button" data-z="out" aria-label="Zoom out">−</button>
        <button type="button" data-z="rotl" aria-label="Rotate left">↺</button>
        <button type="button" data-z="rotr" aria-label="Rotate right">↻</button>
        <button type="button" data-z="reset" aria-label="Reset view">⌖</button>
        <button type="button" data-z="cu" id="swNeoCU" aria-pressed="false" aria-label="Earth close-up of the traced pass" title="Close-up: how close it passes Earth, against the Moon's orbit">🌙</button>
        <button type="button" class="astro-expand-btn" id="swNeoExpand" aria-label="Expand map">⛶</button>
      </div>
      <div class="sw-neo-tip" id="swNeoTip" hidden></div>
      <div class="sw-neo-maplegend" data-k="solar">${NEO_LEGEND}</div>`;

    // Default to a closer view (frame ~Earth's orbit) so distances read clearly, not the
    // whole 3-AU box. Stays put once the user has zoomed/panned themselves.
    const defZ = Math.min(6, Math.max(1, maxAU / 1.2));
    const svg = host.querySelector("svg");
    const tipEl = host.querySelector("#swNeoTip");
    neoState = {
      scene: svg.querySelector(".sw-neo-scene"), sc0, planetsGeo, objsGeo, tip, defZ,
      legend: host.querySelector(".sw-neo-maplegend"), cuBtn: host.querySelector("#swNeoCU"),
    };
    // Re-bind any locked selection to its object's new index (a refresh can re-order the set).
    neoSel = neoSelDes != null ? objsGeo.findIndex((o) => o.des === neoSelDes) : -1;
    if (neoSel < 0) { neoSel = null; neoSelDes = null; }
    // A refresh can drop the traced object; the close-up has nothing to frame without it.
    if (neoCU && neoSel == null) { neoCU = false; neoT = neoSaveT || { z: defZ, panX: 0, panY: 0, rot: 0 }; neoSaveT = null; }
    neoHover = null;
    if (!neoUserInteracted && !neoCU) neoT = { z: defZ, panX: 0, panY: 0, rot: 0 };
    neoRenderScene();

    const toUser = (e) => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * NEO_S, (e.clientY - r.top) / r.height * NEO_S, r]; };
    const hitIndex = (t) => {
      if (t && t.classList && (t.classList.contains("sw-neo-dot") || t.classList.contains("sw-neo-orbit"))) {
        const i = +t.dataset.i; return Number.isFinite(i) ? i : null;
      }
      return null;
    };
    const showTip = (i, clientX, clientY, r) => {
      const d = tip[i]; if (!d) { tipEl.hidden = true; return; }
      tipEl.innerHTML = `<b><span class="sw-neo-tipdot" style="background:${neoColor(i)}"></span>${esc(d.name)}</b>
        <div class="r"><span>Current distance</span><span>${d.curLD} LD <small>(${d.curAU} AU)</small></span></div>
        <div class="r"><span>Closest approach</span><span>${esc(d.cd)}</span></div>
        <div class="r"><span>Miss distance</span><span>${d.missLD} LD <small>(${d.missMi} million miles)</small></span></div>
        <div class="r"><span>Speed · size</span><span>${d.v} mph · ${d.size}</span></div>`;
      tipEl.hidden = false;
      let x = clientX - r.left + 14; x = Math.min(x, r.width - tipEl.offsetWidth - 6);
      tipEl.style.left = Math.max(4, x) + "px"; tipEl.style.top = (clientY - r.top + 14) + "px";
    };

    svg.addEventListener("wheel", (e) => { e.preventDefault(); neoUserInteracted = true; const [ux, uy] = toUser(e); neoZoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, ux, uy); }, { passive: false });

    // One pointer pans; two pointers pinch-zoom; a tap (no drag) traces that object's path.
    const ptrs = new Map();
    let lux = 0, luy = 0, downX = 0, downY = 0, downTarget = null, moved = false, pinchPrev = 0;
    svg.addEventListener("pointerdown", (e) => {
      svg.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const [ux, uy] = toUser(e);
      lux = downX = ux; luy = downY = uy; downTarget = e.target; moved = false;
      if (ptrs.size === 2) { const p = [...ptrs.values()]; pinchPrev = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); }
      svg.classList.add("grabbing"); tipEl.hidden = true;
    });
    svg.addEventListener("pointermove", (e) => {
      const [ux, uy, r] = toUser(e);
      if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (ptrs.size >= 2) {                                   // two-finger pinch-zoom about the gesture midpoint
        neoUserInteracted = true; moved = true;
        const p = [...ptrs.values()];
        const dist = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
        if (pinchPrev > 0 && dist > 0) {
          const mx = ((p[0].x + p[1].x) / 2 - r.left) / r.width * NEO_S;
          const my = ((p[0].y + p[1].y) / 2 - r.top) / r.height * NEO_S;
          neoZoomAt(dist / pinchPrev, mx, my);
        }
        pinchPrev = dist; return;
      }
      if (ptrs.size === 1) {                                  // single-pointer pan
        if (Math.abs(ux - downX) > 4 || Math.abs(uy - downY) > 4) moved = true;
        if (moved) { neoUserInteracted = true; neoT.panX += ux - lux; neoT.panY += uy - luy; neoRenderScene(); }
        lux = ux; luy = uy; return;
      }
      // nothing pressed → hover: trace the line under the cursor and show its live distance/approach
      const idx = hitIndex(e.target);
      if (neoSel == null && idx !== neoHover) { neoHover = idx; neoRenderScene(); }
      if (idx != null) showTip(idx, e.clientX, e.clientY, r); else tipEl.hidden = true;
    });
    const lift = (e) => {
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) pinchPrev = 0;
      if (ptrs.size === 0) {
        svg.classList.remove("grabbing");
        if (!moved) {                                         // a clean tap/click toggles the trace
          const idx = hitIndex(downTarget);
          if (idx != null) neoSelect(idx);
          else if (neoSel != null) neoSelect(neoSel);         // tap empty space → clear the trace
        }
      } else {                                                // one finger lifted from a pinch — reseat the remaining one
        const rem = [...ptrs.values()][0], rc = svg.getBoundingClientRect();
        lux = downX = (rem.x - rc.left) / rc.width * NEO_S;
        luy = downY = (rem.y - rc.top) / rc.height * NEO_S; moved = true;
      }
    };
    svg.addEventListener("pointerup", lift);
    svg.addEventListener("pointercancel", lift);
    svg.addEventListener("pointerleave", () => { if (ptrs.size === 0) { tipEl.hidden = true; if (neoSel == null && neoHover != null) { neoHover = null; neoRenderScene(); } } });

    host.querySelectorAll(".sw-neo-zoom button").forEach((b) => b.addEventListener("click", () => {
      neoUserInteracted = true;
      const z = b.dataset.z;
      if (z === "cu") neoToggleCloseup();
      else if (z === "reset") { neoT = { z: neoCU ? 1 : neoState.defZ, panX: 0, panY: 0, rot: 0 }; neoRenderScene(); }
      else if (z === "rotl") { neoT.rot -= Math.PI / 12; neoRenderScene(); }
      else if (z === "rotr") { neoT.rot += Math.PI / 12; neoRenderScene(); }
      else neoZoomAt(z === "in" ? 1.4 : 1 / 1.4, NEO_C, NEO_C);
    }));

    if (window.astroExpandWire) window.astroExpandWire($("#swNeoExpand"), host);
  }

  // List-card hover previews a path, but only while nothing is locked by a click.
  function neoHoverCard(i, on) {
    if (neoSel != null) return;
    if (on) neoHover = i; else if (neoHover === i) neoHover = null; else return;
    neoRenderScene();
  }

  // What spaceweather.js's NEO list needs from the map.
  return {
    render: renderNeoMap, draw: drawNeoMap, select: neoSelect, hover: neoHoverCard,
    highlightList: neoHighlightList, color: neoColor,
    nowJD, getElements, geoRaDec, raStr, decStr,
  };
};
