/* ============================================================
   AstroLAB — "Where it is now" (active deep-space probes)
   Distance from Earth and the Sun, one-way signal time, range rate
   and mission day, from /api/probes — a Worker-side snapshot of NASA/
   JPL Horizons refreshed every 6 hours, so the browser never calls
   JPL. Which missions get the panel is decided by that endpoint's
   list (functions/api/probes.js); a card whose id it doesn't return
   simply never shows one. missions.js calls html() and hydrate().
   ============================================================ */
(() => {
  "use strict";

  const KM_PER_AU = 149597870.7;
  const LIGHT_SEC_PER_AU = 499.004784;
  const MI_PER_KM = 0.621371;

  const esc = (str) => String(str == null ? "" : str).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const n = (v, digits = 0) => v.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

  function bigDistance(km) {
    if (km >= 1e9) return `${n(km / 1e9, 2)} billion`;
    if (km >= 1e6) return `${n(km / 1e6, 2)} million`;
    return n(Math.round(km / 1000) * 1000);
  }
  const au = (v) => `${n(v, v < 1 ? 4 : 2)} AU`;
  function signalTime(deltaAu) {
    const s = deltaAu * LIGHT_SEC_PER_AU;
    if (s < 60) return `${n(s, 1)} s`;
    if (s < 3600) return `${Math.floor(s / 60)}m ${Math.round(s % 60)}s`;
    return `${Math.floor(s / 3600)}h ${Math.round((s % 3600) / 60)}m`;
  }
  function ago(ms) {
    const h = Math.round((Date.now() - ms) / 3600000);
    return h < 1 ? "within the hour" : `${h} h ago`;
  }

  let feed = null;
  const getFeed = () => feed || (feed = fetch("/api/probes")
    .then((r) => (r.ok ? r.json() : { probes: {} }))
    .catch(() => ({ probes: {} })));

  // Every card gets a hidden placeholder; hydrate() fills it only if the feed knows the id.
  const html = (m) => `<section class="live-panel" data-probe-panel="${esc(m.id)}" hidden></section>`;

  function tile(label, value, note) {
    return `
      <div class="artemis-stat">
        <div class="artemis-stat-label">${esc(label)}</div>
        <div class="artemis-stat-value">${esc(value)}</div>
        ${note ? `<div class="artemis-stat-note">${esc(note)}</div>` : ""}
      </div>`;
  }

  function render(panel, p) {
    const earthKm = p.delta * KM_PER_AU;
    const away = p.deldot >= 0;
    const launched = Date.parse(`${p.launched}T00:00:00Z`);
    const day = Math.floor((Date.now() - launched) / 86400000) + 1;
    panel.innerHTML = `
      <div class="live-head"><span class="badge active-mission">LIVE</span> Where it is now</div>
      <div class="artemis-stats-grid recap-stats">
        ${tile("From Earth", `${bigDistance(earthKm)} km`, `${au(p.delta)} · ${bigDistance(earthKm * MI_PER_KM)} mi`)}
        ${tile("From the Sun", au(p.r), `${bigDistance(p.r * KM_PER_AU)} km`)}
        ${tile("Signal time", signalTime(p.delta), "one way, at the speed of light")}
        ${tile("Range rate", `${away ? "+" : "−"}${n(Math.abs(p.deldot), 1)} km/s`, away ? "moving away from Earth" : "closing on Earth")}
        ${tile("Mission day", `Day ${n(day)}`, `launched ${new Date(launched).toLocaleDateString(undefined, { dateStyle: "medium", timeZone: "UTC" })}`)}
      </div>
      ${p.via ? `<p class="live-source">On the surface of ${esc(p.via)} — these are ${esc(p.via)}'s own figures, which is where the rover is.</p>` : ""}
      <p class="live-source">Computed by NASA/JPL Horizons, ${esc(ago(p.at))}. Distances change slowly; refreshed every 6 hours.</p>`;
    panel.hidden = false;
  }

  function hydrate(card) {
    const panel = card.querySelector("[data-probe-panel]");
    if (!panel || panel.dataset.ready) return;
    panel.dataset.ready = "1";
    getFeed().then((data) => {
      const p = data.probes?.[panel.dataset.probePanel];
      if (p) render(panel, p);
    });
  }

  // Only still-flying missions can have a position worth showing.
  const applies = (m) => m.status?.cls === "active-mission";

  window.MissionProbe = { applies, html, hydrate };
})();
