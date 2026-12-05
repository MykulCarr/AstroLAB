/* AstroLAB — home page "Right now" tiles.
   Six live readings, each a link to the page that tells the whole story:
     🚀 next launch (ticking countdown)   /api/launches   (our cached snapshot)
     🌌 aurora outlook from Kp            NOAA SWPC        (already used by Space Weather)
     🌙 Moon phase, plus rise/set         computed here    (no request)
     🌠 latest fireball                   /api/fireball + /api/skyfall-archive?latest=1 (newer wins)
     ☄️ closest asteroid this week        /api/neo         (CNEOS via our proxy)
     🔭 tonight's darkness + clouds       computed here + Open-Meteo — ONLY if the
        visitor already saved a place on /sky. No saved place, no request: the tile
        just points to the Sky page. That keeps the home page from sending a location
        anywhere the visitor didn't already choose to.
   No new destinations: every host here is already listed in privacy.html.
   Depends on SkyAstro (sky-astro.js) and SunMoon (sun-moon.js). */
(() => {
  "use strict";

  const mount = document.getElementById("nowGrid");
  if (!mount || !window.SkyAstro || !window.SunMoon) return;
  const A = window.SkyAstro;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Sun and Moon positions, altitude crossings: shared with This Month (sun-moon.js).
  const sunMoon = (d) => window.SunMoon.at(d);
  const nextCrossing = (body, loc, from, limit, up, hours) => window.SunMoon.nextCrossing(body, loc, from, limit, up, hours);

  /* ---------- tile plumbing ---------- */
  const TILES = [
    ["launch", "/launches", "🚀", "Next launch"],
    ["aurora", "/spaceweather", "🌌", "Aurora"],
    ["moon", "/moon", "🌙", "Moon"],
    ["tonight", "/sky", "🔭", "Tonight"],
    ["fireball", "/impacts", "🌠", "Latest fireball"],
    ["neo", "/spaceweather", "☄️", "Closest asteroid"],
    ["comet", "/comets", "💫", "Comet", "wide"],   // full width under the six: it has more to say
  ];
  mount.innerHTML = TILES.map(([id, href, ico, k, cls]) => `
    <a class="now-tile${cls ? " " + cls : ""}" id="now-${id}" href="${href}">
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

  /* ---------- 🌠 latest fireball: CNEOS or NASA's eyewitness reports, whichever is newer ----------
     CNEOS (government sensors) can go weeks without posting while NASA writes up
     fireballs people saw, so the tile reading CNEOS alone sat on 4 Oct while
     the Great Lakes fireball of 25 Nov was in the news. */
  async function fireball() {
    try {
      const [cn, sf] = await Promise.allSettled([getJSON("/api/fireball?limit=1&sort=-date"), getJSON("/api/skyfall-archive?latest=1")]);
      const d = cn.status === "fulfilled" ? cn.value : {};
      const F = Object.fromEntries((d.fields || []).map((f, i) => [f, i]));
      const r = (d.data || [])[0];
      const seen = sf.status === "fulfilled" ? sf.value : null;
      const ts = seen ? Date.parse(seen.t) : 0;
      if (seen && (!r || ts > Date.parse(r[F.date].replace(" ", "T") + "Z"))) {
        document.getElementById("now-fireball").href = "/fireballs#seen";
        return set("fireball", esc(ago(ts)), `seen over ${esc(seen.place || "North America")}${seen.origin ? ` · ${esc(seen.origin)}` : ""}`);
      }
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

  /* ---------- 💫 comet: the brightest one visible now, else the next one due ----------
     Same data and maths as /comets (/api/comets → comet-orbit.js). "Visible" = predicted
     magnitude 12 or brighter (small-telescope reach) and at least 25° from the Sun. */
  const reach = (m) => (m <= 6 ? "naked eye" : m <= 9 ? "binoculars" : "small telescope");
  async function comet() {
    if (!window.CometOrbit) return fail("comet");
    try {
      const d = await getJSON("/api/comets");
      const now = new Date();
      const seen = d.comets.map((c) => ({ c, o: CometOrbit.observe(c, now) }))
        .filter((x) => x.o.mag <= 12 && x.o.elong >= 25).sort((a, b) => a.o.mag - b.o.mag)[0];
      if (seen) {
        const { c, o } = seen;
        const sunRa = sunMoon(now).sun[0];
        const side = ((o.ra - sunRa + 360) % 360) < 180 ? "evening" : "morning";
        // Highest it gets tonight, if a place is saved: sample the next 14 h while the Sun is below −12°.
        let up = "";
        if (loc) {
          let best = -90, at = null;
          for (let t = now.getTime(); t < now.getTime() + 14 * 36e5; t += 15 * 6e4) {
            const dt = new Date(t);
            if (window.SunMoon.alt("sun", loc, dt) > -12) continue;
            const a = A.altitude(o.ra, o.dec, loc.lat, loc.lon, dt);
            if (a > best) { best = a; at = dt; }
          }
          up = at && best > 10 ? ` · ${Math.round(best)}° up at ${clock(at)}` : " · not up after dark tonight";
        }
        return set("comet", `${esc(c.name)} · mag ~${o.mag.toFixed(1)}`,
          `${reach(o.mag)} · ${side} sky${up} · predicted brightness`, o.mag <= 9 ? "good" : "");
      }
      // None visible: the next comet whose predicted peak (away from the Sun's glare) reaches 12.
      const next = d.comets.filter((c) => c.tp > now.getTime()).sort((a, b) => a.tp - b.tp)
        .map((c) => ({ c, p: CometOrbit.peak(c) })).find((x) => x.p.peak <= 12);
      if (!next) return set("comet", "None visible right now", "and none due to brighten in the coming year");
      const when = new Date(next.p.at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
      set("comet", `Next: ${esc(next.c.name)}`, `predicted to peak ~${next.p.peak.toFixed(1)} (${reach(next.p.peak)}) around ${esc(when)}`);
    } catch { fail("comet"); }
  }

  moon();
  comet();
  tonight();
  launch();
  aurora();
  fireball();
  neo();
})();
