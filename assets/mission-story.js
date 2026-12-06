/* AstroLAB — one mission's full story as HTML, shared by the /missions pop-up and
   the /mission?id=… page (mission-page.js). The live panels inside it (recap, launch
   tracker, where the probe is now, journey map) come from mission-*.js; the caller
   runs MissionStory.hydrate(el) once the HTML is in the page. */
(() => {
  "use strict";
  // Escapes quotes too, because some of this text lands inside attributes (link hrefs).
  const esc = (str) => String(str == null ? "" : str).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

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

  const hydrate = (el) => ["MissionRecap", "MissionLaunch", "MissionProbe", "MissionJourney"].forEach((k) => window[k]?.hydrate(el));

  window.MissionStory = { html: missionStoryHTML, hydrate };
})();
