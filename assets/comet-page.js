/* AstroLAB — one full page per famous comet (/halley, /hale-bopp, /3i-atlas, …), one
   renderer for all of them. Each page names its comet in <main data-comet="1P/Halley">,
   the exact `des` in data/comets-history.json (whose entry carries the matching `page`).
   The story, facts, sources and ✓ Checked line are that entry (rendered by
   comets-history.js, as its pop-up does). "Where it is now" is the comet's Minor Planet
   Center orbit from /api/comets, worked out on the page by comets.js's live card, plus a
   small orbit map when it is close enough to draw. No request leaves the site. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const DES = $("main").dataset.comet;
  const { bodyHtml, key, FACT } = window.CometsHistory;

  function fillStory(e) {
    const facts = FACT.filter(([k]) => e.facts[k]).map(([k, label]) => `<div><dt>${label}</dt><dd>${esc(e.facts[k])}</dd></div>`).join("");
    $("#ctFacts").innerHTML = `<dl class="pl-facts">${facts}</dl>`;
    $("#ctStory").innerHTML = bodyHtml(e);
  }

  // The MPC list names comets "1P/Halley" or "C/1995 O1 (Hale-Bopp)"; match the same way the hub does.
  function findOrbit(list, e) {
    const k = key(e.des);
    return list.find((c) => (k.endsWith("/") ? c.name.startsWith(k) : c.name.startsWith(k + " ") || c.name === k));
  }

  async function fillNow(e) {
    const el = $("#ctNow");
    const jpl = `https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(key(e.des).replace(/\/$/, ""))}`;
    let c = null;
    try {
      const r = await fetch("/api/comets");
      if (r.ok) c = findOrbit((await r.json()).comets, e);
    } catch { /* shown as "no orbit" below */ }
    if (!c) {
      el.innerHTML = `<p class="pl-quiet">The Minor Planet Center's daily list has no current orbit for this one${e.kind === "comet" ? " (it may have broken up, or its orbit is too old or uncertain to list)" : ""}, so its position isn't worked out here.</p>
        <div class="am-actions"><a class="am-btn" href="${jpl}" target="_blank" rel="noopener">JPL database ↗</a></div>`;
      return;
    }
    const now = Date.now();
    const o = CometOrbit.observe(c, new Date(now));
    const tonight = MessierTonight.compute([{ n: 0, ra: o.ra, dec: o.dec }]);   // null without a saved place
    const d = CometsLive.details(c, now, tonight && tonight[0]);
    const map = d.o.r <= 6 ? `<div class="cm-map ct-map">${CometMap.svg([{ c, o: d.o }], now, false)}</div>` : "";
    el.innerHTML = `<p class="am-sub">${esc(c.name)} · ${esc(d.lvl)} · mag ~${d.o.mag.toFixed(1)} now (predicted)</p>
      <div class="ct-now-cols"><div class="am-facts">${CometsLive.factRows(d.facts)}</div>${map}</div>
      ${map ? "" : `<p class="pl-quiet">${d.o.r.toFixed(1)} AU from the Sun — beyond the orbit map, which reaches out to 6 AU.</p>`}
      <div class="am-actions">${d.actions.map((a) => `<a class="am-btn${a.primary ? " primary" : ""}" href="${esc(a.href)}"${a.external ? ' target="_blank" rel="noopener"' : ""}>${esc(a.label)}${a.external ? " ↗" : ""}</a>`).join("")}</div>
      <p class="pl-quiet">Worked out on this page from the Minor Planet Center's orbit. Brightness is a forecast from its fitted formula; comets often run a magnitude or two away from it.</p>`;
  }

  async function boot() {
    const d = await fetch("/data/comets-history.json").then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const e = d && d.comets.find((x) => x.des === DES);
    if (!e) { $("#ctStory").innerHTML = `<p class="pl-quiet">This comet's story couldn't be loaded just now.</p>`; return; }
    fillStory(e);
    fillNow(e);
  }
  boot();
})();
