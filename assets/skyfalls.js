/* Fireballs & Meteors — "Fireballs people saw": NASA Meteoroid Environment
   Office write-ups of eyewitness fireballs (/api/skyfall-archive, seeded by
   tools/seed-skyfalls.mjs). Renders the cards, then hands the events to the
   map in fireballs.js through a "skyfalls" DOM event. Same-origin only. */
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PAGE = 6;
  let events = [], shown = PAGE;

  const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
  const mi = (km) => Math.round(km * 0.621371);
  const row = (k, v) => (v ? `<div class="imp-fb-row"><span class="k">${k}</span><span class="v">${esc(v)}</span></div>` : "");

  function card(e) {
    const lead = e.summary.split("\n\n")[0];
    const origin = e.origin && e.origin.replace(/^astroidal$/i, "asteroidal");   // NASA's own typo on some reports
    return `<article class="sf-card">
      <div class="fb-date">🌠 ${esc(fmtDate(e.t))} · ${esc(e.t.slice(11, 16))} UTC</div>
      <div class="fb-loc">${esc(e.place || "North America")}${origin ? ` <span class="sf-origin">${esc(origin)}</span>` : ""}</div>
      ${lead ? `<p class="sf-sum">${esc(lead)}</p>` : ""}
      <div class="imp-fb-rows">
        ${row("Height", e.altKm && `${mi(e.altKm[0])} → ${mi(e.altKm[1])} mi up`)}
        ${row("Speed", e.kms && `${Math.round(e.kms * 2236.936).toLocaleString()} mph`)}
        ${row("Size", e.size)}
        ${row("Peak brightness", e.mag != null && `magnitude ${e.mag}`)}
        ${row("Path worked out from", e.method)}
      </div>
      <a class="sf-more" href="${esc(e.url)}" target="_blank" rel="noopener">NASA's full report →</a>
    </article>`;
  }

  function render() {
    $("#sfList").innerHTML = events.slice(0, shown).map(card).join("");
    $("#sfMore").innerHTML = shown < events.length
      ? `<button class="imp-expand-btn" type="button">Show more <span class="caret">▼</span></button>` : "";
  }

  fetch("/api/skyfall-archive").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((a) => {
    events = a.events;
    const yr = new Date().getUTCFullYear(), n = events.filter((e) => e.t.startsWith(yr)).length;
    $("#sfCount").textContent = ` ${events.length} since 2018, ${n} of them in ${yr}.`;
    render();
    document.dispatchEvent(new CustomEvent("skyfalls", { detail: events }));
  }).catch(() => { $("#sfList").innerHTML = `<div class="imp-err">NASA's eyewitness fireball reports are unavailable right now.</div>`; });

  $("#sfMore").addEventListener("click", (ev) => { if (ev.target.closest("button")) { shown += PAGE; render(); } });
})();
