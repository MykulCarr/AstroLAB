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

  // "✓ Checked … · source" and the 30-day "Updated" chip come from assets/provenance.js.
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

  // ============================================================
  // Browse: filter bar → card grid → pop-up (astro-modal.js)
  // ============================================================
  const GROUPS = [["nasa", "NASA"], ["intl", "International"], ["commercial", "Commercial"]];
  const DESTS = [["earth", "Earth orbit & launch"], ["moon", "The Moon"], ["sun", "The Sun"], ["mercury", "Mercury"], ["venus", "Venus"],
    ["mars", "Mars"], ["jupiter", "Jupiter"], ["saturn", "Saturn"], ["outer", "Outer planets & beyond"], ["small", "Asteroids & comets"], ["scope", "Space telescopes"]];
  const DEST_LABEL = Object.fromEntries(DESTS);

  // The catalogue is fetched from data/missions.json rather than shipped as a
  // script, so ~550 KB of mission prose doesn't block first paint. Schema: data/README.md.
  let MISSIONS = [];
  const f = { q: "", group: "all", crew: "all", status: "all", dest: "all", decade: "all", sort: "live" };

  // The year (and month) from the free-text `when`, for sorting and decades.
  const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  const missionKey = (m) => {
    const w = String(m.when || "");
    const y = w.match(/\d{4}/);
    const mo = w.toLowerCase().match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/);
    return (y ? +y[0] : 9999) * 100 + (mo ? MONTHS[mo[1]] : 0);
  };
  const decadeOf = (m) => { const y = Math.floor(missionKey(m) / 100); return y < 9999 ? Math.floor(y / 10) * 10 : null; };
  const isLive = (m) => m.status && m.status.cls !== "complete" && m.status.cls !== "lost";
  const statusOf = (m) => (m.status?.cls === "lost" ? "lost" : isLive(m) ? "live" : "complete");
  const SORTS = {
    live: (a, b) => (isLive(b) - isLive(a)) || (missionKey(a) - missionKey(b)),
    newest: (a, b) => missionKey(b) - missionKey(a),
    oldest: (a, b) => missionKey(a) - missionKey(b),
    name: (a, b) => a.name.localeCompare(b.name),
  };

  function matches(m) {
    if (f.group !== "all" && m.group !== f.group) return false;
    if (f.crew !== "all" && (f.crew === "crewed") !== Boolean(m.crewed)) return false;
    if (f.status !== "all" && statusOf(m) !== f.status) return false;
    if (f.dest !== "all" && m.dest !== f.dest) return false;
    if (f.decade !== "all" && String(decadeOf(m)) !== f.decade) return false;
    if (f.q) {
      const hay = `${m.name} ${m.tagline} ${m.operator || ""} ${m.vehicle || ""} ${m.when} ${DEST_LABEL[m.dest] || ""}`.toLowerCase();
      if (!f.q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  }

  function renderFilters() {
    const mount = $("#missionsFilter");
    if (!mount) return;
    const count = (pred) => MISSIONS.filter(pred).length;
    const opt = (key, val, label, n) => `<option value="${esc(val)}"${f[key] === val ? " selected" : ""}>${esc(label)}${n != null ? ` (${n})` : ""}</option>`;
    const decades = [...new Set(MISSIONS.map(decadeOf).filter(Boolean))].sort();
    const chip = (key, val, label) => `<button type="button" class="ms-chip${f[key] === val ? " active" : ""}" data-k="${key}" data-v="${val}">${label}</button>`;
    mount.innerHTML = `
      <div class="mf-row">
        <input type="search" class="mf-search" placeholder="Search missions, rockets, years…" value="${esc(f.q)}" aria-label="Search missions" />
        <select class="mf-sel" data-k="sort" aria-label="Sort">
          ${opt("sort", "live", "Flying now first")}${opt("sort", "newest", "Newest first")}${opt("sort", "oldest", "Oldest first")}${opt("sort", "name", "A–Z")}
        </select>
      </div>
      <div class="mf-row">
        <select class="mf-sel" data-k="group" aria-label="Agency">${opt("group", "all", "All agencies")}${GROUPS.map(([k, l]) => opt("group", k, l, count((m) => m.group === k))).join("")}</select>
        <select class="mf-sel" data-k="dest" aria-label="Destination">${opt("dest", "all", "Anywhere")}${DESTS.filter(([k]) => count((m) => m.dest === k)).map(([k, l]) => opt("dest", k, l, count((m) => m.dest === k))).join("")}</select>
        <select class="mf-sel" data-k="decade" aria-label="Decade">${opt("decade", "all", "Any decade")}${decades.map((d) => opt("decade", String(d), `${d}s`, count((m) => decadeOf(m) === d))).join("")}</select>
        <select class="mf-sel" data-k="status" aria-label="Status">${opt("status", "all", "Any status")}${opt("status", "live", "Flying or coming up", count((m) => statusOf(m) === "live"))}${opt("status", "complete", "Completed", count((m) => statusOf(m) === "complete"))}${opt("status", "lost", "Lost", count((m) => statusOf(m) === "lost"))}</select>
        <span class="mf-chips">${chip("crew", "all", "All")}${chip("crew", "crewed", "👩‍🚀 Crewed")}${chip("crew", "robotic", "🤖 Robotic")}</span>
      </div>`;
  }

  function cardHTML(m) {
    return `
      <button type="button" class="mission-card" data-id="${esc(m.id)}">
        <span class="mc-top"><span class="mc-emoji" aria-hidden="true">${m.emoji || "🚀"}</span>
          <span class="badge ${esc(m.status?.cls || "profile")}">${esc(m.status?.label || "")}</span>${Provenance.chip(m.checked, "badge is-updated")}</span>
        <span class="mc-name">${esc(m.name)}</span>
        <span class="mc-tag">${esc(m.tagline || "")}</span>
        <span class="mc-sub">${[m.operator || m.agency, m.when].filter(Boolean).map(esc).join(" · ")}</span>
        <span class="mc-foot"><span class="mission-type ${m.crewed ? "is-crewed" : "is-robotic"}">${m.crewed ? "Crewed" : "Robotic"}</span>${m.dest ? `<span class="mc-dest">${esc(DEST_LABEL[m.dest])}</span>` : ""}</span>
      </button>`;
  }

  function renderMissions() {
    const mount = $("#missionsList");
    if (!mount) return;
    const list = MISSIONS.filter(matches).sort(SORTS[f.sort]);
    const n = $("#missionsCount");
    if (n) n.textContent = `${list.length} of ${MISSIONS.length} missions`;
    mount.innerHTML = list.length ? `<div class="mission-grid">${list.map(cardHTML).join("")}</div>`
      : `<p class="mission-soon-note">No missions match. Try clearing a filter.</p>`;
  }

  // A mission's full story in a wide pop-up; its panels (recap, launch tracker, where
  // the probe is now, journey map) fill in once it's open, as they did in the card.
  function openMission(id) {
    const m = MISSIONS.find((x) => x.id === id);
    if (!m) return;
    const sheet = AstroModal.open({
      icon: m.emoji || "🚀", title: m.name, sub: m.tagline || "", wide: true,
      body: `<div class="mission-body">${missionStoryHTML(m)}${Provenance.line(m.checked, "mission-checked")}</div>`,
      onClose: () => { if (location.hash === `#${id}`) history.replaceState(null, "", location.pathname); },
    });
    ["MissionRecap", "MissionLaunch", "MissionProbe", "MissionJourney"].forEach((k) => window[k]?.hydrate(sheet));
  }

  // ============================================================
  // Boot
  // ============================================================
  async function boot() {
    const bar = $("#missionsFilter"), list = $("#missionsList");
    if (bar) {
      bar.addEventListener("change", (e) => { const s = e.target.closest(".mf-sel"); if (s) { f[s.dataset.k] = s.value; renderMissions(); } });
      bar.addEventListener("click", (e) => { const c = e.target.closest(".ms-chip[data-k]"); if (c) { f[c.dataset.k] = c.dataset.v; renderFilters(); renderMissions(); } });
      let t = null;
      bar.addEventListener("input", (e) => { if (!e.target.matches(".mf-search")) return; clearTimeout(t); t = setTimeout(() => { f.q = e.target.value.trim().toLowerCase(); renderMissions(); }, 150); });
    }
    if (list) list.addEventListener("click", (e) => { const c = e.target.closest(".mission-card"); if (c) { history.replaceState(null, "", `#${c.dataset.id}`); openMission(c.dataset.id); } });

    try {
      const res = await fetch("/data/missions.json");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data) || !data.length) throw new Error("empty catalogue");
      MISSIONS = data;
      window.MissionReplay?.setCatalogue(data);
    } catch {
      if (list) list.innerHTML = `<p class="mission-soon-note">The mission catalogue couldn't be loaded just now. Please refresh to try again.</p>`;
      return;
    }

    renderFilters();
    renderMissions();
    // The About card's counts come from the data, so they can't go stale.
    const n = (pred) => MISSIONS.filter(pred).length;
    const put = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    put("mcTotal", MISSIONS.length); put("mcCrewed", n((m) => m.crewed)); put("mcRobotic", n((m) => !m.crewed));
    GROUPS.forEach(([k]) => put(`mc-${k}`, n((m) => m.group === k)));
    // Deep link: /missions#voyager-1 (the Library search) opens that mission.
    const fromHash = () => { const id = decodeURIComponent(location.hash.slice(1)); if (id) openMission(id); };
    fromHash();
    addEventListener("hashchange", fromHash);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
