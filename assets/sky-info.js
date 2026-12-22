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
  let opts = null, info = null, card = null, current = null, stars = null, tip = null;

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

  const clock = (d) => new Intl.DateTimeFormat("en-US", { timeZone: opts.tz(), hour: "numeric", minute: "2-digit", weekday: "short" }).format(d);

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
    const link = m ? { href: `/messier#m${n}`, label: "In the Messier catalogue" } : o.link ? { href: o.link, label: "More on AstroLAB" } : null;
    // What you'll see, and when it's best (sky-guide.js); outside reading links.
    const pos = radec(t, opts.chartDate());
    const rows = window.SkyGuide ? SkyGuide.see(t, type, mag) : [];
    const best = window.SkyGuide && !t.planetId && pos ? SkyGuide.season(pos[0], pos[1], opts.place()[0]) : null;
    const wiki = m ? `https://en.wikipedia.org/wiki/Messier_${n}` : `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(nameOf(t) + " " + (/constellation/i.test(type || "") ? "constellation" : "astronomy"))}`;
    const canHop = window.SkyHop && stars && pos && !t.planetId && !/constellation/i.test(type || "");
    card.innerHTML = `
      <button type="button" class="sky-info-close" aria-label="Close">✕</button>
      <h3>${esc(t.label)}</h3>
      <p class="sky-info-type">${esc(type)}${facts.length ? ` · ${facts.map(esc).join(" · ")}` : ""}</p>
      ${where(t)}
      ${note ? `<p class="sky-info-note">${esc(note)}</p>` : ""}
      ${rows.length ? `<dl class="sky-info-see">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
      ${best ? `<p class="sky-info-best">📅 ${esc(best)}</p>` : ""}
      <div class="sky-info-actions">
        <button type="button" class="btn sky-info-fly">Fly here</button>
        ${canHop ? `<button type="button" class="btn sky-info-hop">🧭 How to find it</button>` : ""}
      </div>
      <p class="sky-info-links">${link ? `<a href="${esc(link.href)}">${esc(link.label)} →</a> · ` : ""}<a href="${esc(wiki)}" target="_blank" rel="noopener">Wikipedia ↗</a>${m ? ` · <a href="http://www.messier.seds.org/m/m${String(n).padStart(3, "0")}.html" target="_blank" rel="noopener">SEDS ↗</a>` : ""}</p>`;
    card.hidden = false;
    card.querySelector(".sky-info-close").onclick = () => { card.hidden = true; current = null; hideRing(); };
    card.querySelector(".sky-info-fly").onclick = () => { opts.fly(t); ringSoon(pos); };
    const hopBtn = card.querySelector(".sky-info-hop");
    if (hopBtn) hopBtn.onclick = () => startHop(t, pos);
  }

  /* ---------- star-hop walk-through (sky-hop.js) ---------- */
  function startHop(t, pos) {
    const path = SkyHop.route(pos, stars);
    if (path === null) return hopPanel(t, [`${t.label} is one of the brightest stars in the sky — no hop needed. Fly to it and look for the brightest point there.`], [], 0);
    if (!path.length) return hopPanel(t, ["No bright, well-known star lies within 35° of this one. Use Fly here and the constellation around it."], [], 0);
    const date = opts.chartDate(), place = opts.place();
    const named = (s) => (s.isTarget ? t.label : `${s.label}${s.mag != null ? ` (mag ${s.mag.toFixed(1)})` : ""}`);
    const texts = path.map((s, i) => (i === 0
      ? `Start at <b>${esc(named(s))}</b>${s.con ? `, in ${esc(s.con)}` : ""} — one of the brightest stars around here.`
      : `${esc(SkyHop.step(path[i - 1], s, date, place))} to <b>${esc(named(s))}</b>.${s.isTarget ? " You're there." : ""}`));
    // Up/left only mean something above the horizon; below it, steps use compass points.
    const [la, lo] = place;
    if (SkyAstro.altitude(pos[0], pos[1], la, lo, date) <= 0) texts[0] += " <i>It is below the horizon at the time shown, so these directions use compass points on the sky — set a time when it's up for up/down/left/right.</i>";
    hopPanel(t, texts, path, 0);
  }

  function hopPanel(t, texts, path, i) {
    const last = i >= texts.length - 1;
    card.innerHTML = `
      <button type="button" class="sky-info-close" aria-label="Close">✕</button>
      <h3>🧭 How to find ${esc(t.label)}</h3>
      ${path.length ? `<p class="sky-hop-count">Step ${i + 1} of ${texts.length}</p>` : ""}
      <p class="sky-hop-text">${texts[i]}</p>
      ${path.length && !last ? `<p class="sky-hop-tip">Directions are as you face that part of the sky at the time shown.</p>` : ""}
      <div class="sky-info-actions">
        <button type="button" class="btn sky-hop-back"${i === 0 ? " disabled" : ""}>‹ Back</button>
        ${last ? `<button type="button" class="btn sky-hop-done">Back to ${esc(nameOf(t))}</button>` : `<button type="button" class="btn sky-hop-next">Next ›</button>`}
      </div>`;
    card.querySelector(".sky-info-close").onclick = () => { card.hidden = true; current = null; hideRing(); };
    card.querySelector(".sky-hop-back").onclick = () => hopPanel(t, texts, path, i - 1);
    const next = card.querySelector(".sky-hop-next"), done = card.querySelector(".sky-hop-done");
    if (next) next.onclick = () => hopPanel(t, texts, path, i + 1);
    if (done) done.onclick = () => show(t);
    // Fly to this step's star and ring it.
    const s = path[i];
    if (s) { opts.fly(s.isTarget ? t : { ...s, zoomFactor: 2 }); ringSoon([s.lon, s.lat]); }
  }

  /* ---------- the ring: marks the object being pointed at or hopped to ---------- */
  let ring = null, ringTimer = null;
  function placeRing(pos) {
    const canvas = document.querySelector("#celestial-map canvas");
    const xy = pos && canvas && toScreen(pos);
    if (!xy || !ring) return hideRing();
    const box = canvas.getBoundingClientRect(), shellBox = ring.parentElement.getBoundingClientRect();
    const m = typeof Celestial.metrics === "function" ? Celestial.metrics() : null;
    const scale = m && m.width ? box.width / m.width : 1;          // CSS pixels per chart unit
    ring.style.left = `${box.left - shellBox.left + xy[0] * scale}px`;
    ring.style.top = `${box.top - shellBox.top + xy[1] * scale}px`;
    ring.hidden = false;
  }
  function hideRing() { if (ring) ring.hidden = true; }
  // After a fly the chart redraws; place the ring once it has settled.
  function ringSoon(pos) { clearTimeout(ringTimer); hideRing(); ringTimer = setTimeout(() => placeRing(pos), 450); }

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
    ring = document.createElement("div");
    ring.className = "sky-ring";
    ring.hidden = true;
    ring.setAttribute("aria-hidden", "true");
    shell.appendChild(ring);
    tip = document.createElement("div");
    tip.className = "sky-tip";
    tip.hidden = true;
    tip.setAttribute("aria-hidden", "true");
    shell.appendChild(tip);
    // Dragging or zooming moves the sky under the ring; drop it rather than leave it wrong.
    map.addEventListener("wheel", hideRing, { passive: true });
    map.addEventListener("pointerdown", hideRing);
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
    // Plus, in every view, a tooltip at the pointer and a ring on the object (mouse only:
    // a phone has no hover, and keeps tap-to-identify).
    const strip = document.getElementById("skyHover");
    const HINT = "Point at a star or object to identify it · click for full details";
    if (strip) strip.textContent = HINT;
    let queued = null;
    const clear = () => { tip.hidden = true; if (card.hidden) hideRing(); if (strip) strip.textContent = HINT; };
    map.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || e.buttons) return;
      if (queued) { queued = [e.clientX, e.clientY]; return; }
      queued = [e.clientX, e.clientY];
      requestAnimationFrame(() => {
        const [x, y] = queued; queued = null;
        const t = nearestTo(x, y);
        if (!t) return clear();
        if (strip && strip.offsetParent) strip.textContent = describe(t);
        const shellBox = shell.getBoundingClientRect();
        tip.innerHTML = tipHtml(t);
        tip.hidden = false;
        // Keep it inside the chart: flip to the left/top near the right/bottom edges.
        const left = x - shellBox.left + 16, top = y - shellBox.top + 16;
        tip.style.left = `${left + tip.offsetWidth > shellBox.width ? left - tip.offsetWidth - 28 : left}px`;
        tip.style.top = `${top + tip.offsetHeight > shellBox.height ? top - tip.offsetHeight - 28 : top}px`;
        if (card.hidden) placeRing(radec(t, opts.chartDate()));
      });
    });
    map.addEventListener("pointerleave", clear);
  }

  // Tooltip: name on top, type · constellation · brightness, then where it is now.
  function tipHtml(t) {
    const line = describe(t).replace(/ · click for details$/, "");
    const [title, rest = ""] = line.split(" — ");
    const bits = rest.split(" · ");
    const now = bits.length > 1 ? bits.pop() : "";
    return `<b>${esc(title)}</b>${bits.length ? `<span>${esc(bits.join(" · "))}</span>` : ""}${now ? `<span class="sky-tip-now">${esc(now)}</span>` : ""}`;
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

  // Extra tap targets added after start-up (every Messier object, from sky.js). Appended,
  // so the indices Jump-to buttons use (data-tid) still point at the same targets.
  function addTargets(list) { if (opts && list.length) opts.targets = opts.targets.concat(list); }

  window.SkyInfo = { init, show, refresh, markUp, addTargets, where: (t) => (opts ? where(t) : "") };
})();
