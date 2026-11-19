/* AstroLAB — home page "Right now" tiles.
   Six live readings, each a link to the page that tells the whole story:
     🚀 next launch (ticking countdown)   /api/launches   (our cached snapshot)
     🌌 aurora outlook from Kp            NOAA SWPC        (already used by Space Weather)
     🌙 Moon phase, plus rise/set         computed here    (no request)
     🌠 latest bolide                     /api/fireball    (CNEOS via our proxy)
     ☄️ closest asteroid this week        /api/neo         (CNEOS via our proxy)
     🔭 tonight's darkness + clouds       computed here + Open-Meteo — ONLY if the
        visitor already saved a place on /sky. No saved place, no request: the tile
        just points to the Sky page. That keeps the home page from sending a location
        anywhere the visitor didn't already choose to.
   No new destinations: every host here is already listed in privacy.html.
   Depends on SkyAstro (sky-astro.js) for altitude / moonPhase / darkness. */
(() => {
  "use strict";

  const mount = document.getElementById("nowGrid");
  if (!mount || !window.SkyAstro) return;
  const A = window.SkyAstro;
  const D2R = Math.PI / 180;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Sun and Moon positions (low precision, about 0.3° for the Moon) ----------
     The Sky page gets these from d3-celestial, but that is ~1 MB we don't want on the
     front door. The Astronomical Almanac's short series is plenty for a phase
     percentage, rise/set to a few minutes, and the start of darkness. */
  const norm = (x) => ((x % 360) + 360) % 360;
  const sin = (d) => Math.sin(d * D2R), cos = (d) => Math.cos(d * D2R);
  function eclToRaDec(lam, bet, eps) {
    const ra = Math.atan2(sin(lam) * cos(eps) - Math.tan(bet * D2R) * sin(eps), cos(lam)) / D2R;
    const dec = Math.asin(sin(bet) * cos(eps) + cos(bet) * sin(eps) * sin(lam)) / D2R;
    return [norm(ra), dec];
  }
  function sunMoon(date) {
    const n = date.getTime() / 864e5 + 2440587.5 - 2451545.0;   // days since J2000
    const eps = 23.439 - 4e-7 * n;
    const g = norm(357.528 + 0.9856003 * n);                     // Sun mean anomaly
    const sunLam = norm(280.460 + 0.9856474 * n + 1.915 * sin(g) + 0.020 * sin(2 * g));
    const L = 218.316 + 13.176396 * n, M = 134.963 + 13.064993 * n;
    const F = 93.272 + 13.229350 * n, Dm = 297.850 + 12.190749 * n;
    const moonLam = norm(L + 6.289 * sin(M) - 1.274 * sin(2 * Dm - M) + 0.658 * sin(2 * Dm)
      - 0.186 * sin(g) - 0.059 * sin(2 * Dm - 2 * M) - 0.057 * sin(2 * Dm - M - g) + 0.053 * sin(2 * Dm + M));
    const moonBet = 5.128 * sin(F) + 0.281 * sin(M + F) - 0.278 * sin(F - M);
    return { sun: eclToRaDec(sunLam, 0, eps), moon: eclToRaDec(moonLam, moonBet, eps) };
  }

  /* First moment in the next `hours` when altitude crosses `limit` going `up` (or down). */
  function nextCrossing(body, loc, from, limit, up, hours = 30) {
    const step = 5 * 6e4;
    const alt = (t) => { const p = sunMoon(new Date(t))[body]; return A.altitude(p[0], p[1], loc.lat, loc.lon, new Date(t)); };
    let prev = alt(from.getTime());
    for (let t = from.getTime() + step; t <= from.getTime() + hours * 36e5; t += step) {
      const a = alt(t);
      if (up ? (prev < limit && a >= limit) : (prev >= limit && a < limit)) return new Date(t);
      prev = a;
    }
    return null;
  }

  /* ---------- tile plumbing ---------- */
  const TILES = [
    ["launch", "/launches", "🚀", "Next launch"],
    ["aurora", "/spaceweather", "🌌", "Aurora"],
    ["moon", "/sky", "🌙", "Moon"],
    ["tonight", "/sky", "🔭", "Tonight"],
    ["fireball", "/impacts", "🌠", "Latest fireball"],
    ["neo", "/spaceweather", "☄️", "Closest asteroid"],
  ];
  mount.innerHTML = TILES.map(([id, href, ico, k]) => `
    <a class="now-tile" id="now-${id}" href="${href}">
      <span class="now-k"><span aria-hidden="true">${ico}</span> ${k}</span>
      <span class="now-v"><span class="now-skel"></span></span>
      <span class="now-s">&nbsp;</span>
    </a>`).join("");
  const set = (id, v, s, tone = "") => {
    const el = document.getElementById(`now-${id}`);
    el.querySelector(".now-v").innerHTML = v;
    el.querySelector(".now-s").innerHTML = s;
    el.dataset.tone = tone;
  };
  const fail = (id) => set(id, `<span class="now-off">Unavailable</span>`, "tap for the full page");

  const loc = (() => { try { return JSON.parse(localStorage.getItem("astrolab_loc") || "null"); } catch { return null; } })();
  const tz = (loc && loc.timezone) || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const clock = (d) => d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", timeZone: tz });
  const ago = (t) => {
    const h = (Date.now() - t) / 36e5;
    return h < 1 ? "under an hour ago" : h < 48 ? `${Math.round(h)} h ago` : `${Math.round(h / 24)} days ago`;
  };
  const getJSON = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json(); };

  /* ---------- 🚀 next launch ---------- */
  async function launch() {
    try {
      const d = await getJSON("/api/launches?scope=upcoming");
      const next = (d.results || []).map((l) => ({ ...l, t: Date.parse(l.net) }))
        .filter((l) => l.t > Date.now()).sort((a, b) => a.t - b.t)[0];
      if (!next) return set("launch", "None scheduled", "check the Launches page");
      const [rocket, mission] = String(next.name).split(" | ");
      const tick = () => {
        const s = Math.max(0, Math.floor((next.t - Date.now()) / 1000));
        const dd = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
        const p = (x) => String(x).padStart(2, "0");
        set("launch", `<span class="now-count">T−${dd ? dd + "d " : ""}${p(hh)}:${p(mm)}:${p(ss)}</span>`,
          `${esc(mission || rocket)}${mission ? ` · ${esc(rocket)}` : ""}${next.status ? ` · ${esc(next.status)}` : ""}`,
          s < 86400 ? "hot" : "");
      };
      tick();
      setInterval(tick, 1000);
    } catch { fail("launch"); }
  }

  /* ---------- 🌌 aurora from Kp (same bands as the Space Weather page) ---------- */
  const KP_BANDS = [
    [0, "Quiet", "polar skies only"], [3, "Unsettled", "visible to ~60° geomagnetic"],
    [4, "Active", "visible to ~56° geomagnetic"], [5, "G1 storm", "visible to ~52° geomagnetic"],
    [6, "G2 storm", "visible to ~48° geomagnetic"], [7, "G3 storm", "visible to ~45° geomagnetic"],
    [8, "G4 storm", "visible to ~42° geomagnetic"], [9, "G5 storm", "visible to ≤40° — look up!"],
  ];
  async function aurora() {
    try {
      const rows = await getJSON("https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json");
      const kp = parseFloat(rows[rows.length - 1].Kp);
      if (!Number.isFinite(kp)) throw new Error("no Kp");
      const band = KP_BANDS.reduce((acc, b) => (Math.round(kp) >= b[0] ? b : acc), KP_BANDS[0]);
      set("aurora", `Kp ${kp.toFixed(1)} · ${band[1]}`, band[2], kp >= 5 ? "hot" : kp >= 4 ? "warm" : "");
    } catch { fail("aurora"); }
  }

  /* ---------- 🌙 Moon ---------- */
  function moon() {
    const now = new Date();
    const { sun, moon: m } = sunMoon(now);
    const ph = A.moonPhase(sun, m);
    let sub = ph.waxing ? "waxing" : "waning";
    if (loc) {
      // +0.13°: the Moon's parallax and refraction roughly cancel its radius at the horizon.
      const up = A.altitude(m[0], m[1], loc.lat, loc.lon, now) > 0.13;
      const t = nextCrossing("moon", loc, now, 0.13, !up);
      if (t) sub = `${up ? "up now · sets" : "rises"} ~${clock(t)}`;
    }
    set("moon", `${ph.emoji} ${Math.round(ph.illum * 100)}% lit`, `${esc(ph.name)} · ${sub}`);
  }

  /* ---------- 🔭 tonight: darkness window + clouds (saved place only) ---------- */
  async function tonight() {
    if (!loc) return set("tonight", "Where are you?", "set your place on The Sky to see darkness and clouds here");
    const now = new Date();
    const sunAlt = (t) => { const s = sunMoon(t).sun; return A.altitude(s[0], s[1], loc.lat, loc.lon, t); };
    const darkNow = sunAlt(now) < -18;
    const start = darkNow ? now : nextCrossing("sun", loc, now, -18, false, 24);
    if (!start) return set("tonight", "No full darkness", `${esc(loc.label || "your place")} · twilight all night`);
    const end = nextCrossing("sun", loc, start, -18, true, 24);
    const label = `${darkNow ? "Dark now" : "Dark " + clock(start)} → ${end ? clock(end) : "—"}`;
    set("tonight", label, `${esc(loc.label || "your place")} · clouds …`);
    try {
      const c = (x) => Math.round(Number(x) * 100) / 100;   // ~1 km, as on the Sky page
      const j = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${c(loc.lat)}&longitude=${c(loc.lon)}&hourly=cloud_cover&timezone=GMT&forecast_days=2`);
      const stop = end ? end.getTime() : start.getTime() + 8 * 36e5;
      const vals = (j.hourly?.time || []).map((t, i) => [Date.parse(`${t}:00Z`), j.hourly.cloud_cover[i]])
        .filter(([t]) => t >= start.getTime() - 18e5 && t <= stop).map(([, v]) => v);
      if (!vals.length) throw new Error("no hours");
      const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
      const word = avg < 25 ? "clear" : avg < 60 ? "partly cloudy" : "cloudy";
      set("tonight", label, `${esc(loc.label || "your place")} · ${word}, ${avg}% cloud`, avg < 25 ? "good" : "");
    } catch {
      set("tonight", label, `${esc(loc.label || "your place")} · cloud forecast unavailable`);
    }
  }

  /* ---------- 🌠 latest fireball (CNEOS) ---------- */
  async function fireball() {
    try {
      const d = await getJSON("/api/fireball?limit=1&sort=-date");
      const F = Object.fromEntries((d.fields || []).map((f, i) => [f, i]));
      const r = (d.data || [])[0];
      if (!r) throw new Error("none");
      const t = Date.parse(r[F.date].replace(" ", "T") + "Z");
      const place = r[F["near-place"]];
      // Most bolides fall over open ocean, so say how far from the nearest town
      // (miles, as on the Impacts page) rather than a misleading "near".
      const town = place ? `${place}${r[F["near-country"]] ? ", " + r[F["near-country"]] : ""}` : "";
      const mi = Math.round((r[F["near-dist-km"]] || 0) * 0.621371);
      const where = !place ? "location not reported"
        : mi >= 1 ? `${mi.toLocaleString()} mi ${r[F["near-bearing"]] || ""} of ${town}`.replace("  ", " ") : `at ${town}`;
      const kt = parseFloat(r[F["impact-e"]]);
      set("fireball", esc(ago(t)), `${esc(where)}${Number.isFinite(kt) ? ` · ${kt < 1 ? kt.toFixed(2) : kt.toFixed(1)} kt` : ""}`);
    } catch { fail("fireball"); }
  }

  /* ---------- ☄️ closest asteroid this week (CNEOS) ---------- */
  async function neo() {
    try {
      const d = await getJSON("/api/neo?days=7&dist=0.05");
      const F = Object.fromEntries((d.fields || []).map((f, i) => [f, i]));
      const best = (d.data || []).map((r) => ({ des: r[F.des], cd: r[F.cd], dist: parseFloat(r[F.dist]) }))
        .sort((a, b) => a.dist - b.dist)[0];
      if (!best) return set("neo", "Quiet week", "nothing within 19 lunar distances");
      const ld = best.dist * 389.17;
      // CNEOS dates look like "2026-Nov-21 14:32" (UTC) — parsed by hand, since
      // Safari won't read that format.
      const m = String(best.cd).match(/(\d{4})-(\w{3})-(\d{2}) (\d{2}):(\d{2})/);
      const mon = m ? "JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(m[2]) / 3 : -1;
      const day = mon >= 0
        ? new Date(Date.UTC(+m[1], mon, +m[3], +m[4], +m[5])).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", timeZone: tz })
        : best.cd;
      set("neo", `${esc(best.des)} · ${ld < 10 ? ld.toFixed(1) : Math.round(ld)} LD`,
        `closest ${esc(day)} · 1 LD = Moon's distance`, ld < 1 ? "hot" : "");
    } catch { fail("neo"); }
  }

  moon();
  tonight();
  launch();
  aurora();
  fireball();
  neo();
})();
