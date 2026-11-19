/* AstroLAB — the "Jump to" picker at the top of the Sky page's side column.
   ------------------------------------------------------------
   Compact by default: one row of category chips, nothing else. Tapping a chip
   opens that category's list (tap it again to fold it away); the open
   category is remembered per browser.

   Constellations come from the chart's own data (all 88, via SkyCatalog):
   each row flies to the whole constellation, zoomed to fit, and folds out its
   brightest stars, each of which flies to that star. Every jump also opens
   the info card. The other categories list the hand-made targets in sky.js.

     SkyJump.init({ mount, targets, fly, show }) */
(() => {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const KEY = "astrolab_sky_cat";
  const CATS = [
    ["Solar System", "Planets"], ["Bright Stars", "Stars"], ["Constellations", "Constellations"],
    ["Galaxies", "Galaxies"], ["Nebulae", "Nebulae"], ["Star Clusters", "Clusters"],
  ];
  let o = null, cons = [], active = null;

  const remember = (v) => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch { /* private mode */ } };

  function listHtml(cat) {
    if (cat === "Constellations") {
      if (!cons.length) return `<p class="sky-tn-empty">Loading constellations…</p>`;
      return `<ul class="sky-cons">${cons.map((c, i) => `
        <li class="sky-con">
          <div class="sky-con-row">
            <button type="button" class="sky-con-go" data-con="${i}">${esc(c.label)}</button>
            ${c.stars.length ? `<button type="button" class="sky-con-more" data-more="${i}" aria-expanded="false" aria-label="Stars of ${esc(c.label)}">${c.stars.length} stars ▾</button>` : ""}
          </div>
          <div class="sky-con-stars" hidden></div>
        </li>`).join("")}</ul>`;
    }
    const ids = o.targets.map((t, i) => [t, i]).filter(([t]) => t.cat === cat);
    return `<div class="sky-tgrid">${ids.map(([t, i]) => `<button type="button" class="sky-tbtn" data-tid="${i}">${esc(t.label)}</button>`).join("")}</div>`;
  }

  function render() {
    o.mount.innerHTML = `
      <h3 class="sky-tn-h">Jump to</h3>
      <div class="sky-jump-cats">${CATS.map(([c, short]) => `<button type="button" class="sky-chip${c === active ? " is-on" : ""}" data-cat="${esc(c)}" aria-pressed="${c === active}">${esc(short)}</button>`).join("")}</div>
      <div class="sky-jump-list"${active ? "" : " hidden"}>${active ? listHtml(active) : ""}</div>`;
    if (window.SkyInfo) SkyInfo.markUp(o.mount);
  }

  const go = (t) => { o.fly(t); o.show(t); };

  function onClick(e) {
    const chip = e.target.closest(".sky-chip");
    if (chip) { active = chip.dataset.cat === active ? null : chip.dataset.cat; remember(active); render(); return; }
    const tb = e.target.closest(".sky-tbtn[data-tid]");
    if (tb) { go(o.targets[+tb.dataset.tid]); return; }
    const cg = e.target.closest(".sky-con-go");
    if (cg) { go(cons[+cg.dataset.con]); return; }
    const more = e.target.closest(".sky-con-more");
    if (more) {
      const c = cons[+more.dataset.more], box = more.closest(".sky-con").querySelector(".sky-con-stars");
      const open = box.hidden;
      if (open && !box.innerHTML) {
        box.innerHTML = c.stars.map((s, j) => `<button type="button" class="sky-tbtn sky-star" data-con="${more.dataset.more}" data-star="${j}">${esc(s.label)}<small>${s.mag.toFixed(1)}</small></button>`).join("");
      }
      box.hidden = !open;
      more.setAttribute("aria-expanded", String(open));
      return;
    }
    const st = e.target.closest(".sky-star");
    if (st) go(cons[+st.dataset.con].stars[+st.dataset.star]);
  }

  function init(opts) {
    o = opts;
    if (!o.mount) return;
    try { active = localStorage.getItem(KEY); } catch { active = null; }
    if (!CATS.some(([c]) => c === active)) active = null;
    o.mount.addEventListener("click", onClick);
    render();
    if (window.SkyCatalog) SkyCatalog.load().then((d) => { cons = d.cons; if (active === "Constellations") render(); });
  }

  window.SkyJump = { init };
})();
