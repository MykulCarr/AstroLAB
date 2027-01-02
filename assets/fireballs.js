/* Fireballs & Meteors — the CNEOS archive (/api/fireball-archive) as a world map,
   a per-year chart and a sortable log, plus the next meteor-shower peaks from
   data/astronomy-events.json. NASA's eyewitness fireballs arrive from
   skyfalls.js as a "skyfalls" event and join the map. Same-origin only. */
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DAY = 864e5, PAGE = 24;

  const EF = window.EventFilters, NEAR_MI = 500;
  let inWhen = () => true, inWhere = () => true;   // The log's filters (event-filters.js)
  let events = [];      // parsed rows, newest first
  let land = [];        // world polygons [[lon,lat],...]
  let shown = PAGE;
  let gmn = [];         // brightest everyday meteors [{t, lat, lon, kg, v, shower}], from the nightly summaries
  let seenLatest = null; // the newest eyewitness report, for the "Latest" tile
  let seen = [];        // eyewitness fireballs NASA wrote up [{t, lat, lon, place, origin}], from skyfalls.js
  let dots = [];        // screen positions of what the map currently draws, for hit-testing

  function parse(data) {
    const F = Object.fromEntries(data.fields.map((f, i) => [f, i]));
    const num = (v) => (v == null ? null : parseFloat(v));
    return data.data.map((r) => {
      const lat = num(r[F.lat]), lon = num(r[F.lon]);
      return {
        t: new Date(r[F.date].replace(" ", "T") + "Z").getTime(),
        kt: num(r[F["impact-e"]]),
        alt: num(r[F.alt]), vel: num(r[F.vel]),
        lat: lat == null ? null : lat * (r[F["lat-dir"]] === "S" ? -1 : 1),
        lon: lon == null ? null : lon * (r[F["lon-dir"]] === "W" ? -1 : 1),
        place: r[F["near-place"]], country: r[F["near-country"]],
        dist: r[F["near-dist-km"]], brg: r[F["near-bearing"]],
      };
    });
  }

  const fmtDate = (t) => new Date(t).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
  const fmtKt = (kt) => (kt == null ? "—" : `${kt >= 1 ? kt.toFixed(kt < 10 ? 1 : 0) : kt.toFixed(2)} kt`);
  const fmtKg = (kg) => (kg >= 0.4536 ? (kg * 2.20462).toFixed(1) + " lb" : (kg * 35.274).toFixed(1) + " oz");
  const clock12 = (hms) => { const [h, m] = hms.split(":"); return `${h % 12 || 12}:${m} ${h < 12 ? "am" : "pm"}`; };
  const fmtMph = (kms) => `${Math.round(kms * 2236.936).toLocaleString("en-US")} mph`;
  const near = (e) => {
    if (!e.place) return "";
    const where = e.country ? `${e.place}, ${e.country}` : e.place;
    const mi = e.dist != null ? Math.round(e.dist * 0.621371) : 0;
    return mi >= 1 ? `${mi.toLocaleString()} mi ${e.brg || ""} of ${where}` : `at ${where}`;
  };

  /* ---- stats ---- */
  function renderStats() {
    const yr = new Date().getUTCFullYear();
    const biggest = events.reduce((a, e) => ((e.kt || 0) > (a.kt || 0) ? e : a), events[0]);
    const tiles = [
      [events.length.toLocaleString(), "Events since 1988"],
      [events.filter((e) => new Date(e.t).getUTCFullYear() === yr).length, `In ${yr} so far`],
      [fmtKt(biggest.kt), `Biggest (${new Date(biggest.t).getUTCFullYear()})`],
      // NASA's eyewitness reports often run ahead of CNEOS, which can go weeks without posting.
      seenLatest && seenLatest.t > events[0].t ? [fmtDate(seenLatest.t), `Latest · seen over ${seenLatest.place || "North America"}`] : [fmtDate(events[0].t), "Latest"],
    ];
    $("#fbStats").innerHTML = tiles.map(([n, l]) => `<div class="imp-stat"><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join("");
  }

  /* ---- map ---- */
  const filtered = () => {
    const days = $("#fbPeriod").value, min = parseFloat($("#fbMin").value);
    const cutoff = days === "all" ? 0 : Date.now() - parseInt(days, 10) * DAY;
    return events.filter((e) => e.lat != null && e.t >= cutoff && (e.kt || 0) >= min);
  };

  function drawMap() {
    const cv = $("#fbMap"), dpr = window.devicePixelRatio || 1;
    // Full screen: fit the 2:1 map inside the box (a landscape phone is wider than 2:1 allows tall).
    const box = $("#fbMapBox"), full = box.classList.contains("fb-full");
    cv.style.width = "";
    const W = full ? Math.floor(Math.min(box.clientWidth, box.clientHeight * 2)) : cv.clientWidth, H = Math.round(W / 2);
    if (full) cv.style.width = `${W}px`;
    cv.width = W * dpr; cv.height = H * dpr;
    const g = cv.getContext("2d");
    g.scale(dpr, dpr);
    const X = (lon) => ((lon + 180) / 360) * W, Y = (lat) => ((90 - lat) / 180) * H;

    g.fillStyle = "#0a0f1a"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(255,255,255,.06)"; g.lineWidth = 1;
    for (let lon = -150; lon <= 150; lon += 30) { g.beginPath(); g.moveTo(X(lon), 0); g.lineTo(X(lon), H); g.stroke(); }
    for (let lat = -60; lat <= 60; lat += 30) { g.beginPath(); g.moveTo(0, Y(lat)); g.lineTo(W, Y(lat)); g.stroke(); }
    g.fillStyle = "#1c2740"; g.strokeStyle = "#2c3a5c";
    for (const poly of land) {
      g.beginPath();
      poly.forEach(([lon, lat], i) => (i ? g.lineTo(X(lon), Y(lat)) : g.moveTo(X(lon), Y(lat))));
      g.closePath(); g.fill(); g.stroke();
    }

    dots = [];
    const k = Math.max(0.4, Math.min(1, W / 800));   // smaller dots on a phone-width map
    // Biggest last so they sit on top of the small ones.
    for (const e of filtered().sort((a, b) => (a.kt || 0) - (b.kt || 0))) {
      const r = k * (2 + 2.2 * Math.log10(1 + (e.kt || 0) * 20)), x = X(e.lon), y = Y(e.lat);
      const a = Math.min(0.95, 0.35 + Math.log10(1 + (e.kt || 0) * 10) * 0.3);
      g.fillStyle = `rgba(251,146,60,${a})`; g.strokeStyle = "rgba(255,230,200,.8)"; g.lineWidth = 0.8;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
      dots.push({ x, y, e });
    }

    // Green: fireballs people saw. NASA gives no energy, so they only belong under "Any energy".
    if (parseFloat($("#fbMin").value) === 0) {
      const days = $("#fbPeriod").value, cutoff = days === "all" ? 0 : Date.now() - parseInt(days, 10) * DAY;
      g.fillStyle = "rgba(74,222,128,.85)"; g.strokeStyle = "rgba(220,255,230,.9)"; g.lineWidth = 0.8;
      for (const s of seen.filter((s) => s.t >= cutoff)) {
        const x = X(s.lon), y = Y(s.lat);
        g.beginPath(); g.arc(x, y, 2.6 * k + 0.6, 0, 7); g.fill(); g.stroke();
        dots.push({ x, y, s });
      }
    }

    if ($("#fbGmn").checked) {
      const days = $("#fbPeriod").value, cutoff = days === "all" ? 0 : Date.now() - parseInt(days, 10) * DAY;
      g.fillStyle = "rgba(56,189,248,.55)";
      for (const m of gmn.filter((m) => m.t >= cutoff)) {
        const x = X(m.lon), y = Y(m.lat);
        g.beginPath(); g.arc(x, y, 1.6 * k + 0.6, 0, 7); g.fill();
        dots.push({ x, y, m });
      }
    }
  }

  function tip(ev) {
    const box = $("#fbMap").getBoundingClientRect(), t = $("#fbTip");
    const px = ev.clientX - box.left, py = ev.clientY - box.top;
    let best = null, bd = 16 * 16;
    for (const d of dots) { const dd = (d.x - px) ** 2 + (d.y - py) ** 2; if (dd < bd) { bd = dd; best = d; } }
    if (!best) { t.hidden = true; return; }
    const e = best.e, m = best.m, s = best.s;
    t.innerHTML = s
      ? `<b>${esc(fmtDate(s.t))}</b>${esc(s.place || "")}${s.origin ? ` · ${esc(s.origin)}` : ""}<br>Seen by people — NASA report below`
      : m
      ? `<b>${esc(fmtDate(m.t))}</b>${esc(fmtKg(m.kg))} · ${fmtMph(m.v)} · ${esc(showerName(m.shower))}<br>Global Meteor Network`
      : `<b>${esc(fmtDate(e.t))}</b>${esc(fmtKt(e.kt))}${e.place ? `<br>${esc(near(e))}` : ""}`;
    t.hidden = false;
    const cv = $("#fbMap");   // offsets: in full screen the canvas is centred inside its box
    t.style.left = `${cv.offsetLeft + Math.max(4, Math.min(px + 12, box.width - 230))}px`;
    t.style.top = `${cv.offsetTop + Math.max(py - 10, 4)}px`;
  }

  /* ---- per-year bars ---- */
  function renderYears() {
    const by = {};
    for (const e of events) { const y = new Date(e.t).getUTCFullYear(); by[y] = (by[y] || 0) + 1; }
    const years = Object.keys(by).map(Number).sort((a, b) => a - b), max = Math.max(...Object.values(by));
    $("#fbYears").innerHTML = years.map((y) =>
      `<div class="fb-yr" title="${y}: ${by[y]} events"><i style="height:${Math.max(2, (by[y] / max) * 100)}px"></i><span>${y}</span></div>`).join("");
  }

  /* ---- log ---- */
  function renderList() {
    const byEnergy = $("#fbSort").value === "energy";
    const pool = events.filter((e) => inWhen(e.t) && inWhere(e));
    $("#fbShowing").textContent = pool.length
      ? `Showing ${Math.min(shown, pool.length)} of ${pool.length.toLocaleString()} event${pool.length > 1 ? "s" : ""}.`
      : "No events match. Try a wider date range or another region.";
    const sorted = pool.slice().sort(byEnergy ? (a, b) => (b.kt || 0) - (a.kt || 0) : (a, b) => b.t - a.t);
    $("#fbList").innerHTML = sorted.slice(0, shown).map((e) => {
      const loc = e.lat == null ? "Location not reported" : `${Math.abs(e.lat).toFixed(1)}°${e.lat < 0 ? "S" : "N"}, ${Math.abs(e.lon).toFixed(1)}°${e.lon < 0 ? "W" : "E"}`;
      return `<div class="imp-fb ${(e.kt || 0) >= 5 ? "big" : ""}">
        <div class="fb-date">☄️ ${esc(fmtDate(e.t))}</div>
        <div class="fb-loc">${esc(loc)}</div>
        ${e.place ? `<div class="fb-near">📍 ${esc(near(e))}</div>` : ""}
        <div class="imp-fb-rows">
          <div class="imp-fb-row"><span class="k">Impact energy</span><span class="v">${esc(fmtKt(e.kt))}</span></div>
          <div class="imp-fb-row"><span class="k">Altitude</span><span class="v">${e.alt != null ? `${(e.alt * 0.621371).toFixed(1)} mi` : "—"}</span></div>
          <div class="imp-fb-row"><span class="k">Velocity</span><span class="v">${e.vel != null ? fmtMph(e.vel) : "—"}</span></div>
        </div></div>`;
    }).join("");
    $("#fbMore").innerHTML = shown < sorted.length
      ? `<button class="imp-expand-btn" type="button">Show more <span class="caret">▼</span></button>` : "";
  }

  /* ---- upcoming shower peaks (recurring dates, no feed needed) ---- */
  async function renderShowers() {
    try {
      const j = await (await fetch("/data/astronomy-events.json")).json();
      const now = new Date(), y = now.getUTCFullYear();
      const next = (j.recurringEvents || []).filter((e) => e.type === "meteor").map((e) => {
        let d = Date.UTC(y, e.month - 1, e.day);
        if (d < now.getTime() - DAY) d = Date.UTC(y + 1, e.month - 1, e.day);
        return { ...e, d };
      }).sort((a, b) => a.d - b.d).slice(0, 4);
      $("#fbShowers").innerHTML = next.map((e) => {
        const days = Math.max(0, Math.round((e.d - now.getTime()) / DAY));
        return `<a class="fb-shower" href="${esc(e.url)}" target="_blank" rel="noopener">
          <b>${esc(e.title)}</b><div class="when">${esc(e.dateDisplay)} · ${days === 0 ? "peaking now" : `in ${days} days`}</div>
          <p>${esc(e.description)}</p></a>`;
      }).join("");
    } catch { $("#fbShowers").innerHTML = `<div class="imp-err">Shower calendar unavailable.</div>`; }
  }

  /* ---- everyday meteors (Global Meteor Network daily summaries) ---- */
  const SHOWERS = { spo: "Sporadic (no shower)", PER: "Perseids", GEM: "Geminids", ORI: "Orionids", LEO: "Leonids", QUA: "Quadrantids", LYR: "Lyrids",
    STA: "Southern Taurids", NTA: "Northern Taurids", SDA: "S. δ-Aquariids", ETA: "η-Aquariids", DRA: "Draconids", URS: "Ursids", EGE: "ε-Geminids",
    SOA: "Southern ο-Aquariids", NOA: "Northern ο-Aquariids", ACL: "α-Capricornids", CTA: "Taurids (all)", KCG: "κ-Cygnids", AUR: "Aurigids", OCT: "October Camelopardalids", NUE: "ν-Eridanids", SPE: "Sept. ε-Perseids" };
  const showerName = (c) => SHOWERS[c] || c;

  function renderMeteors(m) {
    const days = m.days;                       // newest first
    gmn = days.flatMap((d) => d.top.map((t) => ({ t: Date.parse(`${d.date}T${t[0]}Z`), lat: t[1], lon: t[2], v: t[4], kg: t[5], shower: t[6] })))
      .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon));
    $("#fbGmnWrap").hidden = false;
    if (events.length) drawMap();
    const nights = days.slice(0, 60).reverse();
    const full = days.slice(2);                // skip the two still-filling days for totals
    const week = days.slice(2, 9);
    const avg = Math.round(full.slice(0, 30).reduce((a, d) => a + d.count, 0) / Math.max(1, Math.min(30, full.length)));
    const tiles = [[days[0].count.toLocaleString(), `On ${days[0].date} (filling in)`], [full[0].count.toLocaleString(), `On ${full[0].date}`],
      [avg.toLocaleString(), "Average per night, 30 nights"]];
    $("#mtStats").innerHTML = tiles.map(([n, l]) => `<div class="imp-stat"><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join("");

    const max = Math.max(...nights.map((d) => d.count));
    $("#mtBars").innerHTML = nights.map((d) =>
      `<div class="fb-yr" title="${d.date}: ${d.count.toLocaleString()} meteors"><i style="height:calc(${Math.max(2, (d.count / max) * 100)}px * var(--bs, 1))"></i><span>${d.date.slice(5)}</span></div>`).join("");

    const tot = {};
    for (const d of week) for (const [c, n] of Object.entries(d.showers)) { tot[c] = (tot[c] || 0) + n; }
    const weekAll = week.reduce((a, d) => a + d.count, 0);
    $("#mtShowers").innerHTML = Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([c, n]) =>
      `<div class="fb-row"><b>${esc(showerName(c))}</b><span>${n.toLocaleString()} · ${Math.round((n / weekAll) * 100)}%</span></div>`).join("");

    const big = week.flatMap((d) => d.top.map((t) => ({ date: d.date, t }))).sort((a, b) => b.t[5] - a.t[5]).slice(0, 6);
    $("#mtTop").innerHTML = big.map(({ date, t }) =>
      `<div class="fb-row"><b>${esc(fmtDate(Date.parse(`${date}T00:00:00Z`)))}, ${esc(clock12(t[0]))} UTC</b><span>${fmtKg(t[5])} · ${fmtMph(t[4])} · ${esc(showerName(t[6]))}</span></div>`).join("");
  }

  /* ---- full-screen view for the map and the nightly bars ----
     Native fullscreen where the browser has it (and a landscape lock on Android);
     otherwise a fixed overlay, which is all iOS Safari allows on a non-video element. */
  function setupExpand(box) {
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "fb-expand"; btn.textContent = "⤢"; btn.setAttribute("aria-label", "Full screen");
    box.append(btn);
    const fit = () => {
      box.style.setProperty("--bs", box.classList.contains("fb-full") ? Math.max(1, (window.innerHeight - 150) / 150) : 1);
      if (box.id === "fbMapBox" && events.length) drawMap();
    };
    const enter = () => {
      box.classList.add("fb-full"); document.documentElement.classList.add("fb-noscroll");
      if (box.requestFullscreen) box.requestFullscreen().catch(() => {});
      screen.orientation?.lock?.("landscape").catch(() => {});
      btn.textContent = "✕"; btn.setAttribute("aria-label", "Exit full screen"); fit();
    };
    const exit = () => {
      if (!box.classList.contains("fb-full")) return;
      box.classList.remove("fb-full"); document.documentElement.classList.remove("fb-noscroll");
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      screen.orientation?.unlock?.();
      btn.textContent = "⤢"; btn.setAttribute("aria-label", "Full screen"); fit();
    };
    btn.addEventListener("click", () => (box.classList.contains("fb-full") ? exit() : enter()));
    document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) exit(); });
    document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") exit(); });
    window.addEventListener("resize", () => box.classList.contains("fb-full") && setTimeout(fit, 150));
  }

  async function init() {
    document.querySelectorAll(".fb-box").forEach(setupExpand);
    fetch("/api/meteor-archive").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(renderMeteors)
      .catch(() => { $("#mtStats").innerHTML = `<div class="imp-err">Nightly meteor summaries are unavailable right now.</div>`; });
    renderShowers();
    try {
      const [arch, world] = await Promise.all([
        fetch("/api/fireball-archive").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
        fetch("/assets/vendor/world/land-110m.json").then((r) => r.json()).catch(() => []),
      ]);
      events = parse(arch).map((e) => ({ ...e, region: EF.worldRegion({ lat: e.lat, lon: e.lon, country: e.country, distKm: e.dist }),
        away: e.lat == null ? null : EF.away([e.lat, e.lon]) }));
      land = world;
      const relist = () => { shown = PAGE; renderList(); };
      const years = [...new Set(events.map((e) => new Date(e.t).getUTCFullYear()))].sort((a, b) => b - a);
      inWhen = EF.when({ select: $("#fbWhen"), range: $("#fbRange"), years, onChange: relist });
      inWhere = EF.where({ select: $("#fbWhere"), regions: EF.WORLD_REGIONS, items: events, nearMi: NEAR_MI, onChange: relist });
      $("#fbUpdated").textContent = ` Archive updated ${fmtDate(Date.parse(arch.updatedAt))}.`;
      renderStats(); drawMap(); renderYears(); renderList();
    } catch {
      $("#fbList").innerHTML = `<div class="imp-err">The fireball archive is unavailable right now.</div>`;
    }
  }

  $("#fbPeriod").addEventListener("change", drawMap);
  $("#fbMin").addEventListener("change", drawMap);
  $("#fbGmn").addEventListener("change", drawMap);
  // Plotted where the meteor ended (or began, if NASA gives only that).
  document.addEventListener("skyfalls", (ev) => {
    seen = ev.detail.map((s) => ({ t: Date.parse(s.t), place: s.place, origin: s.origin, pt: s.end || s.start }))
      .filter((s) => s.pt).map((s) => ({ ...s, lat: s.pt[0], lon: s.pt[1] }));
    const n = ev.detail[0];
    seenLatest = n && { t: Date.parse(n.t), place: n.place };
    if (events.length) { renderStats(); drawMap(); }
  });
  $("#fbSort").addEventListener("change", () => { shown = PAGE; renderList(); });
  $("#fbMore").addEventListener("click", (ev) => { if (ev.target.closest("button")) { shown += PAGE; renderList(); } });
  $("#fbMap").addEventListener("pointermove", tip);
  $("#fbMap").addEventListener("pointerdown", tip);
  $("#fbMap").addEventListener("pointerleave", () => { $("#fbTip").hidden = true; });
  let rsz; window.addEventListener("resize", () => { clearTimeout(rsz); rsz = setTimeout(() => events.length && drawMap(), 150); });

  init();
})();
