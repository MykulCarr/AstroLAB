/* ============================================================
   AstroLAB — Glossary: searchable, category-filterable terms.
   ============================================================ */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => (
    { "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

  let terms = [], cat = "all", q = "";

  function render() {
    const ql = q.trim().toLowerCase();
    const view = terms
      .filter((x) => (cat === "all" || x.c === cat) && (!ql || `${x.t} ${x.d}`.toLowerCase().includes(ql)))
      .sort((a, b) => a.t.localeCompare(b.t));
    $("#glList").innerHTML = view.length
      ? view.map((x) => `
        <div class="gl-item">
          <div class="gl-term">${esc(x.t)} <span class="gl-cat">${esc(x.c)}</span></div>
          <div class="gl-def">${esc(x.d)}</div>
        </div>`).join("")
      : `<div class="tm-state">No terms match "${esc(q)}".</div>`;
  }

  function renderCats() {
    const cats = [...new Set(terms.map((x) => x.c))].sort();
    const chip = (val, label, active) => `<button class="ms-chip${active ? " active" : ""}" data-cat="${esc(val)}">${esc(label)}</button>`;
    $("#glCats").innerHTML = chip("all", "All", cat === "all") + cats.map((c) => chip(c, c, cat === c)).join("");
    document.querySelectorAll("#glCats .ms-chip").forEach((b) => b.addEventListener("click", () => { cat = b.dataset.cat; renderCats(); render(); }));
  }

  async function boot() {
    try {
      const r = await fetch("data/glossary.json", { cache: "no-store" });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      terms = (await r.json()).terms || [];
    } catch (e) {
      $("#glList").innerHTML = `<div class="tm-state">Couldn't load the glossary (${esc(e.message)}).</div>`;
      return;
    }
    // Deep link: /glossary?q=seeing pre-fills the search (used by the Library search).
    q = new URLSearchParams(location.search).get("q") || "";
    $("#glSearch").value = q;
    renderCats();
    render();
    $("#glSearch").addEventListener("input", (e) => { q = e.target.value; render(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
