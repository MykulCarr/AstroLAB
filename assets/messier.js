/* ============================================================
   AstroLAB — Messier Catalog
   Browsable/filterable catalog of all 110 Messier objects.
   ============================================================ */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => (
    { "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

  const ICON = { galaxy: "🌀", globular: "🔵", open: "✴️", nebula: "☁️", other: "✦" };
  const CAT_LABEL = { galaxy: "Galaxies", globular: "Globulars", open: "Open clusters", nebula: "Nebulae", other: "Other" };
  const SEASONS = ["Winter", "Spring", "Summer", "Autumn"];
  const pad3 = (n) => String(n).padStart(3, "0");

  let objects = [], view = [];
  let filters = { cat: "all", season: "all", con: "all", q: "", tonight: "" };
  let sortMode = "num";
  let tonight = null;   // MessierTonight.compute() — null without a saved place
  const T = () => window.MessierTonight;

  /* ---------- filtering ---------- */
  function applyFilters() {
    const q = filters.q.trim().toLowerCase();
    view = objects.filter((o) =>
      (filters.cat === "all" || o.cat === filters.cat) &&
      (filters.season === "all" || o.season === filters.season) &&
      (filters.con === "all" || o.con === filters.con) &&
      (!filters.tonight || (tonight && tonight[o.n] && tonight[o.n].max >= 20)) &&
      (!q || `m${o.n} ${o.name} ${o.ngc} ${o.con} ${o.type}`.toLowerCase().includes(q)));
    view.sort((a, b) =>
      sortMode === "tonight" && tonight ? (tonight[b.n]?.max ?? -90) - (tonight[a.n]?.max ?? -90) :
      sortMode === "bright" ? a.mag - b.mag :
      sortMode === "name" ? (a.name || "zzz" + a.n).localeCompare(b.name || "zzz" + b.n) :
      a.n - b.n);
  }

  /* ---------- renderers ---------- */
  function renderStats() {
    const by = {};
    objects.forEach((o) => by[o.cat] = (by[o.cat] || 0) + 1);
    const pills = [`<span class="ms-stat"><b>${objects.length}</b> objects</span>`]
      .concat(Object.keys(CAT_LABEL).filter((c) => by[c]).map((c) => `<span class="ms-stat"><b>${by[c]}</b> ${esc(CAT_LABEL[c])}</span>`));
    $("#msStats").innerHTML = pills.join("");
  }

  function renderFilters() {
    const chip = (group, val, label, active) =>
      `<button class="ms-chip${active ? " active" : ""}" data-group="${group}" data-val="${esc(val)}">${esc(label)}</button>`;
    $("#msCatFilter").innerHTML = `<span class="ms-filter-label">Type</span>` +
      chip("cat", "all", "All", filters.cat === "all") +
      Object.keys(CAT_LABEL).map((c) => chip("cat", c, CAT_LABEL[c], filters.cat === c)).join("");
    $("#msSeasonFilter").innerHTML = `<span class="ms-filter-label">Season</span>` +
      chip("season", "all", "All", filters.season === "all") +
      SEASONS.map((s) => chip("season", s, s, filters.season === s)).join("") +
      // Tonight needs a place: without one, point to where it is set.
      (tonight
        ? chip("tonight", filters.tonight ? "" : "1", "🌙 Up tonight", Boolean(filters.tonight))
        : `<a class="ms-chip ms-chip-link" href="/sky">🌙 Set your place for “up tonight”</a>`);
    document.querySelectorAll(".ms-chip[data-group]").forEach((b) => b.addEventListener("click", () => {
      filters[b.dataset.group] = b.dataset.val;
      applyFilters(); renderFilters(); renderGrid();
    }));
  }

  function renderConSelect() {
    const cons = [...new Set(objects.map((o) => o.con))].sort();
    $("#msCon").innerHTML = `<option value="all">All constellations</option>` +
      cons.map((c) => `<option value="${esc(c)}"${filters.con === c ? " selected" : ""}>${esc(c)}</option>`).join("");
  }

  function renderGrid() {
    $("#msCount").textContent = `${view.length} of ${objects.length}`;
    if (!view.length) { $("#msGrid").innerHTML = `<div class="tm-state">No objects match these filters.</div>`; return; }
    $("#msGrid").innerHTML = view.map((o) => {
      const t = tonight && T().label(tonight[o.n]);
      return `
      <button class="ms-card" data-n="${o.n}">
        <span class="ms-icon ${o.cat}" aria-hidden="true">${ICON[o.cat]}</span>
        <span class="ms-card-body">
          <span class="ms-card-name"><b>M${o.n}</b>${o.name ? ` · ${esc(o.name)}` : ""}</span>
          <span class="ms-card-meta">${esc(o.type)} · ${esc(o.con)} · mag ${o.mag}</span>
          ${t ? `<span class="ms-tonight ${t.tone}">${esc(t.text)}</span>` : ""}
        </span>
      </button>`;
    }).join("");
    $("#msGrid").querySelectorAll(".ms-card").forEach((c) => c.addEventListener("click", () => openDetail(Number(c.dataset.n))));
  }

  /* ---------- detail: the shared pop-up card (astro-modal.js) ---------- */
  // "Tonight" in the detail sheet: up now, or how high it climbs and when.
  function tonightLine(o) {
    if (!tonight) return `<p class="ms-tonight-line">🌙 <a href="/sky">Set your place on The Sky</a> to see when it's up tonight.</p>`;
    const t = tonight[o.n];
    if (!t) return "";
    const now = t.now > 0 ? ` It is ${Math.round(t.now)}° up right now.` : "";
    const where = T().loc.label ? ` from ${esc(T().loc.label)}` : "";
    return t.max > 0
      ? `<p class="ms-tonight-line">🌙 Tonight${where}: highest <b>${Math.round(t.max)}°</b> at <b>${esc(T().clock(t.at))}</b>.${now}${t.max < 20 ? " Low — needs a clear, flat horizon." : ""}</p>`
      : `<p class="ms-tonight-line">🌙 Not above the horizon after dark tonight${where} — try ${esc(o.season.toLowerCase())} evenings.</p>`;
  }

  function openDetail(n) {
    const o = objects.find((x) => x.n === n);
    if (!o) return;
    // What you'll see by eye / binoculars / telescope — the same rules as the Sky chart's card.
    const see = window.SkyGuide ? SkyGuide.see({ label: `M${o.n}` }, o.type, o.mag) : [];
    AstroModal.open({
      icon: ICON[o.cat],
      title: `M${o.n}${o.name ? ` · ${o.name}` : ""}`,
      sub: `${o.type} in ${o.con}`,
      facts: [
        ["Designation", `M${o.n}${o.ngc && o.ngc !== "—" ? " · " + o.ngc : ""}`],
        ["Magnitude", String(o.mag)],
        ["Best season", o.season],
        ...see,
      ],
      body: `${o.note ? `<p>${esc(o.note)}</p>` : ""}${tonightLine(o)}`,
      actions: [
        ...(Number.isFinite(o.ra) ? [{ label: "🌌 Show on the Sky chart", primary: true,
          href: `/sky?ra=${o.ra}&dec=${o.dec}&name=${encodeURIComponent(`M${o.n}${o.name ? " " + o.name : ""}`)}` }] : []),
        { label: "Wikipedia", href: `https://en.wikipedia.org/wiki/Messier_${o.n}`, external: true },
        { label: "SEDS database", href: `http://www.messier.seds.org/m/m${pad3(o.n)}.html`, external: true },
      ],
      // Leaving the pop-up clears #m42, so the back button and a reload behave.
      onClose: () => { if (/^#m\d+$/i.test(location.hash)) history.replaceState(null, "", location.pathname + location.search); },
    });
  }

  /* ---------- boot ---------- */
  async function boot() {
    try {
      const r = await fetch("data/messier.json", { cache: "no-store" });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      objects = (await r.json()).objects || [];
    } catch (e) {
      $("#msGrid").innerHTML = `<div class="tm-state">Couldn't load the catalog (${esc(e.message)}).</div>`;
      return;
    }
    tonight = window.MessierTonight ? MessierTonight.compute(objects) : null;
    if (tonight) $("#msSort").insertAdjacentHTML("beforeend", `<option value="tonight">Highest tonight</option>`);
    renderStats();
    renderFilters();
    renderConSelect();
    applyFilters();
    renderGrid();
    $("#msSearch").addEventListener("input", (e) => { filters.q = e.target.value; applyFilters(); renderGrid(); });
    $("#msSort").addEventListener("change", (e) => { sortMode = e.target.value; applyFilters(); renderGrid(); });
    $("#msCon").addEventListener("change", (e) => { filters.con = e.target.value; applyFilters(); renderGrid(); });
    // Deep link: /messier#m42 opens that object's card (used by the Library search).
    const fromHash = () => { const m = location.hash.match(/^#m(\d+)$/i); if (m) openDetail(Number(m[1])); };
    fromHash();
    addEventListener("hashchange", fromHash);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
