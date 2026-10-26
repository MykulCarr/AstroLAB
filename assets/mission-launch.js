/* ============================================================
   AstroLAB — Launch tracker (ongoing / upcoming missions)
   A mission opts in with a `launches` list in data/missions.json:
   substrings matched (case-insensitive) against Launch Library
   launch names, which read "Vehicle | Mission". The panel shows the
   next matching launch with a live countdown, what else is on the
   manifest, and the last matching launch's result. Data comes from
   /api/launches, the same R2-cached feed the Launches page uses, so
   this adds no new upstream calls. missions.js calls html() and
   hydrate().
   ============================================================ */
(() => {
  "use strict";

  // Escapes quotes too, because some of this text lands inside attributes.
  const esc = (str) => String(str == null ? "" : str).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const fmtDate = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  // "Starship | Flight 15" → "Flight 15"; the vehicle is already the card's subject.
  const missionPart = (name) => String(name).split(" | ").slice(1).join(" | ") || name;
  // LL2 marks a date as firm only with GO; TBD/TBC dates are the provider's best guess.
  const FIRM = new Set(["GO"]);

  // An unconfirmed NET is often a month- or year-end placeholder, so it gets a
  // UTC date and a day count rather than a minute-precise clock it doesn't have.
  const fmtDay = (iso) => new Date(iso).toLocaleDateString(undefined, { dateStyle: "medium", timeZone: "UTC" });
  function countdown(netMs, firm) {
    const s = Math.round((netMs - Date.now()) / 1000);
    if (s <= 0) return firm ? "Launch time passed — awaiting result" : "Date passed — awaiting a new one";
    if (!firm) return `~${Math.ceil(s / 86400)} days`;
    const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    return `T− ${d ? `${d}d ` : ""}${h}h ${m}m`;
  }

  // One fetch of each scope per page, shared by every card that asks.
  let feed = null;
  const getFeed = () => feed || (feed = Promise.all(["upcoming", "recent"].map((scope) =>
    fetch(`/api/launches?scope=${scope}`).then((r) => (r.ok ? r.json() : { results: [], failed: true })).catch(() => ({ results: [], failed: true }))
  )).then(([upcoming, recent]) => ({ upcoming, recent })));

  const matches = (launch, needles) => needles.some((n) => launch.name.toLowerCase().includes(n.toLowerCase()));

  const applies = (m) => Array.isArray(m.launches) && m.launches.length > 0;

  function html(m) {
    return `
      <section class="live-panel" data-launch-panel data-match="${esc(JSON.stringify(m.launches))}">
        <div class="live-head"><span class="badge active-mission">LIVE</span> Launch tracker</div>
        <p class="live-empty">Checking the launch manifest…</p>
      </section>`;
  }

  function render(panel, { upcoming, recent }) {
    const needles = JSON.parse(panel.dataset.match);
    const next = (upcoming.results || []).filter((l) => l.net && matches(l, needles))
      .sort((a, b) => Date.parse(a.net) - Date.parse(b.net));
    const last = (recent.results || []).filter((l) => l.net && matches(l, needles))
      .sort((a, b) => Date.parse(b.net) - Date.parse(a.net))[0];
    const head = `<div class="live-head"><span class="badge active-mission">LIVE</span> Launch tracker</div>`;

    if (upcoming.failed && recent.failed) {
      panel.innerHTML = `${head}<p class="live-empty">The launch schedule couldn't be loaded just now.</p>`;
      return;
    }
    // No match at all: say nothing rather than show an empty tracker.
    if (!next.length && !last) { panel.hidden = true; return; }

    const n = next[0];
    const firm = n && FIRM.has(n.status);
    const nextBlock = n ? `
      <div class="live-hero">
        <div class="live-kicker">Next launch</div>
        <div class="live-title">${esc(missionPart(n.name))}</div>
        <div class="live-count" data-net="${Date.parse(n.net)}" data-firm="${firm ? 1 : ""}">${esc(countdown(Date.parse(n.net), firm))}</div>
        <div class="live-meta">
          ${firm ? esc(fmtDate(n.net)) : `No earlier than ${esc(fmtDay(n.net))} (UTC)`} ·
          <span class="live-status ${firm ? "is-go" : ""}">${esc(n.status)}</span>${firm ? "" : " — date not yet firm"}
        </div>
        <div class="live-meta">${esc([n.site, n.place].filter(Boolean).join(", "))}</div>
        ${n.watch ? `<a class="btn small" href="${esc(n.watch)}" target="_blank" rel="noopener">Watch</a>` : ""}
      </div>` : `<p class="live-empty">Nothing on the published manifest yet.</p>`;

    const more = next.slice(1, 4).map((l) => `<li><span>${esc(missionPart(l.name))}</span><span>${esc(FIRM.has(l.status) ? new Date(l.net).toLocaleDateString(undefined, { dateStyle: "medium" }) : `NET ${fmtDay(l.net)}`)}</span></li>`).join("");
    const extra = next.length > 4 ? `<li class="live-more-n">+ ${next.length - 4} more scheduled</li>` : "";
    const lastBlock = last ? `
      <div class="live-last">
        <span class="live-kicker">Last launch</span>
        <span>${esc(missionPart(last.name))} · ${esc(new Date(last.net).toLocaleDateString(undefined, { dateStyle: "medium" }))}</span>
        <span class="badge ${last.status === "SUCCESS" ? "complete" : "lost"}">${esc(last.statusName || last.status)}</span>
      </div>` : "";

    panel.innerHTML = `${head}
      ${nextBlock}
      ${more ? `<div class="live-kicker">Also on the manifest</div><ul class="live-list">${more}${extra}</ul>` : ""}
      ${lastBlock}
      <div class="live-source">Schedule from Launch Library 2 (The Space Devs). Dates move often; check the provider before travelling to watch.</div>`;
  }

  // Countdowns tick once a minute, for every panel on the page.
  let ticking = false;
  function tick() {
    document.querySelectorAll(".live-count[data-net]").forEach((el) => { el.textContent = countdown(+el.dataset.net, !!el.dataset.firm); });
  }

  function hydrate(card) {
    const panel = card.querySelector("[data-launch-panel]");
    if (!panel || panel.dataset.ready) return;
    panel.dataset.ready = "1";
    getFeed().then((data) => render(panel, data));
    if (!ticking) { ticking = true; setInterval(tick, 60 * 1000); }
  }

  window.MissionLaunch = { applies, html, hydrate };
})();
