/* ============================================================
   AstroLAB — Missions
   Renders the catalogue from data/missions.json. The panels inside
   a card live in their own files and are hydrated when it opens:
   mission-recap.js (finished missions), mission-launch.js (launches
   to come) and mission-probe.js (where active probes are now).
   ============================================================ */
(() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  // Escapes quotes too, because some of this text lands inside attributes (link hrefs).
  const esc = (str) => String(str == null ? "" : str).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  // ============================================================
  // Data-driven mission catalogue (story cards)
  // ============================================================
  function listCard(fallbackTitle, block, cls) {
    if (!block || !Array.isArray(block.items) || !block.items.length) return "";
    const head = block.heading || fallbackTitle;
    return `
      <section class="story-card ${cls}">
        <h4 class="story-card-h">${esc(head)}</h4>
        <ul class="story-ul">${block.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
      </section>`;
  }

  /* Provenance: `checked: {date, source, url?, changed?}` says when the entry was
     last verified and against what. A check that changed the content also earns
     an "Updated" chip in the card header for 30 days, so returning readers can
     spot what moved. Dates are YYYY-MM-DD, read as UTC so they never shift a day. */
  const UPDATED_DAYS = 30;
  const fmtDay = (iso, opts) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", ...opts });
  const recentlyUpdated = (c) => c && c.changed && Date.now() - Date.parse(`${c.date}T00:00:00Z`) < UPDATED_DAYS * 864e5;
  function checkedHTML(c) {
    if (!c || !c.date) return "";
    const src = c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.source)}</a>` : esc(c.source || "");
    return `<p class="mission-checked"><span aria-hidden="true">✓</span> Checked ${esc(fmtDay(c.date, { day: "numeric", month: "short", year: "numeric" }))}${src ? ` · ${src}` : ""}</p>`;
  }

  function missionStoryHTML(m) {
    const overline = [m.crewed ? "Crewed" : "Uncrewed", m.operator || m.agency, m.vehicle, m.when]
      .filter(Boolean).map(esc).join(" &middot; ");

    // A stub entry (title + date only) renders a clean placeholder.
    const hasDetail = (m.story && m.story.length) || m.firsts || m.challenges || m.legacy ||
      (m.stats && m.stats.length) || (m.crew && m.crew.length) || (m.links && m.links.length);
    if (!m.significance && !hasDetail) {
      return `<div class="mission-overline">${overline}</div>
        <p class="mission-soon-note">Full mission story coming soon.</p>`;
    }
    const lead = m.significance ? `<p class="story-lead">${esc(m.significance)}</p>` : "";
    if (!hasDetail) return `<div class="mission-overline">${overline}</div>${lead}`;

    // Finished missions open with the recap, which carries the story beats and the stat tiles.
    const recap = window.MissionRecap && MissionRecap.applies(m) ? MissionRecap.html(m) : "";
    // Missions with launches still to come open with the live launch tracker.
    const launch = window.MissionLaunch && MissionLaunch.applies(m) ? MissionLaunch.html(m) : "";
    // Active probes get a "where it is now" panel, filled only if /api/probes tracks them.
    const probe = window.MissionProbe && MissionProbe.applies(m) ? MissionProbe.html(m) : "";
    // …and a map of the path they have flown, from launch to today.
    const journey = window.MissionJourney && MissionJourney.applies(m) ? MissionJourney.html(m) : "";
    const beats = (m.story || []).map((b) => `
      <div class="story-beat">
        <span class="beat-dot" aria-hidden="true"></span>
        <div class="beat-body">
          <div class="beat-head">${b.date ? `<span class="beat-date">${esc(b.date)}</span>` : ""}${esc(b.heading)}</div>
          <p>${esc(b.body)}</p>
        </div>
      </div>`).join("");
    const stats = (m.stats || []).map((s) => `
      <div class="artemis-stat">
        <div class="artemis-stat-label">${esc(s.label)}</div>
        <div class="artemis-stat-value">${esc(s.value)}</div>
        ${s.note ? `<div class="artemis-stat-note">${esc(s.note)}</div>` : ""}
      </div>`).join("");
    const crew = (m.crew || []).map((c) => `<li><strong>${esc(c.name)}</strong><span>${esc(c.role)}</span></li>`).join("");
    const links = (m.links || []).map((l) => `
      <a class="artemis-command-link" href="${esc(l.url)}" target="_blank" rel="noopener">
        <strong>${esc(l.label)}</strong>${l.note ? `<span>${esc(l.note)}</span>` : ""}
      </a>`).join("");

    return `
      <div class="mission-overline">${overline}</div>
      ${lead}
      ${probe}
      ${journey}
      ${launch}
      ${recap}
      <div class="story-grid">
        <div class="story-main">
          ${beats && !recap ? `<section class="story-section"><h3 class="story-h">The story</h3><div class="story-beats">${beats}</div></section>` : ""}
          ${listCard("Challenges faced", m.challenges, "is-challenge")}
        </div>
        <aside class="story-side">
          ${listCard("Accomplishments & firsts", m.firsts, "is-first")}
          ${listCard("Key takeaways & legacy", m.legacy, "is-legacy")}
          ${stats && !recap ? `<section class="story-card"><h4 class="story-card-h">By the numbers</h4><div class="artemis-stats-grid">${stats}</div></section>` : ""}
          ${crew ? `<section class="story-card"><h4 class="story-card-h">Crew</h4><ul class="mission-crew">${crew}</ul></section>` : ""}
          ${links ? `<section class="story-card"><h4 class="story-card-h">Explore</h4><div class="mission-links">${links}</div></section>` : ""}
        </aside>
      </div>`;
  }

  function missionCardHTML(m) {
    return `
      <section class="mission" id="${esc(m.id)}" data-crewed="${m.crewed ? "1" : "0"}">
        <details class="mission-details">
          <summary class="mission-summary">
            <span class="mission-emoji" aria-hidden="true">${m.emoji || "🚀"}</span>
            <div class="mission-id">
              <div class="mission-name">${esc(m.name)}</div>
              <div class="mission-tagline">${esc(m.tagline || "")}</div>
              <div class="mission-sub">${[m.operator || m.agency, m.when].filter(Boolean).map(esc).join(" · ")}</div>
            </div>
            <span class="mission-type ${m.crewed ? "is-crewed" : "is-robotic"}">${m.crewed ? "Crewed" : "Uncrewed"}</span>
            <span class="badge ${esc(m.status?.cls || "profile")}">${esc(m.status?.label || "")}</span>
            ${recentlyUpdated(m.checked) ? `<span class="badge is-updated">Updated ${esc(fmtDay(m.checked.date, { day: "numeric", month: "short" }))}</span>` : ""}
            <span class="mission-chevron" aria-hidden="true">▾</span>
          </summary>
          <div class="mission-body">
            ${missionStoryHTML(m)}
            ${checkedHTML(m.checked)}
          </div>
        </details>
      </section>`;
  }

  // ============================================================
  // Filter + render — grouped by interest (nation / company)
  // ============================================================
  const GROUPS = [["nasa", "NASA"], ["intl", "International"], ["commercial", "Commercial"]];
  const GROUP_LABEL = Object.fromEntries(GROUPS);
  let missionFilter = "all";

  // The catalogue is fetched from data/missions.json rather than shipped as a
  // script, so ~450 KB of mission prose doesn't block first paint. Populated
  // once by boot() before anything renders. Schema: data/README.md.
  let MISSIONS = [];

  // Order within a group: still-flying / upcoming missions first ("live"),
  // then completed/lost missions in chronological order. The sort key is read
  // from the `when` string (year, plus month when present), so entries can be
  // authored in any order in the data file.
  const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  const missionKey = (m) => {
    const w = String(m.when || "");
    const y = w.match(/\d{4}/);
    const mo = w.toLowerCase().match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/);
    return (y ? +y[0] : 9999) * 100 + (mo ? MONTHS[mo[1]] : 0);
  };
  const isLive = (m) => m.status && m.status.cls !== "complete" && m.status.cls !== "lost";
  const sortMissions = (list) => list.slice().sort((a, b) => (isLive(b) - isLive(a)) || (missionKey(a) - missionKey(b)));

  function renderFilterTabs() {
    const mount = $("#missionsFilter");
    if (!mount) return;
    const all = MISSIONS;
    const count = (k) => (k === "all" ? all.length : all.filter((m) => m.group === k).length);
    const tabs = [["all", "All missions"], ...GROUPS].filter(([k]) => k === "all" || count(k) > 0);
    mount.innerHTML = tabs
      .map(([k, label]) => `<button type="button" class="mission-tab ${k === missionFilter ? "active" : ""}" data-filter="${k}">${label}<span class="n">${count(k)}</span></button>`)
      .join("");
  }

  // Render the list, with group section headers when viewing "All".
  function renderMissions() {
    const mount = $("#missionsList");
    if (!mount) return;
    const all = MISSIONS;
    const list = missionFilter === "all" ? all : all.filter((m) => m.group === missionFilter);
    if (!list.length) {
      mount.innerHTML = `<p class="mission-soon-note">No missions in this group yet.</p>`;
      return;
    }
    let html = "";
    if (missionFilter === "all") {
      const order = [...GROUPS.map(([k]) => k), "other"];
      for (const key of order) {
        const sub = sortMissions(list.filter((m) => (GROUP_LABEL[m.group] ? m.group : "other") === key));
        if (!sub.length) continue;
        html += `<h2 class="missions-group-head">${esc(GROUP_LABEL[key] || "Other")}<span class="missions-group-count">${sub.length}</span></h2>`;
        html += sub.map(missionCardHTML).join("");
      }
    } else {
      html = sortMissions(list).map(missionCardHTML).join("");
    }
    mount.innerHTML = html;
  }

  // ============================================================
  // Boot
  // ============================================================
  async function boot() {
    // Delegated, so it can be wired before the tabs themselves exist.
    const filterBar = $("#missionsFilter");
    if (filterBar) filterBar.addEventListener("click", (ev) => {
      const btn = ev.target.closest(".mission-tab");
      if (!btn || btn.dataset.filter === missionFilter) return;
      missionFilter = btn.dataset.filter;
      renderFilterTabs();
      renderMissions();
    });

    // `toggle` doesn't bubble, so listen in the capture phase to catch every card opening.
    const list = $("#missionsList");
    if (list) list.addEventListener("toggle", (ev) => {
      if (!ev.target.open) return;
      window.MissionRecap?.hydrate(ev.target);
      window.MissionLaunch?.hydrate(ev.target);
      window.MissionProbe?.hydrate(ev.target);
      window.MissionJourney?.hydrate(ev.target);
    }, true);

    try {
      const res = await fetch("/data/missions.json");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data) || !data.length) throw new Error("empty catalogue");
      MISSIONS = data;
      window.MissionReplay?.setCatalogue(data);
    } catch {
      const mount = $("#missionsList");
      if (mount) {
        mount.innerHTML = `<p class="mission-soon-note">The mission catalogue couldn't be loaded just now. Please refresh to try again.</p>`;
      }
      return;
    }

    renderFilterTabs();
    renderMissions();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
