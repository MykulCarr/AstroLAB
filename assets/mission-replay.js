/* ============================================================
   AstroLAB — Flight replay (Moon missions)
   An Earth–Moon drawing with the spacecraft moving along its path.
   A mission opts in with a `replay` block in data/missions.json:

     "replay": {
       "profile": "orbit-return",          // flight shape, see PROFILES
       "parking": "leo",                   // Earth orbit before leaving: leo | heo | none
       "loops": 3,                         // lunar orbits drawn (a drawing, not the real count)
       "end": "surface",                   // one-way shapes only: surface | orbit | impact
       "events": [ { "h": 0, "at": "start", "label": "Launch" }, … ]
     }

   `approx: true` marks an event known only to the day (placed at 12:00 UTC);
   a mission with one, or longer than 20 days, shows "Day N" instead of a clock.

   Each event pins a mission time (`h`, hours after launch) to a point
   on the path: `at` names the end of a path segment, optionally with a
   fraction of the way along it ("orbit:0.4"). Between two events the
   spacecraft moves evenly in path length and the clock interpolates.
   `lm: "down" | "up"` marks a lander sitting on the surface between
   two events (the crewed landings, where the CSM stayed in orbit).

   The paths are drawn to show the SHAPE of each flight, not to scale,
   so the replay shows the mission clock and the current event and never
   a distance or speed it would have to invent. mission-recap.js calls
   html() and hydrate().
   ============================================================ */
(() => {
  "use strict";

  // The drawing is 980 wide; only the band the paths use (y 40–380) is shown.
  const W = 980, TOP = 40, H = 340;
  const E = { x: 170, y: 215, r: 46 };   // Earth
  const M = { x: 790, y: 200, r: 28 };   // Moon
  // Replay steps from event to event: an eased move, then a pause on the event so it
  // can be read. Leg time follows path length, within bounds, so a short hop still
  // registers and a long coast doesn't drag.
  const HOLD_MS = 3000, LEG_MIN_MS = 2500, LEG_MAX_MS = 6000, PX_PER_MS = 0.12;

  const esc = (str) => String(str == null ? "" : str).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 0.5 - Math.cos(Math.PI * Math.min(1, Math.max(0, t))) / 2;
  const TAU = Math.PI * 2;

  // ---- path segments: each takes the current end point and returns new points ----
  const circle = (c, r, from, turns, n = 90) => {
    const pts = [];
    const steps = Math.max(8, Math.round(n * Math.abs(turns)));
    for (let i = 1; i <= steps; i++) {
      const t = from + (i / steps) * turns * TAU;
      pts.push([c.x + r * Math.cos(t), c.y + r * Math.sin(t)]);
    }
    return pts;
  };
  const angleFrom = (c, p) => Math.atan2(p[1] - c.y, p[0] - c.x);
  // Like circle(), but the radius follows r(u) for u from 0 to 1 along the turns, so one
  // orbit can blend smoothly into a wider or tighter one instead of jumping.
  const spiral = (c, r, from, turns, n = 90) => {
    const pts = [];
    const steps = Math.max(8, Math.round(n * Math.abs(turns)));
    for (let i = 1; i <= steps; i++) {
      const u = i / steps, t = from + u * turns * TAU;
      pts.push([c.x + r(u) * Math.cos(t), c.y + r(u) * Math.sin(t)]);
    }
    return pts;
  };
  const dist = (c, p) => Math.hypot(p[0] - c.x, p[1] - c.y);
  // Quadratic/cubic Bézier sampled into points (skipping the start, which is the previous end).
  const bez = (p0, c1, c2, p3, n = 60) => {
    const pts = [];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pts.push([
        u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1],
      ]);
    }
    return pts;
  };

  const SEG = {
    leo: (p) => circle(E, E.r + 12, angleFrom(E, p), 1),
    // A high, elongated Earth orbit (Artemis II spent its first day in one). Perigee sits
    // on the Moon side, where the path starts, so the loop closes back at the TLI point.
    heo: () => {
      const pts = [], a = 112, b = 62, cx = E.x + E.r + 12 - a;
      for (let i = 1; i <= 120; i++) {
        const t = (i / 120) * TAU;
        pts.push([cx + a * Math.cos(t), E.y + b * Math.sin(t)]);
      }
      return pts;
    },
    // Orbit-raising loops that stretch toward the Moon (Chandrayaan, Beresheet).
    phasing: (p, o) => {
      const pts = circle(E, E.r + 12, angleFrom(E, p), 0.5, 30), n = o.phasing || 4;
      for (let k = 1; k <= n; k++) {
        const a = lerp(80, 260, k / n), b = lerp(55, 95, k / n), cx = E.x + a - E.r - 12;
        // The last loop stops at its far end, which is where it leaves for the Moon.
        const steps = k === n ? 45 : 90;
        for (let i = 1; i <= steps; i++) {
          const t = Math.PI + (i / 90) * TAU;
          pts.push([cx + a * Math.cos(t), E.y + b * Math.sin(t)]);
        }
      }
      return pts;
    },
    // Outbound coast, passing below the Earth–Moon line to arrive under the Moon.
    out: (p) => bez(p, [p[0] + 160, p[1] + 150], [M.x - 200, M.y + 160], [M.x, M.y + 50]),
    // The swing round the far side: below the Moon, out past it, back over the top.
    farSide: (p, o) => circle(M, o.flybyR || 50, angleFrom(M, p), -0.5, 50),
    // From the far end of a stretched Earth orbit across to the Moon (phased missions).
    transfer: (p) => bez(p, [p[0] + 120, p[1] + 10], [M.x - 140, M.y + 80], [M.x, M.y + 50]),
    // Home: back above the line, ending at the Earth's surface.
    home: (p) => bez(p, [M.x - 220, M.y - 170], [E.x + 220, E.y - 160], [E.x + 30, E.y - E.r + 8]),
    // Arrives underneath and leaves from the top (the extra half turn), so the way
    // home doesn't cut across the Moon.
    moonOrbit: (p, o) => circle(M, 50, angleFrom(M, p), -((o.loops || 3) + 0.5), 60),
    // Artemis I's distant retrograde orbit: a wide loop well beyond the Moon.
    dro: (p) => {
      const r0 = dist(M, p);
      // One and a half turns, so the return flyby starts underneath and finishes on top,
      // and the way home doesn't cross the Moon.
      return spiral(M, (u) => (u < 0.1 ? lerp(r0, 120, u / 0.1) : u > 0.9 ? lerp(120, r0, (u - 0.9) / 0.1) : 120), angleFrom(M, p), -1.5, 140);
    },
    // The long way round (GRAIL, SLIM): out past the Moon toward the Sun-Earth L1 region and back.
    lowEnergy: (p) => bez(p, [560, 10], [960, 30], [M.x + 70, M.y - 50], 120),
    // Captured into a loose orbit that tightens over a few turns.
    capture: (p) => {
      const r0 = dist(M, p);
      return spiral(M, (u) => (u < 0.15 ? lerp(r0, 95, u / 0.15) : lerp(95, 45, (u - 0.15) / 0.85)), angleFrom(M, p), -3, 70);
    },
    direct: (p) => bez(p, [p[0] + 160, p[1] + 150], [M.x - 190, M.y + 110], [M.x - M.r * 0.75, M.y + M.r * 0.6]),
    toSurface: (p) => bez(p, [p[0] - 40, p[1] + 10], [M.x - M.r - 30, M.y + 20], [M.x - M.r + 3, M.y + 6], 40),
    // Luna 3: round the far side, then out on a long arc that never comes home.
    drift: (p) => bez(p, [M.x - 140, M.y - 170], [E.x + 320, E.y - 200], [E.x + 160, E.y - 150]),
  };

  // Flight shapes as segment lists. Each entry is [segment, anchor name].
  const PROFILES = {
    "free-return":  (o) => [park(o), ["out", "arrive"], ["farSide", "farside"], ["home", "splashdown"]],
    "orbit-return": (o) => [park(o), ["out", "loi"], ["moonOrbit", "orbit"], ["home", "splashdown"]],
    "dro-return":   (o) => [park(o), ["out", "arrive"], ["farSide", "flyby"], ["dro", "dro"], ["farSide", "flyby2"], ["home", "splashdown"]],
    "direct":       (o) => [park(o), ["direct", "surface"]],
    "direct-orbit": (o) => [park(o), ["out", "loi"], ["moonOrbit", "orbit"], ...oneWayEnd(o)],
    "phased":       (o) => [["phasing", "tli"], ["transfer", "loi"], ["capture", "orbit"], ...oneWayEnd(o)],
    "low-energy":   (o) => [park(o), ["lowEnergy", "loi"], ["capture", "orbit"], ...oneWayEnd(o)],
    "flyby-loop":   (o) => [park(o), ["out", "arrive"], ["farSide", "farside"], ["drift", "end"]],
  };
  function park(o) {
    return o.parking === "heo" ? ["heo", "tli"] : o.parking === "none" ? null : ["leo", "tli"];
  }
  function oneWayEnd(o) {
    return o.end === "orbit" ? [] : [["toSurface", "surface"]];
  }

  // Builds the polyline and the path fraction at each anchor.
  function buildPath(replay) {
    const start = [E.x + E.r + 12, E.y];
    const pts = [start];
    const anchorIdx = { start: 0 };
    const segStart = {};
    for (const step of PROFILES[replay.profile](replay).filter(Boolean)) {
      const [seg, name] = step;
      segStart[name] = pts.length - 1;
      pts.push(...SEG[seg](pts[pts.length - 1], replay));
      anchorIdx[name] = pts.length - 1;
    }
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = cum[cum.length - 1];
    // "name" → end of that segment; "name:0.4" → 40% of the way along it.
    const fractionAt = (at) => {
      const [name, part] = String(at).split(":");
      if (!(name in anchorIdx)) throw new Error(`replay anchor "${name}" not in profile ${replay.profile}`);
      if (part == null || name === "start") return cum[anchorIdx[name]] / total;
      const a = cum[segStart[name]], b = cum[anchorIdx[name]];
      return lerp(a, b, Number(part)) / total;
    };
    return { pts, cum, total, fractionAt };
  }

  function pointAt(path, f) {
    const target = f * path.total;
    let lo = 0, hi = path.cum.length - 1;
    while (lo < hi - 1) { const mid = (lo + hi) >> 1; if (path.cum[mid] <= target) lo = mid; else hi = mid; }
    const seg = path.cum[hi] - path.cum[lo] || 1;
    const t = (target - path.cum[lo]) / seg;
    return [lerp(path.pts[lo][0], path.pts[hi][0], t), lerp(path.pts[lo][1], path.pts[hi][1], t)];
  }

  // Long missions, and any with an event known only to the day, show mission days:
  // an hour-and-minute clock would claim precision the sources don't have.
  function clock(h, days) {
    if (days) return `Day ${Math.floor(h / 24) + 1}`;
    const mins = Math.round(h * 60);
    const d = Math.floor(mins / 1440), hr = Math.floor((mins % 1440) / 60), mi = mins % 60;
    return `T+ ${d ? `${d}d ` : ""}${hr}h ${mi}m`;
  }

  // State at path fraction f: mission time, the latest event passed, and whether a lander is down.
  function stateAt(model, f) {
    const ev = model.events;
    let i = 0;
    while (i < ev.length - 1 && ev[i + 1].f <= f) i++;
    const next = ev[i + 1];
    const h = next ? lerp(ev[i].h, next.h, (f - ev[i].f) / ((next.f - ev[i].f) || 1)) : ev[i].h;
    let lmDown = false;
    for (let k = 0; k <= i; k++) if (ev[k].lm) lmDown = ev[k].lm === "down";
    return { h, event: ev[i], lmDown };
  }

  const STARS = [[54, 48], [132, 82], [248, 46], [316, 104], [428, 72], [540, 58], [620, 96], [720, 52], [854, 84], [920, 46],
    [110, 162], [374, 174], [508, 132], [628, 184], [920, 204], [80, 290], [236, 338], [422, 352], [566, 308], [704, 340], [874, 312]];

  function svg(model) {
    const d = model.path.pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
    const ticks = model.events.map((e, i) => {
      if (!i) return "";
      const [x, y] = pointAt(model.path, e.f);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" class="rp-tick" data-i="${i}"></circle>`;
    }).join("");
    return `
      <svg viewBox="0 ${TOP} ${W} ${H}" role="img" aria-label="${esc(model.name)} flight path, drawn to show its shape rather than to scale">
        <defs>
          <radialGradient id="rpEarth" cx="36%" cy="32%"><stop offset="0%" stop-color="#bfdbfe"/><stop offset="55%" stop-color="#2563eb"/><stop offset="100%" stop-color="#0f172a"/></radialGradient>
          <radialGradient id="rpMoon" cx="34%" cy="28%"><stop offset="0%" stop-color="#f8fafc"/><stop offset="55%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/></radialGradient>
        </defs>
        ${STARS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="rgba(255,255,255,.7)"/>`).join("")}
        <circle cx="${E.x}" cy="${E.y}" r="${E.r}" fill="url(#rpEarth)"/>
        <circle cx="${M.x}" cy="${M.y}" r="${M.r}" fill="url(#rpMoon)"/>
        <text x="${E.x - 18}" y="${E.y + E.r + 22}" class="rp-label">Earth</text>
        <text x="${M.x - 16}" y="${M.y + M.r + 70}" class="rp-label">Moon</text>
        <path d="${d}" class="rp-path"/>
        <path d="${d}" class="rp-flown" pathLength="1000" stroke-dasharray="0 1000"/>
        ${ticks}
        <circle r="4" class="rp-lm" cx="${M.x - M.r + 3}" cy="${M.y - 6}" visibility="hidden"/>
        <g class="rp-craft"><circle r="13" class="rp-glow"/><circle r="6.5" class="rp-dot"/></g>
      </svg>`;
  }

  const applies = (m) => !!(m.replay && PROFILES[m.replay.profile] && m.replay.events?.length >= 2);

  function html(m) {
    return `
      <div class="replay" data-replay="${esc(m.id)}">
        <div class="replay-stage"></div>
        <div class="replay-readout" aria-live="polite">
          <span class="replay-clock">T+ 0h 0m</span>
          <span class="replay-event"></span>
        </div>
        <input class="replay-scrub" type="range" min="0" max="1000" value="0" aria-label="${esc(m.name)} flight replay position">
        <div class="replay-controls">
          <button type="button" class="btn small replay-play">▶ Replay the flight</button>
          <span class="replay-note">Drawn to show the shape of the flight, not to scale.</span>
        </div>
      </div>`;
  }

  function draw(root, model, f) {
    const s = stateAt(model, f);
    const [x, y] = pointAt(model.path, f);
    root.querySelector(".rp-craft").setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    root.querySelector(".rp-flown").setAttribute("stroke-dasharray", `${(f * 1000).toFixed(1)} 1000`);
    root.querySelector(".rp-lm").setAttribute("visibility", s.lmDown ? "visible" : "hidden");
    root.querySelector(".replay-clock").textContent = clock(s.h, model.dayClock);
    root.querySelector(".replay-event").textContent = s.event.detail ? `${s.event.label} — ${s.event.detail}` : s.event.label;
    root.querySelector(".replay-scrub").value = Math.round(f * 1000);
    // Events already passed light up; the one just reached pulses.
    root.querySelectorAll(".rp-tick").forEach((t) => {
      const i = +t.dataset.i;
      t.classList.toggle("is-reached", model.events[i].f <= f + 1e-6);
      t.classList.toggle("is-current", model.events[i] === s.event);
    });
  }

  // Called by the recap when its card opens. Starts at the end of the flight, so the
  // whole path is visible; Replay runs it from launch.
  function hydrate(scope) {
    const root = scope.querySelector("[data-replay]");
    if (!root || root.dataset.ready) return;
    root.dataset.ready = "1";
    const m = window.MissionReplay.lookup(root.dataset.replay);
    if (!m) return;
    const path = buildPath(m.replay);
    const ev = m.replay.events;
    const model = {
      name: m.name, path,
      events: ev.map((e) => ({ ...e, f: path.fractionAt(e.at) })),
      dayClock: ev[ev.length - 1].h > 20 * 24 || ev.some((e) => e.approx),
    };
    root.querySelector(".replay-stage").innerHTML = svg(model);
    draw(root, model, 1);

    let raf = null;
    const btn = root.querySelector(".replay-play");
    const stop = () => { cancelAnimationFrame(raf); raf = null; root.classList.remove("is-playing"); btn.textContent = "▶ Replay the flight"; };
    const legMs = (a, b) => Math.min(LEG_MAX_MS, Math.max(LEG_MIN_MS, ((b - a) * path.total) / PX_PER_MS));

    // Two states: "move" eases toward events[next]; "hold" rests on events[next].
    btn.addEventListener("click", () => {
      if (raf) return stop();
      const ev = model.events;
      let f = +root.querySelector(".replay-scrub").value / 1000;
      if (f >= ev[ev.length - 1].f) f = 0;        // at the end: start over from launch
      let next = f === 0 ? 0 : ev.findIndex((e) => e.f > f + 1e-6);
      let phase = f === 0 ? "hold" : "move", from = f, t0 = performance.now();
      btn.textContent = "❚❚ Pause";
      root.classList.add("is-playing");
      draw(root, model, f);
      const frame = (now) => {
        if (phase === "move") {
          const t = (now - t0) / legMs(from, ev[next].f);
          draw(root, model, t >= 1 ? ev[next].f : lerp(from, ev[next].f, ease(t)));
          if (t >= 1) { phase = "hold"; t0 = now; }
        } else if (now - t0 >= HOLD_MS) {
          if (next >= ev.length - 1) return stop();
          from = ev[next].f; next++; phase = "move"; t0 = now;
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    });
    root.querySelector(".replay-scrub").addEventListener("input", (ev) => { stop(); draw(root, model, ev.target.value / 1000); });
  }

  // missions.js hands over the catalogue so hydrate() can find a mission by id.
  let catalogue = new Map();
  const setCatalogue = (list) => { catalogue = new Map(list.map((m) => [m.id, m])); };

  window.MissionReplay = { applies, html, hydrate, setCatalogue, lookup: (id) => catalogue.get(id) };
})();
