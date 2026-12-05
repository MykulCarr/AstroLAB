/* AstroLAB — Planets page: one card per planet, each linking to that planet's full page
   (/mars, /jupiter, … — planet-page.js). A card shows the headline facts.
   Old links to /planets#jupiter (RSS feed, sky alerts, bookmarks) forward to /jupiter.

     PlanetCards.render(names) → fills #plCards */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const num = (n) => Number(n).toLocaleString("en-US");

  function card(name, f, note) {
    const sub = [`${num(f.diameter_km)} km across`, f.moons ? `${num(f.moons)} moon${f.moons > 1 ? "s" : ""}` : "no moons", f.rings ? "rings" : ""].filter(Boolean).join(" · ");
    return `<a class="pl-card" href="/${name.toLowerCase()}">
      <span class="pl-card-emoji" aria-hidden="true">${esc(f.emoji || "🪐")}</span>
      <span class="pl-card-head"><b>${esc(name)}</b><small>${esc(note || sub)}</small>${note ? `<small class="pl-card-sub">${esc(sub)}</small>` : ""}</span>
    </a>`;
  }

  function forwardHash(names) {
    const h = decodeURIComponent(location.hash.slice(1)).toLowerCase();
    if (names.some((n) => n.toLowerCase() === h)) location.replace(`/${h}`);
  }

  async function render(names) {
    forwardHash(names);
    const [f, o] = await Promise.all([
      fetch("/data/planet-facts.json").then((r) => r.json()).catch(() => ({ planets: {} })),
      fetch("/data/sky-objects.json").then((r) => r.json()).catch(() => ({ objects: {} })),
    ]);
    $("#plCards").innerHTML = names.map((n) => card(n, f.planets[n] || {}, (o.objects[n] || {}).note)).join("");
  }

  window.PlanetCards = { render };
})();
