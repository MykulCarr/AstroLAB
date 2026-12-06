/* AstroLAB — one page for every mission: /mission?id=<id> (mission.html).
   Reads the entry from data/missions.json and renders it with mission-story.js,
   then hydrates its live panels. No outside request beyond the ones the panels
   already make through AstroLAB's own /api routes. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const id = new URLSearchParams(location.search).get("id") || "";

  const notFound = (msg) => {
    $("#msTitle").textContent = "🚀 Mission not found";
    $("#msBody").innerHTML = `<p class="mission-soon-note">${msg} <a href="/missions">Browse all missions →</a></p>`;
  };

  async function boot() {
    let list;
    try {
      const r = await fetch("/data/missions.json");
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      list = await r.json();
    } catch { return notFound("The mission catalogue couldn't be loaded just now. Please refresh to try again."); }
    const m = list.find((x) => x.id === id);
    if (!m) return notFound("There's no mission by that name in the catalogue.");

    window.MissionReplay?.setCatalogue(list);  // the replay and journey maps look missions up by id
    document.title = `${m.name} — AstroLAB`;
    $("#msTitle").textContent = `${m.emoji || "🚀"} ${m.name}`;
    $("#msTag").textContent = m.tagline || "";
    const body = $("#msBody");
    body.innerHTML = MissionStory.html(m) + Provenance.line(m.checked, "mission-checked");
    MissionStory.hydrate(body);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
