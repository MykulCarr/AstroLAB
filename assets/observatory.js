/* ============================================================
   AstroLAB — Observatory gallery
   Filterable/searchable/sortable grid + featured hero + stats +
   keyboard lightbox. Captures with empty `src` render drawn SVG
   celestial art (swapped for real R2 media once the backend lands).
   ============================================================ */
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => (
    { "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

  const TYPE_LABELS = { planet: "Planets", lunar: "Moon", dso: "Deep Sky", solar: "Sun" };

  const ADMIN_KEY = "astrolab_admin_token";
  const adminToken = () => { try { return localStorage.getItem(ADMIN_KEY) || ""; } catch { return ""; } };
  const isAdmin = () => !!adminToken();
  const adminSignout = () => { try { localStorage.removeItem(ADMIN_KEY); } catch {} };

  let captures = [], view = [];
  let filters = { type: "all", camera: "all", tag: null, q: "" };
  let sortMode = "newest";
  let lbList = [], lbIndex = -1;

  const fmtDate = (iso) => {
    const d = new Date(iso + "T00:00:00");
    return isNaN(d) ? iso : d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  };
  const fmtShort = (iso) => {
    const d = new Date(iso + "T00:00:00");
    return isNaN(d) ? iso : d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  };

  /* ============================================================
     Drawn celestial art (SVG placeholders)
     ============================================================ */
  const STARS = [
    [18,24,1.2,.85],[52,16,.9,.6],[96,28,.8,.5],[150,18,1.1,.75],[200,30,1,.6],
    [222,70,.9,.55],[206,120,1.1,.7],[170,150,.8,.5],[120,164,1,.6],[70,150,.9,.55],
    [28,120,1,.6],[12,80,.8,.5],[60,92,.7,.45],[188,92,.8,.5]
  ].map(([x,y,r,o]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${o}"/>`).join("");

  function artKind(c) {
    const t = (c.target || "").toLowerCase();
    if (/saturn/.test(t)) return "saturn";
    if (/jupiter/.test(t)) return "jupiter";
    if (/mars/.test(t)) return "mars";
    if (/venus|mercury/.test(t)) return "venus";
    if (/sun/.test(t)) return "sun";
    if (/copernicus|crater/.test(t)) return "crater";
    if (/moon/.test(t)) return "moon";
    if (/orion|nebula/.test(t)) return "nebula";
    if (/pleiades|cluster/.test(t)) return "cluster";
    return c.type;
  }

  const bgTint = { planet: ["#161033","#06080f"], lunar: ["#0f131f","#05070d"], dso: ["#1a0f2e","#06070f"], solar: ["#241405","#06070f"] };

  function artSvg(c, uid) {
    const kind = artKind(c);
    const tint = bgTint[c.type] || bgTint.planet;
    const o = OBJ[kind] ? OBJ[kind](uid) : OBJ.planet(uid);
    return `<svg class="obs-art" viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(c.title)}">
      <defs>
        <radialGradient id="bg${uid}" cx="42%" cy="36%"><stop offset="0%" stop-color="${tint[0]}"/><stop offset="100%" stop-color="${tint[1]}"/></radialGradient>
        ${o.defs}
      </defs>
      <rect width="240" height="180" fill="url(#bg${uid})"/>
      ${STARS}
      ${o.body}
    </svg>`;
  }

  const OBJ = {
    saturn: (u) => ({
      defs: `<radialGradient id="sat${u}" cx="38%" cy="32%"><stop offset="0%" stop-color="#f6e7ba"/><stop offset="60%" stop-color="#d8b262"/><stop offset="100%" stop-color="#8a6a2f"/></radialGradient>
        <linearGradient id="ring${u}"><stop offset="0" stop-color="#cdb98a" stop-opacity=".12"/><stop offset=".5" stop-color="#ecdca8"/><stop offset="1" stop-color="#cdb98a" stop-opacity=".12"/></linearGradient>
        <clipPath id="satc${u}"><circle cx="120" cy="90" r="33"/></clipPath>`,
      body: `<g transform="rotate(-17 120 90)">
        <ellipse cx="120" cy="90" rx="76" ry="19" fill="none" stroke="url(#ring${u})" stroke-width="9"/>
        <circle cx="120" cy="90" r="33" fill="url(#sat${u})"/>
        <g clip-path="url(#satc${u})"><path d="M86 82 q34 -6 68 0" stroke="#b88f3d" stroke-width="3" fill="none" opacity=".5"/><path d="M88 99 q32 6 64 0" stroke="#a87f33" stroke-width="3" fill="none" opacity=".45"/></g>
        <path d="M46 95 A 76 19 0 0 0 194 95" fill="none" stroke="url(#ring${u})" stroke-width="4"/>
      </g>`
    }),
    jupiter: (u) => ({
      defs: `<radialGradient id="jup${u}" cx="38%" cy="32%"><stop offset="0%" stop-color="#f0dcbb"/><stop offset="100%" stop-color="#9d6f3f"/></radialGradient>
        <clipPath id="jupc${u}"><circle cx="120" cy="90" r="35"/></clipPath>`,
      body: `<circle cx="120" cy="90" r="35" fill="url(#jup${u})"/>
        <g clip-path="url(#jupc${u})">
          <rect x="85" y="70" width="70" height="6" fill="#c89a64" opacity=".6"/>
          <rect x="85" y="80" width="70" height="7" fill="#a8763f" opacity=".6"/>
          <rect x="85" y="92" width="70" height="6" fill="#e0c393" opacity=".5"/>
          <rect x="85" y="101" width="70" height="6" fill="#a8763f" opacity=".55"/>
          <ellipse cx="136" cy="99" rx="9" ry="5" fill="#c1543b" opacity=".85"/>
        </g>`
    }),
    mars: (u) => ({
      defs: `<radialGradient id="mar${u}" cx="38%" cy="34%"><stop offset="0%" stop-color="#e9824f"/><stop offset="70%" stop-color="#c14e2a"/><stop offset="100%" stop-color="#7e2a18"/></radialGradient>
        <clipPath id="marc${u}"><circle cx="120" cy="90" r="33"/></clipPath>`,
      body: `<circle cx="120" cy="90" r="33" fill="url(#mar${u})"/>
        <g clip-path="url(#marc${u})">
          <ellipse cx="112" cy="96" rx="16" ry="8" fill="#7c2c18" opacity=".55"/>
          <ellipse cx="134" cy="80" rx="9" ry="6" fill="#7c2c18" opacity=".45"/>
          <ellipse cx="120" cy="62" rx="11" ry="5" fill="#fbeede" opacity=".85"/>
        </g>`
    }),
    venus: (u) => ({
      defs: `<radialGradient id="ven${u}" cx="36%" cy="34%"><stop offset="0%" stop-color="#f7ebc2"/><stop offset="100%" stop-color="#caa552"/></radialGradient>`,
      body: `<circle cx="120" cy="90" r="33" fill="url(#ven${u})"/>
        <circle cx="138" cy="86" r="34" fill="#070912"/>`
    }),
    sun: (u) => ({
      defs: `<radialGradient id="sun${u}" cx="42%" cy="40%"><stop offset="0%" stop-color="#fff6c4"/><stop offset="55%" stop-color="#ffb43e"/><stop offset="100%" stop-color="#e2641a"/></radialGradient>
        <radialGradient id="cor${u}" cx="50%" cy="50%"><stop offset="55%" stop-color="#ff9b2e" stop-opacity=".5"/><stop offset="100%" stop-color="#ff9b2e" stop-opacity="0"/></radialGradient>
        <clipPath id="sunc${u}"><circle cx="120" cy="90" r="42"/></clipPath>`,
      body: `<circle cx="120" cy="90" r="60" fill="url(#cor${u})"/>
        <circle cx="120" cy="90" r="42" fill="url(#sun${u})"/>
        <g clip-path="url(#sunc${u})"><ellipse cx="104" cy="98" rx="6" ry="4" fill="#7a3a10"/><ellipse cx="112" cy="102" rx="3" ry="2.4" fill="#7a3a10"/><circle cx="134" cy="78" r="2.4" fill="#9a5018" opacity=".7"/></g>`
    }),
    crater: (u) => ({
      defs: `<radialGradient id="crf${u}" cx="42%" cy="38%"><stop offset="0%" stop-color="#d6d3c8"/><stop offset="100%" stop-color="#6a675f"/></radialGradient>
        <clipPath id="crc${u}"><circle cx="120" cy="92" r="60"/></clipPath>`,
      body: `<circle cx="120" cy="92" r="60" fill="url(#crf${u})"/>
        <g clip-path="url(#crc${u})">
          <circle cx="120" cy="92" r="60" fill="none" stroke="#f1efe8" stroke-width="5" opacity=".5"/>
          <path d="M120 32 A60 60 0 0 1 120 152 Z" fill="#26241f" opacity=".42"/>
          <circle cx="120" cy="92" r="9" fill="#eceae2"/><circle cx="124" cy="95" r="7" fill="#5b584f" opacity=".5"/>
          <circle cx="92" cy="74" r="6" fill="#56534b" opacity=".5"/><circle cx="150" cy="112" r="7" fill="#56534b" opacity=".45"/>
        </g>`
    }),
    moon: (u) => ({
      defs: `<radialGradient id="mn${u}" cx="40%" cy="36%"><stop offset="0%" stop-color="#eceadf"/><stop offset="100%" stop-color="#9b988e"/></radialGradient>
        <clipPath id="mnc${u}"><circle cx="120" cy="90" r="40"/></clipPath>`,
      body: `<circle cx="120" cy="90" r="40" fill="url(#mn${u})"/>
        <g clip-path="url(#mnc${u})">
          <ellipse cx="106" cy="78" rx="13" ry="10" fill="#b7b4a9" opacity=".55"/>
          <ellipse cx="132" cy="98" rx="16" ry="12" fill="#b7b4a9" opacity=".5"/>
          <ellipse cx="112" cy="106" rx="9" ry="7" fill="#b7b4a9" opacity=".45"/>
          <circle cx="138" cy="74" r="4" fill="#cfccc2"/><circle cx="98" cy="100" r="3" fill="#cfccc2"/>
        </g>`
    }),
    nebula: (u) => ({
      defs: `<radialGradient id="neb${u}" cx="50%" cy="48%"><stop offset="0%" stop-color="#ffd7ec"/><stop offset="35%" stop-color="#c45fd8"/><stop offset="70%" stop-color="#4a3a9a" stop-opacity=".7"/><stop offset="100%" stop-color="#4a3a9a" stop-opacity="0"/></radialGradient>
        <radialGradient id="neb2${u}" cx="50%" cy="50%"><stop offset="0%" stop-color="#5fe0d0" stop-opacity=".6"/><stop offset="100%" stop-color="#5fe0d0" stop-opacity="0"/></radialGradient>`,
      body: `<ellipse cx="120" cy="92" rx="80" ry="58" fill="url(#neb${u})" opacity=".9"/>
        <ellipse cx="104" cy="104" rx="40" ry="30" fill="url(#neb2${u})"/>
        <g fill="#fff"><circle cx="118" cy="88" r="2.2"/><circle cx="126" cy="92" r="2"/><circle cx="120" cy="96" r="1.8"/><circle cx="113" cy="93" r="1.8"/></g>`
    }),
    cluster: (u) => ({
      defs: `<radialGradient id="cl${u}" cx="50%" cy="50%"><stop offset="0%" stop-color="#cfe2ff" stop-opacity=".55"/><stop offset="100%" stop-color="#cfe2ff" stop-opacity="0"/></radialGradient>`,
      body: `${[[108,74,3.2],[134,82,3.6],[120,96,2.8],[96,98,2.4],[146,104,2.6],[118,112,2.2],[132,66,2]].map(([x,y,r]) =>
        `<circle cx="${x}" cy="${y}" r="${r*4}" fill="url(#cl${u})"/><circle cx="${x}" cy="${y}" r="${r}" fill="#eaf2ff"/>`).join("")}`
    }),
    planet: (u) => ({
      defs: `<radialGradient id="pl${u}" cx="38%" cy="34%"><stop offset="0%" stop-color="#9fb4e8"/><stop offset="100%" stop-color="#2c3566"/></radialGradient>`,
      body: `<circle cx="120" cy="90" r="34" fill="url(#pl${u})"/>`
    })
  };
  OBJ.lunar = OBJ.moon; OBJ.dso = OBJ.nebula; OBJ.solar = OBJ.sun;

  /* ============================================================
     Thumbnails / badges
     ============================================================ */
  const mediaBadge = (c) => c.media === "video" ? `<span class="obs-badge">🎬 Video</span>` : `<span class="obs-badge">📷 Photo</span>`;

  function thumb(c, uid, big = false) {
    if (big) {
      if (c.src) {
        return c.media === "video"
          ? `<video src="${esc(c.src)}" controls playsinline${c.thumb ? ` poster="${esc(c.thumb)}"` : ""}></video>`
          : `<img src="${esc(c.src)}" alt="${esc(c.title)}" />`;
      }
      return artSvg(c, uid);
    }
    // grid thumbnail — prefer the generated small thumb
    if (c.thumb) return `<img src="${esc(c.thumb)}" alt="${esc(c.title)}" loading="lazy" />`;
    if (c.src && c.media === "image") return `<img src="${esc(c.src)}" alt="${esc(c.title)}" loading="lazy" />`;
    return artSvg(c, uid);
  }

  /* ============================================================
     Filtering / sorting
     ============================================================ */
  function applyFilters() {
    const q = filters.q.trim().toLowerCase();
    view = captures.filter(c => {
      if (filters.type !== "all" && c.type !== filters.type) return false;
      if (filters.camera !== "all" && c.camera !== filters.camera) return false;
      if (filters.tag && !(c.tags || []).includes(filters.tag)) return false;
      if (q) {
        const hay = `${c.title} ${c.target} ${(c.tags || []).join(" ")} ${c.notes || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    view.sort((a, b) =>
      sortMode === "oldest" ? a.captureDate.localeCompare(b.captureDate)
      : sortMode === "target" ? (a.target || "").localeCompare(b.target || "")
      : b.captureDate.localeCompare(a.captureDate));
  }

  /* ============================================================
     Renderers
     ============================================================ */
  function renderStats() {
    const byType = {};
    captures.forEach(c => byType[c.type] = (byType[c.type] || 0) + 1);
    const latest = captures.map(c => c.captureDate).sort().pop();
    const pills = [`<b>${captures.length}</b> captures`];
    Object.keys(byType).forEach(t => pills.push(`<b>${byType[t]}</b> ${esc(TYPE_LABELS[t] || t)}`));
    if (latest) pills.push(`Latest <b>${esc(fmtShort(latest))}</b>`);
    $("#obsStats").innerHTML = pills.map(p => `<span class="obs-stat">${p}</span>`).join("");
  }

  function heroMeta(c) {
    return [["Camera", c.camera], ["Focal length", c.focalLength], ["Exposure", c.exposure], ["Seeing", c.seeing]]
      .filter(([, v]) => v && v !== "—")
      .map(([k, v]) => `<div><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`).join("");
  }

  function renderHero() {
    const f = captures.find(c => c.featured) || [...captures].sort((a, b) => b.captureDate.localeCompare(a.captureDate))[0];
    if (!f) { $("#obsHero").innerHTML = ""; return; }
    const idx = captures.indexOf(f);
    $("#obsHero").innerHTML = `
      <div class="obs-hero-card">
        <div class="obs-hero-media">${mediaBadge(f)}${thumb(f, "h", true)}</div>
        <div class="obs-hero-info">
          <div class="obs-hero-kicker">★ Featured capture</div>
          <h2>${esc(f.title)}</h2>
          <div class="obs-hero-sub">${esc(f.target)} · ${esc(fmtDate(f.captureDate))}</div>
          <div class="obs-hero-meta">${heroMeta(f)}</div>
          ${f.notes ? `<p class="obs-hero-notes">${esc(f.notes)}</p>` : ""}
          <button class="obs-btn" id="obsHeroBtn">View capture →</button>
        </div>
      </div>`;
    const open = () => openLightbox(captures, idx);
    $("#obsHeroBtn").addEventListener("click", open);
    $("#obsHero").querySelector(".obs-hero-media").addEventListener("click", open);
  }

  function renderChips() {
    const types = [...new Set(captures.map(c => c.type))];
    const cams = [...new Set(captures.map(c => c.camera))];
    const chip = (group, val, label, active) =>
      `<button class="obs-chip${active ? " active" : ""}" data-group="${group}" data-val="${esc(val)}">${esc(label)}</button>`;
    $("#obsTypeFilter").innerHTML = `<span class="obs-filter-label">Type</span>` +
      chip("type", "all", "All", filters.type === "all") +
      types.map(t => chip("type", t, TYPE_LABELS[t] || t, filters.type === t)).join("");
    $("#obsCamFilter").innerHTML = `<span class="obs-filter-label">Gear</span>` +
      chip("camera", "all", "All", filters.camera === "all") +
      cams.map(c => chip("camera", c, c, filters.camera === c)).join("");
    document.querySelectorAll(".obs-chip").forEach(btn => {
      btn.addEventListener("click", () => {
        filters[btn.dataset.group] = btn.dataset.val;
        applyFilters(); renderChips(); renderGrid();
      });
    });
  }

  function renderActiveTag() {
    const el = $("#obsActiveTag");
    if (!filters.tag) { el.innerHTML = ""; return; }
    el.innerHTML = `<button class="obs-active-tag">#${esc(filters.tag)} ✕</button>`;
    el.querySelector("button").addEventListener("click", () => setTag(filters.tag));
  }

  function setTag(tag) {
    filters.tag = filters.tag === tag ? null : tag;
    applyFilters(); renderActiveTag(); renderGrid();
  }

  function renderGrid() {
    const grid = $("#obsGrid");
    $("#obsCount").textContent = `${view.length} of ${captures.length}`;
    if (!view.length) { grid.innerHTML = `<div class="obs-empty">No captures match these filters.</div>`; return; }
    const admin = isAdmin();
    grid.innerHTML = view.map((c, i) => `
      <div class="obs-card" data-i="${i}">
        <div class="obs-thumb">${mediaBadge(c)}${admin && c.src ? `<div class="obs-admin-actions"><button class="obs-act edit" data-i="${i}" title="Edit metadata" type="button">✏️</button><button class="obs-act del" data-i="${i}" title="Delete" type="button">🗑</button></div>` : ""}${thumb(c, i)}</div>
        <div class="obs-card-body">
          <h3>${esc(c.title)}</h3>
          <div class="obs-card-meta"><span>${esc(fmtShort(c.captureDate))}</span><span class="obs-card-cam">${esc(c.camera)}</span></div>
          <div class="obs-card-tags">${(c.tags || []).slice(0, 3).map(t => `<button class="obs-tag" data-tag="${esc(t)}">#${esc(t)}</button>`).join("")}</div>
        </div>
      </div>`).join("");
    grid.querySelectorAll(".obs-card").forEach(card => {
      card.addEventListener("click", (e) => {
        if (e.target.closest(".obs-admin-actions") || e.target.classList.contains("obs-tag")) return;
        openLightbox(view, Number(card.dataset.i));
      });
    });
    grid.querySelectorAll(".obs-tag").forEach(btn => {
      btn.addEventListener("click", (e) => { e.stopPropagation(); setTag(btn.dataset.tag); });
    });
    grid.querySelectorAll(".obs-act.edit").forEach(b => b.addEventListener("click", (e) => { e.stopPropagation(); openEdit(view[Number(b.dataset.i)]); }));
    grid.querySelectorAll(".obs-act.del").forEach(b => b.addEventListener("click", async (e) => { e.stopPropagation(); await deleteCapture(view[Number(b.dataset.i)]); }));
  }

  /* ============================================================
     Lightbox
     ============================================================ */
  function buildLightbox() {
    const lb = document.createElement("div");
    lb.className = "obs-lb"; lb.id = "obsLb";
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
    return [
      ["Target", c.target], ["Date", fmtDate(c.captureDate)], ["Telescope", c.telescope],
      ["Camera", c.camera], ["Focal length", c.focalLength], ["Filter", c.filter],
      ["Exposure", c.exposure], ["Seeing", c.seeing], ["Sky", c.bortle],
      ["Processing", c.processing], ["Location", c.location]
    ].filter(([, v]) => v && v !== "—").map(([k, v]) =>
      `<div class="obs-meta-row"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`).join("");
  }

  function openLightbox(list, i) {
    lbList = list; lbIndex = i;
    const c = list[i];
    if (!c) return;
    $("#obsLbMedia").innerHTML = c.src
      ? thumb(c, "lb", true)
      : `${artSvg(c, "lb")}<div class="obs-lb-ph-note">Sample art — your real capture appears here once uploads are wired up.</div>`;
    $("#obsLbInfo").innerHTML = `
      <h2>${esc(c.title)}</h2>
      <div class="obs-lb-target">${c.media === "video" ? "🎬 Video" : "📷 Photo"} · ${esc(c.target)}</div>
      ${metaRows(c)}
      ${c.notes ? `<div class="obs-lb-notes">${esc(c.notes)}</div>` : ""}
      ${Array.isArray(c.tags) && c.tags.length ? `<div class="obs-lb-tags">${c.tags.map(t => `<button data-tag="${esc(t)}">#${esc(t)}</button>`).join("")}</div>` : ""}
      <div class="obs-lb-counter">${i + 1} / ${list.length}</div>
      ${isAdmin() && c.src ? `<button class="obs-del" type="button">🗑 Delete capture</button>` : ""}`;
    $("#obsLbInfo").querySelectorAll(".obs-lb-tags button").forEach(b =>
      b.addEventListener("click", () => { closeLightbox(); setTag(b.dataset.tag); }));
    const del = $("#obsLbInfo").querySelector(".obs-del");
    if (del) del.addEventListener("click", async () => {
      del.disabled = true; del.textContent = "Deleting…";
      const ok = await deleteCapture(c);
      if (ok) closeLightbox(); else { del.disabled = false; del.textContent = "🗑 Delete capture"; }
    });
    $("#obsLb").classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function step(dir) {
    if (!lbList.length) return;
    openLightbox(lbList, (lbIndex + dir + lbList.length) % lbList.length);
  }

  function closeLightbox() {
    $("#obsLb").classList.remove("open");
    $("#obsLbMedia").innerHTML = "";
    document.body.style.overflow = "";
  }

  /* ============================================================
     Admin: delete + edit metadata
     ============================================================ */
  async function deleteCapture(c) {
    if (!c) return false;
    if (!confirm(`Delete "${c.title}"? This permanently removes the file.`)) return false;
    try {
      const res = await fetch("/api/delete", { method: "POST", headers: { Authorization: `Bearer ${adminToken()}`, "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id }) });
      if (res.status === 401) { alert("Admin passphrase missing or wrong — sign in again on /admin/upload."); return false; }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await refresh();
      return true;
    } catch (e) { alert("Delete failed: " + e.message); return false; }
  }

  const EDIT_FIELDS = [
    { k: "title", label: "Title" }, { k: "target", label: "Target" },
    { k: "type", label: "Type", type: "select", opts: [["planet", "Planet"], ["lunar", "Moon"], ["dso", "Deep Sky"], ["solar", "Sun"]] },
    { k: "captureDate", label: "Date", type: "date" },
    { k: "telescope", label: "Telescope" }, { k: "camera", label: "Camera" },
    { k: "focalLength", label: "Focal length" }, { k: "filter", label: "Filter" },
    { k: "exposure", label: "Exposure" }, { k: "seeing", label: "Seeing" },
    { k: "bortle", label: "Sky (Bortle)" }, { k: "processing", label: "Processing" },
    { k: "location", label: "Location" }, { k: "tags", label: "Tags (comma-separated)" },
    { k: "notes", label: "Notes", type: "textarea" }
  ];
  let editingId = null;

  function buildEditModal() {
    const m = document.createElement("div");
    m.className = "obs-edit"; m.id = "obsEdit";
    const fields = EDIT_FIELDS.map((f) => {
      const id = "ed_" + f.k;
      const input = f.type === "select"
        ? `<select id="${id}" class="obs-edit-input">${f.opts.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select>`
        : f.type === "textarea"
          ? `<textarea id="${id}" class="obs-edit-input obs-edit-area"></textarea>`
          : `<input id="${id}" class="obs-edit-input" type="${f.type || "text"}" />`;
      return `<div class="obs-edit-field${f.type === "textarea" ? " full" : ""}"><label for="${id}">${esc(f.label)}</label>${input}</div>`;
    }).join("");
    m.innerHTML = `
      <div class="obs-edit-sheet">
        <button class="obs-edit-close" type="button" aria-label="Close">×</button>
        <h2>Edit capture</h2>
        <form id="obsEditForm">
          <div class="obs-edit-grid">${fields}</div>
          <label class="obs-edit-check"><input id="ed_featured" type="checkbox" /> Feature on the gallery hero</label>
          <div class="obs-edit-actions"><button type="submit" class="obs-edit-save">Save changes</button><span id="obsEditStatus" class="obs-edit-status"></span></div>
        </form>
      </div>`;
    document.body.appendChild(m);
    m.addEventListener("click", (e) => { if (e.target === m) closeEdit(); });
    m.querySelector(".obs-edit-close").addEventListener("click", closeEdit);
    m.querySelector("#obsEditForm").addEventListener("submit", saveEdit);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && m.classList.contains("open")) closeEdit(); });
  }

  function openEdit(c) {
    if (!c) return;
    editingId = c.id;
    EDIT_FIELDS.forEach((f) => {
      const el = document.getElementById("ed_" + f.k);
      if (!el) return;
      el.value = f.k === "tags" ? (Array.isArray(c.tags) ? c.tags.join(", ") : "") : (c[f.k] || "");
    });
    document.getElementById("ed_featured").checked = !!c.featured;
    $("#obsEditStatus").textContent = "";
    $("#obsEdit").classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeEdit() { $("#obsEdit").classList.remove("open"); document.body.style.overflow = ""; editingId = null; }

  async function saveEdit(e) {
    e.preventDefault();
    if (!editingId) return;
    const meta = {};
    EDIT_FIELDS.forEach((f) => {
      const el = document.getElementById("ed_" + f.k);
      if (!el) return;
      if (f.k === "tags") meta.tags = el.value.split(",").map((t) => t.trim()).filter(Boolean);
      else meta[f.k] = typeof el.value === "string" ? el.value.trim() : el.value;
    });
    meta.featured = document.getElementById("ed_featured").checked;
    const status = $("#obsEditStatus");
    status.textContent = "Saving…";
    try {
      const res = await fetch("/api/update", { method: "POST", headers: { Authorization: `Bearer ${adminToken()}`, "Content-Type": "application/json" }, body: JSON.stringify({ id: editingId, meta }) });
      if (res.status === 401) { status.textContent = "Wrong passphrase — sign in on /admin/upload."; return; }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      closeEdit();
      await refresh();
    } catch (err) { status.textContent = "Save failed: " + err.message; }
  }

  /* ============================================================
     Boot
     ============================================================ */
  async function loadCaptures() {
    let data = null;
    try {
      const r = await fetch("/api/captures", { cache: "no-store" });
      if (r.ok) { const j = await r.json(); if (j && Array.isArray(j.captures) && j.captures.length) data = j; }
    } catch {}
    if (!data) {
      try {
        const r = await fetch("/observatory/data.json", { cache: "no-store" });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        data = await r.json();
      } catch (e) {
        $("#obsGrid").innerHTML = `<div class="obs-empty">Couldn't load captures (${esc(e.message)}).</div>`;
        return false;
      }
    }
    captures = Array.isArray(data.captures) ? data.captures : [];
    if (data.gear) {
      const g = data.gear;
      $("#obsGear").innerHTML = [
        g.telescope && `<span class="chip"><b>Scope</b> ${esc(g.telescope)}</span>`,
        g.planetaryCamera && `<span class="chip"><b>Planetary</b> ${esc(g.planetaryCamera)}</span>`,
        g.phoneRig && `<span class="chip"><b>Phone rig</b> ${esc(g.phoneRig)}</span>`,
        g.mount && `<span class="chip"><b>Mount</b> ${esc(g.mount)}</span>`
      ].filter(Boolean).join("");
    }
    return true;
  }

  function renderAdmin() {
    const el = $("#obsAdmin");
    if (!el) return;
    if (!isAdmin()) { el.innerHTML = ""; return; }
    el.innerHTML = `🔓 Admin mode · <span id="obsStorage" class="obs-storage">…</span> · <button class="obs-signout" id="obsSignout" type="button">sign out</button>`;
    $("#obsSignout").addEventListener("click", () => { adminSignout(); refresh(); });
    loadAdminStorage();
  }
  async function loadAdminStorage() {
    const el = $("#obsStorage"); if (!el) return;
    try {
      const r = await fetch("/api/storage", { headers: { Authorization: `Bearer ${adminToken()}` } });
      if (!r.ok) throw new Error();
      const d = await r.json();
      el.textContent = `${(d.bytes / 1073741824).toFixed(2)} / ${(d.quota / 1073741824).toFixed(0)} GB`;
    } catch { el.textContent = ""; }
  }

  function renderUploadNote() {
    const el = document.querySelector(".obs-upload-note");
    if (!el) return;
    if (isAdmin()) {
      el.style.display = "";
      el.innerHTML = `<span>📤</span><span><b>Admin mode.</b> Add captures at <a href="/admin/upload" style="color:var(--accent-2)">/admin/upload</a>, or shoot through the eyepiece from your phone at <a href="/capture" style="color:var(--accent-2)">/capture</a>.</span>`;
    } else {
      el.style.display = "none";
    }
  }

  function renderAll() {
    renderStats(); renderHero(); renderChips(); renderActiveTag(); renderAdmin(); renderUploadNote();
    applyFilters(); renderGrid();
  }

  async function refresh() { await loadCaptures(); renderAll(); }

  async function boot() {
    buildLightbox();
    buildEditModal();
    const ok = await loadCaptures();
    if (!ok) return;
    renderAll();
    $("#obsSearch").addEventListener("input", (e) => { filters.q = e.target.value; applyFilters(); renderGrid(); });
    $("#obsSort").addEventListener("change", (e) => { sortMode = e.target.value; applyFilters(); renderGrid(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
