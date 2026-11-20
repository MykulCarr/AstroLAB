/* AstroLAB — Observing Guides as cards that open a wide reading pop-up.
   The guides stay in the page as <details> (so they read without scripts and to
   crawlers); this builds a card for each — icon, title, what it covers, about how
   long it takes to read — hides the list, and opens a guide in astro-modal.js.
   Deep link /guides#collimation (the Library search uses these) opens that guide. */
(() => {
  "use strict";
  const list = document.getElementById("guideList");
  const grid = document.getElementById("guideCards");
  if (!list || !grid || !window.AstroModal) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const guides = [...list.querySelectorAll("details.guide[id]")].map((d) => {
    const body = d.querySelector(".guide-body");
    const words = (body?.textContent || "").trim().split(/\s+/).length;
    return {
      id: d.id, body,
      ico: d.querySelector(".g-ico")?.textContent || "🔭",
      title: d.querySelector(".g-title")?.textContent || d.id,
      sub: d.querySelector(".g-sub")?.textContent || "",
      mins: Math.max(1, Math.round(words / 200)),   // ~200 words a minute
    };
  });

  grid.innerHTML = guides.map((g) => `
    <button type="button" class="guide-card" data-guide="${esc(g.id)}">
      <span class="guide-card-ico" aria-hidden="true">${esc(g.ico)}</span>
      <span class="guide-card-t">${esc(g.title)}</span>
      <span class="guide-card-s">${esc(g.sub)}</span>
      <span class="guide-card-m">${g.mins} min read</span>
    </button>`).join("");
  list.hidden = true;   // the cards replace it on screen; it stays as the source

  function open(id) {
    const g = guides.find((x) => x.id === id);
    if (!g) return;
    AstroModal.open({
      icon: g.ico, title: g.title, sub: `${g.sub} · ${g.mins} min read`, wide: true,
      body: `<div class="guide-body guide-read">${g.body.innerHTML}</div>`,
      onClose: () => { if (location.hash === `#${id}`) history.replaceState(null, "", location.pathname); },
    });
  }

  grid.addEventListener("click", (e) => { const c = e.target.closest("[data-guide]"); if (c) { history.replaceState(null, "", `#${c.dataset.guide}`); open(c.dataset.guide); } });
  const fromHash = () => open(decodeURIComponent(location.hash.slice(1)));
  if (location.hash) fromHash();
  addEventListener("hashchange", fromHash);
})();
