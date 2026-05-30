/* ============================================================
   AstroLAB — Observatory gallery
   Loads data/observatory.json, renders a filterable grid with a
   lightbox. Captures with an empty `src` show a styled placeholder
   (ready to swap for real R2 media once the backend lands).
   ============================================================ */
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => (
    { "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

  const TYPE_LABELS = { planet: "Planets", lunar: "Moon", dso: "Deep Sky", solar: "Sun" };

  let captures = [];      // all
  let view = [];          // filtered
  let filters = { type: "all", camera: "all" };
  let lbIndex = -1;

  const fmtDate = (iso) => {
    const d = new Date(iso + "T00:00:00");
    return isNaN(d) ? iso : d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  };

  function targetEmoji(c) {
    const t = (c.target || "").toLowerCase();
    if (/saturn/.test(t)) return "🪐";
    if (/jupiter/.test(t)) return "🪐";
    if (/mars/.test(t)) return "🔴";
    if (/venus|mercury/.test(t)) return "🌑";
    if (/sun/.test(t)) return "☀️";
    if (/moon/.test(t)) return "🌙";
    if (/orion|nebula/.test(t)) return "🌌";
    if (/pleiades|cluster|m\d/.test(t)) return "⭐";
    return ({ planet: "🪐", lunar: "🌙", dso: "🌌", solar: "☀️" })[c.type] || "🔭";
  }

  const mediaBadge = (c) => c.media === "video" ? `<span class="obs-badge">🎬 Video</span>` : `<span class="obs-badge">📷 Photo</span>`;

  function thumbHTML(c, big = false) {
    if (c.src) {
      return c.media === "video" && big
        ? `<video src="${esc(c.src)}" controls playsinline></video>`
        : `<img src="${esc(c.src)}" alt="${esc(c.title)}" loading="lazy" />`;
    }
    return `<div class="obs-ph ${esc(c.type)}"><span class="orb">${targetEmoji(c)}</span></div>`;
  }

  /* ---------- filtering ---------- */
  function applyFilters() {
    view = captures.filter(c =>
      (filters.type === "all" || c.type === filters.type) &&
      (filters.camera === "all" || c.camera === filters.camera));
  }

  function renderChips() {
    const types = [...new Set(captures.map(c => c.type))];
    const cams = [...new Set(captures.map(c => c.camera))];
    const chip = (group, val, label, active) =>
      `<button class="obs-chip${active ? " active" : ""}" data-group="${group}" data-val="${esc(val)}">${esc(label)}</button>`;

    $("#obsTypeFilter").innerHTML =
      `<span class="obs-filter-label">Type</span>` +
      chip("type", "all", "All", filters.type === "all") +
      types.map(t => chip("type", t, TYPE_LABELS[t] || t, filters.type === t)).join("");

    $("#obsCamFilter").innerHTML =
      `<span class="obs-filter-label">Gear</span>` +
      chip("camera", "all", "All", filters.camera === "all") +
      cams.map(c => chip("camera", c, c, filters.camera === c)).join("");

    document.querySelectorAll(".obs-chip").forEach(btn => {
      btn.addEventListener("click", () => {
        filters[btn.dataset.group] = btn.dataset.val;
        applyFilters();
        renderChips();
        renderGrid();
      });
    });
  }

  function renderGrid() {
    const grid = $("#obsGrid");
    $("#obsCount").textContent = `${view.length} of ${captures.length} captures`;
    if (!view.length) { grid.innerHTML = `<div class="obs-empty">No captures match these filters.</div>`; return; }
    grid.innerHTML = view.map((c, i) => `
      <div class="obs-card" data-i="${i}">
        <div class="obs-thumb">${mediaBadge(c)}${thumbHTML(c)}</div>
        <div class="obs-card-body">
          <h3>${esc(c.title)}</h3>
          <div class="obs-card-meta">
            <span>${esc(fmtDate(c.captureDate))}</span>
            <span class="obs-card-cam">${esc(c.camera)}</span>
          </div>
        </div>
      </div>`).join("");
    grid.querySelectorAll(".obs-card").forEach(card => {
      card.addEventListener("click", () => openLightbox(Number(card.dataset.i)));
    });
  }

  /* ---------- lightbox ---------- */
  function buildLightbox() {
    const lb = document.createElement("div");
    lb.className = "obs-lb";
    lb.id = "obsLb";
    lb.innerHTML = `
      <button class="obs-lb-close" aria-label="Close">×</button>
      <button class="obs-lb-nav prev" aria-label="Previous">‹</button>
      <button class="obs-lb-nav next" aria-label="Next">›</button>
      <div class="obs-lb-sheet">
        <div class="obs-lb-media" id="obsLbMedia"></div>
        <div class="obs-lb-info" id="obsLbInfo"></div>
      </div>`;
    document.body.appendChild(lb);
    lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
    lb.querySelector(".obs-lb-close").addEventListener("click", closeLightbox);
    lb.querySelector(".prev").addEventListener("click", () => step(-1));
    lb.querySelector(".next").addEventListener("click", () => step(1));
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
    });
  }

  function metaRows(c) {
    const rows = [
      ["Target", c.target],
      ["Date", fmtDate(c.captureDate)],
      ["Telescope", c.telescope],
      ["Camera", c.camera],
      ["Capture", c.exposure],
      ["Processing", c.processing],
      ["Location", c.location]
    ];
    return rows.filter(([, v]) => v).map(([k, v]) =>
      `<div class="obs-meta-row"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`).join("");
  }

  function openLightbox(i) {
    lbIndex = i;
    const c = view[i];
    if (!c) return;
    const media = c.src
      ? thumbHTML(c, true)
      : `<div class="obs-ph ${esc(c.type)}"><span class="orb">${targetEmoji(c)}</span></div>
         <div class="obs-lb-ph-note">Sample placeholder — your real capture will appear here once uploads are wired up.</div>`;
    $("#obsLbMedia").innerHTML = media;
    $("#obsLbInfo").innerHTML = `
      <h2>${esc(c.title)}</h2>
      <div class="obs-lb-target">${mediaBadge(c).replace(/<[^>]+>/g, "").trim()} · ${esc(c.target)}</div>
      ${metaRows(c)}
      ${c.notes ? `<div class="obs-lb-notes">${esc(c.notes)}</div>` : ""}
      ${Array.isArray(c.tags) && c.tags.length ? `<div class="obs-lb-tags">${c.tags.map(t => `<span>#${esc(t)}</span>`).join("")}</div>` : ""}`;
    $("#obsLb").classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function step(dir) {
    if (!view.length) return;
    lbIndex = (lbIndex + dir + view.length) % view.length;
    openLightbox(lbIndex);
  }

  function closeLightbox() {
    $("#obsLb").classList.remove("open");
    $("#obsLbMedia").innerHTML = "";
    document.body.style.overflow = "";
  }

  /* ---------- boot ---------- */
  async function boot() {
    buildLightbox();
    try {
      const r = await fetch("data/observatory.json", { cache: "no-store" });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const data = await r.json();
      captures = Array.isArray(data.captures) ? data.captures : [];

      // gear chips
      if (data.gear) {
        const g = data.gear;
        $("#obsGear").innerHTML = [
          g.telescope && `<span class="chip"><b>Scope</b> ${esc(g.telescope)}</span>`,
          g.planetaryCamera && `<span class="chip"><b>Planetary</b> ${esc(g.planetaryCamera)}</span>`,
          g.phoneRig && `<span class="chip"><b>Phone rig</b> ${esc(g.phoneRig)}</span>`,
          g.mount && `<span class="chip"><b>Mount</b> ${esc(g.mount)}</span>`
        ].filter(Boolean).join("");
      }
    } catch (e) {
      $("#obsGrid").innerHTML = `<div class="obs-empty">Couldn't load captures (${esc(e.message)}).</div>`;
      return;
    }
    applyFilters();
    renderChips();
    renderGrid();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
