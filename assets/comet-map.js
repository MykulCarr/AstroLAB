/* AstroLAB — the Comets page's orbit map: top-down view of the ecliptic, Sun in the
   middle, distances on a square-root scale so the inner planets don't vanish.

     CometMap.svg(list, now, big)   → SVG markup. Small: ±240 days of each path, an arrow
                                      for the direction of travel. Big: each comet's whole
                                      journey within the map — the leg towards the Sun and
                                      the leg away from it drawn differently — arrows along
                                      it, and clickable comets (data-ci).
     CometMap.openBig(list, now, info)  → the big map in a wide pop-up; tapping a comet
                                      shows info(c) in the panel beside it.
   `list` = [{ c, o }] from comets.js (elements + CometOrbit.observe now). */
(() => {
  "use strict";
  const DAY = 864e5;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const short = (n) => (n.match(/\(([^)]+)\)/) || [])[1] || n.split("/")[0];
  const PLANETS = [["Mercury", 0.387], ["Venus", 0.723], ["Earth", 1], ["Mars", 1.524], ["Jupiter", 5.203], ["Saturn", 9.537]];

  function svg(list, now, big) {
    const SIZE = big ? 720 : 400, C = SIZE / 2, RMAX = big ? 10 : 6, R = C - 18;
    const sc = (r) => Math.sqrt(Math.min(r, RMAX) / RMAX) * R;
    const pt = (x, y) => { const r = Math.hypot(x, y), k = r ? sc(r) / r : 0; return [C + x * k, C - y * k]; };
    const f = (v) => v.toFixed(1);
    // Ring labels along the lower-left diagonal: stacked straight up they crowded Earth.
    const ang = 232 * Math.PI / 180;
    const rings = PLANETS.filter(([, a]) => a <= RMAX).map(([nm, a]) => `<circle cx="${C}" cy="${C}" r="${f(sc(a))}" class="cm-ring"/>
      <text x="${f(C + sc(a) * Math.cos(ang))}" y="${f(C - sc(a) * Math.sin(ang) + 11)}" class="cm-ringlbl" text-anchor="middle">${nm}</text>`).join("");
    const E = CometOrbit.earth(new Date(now)), [ex, ey] = pt(E.x, E.y);

    // A small arrowhead at (x, y) pointing along angle a (screen radians).
    const arrow = (x, y, a, s, cls) => {
      const p = (d, t) => `${f(x + Math.cos(a + t) * d)},${f(y + Math.sin(a + t) * d)}`;
      return `<polygon points="${p(s, 0)} ${p(s * 0.75, 2.5)} ${p(s * 0.75, -2.5)}" class="${cls}"/>`;
    };
    const headAt = (c, t) => {
      const a = CometOrbit.helio(c, new Date(t)), b = CometOrbit.helio(c, new Date(t + 3 * DAY));
      const [x1, y1] = pt(a.x, a.y), [x2, y2] = pt(b.x, b.y);
      return Math.atan2(y2 - y1, x2 - x1);
    };

    const comets = list.map(({ c }, n) => {
      const col = `c${n % 4}`;
      // Path: ±240 days on the small map; on the big one the whole journey inside the map,
      // split at perihelion into the leg towards the Sun and the leg away from it.
      const span = big ? 6 * 365 : 240, step = big ? 3 : 4;
      const toward = [], away = [];
      for (let t = (big ? c.tp : now) - span * DAY; t <= (big ? c.tp : now) + span * DAY; t += step * DAY) {
        const p = CometOrbit.helio(c, new Date(t));
        if (p.r > RMAX) continue;
        (t < c.tp ? toward : away).push(pt(p.x, p.y).map(f).join(","));
      }
      const p = CometOrbit.helio(c, new Date(now)), [x, y] = pt(p.x, p.y);
      const lines = big
        ? `<polyline points="${toward.join(" ")}" class="cm-path cm-toward ${col}"/><polyline points="${away.join(" ")}" class="cm-path cm-away ${col}"/>`
        : `<polyline points="${[...toward, ...away].join(" ")}" class="cm-path ${col}"/>`;
      // Arrows: one ahead of the comet; on the big map also every ~4 months along the path.
      let arrows = arrow(x + Math.cos(headAt(c, now)) * 9, y + Math.sin(headAt(c, now)) * 9, headAt(c, now), big ? 11 : 8, `cm-arrow ${col}`);
      if (big) {
        for (let t = c.tp - span * DAY; t <= c.tp + span * DAY; t += 120 * DAY) {
          const q = CometOrbit.helio(c, new Date(t));
          if (q.r > RMAX || Math.abs(t - now) < 40 * DAY) continue;
          const [ax, ay] = pt(q.x, q.y);
          arrows += arrow(ax, ay, headAt(c, t), 7, `cm-arrow ${col} dim`);
        }
      }
      const hit = big ? `<circle cx="${f(x)}" cy="${f(y)}" r="16" class="cm-hit"/>` : "";
      return `<g class="cm-comet" ${big ? `data-ci="${n}" role="button" tabindex="0" aria-label="${esc(c.name)}"` : ""}>${lines}${arrows}
        ${hit}<circle cx="${f(x)}" cy="${f(y)}" r="${big ? 6 : 4.5}" class="cm-dot ${col}"/>
        <text x="${f(x + 9)}" y="${f(y + 4)}" class="cm-lbl">${esc(short(c.name))}</text></g>`;
    }).join("");

    const legend = big ? `<g class="cm-legend" transform="translate(14 ${SIZE - 44})">
        <line x1="0" y1="0" x2="26" y2="0" class="cm-path cm-toward c0"/><text x="32" y="4" class="cm-ringlbl">towards the Sun</text>
        <line x1="0" y1="18" x2="26" y2="18" class="cm-path cm-away c0"/><text x="32" y="22" class="cm-ringlbl">away from the Sun</text>
      </g>` : "";
    return `<svg viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-label="Top-down map of the inner solar system with comets on their orbits; arrows show direction of travel">
      ${rings}<circle cx="${C}" cy="${C}" r="${big ? 9 : 7}" class="cm-sun"/>
      <circle cx="${f(ex)}" cy="${f(ey)}" r="5" class="cm-earth"/><text x="${f(ex + 7)}" y="${f(ey - 6)}" class="cm-lbl">Earth</text>
      ${comets}${legend}</svg>`;
  }

  function openBig(list, now, info) {
    const sheet = AstroModal.open({
      icon: "🗺️", title: "Where the comets are", wide: true,
      sub: "Top-down view of the solar system out to Saturn · tap a comet, or pick one from the list",
      body: `<div class="cm-big"><div class="cm-big-map">${svg(list, now, true)}</div>
        <div class="cm-big-side">
          <details class="cm-inview"><summary><span id="cmInviewLabel">All ${list.length} comets in this view</span></summary>
            <div class="cm-inview-list"><button type="button" class="cm-inview-row cm-showall on" data-ci="all"><i class="cm-swatch all"></i><span>Show all comets</span><small>${list.length}</small></button>${list.map(({ c }, n) => {
              const r = CometOrbit.helio(c, new Date(now)).r;
              return `<button type="button" class="cm-inview-row" data-ci="${n}"><i class="cm-swatch c${n % 4}"></i><span>${esc(c.name)}</span><small>${r.toFixed(1)} AU</small></button>`;
            }).join("")}</div>
          </details>
          <div class="cm-big-info" id="cmBigInfo"><p>All comets in view are showing. Pick one — on the map or from the list above — to see only its path, with its speed, size, journey and what it's made of.</p></div>
        </div></div>`,
    });
    // Picking a comet (from the list or the map) shows only that comet on its path;
    // "Show all comets" brings the rest back. The list row and the map agree on what's on.
    const svgEl = sheet.querySelector(".cm-big-map svg"), infoEl = sheet.querySelector("#cmBigInfo");
    const intro = infoEl.innerHTML;
    const menu = sheet.querySelector(".cm-inview"), label = sheet.querySelector("#cmInviewLabel");
    const pick = (n) => {
      sheet.querySelectorAll(".on[data-ci]").forEach((g) => g.classList.remove("on"));
      sheet.querySelectorAll(`[data-ci="${n}"]`).forEach((g) => g.classList.add("on"));
      svgEl.classList.toggle("solo", n !== "all");
      // The menu folds shut and says what it's showing; the info sits right under it.
      menu.open = false;
      if (n === "all") { label.textContent = `All ${list.length} comets in this view`; infoEl.innerHTML = intro; return; }
      label.innerHTML = `<i class="cm-swatch c${+n % 4}"></i> Showing: ${esc(list[+n].c.name)}`;
      info(list[+n].c, infoEl);
    };
    sheet.addEventListener("click", (e) => { const g = e.target.closest("[data-ci]"); if (g) pick(g.dataset.ci); });
    sheet.addEventListener("keydown", (e) => { const g = (e.key === "Enter" || e.key === " ") && e.target.closest("[data-ci]"); if (g) { e.preventDefault(); pick(g.dataset.ci); } });
  }

  window.CometMap = { svg, openBig };
})();
