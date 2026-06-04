/* Solar System Weather — live reporting on the Sun plus space-weather and
   near-Earth-object alerts. All data is pulled client-side from key-free,
   CORS-friendly public services:
     • NOAA SWPC  — scales, solar wind, X-ray flares, Kp, regions, F10.7, alerts
     • NASA SDO   — latest full-disk solar imagery
     • NASA/JPL CNEOS — close-approach data (via same-origin /api/neo proxy)
   Each section renders independently (allSettled) so one outage can't blank
   the page. Auto-refreshes every 5 minutes. */
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SWPC = "https://services.swpc.noaa.gov";
  const REFRESH_MS = 5 * 60 * 1000;

  async function getJSON(url) {
    const r = await fetch(url, { cache: "no-store" });
    if (!r.ok) throw new Error(`${r.status} ${url}`);
    return r.json();
  }

  function relTime(date) {
    const ms = Date.now() - date.getTime();
    if (!Number.isFinite(ms)) return "";
    const m = Math.round(ms / 60000);
    if (m < 1) return "just now";
    if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h} hr ago`;
    return `${Math.round(h / 24)} d ago`;
  }
  // NOAA timestamps are UTC but often lack a "Z"; coerce so JS parses as UTC.
  const utc = (s) => new Date(String(s).replace(" ", "T").replace(/Z?$/, "Z"));

  /* ───────────────────────── NOAA scales (R/S/G) ───────────────────────── */
  const SCALE_META = {
    R: { name: "Radio Blackouts", blurb: "HF radio & GPS degradation from solar flares." },
    S: { name: "Solar Radiation", blurb: "Energetic-particle storms affecting satellites & polar flights." },
    G: { name: "Geomagnetic", blurb: "Geomagnetic storms — power grids, satellites & aurora." },
  };
  const lvlWord = ["none", "minor", "moderate", "strong", "severe", "extreme"];

  function scaleCard(key, node) {
    const n = node && node.Scale != null ? parseInt(node.Scale, 10) : 0;
    const lvl = Number.isFinite(n) ? n : 0;
    const text = (node && node.Text) || lvlWord[lvl] || "none";
    return `
      <div class="sw-scale lvl-${lvl}">
        <div class="k">${esc(key)} · ${esc(SCALE_META[key].name)}</div>
        <div class="lvl">${esc(key)}<b>${lvl}</b></div>
        <div class="txt">${esc(text)}</div>
        <div class="desc">${esc(SCALE_META[key].blurb)}</div>
      </div>`;
  }

  async function loadScales() {
    const host = $("#swScales");
    try {
      const data = await getJSON(`${SWPC}/products/noaa-scales.json`);
      const now = data["0"] || {};
      host.innerHTML = ["R", "S", "G"].map((k) => scaleCard(k, now[k])).join("");
      // 3-day forecast strip
      const fc = $("#swForecast");
      const days = ["1", "2", "3"].map((d) => data[d]).filter(Boolean);
      if (days.length) {
        fc.innerHTML = days.map((d) => {
          const label = d.DateStamp ? utc(d.DateStamp).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }) : "—";
          const pill = (k) => {
            const s = d[k] && d[k].Scale != null ? parseInt(d[k].Scale, 10) : 0;
            const lvl = Number.isFinite(s) ? s : 0;
            return `<span class="pill lvl-${lvl}" style="background:rgba(255,255,255,.04);color:var(--lvl);border:1px solid var(--lvl)">${k}${lvl}</span>`;
          };
          return `<div class="sw-fc-day"><div class="d">${esc(label)}</div><div class="sw-fc-rsg">${pill("R")}${pill("S")}${pill("G")}</div></div>`;
        }).join("");
      } else {
        fc.innerHTML = `<div class="sw-err">Forecast unavailable right now.</div>`;
      }
    } catch (e) {
      host.innerHTML = `<div class="sw-err">Current-conditions feed is unavailable right now.</div>`;
      $("#swForecast").innerHTML = "";
    }
  }

  /* ───────────────────────── Sun imagery (SDO) ───────────────────────── */
  const WAVES = [
    { id: "0193", name: "Corona", tag: "193 Å", cap: "SDO/AIA 193 Å — the million-degree corona; bright active regions, dark coronal holes." },
    { id: "0304", name: "Chromosphere", tag: "304 Å", cap: "SDO/AIA 304 Å — cooler plasma of the chromosphere; prominences and filaments." },
    { id: "0171", name: "Coronal loops", tag: "171 Å", cap: "SDO/AIA 171 Å — quiet-corona magnetic loops at ~600,000 K." },
    { id: "0211", name: "Active regions", tag: "211 Å", cap: "SDO/AIA 211 Å — hotter active-region plasma at ~2 million K." },
    { id: "HMIIC", name: "Sunspots", tag: "Visible", cap: "SDO/HMI continuum — visible-light surface; dark sunspots mark strong magnetic fields." },
    { id: "HMIB", name: "Magnetogram", tag: "Magnetic", cap: "SDO/HMI magnetogram — surface magnetic polarity (black = negative, white = positive)." },
  ];
  let wave = WAVES[0];

  function renderSun() {
    $("#swWaveTabs").innerHTML = WAVES.map((w) =>
      `<button class="sw-wave ${w.id === wave.id ? "active" : ""}" data-w="${w.id}" type="button"><span class="sw-wave-name">${esc(w.name)}</span><span class="sw-wave-tag">${esc(w.tag)}</span></button>`).join("");
    const frame = $("#swSunFrame");
    frame.innerHTML = `<div class="sw-img-load">Loading…</div>`;
    const img = new Image();
    img.alt = wave.cap;
    img.onload = () => { frame.innerHTML = ""; frame.appendChild(img); };
    img.onerror = () => { frame.innerHTML = `<div class="sw-img-load">Image unavailable.</div>`; };
    img.src = `https://sdo.gsfc.nasa.gov/assets/img/latest/latest_512_${wave.id}.jpg?t=${Date.now()}`;
    $("#swSunCap").textContent = wave.cap;
    $("#swWaveTabs").querySelectorAll(".sw-wave").forEach((b) =>
      b.addEventListener("click", () => { wave = WAVES.find((w) => w.id === b.dataset.w) || WAVES[0]; renderSun(); }));
  }

  /* ───────────────── Solar activity readouts (multiple feeds) ───────────────── */
  function flareTone(cls) {
    const c = (cls || "").charAt(0).toUpperCase();
    if (c === "X") return "hot";
    if (c === "M") return "warn";
    return "calm";
  }

  async function loadSun() {
    renderSun();
    const host = $("#swSunStats");
    const stat = (cls, k, v, unit, s) =>
      `<div class="sw-stat ${cls || ""}"><div class="k">${k}</div><div class="v">${v}${unit ? `<small> ${unit}</small>` : ""}</div><div class="s">${s || ""}</div></div>`;

    const cells = [];

    const [xray, plasma, mag, kp, regions, f107, protons, electrons] = await Promise.allSettled([
      getJSON(`${SWPC}/json/goes/primary/xray-flares-latest.json`),
      getJSON(`${SWPC}/products/solar-wind/plasma-1-day.json`),
      getJSON(`${SWPC}/products/solar-wind/mag-1-day.json`),
      getJSON(`${SWPC}/products/noaa-planetary-k-index.json`),
      getJSON(`${SWPC}/json/solar_regions.json`),
      getJSON(`${SWPC}/products/10cm-flux-30-day.json`),
      getJSON(`${SWPC}/json/goes/primary/integral-protons-1-day.json`),
      getJSON(`${SWPC}/json/goes/primary/integral-electrons-1-day.json`),
    ]);

    // X-ray flux / flare class
    if (xray.status === "fulfilled" && xray.value[0]) {
      const f = xray.value[0];
      cells.push(stat(flareTone(f.current_class), "☀️ X-ray flux", esc(f.current_class || "—"), "", `Latest flare peaked ${esc(f.max_class || "—")}`));
    }
    // Solar wind speed + density
    if (plasma.status === "fulfilled" && Array.isArray(plasma.value)) {
      const rows = plasma.value;
      const last = rows[rows.length - 1];
      if (last) {
        const speed = Math.round(parseFloat(last[2]));
        const dens = parseFloat(last[1]).toFixed(1);
        const tone = speed >= 600 ? "warn" : speed >= 500 ? "" : "calm";
        cells.push(stat(tone, "💨 Solar wind", esc(speed), "km/s", `Density ${esc(dens)} p/cm³`));
      }
    }
    // IMF Bz
    if (mag.status === "fulfilled" && Array.isArray(mag.value)) {
      const rows = mag.value;
      const last = rows[rows.length - 1];
      if (last) {
        const bz = parseFloat(last[3]);
        const bt = parseFloat(last[6]);
        const tone = bz <= -10 ? "warn" : bz <= -5 ? "" : "calm";
        cells.push(stat(tone, "🧲 IMF Bz", `${bz > 0 ? "+" : ""}${esc(bz.toFixed(1))}`, "nT", `Total field ${esc(bt.toFixed(1))} nT · ${bz < 0 ? "southward (geoeffective)" : "northward"}`));
      }
    }
    // Kp index (also drives aurora panel)
    let kpVal = null;
    if (kp.status === "fulfilled" && Array.isArray(kp.value) && kp.value.length > 1) {
      const last = kp.value[kp.value.length - 1];
      kpVal = parseFloat(last.Kp);
      const tone = kpVal >= 5 ? "warn" : kpVal >= 4 ? "" : "calm";
      cells.push(stat(tone, "🌐 Kp index", esc(kpVal.toFixed(2)), "", kpVal >= 5 ? "Geomagnetic storm" : "Geomagnetic activity"));
    }
    // Sunspot regions
    if (regions.status === "fulfilled" && Array.isArray(regions.value) && regions.value.length) {
      const latest = regions.value.reduce((a, b) => (a.observed_date >= b.observed_date ? a : b)).observed_date;
      const today = regions.value.filter((r) => r.observed_date === latest);
      const spots = today.reduce((sum, r) => sum + (parseInt(r.number_spots, 10) || 0), 0);
      cells.push(stat("", "🔆 Active regions", esc(today.length), "", `${esc(spots)} sunspots · ${esc(latest)}`));
    }
    // F10.7 radio flux
    if (f107.status === "fulfilled" && Array.isArray(f107.value) && f107.value.length) {
      const last = f107.value[f107.value.length - 1];
      cells.push(stat("", "📻 F10.7 flux", esc(Math.round(last.flux)), "sfu", "10.7 cm solar radio flux"));
    }
    // Proton flux (≥10 MeV) — the S (radiation-storm) driver
    if (protons.status === "fulfilled" && Array.isArray(protons.value)) {
      const p10 = protons.value.filter((r) => r.energy === ">=10 MeV");
      const last = p10[p10.length - 1];
      if (last && Number.isFinite(+last.flux)) {
        const f = +last.flux;
        const tone = f >= 100 ? "hot" : f >= 10 ? "warn" : "calm";
        const disp = f >= 10 ? Math.round(f).toLocaleString() : f >= 1 ? f.toFixed(1) : f.toFixed(2);
        cells.push(stat(tone, "☢️ Proton flux", esc(disp), "pfu", f >= 10 ? "Radiation storm (S1+) threshold reached" : "≥10 MeV protons · below storm level"));
      }
    }
    // Electron flux (≥2 MeV) — satellite-charging environment
    if (electrons.status === "fulfilled" && Array.isArray(electrons.value) && electrons.value.length) {
      const last = electrons.value[electrons.value.length - 1];
      if (last && Number.isFinite(+last.flux)) {
        const f = +last.flux;
        const tone = f >= 1000 ? "warn" : "calm";
        cells.push(stat(tone, "⚡ Electron flux", esc(Math.round(f).toLocaleString()), "e/cm²·s", f >= 1000 ? "Elevated — satellite-charging risk" : "≥2 MeV electrons · nominal"));
      }
    }

    host.innerHTML = cells.length ? cells.join("") : `<div class="sw-err">Solar telemetry is unavailable right now.</div>`;
    renderFlareWatch(regions.status === "fulfilled" ? regions.value : null);
    loadAurora(kpVal);
    $("#swSunMeta").textContent = "live · SDO + NOAA SWPC";
  }

  /* ──────────── Active-region & flare watch (solar-disk map) ──────────── */
  // Forecast-class colour tiers (0 quiet → 3 X-risk), driven by NOAA flare probabilities.
  const FR_TIERS = [
    { cls: "q", col: "#38bdf8", name: "Quiet" },
    { cls: "c", col: "#fbbf24", name: "C-class likely" },
    { cls: "m", col: "#fb923c", name: "M-class likely" },
    { cls: "x", col: "#f87171", name: "X-class possible" },
  ];
  const frTier = (r) => {
    const x = +r.x_flare_probability || 0, m = +r.m_flare_probability || 0, c = +r.c_flare_probability || 0;
    if (x >= 10) return 3;
    if (m >= 30) return 2;
    if (c >= 50) return 1;
    return 0;
  };

  let flareView = "disk"; // "disk" | "plane" — remembered across auto-refreshes
  const angDist = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  // Low-precision heliocentric ecliptic longitudes of the inner planets — schematic only.
  function innerPlanets(date) {
    const d = date.getTime() / 86400000 + 2440587.5 - 2451545.0; // days since J2000.0
    const E = [
      { name: "Mercury", L: 252.25084, n: 4.09233445, e: 0.20563, w: 77.4561, col: "#b9b0a3", rr: 0.30 },
      { name: "Venus", L: 181.97973, n: 1.60213034, e: 0.00677, w: 131.5637, col: "#e6c887", rr: 0.52 },
      { name: "Earth", L: 100.46435, n: 0.98560912, e: 0.01671, w: 102.9373, col: "#5aa0ff", rr: 0.72 },
      { name: "Mars", L: 355.45332, n: 0.52403840, e: 0.09340, w: 336.0602, col: "#e07a4f", rr: 0.95 },
    ];
    return E.map((p) => {
      const L = ((p.L + p.n * d) % 360 + 360) % 360;
      const M = (L - p.w) * Math.PI / 180;
      const C = (2 * p.e - p.e ** 3 / 4) * Math.sin(M) + 1.25 * p.e * p.e * Math.sin(2 * M);
      const lon = (((L + C * 180 / Math.PI) % 360) + 360) % 360;
      return { name: p.name, lon, col: p.col, rr: p.rr };
    });
  }

  function renderFlareWatch(regionsData) {
    const host = $("#swFlares");
    if (!host) return;
    if (!Array.isArray(regionsData) || !regionsData.length) {
      host.innerHTML = `<div class="sw-err">Active-region data is unavailable right now.</div>`;
      return;
    }
    const latestDate = regionsData.reduce((a, b) => (a.observed_date >= b.observed_date ? a : b)).observed_date;
    const regs = regionsData.filter((r) => r.observed_date === latestDate && r.region &&
      Number.isFinite(+r.latitude) && Number.isFinite(+r.longitude) && Math.abs(+r.longitude) <= 90);
    if (!regs.length) {
      host.innerHTML = `<div class="sw-frwrap"><div class="sw-err">No numbered active regions are currently facing Earth — a quiet solar disk.</div></div>`;
      return;
    }

    const S = 280, C = S / 2, R = C - 16;
    const proj = (lat, lon) => {
      const la = lat * Math.PI / 180, lo = lon * Math.PI / 180;
      // Orthographic; heliographic West (negative longitude here) plots to the right limb.
      return [C - R * Math.cos(la) * Math.sin(lo), C - R * Math.sin(la)];
    };
    const flaring = (r) => (+r.x_xray_events || 0) > 0 || (+r.m_xray_events || 0) > 0;

    const markers = regs.map((r) => {
      const [x, y] = proj(+r.latitude, +r.longitude);
      const t = frTier(r);
      const rad = 5 + Math.min(7, (+r.number_spots || 0) / 6);
      return `<g class="sw-frmark${flaring(r) ? " flaring" : ""}">
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(1)}" fill="${FR_TIERS[t].col}"><title>AR ${esc(r.region)} · ${esc(r.location || "")} · C/M/X ${esc(r.c_flare_probability || 0)}/${esc(r.m_flare_probability || 0)}/${esc(r.x_flare_probability || 0)}%</title></circle>
        <text x="${x.toFixed(1)}" y="${(y - rad - 3).toFixed(1)}" class="sw-frnum">${esc(r.region)}</text>
      </g>`;
    }).join("");

    const svg = `<svg viewBox="0 0 ${S} ${S}" class="sw-frsvg" role="img" aria-label="Solar disk with active regions">
      <defs><radialGradient id="swSunDisk" cx="48%" cy="42%" r="68%">
        <stop offset="0%" stop-color="#4a3414"/><stop offset="68%" stop-color="#1c1207"/><stop offset="100%" stop-color="#0b0a10"/>
      </radialGradient></defs>
      <circle cx="${C}" cy="${C}" r="${R}" fill="url(#swSunDisk)" stroke="#ff9d2f" stroke-width="1.4" opacity="0.92"/>
      <line x1="${C - R}" y1="${C}" x2="${C + R}" y2="${C}" class="sw-frgrid"/>
      <line x1="${C}" y1="${C - R}" x2="${C}" y2="${C + R}" class="sw-frgrid"/>
      <text x="${C}" y="13" class="sw-frcard">N</text>
      <text x="${C}" y="${S - 4}" class="sw-frcard">S</text>
      <text x="9" y="${C + 4}" class="sw-frcard">E</text>
      <text x="${S - 9}" y="${C + 4}" class="sw-frcard">W</text>
      ${markers}
    </svg>`;

    const sum = (k) => regs.reduce((a, r) => a + (+r[k] || 0), 0);
    const c24 = sum("c_xray_events"), m24 = sum("m_xray_events"), x24 = sum("x_xray_events");

    const chips = regs.slice().sort((a, b) => frTier(b) - frTier(a) || (+b.number_spots || 0) - (+a.number_spots || 0))
      .map((r) => {
        const t = frTier(r);
        const ev = [];
        if (+r.x_xray_events) ev.push(`${r.x_xray_events}×X`);
        if (+r.m_xray_events) ev.push(`${r.m_xray_events}×M`);
        if (+r.c_xray_events) ev.push(`${r.c_xray_events}×C`);
        const meta = [r.mag_class ? esc(r.mag_class) : "", (+r.number_spots ? `${r.number_spots} spots` : "")].filter(Boolean).join(" · ");
        return `<div class="sw-frchip tier-${FR_TIERS[t].cls}${flaring(r) ? " flaring" : ""}">
          <div class="sw-frchip-head"><span class="sw-frdot" style="background:${FR_TIERS[t].col}"></span><b>AR ${esc(r.region)}</b><span class="sw-frloc">${esc(r.location || "")}</span>${flaring(r) ? `<span class="sw-frflag">flaring</span>` : ""}</div>
          <div class="sw-frprob">Flare odds — C ${esc(r.c_flare_probability || 0)}% · M ${esc(r.m_flare_probability || 0)}% · X ${esc(r.x_flare_probability || 0)}%</div>
          ${(meta || ev.length) ? `<div class="sw-frmeta">${meta}${ev.length ? `${meta ? " · " : ""}24 h: ${ev.join(", ")}` : ""}</div>` : ""}
        </div>`;
      }).join("");

    const legend = FR_TIERS.map((t) => `<span class="sw-frleg"><span class="sw-frdot" style="background:${t.col}"></span>${t.name}</span>`).join("");

    // ---- Solar-plane (top-down) view: planet positions + active-region facing cones ----
    const planets = innerPlanets(new Date());
    const earth = planets.find((p) => p.name === "Earth");
    const lambdaE = earth ? earth.lon : 0;
    const PS = 280, pc = PS / 2, Rmax = pc - 20;
    const wedge = (a0, a1, fill, op) => {
      const x0 = pc + Rmax * Math.cos(a0 * Math.PI / 180), y0 = pc - Rmax * Math.sin(a0 * Math.PI / 180);
      const x1 = pc + Rmax * Math.cos(a1 * Math.PI / 180), y1 = pc - Rmax * Math.sin(a1 * Math.PI / 180);
      return `<path d="M ${pc} ${pc} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${Rmax} ${Rmax} 0 0 0 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${fill}" opacity="${op}"/>`;
    };
    const earthInLine = [];
    const cones = regs.filter((r) => frTier(r) >= 1).map((r) => {
      const t = frTier(r);
      // Where this region currently faces: the sub-Earth meridian (CMD 0) aims at Earth;
      // West regions (negative longitude here) are rotated ahead in the prograde direction.
      const psi = (((lambdaE - (+r.longitude)) % 360) + 360) % 360;
      const half = t >= 3 ? 38 : t >= 2 ? 28 : 18;
      if (angDist(psi, lambdaE) <= half) earthInLine.push(r.region);
      return wedge(psi - half, psi + half, FR_TIERS[t].col, t >= 2 ? 0.24 : 0.15);
    }).join("");
    const rings = planets.map((p) => `<circle cx="${pc}" cy="${pc}" r="${(p.rr * Rmax).toFixed(1)}" class="sw-pl-ring"/>`).join("");
    const dots = planets.map((p) => {
      const a = p.lon * Math.PI / 180;
      const x = pc + p.rr * Rmax * Math.cos(a), y = pc - p.rr * Rmax * Math.sin(a);
      const isE = p.name === "Earth";
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isE ? 5 : 4}" fill="${p.col}" stroke="rgba(0,0,0,.55)" stroke-width="1"/>
        <text x="${x.toFixed(1)}" y="${(y - 8).toFixed(1)}" class="sw-pl-lbl${isE ? " earth" : ""}">${esc(p.name)}</text>`;
    }).join("");
    const planeSvg = `<svg viewBox="0 0 ${PS} ${PS}" class="sw-frsvg" role="img" aria-label="Top-down solar system plane with flare directions">
      ${cones}${rings}
      <circle cx="${pc}" cy="${pc}" r="8" fill="#ffb02e"/>
      <circle cx="${pc}" cy="${pc}" r="8" fill="none" stroke="#ff7a18" stroke-width="2" opacity="0.6"/>
      ${dots}
    </svg>`;

    const diskNote = `Numbered NOAA active regions plotted at their position on the visible solar disk (N up, E left). Colour shows the strongest flare class each region is forecast to produce; a pulsing ring marks regions that have already flared in the last 24 hours.`;
    const planeNote = `Top-down schematic of the inner solar system. Wedges show the direction each flare-prone region currently faces — roughly where a coronal mass ejection or particle storm would be aimed. A flare's light reaches every sunlit planet at once; the plasma is what's directional, so planets inside a wedge sit in that firing line.${earthInLine.length ? ` <strong>⚠ Earth is roughly aligned with AR ${esc(earthInLine.join(", "))} — watch for Earth-directed eruptions.</strong>` : ""}`;

    const view = (name, body) => `<div class="sw-frview${flareView === name ? "" : " hidden"}" data-view="${name}">${body}</div>`;

    host.innerHTML = `
      <div class="sw-frhead">
        <h3>Active regions &amp; flare watch</h3>
        <div class="sw-frtoggle" role="tablist" aria-label="Flare-watch view">
          <button type="button" data-fv="disk" class="${flareView === "disk" ? "active" : ""}">Solar disk</button>
          <button type="button" data-fv="plane" class="${flareView === "plane" ? "active" : ""}">Solar plane</button>
        </div>
        <span class="sw-frsum">${regs.length} region${regs.length === 1 ? "" : "s"} · 24 h flares: ${c24} C · ${m24} M · ${x24} X</span>
      </div>
      <div class="sw-frbody">
        <div class="sw-frdisk">
          ${view("disk", `${svg}<div class="sw-frlegend">${legend}</div>`)}
          ${view("plane", `${planeSvg}<div class="sw-frlegend">${legend}</div>`)}
        </div>
        <div class="sw-frlist">${chips}</div>
      </div>
      ${view("disk", `<div class="sw-frnote">${diskNote}</div>`)}
      ${view("plane", `<div class="sw-frnote">${planeNote}</div>`)}`;

    host.querySelectorAll(".sw-frtoggle button").forEach((b) => b.addEventListener("click", () => {
      flareView = b.dataset.fv;
      host.querySelectorAll(".sw-frtoggle button").forEach((x) => x.classList.toggle("active", x === b));
      host.querySelectorAll(".sw-frview").forEach((v) => v.classList.toggle("hidden", v.dataset.view !== flareView));
    }));
  }

  /* ───────────────────────── Aurora outlook ───────────────────────── */
  function loadAurora(kp) {
    const host = $("#swAurora");
    if (kp == null || !Number.isFinite(kp)) { host.innerHTML = `<div class="sw-err">Aurora outlook unavailable right now.</div>`; return; }
    const k = Math.round(kp);
    // Kp → rough viewing latitude + headline. (Equatorward visibility boundary.)
    const TABLE = [
      { kp: 0, lvl: 0, lat: "~66°", head: "Quiet", txt: "Aurora confined to the polar caps — high Arctic/Antarctic latitudes only." },
      { kp: 3, lvl: 0, lat: "~60°", head: "Unsettled", txt: "Aurora active over far-northern latitudes (northern Scandinavia, central Canada/Alaska)." },
      { kp: 4, lvl: 1, lat: "~56°", head: "Active", txt: "Aurora may be visible low on the northern horizon from the northern U.S. border and southern Canada." },
      { kp: 5, lvl: 1, lat: "~52°", head: "G1 minor storm", txt: "Aurora possible across the northern tier of U.S. states and much of the UK." },
      { kp: 6, lvl: 2, lat: "~48°", head: "G2 moderate storm", txt: "Aurora may reach the northern U.S., the UK and northern Europe." },
      { kp: 7, lvl: 3, lat: "~45°", head: "G3 strong storm", txt: "Aurora possible into the central U.S. and central Europe — get away from city lights." },
      { kp: 8, lvl: 4, lat: "~42°", head: "G4 severe storm", txt: "Widespread aurora possible into the mid-latitude U.S. and southern Europe." },
      { kp: 9, lvl: 5, lat: "≤40°", head: "G5 extreme storm", txt: "Rare extreme storm — aurora possible deep into mid-latitudes. Look up!" },
    ];
    const row = TABLE.reduce((acc, r) => (k >= r.kp ? r : acc), TABLE[0]);
    host.innerHTML = `
      <div class="kp-dial lvl-${row.lvl}"><b>${k}</b><span>Kp</span></div>
      <div class="aur-text">
        <h3>${esc(row.head)} · visible to ${esc(row.lat)} geomagnetic latitude</h3>
        <p>${esc(row.txt)} Best viewing is within an hour or two of local midnight under clear, dark skies.
        Check the live <a href="https://www.swpc.noaa.gov/products/aurora-30-minute-forecast" target="_blank" rel="noopener" style="color:var(--accent-2)">NOAA aurora forecast</a> before heading out.</p>
      </div>`;
  }

  /* ───────────────────────── Near-Earth objects ───────────────────────── */
  const AU_KM = 149597870.7, AU_LD = 389.17;
  function estDiameter(h) { // crude estimate, albedo 0.14, in metres
    const H = parseFloat(h);
    if (!Number.isFinite(H)) return null;
    return (1329 / Math.sqrt(0.14)) * Math.pow(10, -0.2 * H) * 1000;
  }
  function sizeStr(m) {
    if (m == null) return "—";
    if (m >= 1000) return `~${(m / 1000).toFixed(1)} km`;
    return `~${Math.round(m / 5) * 5} m`;
  }
  function neoDate(cd) {
    const d = new Date(cd + " UTC");
    return Number.isFinite(d.getTime())
      ? d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC"
      : esc(cd);
  }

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

  // ---- map zoom/pan (persisted across the 5-min auto-refresh) ----
  let neoView = null; // {x,y,w,h} viewBox; null = full frame
  const NEO_VB = 360;
  const clampVB = (v) => {
    v.w = Math.min(NEO_VB, v.w); v.h = v.w;
    v.x = Math.min(NEO_VB - v.w, Math.max(0, v.x));
    v.y = Math.min(NEO_VB - v.h, Math.max(0, v.y));
    return v;
  };
  const applyVB = (svg) => { const v = neoView || { x: 0, y: 0, w: NEO_VB, h: NEO_VB }; svg.setAttribute("viewBox", `${v.x.toFixed(2)} ${v.y.toFixed(2)} ${v.w.toFixed(2)} ${v.h.toFixed(2)}`); };
  const neoZoomBy = (factor, ax, ay) => {
    const v = neoView || { x: 0, y: 0, w: NEO_VB, h: NEO_VB };
    const cx = ax != null ? ax : v.x + v.w / 2, cy = ay != null ? ay : v.y + v.h / 2;
    const nw = Math.min(NEO_VB, Math.max(NEO_VB / 14, v.w * factor));
    neoView = clampVB({ x: cx - (cx - v.x) * (nw / v.w), y: cy - (cy - v.y) * (nw / v.h), w: nw, h: nw });
  };
  function attachNeoZoom(svg) {
    applyVB(svg);
    svg.addEventListener("wheel", (e) => {
      e.preventDefault();
      const v = neoView || { x: 0, y: 0, w: NEO_VB, h: NEO_VB };
      const rect = svg.getBoundingClientRect();
      neoZoomBy(e.deltaY < 0 ? 0.85 : 1 / 0.85, v.x + (e.clientX - rect.left) / rect.width * v.w, v.y + (e.clientY - rect.top) / rect.height * v.h);
      applyVB(svg);
    }, { passive: false });
    let drag = false, lx = 0, ly = 0;
    svg.addEventListener("pointerdown", (e) => { drag = true; lx = e.clientX; ly = e.clientY; svg.setPointerCapture(e.pointerId); svg.classList.add("grabbing"); });
    svg.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const v = neoView || { x: 0, y: 0, w: NEO_VB, h: NEO_VB };
      const rect = svg.getBoundingClientRect();
      neoView = clampVB({ x: v.x - (e.clientX - lx) / rect.width * v.w, y: v.y - (e.clientY - ly) / rect.height * v.h, w: v.w, h: v.h });
      lx = e.clientX; ly = e.clientY; applyVB(svg);
    });
    const end = () => { drag = false; svg.classList.remove("grabbing"); };
    svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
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

    const S = 360, c = S / 2, R = c - 18, sc = R / maxAU;
    const px = (x) => c + x * sc, py = (y) => c - y * sc;

    const shownPlanets = PLANET_REF.filter((p) => p.a <= maxAU + 0.05);
    const rings = shownPlanets.map((p) => `<circle cx="${c}" cy="${c}" r="${(p.a * sc).toFixed(1)}" class="sw-pl-ring"/>`).join("");
    const planetDots = shownPlanets.map((p) => {
      const lon = (lonByName[p.name] || 0) * Math.PI / 180;
      const x = px(p.a * Math.cos(lon)), y = py(p.a * Math.sin(lon)), isE = p.name === "Earth";
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isE ? 4.5 : 3.5}" fill="${p.col}" stroke="rgba(0,0,0,.55)"/>
        <text x="${x.toFixed(1)}" y="${(y - 7).toFixed(1)}" class="sw-pl-lbl${isE ? " earth" : ""}">${esc(p.name)}</text>`;
    }).join("");

    const tip = [], orbits = [], marks = [];
    objs.forEach((o, i) => {
      const pts = orbitPoints(o.el).map(([x, y]) => `${px(x).toFixed(1)},${py(y).toFixed(1)}`).join(" ");
      const pos = helioXYZ(o.el, jd);
      const curAU = Math.hypot(pos[0] - earth[0], pos[1] - earth[1], pos[2] - earth[2]);
      const near = o.dist * AU_LD < 5;
      orbits.push(`<polyline points="${pts}" class="sw-neo-orbit${near ? " near" : ""}"/>`);
      marks.push(`<circle cx="${px(pos[0]).toFixed(1)}" cy="${py(pos[1]).toFixed(1)}" r="4.5" class="sw-neo-dot${near ? " near" : ""}" data-i="${i}"/>`);
      tip[i] = {
        name: o.el.name || o.des, cd: neoDate(o.cd),
        missLD: (o.dist * AU_LD).toFixed(1), missKm: (o.dist * AU_KM / 1e6).toFixed(2),
        curLD: (curAU * AU_LD).toFixed(1), curAU: curAU.toFixed(4),
        v: Math.round(o.v).toLocaleString(), size: sizeStr(estDiameter(o.h)),
      };
    });

    host.innerHTML = `
      <svg viewBox="0 0 ${S} ${S}" class="sw-neo-svg" role="img" aria-label="Top-down map of near-Earth asteroid orbits">
        ${rings}${orbits.join("")}
        <circle cx="${c}" cy="${c}" r="7" fill="#ffb02e"/>
        <circle cx="${c}" cy="${c}" r="7" fill="none" stroke="#ff7a18" stroke-width="2" opacity="0.6"/>
        ${planetDots}${marks.join("")}
      </svg>
      <div class="sw-neo-zoom">
        <button type="button" data-z="in" aria-label="Zoom in">+</button>
        <button type="button" data-z="out" aria-label="Zoom out">−</button>
        <button type="button" data-z="reset" aria-label="Reset view">⌖</button>
      </div>
      <div class="sw-neo-tip" id="swNeoTip" hidden></div>
      <div class="sw-neo-maplegend">Top-down view, orbits to scale · ☉ Sun · rings = planet orbits · dots = current asteroid positions (orange = passing within 5 lunar distances). Scroll or use +/− to zoom, drag to pan; hover a dot for live distance &amp; closest approach.</div>`;

    const svg = host.querySelector("svg");
    attachNeoZoom(svg);
    host.querySelectorAll(".sw-neo-zoom button").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.z === "reset") neoView = null;
      else neoZoomBy(b.dataset.z === "in" ? 0.7 : 1 / 0.7);
      applyVB(svg);
    }));
    const tipEl = host.querySelector("#swNeoTip");
    host.querySelectorAll(".sw-neo-dot").forEach((dot) => {
      dot.addEventListener("mouseenter", () => {
        const t = tip[+dot.dataset.i];
        tipEl.innerHTML = `<b>${esc(t.name)}</b>
          <div class="r"><span>Current distance</span><span>${t.curLD} LD <small>(${t.curAU} AU)</small></span></div>
          <div class="r"><span>Closest approach</span><span>${esc(t.cd)}</span></div>
          <div class="r"><span>Miss distance</span><span>${t.missLD} LD <small>(${t.missKm} M km)</small></span></div>
          <div class="r"><span>Speed · size</span><span>${t.v} km/s · ${t.size}</span></div>`;
        tipEl.hidden = false;
      });
      dot.addEventListener("mousemove", (e) => {
        const rect = host.getBoundingClientRect();
        let x = e.clientX - rect.left + 14;
        x = Math.min(x, rect.width - tipEl.offsetWidth - 6);
        tipEl.style.left = Math.max(4, x) + "px";
        tipEl.style.top = (e.clientY - rect.top + 14) + "px";
      });
      dot.addEventListener("mouseleave", () => { tipEl.hidden = true; });
    });
  }

  async function loadNeo() {
    const host = $("#swNeo");
    const days = $("#swNeoRange") ? $("#swNeoRange").value : "7";
    host.innerHTML = `<div class="sw-err">Loading close approaches…</div>`;
    try {
      const data = await getJSON(`/api/neo?days=${encodeURIComponent(days)}&dist=0.05`);
      const F = Object.fromEntries((data.fields || []).map((f, i) => [f, i]));
      const cdTs = (cd) => { const d = new Date(cd + " UTC"); return Number.isFinite(d.getTime()) ? d.getTime() : Infinity; };
      const rows = (data.data || []).map((r) => ({
        des: r[F.des], cd: r[F.cd], dist: parseFloat(r[F.dist]),
        v: parseFloat(r[F.v_rel]), h: r[F.h],
      })).sort((a, b) => cdTs(a.cd) - cdTs(b.cd)); // soonest → latest

      if (!rows.length) {
        host.innerHTML = `<div class="sw-err">No catalogued asteroids pass within 0.05 AU (~19 lunar distances) of Earth in this window. Quiet skies.</div>`;
        renderNeoMap([]);
        return;
      }
      renderNeoMap(rows);
      host.innerHTML = `<div class="sw-neo-grid">${rows.map((o) => {
        const ld = o.dist * AU_LD;
        const km = o.dist * AU_KM;
        const near = ld < 5;
        return `
          <div class="sw-neo ${near ? "near" : ""}">
            <div class="sw-neo-head"><h3>${esc(o.des)}</h3>${near ? '<span class="pill tbd">Close</span>' : ""}<span class="sw-neo-when">${esc(neoDate(o.cd))}</span></div>
            <div class="sw-neo-line">
              <span class="big">${ld.toFixed(1)} LD</span>
              <span class="sub">${(km / 1e6).toFixed(2)} M km</span>
              <span>💨 ${Math.round(o.v).toLocaleString()} km/s</span>
              <span>⌀ ${sizeStr(estDiameter(o.h))}</span>
            </div>
          </div>`;
      }).join("")}</div>`;
    } catch (e) {
      host.innerHTML = `<div class="sw-err">Near-Earth object feed is unavailable. (The /api/neo proxy runs on the deployed site; it won't load from a local <code>file://</code> preview.)</div>`;
    }
  }

  /* ───────────────────────── SWPC alerts feed ───────────────────────── */
  function parseAlert(msg) {
    const lines = String(msg).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const head = lines.find((l) => /^(ALERT|WARNING|WATCH|SUMMARY|EXTENDED WARNING|CONTINUED (ALERT|WARNING)|CANCEL)\b/i.test(l)) || lines[0] || "Space weather message";
    let kind = "summary";
    if (/warning/i.test(head)) kind = "warning";
    else if (/watch/i.test(head)) kind = "watch";
    else if (/alert/i.test(head)) kind = "alert";
    const title = head.replace(/^(ALERT|WARNING|WATCH|SUMMARY|EXTENDED WARNING|CONTINUED ALERT|CONTINUED WARNING|CANCEL)\s*:?\s*/i, "");
    return { kind, title: title || head };
  }

  async function loadAlerts() {
    const host = $("#swAlerts");
    try {
      const data = await getJSON(`${SWPC}/products/alerts.json`);
      const seen = new Set();
      const items = [];
      for (const a of data) {
        const when = utc(a.issue_datetime);
        const { kind, title } = parseAlert(a.message);
        const dedup = kind + "|" + title;
        if (seen.has(dedup)) continue;
        seen.add(dedup);
        items.push({ kind, title, when });
        if (items.length >= 8) break;
      }
      host.innerHTML = items.length ? items.map((i) => `
        <div class="sw-alert">
          <span class="badge badge-${i.kind}">${esc(i.kind)}</span>
          <div class="a-body">
            <div class="a-title">${esc(i.title)}</div>
            <div class="a-time">${esc(i.when.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }))} · ${esc(relTime(i.when))}</div>
          </div>
        </div>`).join("") : `<div class="sw-err">No active space-weather alerts. All quiet.</div>`;
    } catch (e) {
      host.innerHTML = `<div class="sw-err">Alerts feed is unavailable right now.</div>`;
    }
  }

  /* ───────────────────────── orchestration ───────────────────────── */
  function stamp() {
    $("#swUpdated").innerHTML = `<span class="dot"></span>Updated ${esc(new Date().toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }))} · auto-refreshes every 5 min`;
  }

  function refreshAll() {
    loadScales();
    loadSun();      // also triggers aurora
    loadAlerts();
    loadNeo();
    stamp();
  }

  const rangeEl = $("#swNeoRange");
  if (rangeEl) rangeEl.addEventListener("change", loadNeo);

  refreshAll();
  setInterval(refreshAll, REFRESH_MS);
})();
