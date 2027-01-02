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
  const REFRESH_MS = 5 * 60 * 1000;     // live panels: scales, sun, cycle, alerts
  const NEO_MS = 60 * 60 * 1000;        // close approaches span 7 days and JPL updates them a few times a day — hourly is plenty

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
    R: {
      name: "Radio Blackouts",
      why: "Shortwave radio blackouts caused by X-rays from solar flares, graded R1 (minor) to R5 (extreme). The higher the grade, the more of the daylit side of Earth loses HF radio and low-frequency navigation, and the longer it takes to come back.",
    },
    S: {
      name: "Solar Radiation",
      why: "Storms of energetic particles arriving from the Sun, graded S1 to S5. These are a hazard to satellites and, at the higher grades, add to the radiation dose on flights over the poles.",
    },
    G: {
      name: "Geomagnetic",
      why: "Disturbances in Earth's magnetic field, graded G1 to G5. Higher grades mean more strain on power grids and satellite operations — and aurora visible much further from the poles than usual.",
    },
  };
  const lvlWord = ["none", "minor", "moderate", "strong", "severe", "extreme"];

  /* Plain-language answer to "what am I actually looking at?" for every number
     on this page. Every panel reads from here, so a term is explained the same
     way wherever it appears — and there's one place to correct it.

     Keyed by a slug of the tile label (emoji and case stripped), so adding a
     tile without a hint degrades to no disclosure rather than breaking. */
  const WHY = {
    "x-ray flux": "How much X-ray energy the Sun is putting out, graded A, B, C, M, then X — each letter ten times the one before. C-class is routine. M and X flares can black out shortwave radio on the daylit side of Earth, and are what drive the R scale above.",
    "solar wind": "The speed and density of charged particles streaming off the Sun. Faster, denser wind pushes harder on Earth's magnetic field, so a jump here often comes before a rise in Kp.",
    "imf bz": "The north–south tilt of the magnetic field carried by the solar wind. When it points south (a negative number) it links up with Earth's own field and lets energy pour in — the single best short-term hint that aurora is coming.",
    "kp index": "How disturbed Earth's magnetic field is, from 0 to 9, averaged over three hours. Around 5 counts as a geomagnetic storm; from about 6 or 7 the aurora can be seen well away from the poles.",
    "active regions": "Sunspot groups currently facing Earth. More regions — and more magnetically tangled ones — mean a better chance of flares over the next few days.",
    "f10.7 flux": "The Sun's radio brightness at a wavelength of 10.7 cm. It tracks overall solar activity, can be measured through cloud, and is used to model how much drag satellites will feel.",
    "proton flux": "Energetic protons arriving from the Sun. High levels are a radiation hazard for satellites and for crews on polar flights, and drive the S scale above.",
    "electron flux": "High-energy electrons in Earth's outer radiation belt. Sustained high levels can build up static charge deep inside satellites and damage their electronics.",
  };

  /* "☀️ X-ray flux" -> "x-ray flux" */
  const whyKey = (label) => String(label).replace(/[^\w\s.+-]/gu, "").trim().toLowerCase();

  const sLvl = (node) => { const n = node && node.Scale != null ? parseInt(node.Scale, 10) : 0; return Number.isFinite(n) ? n : 0; };

  // One compact card per scale: current level + that scale's own 3-day forecast pills.
  function scaleCard(key, now, days, dayLabels) {
    const lvl = sLvl(now[key]);
    const text = (now[key] && now[key].Text) || lvlWord[lvl] || "none";
    const pills = days.map((d, i) => {
      const s = sLvl(d[key]);
      return `<span class="sw-fcp lvl-${s}"><i>${esc(dayLabels[i])}</i>${esc(key)}${s}</span>`;
    }).join("");
    /* These three cards used to run ~230px tall each and were mostly empty
       space, pushing the live solar imagery — the reason most people open this
       page — below the fold. Now one line for the current level, one for the
       forecast, and the explanation behind a disclosure.

       The old `title` attribute did carry a blurb, but a native tooltip needs a
       mouse hover, so on a phone that text was simply unreachable. */
    return `
      <details class="sw-scale lvl-${lvl}">
        <summary>
          <div class="k">${esc(key)} · ${esc(SCALE_META[key].name)}</div>
          <div class="sw-scale-now"><span class="lvl">${esc(key)}<b>${lvl}</b></span><span class="txt">${esc(text)}</span></div>
          ${days.length ? `<div class="sw-scale-fc"><span class="sw-fc-lbl">3-day</span><div class="sw-fcp-row">${pills}</div></div>` : ""}
        </summary>
        <div class="sw-why">${esc(SCALE_META[key].why)}</div>
      </details>`;
  }

  async function loadScales() {
    const host = $("#swScales");
    try {
      const data = await getJSON(`${SWPC}/products/noaa-scales.json`);
      const now = data["0"] || {};
      window.SwExplain?.scales(now);   // the "What it means tonight" banner
      const days = ["1", "2", "3"].map((d) => data[d]).filter(Boolean);
      const dayLabels = days.map((d) => d.DateStamp ? utc(d.DateStamp).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }) : "—");
      host.innerHTML = ["R", "S", "G"].map((k) => scaleCard(k, now, days, dayLabels)).join("");
    } catch (e) {
      host.innerHTML = `<div class="sw-err">Current-conditions feed is unavailable right now.</div>`;
    }
  }

  /* ───────────────────────── Sun imagery (SDO) ───────────────────────── */
  const WAVES = [
    { id: "0193", src: 11, name: "Corona", tag: "193 Å", hv: "[SDO,AIA,193,1,100]", cap: "SDO/AIA 193 Å — the million-degree corona; bright active regions, dark coronal holes." },
    { id: "0304", src: 13, name: "Chromosphere", tag: "304 Å", hv: "[SDO,AIA,304,1,100]", cap: "SDO/AIA 304 Å — cooler plasma of the chromosphere; prominences and filaments." },
    { id: "0171", src: 10, name: "Coronal loops", tag: "171 Å", hv: "[SDO,AIA,171,1,100]", cap: "SDO/AIA 171 Å — quiet-corona magnetic loops at ~600,000 K." },
    { id: "0211", src: 12, name: "Active regions", tag: "211 Å", hv: "[SDO,AIA,211,1,100]", cap: "SDO/AIA 211 Å — hotter active-region plasma at ~2 million K." },
    { id: "HMIIC", src: 18, name: "Sunspots", tag: "Visible", hv: "[SDO,HMI,continuum,1,100]", cap: "SDO/HMI continuum — visible-light surface; dark sunspots mark strong magnetic fields." },
    { id: "HMIB", src: 19, name: "Magnetogram", tag: "Magnetic", hv: "[SDO,HMI,magnetogram,1,100]", cap: "SDO/HMI magnetogram — surface magnetic polarity (black = negative, white = positive)." },
  ];
  let wave = WAVES[0];

  // Recent-activity time-lapse via Helioviewer takeScreenshot. It answers any time with its closest
  // picture, however old, so the frames count back from its newest one (/api/sun-time). Same times for all, so
  // the URLs are shared/cacheable across loads. Built once per filter (heavy — N screenshots),
  // not on every 5-min refresh.
  const HV = "https://api.helioviewer.org/v2/takeScreenshot/";
  const TL_FRAMES = 16, TL_MS = 750, TL_SCALE = 5.5;
  let tlSeq = [], tlIdx = 0, tlTimer = null, tlPlaying = false, tlToken = 0;
  let imageryReady = false;

  const hvUrl = (w, date) => `${HV}?date=${date.toISOString().slice(0, 19)}Z&imageScale=${TL_SCALE}&layers=${encodeURIComponent(w.hv)}&x0=0&y0=0&width=512&height=512&display=true`;
  const frameLabel = (d) => d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }) + " UTC";
  const setTLTime = (t) => { const el = $("#swSunTime"); if (el) el.textContent = t; };
  const setPlayBtn = (on) => { const b = $("#swSunPlay"); if (b) { b.textContent = on ? "⏸ Pause" : "▶ Play"; b.classList.toggle("playing", on); } };

  function hourFrames(newest) {
    const out = [];
    for (let k = TL_FRAMES - 1; k >= 0; k--) out.push(new Date(newest - k * 3600000)); // oldest → newest
    return out;
  }
  // Said under the picture once the newest one is over 6 hours old.
  function ageNote(newest) {
    const h = Math.round((Date.now() - newest) / 3600000);
    return h > 6 ? ` These are the newest pictures we can get, and they're ${h < 48 ? `${h} hours` : `${Math.round(h / 24)} days`} old.` : "";
  }
  function showFrame(i) {
    const f = tlSeq[i]; if (!f) return;
    let img = $("#swTlImg");
    if (!img) { $("#swSunFrame").innerHTML = `<img id="swTlImg" alt="Recent solar activity">`; img = $("#swTlImg"); }
    img.src = f.url;
    setTLTime(`${frameLabel(f.date)}${tlPlaying ? "" : " · paused"}`);
  }
  function stopTL() { tlPlaying = false; setPlayBtn(false); if (tlTimer) { clearInterval(tlTimer); tlTimer = null; } }
  function startTL() {
    if (tlPlaying || tlSeq.length < 2) return;
    tlPlaying = true; setPlayBtn(true);
    tlTimer = setInterval(() => { tlIdx = (tlIdx + 1) % tlSeq.length; showFrame(tlIdx); }, TL_MS);
  }

  function renderStills(w) {
    const host = $("#swSunStills"); if (!host || !tlSeq.length) return;
    const pick = [0, Math.floor(tlSeq.length / 2), tlSeq.length - 1];
    host.innerHTML = pick.map((i) => {
      const f = tlSeq[i];
      return `<button type="button" class="sw-still" data-i="${i}" title="${esc(frameLabel(f.date))}"><img src="${esc(f.url)}" alt="" loading="lazy"><span>${esc(f.date.toLocaleTimeString("en-US", { hour: "numeric", timeZone: "UTC" }))}Z</span></button>`;
    }).join("");
    host.querySelectorAll(".sw-still").forEach((b) => b.addEventListener("click", () => { stopTL(); tlIdx = +b.dataset.i; showFrame(tlIdx); }));
  }

  async function buildTimelapse(w) {
    const token = ++tlToken;           // ignore late callbacks if the user switches filter / refreshes
    stopTL();
    $("#swSunCap").textContent = w.cap;
    $("#swWaveTabs").querySelectorAll(".sw-wave").forEach((b) => b.classList.toggle("active", b.dataset.w === w.id));
    tlSeq = [];
    if (!$("#swTlImg")) $("#swSunFrame").innerHTML = `<div class="sw-img-load">Building time-lapse…</div>`;
    setTLTime("Building time-lapse…");
    const newest = await getJSON(`/api/sun-time?id=${w.src}`).then((j) => Date.parse(j.newest)).catch(() => NaN);
    if (token !== tlToken) return;
    if (!newest) {   // without the real time we'd be guessing, so show nothing
      $("#swSunFrame").innerHTML = `<div class="sw-img-load">Sun pictures are unavailable right now.</div>`;
      $("#swSunStills").innerHTML = ""; setTLTime("");
      return;
    }
    $("#swSunCap").textContent = w.cap + ageNote(newest);
    tlSeq = hourFrames(newest).map((d) => ({ date: d, url: hvUrl(w, d) }));
    tlIdx = tlSeq.length - 1;
    let done = 0;
    setTLTime(`Building time-lapse… 0/${tlSeq.length}`);
    tlSeq.forEach((f) => {
      const im = new Image();
      im.onload = im.onerror = () => {
        if (token !== tlToken) return;
        done++;
        setTLTime(`Building time-lapse… ${done}/${tlSeq.length}`);
        if (done === tlSeq.length) { showFrame(tlSeq.length - 1); renderStills(w); startTL(); }
      };
      im.src = f.url;
    });
  }

  function renderSun() {
    if (imageryReady) return;          // built once; 5-min refreshes don't rebuild the heavy time-lapse
    imageryReady = true;
    $("#swWaveTabs").innerHTML = WAVES.map((w) =>
      `<button class="sw-wave ${w.id === wave.id ? "active" : ""}" data-w="${w.id}" type="button"><span class="sw-wave-name">${esc(w.name)}</span><span class="sw-wave-tag">${esc(w.tag)}</span></button>`).join("");
    $("#swWaveTabs").querySelectorAll(".sw-wave").forEach((b) =>
      b.addEventListener("click", () => { wave = WAVES.find((w) => w.id === b.dataset.w) || WAVES[0]; buildTimelapse(wave); }));
    const playBtn = $("#swSunPlay");
    if (playBtn) playBtn.addEventListener("click", () => (tlPlaying ? stopTL() : startTL()));
    buildTimelapse(wave);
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
    /* A tile with an explanation becomes a <details> so tapping it unfolds the
       "what is this?" text underneath. Native disclosure rather than a custom
       popover: it is keyboard-accessible and screen-reader-correct for free,
       needs no positioning logic, and behaves identically at 390px and 1350px.
       Tiles with no entry in WHY stay plain divs — nothing to open. */
    const stat = (cls, k, v, unit, s) => {
      const body = `<div class="k">${k}</div><div class="v">${v}${unit ? `<small> ${unit}</small>` : ""}</div><div class="s">${s || ""}</div>`;
      const why = WHY[whyKey(k)];
      if (!why) return `<div class="sw-stat ${cls || ""}">${body}</div>`;
      return `<details class="sw-stat has-why ${cls || ""}">
        <summary>${body}</summary>
        <div class="sw-why">${esc(why)}</div>
      </details>`;
    };

    const cells = [];

    const [xray, plasma, mag, kp, regions, f107, protons, electrons] = await Promise.allSettled([
      getJSON(`${SWPC}/json/goes/primary/xray-flares-latest.json`),
      // NOAA retired products/solar-wind/{plasma,mag}-1-day.json (404 since Nov 2026); the
      // page only ever used the latest reading, which these ~60-byte summaries give.
      getJSON(`${SWPC}/products/summary/solar-wind-speed.json`),
      getJSON(`${SWPC}/products/summary/solar-wind-mag-field.json`),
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
    // Solar wind speed (NOAA's summary has no density, so none is shown)
    if (plasma.status === "fulfilled" && Array.isArray(plasma.value) && plasma.value[0]) {
      const last = plasma.value[0];
      const speed = Math.round(parseFloat(last.proton_speed));
      if (Number.isFinite(speed)) {
        const tone = speed >= 600 ? "warn" : speed >= 500 ? "" : "calm";
        cells.push(stat(tone, "💨 Solar wind", esc((Math.round(speed * 2.236936) * 1000).toLocaleString("en-US")), "mph", `measured ${esc(relTime(utc(last.time_tag)))}`));
      }
    }
    // IMF Bz
    if (mag.status === "fulfilled" && Array.isArray(mag.value) && mag.value[0]) {
      const last = mag.value[0];
      if (last) {
        const bz = parseFloat(last.bz_gsm);
        const bt = parseFloat(last.bt);
        const tone = bz <= -10 ? "warn" : bz <= -5 ? "" : "calm";
        cells.push(stat(tone, "🧲 IMF Bz", `${bz > 0 ? "+" : ""}${esc(bz.toFixed(1))}`, "nT", `Total field ${esc(bt.toFixed(1))} nT · ${bz < 0 ? "southward (geoeffective)" : "northward"}`));
      }
    }
    // Kp index (also drives aurora panel)
    let kpVal = null;
    if (kp.status === "fulfilled" && Array.isArray(kp.value) && kp.value.length > 1) {
      const last = kp.value[kp.value.length - 1];
      kpVal = parseFloat(last.Kp);
      window.SwExplain?.kp(kpVal);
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
    try { renderFlareWatch(regions.status === "fulfilled" ? regions.value : null); }
    catch (e) { const f = $("#swFlares"); if (f) f.innerHTML = `<div class="sw-err">Flare watch is unavailable right now.</div>`; }
    loadAurora(kpVal);
    $("#swSunMeta").textContent = "readings live from NOAA SWPC · pictures NASA/SDO via Helioviewer";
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

  // Solar-disk horizontal rotation: spin the Sun about its polar axis so active regions can be
  // brought to disk-centre (un-foreshortened). diskRot persists across refresh; drag to rotate.
  let diskRot = 0;
  let diskState = null; // { scene, regs, C, R }
  function renderDiskScene() {
    if (!diskState) return;
    const { scene, regs, C, R } = diskState;
    const flaring = (r) => (+r.x_xray_events || 0) > 0 || (+r.m_xray_events || 0) > 0;
    const out = [];
    for (const r of regs) {
      const eff = ((+r.longitude + diskRot + 180) % 360 + 360) % 360 - 180; // longitude after spin
      if (Math.abs(eff) > 90) continue; // rotated onto the far side — hidden
      const la = (+r.latitude) * Math.PI / 180, lo = eff * Math.PI / 180;
      const x = C - R * Math.cos(la) * Math.sin(lo), y = C - R * Math.sin(la);
      const t = frTier(r), rad = 5 + Math.min(7, (+r.number_spots || 0) / 6);
      out.push(`<g class="sw-frmark${flaring(r) ? " flaring" : ""}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(1)}" fill="${FR_TIERS[t].col}"><title>AR ${esc(r.region)} · ${esc(r.location || "")} · C/M/X ${esc(r.c_flare_probability || 0)}/${esc(r.m_flare_probability || 0)}/${esc(r.x_flare_probability || 0)}%</title></circle><text x="${x.toFixed(1)}" y="${(y - rad - 3).toFixed(1)}" class="sw-frnum">${esc(r.region)}</text></g>`);
    }
    scene.innerHTML = out.join("");
  }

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
    const flaring = (r) => (+r.x_xray_events || 0) > 0 || (+r.m_xray_events || 0) > 0; // used by the chip list
    const svg = `<svg viewBox="0 0 ${S} ${S}" class="sw-frsvg sw-fr-disk" role="img" aria-label="Solar disk with active regions — drag to rotate">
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
      <g class="sw-disk-scene"></g>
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
        // The card opens a pop-up explaining the region (spaceweather-explain.js).
        const rec = { region: r.region, location: r.location, mag_class: r.mag_class, number_spots: r.number_spots,
          c_flare_probability: r.c_flare_probability, m_flare_probability: r.m_flare_probability, x_flare_probability: r.x_flare_probability,
          c_xray_events: r.c_xray_events, m_xray_events: r.m_xray_events, x_xray_events: r.x_xray_events };
        return `<div class="sw-frchip tier-${FR_TIERS[t].cls}${flaring(r) ? " flaring" : ""}" role="button" tabindex="0" data-ar="${esc(JSON.stringify(rec))}" aria-label="About active region ${esc(r.region)}">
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

    const diskNote = `Numbered NOAA active regions plotted at their position on the visible solar disk (N up, E left). Color shows the strongest flare class each region is forecast to produce; a pulsing ring marks regions that have already flared in the last 24 hours. <strong>Drag the disk left/right</strong> to spin the Sun and bring limb regions to center.`;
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
      <details class="sw-frwhy has-why">
        <summary><span class="k">What am I looking at?</span></summary>
        <div class="sw-why">
          <p><b>Active regions</b> are knots of tangled magnetic field on the Sun, seen as sunspot groups. NOAA numbers each one — the <b>AR</b> label — and gives its position on the disk, so <span class="mono">N12W45</span> means 12° north of the equator and 45° west of the center line.</p>
          <p><b>Flare odds</b> are NOAA's forecast that a given region produces a flare of each class in the next 24 hours. <b>C</b> is routine and harmless from the ground; <b>M</b> can disturb shortwave radio; <b>X</b> is the strongest class and can black it out on the daylit side.</p>
          <p>The <b>24 h flares</b> count in the header is what actually fired in the last day, not a forecast. Color marks how complex a region's magnetism is — the tangled ones are the ones that flare.</p>
        </div>
      </details>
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

    // Disk view: render markers at the current rotation + drag horizontally to spin the Sun.
    const diskSvg = host.querySelector(".sw-fr-disk");
    if (diskSvg) {
      diskState = { scene: diskSvg.querySelector(".sw-disk-scene"), regs, C, R };
      renderDiskScene();
      let dragging = false, lastX = 0;
      diskSvg.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; diskSvg.setPointerCapture(e.pointerId); diskSvg.classList.add("grabbing"); });
      diskSvg.addEventListener("pointermove", (e) => { if (!dragging) return; const rect = diskSvg.getBoundingClientRect(); diskRot += (e.clientX - lastX) / rect.width * 180; lastX = e.clientX; renderDiskScene(); });
      const end = () => { dragging = false; diskSvg.classList.remove("grabbing"); };
      diskSvg.addEventListener("pointerup", end);
      diskSvg.addEventListener("pointercancel", end);
    }
  }

  /* ───────────────────────── Aurora outlook ───────────────────────── */
  // Top-down auroral-oval images (NOAA OVATION) for both hemispheres — refreshed each cycle.
  function renderAuroraOvals() {
    const host = $("#swAurOvals"); if (!host) return;
    const t = Math.floor(Date.now() / 300000); // 5-min cache key
    const fig = (hemi, label) => `<figure class="sw-oval">
      <img src="https://services.swpc.noaa.gov/images/aurora-forecast-${hemi}-hemisphere.jpg?t=${t}" alt="${label} auroral oval" loading="lazy"
        title="${label} — NOAA OVATION 30-minute forecast. Color = chance of seeing aurora overhead (green→red = low→high); the shaded edge is the day/night line.">
      <figcaption>${label} · NOAA SWPC</figcaption></figure>`;
    host.innerHTML = fig("northern", "Northern hemisphere") + fig("southern", "Southern hemisphere");
  }

  // Three all-sky cams spread across the Arctic (~175° of longitude). Sodankylä exposes a
  // hotlinkable live frame; the others are video feeds, so they show a "live cam" tile + link.
  const AUR_CAMS = [
    { nm: "Poker Flat", pl: "Alaska, USA 🇺🇸", lon: "≈147°W", ds: "UAF Geophysical Institute all-sky & live cameras at Poker Flat.", url: "https://allsky.gi.alaska.edu/" },
    { nm: "AuroraMAX", pl: "Yellowknife, Canada 🇨🇦", lon: "≈114°W", ds: "Canadian Space Agency live aurora camera over the Northwest Territories.", url: "https://www.asc-csa.gc.ca/eng/astronomy/northern-lights/" },
    { nm: "Sodankylä", pl: "Lapland, Finland 🇫🇮", lon: "≈27°E", ds: "Sodankylä Geophysical Observatory all-sky camera. At 67°N the camera stands down through the midnight-sun months, so between about May and August the latest frame dates from spring.", url: "https://www.sgo.fi/Data/RealTime/allsky.php", img: "https://www.sgo.fi/Data/RealTime/Kuvat/skyi_SOD_latest.jpg" },
  ];
  function renderAuroraCams() {
    const host = $("#swAurCams"); if (!host) return;
    const t = Math.floor(Date.now() / 300000); // 5-min cache key
    const onerr = "this.replaceWith(Object.assign(document.createElement('div'),{className:'sw-aur-ph',textContent:'Live cam ↗'}))";
    host.innerHTML = AUR_CAMS.map((c) => {
      const thumb = c.img
        ? `<div class="sw-aur-thumb"><img src="${esc(c.img)}?t=${t}" alt="${esc(c.nm)} all-sky" loading="lazy" onerror="${onerr}"></div>`
        : `<div class="sw-aur-thumb"><div class="sw-aur-ph">Live cam ↗</div></div>`;
      return `<a class="sw-aur-cam" href="${esc(c.url)}" target="_blank" rel="noopener" title="${esc(c.ds)}">${thumb}<span class="meta2"><span class="nm">${esc(c.nm)} <span class="lon">${esc(c.lon)}</span></span><span class="pl">${esc(c.pl)}</span></span></a>`;
    }).join("") + `<div class="sw-aur-camnote">Sodankylä frame © Sodankylä Geophysical Observatory · all-sky cameras show aurora only during local darkness · also <a href="https://aurorasaurus.org/" target="_blank" rel="noopener">Aurorasaurus</a> &amp; <a href="https://www.spaceweatherlive.com/en/auroral-activity/webcams.html" target="_blank" rel="noopener">more cams</a>.</div>`;
  }

  function loadAurora(kp) {
    renderAuroraOvals();
    renderAuroraCams();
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
    if (m >= 1609) return `~${(m / 1609.344).toFixed(1)} miles`;
    return `~${Math.round(m * 3.28084 / 10) * 10} feet`;
  }
  function neoDate(cd) {
    const d = new Date(cd + " UTC");
    return Number.isFinite(d.getTime())
      ? d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }) + " UTC"
      : esc(cd);
  }

  // The orbit map lives in assets/neo-map.js (loaded first); hand it the shared helpers.
  const neoMap = window.makeNeoMap({ $, esc, getJSON, innerPlanets, AU_KM, AU_LD, estDiameter, sizeStr, neoDate });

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
        host.innerHTML = `<div class="sw-err">No cataloged asteroids pass within 0.05 AU (~19 lunar distances) of Earth in this window. Quiet skies.</div>`;
        neoMap.render([]);
        return;
      }
      // Enrich with orbital elements (cached) → orbit class ("origin") + current RA/Dec.
      const jd = neoMap.nowJD();
      const enriched = await Promise.all(rows.slice(0, 30).map(async (o) => {
        const el = await neoMap.getElements(o.des);
        if (el) { const rd = neoMap.geoRaDec(el, jd); return Object.assign(o, { el, ra: rd.ra, dec: rd.dec, cls: el.cls }); }
        return o;
      }));
      // The map shows the first 16 objects that have orbital elements; tag each list card with
      // that same index (+ colour swatch) so the list and the map's coloured lines line up.
      const mappable = enriched.filter((o) => o.el).slice(0, 16);
      neoMap.draw($("#swNeoMap"), mappable);
      const mapIdx = new Map(mappable.map((o, i) => [o.des, i]));

      host.innerHTML = `<div class="sw-neo-grid">${enriched.map((o) => {
        const ld = o.dist * AU_LD, km = o.dist * AU_KM, near = ld < 5;
        const mi = mapIdx.has(o.des) ? mapIdx.get(o.des) : null;
        const swatch = mi != null ? `<span class="sw-neo-swatch" style="background:${neoMap.color(mi)}" title="This asteroid's path on the map"></span>` : "";
        const origin = o.cls ? `<span title="Orbit class">${esc(o.cls)}</span>` : "";
        const loc = (o.ra != null) ? `<span title="Current sky position">📍 RA ${neoMap.raStr(o.ra)} · Dec ${neoMap.decStr(o.dec)}</span>` : "";
        const skyLink = (o.ra != null) ? `<a href="/sky?ra=${(o.ra * 15).toFixed(3)}&dec=${o.dec.toFixed(3)}&name=${encodeURIComponent(o.des)}">🔭 Find in sky</a>` : "";
        const jpl = `<a href="https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(o.des)}" target="_blank" rel="noopener">JPL ↗</a>`;
        return `
          <div class="sw-neo ${near ? "near" : ""}"${mi != null ? ` data-i="${mi}" tabindex="0" role="button" aria-pressed="false" title="Trace this asteroid's path on the map"` : ""}>
            <div class="sw-neo-head">${swatch}<h3>${esc(o.des)}</h3>${near ? '<span class="pill tbd">Close</span>' : ""}<span class="sw-neo-when">${esc(neoDate(o.cd))}</span></div>
            <div class="sw-neo-line">
              <span class="big">${ld.toFixed(1)} LD</span>
              <span class="sub">${(km / 1.609344e6).toFixed(2)} million miles</span>
              <span>💨 ${Math.round(o.v * 2236.936).toLocaleString("en-US")} mph</span>
              <span>⌀ ${sizeStr(estDiameter(o.h))}</span>
            </div>
            ${(origin || loc) ? `<div class="sw-neo-meta">${origin}${loc}</div>` : ""}
            <div class="sw-neo-links">${skyLink}${jpl}<button type="button" class="sw-neo-more" data-neo="${esc(JSON.stringify({ des: o.des, when: neoDate(o.cd), dist: o.dist, v: o.v, size: sizeStr(estDiameter(o.h)), cls: o.cls || "", sky: o.ra != null ? `/sky?ra=${(o.ra * 15).toFixed(3)}&dec=${o.dec.toFixed(3)}&name=${encodeURIComponent(o.des)}` : "" }))}">ⓘ More</button></div>
          </div>`;
      }).join("")}</div>`;

      // ⓘ More opens the asteroid's pop-up — without also tracing its path (the card's own click).
      host.querySelectorAll(".sw-neo-more").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); window.SwExplain?.asteroid(JSON.parse(b.dataset.neo)); }));
      window.SwExplain?.neo(enriched);
      // Wire the cards to the map: click/Enter traces the path, hover previews it.
      host.querySelectorAll(".sw-neo[data-i]").forEach((card) => {
        const i = +card.dataset.i;
        card.addEventListener("click", (ev) => { if (ev.target.closest("a")) return; neoMap.select(i); });
        card.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); neoMap.select(i); } });
        card.addEventListener("mouseenter", () => neoMap.hover(i, true));
        card.addEventListener("mouseleave", () => neoMap.hover(i, false));
      });
      neoMap.highlightList();
    } catch (e) {
      host.innerHTML = `<div class="sw-err">Near-Earth object feed is unavailable. (The /api/neo proxy runs on the deployed site; it won't load from a local <code>file://</code> preview.)</div>`;
    }
  }

  /* ───────────────────────── SWPC alerts feed ───────────────────────── */
  function parseAlert(msg) {
    const lines = String(msg).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    /* NOAA prefixes vary more than a fixed list can keep up with — ALERT,
       WATCH, EXTENDED WARNING, CONTINUED WATCH and so on. Matching an optional
       qualifier plus the keyword covers every combination, so titles don't end
       up with a stray "WATCH:" still attached while their neighbours are clean. */
    const PREFIX = /^(?:(?:CONTINUED|EXTENDED|CANCEL)\s+)?(?:ALERT|WARNING|WATCH|SUMMARY|CANCEL)\b\s*:?\s*/i;
    const head = lines.find((l) => PREFIX.test(l)) || lines[0] || "Space weather message";
    let kind = "summary";
    if (/warning/i.test(head)) kind = "warning";
    else if (/watch/i.test(head)) kind = "watch";
    else if (/alert/i.test(head)) kind = "alert";
    const title = head.replace(PREFIX, "");
    return { kind, title: title || head, detail: alertDetail(lines, head) };
  }

  /* NOAA's full message carries the genuinely useful part — how long the
     warning runs, what it may disrupt, and how far from the poles aurora might
     be seen — but it arrives wrapped in routing metadata and a boilerplate
     footer. Strip those and keep the substance; the headline is already shown
     above, so drop that line too rather than repeat it. */
  function alertDetail(lines, head) {
    const NOISE = /^(Space Weather Message Code|Serial Number|Extension to Serial Number|NOAA Space Weather Scale descriptions|www\.swpc\.noaa\.gov)/i;
    return lines
      .filter((l) => l !== head && !NOISE.test(l))
      .join("\n")
      .trim();
  }

  async function loadAlerts() {
    const host = $("#swAlerts");
    try {
      const data = await getJSON(`${SWPC}/products/alerts.json`);
      const seen = new Set();
      const items = [];
      for (const a of data) {
        const when = utc(a.issue_datetime);
        const { kind, title, detail } = parseAlert(a.message);
        const dedup = kind + "|" + title;
        if (seen.has(dedup)) continue;
        seen.add(dedup);
        items.push({ kind, title, when, detail });
        if (items.length >= 8) break;
      }

      /* Each alert opens to NOAA's own text. Previously the message was parsed
         for a headline and then discarded, so the useful half — validity
         window, likely impacts, how far south aurora might reach — never
         reached the page at all. */
      const row = (i) => {
        const head = `
          <span class="badge badge-${i.kind}">${esc(i.kind)}</span>
          <div class="a-body">
            <div class="a-title">${esc(i.title)}</div>
            <div class="a-time">${esc(i.when.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }))} · ${esc(relTime(i.when))}</div>
          </div>`;
        if (!i.detail) return `<div class="sw-alert">${head}</div>`;
        return `<details class="sw-alert has-why">
          <summary>${head}</summary>
          <div class="sw-why"><pre class="sw-alert-raw">${esc(i.detail)}</pre>
            <a href="https://www.swpc.noaa.gov/noaa-scales-explanation" target="_blank" rel="noopener">What NOAA's scales mean ↗</a>
          </div>
        </details>`;
      };
      host.innerHTML = items.length ? items.map(row).join("") : `<div class="sw-err">No active space-weather alerts. All quiet.</div>`;
    } catch (e) {
      host.innerHTML = `<div class="sw-err">Alerts feed is unavailable right now.</div>`;
    }
  }

  /* ───────────────── Solar cycle & trends (SWPC cycle indices) ───────────────── */
  const monLabel = (tag) => { const p = String(tag).split("-"); return new Date(+p[0], +p[1] - 1, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" }); };

  async function loadSolarCycle() {
    const host = $("#swCycle");
    if (!host) return;
    try {
      const all = await getJSON(`${SWPC}/json/solar-cycle/observed-solar-cycle-indices.json`);
      if (!Array.isArray(all) || !all.length) throw new Error("no data");
      const val = (r, k) => { const v = +r[k]; return Number.isFinite(v) && v >= 0 ? v : null; };
      const cyc = all.filter((r) => r["time-tag"] >= "2019-12"); // Solar Cycle 25
      const monthly = cyc.map((r) => ({ t: r["time-tag"], s: val(r, "ssn") })).filter((d) => d.s != null);
      if (monthly.length < 4) throw new Error("sparse");
      const latest = monthly[monthly.length - 1];
      let peak = null;
      cyc.forEach((r) => { const s = val(r, "smoothed_ssn"); if (s != null && (!peak || s > peak.s)) peak = { t: r["time-tag"], s }; });
      const recent = monthly.slice(-6).map((d) => d.s), prior = monthly.slice(-12, -6).map((d) => d.s);
      const avg = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
      const dT = avg(recent) - avg(prior);
      const trend = dT > 6 ? "rising" : dT < -6 ? "declining" : "holding steady";
      // all-time records
      let recSm = null;
      all.forEach((r) => { const sm = val(r, "smoothed_ssn"); if (sm != null && (!recSm || sm > recSm.s)) recSm = { t: r["time-tag"], s: sm }; });

      // sparkline of monthly SSN across the cycle
      const W = 580, H = 78, pad = 5;
      const maxS = Math.max(...monthly.map((d) => d.s), peak ? peak.s : 0) || 1;
      const sx = (i) => pad + i / (monthly.length - 1) * (W - 2 * pad);
      const sy = (s) => H - pad - s / maxS * (H - 2 * pad);
      const line = monthly.map((d, i) => `${sx(i).toFixed(1)},${sy(d.s).toFixed(1)}`).join(" ");
      const area = `${pad},${H - pad} ${line} ${(W - pad).toFixed(1)},${H - pad}`;
      const peakIdx = peak ? monthly.findIndex((d) => d.t === peak.t) : -1;
      const peakDot = peakIdx >= 0 ? `<circle cx="${sx(peakIdx).toFixed(1)}" cy="${sy(monthly[peakIdx].s).toFixed(1)}" r="3.5" class="sw-cyc-peak"/>` : "";

      const CYCLE_WHY = {
        "Current SSN": "The sunspot number for the most recent month, smoothed to strip out day-to-day noise. It is the standard yardstick for how active the Sun is right now.",
        "Cycle 25 peak": "The highest smoothed sunspot number this cycle has reached so far, and the month it happened. A cycle's peak is only ever confirmed in hindsight, once activity has clearly turned down.",
        "Trend": "Whether the last six months have averaged higher or lower than the six before them — a rough read on which side of the peak we are on.",
      };
      const tile = (k, v, s) => {
        const why = CYCLE_WHY[k];
        const body = `<div class="k">${k}</div><div class="v">${v}</div><div class="s">${s}</div>`;
        if (!why) return `<div class="sw-cyc-tile">${body}</div>`;
        return `<details class="sw-cyc-tile has-why"><summary>${body}</summary><div class="sw-why">${esc(why)}</div></details>`;
      };

      host.innerHTML = `
        <div class="sw-cycle-head"><h3>Solar cycle &amp; trends</h3><span class="meta">Solar Cycle 25 · NOAA/SWPC</span></div>
        <div class="sw-cycle-grid">
          <div class="sw-cyc-chart">
            <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="sw-cyc-svg" role="img" aria-label="Monthly sunspot number across Solar Cycle 25">
              <polygon points="${area}" class="sw-cyc-area"/>
              <polyline points="${line}" class="sw-cyc-line"/>
              ${peakDot}
            </svg>
            <div class="sw-cyc-axis"><span>${esc(monLabel(monthly[0].t))}</span><span>monthly sunspot number</span><span>${esc(monLabel(latest.t))}</span></div>
          </div>
          <div class="sw-cyc-tiles">
            ${tile("Current SSN", esc(Math.round(latest.s)), esc(monLabel(latest.t)))}
            ${tile("Cycle 25 peak", peak ? esc(Math.round(peak.s)) : "—", peak ? esc(monLabel(peak.t)) : "smoothed")}
            ${tile("Trend", `<span class="trend-${dT > 6 ? "up" : dT < -6 ? "dn" : "flat"}">${dT > 6 ? "▲" : dT < -6 ? "▼" : "▬"} ${trend}</span>`, "last 6 vs prior 6 mo")}
          </div>
        </div>
        <p class="sw-cycle-text">The Sun runs an <strong>~11-year cycle</strong> of waxing and waning magnetic activity, tracked by the sunspot number. We're in <strong>Solar Cycle 25</strong>, which began December 2019 and reached its smoothed maximum of about <strong>${peak ? Math.round(peak.s) : "—"} sunspots</strong> around ${peak ? esc(monLabel(peak.t)) : "2024"}. Activity is now <strong>${trend}</strong> as the Sun heads toward the next minimum, expected around 2030.</p>
        <div class="sw-cyc-records">
          <span class="sw-cyc-rec">📈 Modern record: smoothed SSN <b>${recSm ? Math.round(recSm.s) : "—"}</b> (${recSm ? esc(monLabel(recSm.t)) : "—"}, Cycle 19)</span>
          <span class="sw-cyc-rec">☀️ Strongest flare on record: <b>X28+</b> (Nov 4, 2003)</span>
          <span class="sw-cyc-rec">🧲 Strongest geomagnetic storm: the <b>Carrington Event</b> (Sep 1859)</span>
        </div>`;
    } catch (e) {
      host.innerHTML = `<div class="sw-err">Solar-cycle data is unavailable right now.</div>`;
    }
  }

  /* ───────────────────────── orchestration ───────────────────────── */
  function stamp() {
    $("#swUpdated").innerHTML = `<span class="dot"></span>Updated ${esc(new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }))} · auto-refreshes every 5 min`;
  }

  /* Both timers no-op while the tab is in the background. A background
     `setInterval` is throttled by the browser, not stopped, so without this a
     tab left open all day kept pulling 16 Helioviewer frames every 5 minutes —
     load that scaled with open tabs rather than with readers.

     The timestamps are what make the pause invisible, and they cover the two
     cases a bare visibility check gets wrong. A page opened in a background tab
     (ctrl-click, restored session) starts hidden, so nothing loads until it is
     first revealed — `last*` of 0 reads as infinitely stale and both panels
     fill on arrival. And returning to a tab only refetches what has actually
     expired, so alt-tabbing repeatedly can't hammer the upstream APIs. */
  const visible = () => document.visibilityState === "visible";
  let lastLive = 0, lastNeo = 0;

  function refreshLive() {
    if (!visible()) return;
    lastLive = Date.now();
    loadScales();
    loadSun();      // also triggers aurora
    loadSolarCycle();
    loadAlerts();
    stamp();
  }

  function refreshNeo() {
    if (!visible()) return;
    lastNeo = Date.now();
    loadNeo();
  }

  function refreshAll() {
    refreshLive();
    refreshNeo();
  }

  const rangeEl = $("#swNeoRange");
  if (rangeEl) rangeEl.addEventListener("change", loadNeo);

  // These two panels are static in the page HTML (only their contents get
  // rebuilt on refresh), so — unlike the NEO map — they only need wiring once.
  if (window.astroExpandWire) {
    window.astroExpandWire($("#swSunExpand"), document.querySelector(".sw-sun-img"));
    window.astroExpandWire($("#swAurOvalsExpand"), $("#swAurOvals"));
  }

  refreshAll();
  setInterval(refreshLive, REFRESH_MS);
  setInterval(refreshNeo, NEO_MS);
  document.addEventListener("visibilitychange", () => {
    if (!visible()) return;
    if (Date.now() - lastLive >= REFRESH_MS) refreshLive();
    if (Date.now() - lastNeo >= NEO_MS) refreshNeo();
  });
})();
