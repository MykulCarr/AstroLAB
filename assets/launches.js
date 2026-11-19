/* AstroLAB — Launches page logic.
   Data comes from our own /api/launches Function (server-side cache of The Space Devs),
   so the browser never hits the provider rate limit. Full snapshots arrive trimmed, so
   sorting/filtering/paging all happen instantly client-side. Drives any page with
   #launches; no dependencies. */
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const mount = $("#launches");
  if (!mount) return;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtDateTime = (d) => d.toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
  // Upcoming: a ticking T−[Nd ]HH:MM:SS. Past: a coarse "3d 4h ago".
  function relative(target) {
    const ms = target - Date.now();
    const a = Math.abs(ms);
    const d = Math.floor(a / 86400000);
    const h = Math.floor((a % 86400000) / 3600000);
    const m = Math.floor((a % 3600000) / 60000);
    if (ms < 0) return `${d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}m` : `${m}m`} ago`;
    const p = (x) => String(x).padStart(2, "0");
    return `T−${d ? d + "d " : ""}${p(h)}:${p(m)}:${p(Math.floor((a % 60000) / 1000))}`;
  }
  window.LaunchClock = relative;   // shared with launch-hero.js
  const ago = (t) => {
    const s = Math.max(0, Math.floor((Date.now() - t) / 1000));
    if (s < 90) return "just now";
    const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60); if (h < 48) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  // Territory → national launch-licensing authority (the data has no "authorizer" field).
  const REGULATORS = {
    USA: { name: "FAA · Office of Commercial Space Transportation", abbrev: "FAA AST", url: "https://www.faa.gov/space" },
    NZL: { name: "New Zealand Space Agency", abbrev: "NZSA", url: "https://www.mbie.govt.nz/science-and-technology/space/" },
    GBR: { name: "UK Civil Aviation Authority", abbrev: "UK CAA", url: "https://www.caa.co.uk/space/" },
    FRA: { name: "CNES · French Space Operations Act", abbrev: "CNES", url: "https://cnes.fr/en" },
    GUF: { name: "CNES · French Space Operations Act", abbrev: "CNES", url: "https://cnes.fr/en" },
    CHN: { name: "China National Space Administration", abbrev: "CNSA", url: "https://www.cnsa.gov.cn/english/" },
    RUS: { name: "Roscosmos", abbrev: "Roscosmos", url: "https://www.roscosmos.ru/" },
    KAZ: { name: "Roscosmos · Baikonur Cosmodrome", abbrev: "Roscosmos", url: "https://www.roscosmos.ru/" },
    IND: { name: "IN-SPACe", abbrev: "IN-SPACe", url: "https://www.inspace.gov.in/" },
    JPN: { name: "Government of Japan · Space Activities Act", abbrev: "Japan Cabinet Office", url: "https://www8.cao.go.jp/space/english/index-e.html" },
    AUS: { name: "Australian Space Agency", abbrev: "ASA", url: "https://www.space.gov.au/" },
    KOR: { name: "Korea AeroSpace Administration", abbrev: "KASA", url: "https://www.kasa.go.kr/" },
    NOR: { name: "Norwegian Space Agency", abbrev: "NOSA", url: "https://www.romsenter.no/en" },
    SWE: { name: "Swedish National Space Agency", abbrev: "SNSA", url: "https://www.rymdstyrelsen.se/en/" },
    BRA: { name: "Brazilian Space Agency", abbrev: "AEB", url: "https://www.gov.br/aeb/" },
    MHL: { name: "FAA · Office of Commercial Space Transportation (Kwajalein, U.S.-operated)", abbrev: "FAA AST", url: "https://www.faa.gov/space" },
    ISR: { name: "Israel Space Agency", abbrev: "ISA", url: "https://www.space.gov.il/en" },
    IRN: { name: "Iranian Space Agency", abbrev: "ISA (Iran)", url: "https://en.wikipedia.org/wiki/Iranian_Space_Agency" },
    PRK: { name: "National Aerospace Technology Administration", abbrev: "NATA", url: "https://en.wikipedia.org/wiki/National_Aerospace_Technology_Administration" },
  };

  const out = (text, href, cls = "") => href
    ? `<a class="ext${cls ? " " + cls : ""}" href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`
    : esc(text);
  const statusClass = (su) => /FAIL|PARTIAL/.test(su) ? "bad" : /GO|TBC|SUCCESS/.test(su) ? "go" : "tbd";

  function cardHtml(l) {
    const net = l.net ? new Date(l.net) : null;
    const regulator = REGULATORS[l.cc];
    const cls = statusClass(l.status);
    const siteText = [l.site, l.place].filter(Boolean).join(" — ");
    const chips = [
      l.missionType ? `<span class="pill cool">${esc(l.missionType)}</span>` : "",
      l.orbit ? `<span class="pill accent">${esc(l.orbit)}</span>` : "",
      l.providerType ? `<span class="pill tbd">${esc(l.providerType)}</span>` : ""
    ].join("");
    return `<div class="card link" id="launch-${esc(l.id)}" role="button" tabindex="0" data-open="${esc(l.id)}" aria-label="More about ${esc(l.name)}">
      <div class="launch-row">
        ${l.img ? `<img class="launch-thumb" src="${esc(l.img)}" alt="" loading="lazy" />` : ""}
        <div style="min-width:0">
          <h3>${esc(l.name)}</h3>
          <div class="sub">${out(l.provider, l.providerUrl)}${l.country ? " · " + esc(l.country) : ""}</div>
          <div style="margin-top:9px;display:flex;align-items:center;gap:9px;flex-wrap:wrap">
            ${net ? `<span class="countdown${net - Date.now() > 0 && net - Date.now() < 864e5 ? " soon" : ""}" data-net="${net.getTime()}">${relative(net)}</span>` : ""}
            ${l.status ? `<span class="pill ${cls}">${esc(l.status)}</span>` : ""}
          </div>
          ${net ? `<div class="sub" style="margin-top:5px">${fmtDateTime(net)}</div>` : ""}
        </div>
      </div>
      ${siteText ? `<div class="launch-site">📍 ${out(siteText, l.siteUrl)}${l.mapUrl ? ` · <a class="ext" href="${esc(l.mapUrl)}" target="_blank" rel="noopener">map</a>` : ""}</div>` : ""}
      ${chips ? `<div class="launch-chips">${chips}</div>` : ""}
      ${l.purpose ? `<div class="desc">${esc(l.purpose)}${l.purpose.length >= 320 ? "…" : ""}</div>` : ""}
      ${l.customers.length ? `<div class="sub launch-line"><span class="launch-cust">Payload for</span> ${l.customers.map(a => out(a.name, a.url)).join(", ")}</div>` : ""}
      ${l.program ? `<div class="sub launch-line"><span class="launch-cust">Program</span> ${out(l.program.name, l.program.url)}</div>` : ""}
      ${regulator ? `<div class="sub launch-line"><span class="launch-cust" title="National body that licenses launches from this territory">Launch authority</span> <a class="ext" href="${esc(regulator.url)}" target="_blank" rel="noopener" title="${esc(regulator.name)}">${esc(regulator.abbrev)}</a></div>` : ""}
      ${(l.watch || l.press) ? `<div class="sub launch-line">${l.watch ? `<a class="ext watch" href="${esc(l.watch)}" target="_blank" rel="noopener">▶ Watch</a>` : ""}${l.watch && l.press ? " · " : ""}${l.press ? `<a class="ext" href="${esc(l.press)}" target="_blank" rel="noopener">Mission info</a>` : ""}</div>` : ""}
    </div>`;
  }

  /* ---------- state ---------- */
  const CHUNK = 15;
  const state = {
    tab: "upcoming",
    data: { upcoming: null, recent: null },
    view: [],
    shown: 0,
    sort: "date-asc",
    f: { q: "", status: "", provider: "", agency: "", country: "", authority: "", orbit: "", type: "" },
  };

  const moreWrap = $("#launchMoreWrap");
  const moreBtn = $("#launchMore");
  const metaEl = $("#launchMeta");
  const filtersEl = $("#launchFilters");

  const noun = () => state.tab === "recent" ? "recent" : "upcoming";
  const distinct = (arr) => [...new Set(arr.filter(Boolean))].sort((a, b) => a.localeCompare(b));

  /* ---------- filter bar ---------- */
  function selectHtml(key, label, values, selected) {
    const opts = [`<option value="">${esc(label)}: all</option>`]
      .concat(values.map(v => `<option value="${esc(v)}"${v === selected ? " selected" : ""}>${esc(v)}</option>`));
    return `<select class="lf-select" data-key="${key}" aria-label="${esc(label)}">${opts.join("")}</select>`;
  }

  function buildFilterBar(rows) {
    if (!filtersEl) return;
    const authorities = distinct(rows.map(l => REGULATORS[l.cc]?.abbrev));
    const sortOpts = `
      <option value="date-asc"${state.sort === "date-asc" ? " selected" : ""}>Date ↑ soonest</option>
      <option value="date-desc"${state.sort === "date-desc" ? " selected" : ""}>Date ↓ latest</option>`;
    filtersEl.innerHTML = `
      <div class="lf-row">
        <input class="lf-search" type="search" placeholder="Search name, mission, payload…" value="${esc(state.f.q)}" aria-label="Search launches" />
        <select class="lf-select" data-key="sort" aria-label="Sort">${sortOpts}</select>
        ${selectHtml("status", "Status", distinct(rows.map(l => l.status)), state.f.status)}
        ${selectHtml("provider", "Company", distinct(rows.map(l => l.provider)), state.f.provider)}
        ${selectHtml("agency", "Agency", distinct(rows.flatMap(l => l.customers.map(c => c.name))), state.f.agency)}
        ${selectHtml("country", "Country", distinct(rows.map(l => l.country)), state.f.country)}
        ${selectHtml("authority", "Authority", authorities, state.f.authority)}
        ${selectHtml("orbit", "Orbit", distinct(rows.map(l => l.orbit)), state.f.orbit)}
        ${selectHtml("type", "Type", distinct(rows.map(l => l.missionType)), state.f.type)}
        <button type="button" class="lf-clear" id="lfClear">Clear</button>
      </div>`;
  }

  /* ---------- filtering + render ---------- */
  function applyFilters() {
    const d = state.data[state.tab];
    if (!d) return;
    const f = state.f;
    const q = f.q.trim().toLowerCase();
    let rows = d.results.filter(l => {
      if (f.status && l.status !== f.status) return false;
      if (f.provider && l.provider !== f.provider) return false;
      if (f.country && l.country !== f.country) return false;
      if (f.orbit && l.orbit !== f.orbit) return false;
      if (f.type && l.missionType !== f.type) return false;
      if (f.authority && REGULATORS[l.cc]?.abbrev !== f.authority) return false;
      if (f.agency && !l.customers.some(c => c.name === f.agency)) return false;
      if (q) {
        const hay = [l.name, l.provider, l.place, l.site, l.missionType, l.orbit, l.purpose, l.country,
          ...l.customers.map(c => c.name), l.program?.name].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const dir = state.sort === "date-desc" ? -1 : 1;
    rows.sort((a, b) => (((a.net ? Date.parse(a.net) : 0) - (b.net ? Date.parse(b.net) : 0)) * dir));
    state.view = rows;
    state.shown = 0;
    renderMore(true);
    updateMeta(d);
  }

  function renderMore(reset) {
    if (reset) mount.innerHTML = "";
    if (!state.view.length) {
      mount.innerHTML = `<div class="empty">No launches match these filters.</div>`;
      if (moreWrap) moreWrap.hidden = true;
      return;
    }
    const slice = state.view.slice(state.shown, state.shown + CHUNK);
    mount.insertAdjacentHTML("beforeend", slice.map(cardHtml).join(""));
    state.shown += slice.length;
    if (moreWrap) moreWrap.hidden = state.shown >= state.view.length;
    if (moreBtn) moreBtn.textContent = `Show more (${state.view.length - state.shown} left)`;
  }

  function updateMeta(d) {
    if (!metaEl) return;
    const total = d.results.length;
    const n = state.view.length;
    const filtered = n !== total;
    metaEl.textContent = `${n.toLocaleString()}${filtered ? ` of ${total.toLocaleString()}` : ""} ${noun()} · updated ${ago(d.builtAt)}${d.stale ? " · may be out of date" : ""}`;
  }

  function resetFilters() {
    state.f = { q: "", status: "", provider: "", agency: "", country: "", authority: "", orbit: "", type: "" };
    state.sort = state.tab === "recent" ? "date-desc" : "date-asc";
  }

  /* ---------- data load ---------- */
  // One request per tab, however many callers (the list and the Next-up hero) ask at once.
  const pending = {};
  function ensureData(tab) {
    pending[tab] ||= (async () => {
      const r = await fetch(`/api/launches?scope=${tab}`, { headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = await r.json();
      d.results = d.results || [];
      state.data[tab] = d;
      return d;
    })().catch((e) => { delete pending[tab]; throw e; });   // a failure may be retried
    return pending[tab];
  }

  async function load(tab) {
    state.tab = tab;
    mount.innerHTML = `<div class="loading"><span class="spinner"></span> Loading ${noun()} launches…</div>`;
    if (filtersEl) filtersEl.hidden = true;
    if (moreWrap) moreWrap.hidden = true;
    if (metaEl) metaEl.textContent = "loading…";
    try {
      const d = await ensureData(tab);
      if (state.tab !== tab) return;
      resetFilters();
      buildFilterBar(d.results);
      if (filtersEl) filtersEl.hidden = !d.results.length;
      applyFilters();
    } catch (e) {
      mount.innerHTML = `<div class="empty">Couldn't load launches (${esc(e.message)}). The cache may still be warming up — try again in a moment.</div>`;
      if (metaEl) metaEl.textContent = "offline";
    }
  }

  /* ---------- events ---------- */
  const tabsEl = $("#launchTabs");
  if (tabsEl) {
    tabsEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn || btn.classList.contains("active")) return;
      tabsEl.querySelectorAll(".seg-btn").forEach(b => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      load(btn.dataset.tab);
    });
  }

  if (filtersEl) {
    let qTimer = null;
    filtersEl.addEventListener("change", (e) => {
      const sel = e.target.closest(".lf-select");
      if (!sel) return;
      if (sel.dataset.key === "sort") state.sort = sel.value;
      else state.f[sel.dataset.key] = sel.value;
      applyFilters();
    });
    filtersEl.addEventListener("input", (e) => {
      if (!e.target.classList.contains("lf-search")) return;
      clearTimeout(qTimer);
      qTimer = setTimeout(() => { state.f.q = e.target.value; applyFilters(); }, 180);
    });
    filtersEl.addEventListener("click", (e) => {
      if (!e.target.closest("#lfClear")) return;
      resetFilters();
      buildFilterBar(state.data[state.tab].results);
      applyFilters();
    });
  }

  if (moreBtn) moreBtn.addEventListener("click", () => renderMore(false));

  // One clock for every card: re-read each countdown once a second.
  setInterval(() => {
    mount.querySelectorAll(".countdown[data-net]").forEach((el) => {
      const t = Number(el.dataset.net);
      el.textContent = relative(t);
      el.classList.toggle("soon", t > Date.now() && t - Date.now() < 864e5);
    });
  }, 1000);

  /* Scroll to one launch's card (used by the Next-up hero and week strip). The card
     may be filtered out, on the Recent tab, or past "Show more", so make it exist first. */
  async function reveal(id) {
    await firstLoad;   // let the list's own first render finish, or it would redraw over us
    if (state.tab !== "upcoming") {
      tabsEl?.querySelectorAll(".seg-btn").forEach((b) => {
        const on = b.dataset.tab === "upcoming";
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      await load("upcoming");
    }
    if (!state.view.some((l) => l.id === id)) { resetFilters(); buildFilterBar(state.data.upcoming.results); applyFilters(); }
    const i = state.view.findIndex((l) => l.id === id);
    if (i < 0) return;
    while (state.shown <= i) renderMore(false);
    const el = document.getElementById(`launch-${id}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add("hash-flash");
    setTimeout(() => el.classList.remove("hash-flash"), 2400);
  }

  const firstLoad = load("upcoming");
  /* ---------- the pop-up card for one launch (astro-modal.js) ---------- */
  // What a Launch Library status actually means, for someone who doesn't follow launches.
  const STATUS = {
    GO: "Go for launch: the date and time are confirmed.",
    TBC: "To be confirmed: the date is likely, but not yet official.",
    TBD: "To be determined: no firm date yet, so expect it to move.",
    HOLD: "On hold: the countdown is paused.",
    "IN FLIGHT": "In flight right now.",
    SUCCESS: "Launched successfully.",
    FAILURE: "The launch failed.",
    "PARTIAL FAILURE": "Reached space, but not the planned orbit.",
  };
  let tick = null;
  function openLaunch(id) {
    const l = [...(state.data.upcoming?.results || []), ...(state.data.recent?.results || [])].find((x) => String(x.id) === String(id));
    if (!l || !window.AstroModal) return;
    const [rocket, mission] = String(l.name).split(" | ");
    const net = l.net ? new Date(l.net) : null;
    const regulator = REGULATORS[l.cc];
    const links = (arr) => arr.map((a) => (a.url ? `<a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.name)} ↗</a>` : esc(a.name))).join(", ");
    AstroModal.open({
      icon: "🚀", title: mission || rocket,
      sub: [mission ? rocket : "", l.provider].filter(Boolean).join(" · "),
      facts: [
        ["When", net ? fmtDateTime(net) : "Not set"],
        ["Status", `${l.status || "—"}${STATUS[l.status] ? " — " + STATUS[l.status] : l.statusName ? " — " + l.statusName : ""}`],
        ["Launch site", [l.site, l.place].filter(Boolean).join(" — ")],
        ["Country", l.country],
        ["Orbit", l.orbit],
        ["Mission type", l.missionType],
        ["Authority", regulator ? regulator.name : ""],
      ],
      body: `${l.img ? `<img src="${esc(l.img)}" alt="">` : ""}
        ${net ? `<p class="am-count" id="amCount">${esc(relative(net))}</p>` : ""}
        ${l.purpose ? `<p>${esc(l.purpose)}${l.purpose.length >= 320 ? "…" : ""}</p>` : ""}
        ${l.customers.length ? `<p><b>Payload for</b> ${links(l.customers)}</p>` : ""}
        ${l.program ? `<p><b>Program</b> ${links([l.program])}</p>` : ""}`,
      actions: [
        ...(l.watch ? [{ label: "▶ Watch", href: l.watch, external: true, primary: true }] : []),
        ...(l.press ? [{ label: "Mission info", href: l.press, external: true }] : []),
        ...(l.mapUrl ? [{ label: "Map of the pad", href: l.mapUrl, external: true }] : []),
        ...(l.providerUrl ? [{ label: l.provider || "Company", href: l.providerUrl, external: true }] : []),
        { label: "Show in the list", onClick: () => { AstroModal.close(); reveal(l.id); } },
      ],
      onClose: () => { clearInterval(tick); tick = null; },
    });
    clearInterval(tick);
    if (net) tick = setInterval(() => { const el = document.getElementById("amCount"); if (el) el.textContent = relative(net); }, 1000);
  }

  // A card opens its pop-up; links inside it still just go where they point.
  const openFrom = (e) => {
    if (e.target.closest("a")) return;
    const card = e.target.closest("[data-open]");
    if (card) { e.preventDefault(); openLaunch(card.dataset.open); }
  };
  mount.addEventListener("click", openFrom);
  mount.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") openFrom(e); });

  window.LaunchesPage = { reveal, open: openLaunch, STATUS, upcoming: () => ensureData("upcoming") };
})();
