/* AstroLAB — the Moon's own page (/moon). Tonight's phase and rise/set and the month's
   quarters are worked out in the browser (sun-moon.js, for the place saved on /sky —
   nothing about the visitor leaves the page). Facts and features to find are
   data/moon-facts.json; missions are the data/missions.json entries with dest "moon";
   headlines come from the Spaceflight News API, the page's only outside request. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const SNAPI = "https://api.spaceflightnewsapi.net/v4/articles/";
  const SYNODIC = 29.53, HORIZON = 0.13;   // +0.13°: parallax and refraction roughly cancel the Moon's radius

  const loc = (() => { try { return JSON.parse(localStorage.getItem("astrolab_loc") || "null"); } catch { return null; } })();
  const tz = (loc && loc.timezone) || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const clock = (d) => d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", timeZone: tz });
  const day = (d) => d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", timeZone: tz });
  const now = new Date();
  const { sun, moon, elong } = SunMoon.at(now);

  /* ---------- tonight ---------- */
  function fillTonight() {
    const ph = SkyAstro.moonPhase(sun, moon);
    const age = (elong / 360) * SYNODIC;
    let when = "";
    if (loc) {
      const up = SunMoon.alt("moon", loc, now) > HORIZON;
      const rise = SunMoon.nextCrossing("moon", loc, now, HORIZON, true);
      const set = SunMoon.nextCrossing("moon", loc, now, HORIZON, false);
      const at = (d) => (d ? `${day(d)}, ${clock(d)}` : "not in the next day");
      when = up ? `Up now · sets ${at(set)}` : `Below the horizon · rises ${at(rise)}`;
      if (up) when += ` · ${Math.round(SunMoon.alt("moon", loc, now))}° up in the ${SkyAstro.compass(SkyAstro.azimuth(moon[0], moon[1], loc.lat, loc.lon, now))}`;
    }
    $("#mnAsOf").innerHTML = loc
      ? `From ${esc(loc.label || `${loc.lat.toFixed(1)}°, ${loc.lon.toFixed(1)}°`)} · times in ${esc(tz)} · <a href="/sky">change place</a>`
      : `<a href="/sky">Set your place on The Sky</a> to see when the Moon rises and sets where you are.`;
    $("#mnTonight").innerHTML = `<div class="mn-phase">
        <span class="mn-emoji" aria-hidden="true">${ph.emoji}</span>
        <span><b>${esc(ph.name)}</b> · ${Math.round(ph.illum * 100)}% lit, ${ph.waxing ? "waxing" : "waning"}
          <small>${age.toFixed(1)} days since new Moon${when ? ` · ${esc(when)}` : ""}</small></span>
      </div>`;
  }

  /* ---------- the month's quarters ---------- */
  function fillPhases() {
    const list = SunMoon.phases(now, 31);
    $("#mnPhases").innerHTML = `<ul class="mn-phase-list">${list.map((p) =>
      `<li><span aria-hidden="true">${p.emoji}</span> <b>${esc(p.name)}</b> <span>${esc(day(p.date))}, ${esc(clock(p.date))}</span></li>`).join("")}</ul>`;
  }

  /* ---------- facts and features ---------- */
  // The terminator (day/night line) sits at selenographic longitude 90 − elong while
  // waxing (sunrise) and 270 − elong while waning (sunset); a feature near it has long shadows.
  function nearTerminator(lon) {
    if (elong < 15 || elong > 345) return false;           // too close to new Moon to see
    const term = elong < 180 ? 90 - elong : 270 - elong;
    return Math.abs(lon - term) <= 10;
  }

  function fillFacts(d) {
    $("#mnFacts").innerHTML = `<dl class="pl-facts">${d.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      <p class="pl-note">${esc(d.note)}</p>${window.Provenance ? Provenance.line(d.checked, "pl-checked") : ""}`;
    const feats = d.features.map((f) => ({ ...f, now: nearTerminator(f.lon) }))
      .sort((a, b) => b.now - a.now);
    $("#mnFeatures").innerHTML = `<div class="sn-cards">${feats.map((f) => `<article class="sn-card${f.now ? " mn-now" : ""}">
        <h3>${esc(f.name)}</h3><p>${esc(f.s)}</p>${f.now ? `<p class="mn-flag">On the day/night line tonight — long shadows, best seen now</p>` : ""}
      </article>`).join("")}</div>`;
  }

  /* ---------- missions: there now, coming, and earlier ---------- */
  async function fillMissions() {
    const el = $("#mnMissions");
    try {
      const all = (await fetch("/data/missions.json").then((r) => r.json())).filter((m) => m.dest === "moon");
      const cls = (m) => (m.status && m.status.cls) || "";
      const link = (m) => `<a href="/mission?id=${encodeURIComponent(m.id)}">${esc(m.emoji || "")} ${esc(m.name)}</a>`;
      const row = (m) => `<li><span>${link(m)} <span class="pl-status">${esc(m.status.label)}</span></span><small>${esc(m.tagline || "")}</small></li>`;
      const now = all.filter((m) => cls(m) === "active-mission"), next = all.filter((m) => cls(m) === "profile");
      const past = all.filter((m) => !now.includes(m) && !next.includes(m));
      el.innerHTML = (now.length ? `<ul class="pl-mission-list">${now.map(row).join("")}</ul>` : `<p class="pl-quiet">No spacecraft is working at the Moon right now.</p>`)
        + (next.length ? `<h3 class="mn-sub">Coming</h3><ul class="pl-mission-list">${next.map(row).join("")}</ul>` : "")
        + (past.length ? `<p class="pl-past"><b>Earlier visitors</b> ${past.map(link).join(" · ")}</p>` : "");
    } catch { el.innerHTML = `<p class="pl-quiet">Couldn't load the missions list.</p>`; }
  }

  /* ---------- headlines naming the Moon ---------- */
  async function fillNews() {
    const el = $("#mnNews");
    try {
      const r = await fetch(`${SNAPI}?title_contains=Moon&limit=6&ordering=-published_at`, { headers: { Accept: "application/json" } });
      const items = r.ok ? (await r.json()).results || [] : [];
      const date = (s) => new Date(s).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
      el.innerHTML = items.length
        ? `<ul class="pl-news-list">${items.map((a) => `<li><a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.title)}</a><small>${esc(a.news_site)} · ${esc(date(a.published_at))}</small></li>`).join("")}</ul>
          <p class="pl-quiet">Headlines naming the Moon, newest first, from the Spaceflight News API — not checked by AstroLAB.</p>`
        : `<p class="pl-quiet">No recent headlines name the Moon.</p>`;
    } catch { el.innerHTML = `<p class="pl-quiet">Headlines are unavailable right now.</p>`; }
  }

  fillTonight();
  fillPhases();
  fetch("/data/moon-facts.json").then((r) => r.json()).then(fillFacts)
    .catch(() => { $("#mnFacts").innerHTML = `<p class="pl-quiet">Couldn't load the Moon's facts right now.</p>`; });
  fillMissions();
  fillNews();
})();
