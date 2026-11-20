/* ============================================================
   AstroLAB — Glossary: an A–Z list. Each row is a term and a one-line gist;
   tapping it opens the term's pop-up (glossary-link.js — the same one every page
   uses), with related terms to tap through. Search matches definitions too.
   Deep link: /glossary?q=seeing — opens that term's pop-up if it is one, otherwise
   fills the search.
   ============================================================ */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => (
    { "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

  let terms = [], cat = "all", q = "";

  // The gist: the definition's first sentence, kept short enough for one line.
  // "e.g." and "i.e." are not sentence ends ("A lens that multiplies focal length (e.g." was).
  const gist = (d) => {
    const s = String(d).replace(/\b(e\.g|i\.e)\./g, "$1\u0001").split(/(?<=[.!?])\s/)[0].replace(/\s+—.*$/, "").replace(/\u0001/g, ".");
    return s.length > 110 ? s.slice(0, 107).replace(/\s+\S*$/, "") + "…" : s;
  };
  const letter = (t) => t.t[0].toUpperCase();

  function render() {
    const ql = q.trim().toLowerCase();
    const view = terms
      .filter((x) => (cat === "all" || x.c === cat) && (!ql || `${x.t} ${x.d}`.toLowerCase().includes(ql)))
      .sort((a, b) => a.t.localeCompare(b.t));
    const letters = [...new Set(terms.map(letter))].sort();
    const shown = new Set(view.map(letter));
    $("#glAz").innerHTML = letters.map((L) => shown.has(L)
      ? `<a href="#gl-${L}" class="gl-az-on">${L}</a>` : `<span>${L}</span>`).join("");
    if (!view.length) { $("#glList").innerHTML = `<div class="tm-state">No terms match "${esc(q)}".</div>`; return; }
    let html = "", cur = "";
    for (const x of view) {
      if (letter(x) !== cur) { cur = letter(x); html += `<h2 class="gl-letter" id="gl-${cur}">${cur}</h2>`; }
      html += `<button type="button" class="gl-row" data-term="${esc(x.t)}">
        <span class="gl-row-t">${esc(x.t)}</span><span class="gl-row-g">${esc(gist(x.d))}</span>
        <span class="gl-cat">${esc(x.c)}</span></button>`;
    }
    $("#glList").innerHTML = html;
  }

  function renderCats() {
    const cats = [...new Set(terms.map((x) => x.c))].sort();
    const chip = (val, label, active) => `<button class="ms-chip${active ? " active" : ""}" data-cat="${esc(val)}">${esc(label)}</button>`;
    $("#glCats").innerHTML = chip("all", "All", cat === "all") + cats.map((c) => chip(c, c, cat === c)).join("");
  }

  async function boot() {
    if (!window.Glossary) { $("#glList").innerHTML = `<div class="tm-state">Couldn't load the glossary.</div>`; return; }
    terms = await Glossary.load();
    if (!terms.length) { $("#glList").innerHTML = `<div class="tm-state">Couldn't load the glossary just now.</div>`; return; }
    // Deep link: an exact term opens its pop-up; anything else becomes the search.
    const asked = new URLSearchParams(location.search).get("q") || "";
    const hit = terms.find((x) => x.t.toLowerCase() === asked.toLowerCase());
    if (!hit) { q = asked; $("#glSearch").value = q; }
    renderCats();
    render();
    if (hit) Glossary.open(hit);
    $("#glSearch").addEventListener("input", (e) => { q = e.target.value; render(); });
    $("#glCats").addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (b) { cat = b.dataset.cat; renderCats(); render(); } });
    $("#glList").addEventListener("click", (e) => { const r = e.target.closest("[data-term]"); if (r) Glossary.open(r.dataset.term); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
