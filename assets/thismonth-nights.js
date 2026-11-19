/* AstroLAB — This Month: the dark-sky night planner.
   For the next 30 nights at the place saved on /sky (localStorage astrolab_loc), how
   long it is truly dark — Sun below −18° AND the Moon down — sampled every 10 minutes
   with sun-moon.js. No request: positions are computed here. Best nights glow; notable
   events from the In-The-Sky feed (ThisMonth.feed, already fetched by thismonth.js)
   show as icons; tapping a night opens the Sky chart at the start of its dark window. */
(() => {
  "use strict";
  const mount = document.getElementById("tmNights");
  if (!mount || !window.SunMoon || !window.SkyAstro) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const loc = (() => { try { return JSON.parse(localStorage.getItem("astrolab_loc") || "null"); } catch { return null; } })();
  const tz = (loc && loc.timezone) || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const NIGHTS = 30, STEP = 10 * 6e4;
  const hours = (min) => (min >= 60 ? `${(min / 60).toFixed(1).replace(/\.0$/, "")}h` : min > 0 ? `${min}m` : "0");
  const clock = (t) => new Date(t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", timeZone: tz });

  /* One night = local noon to the next noon, so a whole night sits in one cell. */
  function night(noon) {
    let dark = 0, clear = 0, firstClear = null, darkFrom = null, darkTo = null;
    for (let t = noon; t < noon + 864e5; t += STEP) {
      const d = new Date(t);
      if (SunMoon.alt("sun", loc, d) >= -18) continue;
      dark += 10;
      if (darkFrom === null) darkFrom = t;
      darkTo = t + STEP;
      // A Moon under ~5% lit hardly brightens the sky, so it counts as down.
      const p = SunMoon.at(d);
      const moonUp = SunMoon.alt("moon", loc, d) > 0.13 && SkyAstro.moonPhase(p.sun, p.moon).illum > 0.05;
      if (!moonUp) { clear += 10; if (firstClear === null) firstClear = t; }
    }
    return { dark, clear, firstClear, darkFrom, darkTo };
  }

  // The Moon's look at local midnight, which is what a night's sky is mostly like.
  function moonAt(t) { const p = SunMoon.at(new Date(t)); return SkyAstro.moonPhase(p.sun, p.moon); }

  const NOTABLE = /meteor shower|eclipse|supermoon|conjunction|occultation|at opposition|greatest elongation/i;
  const icon = (title) => (/eclipse/i.test(title) ? "🌑" : /meteor/i.test(title) ? "🌠" : /opposition|elongation|conjunction/i.test(title) ? "🪐" : "✦");

  function render(events) {
    const start = new Date(); start.setHours(12, 0, 0, 0);
    if (Date.now() < start.getTime() - 6 * 36e5) start.setDate(start.getDate() - 1);   // before 6 am: still last night
    const rows = Array.from({ length: NIGHTS }, (_, i) => {
      const d = new Date(start); d.setDate(d.getDate() + i);
      const noon = d.getTime();
      const n = loc ? night(noon) : null;
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const evs = events.filter((e) => `${e.date.getFullYear()}-${e.date.getMonth()}-${e.date.getDate()}` === key);
      return { d, noon, n, moon: moonAt(noon + 12 * 36e5), evs };
    });
    const most = Math.max(0, ...rows.map((r) => (r.n ? r.n.clear : 0)));
    const isBest = (r) => r.n && r.n.clear >= 120 && r.n.clear >= most * 0.75;
    const bestCount = rows.filter(isBest).length;
    nightRows = rows; nightBest = isBest;

    const head = loc
      ? `<span class="meta">${esc(loc.label || "your place")} · ${bestCount} best night${bestCount === 1 ? "" : "s"} glow</span>`
      : `<span class="meta">Moon only — <a href="/sky">set your place on The Sky</a> to see dark hours</span>`;
    mount.innerHTML = `
      <div class="tm-head"><h2>🌌 Best nights this month</h2>${head}</div>
      <p class="tn-key">${loc ? "Bar = share of the night that is fully dark with the Moon down; hours below it. " : ""}Tap a night to see that sky.</p>
      <div class="tn-grid">${rows.map((r, i) => {
        const pct = r.n && r.n.dark ? Math.round((r.n.clear / r.n.dark) * 100) : 0;
        const at = r.n && r.n.firstClear ? r.n.firstClear : r.noon + 10 * 36e5;   // else 10 pm
        const tip = [
          r.d.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" }),
          r.n ? `${hours(r.n.clear)} truly dark of ${hours(r.n.dark)} dark${r.n.firstClear ? ` · from ${clock(r.n.firstClear)}` : ""}` : "",
          `Moon ${Math.round(r.moon.illum * 100)}%`,
          ...r.evs.map((e) => e.title),
        ].filter(Boolean).join("\n");
        return `<a class="tn-night${isBest(r) ? " best" : ""}${i === 0 ? " tonight" : ""}" href="/sky?t=${encodeURIComponent(new Date(at).toISOString())}" title="${esc(tip)}" data-night="${i}">
          <span class="tn-date"><b>${r.d.getDate()}</b>${i === 0 ? "Tonight" : esc(r.d.toLocaleDateString(undefined, { weekday: "short" }))}</span>
          ${r.n ? `<span class="tn-bar"><i style="width:${pct}%"></i></span><span class="tn-hrs">${hours(r.n.clear)}</span>` : ""}
          <span class="tn-moon">${r.moon.emoji}<small>${Math.round(r.moon.illum * 100)}%</small></span>
          <span class="tn-ev">${r.evs.slice(0, 2).map((e) => `<span aria-label="${esc(e.title)}">${icon(e.title)}</span>`).join("")}</span>
        </a>`;
      }).join("")}</div>`;
  }

  /* ---------- a night's pop-up card (astro-modal.js) ---------- */
  let nightRows = [], nightBest = () => false;
  function openNight(i) {
    const r = nightRows[i];
    if (!r || !window.AstroModal) return;
    const at = r.n && r.n.firstClear ? r.n.firstClear : r.noon + 10 * 36e5;
    const moonPct = Math.round(r.moon.illum * 100);
    AstroModal.open({
      icon: nightBest(r) ? "🌟" : "🌌",
      title: `${i === 0 ? "Tonight · " : ""}${r.d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}`,
      sub: nightBest(r) ? "One of the best nights this month" : loc ? (loc.label || "your place") : "Moon only — set your place on The Sky",
      facts: [
        ["Fully dark", r.n && r.n.darkFrom ? `${clock(r.n.darkFrom)} – ${clock(r.n.darkTo)} (${hours(r.n.dark)})` : r.n ? "never — twilight all night" : ""],
        ["Truly dark", r.n ? (r.n.clear ? `${hours(r.n.clear)}, Moon down — from ${clock(r.n.firstClear)}` : "none — the Moon is up all through the dark hours") : ""],
        ["Moon", `${r.moon.emoji} ${moonPct}% lit${moonPct < 5 ? " — no moonlight to speak of" : ""}`],
      ],
      body: r.evs.length ? `<ul class="am-list">${r.evs.map((e) => `<li>${icon(e.title)} ${esc(e.title)}</li>`).join("")}</ul>` : "",
      actions: [{ label: "🌌 Open the Sky chart that night", href: `/sky?t=${encodeURIComponent(new Date(at).toISOString())}`, primary: true }],
    });
  }
  mount.addEventListener("click", (e) => {
    const a = e.target.closest("[data-night]");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;   // let new-tab clicks through
    e.preventDefault();
    openNight(+a.dataset.night);
  });

  // Draw at once (Moon + dark hours need nothing fetched), then again with event icons.
  // Waits for DOMContentLoaded so thismonth.js's boot (registered first) has set ThisMonth.feed.
  const go = () => {
    render([]);
    (window.ThisMonth ? window.ThisMonth.feed : Promise.resolve([]))
      .then((feed) => render((feed || []).filter((e) => NOTABLE.test(e.title))))
      .catch(() => {});
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go);
  else go();
})();
