/* AstroLAB — the "Jump to" picker at the top of the Sky page's side column.
   ------------------------------------------------------------
   Two dropdowns — Type, then Object — and a detail panel for what is chosen.
   Native <select>s on purpose: on a phone they open the system picker, which
   beats any custom list for a thumb; CSS gives them the dark look.

   Choosing an object flies the chart there and opens its info card. The
   detail panel adds what the card can't hold: for a constellation, its
   English meaning and brightest stars as chips (each flies to that star);
   for anything else, where it is right now and when it rises and sets.

   Constellations (all 88) and their stars come from SkyCatalog; the other
   types list the hand-made targets in sky.js. The chosen type is remembered.

     SkyJump.init({ mount, targets, fly, show, where }) */
(() => {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const KEY = "astrolab_sky_cat";
  const TYPES = [
    ["Solar System", "Planets, Sun & Moon"], ["Bright Stars", "Bright stars"], ["Constellations", "Constellations (88)"],
    ["Galaxies", "Galaxies"], ["Nebulae", "Nebulae"], ["Star Clusters", "Star clusters"],
  ];
  let o = null, cons = [], type = "", picked = null;

  const remember = (v) => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch { /* private mode */ } };
  const itemsOf = (t) => (t === "Constellations" ? cons : o.targets.filter((x) => x.cat === t));

  function objectOptions() {
    if (!type) return `<option value="">Choose a type first</option>`;
    const list = itemsOf(type);
    if (!list.length) return `<option value="">Loading…</option>`;
    return `<option value="">Choose ${type === "Constellations" ? "a constellation" : "an object"}…</option>` +
      list.map((x, i) => `<option value="${i}"${picked === x ? " selected" : ""}>${esc(x.label)}${x.en ? ` — ${esc(x.en)}` : ""}</option>`).join("");
  }

  function detail() {
    if (!picked) return "";
    const where = o.where ? o.where(picked) : "";
    if (type === "Constellations") {
      return `<div class="sky-jd">
        <div class="sky-jd-head"><b>${esc(picked.label)}</b>${picked.en ? `<span>${esc(picked.en)}</span>` : ""}</div>
        ${where}
        ${picked.stars.length ? `<p class="sky-jd-sub">Brightest stars — tap to fly there</p>
        <div class="sky-jd-chips">${picked.stars.map((s, j) => `<button type="button" class="sky-jd-chip" data-star="${j}">${esc(s.label)}<small>${s.mag.toFixed(1)}</small></button>`).join("")}</div>` : ""}
      </div>`;
    }
    return `<div class="sky-jd"><div class="sky-jd-head"><b>${esc(picked.label)}</b></div>${where}</div>`;
  }

  function render() {
    o.mount.innerHTML = `
      <h3 class="sky-tn-h">Jump to</h3>
      <div class="sky-jump-row">
        <label class="sky-sel"><span>Type</span>
          <select class="sky-jump-type"><option value="">Choose a type…</option>${TYPES.map(([v, l]) => `<option value="${esc(v)}"${v === type ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>
        </label>
        <label class="sky-sel"><span>Object</span>
          <select class="sky-jump-obj"${type ? "" : " disabled"}>${objectOptions()}</select>
        </label>
      </div>
      <div class="sky-jump-detail">${detail()}</div>`;
  }

  const go = (t) => { o.fly(t); o.show(t); };

  function onChange(e) {
    if (e.target.classList.contains("sky-jump-type")) {
      type = e.target.value; picked = null; remember(type); render();
      o.mount.querySelector(".sky-jump-obj")?.focus();
    } else if (e.target.classList.contains("sky-jump-obj")) {
      const x = itemsOf(type)[+e.target.value];
      if (!x) return;
      picked = x; render(); go(x);
    }
  }

  function onClick(e) {
    const chip = e.target.closest(".sky-jd-chip");
    if (chip && picked && picked.stars) go(picked.stars[+chip.dataset.star]);
  }

  // Keep the detail honest when the chart's time or place changes.
  const refresh = () => { if (o && picked) { const d = o.mount.querySelector(".sky-jump-detail"); if (d) d.innerHTML = detail(); } };

  function init(opts) {
    o = opts;
    if (!o.mount) return;
    try { type = localStorage.getItem(KEY) || ""; } catch { type = ""; }
    if (!TYPES.some(([v]) => v === type)) type = "";
    o.mount.addEventListener("change", onChange);
    o.mount.addEventListener("click", onClick);
    render();
    if (window.SkyCatalog) SkyCatalog.load().then((d) => { cons = d.cons; if (type === "Constellations") render(); });
  }

  window.SkyJump = { init, refresh };
})();
