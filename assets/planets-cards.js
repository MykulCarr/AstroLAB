/* AstroLAB — Planets page: one card per planet. Closed, a card shows the headline facts;
   opened, what you'll see (sky-guide.js), the missions there (data/missions.json) and the
   latest headlines naming it (Spaceflight News API). Both of those load on first open:
   missions.json is ~0.5 MB, and the news call is the page's only outside request.
   A link to /planets#jupiter opens and scrolls to that card.

     PlanetCards.render(names) → fills #plCards */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const SNAPI = "https://api.spaceflightnewsapi.net/v4/articles/";
  let facts = {}, notes = {}, missions = null;

  const num = (n) => Number(n).toLocaleString("en-US");
  const days = (h) => (h < 48 ? `${h} hours` : `${num(Math.round(h / 24))} Earth days`);
  const years = (d) => (d < 1000 ? `${num(d)} days` : `${(d / 365.25).toFixed(1)} years`);

  function factRows(f) {
    return [["Across", `${num(f.diameter_km)} km`], ["From the Sun", `${num(f.sun_mkm)} million km`],
      ["Day (sunrise to sunrise)", days(f.day_h)], ["Year", years(f.year_d)], ["Moons", f.moons ? num(f.moons) : "none"],
      ["Rings", f.rings ? "yes" : "no"], ["Average temperature", `${f.temp_c} °C`]]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  }

  function card(name) {
    const f = facts[name] || {}, see = window.SkyGuide ? SkyGuide.see({ label: name }) : [];
    return `<details class="pl-card" id="${name.toLowerCase()}" data-name="${esc(name)}">
      <summary><span class="pl-card-emoji" aria-hidden="true">${esc(f.emoji || "🪐")}</span>
        <span class="pl-card-head"><b>${esc(name)}</b><small>${esc(notes[name] || "")}</small></span></summary>
      <div class="pl-card-body">
        <dl class="pl-facts">${factRows(f)}</dl>
        ${f.note ? `<p class="pl-note">${esc(f.note)}</p>` : ""}
        ${see.length ? `<h3>What you'll see</h3><ul class="pl-see">${see.map(([k, v]) => `<li><b>${esc(k)}</b> ${esc(v)}</li>`).join("")}</ul>` : ""}
        <h3>Ongoing observations</h3><div class="pl-missions"><div class="tm-loading"><span class="spinner"></span> Loading missions…</div></div>
        <h3>Latest findings in the news</h3><div class="pl-news"><div class="tm-loading"><span class="spinner"></span> Loading headlines…</div></div>
        ${window.Provenance ? Provenance.line(f.checked, "pl-checked") : ""}
        <a class="btn-more pl-find-btn" href="/sky?find=${encodeURIComponent(name)}">🔭 Find ${esc(name)} on the Sky chart</a>
      </div>
    </details>`;
  }

  /* ---------- missions: there now, and earlier visitors ---------- */
  async function fillMissions(el, name) {
    try {
      missions = missions || await fetch("/data/missions.json").then((r) => r.json());
      const key = name.toLowerCase(), fly = new Set((facts[name] || {}).flybys || []);
      const there = missions.filter((m) => m.dest === key || fly.has(m.id));
      const now = there.filter((m) => m.dest === key && m.status && m.status.cls === "active-mission");
      const past = there.filter((m) => !now.includes(m));
      const link = (m) => `<a href="/missions#${encodeURIComponent(m.id)}">${esc(m.emoji || "")} ${esc(m.name)}</a>`;
      el.innerHTML = (now.length
        ? `<ul class="pl-mission-list">${now.map((m) => `<li><span>${link(m)} <span class="pl-status">${esc(m.status.label)}</span></span><small>${esc(m.tagline || "")}</small></li>`).join("")}</ul>`
        : `<p class="pl-quiet">No spacecraft is working at ${esc(name)} right now.</p>`)
        + (past.length ? `<p class="pl-past"><b>Visited before by</b> ${past.map(link).join(" · ")}</p>` : "");
    } catch { el.innerHTML = `<p class="pl-quiet">Couldn't load the missions list.</p>`; }
  }

  /* ---------- headlines naming the planet ---------- */
  async function fillNews(el, name) {
    try {
      const r = await fetch(`${SNAPI}?title_contains=${encodeURIComponent(name)}&limit=4&ordering=-published_at`, { headers: { Accept: "application/json" } });
      const items = r.ok ? (await r.json()).results || [] : [];
      const date = (s) => new Date(s).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
      el.innerHTML = items.length
        ? `<ul class="pl-news-list">${items.map((a) => `<li><a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.title)}</a><small>${esc(a.news_site)} · ${esc(date(a.published_at))}</small></li>`).join("")}</ul>
          <p class="pl-quiet">Headlines naming ${esc(name)}, newest first, from the Spaceflight News API — not checked by AstroLAB.</p>`
        : `<p class="pl-quiet">No recent headlines name ${esc(name)}.</p>`;
    } catch { el.innerHTML = `<p class="pl-quiet">Headlines are unavailable right now.</p>`; }
  }

  function onToggle(e) {
    const d = e.target;
    if (!d.open || d.dataset.loaded) return;
    d.dataset.loaded = "1";
    fillMissions(d.querySelector(".pl-missions"), d.dataset.name);
    fillNews(d.querySelector(".pl-news"), d.dataset.name);
  }

  // /planets#jupiter (from Tonight, Coming up, the RSS feed or a sky alert) opens that card.
  function openFromHash() {
    const d = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!d || !d.classList.contains("pl-card")) return;
    d.open = true;
    d.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function render(names) {
    const [f, o] = await Promise.all([
      fetch("/data/planet-facts.json").then((r) => r.json()).catch(() => ({ planets: {} })),
      fetch("/data/sky-objects.json").then((r) => r.json()).catch(() => ({ objects: {} })),
    ]);
    facts = f.planets;
    for (const n of names) notes[n] = (o.objects[n] || {}).note || "";
    const box = $("#plCards");
    box.innerHTML = names.map(card).join("");
    // `toggle` doesn't bubble, so it's bound per card.
    box.querySelectorAll(".pl-card").forEach((d) => d.addEventListener("toggle", onToggle));
    openFromHash();
    addEventListener("hashchange", openFromHash);
  }

  window.PlanetCards = { render };
})();
