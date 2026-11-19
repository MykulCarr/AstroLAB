/* AstroLAB — "Tonight" for the Sky page.
   ------------------------------------------------------------
   Worked out for the chart's place and night, three short lists:
     • Planets & Moon — which are up during darkness, until when, and when and
       where they stand highest.
     • Best deep-sky — the catalogue galaxies, nebulae and clusters that climb
       highest tonight (brighter first).
     • Events — tonight and the next few nights from the site's own sky
       calendar (/api/ical, In-The-Sky.org), keeping what you can go out and
       see (conjunctions, occultations, showers, eclipses, phases) and
       dropping orbital bookkeeping (perihelion, apogee, solar conjunction).
   Tapping an item sets the chart to the best moment and flies there at a
   "context" zoom — wide enough to see the surrounding constellations, so you
   can find it in your own sky — then opens its info card.

   "Tonight" = from the end of nautical twilight (Sun 12° down) to the start of
   the next one, found by stepping the Sun's altitude in 10-minute steps.

     SkyTonight.init({ mount, targets, chartDate, setChartDate, place, tz, fly, show })
     SkyTonight.render() */
(() => {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const STEP = 10 * 60e3, DARK = -12, CONTEXT_ZOOM = 1.4;
  let o = null, cal = null, items = [];

  // Where each major shower's meteors appear to come from (J2000, approximate).
  const RADIANTS = {
    quadrantid: [230, 49], lyrid: [271, 34], "eta aquariid": [338, -1], "delta aquariid": [340, -16],
    perseid: [48, 58], draconid: [262, 54], orionid: [95, 16], "southern taurid": [52, 15],
    "northern taurid": [58, 22], leonid: [152, 22], geminid: [112, 33], ursid: [217, 76],
  };
  // In-The-Sky events that are bookkeeping, not something to look at.
  const SKIP = /aphelion|perihelion|apogee|perigee|solar conjunction|greatest elongation|dichotomy|at node|equinox|solstice|asteroid|passes (perigee|perihelion)/i;

  const nameOf = (t) => t.label.replace(/^[^\p{L}\p{N}]+\s*/u, "").trim();
  const clock = (d) => new Intl.DateTimeFormat("en-GB", { timeZone: o.tz(), hour: "2-digit", minute: "2-digit" }).format(d);
  const dayClock = (d) => new Intl.DateTimeFormat("en-GB", { timeZone: o.tz(), weekday: "short", hour: "2-digit", minute: "2-digit" }).format(d);

  function posOf(t, when) {
    if (t.planetId) {
      try { const p = Celestial.getPlanet(t.planetId, when)?.ephemeris?.pos; return p ? [p[0], p[1]] : null; } catch { return null; }
    }
    return Number.isFinite(t.lon) ? [t.lon, t.lat] : null;
  }
  const alt = (pos, when) => { const [la, lo] = o.place(); return SkyAstro.altitude(pos[0], pos[1], la, lo, when); };
  const az = (pos, when) => { const [la, lo] = o.place(); return SkyAstro.azimuth(pos[0], pos[1], la, lo, when); };

  // The dark window containing, or next after, the chart's moment.
  function night(from) {
    const sun = (w) => { const p = posOf({ planetId: "sol" }, w); return p ? alt(p, w) : null; };
    let t = from.getTime(), start = null;
    if (sun(from) === null) return null;
    // If it is already dark, back up to when darkness began (within 18 h).
    if (sun(from) < DARK) { while (t > from.getTime() - 18 * 36e5 && sun(new Date(t - STEP)) < DARK) t -= STEP; start = t; }
    else { for (let i = 0; i < 6 * 36 && start === null; i++) { t += STEP; if (sun(new Date(t)) < DARK) start = t; } }
    if (start === null) return null;                         // no darkness (polar summer)
    let end = start;
    for (let i = 0; i < 6 * 30; i++) { end += STEP; if (sun(new Date(end)) >= DARK) break; }
    return { start: new Date(start), end: new Date(end) };
  }

  // Altitude profile across the night: highest point and when it is above 10°.
  function profile(t, win) {
    let best = null, upFrom = null, upTo = null;
    for (let w = win.start.getTime(); w <= win.end.getTime(); w += STEP) {
      const when = new Date(w), p = posOf(t, when);
      if (!p) return null;
      const a = alt(p, when);
      if (!best || a > best.alt) best = { alt: a, when, az: az(p, when) };
      if (a > 10) { if (!upFrom) upFrom = when; upTo = when; }
    }
    return best && upFrom ? { best, upFrom, upTo } : null;
  }

  async function calendar() {
    if (cal) return cal;
    const years = new Set([new Date().getUTCFullYear(), new Date(Date.now() + 5 * 864e5).getUTCFullYear()]);
    const texts = await Promise.all([...years].map((y) => fetch(`/api/ical?year=${y}`).then((r) => (r.ok ? r.text() : "")).catch(() => "")));
    cal = texts.join("\n").split("BEGIN:VEVENT").slice(1).map((v) => {
      const s = (v.match(/^SUMMARY:(.*)$/m) || [])[1], d = (v.match(/^DTSTART:(\d{8}T\d{6})Z/m) || [])[1];
      return s && d ? { title: s.trim(), when: new Date(`${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}T${d.slice(9, 11)}:${d.slice(11, 13)}:${d.slice(13, 15)}Z`) } : null;
    }).filter(Boolean);
    return cal;
  }

  // Which catalogue target (or shower radiant) an event is about. The Moon is
  // mentioned in most of them, so prefer the other body it names.
  function eventTarget(title) {
    const low = title.toLowerCase();
    for (const [k, rd] of Object.entries(RADIANTS)) if (low.includes(k)) return { label: `${title.replace(/ meteor shower.*$/i, "")} radiant`, lon: rd[0], lat: rd[1], cat: "Meteor shower" };
    // Match any part of the label ("M104 · Sombrero" → "Sombrero") or an alias,
    // as a whole word, plus "M104"/"Messier 104" spellings.
    const words = (t) => [...nameOf(t).split(" · "), ...(t.aliases || [])].map((w) => w.toLowerCase()).filter((w) => w.length > 2);
    const hasWord = (w) => new RegExp(`(^|[^a-z])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`).test(low);
    const named = o.targets.filter((t) => {
      const m = t.label.match(/^M(\d+)\b/);
      return words(t).some(hasWord) || (m && new RegExp(`\\b(m|messier )${m[1]}\\b`).test(low));
    });
    return named.find((t) => t.planetId !== "lun") || named[0] || null;
  }

  function li(kind, idx, main, sub) {
    return `<li><button type="button" class="sky-tn-item" data-kind="${kind}" data-i="${idx}"><span>${main}</span><small>${sub}</small></button></li>`;
  }

  async function render() {
    if (!o || !o.mount) return;
    const from = o.chartDate(), win = night(from);
    items = [];
    if (!win) { o.mount.innerHTML = `<h3 class="sky-tn-h">Tonight</h3><p class="sky-tn-empty">No proper darkness here on this date — the Sun never gets 12° below the horizon.</p>`; return; }

    const bodies = o.targets.filter((t) => t.planetId && !["sol", "plu"].includes(t.planetId)).map((t) => [t, profile(t, win)]).filter(([, p]) => p);
    const deep = o.targets.filter((t) => ["Galaxies", "Nebulae", "Star Clusters"].includes(t.cat)).map((t) => [t, profile(t, win)])
      .filter(([, p]) => p && p.best.alt > 35).sort((a, b) => b[1].best.alt - a[1].best.alt).slice(0, 5);

    const bodyHtml = bodies.map(([t, p]) => {
      items.push({ t, when: p.best.when });
      const span = p.upFrom.getTime() === win.start.getTime() ? `up until ${clock(p.upTo)}` : `up ${clock(p.upFrom)}–${clock(p.upTo)}`;
      return li("i", items.length - 1, esc(t.label), `${span} · highest ${clock(p.best.when)}, ${Math.round(p.best.alt)}° ${SkyAstro.compass(p.best.az)}`);
    }).join("");
    const deepHtml = deep.map(([t, p]) => {
      items.push({ t, when: p.best.when });
      return li("i", items.length - 1, esc(t.label), `best around ${clock(p.best.when)}, ${Math.round(p.best.alt)}° ${SkyAstro.compass(p.best.az)}`);
    }).join("");

    o.mount.innerHTML = `
      <h3 class="sky-tn-h">Tonight <small>dark ${clock(win.start)}–${clock(win.end)}</small></h3>
      ${bodyHtml ? `<h4>Planets &amp; Moon</h4><ul>${bodyHtml}</ul>` : `<p class="sky-tn-empty">No planets well up tonight.</p>`}
      ${deepHtml ? `<h4>Best deep-sky</h4><ul>${deepHtml}</ul>` : ""}
      <div class="sky-tn-events"><h4>Events</h4><p class="sky-tn-empty">Loading…</p></div>`;

    const evs = (await calendar()).filter((e) => e.when >= new Date(from.getTime() - 6 * 36e5) && e.when <= new Date(from.getTime() + 3 * 864e5) && !SKIP.test(e.title)).slice(0, 8);
    const box = o.mount.querySelector(".sky-tn-events");
    if (!box) return;
    box.innerHTML = `<h4>Events · next 3 nights</h4>` + (evs.length ? `<ul>${evs.map((e) => {
      const t = eventTarget(e.title);
      if (!t) return `<li class="sky-tn-plain"><span>${esc(e.title)}</span><small>${dayClock(e.when)}</small></li>`;
      items.push({ t, when: e.when, event: true });
      return li("i", items.length - 1, esc(e.title), dayClock(e.when));
    }).join("")}</ul>` : `<p class="sky-tn-empty">Nothing notable in the calendar for the next few nights.</p>`);
  }

  function onClick(e) {
    const b = e.target.closest(".sky-tn-item");
    if (!b) return;
    const it = items[+b.dataset.i];
    if (!it) return;
    // Jump the chart to that moment when it is dark then; a daytime event (a Full
    // Moon at noon) keeps the current time rather than showing a sunlit sky.
    const sunP = posOf({ planetId: "sol" }, it.when);
    if (sunP && alt(sunP, it.when) < DARK) o.setChartDate(it.when);
    o.fly({ ...it.t, zoomFactor: CONTEXT_ZOOM });
    if (it.t.planetId || it.t.lon != null) o.show(it.t);
  }

  function init(opts) {
    o = opts;
    if (o.mount) o.mount.addEventListener("click", onClick);
  }

  window.SkyTonight = { init, render };
})();
