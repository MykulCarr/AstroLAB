/* Impacts — "Recent fireballs & bolides": every fireball we hold from both
   NASA sources, newest first, with when/where filters (event-filters.js).
     ☄️ government-sensor events — /api/fireball-archive (NASA/JPL CNEOS, worldwide)
     🌠 fireballs people saw     — /api/skyfall-archive (NASA Meteoroid Environment
                                    Office write-ups, North America)
   CNEOS can go weeks without posting while NASA writes up eyewitness
   fireballs, so reading CNEOS alone left this list weeks behind the news.
   Same-origin only. */
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const EF = window.EventFilters, PAGE = 12, NEAR_MI = 500;
  let all = [], shown = PAGE, inWhen = () => true, inWhere = () => true;

  const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
  const row = (k, v) => `<div class="imp-fb-row"><span class="k">${k}</span><span class="v">${v ? esc(v) : "—"}</span></div>`;
  const kt = (e) => (e == null ? null : `${e >= 1 ? e.toFixed(e < 10 ? 1 : 0) : e.toFixed(2)} kt`);
  const mph = (kms) => (kms == null ? null : `${Math.round(kms * 2236.936).toLocaleString()} mph`);
  const awayLine = (e) => ($("#impFbWhere").value === "near" && e.away != null ? `<div class="fb-near">📍 ${Math.round(e.away).toLocaleString()} mi from your place</div>` : "");

  function sensorRows(a) {
    const F = Object.fromEntries(a.fields.map((f, i) => [f, i]));
    const num = (v) => (v == null ? null : parseFloat(v));
    return a.data.map((r) => {
      const lat = num(r[F.lat]) == null ? null : num(r[F.lat]) * (r[F["lat-dir"]] === "S" ? -1 : 1);
      const lon = num(r[F.lon]) == null ? null : num(r[F.lon]) * (r[F["lon-dir"]] === "W" ? -1 : 1);
      const place = r[F["near-place"]], country = r[F["near-country"]], dist = num(r[F["near-dist-km"]]);
      const mi = dist != null ? Math.round(dist * 0.621371) : 0;
      return {
        kind: "sensor", ms: Date.parse(r[F.date].replace(" ", "T") + "Z"), lat, lon, energy: num(r[F["impact-e"]]),
        alt: num(r[F.alt]), kms: num(r[F.vel]),
        near: place ? (mi >= 1 ? `${mi.toLocaleString()} mi ${r[F["near-bearing"]] || ""} of ${place}, ${country}` : `at ${place}, ${country}`) : null,
        region: EF.worldRegion({ lat, lon, country, distKm: dist }), away: lat == null ? null : EF.away([lat, lon]),
      };
    });
  }
  // NASA's Skyfalls covers North America; its place is a state or province, so default the region to it.
  const seenRows = (a) => a.events.map((e) => {
    const pt = e.end || e.start, named = EF.worldRegion({ text: e.place || "" });
    return { kind: "seen", ms: Date.parse(e.t), place: e.place, origin: e.origin && e.origin.replace(/^astroidal$/i, "asteroidal"),
      lead: e.summary.split(/(?<=\.)\s/)[0], url: e.url, altKm: e.altKm, kms: e.kms,
      region: named === "other" ? "na" : named, away: EF.away(pt) };
  });

  function card(e) {
    if (e.kind === "seen") {
      return `<div class="imp-fb seen">
        <div class="fb-date">🌠 ${esc(fmtDate(e.ms))} · <span class="fb-src">seen by people</span></div>
        <div class="fb-loc">${esc(e.place || "North America")}${e.origin ? ` · ${esc(e.origin)}` : ""}</div>
        ${awayLine(e)}
        ${e.lead ? `<p class="fb-lead">${esc(e.lead)}</p>` : ""}
        <div class="imp-fb-rows">
          ${row("Height", e.altKm && `${Math.round(e.altKm[0] * 0.621371)} → ${Math.round(e.altKm[1] * 0.621371)} mi`)}
          ${row("Velocity", mph(e.kms))}
        </div>
        <a class="fb-map" href="${esc(e.url)}" target="_blank" rel="noopener">NASA's report ↗</a>
      </div>`;
    }
    const loc = e.lat == null ? "Location not reported" : `${Math.abs(e.lat).toFixed(1)}°${e.lat < 0 ? "S" : "N"}, ${Math.abs(e.lon).toFixed(1)}°${e.lon < 0 ? "W" : "E"}`;
    return `<div class="imp-fb ${(e.energy || 0) >= 5 ? "big" : ""}">
      <div class="fb-date">☄️ ${esc(fmtDate(e.ms))} · <span class="fb-src">government sensors</span></div>
      <div class="fb-loc">${esc(loc)}</div>
      ${e.near ? `<div class="fb-near">📍 ${esc(e.near)}</div>` : ""}
      ${awayLine(e)}
      <div class="imp-fb-rows">
        ${row("Impact energy", kt(e.energy))}
        ${row("Altitude", e.alt != null && `${(e.alt * 0.621371).toFixed(1)} mi`)}
        ${row("Velocity", mph(e.kms))}
      </div>
      ${e.lat != null ? `<a class="fb-map" href="https://www.google.com/maps?q=${e.lat},${e.lon}" target="_blank" rel="noopener">View location ↗</a>` : ""}
    </div>`;
  }

  function render() {
    const byEnergy = $("#impFbSort").value === "-impact-e";
    const list = all.filter((e) => inWhen(e.ms) && inWhere(e))
      .sort(byEnergy ? (a, b) => (b.energy ?? -1) - (a.energy ?? -1) || b.ms - a.ms : (a, b) => b.ms - a.ms);
    $("#impFbShowing").textContent = list.length
      ? `Showing ${Math.min(shown, list.length)} of ${list.length.toLocaleString()} fireball${list.length > 1 ? "s" : ""}.`
      : "No fireballs match. Try a wider date range or another region.";
    $("#impFireballs").innerHTML = `<div class="imp-fb-grid">${list.slice(0, shown).map(card).join("")}</div>`;
    $("#impFbMore").innerHTML = shown < list.length
      ? `<button class="imp-expand-btn" type="button">Show more <span class="caret">▼</span></button>` : "";
  }
  const refilter = () => { shown = PAGE; render(); };

  // Either source failing leaves the other one showing.
  Promise.allSettled(["/api/fireball-archive", "/api/skyfall-archive"].map((u) => fetch(u).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })))
    .then(([cn, sf]) => {
      all = [...(cn.status === "fulfilled" ? sensorRows(cn.value) : []), ...(sf.status === "fulfilled" ? seenRows(sf.value) : [])];
      if (!all.length) throw new Error("both sources down");
      const years = [...new Set(all.map((e) => new Date(e.ms).getUTCFullYear()))].sort((a, b) => b - a);
      inWhen = EF.when({ select: $("#impFbWhen"), range: $("#impFbRange"), years, onChange: refilter });
      inWhere = EF.where({ select: $("#impFbWhere"), regions: EF.WORLD_REGIONS, items: all, nearMi: NEAR_MI, onChange: refilter });
      render();
    })
    .catch(() => { $("#impFireballs").innerHTML = `<div class="imp-err">The fireball archives are unavailable right now.</div>`; });

  $("#impFbSort").addEventListener("change", refilter);
  $("#impFbMore").addEventListener("click", (ev) => { if (ev.target.closest("button")) { shown += PAGE; render(); } });
})();
