/* Currents — the expanded view of a program card.
   Detail lives in data/currents-detail.json, keyed by the program's exact name
   in currents.js, so the 56-card list stays one lean file and only the big
   programs carry a story. currents.js asks for the data once at load, shows a
   "More" button on cards that have an entry, and calls html() when one opens.
     CurrentsDetail.load() → Promise<{ [name]: { story, stats, links } }>
     CurrentsDetail.html(d) → the timeline + numbers + links block */
(() => {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  // A missing or broken file just means no "More" buttons — the cards still work.
  const load = () => fetch("data/currents-detail.json")
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}));

  function html(d) {
    const beats = (d.story || []).map((b) => `
      <li class="cur-beat">
        <span class="cur-beat-date">${esc(b.date)}</span>
        <strong>${esc(b.heading)}</strong>
        <p>${esc(b.body)}</p>
      </li>`).join("");
    const stats = (d.stats || []).map((s) => `
      <div class="cur-num"><span>${esc(s.label)}</span><b>${esc(s.value)}</b>${s.note ? `<em>${esc(s.note)}</em>` : ""}</div>`).join("");
    const links = (d.links || []).map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a></li>`).join("");
    return `
      <div class="cur-detail">
        ${beats ? `<section><h4>The story so far</h4><ol class="cur-beats">${beats}</ol></section>` : ""}
        <aside>
          ${stats ? `<section><h4>By the numbers</h4><div class="cur-nums">${stats}</div></section>` : ""}
          ${links ? `<section><h4>Sources &amp; more</h4><ul class="cur-links">${links}</ul></section>` : ""}
        </aside>
      </div>`;
  }

  window.CurrentsDetail = { load, html };
})();
