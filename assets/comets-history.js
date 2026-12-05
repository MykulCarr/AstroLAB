/* AstroLAB — Comets page: "Historical comets".
   data/comets-history.json: ~56 comets researched from official sources and then
   adversarially fact-checked (see its _note). Cards in a filterable grid; each opens
   the shared pop-up with its story, facts, what study found, sources, the ✓ Checked
   line (provenance.js) and — never hidden — what could not be confirmed.

     CometsHistory.init({ comets, open(c) })
       comets — the MPC list, so a comet that still has an orbit gets "Where is it now"
       open   — comets.js's live pop-up for one comet
   An entry with `page` (e.g. "halley") has its own full page (/halley, comet-page.js),
   so its card is a link there instead. bodyHtml/key/FACT/ICON are shared with that page. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const FILTERS = [
    ["all", "All"], ["great", "Great comets"], ["visited", "Visited"], ["shower", "Meteor showers"],
    ["earth", "Close to Earth"], ["sungrazer", "Sungrazers"], ["breakup", "Break-ups"],
    ["interstellar", "Interstellar"], ["record", "Records"],
  ];
  const ICON = { comet: "☄️", "interstellar object": "🌌", "rock comet (asteroid)": "🪨", "centaur comet": "💥" };
  const FACT = [["discovered", "Discovered"], ["period", "Period"], ["perihelion", "Closest to Sun"],
    ["closestToEarth", "Closest to Earth"], ["peakMagnitude", "Brightest"], ["nucleus", "Nucleus"]];

  let all = [], mpc = [], openLive = () => {}, filter = "all", newestFirst = false;

  // "C/1995 O1 (Hale-Bopp)" and "1P/Halley" → the part the MPC list starts with.
  const key = (des) => des.replace(/\s*\(.*\)\s*$/, "").replace(/^(\d+[PDI])\/.*/, "$1/").trim();
  const liveOrbit = (e) => { const k = key(e.des); return mpc.find((c) => (k.endsWith("/") ? c.name.startsWith(k) : c.name.startsWith(k + " ") || c.name === k)); };

  function render() {
    const list = all.map((e, i) => [e, i]).filter(([e]) => filter === "all" || e.tags.includes(filter));
    if (newestFirst) list.reverse();
    $("#cmHistMeta").textContent = `${list.length} of ${all.length} · researched and fact-checked from official sources`;
    $("#cmHistFilters").innerHTML = FILTERS.map(([k, label]) => {
      const n = k === "all" ? all.length : all.filter((e) => e.tags.includes(k)).length;
      return n ? `<button type="button" class="ms-chip${filter === k ? " active" : ""}" data-hf="${k}">${esc(label)} <small>${n}</small></button>` : "";
    }).join("") + `<button type="button" class="ms-chip cm-hist-sort" data-hsort="1">${newestFirst ? "Newest first ↓" : "Oldest first ↑"}</button>`;
    $("#cmHist").innerHTML = list.map(([e, i]) => `
      <${e.page ? `a href="/${esc(e.page)}"` : `button type="button" data-hist="${i}"`} class="cm-hist-card">
        <span class="cm-hist-top"><span class="cm-hist-year">${esc(e.year)}</span><span aria-hidden="true">${ICON[e.kind] || "☄️"}</span></span>
        <b>${esc(e.name)}</b><small class="cm-hist-des">${esc(e.des)}</small>
        <span class="cm-hist-line">${esc(e.headline)}</span>${e.page ? `<span class="cm-hist-page">Full page →</span>` : ""}
      </${e.page ? "a" : "button"}>`).join("");
  }

  // Story, firsts, what study found, ✓ Checked, sources and what couldn't be confirmed.
  function bodyHtml(e) {
    const paras = String(e.story).split(/\n\s*\n/).map((p) => `<p>${esc(p)}</p>`).join("");
    return `<p class="cm-why">${esc(e.headline)}</p>${paras}
      ${e.firsts.length ? `<p><b>Firsts</b></p><ul class="am-list">${e.firsts.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
      ${e.studied ? `<div class="cm-found"><b>What's been found</b><p>${esc(e.studied)}</p></div>` : `<p class="cm-unstudied">Not studied up close by a spacecraft.</p>`}
      ${window.Provenance ? Provenance.line(e.checked, "cm-checked") : ""}
      <details class="cm-sources"><summary>Sources (${e.sources.length})</summary><ul>${e.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)} ↗</a></li>`).join("")}</ul></details>
      ${e.unconfirmed.length ? `<details class="cm-sources"><summary>Couldn't be confirmed, so left out (${e.unconfirmed.length})</summary><ul>${e.unconfirmed.map((u) => `<li>${esc(u)}</li>`).join("")}</ul></details>` : ""}`;
  }

  function openEntry(e) {
    const live = liveOrbit(e);
    AstroModal.open({
      icon: ICON[e.kind] || "☄️", title: e.name,
      sub: `${e.des} · ${e.year}${e.kind !== "comet" ? ` · ${e.kind}` : ""}`,
      facts: FACT.map(([k, label]) => [label, e.facts[k]]),
      body: bodyHtml(e),
      actions: [
        ...(live ? [{ label: "💫 Where is it now", primary: true, onClick: () => openLive(live) }] : []),
        { label: "JPL database", href: `https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(key(e.des).replace(/\/$/, ""))}`, external: true },
      ],
    });
  }

  async function init({ comets, open }) {
    mpc = comets; openLive = open;
    const d = await fetch("/data/comets-history.json").then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if (!d) { $("#cmHist").innerHTML = `<div class="tm-state">The historical comets couldn't be loaded just now.</div>`; return; }
    all = d.comets;
    render();
    $("#cmHistFilters").addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-hf],[data-hsort]");
      if (!b) return;
      if (b.dataset.hsort) newestFirst = !newestFirst; else filter = b.dataset.hf;
      render();
    });
    $("#cmHist").addEventListener("click", (ev) => { const c = ev.target.closest("[data-hist]"); if (c) openEntry(all[+c.dataset.hist]); });
  }

  window.CometsHistory = { init, bodyHtml, key, FACT, ICON };
})();
