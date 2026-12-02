/* Fireballs & Meteors — "Fireballs people saw": NASA Meteoroid Environment
   Office write-ups of eyewitness fireballs (/api/skyfall-archive, seeded by
   tools/seed-skyfalls.mjs). Cards with a when/where filter, newest first. Hands
   the events to the map in fireballs.js through a "skyfalls" DOM event.
   "Near my place" uses the place saved on /sky, worked out here — nothing is
   sent anywhere. Same-origin only. */
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PAGE = 10, DAY = 864e5, NEAR_MI = 300;
  let events = [], shown = PAGE;

  /* NASA's place names are free text ("TN-NC Border", "Atlantic Ocean, south of
     Nantucket, RI", "West Virgina"), so each is put in a region by the first
     state or province it names. Offshore wins outright. */
  const REGIONS = [
    ["ne", "Northeast", /\b(Maine|New Hampshire|Vermont|Massachusetts|Rhode Island|RI|Connecticut|New York|New Jersey|Pennsylvania|Delaware|Maryland|Northeast)\b/],
    ["se", "Southeast", /\b(West Virgini?a|Virginia|North Carolina|NC|South Carolina|Georgia|Atlanta|Florida|Alabama|Mississippi|Tennessee|TN|Kentucky)\b/],
    ["mw", "Midwest & Great Lakes", /\b(Ohio|Michigan|Indiana|Illinois|Wisconsin|Minnesota|Iowa|Missouri|Kansas|Nebraska|North Dakota|South Dakota)\b/],
    ["sc", "South Central", /\b(Texas|Oklahoma|Arkansas|Louisiana)\b/],
    ["w", "West", /\b(California|Fresno|Oregon|Washington|Idaho|Montana|Nevada|Arizona|Utah|Colorado|New Mexico|Wyoming|Alaska|Hawaii)\b/],
    ["ca", "Canada", /\b(Ontario|British Columbia|Vancouver|Quebec|Alberta|Manitoba|Saskatchewan|Nova Scotia|New Brunswick|Cockburn Island|Canada)\b/],
  ];
  const OFFSHORE = /\b(Atlantic|Pacific|Ocean|Gulf)\b/;
  function regionOf(place) {
    if (!place) return "other";
    if (OFFSHORE.test(place)) return "sea";
    let best = "other", at = Infinity;
    for (const [id, , re] of REGIONS) { const i = place.search(re); if (i > -1 && i < at) { at = i; best = id; } }
    return best;
  }
  const REGION_NAME = Object.fromEntries([...REGIONS.map(([id, n]) => [id, n]), ["sea", "Offshore"], ["other", "Elsewhere"]]);

  const loc = (() => { try { return JSON.parse(localStorage.getItem("astrolab_loc") || "null"); } catch { return null; } })();
  const miles = (a, b) => {   // great-circle distance
    const r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
    return 3958.8 * 2 * Math.asin(Math.sqrt(h));
  };

  const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
  const mi = (km) => Math.round(km * 0.621371);
  const row = (k, v) => (v ? `<div class="imp-fb-row"><span class="k">${k}</span><span class="v">${esc(v)}</span></div>` : "");

  function card(e) {
    const lead = e.summary.split("\n\n")[0];
    const origin = e.origin && e.origin.replace(/^astroidal$/i, "asteroidal");   // NASA's own typo on some reports
    return `<article class="sf-card">
      <div class="fb-date">🌠 ${esc(fmtDate(e.t))} · ${esc(e.t.slice(11, 16))} UTC</div>
      <div class="fb-loc">${esc(e.place || "North America")}${origin ? ` <span class="sf-origin">${esc(origin)}</span>` : ""}</div>
      ${e.away != null ? `<div class="fb-near">📍 ${Math.round(e.away).toLocaleString()} mi from your place</div>` : ""}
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

  /* ---- filters ---- */
  function fillControls() {
    const years = [...new Set(events.map((e) => e.t.slice(0, 4)))].sort().reverse();
    $("#sfWhen").innerHTML = [["all", "All time"], ["d30", "Last 30 days"], ["d90", "Last 90 days"], ...years.map((y) => [`y${y}`, y]), ["custom", "Custom dates…"]]
      .map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("");
    const count = {};
    for (const e of events) count[e.region] = (count[e.region] || 0) + 1;
    $("#sfWhere").innerHTML = `<option value="all">All regions</option>` +
      (loc ? `<option value="near">Near my place (${NEAR_MI} mi)</option>` : `<option value="near" disabled>Near my place — set it on The Sky</option>`) +
      Object.keys(REGION_NAME).filter((id) => count[id]).map((id) => `<option value="${id}">${esc(REGION_NAME[id])} (${count[id]})</option>`).join("");
    const today = new Date().toISOString().slice(0, 10);
    $("#sfFrom").max = $("#sfTo").max = today;
    $("#sfFrom").value = `${today.slice(0, 4)}-01-01`; $("#sfTo").value = today;
  }

  // Dates are compared in UTC, the same as the cards show them.
  function matches() {
    const when = $("#sfWhen").value, where = $("#sfWhere").value;
    let from = 0, to = Infinity;
    if (when.startsWith("d")) from = Date.now() - parseInt(when.slice(1), 10) * DAY;
    else if (when.startsWith("y")) { from = Date.parse(`${when.slice(1)}-01-01T00:00:00Z`); to = Date.parse(`${+when.slice(1) + 1}-01-01T00:00:00Z`); }
    else if (when === "custom") {
      from = Date.parse(`${$("#sfFrom").value}T00:00:00Z`) || 0;
      to = (Date.parse(`${$("#sfTo").value}T00:00:00Z`) || Infinity) + DAY;   // "to" includes that whole day
    }
    return events.filter((e) => e.ms >= from && e.ms < to &&
      (where === "all" || (where === "near" ? e.away != null && e.away <= NEAR_MI : e.region === where)));
  }

  function render() {
    $("#sfRange").hidden = $("#sfWhen").value !== "custom";
    const list = matches();
    $("#sfShowing").textContent = list.length
      ? `Showing ${Math.min(shown, list.length)} of ${list.length} report${list.length > 1 ? "s" : ""}.`
      : "No reports match. Try a wider date range or another region.";
    $("#sfList").innerHTML = list.slice(0, shown).map(card).join("");
    $("#sfMore").innerHTML = shown < list.length
      ? `<button class="imp-expand-btn" type="button">Show more <span class="caret">▼</span></button>` : "";
  }
  const refilter = () => { shown = PAGE; render(); };

  fetch("/api/skyfall-archive").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((a) => {
    events = a.events.map((e) => {
      const pt = e.end || e.start;
      return { ...e, ms: Date.parse(e.t), region: regionOf(e.place), away: loc && pt ? miles([loc.lat, loc.lon], pt) : null };
    });
    const yr = new Date().getUTCFullYear(), n = events.filter((e) => e.t.startsWith(yr)).length;
    $("#sfCount").textContent = ` ${events.length} since 2018, ${n} of them in ${yr}.`;
    fillControls();
    render();
    document.dispatchEvent(new CustomEvent("skyfalls", { detail: a.events }));
  }).catch(() => { $("#sfList").innerHTML = `<div class="imp-err">NASA's eyewitness fireball reports are unavailable right now.</div>`; });

  for (const id of ["#sfWhen", "#sfWhere", "#sfFrom", "#sfTo"]) $(id).addEventListener("change", refilter);
  $("#sfMore").addEventListener("click", (ev) => { if (ev.target.closest("button")) { shown += PAGE; render(); } });
})();
