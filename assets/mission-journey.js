/* ============================================================
   AstroLAB — Journey map (missions still flying)
   A top-down solar-system map with a probe's real path from launch
   to today, from NASA/JPL Horizons via /api/probe-paths. Directions
   are true; distance from the Sun is compressed (logarithmic) so a
   Voyager and the inner planets fit on one screen, and the view is
   from above the plane of the planets, so a probe climbing out of
   that plane looks closer to the Sun than it is (its true distance
   is in the "Where it is now" panel).

   A mission opts in with a `journey` block (and must be listed in
   functions/lib/horizons.js, which is where its launch date comes from) in data/missions.json:
     "journey": { "events": [ { "date": "1979-03-05", "label": "Jupiter", "detail": "…" } ],
                  "next": { "when": "April 2030", "label": "Arrives at Jupiter" } }
   Launch and Today are added automatically. Each event sits on the
   path at its date; Replay steps from one to the next like the Moon
   flight replays. missions.js calls html() and hydrate().
   ============================================================ */
(() => {
  "use strict";

  // Near-square, because the map is round: a wide box left the phone view mostly margin.
  const W = 600, H = 560, CX = 300, CY = 280, RPX = 255;
  const DAY = 86400000;
  const HOLD_MS = 3000, LEG_MIN_MS = 2500, LEG_MAX_MS = 6000, PX_PER_MS = 0.12;
  // Planets' orbits drawn as circles at their mean distance (AU) — reference rings only.
  // Listed in order of importance: where rings crowd, the later ones are the ones dropped.
  const PLANETS = [["Earth", 1], ["Jupiter", 5.203], ["Saturn", 9.537], ["Neptune", 30.07], ["Mars", 1.524],
    ["Uranus", 19.19], ["Venus", 0.723], ["Mercury", 0.387]];

  const esc = (str) => String(str == null ? "" : str).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 0.5 - Math.cos(Math.PI * Math.min(1, Math.max(0, t))) / 2;
  const fmtDay = (ms) => new Date(ms).toLocaleDateString(undefined, { dateStyle: "medium", timeZone: "UTC" });

  const applies = (m) => !!m.journey;

  const html = (m) => `
    <section class="journey" data-journey="${esc(m.id)}">
      <div class="live-head"><span class="badge active-mission">LIVE</span> Journey so far</div>
      <div class="replay-stage"><p class="live-empty">Fetching its path from NASA/JPL Horizons…</p></div>
      <div class="replay-readout" aria-live="polite"><span class="replay-clock"></span><span class="replay-event"></span></div>
      <input class="replay-scrub" type="range" min="0" max="1000" value="1000" aria-label="${esc(m.name)} journey position">
      <div class="replay-controls">
        <button type="button" class="btn small replay-play">▶ Replay the journey</button>
        <span class="replay-note">Seen from above the planets' orbits. Directions are real; distance from the Sun is compressed.</span>
      </div>
      ${m.journey.next ? `<p class="live-source">Next: ${esc(m.journey.next.label)}, ${esc(m.journey.next.when)}.</p>` : ""}
    </section>`;

  // Log scale out to the edge of this probe's world: r0 keeps the inner planets apart.
  function scaleFor(maxAu) {
    const R = maxAu * 1.12, r0 = 0.45;
    const k = RPX / Math.log(1 + R / r0);
    return { R, map: ([x, y]) => {
      const r = Math.hypot(x, y), s = r ? (k * Math.log(1 + r / r0)) / r : 0;
      return [CX + x * s, CY - y * s];
    }, ring: (au) => k * Math.log(1 + au / r0) };
  }

  // Position (screen) and date for a fractional index into the path.
  function at(model, fi) {
    const i = Math.min(model.px.length - 1, Math.floor(fi)), j = Math.min(model.px.length - 1, i + 1), t = fi - i;
    return {
      xy: [lerp(model.px[i][0], model.px[j][0], t), lerp(model.px[i][1], model.px[j][1], t)],
      ms: model.launch + lerp(model.pts[i][2], model.pts[j][2], t) * DAY,
    };
  }
  // Fractional path index for a date.
  function indexOf(model, ms) {
    const d = (ms - model.launch) / DAY, p = model.pts;
    if (d <= p[0][2]) return 0;
    for (let i = 1; i < p.length; i++) if (p[i][2] >= d) return i - 1 + (d - p[i - 1][2]) / ((p[i][2] - p[i - 1][2]) || 1);
    return p.length - 1;
  }

  function svg(model, name) {
    // A ring too close to one already kept would be unreadable, so it is dropped.
    const kept = [];
    for (const [pname, au] of PLANETS) {
      const r = model.scale.ring(au);
      if (au < model.scale.R && kept.every((k) => Math.abs(k.r - r) >= 22)) kept.push({ pname, r });
    }
    // Labels alternate between the upper right and upper left, so neighbours don't stack.
    const rings = kept.sort((a, b) => a.r - b.r).map(({ pname, r }, i) => {
      const s = i % 2 ? -1 : 1;
      return `<circle cx="${CX}" cy="${CY}" r="${r.toFixed(1)}" class="jm-ring"/>
        <text x="${(CX + s * (r * 0.71 + 4)).toFixed(1)}" y="${(CY - r * 0.71 - 4).toFixed(1)}" class="jm-label" text-anchor="${s > 0 ? "start" : "end"}">${pname}</text>`;
    }).join("");
    const all = model.px.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
    const ticks = model.events.map((e, i) => (i ? `<circle cx="${e.xy[0].toFixed(1)}" cy="${e.xy[1].toFixed(1)}" r="5" class="rp-tick" data-i="${i}"/>` : "")).join("");
    return `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(name)}'s path round the Sun since launch, seen from above, distances compressed">
        ${rings}
        <circle cx="${CX}" cy="${CY}" r="9" class="jm-sun"/>
        <path d="${all}" class="jm-quiet"/>
        <path d="${runs(model, model.px.length - 1)}" class="rp-path"/>
        <path d="" class="rp-flown"/>
        ${ticks}
        <g class="rp-craft"><circle r="13" class="rp-glow"/><circle r="6.5" class="rp-dot"/></g>
      </svg>`;
  }

  // SVG path data for the significant laps only, from launch up to fractional index fi.
  // Quiet laps break the line, so they show only as the faint full path underneath.
  function runs(model, fi) {
    let d = "", pen = false;
    for (let i = 0; i < model.px.length - 1 && i <= fi; i++) {
      if (!model.sig[i]) { pen = false; continue; }
      const end = i + 1 <= fi ? model.px[i + 1] : at(model, fi).xy;
      if (!pen) d += `M${model.px[i][0].toFixed(1)} ${model.px[i][1].toFixed(1)}`;
      d += `L${end[0].toFixed(1)} ${end[1].toFixed(1)}`;
      pen = true;
    }
    return d;
  }

  // How far along the drawn path (0–1) a fractional index is.
  function along(model, fi) {
    const i = Math.floor(fi), j = Math.min(model.cum.length - 1, i + 1);
    return lerp(model.cum[i], model.cum[j], fi - i);
  }

  function draw(root, model, fi) {
    const { xy, ms } = at(model, fi);
    let cur = model.events[0];
    for (const e of model.events) if (e.fi <= fi + 1e-6) cur = e;
    root.querySelector(".rp-craft").setAttribute("transform", `translate(${xy[0].toFixed(1)} ${xy[1].toFixed(1)})`);
    root.querySelector(".rp-flown").setAttribute("d", runs(model, fi));
    root.querySelector(".replay-clock").textContent = fmtDay(ms);
    root.querySelector(".replay-event").textContent = cur.detail ? `${cur.label} — ${cur.detail}` : cur.label;
    root.querySelector(".replay-scrub").value = Math.round((fi / (model.px.length - 1)) * 1000);
    root.querySelectorAll(".rp-tick").forEach((t) => {
      const e = model.events[+t.dataset.i];
      t.classList.toggle("is-reached", e.fi <= fi + 1e-6);
      t.classList.toggle("is-current", e === cur);
    });
  }

  // Samples are days apart, which is too coarse where a probe swings fast round the Sun:
  // Parker sweeps over 130° between two samples at perihelion, and a straight line between
  // them cuts across the Sun. Where consecutive samples are more than ~7° apart as seen
  // from the Sun, fill in points by interpolating angle and (log) distance — a sweep round
  // the Sun, which is how the probe actually got there.
  const MAX_STEP = 0.12;   // radians
  function densify(pts) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0, d0] = pts[i - 1], [x1, y1, d1] = pts[i];
      const a0 = Math.atan2(y0, x0);
      let da = Math.atan2(y1, x1) - a0;
      if (da > Math.PI) da -= 2 * Math.PI;
      if (da < -Math.PI) da += 2 * Math.PI;
      const n = Math.ceil(Math.abs(da) / MAX_STEP);
      const l0 = Math.log(Math.hypot(x0, y0)), l1 = Math.log(Math.hypot(x1, y1));
      for (let k = 1; k < n; k++) {
        const t = k / n, r = Math.exp(lerp(l0, l1, t)), a = a0 + da * t;
        out.push([r * Math.cos(a), r * Math.sin(a), lerp(d0, d1, t)]);
      }
      out.push(pts[i]);
    }
    return out;
  }

  function build(m, data) {
    const pts = densify(data.pts);
    const maxAu = Math.max(...pts.map(([x, y]) => Math.hypot(x, y)), 1.1);
    const scale = scaleFor(maxAu);
    const px = pts.map(scale.map);
    const cum = [0];
    for (let i = 1; i < px.length; i++) cum.push(cum[i - 1] + Math.hypot(px[i][0] - px[i - 1][0], px[i][1] - px[i - 1][1]));
    const total = cum[cum.length - 1] || 1;
    const model = { pts, px, scale, total, cum: cum.map((c) => c / total), launch: Date.parse(`${data.launched}T00:00:00Z`) };
    const lastMs = model.launch + pts[pts.length - 1][2] * DAY;
    const evs = [
      { ms: model.launch, label: "Launch" },
      ...(m.journey.events || []).map((e) => ({ ...e, ms: Date.parse(`${e.date}T12:00:00Z`) })).filter((e) => e.ms > model.launch && e.ms < lastMs),
      { ms: lastMs, label: "Today", detail: m.nowDetail || "where it is now" },
    ];
    model.events = evs.map((e) => {
      const fi = indexOf(model, e.ms);
      return { ...e, fi, xy: at(model, fi).xy };
    });
    // Laps round the Sun, counted by unwrapping the angle. A lap stays at full strength if
    // something happened on it, or if it is the current one; the rest — a Mars orbiter's
    // 25 years riding along with Mars, Parker's uneventful loops — fade into the background.
    const lap = [0];
    let turned = 0;
    for (let i = 1; i < pts.length; i++) {
      let step = Math.atan2(pts[i][1], pts[i][0]) - Math.atan2(pts[i - 1][1], pts[i - 1][0]);
      if (step > Math.PI) step -= 2 * Math.PI;
      if (step < -Math.PI) step += 2 * Math.PI;
      turned += step;
      lap.push(Math.floor(Math.abs(turned) / (2 * Math.PI)));
    }
    const busy = new Set(model.events.map((e) => lap[Math.round(e.fi)]));
    model.sig = lap.map((l) => busy.has(l));
    return model;
  }

  function wire(root, model) {
    const btn = root.querySelector(".replay-play");
    const last = model.px.length - 1;
    let raf = null;
    const stop = () => { cancelAnimationFrame(raf); raf = null; root.classList.remove("is-playing"); btn.textContent = "▶ Replay the journey"; };
    // Leg time follows on-screen distance, within bounds, like the Moon replays.
    const legMs = (a, b) => Math.min(LEG_MAX_MS, Math.max(LEG_MIN_MS, ((along(model, b) - along(model, a)) * model.total) / PX_PER_MS));
    btn.addEventListener("click", () => {
      if (raf) return stop();
      const ev = model.events;
      let fi = (+root.querySelector(".replay-scrub").value / 1000) * last;
      if (fi >= ev[ev.length - 1].fi - 1e-6) fi = 0;
      let next = fi === 0 ? 0 : ev.findIndex((e) => e.fi > fi + 1e-6);
      let phase = fi === 0 ? "hold" : "move", from = fi, t0 = performance.now();
      btn.textContent = "❚❚ Pause";
      root.classList.add("is-playing");
      draw(root, model, fi);
      const frame = (now) => {
        if (phase === "move") {
          const t = (now - t0) / legMs(from, ev[next].fi);
          draw(root, model, t >= 1 ? ev[next].fi : lerp(from, ev[next].fi, ease(t)));
          if (t >= 1) { phase = "hold"; t0 = now; }
        } else if (now - t0 >= HOLD_MS) {
          if (next >= ev.length - 1) return stop();
          from = ev[next].fi; next++; phase = "move"; t0 = now;
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    });
    root.querySelector(".replay-scrub").addEventListener("input", (e) => { stop(); draw(root, model, (e.target.value / 1000) * last); });
  }

  // Called when a mission card opens; fetches this probe's path once.
  function hydrate(card) {
    const root = card.querySelector("[data-journey]");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    const m = window.MissionReplay?.lookup(root.dataset.journey);
    if (!m) return;
    // The live distances (same request the "Where it is now" panel makes, so it's cached)
    // label the Today marker; the map itself can't show true distance.
    const now = fetch("/api/probes").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
    fetch(`/api/probe-paths?id=${encodeURIComponent(m.id)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(async (data) => {
        if (!data.pts?.length) throw new Error("empty path");
        const p = (await now).probes?.[m.id];
        const au = (v) => `${v.toLocaleString("en-US", { maximumFractionDigits: v < 1 ? 3 : 1 })} AU`;
        const nowDetail = p ? `${au(p.r)} from the Sun, ${au(p.delta)} from Earth` : null;
        const model = build({ ...m, nowDetail }, data);
        root.querySelector(".replay-stage").innerHTML = svg(model, m.name);
        draw(root, model, model.px.length - 1);
        wire(root, model);
      })
      .catch(() => {
        root.querySelector(".replay-stage").innerHTML = `<p class="live-empty">Its path couldn't be loaded from NASA/JPL just now.</p>`;
        root.querySelector(".replay-controls").hidden = true;
        root.querySelector(".replay-scrub").hidden = true;
      });
  }

  window.MissionJourney = { applies, html, hydrate };
})();
