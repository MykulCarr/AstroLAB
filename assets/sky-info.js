/* AstroLAB — "what is that?" for the Sky page.
   ------------------------------------------------------------
   Tap or click near an object on the chart (or pick one from the target
   list) and a card says what it is, where it is right now, and when it rises
   and sets — all for the place and moment the chart shows.

   d3-celestial has no click-to-identify of its own, so this projects every
   catalogue target onto the screen the same way the library draws it —
   Celestial.mapProjection(Celestial.getPoint([RA, Dec], "horizontal")) — and
   picks the nearest within a finger's width. Planets move, so their position
   comes from Celestial.getPlanet at the chart's moment.

   Text comes from data/messier.json (M objects) and data/sky-objects.json
   (everything else), both fetched once on first use.

     SkyInfo.init({ targets, chartDate, place, tz, fly })
     SkyInfo.show(target)        — open the card for a target
     SkyInfo.markUp(container)   — dim target buttons that are below the horizon */
(() => {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const HIT_PX = 22;                          // how close a tap must land, in CSS pixels
  let opts = null, info = null, card = null, current = null, stars = null;

  const nameOf = (t) => t.label.replace(/^[^\p{L}\p{N}]+\s*/u, "").trim();
  const messierNo = (t) => { const m = t.label.match(/^M(\d+)\b/); return m ? +m[1] : null; };

  async function loadInfo() {
    if (info) return info;
    const get = (u) => fetch(u).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const [objs, mess] = await Promise.all([get("data/sky-objects.json"), get("data/messier.json")]);
    const list = Array.isArray(mess) ? mess : Object.values(mess || {}).find(Array.isArray) || [];
    info = { objects: objs?.objects || {}, messier: new Map(list.map((m) => [m.n, m])) };
    return info;
  }

  // [RA°, Dec°] of a target at a moment — fixed for stars and deep sky, live for planets.
  function radec(t, date) {
    if (t.planetId) {
      try { const p = Celestial.getPlanet(t.planetId, date)?.ephemeris?.pos; return p ? [p[0], p[1]] : null; } catch { return null; }
    }
    return Number.isFinite(t.lon) && Number.isFinite(t.lat) ? [t.lon, t.lat] : null;
  }

  // Screen position (CSS px within the chart) of a sky position, or null if it is
  // on the far side of the projection.
  function toScreen(pos) {
    const proj = window.Celestial && Celestial.mapProjection;
    if (!proj || typeof Celestial.getPoint !== "function") return null;
    const p = Celestial.getPoint([pos[0], pos[1]], "horizontal");
    const r = proj.rotate ? proj.rotate() : [0, 0];
    if (SkyAstro.separation([p[0], p[1]], [-r[0], -r[1]]) > 90) return null;   // behind the view
    const xy = proj(p);
    return xy && Number.isFinite(xy[0]) ? xy : null;
  }

  function nearestTo(clientX, clientY) {
    const canvas = document.querySelector("#celestial-map canvas");
    if (!canvas) return null;
    const box = canvas.getBoundingClientRect();
    const m = typeof Celestial.metrics === "function" ? Celestial.metrics() : null;
    const scale = m && m.width ? m.width / box.width : 1;         // chart units per CSS pixel
    const x = (clientX - box.left) * scale, y = (clientY - box.top) * scale;
    const date = opts.chartDate();
    let best = null, bestD = HIT_PX * scale;
    for (const t of opts.targets) {
      const pos = radec(t, date);
      const xy = pos && toScreen(pos);
      if (!xy) continue;
      const d = Math.hypot(xy[0] - x, xy[1] - y);
      if (d < bestD) { best = t; bestD = d; }
    }
    if (best || !stars) return best;
    // Nothing from the list nearby: the nearest drawn star, nudging toward
    // brighter ones so a tap between a bright and a faint star picks the bright one.
    let bestS = HIT_PX * scale;
    for (const st of stars) {
      const xy = toScreen([st.lon, st.lat]);
      if (!xy) continue;
      const d = Math.hypot(xy[0] - x, xy[1] - y) - (6 - st.mag) * 1.5 * scale;
      if (d < bestS) { best = st; bestS = d; }
    }
    return best;
  }

  // First time the target crosses the horizon going up / going down in the next 24 h.
  function riseSet(t, from) {
    const [lat, lon] = opts.place();
    const step = 10 * 60e3, out = {};
    let prev = null;
    for (let i = 0; i <= 144 && !(out.rise && out.set); i++) {
      const when = new Date(from.getTime() + i * step);
      const pos = radec(t, when);
      if (!pos) return null;
      const alt = SkyAstro.altitude(pos[0], pos[1], lat, lon, when);
      if (prev !== null) {
        if (prev < 0 && alt >= 0 && !out.rise) out.rise = when;
        if (prev >= 0 && alt < 0 && !out.set) out.set = when;
      }
      prev = alt;
    }
    return out;
  }

  const clock = (d) => new Intl.DateTimeFormat("en-GB", { timeZone: opts.tz(), hour: "2-digit", minute: "2-digit", weekday: "short" }).format(d);

  function where(t) {
    const date = opts.chartDate(), [lat, lon] = opts.place();
    const pos = radec(t, date);
    if (!pos) return "";
    const alt = SkyAstro.altitude(pos[0], pos[1], lat, lon, date);
    const az = SkyAstro.azimuth(pos[0], pos[1], lat, lon, date);
    const now = alt > 0
      ? `<b class="is-up">${Math.round(alt)}° up</b> in the ${SkyAstro.compass(az)}`
      : `<b class="is-down">Below the horizon</b> (${Math.round(-alt)}° down, ${SkyAstro.compass(az)})`;
    const rs = riseSet(t, date);
    let when = "";
    if (rs) {
      if (rs.rise || rs.set) when = [rs.rise && `rises ${clock(rs.rise)}`, rs.set && `sets ${clock(rs.set)}`].filter(Boolean).join(" · ");
      else when = alt > 0 ? "never sets from here" : "never rises from here";
    }
    return `<p class="sky-info-where">${now}${when ? `<br><span>${when}</span>` : ""}</p>`;
  }

  async function show(t) {
    if (!t || !card) return;
    current = t;
    const db = await loadInfo();
    if (current !== t) return;                 // a newer tap won the race
    const n = messierNo(t), m = n && db.messier.get(n), o = db.objects[nameOf(t)] || {};
    // Catalogue stars and constellations (sky-catalog.js) carry their own facts.
    const mag = m?.mag ?? o.mag ?? t.mag;
    const type = m?.type || o.type || t.type || t.cat;
    const facts = [t.desig, m?.con || o.con || t.con, mag != null ? `magnitude ${Number(mag).toFixed(1)}` : "", o.distance, m?.ngc].filter(Boolean);
    const note = m?.note || o.note || "";
    const link = m ? { href: "/messier", label: "In the Messier catalogue" } : o.link ? { href: o.link, label: "More on AstroLAB" } : null;
    card.innerHTML = `
      <button type="button" class="sky-info-close" aria-label="Close">✕</button>
      <h3>${esc(t.label)}</h3>
      <p class="sky-info-type">${esc(type)}${facts.length ? ` · ${facts.map(esc).join(" · ")}` : ""}</p>
      ${where(t)}
      ${note ? `<p class="sky-info-note">${esc(note)}</p>` : ""}
      <div class="sky-info-actions">
        <button type="button" class="btn sky-info-fly">Fly here</button>
        ${link ? `<a href="${esc(link.href)}">${esc(link.label)} →</a>` : ""}
      </div>`;
    card.hidden = false;
    card.querySelector(".sky-info-close").onclick = () => { card.hidden = true; current = null; };
    card.querySelector(".sky-info-fly").onclick = () => opts.fly(t);
  }

  // Keep an open card honest when the time or place changes.
  const refresh = () => { if (current && card && !card.hidden) show(current); };

  function markUp(container) {
    if (!container || !opts) return;
    const date = opts.chartDate(), [lat, lon] = opts.place();
    container.querySelectorAll(".sky-tbtn[data-tid]").forEach((b) => {
      const t = opts.targets[+b.dataset.tid], pos = t && radec(t, date);
      if (!pos) return;
      const up = SkyAstro.altitude(pos[0], pos[1], lat, lon, date) > 0;
      b.classList.toggle("is-down", !up);
      b.title = up ? "Above the horizon now" : "Below the horizon now";
    });
  }

  function init(o) {
    opts = o;
    if (window.SkyCatalog) SkyCatalog.load().then((d) => { stars = d.stars; });
    loadInfo();
    const map = document.getElementById("celestial-map");
    const shell = map && map.closest(".skyMapShell");
    if (!shell) return;
    card = document.createElement("div");
    card.className = "sky-info";
    card.hidden = true;
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-label", "About this object");
    shell.appendChild(card);
    // A drag to look around must not count as a tap on whatever it ends over.
    let down = null;
    map.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
    map.addEventListener("click", (e) => {
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
      const t = nearestTo(e.clientX, e.clientY);
      if (t) show(t);
    });

    // Mouse-over readout (#skyHover, shown in the full view): what's under the
    // pointer, one frame at a time so a fast sweep doesn't queue up work.
    const strip = document.getElementById("skyHover");
    const HINT = "Point at a star or object to identify it · click for full details";
    if (strip) {
      strip.textContent = HINT;
      let queued = null;
      map.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse" || !strip.offsetParent || e.buttons) return;
        if (queued) { queued = [e.clientX, e.clientY]; return; }
        queued = [e.clientX, e.clientY];
        requestAnimationFrame(() => {
          const [x, y] = queued; queued = null;
          strip.textContent = describe(nearestTo(x, y)) || HINT;
        });
      });
      map.addEventListener("pointerleave", () => { strip.textContent = HINT; });
    }
  }

  // One line for the hover strip: name — type · constellation · brightness · where now.
  function describe(t) {
    if (!t) return "";
    const db = info || { objects: {}, messier: new Map() };
    const n = messierNo(t), m = n && db.messier.get(n), ob = db.objects[nameOf(t)] || {};
    const mag = m?.mag ?? ob.mag ?? t.mag;
    const bits = [m?.type || ob.type || t.type || t.cat, m?.con || ob.con || t.con, mag != null ? `magnitude ${Number(mag).toFixed(1)}` : ""];
    const pos = radec(t, opts.chartDate());
    if (pos) {
      const [la, lo] = opts.place(), d = opts.chartDate();
      const alt = SkyAstro.altitude(pos[0], pos[1], la, lo, d);
      bits.push(alt > 0 ? `${Math.round(alt)}° up, ${SkyAstro.compass(SkyAstro.azimuth(pos[0], pos[1], la, lo, d))}` : "below the horizon");
    }
    return `${t.label} — ${bits.filter(Boolean).join(" · ")} · click for details`;
  }

  window.SkyInfo = { init, show, refresh, markUp, where: (t) => (opts ? where(t) : "") };
})();
