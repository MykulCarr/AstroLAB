/* AstroLAB — Launches page: the Next-up hero and the This-week strip.
   Reads the same upcoming snapshot as the list (LaunchesPage.upcoming(), one shared
   request) and hands clicks back to the list via LaunchesPage.reveal(id). */
(() => {
  "use strict";
  const hero = document.getElementById("launchHero");
  const week = document.getElementById("launchWeek");
  if (!hero || !window.LaunchesPage) return;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clock = window.LaunchClock;

  // What a Launch Library status actually means, for someone who doesn't follow launches.
  const STATUS = {
    GO: "Go for launch: the date and time are confirmed.",
    TBC: "To be confirmed: the date is likely, but not yet official.",
    TBD: "To be determined: no firm date yet, so expect it to move.",
    HOLD: "On hold: the countdown is paused.",
    "IN FLIGHT": "In flight right now.",
  };
  const tone = (st) => (st === "GO" || st === "IN FLIGHT" ? "go" : st === "HOLD" ? "bad" : "tbd");
  const split = (name) => { const [rocket, mission] = String(name).split(" | "); return { rocket, mission: mission || rocket }; };
  const timeOf = (t) => new Date(t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

  function renderHero(l) {
    const { rocket, mission } = split(l.name);
    const where = [l.site, l.place].filter(Boolean).join(" · ");
    const when = new Date(l.t).toLocaleString(undefined, { weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    hero.innerHTML = `
      <div class="lh-card">
        ${l.img ? `<img class="lh-img" src="${esc(l.img)}" alt="" />` : `<div class="lh-img lh-noimg" aria-hidden="true">🚀</div>`}
        <div class="lh-body">
          <div class="lh-eyebrow">Next up</div>
          <h2 class="lh-mission">${esc(mission)}</h2>
          <div class="lh-sub">${esc(rocket)}${l.provider ? ` · ${esc(l.provider)}` : ""}</div>
          <div class="lh-count" id="lhCount" aria-live="off">${clock(l.t)}</div>
          <div class="lh-when">${esc(when)}${where ? ` · 📍 ${esc(where)}` : ""}</div>
          <div class="lh-status"><span class="pill ${tone(l.status)}">${esc(l.status || "—")}</span> ${esc(STATUS[l.status] || l.statusName || "")}</div>
          <div class="lh-actions">
            ${l.watch ? `<a class="lh-btn primary" href="${esc(l.watch)}" target="_blank" rel="noopener">▶ Watch</a>` : ""}
            <button type="button" class="lh-btn" data-reveal="${esc(l.id)}">Details ↓</button>
          </div>
        </div>
      </div>`;
    const el = document.getElementById("lhCount");
    setInterval(() => {
      el.textContent = l.t > Date.now() ? clock(l.t) : "Liftoff window open";
      el.classList.toggle("soon", l.t - Date.now() < 864e5);
    }, 1000);
    el.classList.toggle("soon", l.t - Date.now() < 864e5);
  }

  /* Seven days from today, local time, as agenda rows: one slim row per day that has
     launches, each launch a chip (time + mission) that jumps to its card. Empty days
     fold into one line, so the strip is only as tall as the week is busy. */
  function renderWeek(rows) {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const days = Array.from({ length: 7 }, (_, i) => {
      const d0 = new Date(start); d0.setDate(d0.getDate() + i);
      const d1 = new Date(d0); d1.setDate(d1.getDate() + 1);
      return { i, d0, items: rows.filter((l) => l.t >= Math.max(d0, Date.now() - 36e5) && l.t < d1) };
    });
    // Built by hand: en-US formats {weekday, day} as "20 Fri".
    const label = (d) => (d.i === 0 ? "Today" : `${d.d0.toLocaleDateString(undefined, { weekday: "short" })} ${d.d0.getDate()}`);
    const total = days.reduce((n, d) => n + d.items.length, 0);
    const busy = days.filter((d) => d.items.length), quiet = days.filter((d) => !d.items.length);
    // A TBD/TBC time is a placeholder, so show the status instead of a precise-looking clock.
    const chip = (l) => { const { rocket, mission } = split(l.name); const firm = l.status === "GO" || l.status === "IN FLIGHT";
      return `<button type="button" class="lw-chip ${tone(l.status)}" data-reveal="${esc(l.id)}" title="${esc(`${mission} · ${rocket}${l.provider ? " · " + l.provider : ""} · ${l.status}`)}">
        <span class="lw-t">${esc(firm ? timeOf(l.t) : l.status)}</span><span class="lw-m">${esc(mission)}</span></button>`; };
    week.innerHTML = `
      <div class="lw-head"><h2>This week</h2><span class="meta">${total} launch${total === 1 ? "" : "es"} in the next 7 days</span></div>
      ${busy.map((d) => `<div class="lw-row"><span class="lw-day">${esc(label(d))}</span><div class="lw-chips">${d.items.map(chip).join("")}</div></div>`).join("")
        || `<div class="lw-none">No launches scheduled this week.</div>`}
      ${busy.length && quiet.length ? `<div class="lw-none">No launches ${quiet.map((d) => esc(label(d))).join(" · ")}</div>` : ""}`;
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-reveal]");
    if (b && (hero.contains(b) || week.contains(b))) window.LaunchesPage.reveal(b.dataset.reveal);
  });

  window.LaunchesPage.upcoming().then((d) => {
    const rows = (d.results || []).map((l) => ({ ...l, t: Date.parse(l.net) })).filter((l) => Number.isFinite(l.t))
      .filter((l) => l.t > Date.now() || (l.status === "IN FLIGHT" && l.t > Date.now() - 3 * 36e5))
      .sort((a, b) => a.t - b.t);
    if (!rows.length) { hero.hidden = true; week.hidden = true; return; }
    renderHero(rows[0]);
    if (week) renderWeek(rows);
  }).catch(() => { hero.hidden = true; if (week) week.hidden = true; });
})();
