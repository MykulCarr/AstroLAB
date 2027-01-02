/* AstroLAB — Library: one search across the whole reference side of the site, and
   an index of it grouped by type. Everything comes from files the site already
   serves (data/*.json, the chart's own constellation list, guides.html), read in the
   browser — no new requests leave the site. Each entry links straight to its item:
   /messier#m42, /mission?id=<id>, /guides#<id>, /glossary?q=<term>, /sky?find=<name>. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const enc = encodeURIComponent;
  const stripIcon = (s) => String(s).replace(/^[^\w(]+\s*/u, "");   // "☄️ Quadrantids" → "Quadrantids"
  const get = (url, as = "json") => fetch(url).then((r) => (r.ok ? r[as]() : null)).catch(() => null);

  /* Each type: where it lives, and how to turn its source file into entries
     { name, sub, text (extra words to search), href }. */
  const TYPES = [
    { key: "messier", ico: "🌌", title: "Deep-sky objects", page: "/messier", pageName: "Messier Catalog",
      load: async () => ((await get("/data/messier.json"))?.objects || []).sort((a, b) => a.mag - b.mag).map((o) => ({
        name: `M${o.n} ${o.name || ""}`.trim(), sub: `${o.type} in ${o.con}`, text: `${o.ngc} ${o.cat} ${o.season}`, href: `/messier#m${o.n}` })) },
    { key: "sky", ico: "🪐", title: "Sun, Moon, planets & showpieces", page: "/sky", pageName: "The Sky",
      load: async () => Object.entries((await get("/data/sky-objects.json"))?.objects || {}).map(([name, o]) => ({
        name, sub: o.type, text: o.note, href: `/sky?find=${enc(name)}` })) },
    { key: "planets", ico: "🪐", title: "Planets", page: "/planets", pageName: "Planets",
      load: async () => Object.entries((await get("/data/planet-facts.json"))?.planets || {}).map(([name, p]) => ({
        name, sub: `${p.moons ? `${p.moons} moons` : "no moons"} · ${Math.round(p.diameter_km * 0.621371).toLocaleString("en-US")} miles across`, text: `planet ${p.note || ""}`, href: `/${name.toLowerCase()}` })) },
    { key: "cons", ico: "⭐", title: "Constellations", page: "/sky", pageName: "The Sky",
      load: async () => ((await get("/assets/vendor/d3-celestial-0.7.35/data/constellations.json"))?.features || [])
        .map((f) => f.properties).sort((a, b) => a.name.localeCompare(b.name)).map((p) => ({
          name: p.name, sub: p.en && p.en !== p.name ? `“${p.en}”` : "Constellation", text: `${p.desig} ${p.gen}`, href: `/sky?find=${enc(p.name)}` })) },
    { key: "missions", ico: "🗺️", title: "Missions", page: "/missions", pageName: "Missions",
      load: async () => ((await get("/data/missions.json")) || []).map((m) => ({
        name: m.name, sub: [m.operator, m.when].filter(Boolean).join(" · "), text: `${m.tagline || ""} ${m.vehicle || ""}`, href: `/mission?id=${enc(m.id)}` })) },
    { key: "events", ico: "📅", title: "Sky events", page: "/thismonth", pageName: "This Month's Sky",
      load: async () => { const d = await get("/data/astronomy-events.json"); return [...(d?.recurringEvents || []), ...(d?.events || [])].map((e) => ({
        name: stripIcon(e.title), sub: e.dateDisplay || e.date, text: `${e.type} ${e.description || ""}`, href: "/thismonth" })); } },
    { key: "guides", ico: "🔭", title: "Observing guides", page: "/guides", pageName: "Observing Guides",
      // Read straight from guides.html so a new guide shows up here without a second list to keep.
      load: async () => { const html = await get("/guides", "text"); if (!html) return [];
        return [...new DOMParser().parseFromString(html, "text/html").querySelectorAll("details.guide[id]")].map((d) => ({
          name: d.querySelector(".g-title")?.textContent || d.id, sub: d.querySelector(".g-sub")?.textContent || "", text: d.textContent.slice(0, 600), href: `/guides#${d.id}` })); } },
    { key: "glossary", ico: "📓", title: "Glossary", page: "/glossary", pageName: "Glossary",
      load: async () => ((await get("/data/glossary.json"))?.terms || []).sort((a, b) => a.t.localeCompare(b.t)).map((t) => ({
        name: t.t, sub: t.c, text: t.d, href: `/glossary?q=${enc(t.t)}` })) },
    { key: "lookalikes", ico: "👁️", title: "What did I see?", page: "/skywatch", pageName: "Skywatch",
      load: async () => ((await get("/data/uap.json"))?.lookalikes || []).map((l) => ({
        name: l.name, sub: `lasts ${l.time}`, text: l.look, href: "/skywatch" })) },
    { key: "deepsky", ico: "🌀", title: "Deep sky topics", page: "/deepsky", pageName: "Deep Sky",
      load: async () => ((await get("/data/deepsky.json"))?.topics || []).flatMap((t) => [
        { name: t.name, sub: "Deep Sky topic", text: `${t.headline} ${t.whatItIs}`, href: `/deepsky#${enc(t.id)}` },
        ...t.examples.map((e) => ({ name: e.name, sub: `Example · ${t.name}`, text: e.what, href: `/deepsky#${enc(t.id)}` }))]) },
    { key: "currents", ico: "🌊", title: "Observatories & surveys", page: "/currents", pageName: "Currents",
      load: async () => Object.keys((await get("/data/currents-detail.json")) || {}).filter((k) => !k.startsWith("_")).map((name) => ({
        name, sub: "Detail view on Currents", text: "", href: `/currents#${enc(name)}` })) },
    { key: "tools", ico: "🧰", title: "Tools", page: "/sky", pageName: "The Sky",
      load: async () => [
        { name: "Sky chart", sub: "Interactive map of tonight's sky", text: "star map planisphere", href: "/sky" },
      ] },
    // Where each section's data comes from: searchable by provider ("NOAA", "JPL").
    { key: "sources", ico: "🔎", title: "Where the data comes from", page: "/sources", pageName: "Sources & Freshness",
      load: async () => ((await get("/data/sources.json"))?.sections || []).map((s) => ({
        name: s.name, sub: s.source, text: s.how, href: "/sources" })) },
  ];

  const index = {};   // key → entries

  /* ---------- browse by type ---------- */
  function renderBrowse() {
    $("#libIndex").innerHTML = TYPES.map((t) => {
      const items = index[t.key];
      const n = items ? items.length : null;
      const sample = (items || []).slice(0, 4).map((e) => `<a href="${esc(e.href)}">${esc(e.name)}</a>`).join("");
      return `<section class="lib-type">
        <h2><span aria-hidden="true">${t.ico}</span> ${esc(t.title)} <span class="lib-n">${n == null ? "…" : n}</span></h2>
        <div class="lib-sample">${sample || (n === 0 ? `<span class="lib-dim">Couldn't load just now.</span>` : `<span class="lib-dim">Loading…</span>`)}</div>
        <a class="lib-go" href="${esc(t.page)}">${esc(t.pageName)} →</a>
      </section>`;
    }).join("");
  }

  /* ---------- search ---------- */
  // Rank: name starts with the query, then a word in the name does, then the name
  // contains it, then only the description does. Every word typed must match.
  function score(e, words) {
    const name = e.name.toLowerCase(), all = `${name} ${e.sub} ${e.text}`.toLowerCase();
    let s = 0;
    for (const w of words) {
      if (!all.includes(w)) return 0;
      s += name.startsWith(w) ? 4 : new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(name) ? 3 : name.includes(w) ? 2 : 1;
    }
    return s;
  }
  function search(q) {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const out = $("#libResults");
    if (!words.length) { out.hidden = true; $("#libIndex").hidden = false; return; }
    const hits = [];
    TYPES.forEach((t) => (index[t.key] || []).forEach((e) => { const s = score(e, words); if (s) hits.push({ e, t, s }); }));
    hits.sort((a, b) => b.s - a.s || a.e.name.localeCompare(b.e.name));
    out.hidden = false;
    $("#libIndex").hidden = true;
    out.innerHTML = hits.length
      ? `<div class="lib-count">${hits.length > 40 ? `Top 40 of ${hits.length}` : hits.length} match${hits.length === 1 ? "" : "es"}</div>` +
        hits.slice(0, 40).map(({ e, t }) => `<a class="lib-hit" href="${esc(e.href)}">
          <span class="lib-hit-ico" aria-hidden="true">${t.ico}</span>
          <span class="lib-hit-main"><b>${esc(e.name)}</b><small>${esc(e.sub)}</small></span>
          <span class="lib-tag">${esc(t.title)}</span></a>`).join("")
      : `<div class="lib-count">Nothing matches “${esc(q)}”. Try fewer words, or a catalog number like M31.</div>`;
  }

  const box = $("#libSearch");
  box.addEventListener("input", () => search(box.value));
  box.addEventListener("keydown", (ev) => {   // Enter opens the top result
    if (ev.key !== "Enter") return;
    const first = $("#libResults .lib-hit");
    if (first) location.href = first.getAttribute("href");
  });

  renderBrowse();
  TYPES.forEach(async (t) => {
    try { index[t.key] = await t.load(); } catch { index[t.key] = []; }
    renderBrowse();
    if (box.value) search(box.value);
  });
})();
