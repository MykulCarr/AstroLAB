/* AstroLAB — Planets page: Tonight and Coming up. The planet cards are planets-cards.js.
   Positions are computed here (planet-orbits.js) for the place saved on /sky; nothing
   about the visitor leaves the page. Coming up reads the site's own sky calendar.
   On a planet's own page (<main data-planet="Mars">, planet-page.js) both lists show
   just that planet, and Coming up looks a year ahead instead of 60 days. The map under
   Tonight there is planet-map.js. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const DUSK = -6, MIN_ALT = 5, STEP = 10 * 6e4, DAY = 864e5;
  const ONLY = document.querySelector("main").dataset.planet;
  const AHEAD = ONLY ? 365 : 60;

  const loc = (() => { try { return JSON.parse(localStorage.getItem("astrolab_loc") || "null"); } catch { return null; } })();
  const tz = (loc && loc.timezone) || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const clock = (d) => d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", timeZone: tz });
  const dayFmt = (d) => d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", timeZone: tz });
  const slug = (name) => name.toLowerCase();

  /* ---------- tonight ---------- */
  // Dusk to dawn (Sun below −6°), from now if it is already dark.
  function nightWindow(now) {
    const dark = SunMoon.alt("sun", loc, now) < DUSK;
    const start = dark ? now : SunMoon.nextCrossing("sun", loc, now, DUSK, false, 24);
    const end = start && SunMoon.nextCrossing("sun", loc, start, DUSK, true, 24);
    return start && end ? { start, end } : null;
  }

  // When the planet is ≥ 5° up inside the window, and its highest point there.
  function visibility(p, w) {
    let first = null, last = null, best = null;
    for (let t = w.start.getTime(); t <= w.end.getTime(); t += STEP) {
      const d = new Date(t), alt = SkyAstro.altitude(p.ra, p.dec, loc.lat, loc.lon, d);
      if (alt < MIN_ALT) continue;
      first = first || d; last = d;
      if (!best || alt > best.alt) best = { at: d, alt, az: SkyAstro.azimuth(p.ra, p.dec, loc.lat, loc.lon, d) };
    }
    return best && { first, last, best };
  }

  function whenText(name, p, v, w) {
    if (!v) return p.elong < 15 ? `Too close to the Sun to see — ${Math.round(p.elong)}° from it`
      : `Not up after dark tonight`;
    const fromStart = v.first - w.start < 2 * STEP, toEnd = w.end - v.last < 2 * STEP;
    const span = fromStart && toEnd ? "All night" : fromStart ? `Evening, until ${clock(v.last)}`
      : toEnd ? `Morning, from ${clock(v.first)}` : `${clock(v.first)} – ${clock(v.last)}`;
    return `${span} · highest ${Math.round(v.best.alt)}° in the ${SkyAstro.compass(v.best.az)} at ${clock(v.best.at)}`;
  }

  function nearStar(p, stars) {
    let best = null;
    for (const [label, ra, dec, , con] of stars) {
      const d = SkyAstro.separation([p.ra, p.dec], [ra, dec]);
      if (!best || d < best.d) best = { d, label, con };
    }
    return best && best.d < 15 ? `${best.d < 1 ? "under 1" : Math.round(best.d)}° from ${best.label} (${best.con})` : "";
  }

  function renderTonight(names, stars) {
    const now = new Date(), w = loc && nightWindow(now);
    $("#plAsOf").innerHTML = loc
      ? `From ${esc(loc.label || `${loc.lat.toFixed(1)}°, ${loc.lon.toFixed(1)}°`)} · times in ${esc(tz)} · <a href="/sky">change place</a>`
      : `<a href="/sky">Set your place on The Sky</a> to see when each planet is up from where you are.`;
    $("#plTonightMeta").textContent = !w ? "" : `${w.start - now < STEP ? "now" : `${clock(w.start)} dusk`} → ${clock(w.end)} dawn`;
    const mid = w ? new Date((w.start.getTime() + w.end.getTime()) / 2) : now;
    $("#plTonight").innerHTML = names.map((name) => {
      const p = PlanetOrbits.at(name, mid), v = w && visibility(p, w);
      const alt = loc && SkyAstro.altitude(p.ra, p.dec, loc.lat, loc.lon, now);
      const where = !loc ? `${p.evening ? "Evening" : "Morning"} sky · ${Math.round(p.elong)}° from the Sun`
        : w ? whenText(name, p, v, w) : "No darkness tonight at this latitude";
      const nowTxt = alt > 0 && SunMoon.alt("sun", loc, now) < DUSK ? ` · now ${Math.round(alt)}° up in the ${SkyAstro.compass(SkyAstro.azimuth(p.ra, p.dec, loc.lat, loc.lon, now))}` : "";
      const phase = p.illum < 0.995 && ["Mercury", "Venus", "Mars"].includes(name) ? ` · ${Math.round(p.illum * 100)}% lit` : "";
      const find = `/sky?find=${encodeURIComponent(name)}${v ? `&t=${encodeURIComponent(v.best.at.toISOString())}` : ""}`;
      const near = nearStar(p, stars);
      return `<div class="pl-row${loc && w && !v ? " is-down" : ""}">
        <a class="pl-name" href="/${slug(name)}"><b>${esc(name)}</b><small>mag ${p.mag.toFixed(1)}${phase} · ${p.size.toFixed(p.size < 10 ? 1 : 0)}″ across</small></a>
        <span class="pl-when">${esc(where)}${esc(nowTxt)}${near ? `<small>${esc(near)}</small>` : ""}</span>
        <a class="pl-find" href="${find}" title="Find ${esc(name)} on the Sky chart${v ? " at its best tonight" : ""}" aria-label="Find ${esc(name)} on the Sky chart">🔭</a>
      </div>`;
    }).join("");
  }

  /* ---------- coming up (the site's sky calendar) ---------- */
  const PLANET_RE = /\b(Mercury|Venus|Mars|Jupiter|Saturn|Uranus|Neptune)\b/;
  // Bookkeeping lines are dropped; "close approach" repeats a conjunction hours later.
  const SKIP = /well placed|aphelion|perihelion|apogee|perigee|dichotomy|close approach/i;
  const WHY = [
    [/at opposition/i, "Opposite the Sun: up all night, and at its closest and brightest for the year."],
    [/greatest elongation east/i, "As far from the Sun as it gets in the evening sky — the best evening view."],
    [/greatest elongation west/i, "As far from the Sun as it gets in the morning sky — the best dawn view."],
    [/highest altitude in (the )?evening/i, "Highest in the sky at dusk on this apparition."],
    [/highest altitude in (the )?morning/i, "Highest in the sky at dawn on this apparition."],
    [/greatest brightness|peak brightness/i, "At its brightest for this apparition."],
    [/occultation/i, "The Moon passes in front of it — seen only from part of the Earth."],
    [/conjunction of the moon/i, "The Moon passes close by — an easy way to find it."],
    [/solar conjunction/i, "Lined up with the Sun, so lost in its glare for a few weeks."],
    [/retrograde/i, "Changes direction against the stars as Earth overtakes it, or it overtakes Earth."],
    [/conjunction of/i, "Two planets close together in the sky."],
  ];

  function parseIcal(text) {
    const out = [];
    text.replace(/\r?\n[ \t]/g, "").split("BEGIN:VEVENT").slice(1).forEach((b) => {
      const s = ((b.match(/\nSUMMARY:(.*)/) || [])[1] || "").replace(/\\,/g, ",").trim();
      const d = b.match(/\nDTSTART[^:]*:(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/);
      if (s && d) out.push({ title: s, at: new Date(Date.UTC(+d[1], +d[2] - 1, +d[3], +(d[4] || 12), +(d[5] || 0))) });
    });
    return out;
  }

  async function renderComing() {
    const now = Date.now(), until = now + AHEAD * DAY;
    const years = [...new Set([new Date(now).getUTCFullYear(), new Date(until).getUTCFullYear()])];
    const all = [];
    for (const y of years) {
      try { const r = await fetch(`/api/ical?year=${y}`); if (r.ok) all.push(...parseIcal(await r.text())); } catch { /* shown below */ }
    }
    const items = all.filter((e) => PLANET_RE.test(e.title) && (!ONLY || e.title.includes(ONLY)) && !SKIP.test(e.title) && e.at >= now - DAY / 2 && e.at <= until)
      .sort((a, b) => a.at - b.at);
    $("#plComing").innerHTML = !all.length ? `<div class="tm-state">The sky calendar didn't load — try again later.</div>`
      : !items.length ? `<div class="tm-state">No notable ${ONLY || "planet"} events in the next ${ONLY ? "12 months" : "60 days"}.</div>`
      : items.map((e) => {
        const why = (WHY.find(([re]) => re.test(e.title)) || [null, ""])[1], planet = e.title.match(PLANET_RE)[1];
        return `<a class="pl-ev" href="/${slug(ONLY || planet)}"><span class="pl-ev-date">${esc(dayFmt(e.at))}</span>
          <span class="pl-ev-what"><b>${esc(e.title)}</b>${why ? `<small>${esc(why)}</small>` : ""}</span></a>`;
      }).join("");
    fitComing();
  }

  /* The list shows at most CAP events and scrolls the rest; side by side it is also no
     taller than Tonight (on a planet page, Tonight + the orbit map), so the two end level. */
  const CAP = 9;
  function fitComing() {
    const list = $("#plComing"), tonight = $("#plTonight").closest("section");
    if (!list) return;
    list.style.maxHeight = "";
    list.classList.remove("pl-scroll");
    const kids = list.children;
    const top = list.getBoundingClientRect().top;
    let max = kids.length > CAP ? kids[CAP - 1].getBoundingClientRect().bottom - top : Infinity;
    if (getComputedStyle(list.closest(".pl-pair")).display === "grid") {
      max = Math.min(max, tonight.getBoundingClientRect().bottom - parseFloat(getComputedStyle(tonight).paddingBottom) - top);
    }
    if (max < list.scrollHeight - 1) {
      list.style.maxHeight = `${Math.max(max, 200)}px`;
      list.classList.add("pl-scroll");
    }
  }
  // Tonight's height changes on resize and when the map draws; fitComing never changes it.
  new ResizeObserver(() => requestAnimationFrame(fitComing)).observe($("#plTonight").closest("section"));

  async function boot() {
    renderComing();
    try {
      const [names, stars] = await Promise.all([PlanetOrbits.load(),
        fetch("/data/bright-stars.json").then((r) => r.json()).then((d) => d.stars).catch(() => [])]);
      renderTonight(ONLY ? [ONLY] : names, stars);
      if (window.PlanetCards) PlanetCards.render(names);
      fitComing();
    } catch {
      $("#plTonight").innerHTML = `<div class="tm-state">Couldn't load the planet orbits — try reloading.</div>`;
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
