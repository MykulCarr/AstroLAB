/* ============================================================
   AstroLAB — Mission recap (finished missions)
   A horizontal timeline of a mission's dated story beats — tap one
   to read it — plus the mission's stat tiles. Deliberately still:
   nothing animates unless the mission also has a flight replay
   (mission-replay.js), which sits at the top of the recap. Built
   from fields every catalogue entry already has (story, stats,
   status); for these missions it replaces the vertical story list,
   so each beat's text lives in one place. missions.js calls html()
   and hydrate().
   ============================================================ */
(() => {
  "use strict";

  const FINISHED = new Set(["COMPLETE", "LOST", "RETIRED"]);

  // Escapes quotes too, because some of this text lands inside attributes.
  const esc = (str) => String(str == null ? "" : str).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  const applies = (m) => FINISHED.has(m.status?.label) && Array.isArray(m.story) && m.story.length >= 2;

  function html(m) {
    const beats = m.story;
    const lost = m.status.label === "LOST";
    const dots = beats.map((b, i) => `
      <li>
        <button type="button" class="recap-dot" data-i="${i}" aria-pressed="${i === 0}">
          <span class="recap-date">${esc(b.date || `Step ${i + 1}`)}</span>
          <span class="recap-label">${esc(b.heading)}</span>
        </button>
      </li>`).join("");
    const details = beats.map((b, i) => `
      <div class="recap-detail" data-i="${i}" ${i === 0 ? "" : "hidden"}>
        <strong>${esc(b.heading)}</strong> — ${esc(b.body)}
      </div>`).join("");
    const stats = (m.stats || []).map((s) => `
      <div class="artemis-stat">
        <div class="artemis-stat-label">${esc(s.label)}</div>
        <div class="artemis-stat-value">${esc(s.value)}</div>
        ${s.note ? `<div class="artemis-stat-note">${esc(s.note)}</div>` : ""}
      </div>`).join("");
    const replay = window.MissionReplay?.applies(m) ? MissionReplay.html(m) : "";
    return `
      <section class="recap" data-recap>
        <div class="recap-head">
          <span class="recap-kicker">Mission recap</span>
          <span class="badge ${lost ? "lost" : "complete"}">${lost ? "✕" : "✓"} ${esc(m.status.label)}</span>
        </div>
        ${replay}
        <ol class="recap-line">${dots}</ol>
        <div class="recap-details" aria-live="polite">${details}</div>
        ${stats ? `<div class="artemis-stats-grid recap-stats">${stats}</div>` : ""}
      </section>`;
  }

  function select(recap, i) {
    recap.querySelectorAll(".recap-dot").forEach((d) => {
      const n = +d.dataset.i;
      d.setAttribute("aria-pressed", String(n === i));
      d.parentElement.classList.toggle("is-past", n < i);
    });
    recap.querySelectorAll(".recap-detail").forEach((d) => { d.hidden = +d.dataset.i !== i; });
  }

  // Called when a mission card opens; wires the timeline once per card.
  function hydrate(card) {
    const recap = card.querySelector("[data-recap]");
    if (!recap || recap.dataset.ready) return;
    recap.dataset.ready = "1";
    recap.addEventListener("click", (ev) => {
      const dot = ev.target.closest(".recap-dot");
      if (dot) select(recap, +dot.dataset.i);
    });
    window.MissionReplay?.hydrate(recap);
  }

  window.MissionRecap = { applies, html, hydrate };
})();
