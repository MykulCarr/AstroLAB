/* AstroLAB — Space Weather in plain words: the "What it means tonight" banner and
   the pop-ups. spaceweather.js hands over what it loads (scales, Kp, regions,
   asteroids); this turns it into meaning. Uses astro-modal.js.

     SwExplain.scales(now)   NOAA scales "now" block → R/S/G levels
     SwExplain.kp(value)     planetary Kp
     SwExplain.neo(list)     this window's close approaches ({ des, cd, dist, v, h, cls })
     SwExplain.region(r)     pop-up for one active region (NOAA region record)
     SwExplain.asteroid(o)   pop-up for one asteroid
   Every <details class="… has-why"> on the page (scales, readings, cycle tiles, alerts,
   the flare explainer) opens its explanation in the shared pop-up instead of in place;
   without scripts they still unfold as before. */
(() => {
  "use strict";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const st = { R: null, S: null, G: null, Gtext: "", kp: null, neo: null };
  const loc = (() => { try { return JSON.parse(localStorage.getItem("astrolab_loc") || "null"); } catch { return null; } })();

  /* Aurora follows magnetic, not map, latitude. Dipole pole ≈ 80.8°N, 72.7°W (IGRF 2025). */
  const D2R = Math.PI / 180;
  function magLat(lat, lon) {
    const pl = 80.8 * D2R, pn = -72.7 * D2R, a = lat * D2R, b = lon * D2R;
    return Math.asin(Math.sin(a) * Math.sin(pl) + Math.cos(a) * Math.cos(pl) * Math.cos(b - pn)) / D2R;
  }
  // How far toward the equator aurora can be SEEN, by Kp (same bands as the aurora panel).
  const REACH = [[0, 66], [3, 60], [4, 56], [5, 52], [6, 48], [7, 45], [8, 42], [9, 40]];
  const reachOf = (kp) => REACH.reduce((acc, [k, l]) => (Math.round(kp) >= k ? l : acc), 66);
  // Where it stands OVERHEAD is much closer to the pole. NOAA's rule: 66 degrees at Kp 0, two less per step, 48 at Kp 9.
  const overheadOf = (kp) => 66 - 2 * Math.min(9, Math.max(0, kp));
  const lowOf = (kp) => reachOf(kp) - 5;   // the last few degrees: on the horizon, on a good night

  // Storm grade 0-5. NOAA's G scale and the Kp reading can be a step apart for a few hours,
  // so take the higher: the banner must not say "no storm" beside a tile that shows one.
  const gradeOf = (kp) => Math.min(5, Math.max(0, Math.floor(kp) - 4));
  const storm = () => Math.max(st.G ?? 0, gradeOf(st.kp ?? 0));
  const GRADE = ["no", "minor", "moderate", "strong", "severe", "extreme"];

  function auroraLine() {
    if (st.kp == null) return null;
    const reach = reachOf(st.kp);
    if (!loc) return { ico: "🌌", text: `Kp ${st.kp.toFixed(1)}: aurora reaches about ${reach}° magnetic latitude. <a href="/sky">Set your place</a> for your own odds.`, to: "#sec-aurora" };
    const m = magLat(loc.lat, loc.lon), side = m >= 0 ? "northern" : "southern", am = Math.abs(m);
    const where = esc(loc.label || "your place");
    if (am >= overheadOf(st.kp)) return { ico: "🌌", tone: "good", text: `<b>Aurora likely</b> from ${where} if it's dark and clear — high in the ${side} sky (Kp ${st.kp.toFixed(1)}).`, to: "#sec-aurora" };
    if (am >= lowOf(st.kp)) return { ico: "🌌", tone: "warm", text: `<b>Aurora possible</b> low on the ${side} horizon from ${where}, away from city lights (Kp ${st.kp.toFixed(1)}).`, to: "#sec-aurora" };
    return { ico: "🌌", text: `Aurora unlikely from ${where} tonight: Kp ${st.kp.toFixed(1)} reaches about ${reach}° magnetic latitude, and you're at ~${Math.round(am)}°.`, to: "#sec-aurora" };
  }
  function techLine() {
    if (st.R == null) return null;
    const bits = [];
    if (st.R >= 1) bits.push(`shortwave radio may fade on Earth's daylit side (R${st.R})`);
    if (st.S >= 1) bits.push(`radiation can disturb satellites and polar-route radio (S${st.S})`);
    if (storm() >= 3) bits.push(`GPS can lose accuracy and power grids feel it (G${storm()})`);
    return bits.length
      ? { ico: "📡", tone: "warm", text: `<b>Some disruption:</b> ${bits.join("; ")}.`, to: "#sec-scales" }
      : { ico: "📡", tone: "good", text: "<b>Radio, GPS and satellites:</b> normal — nothing from the Sun getting in the way.", to: "#sec-scales" };
  }
  function stormLine() {
    if (st.G == null && st.kp == null) return null;
    const g = storm();
    if (!g) return { ico: "🧲", text: "<b>No geomagnetic storm</b> right now.", to: "#sec-scales" };
    return { ico: "🧲", tone: "warm", text: `<b>G${g} ${GRADE[g]} geomagnetic storm</b> in progress — aurora further from the poles than usual.`, to: "#sec-scales" };
  }
  function rockLine() {
    if (!st.neo) return null;
    const c = st.neo.slice().sort((a, b) => a.dist - b.dist)[0];
    if (!c) return { ico: "☄️", text: "No asteroid passes within 19 lunar distances in this window.", to: "#sec-neo" };
    const ld = c.dist * 389.17;
    return { ico: "☄️", text: `<b>Closest asteroid:</b> ${esc(c.des)} passes at ${ld.toFixed(1)} times the Moon's distance (${(c.dist * 92.956).toFixed(1)} million miles) — no danger.`, to: "#sec-neo" };
  }

  function renderBanner() {
    const host = document.getElementById("swTonight");
    if (!host) return;
    const lines = [auroraLine(), stormLine(), techLine(), rockLine()].filter(Boolean);
    if (!lines.length) return;
    host.innerHTML = `<h2>What it means tonight</h2><ul>${lines.map((l) =>
      `<li class="${l.tone || ""}"><span aria-hidden="true">${l.ico}</span><span>${l.text}</span><a class="sw-tn-go" href="${l.to}" aria-label="Go to that section">›</a></li>`).join("")}</ul>`;
  }

  /* ---------- the page's explanations → the shared pop-up ---------- */
  const txt = (el, sel) => [...el.querySelectorAll(sel)].map((n) => n.textContent.trim()).filter(Boolean).join(" · ");
  document.addEventListener("click", (e) => {
    const sum = e.target.closest("details.has-why > summary");
    if (!sum || !window.AstroModal) return;
    e.preventDefault();   // don't unfold in place
    const d = sum.parentElement, why = d.querySelector(".sw-why");
    const title = (sum.querySelector(".a-title") || sum.querySelector(".k"))?.textContent.trim() || "About this";
    AstroModal.open({
      title: title.replace(/^[^\p{L}\p{N}]+\s*/u, ""),
      sub: txt(sum, ".sw-scale-now, .v, .s, .a-time"),
      body: why ? why.innerHTML : "",
    });
  });

  /* ---------- an active region ---------- */
  const MAG = { alpha: "Alpha — a single magnetic polarity: simple and quiet.", beta: "Beta — a clear pair of opposite polarities: the usual sunspot group.",
    gamma: "Gamma — polarities jumbled together with no clean dividing line.", delta: "Delta — opposite polarities squeezed inside one sunspot's penumbra: the most flare-prone kind." };
  function region(r) {
    const m = String(r.location || "").match(/([NS])(\d+)([EW])(\d+)/);
    const lon = m ? (+m[4]) * (m[3] === "W" ? 1 : -1) : null;
    const facing = lon == null ? "" : Math.abs(lon) < 30 ? "Near the center of the disk, facing Earth — an eruption here would head our way."
      : lon >= 60 ? "Near the west limb: rotating off the visible disk within days." : lon <= -60 ? "Near the east limb: just rotating into view." : "Part-way across the disk.";
    // NOAA writes the class as words ("Beta-Gamma") or letters ("BG", "BGD").
    const raw = String(r.mag_class || "");
    const parts = /^[ABGD]+$/i.test(raw) ? [...raw.toUpperCase()].map((l) => ({ A: "alpha", B: "beta", G: "gamma", D: "delta" })[l]) : raw.toLowerCase().split("-");
    const magName = parts.filter((k) => MAG[k]).map((k) => k[0].toUpperCase() + k.slice(1)).join("-");
    const mag = parts.map((k) => MAG[k]).filter(Boolean);
    const ev = [["X", r.x_xray_events], ["M", r.m_xray_events], ["C", r.c_xray_events]].filter(([, n]) => +n).map(([k, n]) => `${n} ${k}-class`).join(", ");
    AstroModal.open({
      icon: "☀️", title: `Active region AR ${r.region}`, sub: `${r.location || ""}${magName ? ` · ${magName}` : ""}`,
      facts: [
        ["Position", m ? `${m[2]}° ${m[1] === "N" ? "north" : "south"} of the Sun's equator, ${m[4]}° ${m[3] === "W" ? "west" : "east"} of center` : ""],
        ["Facing", facing],
        ["Sunspots", +r.number_spots ? `${r.number_spots}` : ""],
        ["Flares, 24 h", ev || "none"],
        ["Odds, 24 h", `C ${r.c_flare_probability || 0}% · M ${r.m_flare_probability || 0}% · X ${r.x_flare_probability || 0}%`],
      ],
      body: `${mag.length ? `<p><b>Magnetic make-up.</b> ${mag.map(esc).join(" ")}</p>` : ""}
        <p><b>What the odds mean.</b> C flares are routine and harmless from the ground; M can fade shortwave radio on Earth's daylit side for minutes to an hour; X is the strongest class and can black it out. NOAA's forecast for the next 24 hours.</p>`,
      actions: [{ label: "NOAA's region list", href: "https://www.swpc.noaa.gov/products/solar-region-summary", external: true }],
    });
  }

  /* ---------- an asteroid ---------- */
  const ORBIT = [[/apollo/i, "Apollo — crosses Earth's orbit, on a path mostly wider than ours."], [/aten/i, "Aten — crosses Earth's orbit, on a path mostly inside ours."],
    [/amor/i, "Amor — comes inside Mars's orbit but stays just outside Earth's."], [/atira/i, "Atira — its whole orbit lies inside Earth's."]];
  function asteroid(o) {
    const ld = o.dist * 389.17, mi = o.dist * 92.956e6;
    const orbit = ORBIT.find(([re]) => re.test(o.cls || ""));
    AstroModal.open({
      icon: "☄️", title: o.des, sub: `Closest approach ${o.when}`,
      facts: [
        ["Miss distance", `${ld.toFixed(1)} times the Moon's distance (${Math.round(mi).toLocaleString("en-US")} miles)`],
        ["Speed past Earth", Number.isFinite(o.v) ? `${Math.round(o.v * 2236.936).toLocaleString("en-US")} mph` : ""],
        ["Size", o.size ? `${o.size} — estimated from its brightness; the real size depends on how dark its surface is` : ""],
        ["Orbit", orbit ? orbit[1] : o.cls || ""],
      ],
      body: `<p>${ld < 1 ? "Closer than the Moon — close by asteroid standards, and still a clean miss." : "A routine pass: no danger to Earth."} NASA says no known asteroid larger than about 460 feet has a significant chance of hitting Earth in the next 100 years.</p>`,
      actions: [
        ...(o.sky ? [{ label: "🔭 Find in the sky", href: o.sky, primary: true }] : []),
        { label: "JPL orbit details", href: `https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(o.des)}`, external: true },
      ],
    });
  }

  // Region cards carry their NOAA record (data-ar); asteroid cards a summary (data-neo, on the ⓘ button).
  document.addEventListener("click", (e) => {
    const chip = e.target.closest(".sw-frchip[data-ar]");
    if (chip) { region(JSON.parse(chip.dataset.ar)); return; }
  });
  document.addEventListener("keydown", (e) => {
    const chip = (e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest(".sw-frchip[data-ar]");
    if (chip) { e.preventDefault(); region(JSON.parse(chip.dataset.ar)); }
  });

  window.SwExplain = {
    scales(now) { const l = (k) => { const n = parseInt(now?.[k]?.Scale, 10); return Number.isFinite(n) ? n : 0; }; st.R = l("R"); st.S = l("S"); st.G = l("G"); renderBanner(); },
    kp(v) { if (Number.isFinite(v)) { st.kp = v; renderBanner(); } },
    neo(list) { st.neo = list; renderBanner(); },
    region, asteroid,
    overheadOf, lowOf, magLat, gradeOf, GRADE,   // the same aurora math, for other pages
  };
})();
