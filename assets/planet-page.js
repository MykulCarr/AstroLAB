/* AstroLAB — one full page per planet (/mars, /jupiter, …), one renderer for all seven.
   Each page names its planet in <main data-planet="Mars">. Tonight and Coming up are
   planets.js, which filters itself to that planet; this fills the rest: the facts, what
   you'll see (sky-guide.js), highlights (data/planet-facts.json, from NASA's facts page),
   a timeline of past exploration and its key findings (planet-facts.json `exploration`),
   the missions there (data/missions.json) and the latest headlines naming it
   (Spaceflight News API — the page's only outside request, as on /planets). */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const SNAPI = "https://api.spaceflightnewsapi.net/v4/articles/";
  const NAME = $("main").dataset.planet;

  const num = (n) => Number(n).toLocaleString("en-US");
  const days = (h) => (h < 48 ? `${h} hours` : `${num(Math.round(h / 24))} Earth days`);
  const years = (d) => (d < 1000 ? `${num(d)} days` : `${(d / 365.25).toFixed(1)} years`);

  function factRows(f) {
    return [["Across", `${num(Math.round(f.diameter_km * 0.621371))} miles`], ["From the Sun", `${num(Math.round(f.sun_mkm * 0.621371))} million miles`],
      ["Day (sunrise to sunrise)", days(f.day_h)], ["Year", years(f.year_d)], ["Moons", f.moons ? num(f.moons) : "none"],
      ["Rings", f.rings ? "yes" : "no"], ["Average temperature", `${Math.round(f.temp_c * 1.8 + 32)} °F`]]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  }

  function fillFacts(f) {
    const see = window.SkyGuide ? SkyGuide.see({ label: NAME }) : [];
    $("#ppFacts").innerHTML = `<dl class="pl-facts">${factRows(f)}</dl>${f.note ? `<p class="pl-note">${esc(f.note)}</p>` : ""}
      ${window.Provenance ? Provenance.line(f.checked, "pl-checked") : ""}`;
    $("#ppSee").innerHTML = see.length
      ? `<ul class="pl-see">${see.map(([k, v]) => `<li><b>${esc(k)}</b> ${esc(v)}</li>`).join("")}</ul>` : "";
    const h = f.highlights || [];
    $("#ppHighlights").innerHTML = h.length
      ? `<div class="sn-cards">${h.map((x) => `<article class="sn-card"><h3>${esc(x.t)}</h3><p>${esc(x.s)}</p></article>`).join("")}</div>
        ${window.Provenance ? Provenance.line(f.highlightsChecked, "pl-checked") : ""}`
      : `<p class="pl-quiet">No highlights yet.</p>`;
  }

  /* ---------- missions: there now, and earlier visitors ---------- */
  async function fillMissions(f) {
    const el = $("#ppMissions");
    try {
      const missions = await fetch("/data/missions.json").then((r) => r.json());
      const key = NAME.toLowerCase(), fly = new Set(f.flybys || []);
      const there = missions.filter((m) => m.dest === key || fly.has(m.id));
      const now = there.filter((m) => m.dest === key && m.status && m.status.cls === "active-mission");
      // "profile" = not launched yet; it must not read as a past visitor
      const planned = there.filter((m) => m.status && m.status.cls === "profile");
      const past = there.filter((m) => !now.includes(m) && !planned.includes(m));
      const link = (m) => `<a href="/mission?id=${encodeURIComponent(m.id)}">${esc(m.emoji || "")} ${esc(m.name)}</a>`;
      // launched but not arrived: missions.json says so in `when` ("2024 – en route")
      const badge = (m) => /en route/i.test(m.when || "")
        ? `<span class="pl-status is-enroute">ON THE WAY</span>`
        : `<span class="pl-status">${esc(m.status.label)}</span>`;
      fillHistory(f, missions, link);
      el.innerHTML = (now.length
        ? `<ul class="pl-mission-list">${now.map((m) => `<li><span>${link(m)} ${badge(m)}</span><small>${esc(m.tagline || "")}</small></li>`).join("")}</ul>`
        : `<p class="pl-quiet">No spacecraft is working at ${esc(NAME)} right now.</p>`)
        + (planned.length ? `<p class="pl-past"><b>Planned</b> ${planned.map(link).join(" · ")}</p>` : "")
        + (past.length ? `<p class="pl-past"><b>Visited before by</b> ${past.map(link).join(" · ")}</p>` : "");
    } catch { el.innerHTML = `<p class="pl-quiet">Couldn't load the missions list.</p>`; $("#ppHistory").innerHTML = ""; }
  }

  /* ---------- exploration so far: a curated timeline (planet-facts.json `exploration`),
     each beat linked to its mission page, where the full story and its source live ---------- */
  function fillHistory(f, missions, link) {
    const el = $("#ppHistory");
    if (!el) return;
    const rows = (f.exploration || []).map((e) => ({ ...e, m: missions.find((m) => m.id === e.id) })).filter((e) => e.m);
    el.innerHTML = rows.length
      ? `<ol class="pp-timeline">${rows.map((e) => `<li><span class="pp-when">${esc(e.when)}</span><div>${link(e.m)}<p>${esc(e.s)}</p></div></li>`).join("")}</ol>
        ${window.Provenance ? Provenance.line(f.explorationChecked, "pl-checked") : ""}`
      : `<p class="pl-quiet">No exploration history yet.</p>`;
  }

  /* ---------- headlines naming the planet ---------- */
  async function fillNews() {
    const el = $("#ppNews");
    try {
      const r = await fetch(`${SNAPI}?title_contains=${encodeURIComponent(NAME)}&limit=6&ordering=-published_at`, { headers: { Accept: "application/json" } });
      const items = r.ok ? (await r.json()).results || [] : [];
      const date = (s) => new Date(s).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
      el.innerHTML = items.length
        ? `<ul class="pl-news-list">${items.map((a) => `<li><a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.title)}</a><small>${esc(a.news_site)} · ${esc(date(a.published_at))}</small></li>`).join("")}</ul>
          <p class="pl-quiet">Headlines naming ${esc(NAME)}, newest first, from the Spaceflight News API — not checked by AstroLAB.</p>`
        : `<p class="pl-quiet">No recent headlines name ${esc(NAME)}.</p>`;
    } catch { el.innerHTML = `<p class="pl-quiet">Headlines are unavailable right now.</p>`; }
  }

  fetch("/data/planet-facts.json").then((r) => r.json())
    .then((d) => { const f = d.planets[NAME] || {}; fillFacts(f); fillMissions(f); })
    .catch(() => { $("#ppHistory").innerHTML = ""; $("#ppFacts").innerHTML = `<p class="pl-quiet">Couldn't load this planet's facts right now.</p>`; });
  fillNews();
})();
