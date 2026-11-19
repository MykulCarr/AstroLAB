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
  let filters = { cat: "all", season: "all", con: "all", q: "" };
  let sortMode = "num";

  /* ---------- filtering ---------- */
  function applyFilters() {
    const q = filters.q.trim().toLowerCase();
    view = objects.filter((o) =>
      (filters.cat === "all" || o.cat === filters.cat) &&
      (filters.season === "all" || o.season === filters.season) &&
      (filters.con === "all" || o.con === filters.con) &&
      (!q || `m${o.n} ${o.name} ${o.ngc} ${o.con} ${o.type}`.toLowerCase().includes(q)));
    view.sort((a, b) =>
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
      SEASONS.map((s) => chip("season", s, s, filters.season === s)).join("");
    document.querySelectorAll(".ms-chip").forEach((b) => b.addEventListener("click", () => {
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
    $("#msGrid").innerHTML = view.map((o) => `
      <button class="ms-card" data-n="${o.n}">
        <span class="ms-icon ${o.cat}" aria-hidden="true">${ICON[o.cat]}</span>
        <span class="ms-card-body">
          <span class="ms-card-name"><b>M${o.n}</b>${o.name ? ` · ${esc(o.name)}` : ""}</span>
          <span class="ms-card-meta">${esc(o.type)} · ${esc(o.con)} · mag ${o.mag}</span>
        </span>
      </button>`).join("");
    $("#msGrid").querySelectorAll(".ms-card").forEach((c) => c.addEventListener("click", () => openDetail(Number(c.dataset.n))));
  }

  /* ---------- detail modal ---------- */
  function buildModal() {
    const m = document.createElement("div");
    m.className = "ms-modal"; m.id = "msModal";
    m.innerHTML = `<div class="ms-modal-sheet"><button class="ms-modal-close" aria-label="Close">×</button><div id="msModalBody"></div></div>`;
    document.body.appendChild(m);
    m.addEventListener("click", (e) => { if (e.target === m) closeModal(); });
    m.querySelector(".ms-modal-close").addEventListener("click", closeModal);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && m.classList.contains("open")) closeModal(); });
  }
  function closeModal() { $("#msModal").classList.remove("open"); document.body.style.overflow = ""; }

  function openDetail(n) {
    const o = objects.find((x) => x.n === n);
    if (!o) return;
    const rows = [
      ["Designation", `M${o.n}${o.ngc && o.ngc !== "—" ? " · " + o.ngc : ""}`],
      ["Type", o.type],
      ["Constellation", o.con],
      ["Magnitude", String(o.mag)],
      ["Best season", o.season]
    ];
    $("#msModalBody").innerHTML = `
      <div class="ms-modal-head">
        <span class="ms-icon ${o.cat} big" aria-hidden="true">${ICON[o.cat]}</span>
        <div>
          <h2>M${o.n}${o.name ? ` · ${esc(o.name)}` : ""}</h2>
          <div class="ms-modal-sub">${esc(o.type)} in ${esc(o.con)}</div>
        </div>
      </div>
      <div class="ms-facts">${rows.map(([k, v]) => `<div class="ms-fact"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`).join("")}</div>
      ${o.note ? `<p class="ms-note">${esc(o.note)}</p>` : ""}
      <div class="ms-links">
        <a class="ms-link" href="https://en.wikipedia.org/wiki/Messier_${o.n}" target="_blank" rel="noopener">Wikipedia ↗</a>
        <a class="ms-link" href="http://www.messier.seds.org/m/m${pad3(o.n)}.html" target="_blank" rel="noopener">SEDS database ↗</a>
      </div>`;
    $("#msModal").classList.add("open");
    document.body.style.overflow = "hidden";
  }

  /* ---------- boot ---------- */
  async function boot() {
    buildModal();
    try {
      const r = await fetch("data/messier.json", { cache: "no-store" });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      objects = (await r.json()).objects || [];
    } catch (e) {
      $("#msGrid").innerHTML = `<div class="tm-state">Couldn't load the catalog (${esc(e.message)}).</div>`;
      return;
    }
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
