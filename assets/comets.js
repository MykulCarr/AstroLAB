/* AstroLAB — Comets page.
   /api/comets (Minor Planet Center elements, cached) → CometOrbit (positions, predicted
   brightness) → three sections: the brightest comets right now, a top-down orbit map,
   and comets coming to perihelion in the next year. "Tonight" lines use the place saved
   on /sky (MessierTonight works for any fixed RA/Dec). No request leaves the site. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  const DAY = 864e5;
  const SHOW_MAG = 15;   // fainter than this needs a big telescope and a camera

  // What it takes to see a comet of a given (predicted) magnitude.
  const reach = (m) => (m <= 6 ? ["Naked eye", "eye"] : m <= 9 ? ["Binoculars", "bino"] : m <= 12 ? ["Small telescope", "scope"] : ["Large telescope", "big"]);
  // Short name for labels: "C/2025 A6 (Lemmon)" → "Lemmon", "161P/Hartley-IRAS" → "161P".
  const short = (n) => (n.match(/\(([^)]+)\)/) || [])[1] || n.split("/")[0];

  function skySide(o, sunRa) {
    if (o.elong < 25) return "too close to the Sun to see";
    const east = ((o.ra - sunRa + 360) % 360) < 180;   // east of the Sun = follows it down after sunset
    return `${Math.round(o.elong)}° from the Sun · ${east ? "evening" : "morning"} sky`;
  }

  /* ---------- brightest now ---------- */
  function renderNow(list, now) {
    const sunRa = SunMoon.at(new Date(now)).sun[0];
    const tonight = window.MessierTonight ? MessierTonight.compute(list.map((x, n) => ({ n, ra: x.o.ra, dec: x.o.dec }))) : null;
    $("#cmNowMeta").textContent = list.length ? `${list.length} brighter than magnitude ${SHOW_MAG} · predicted` : "";
    // Slim rows, like "Coming to the Sun": tap a row for its pop-up card.
    nowTonight = (n) => tonight && tonight[n];
    $("#cmNow").innerHTML = list.length ? list.map(({ c, o }, n) => {
      const [lvl, cls] = reach(o.mag);
      const t = tonight && tonight[n];
      const night = !tonight ? "set your place for tonight"
        : t && t.max >= 10 ? `${Math.round(t.max)}° at ${esc(MessierTonight.clock(t.at))}`
        : "not up after dark";
      return `<div class="cm-now" role="button" tabindex="0" data-now="${n}" aria-label="More about ${esc(c.name)}">
          <span class="cm-name"><b>${esc(c.name)}</b><small>${esc(skySide(o, sunRa))} · ${night}</small></span>
          <span class="cm-peak"><span class="cm-reach ${cls}">${lvl}</span><small>mag ~${o.mag.toFixed(1)}</small></span>
          <a class="cm-find-sm" href="${findHref(c, o)}" title="Find ${esc(c.name)} in the sky" aria-label="Find ${esc(c.name)} in the sky">🌌</a>
        </div>`;
    }).join("") : `<div class="tm-state">No comet is predicted brighter than magnitude ${SHOW_MAG} right now — a quiet spell. See what's coming below.</div>`;
  }

  const findHref = (c, o) => `/sky?ra=${o.ra.toFixed(3)}&dec=${o.dec.toFixed(3)}&name=${encodeURIComponent(c.name)}`;
  let nowTonight = () => null;

  /* ---------- the pop-up card for one comet (astro-modal.js) ---------- */
  function openComet(c, now, tonightRow) {
    const o = CometOrbit.observe(c, new Date(now));
    const pk = CometOrbit.peak(c);
    const lvl = o.mag > 16 ? "Too faint to see right now" : reach(o.mag)[0];
    const sunRa = SunMoon.at(new Date(now)).sun[0];
    // Orbit: an ellipse returns (period = a^1.5 years); e ≥ 1 passes once and leaves.
    const orbit = c.e < 1
      ? (() => { const a = c.q / (1 - c.e), p = Math.pow(a, 1.5); return p < 200 ? `returns every ${p.toFixed(1)} years` : `long-period — roughly ${Math.round(p / 100) * 100} years round`; })()
      : "passes once — its orbit is open, it won't return";
    const tonight = !window.MessierTonight || !MessierTonight.loc ? "Set your place on The Sky to see this"
      : tonightRow && tonightRow.max >= 10 ? `highest ${Math.round(tonightRow.max)}° at ${MessierTonight.clock(tonightRow.at)}`
      : tonightRow ? "not above the horizon after dark" : "";
    const id = encodeURIComponent(c.name.replace(/\s*\(.*\)$/, ""));
    AstroModal.open({
      icon: "💫", title: c.name,
      sub: `${lvl} · mag ~${o.mag.toFixed(1)} now (predicted)`,
      facts: [
        ["In the sky", skySide(o, sunRa)],
        ["Tonight", tonight],
        ["From the Sun", `${o.r.toFixed(2)} AU`],
        ["From Earth", `${o.delta.toFixed(2)} AU (${Math.round(o.delta * 389.17)} times the Moon's distance)`],
        ["Closest to Sun", `${fmtDate(c.tp)} · ${c.q.toFixed(2)} AU`],
        ["Brightest", (pk.peak <= 30 ? `~${pk.peak.toFixed(1)} around ${fmtDate(pk.at)}` : "")
          + (pk.glare < pk.peak ? `${pk.peak <= 30 ? " · " : ""}~${pk.glare.toFixed(1)} right beside the Sun, where only space telescopes see it` : "")],
        ["Orbit", orbit],
      ],
      body: `<p>Brightness here is a forecast from the Minor Planet Center's fitted formula; comets often run a magnitude or two away from it, and can flare or fade without warning.</p>`,
      actions: [
        { label: "🌌 Find in the sky", href: findHref(c, o), primary: true },
        { label: "JPL orbit details", href: `https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${id}`, external: true },
      ],
    });
  }

  /* ---------- orbit map: top-down view of the ecliptic, square-root distance scale ---------- */
  function renderMap(list, now) {
    const SIZE = 400, C = SIZE / 2, RMAX = 6, R = C - 16;
    const sc = (r) => (Math.sqrt(Math.min(r, RMAX) / RMAX)) * R;   // sqrt so the inner planets don't vanish
    const pt = (x, y) => { const r = Math.hypot(x, y), k = r ? sc(r) / r : 0; return [C + x * k, C - y * k]; };
    const planets = [["Mercury", 0.387], ["Venus", 0.723], ["Earth", 1], ["Mars", 1.524], ["Jupiter", 5.203]];
    // Ring labels sit along the lower-left diagonal: stacked straight up they crowded Earth.
    const ang = 232 * Math.PI / 180;
    const rings = planets.map(([nm, a]) => `<circle cx="${C}" cy="${C}" r="${sc(a).toFixed(1)}" class="cm-ring"/><text x="${(C + sc(a) * Math.cos(ang)).toFixed(1)}" y="${(C - sc(a) * Math.sin(ang) + 11).toFixed(1)}" class="cm-ringlbl" text-anchor="middle">${nm}</text>`).join("");
    const E = CometOrbit.earth(new Date(now)), [ex, ey] = pt(E.x, E.y);
    const paths = list.map(({ c }, n) => {
      const pts = [];
      for (let t = now - 240 * DAY; t <= now + 240 * DAY; t += 4 * DAY) {
        const p = CometOrbit.helio(c, new Date(t));
        if (p.r <= RMAX) pts.push(pt(p.x, p.y).map((v) => v.toFixed(1)).join(","));
      }
      const p = CometOrbit.helio(c, new Date(now)), [x, y] = pt(p.x, p.y);
      return `<polyline points="${pts.join(" ")}" class="cm-path c${n % 4}"/>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" class="cm-dot c${n % 4}"/>
        <text x="${(x + 7).toFixed(1)}" y="${(y + 4).toFixed(1)}" class="cm-lbl">${esc(short(c.name))}</text>`;
    }).join("");
    $("#cmMap").innerHTML = `<svg viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-label="Top-down map of the inner solar system with the comets listed above on their orbits">
      ${rings}
      <circle cx="${C}" cy="${C}" r="7" class="cm-sun"/>
      <circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="5" class="cm-earth"/><text x="${(ex + 7).toFixed(1)}" y="${(ey - 6).toFixed(1)}" class="cm-lbl">Earth</text>
      ${paths}
    </svg>`;
  }

  /* ---------- coming to the Sun in the next 12 months ---------- */
  function renderComing(comets, now) {
    const soon = comets.filter((c) => c.tp > now && c.tp < now + 365 * DAY).map((c) => ({ c, ...CometOrbit.peak(c) })).filter((x) => Math.min(x.peak, x.glare) <= SHOW_MAG).sort((a, b) => a.c.tp - b.c.tp).slice(0, 14);
    comingList = soon.map((x) => x.c);
    $("#cmComing").innerHTML = soon.length ? soon.map(({ c, peak, glare }, i) => {
      const seen = peak <= SHOW_MAG;
      const [lvl, cls] = seen ? reach(peak) : ["In the Sun's glare", "big"];
      return `<div class="cm-row" role="button" tabindex="0" data-coming="${i}" aria-label="More about ${esc(c.name)}">
        <span class="cm-when">${esc(fmtDate(c.tp))}</span>
        <span class="cm-name"><b>${esc(c.name)}</b><small>${c.q.toFixed(2)} AU from the Sun at closest${seen ? "" : " · only bright right beside the Sun"}</small></span>
        <span class="cm-peak"><span class="cm-reach ${cls}">${lvl}</span>${seen ? `<small>peak ~${peak.toFixed(1)}</small>` : ""}</span>
      </div>`;
    }).join("") : `<div class="tm-state">No comet brighter than magnitude ${SHOW_MAG} is due at the Sun in the next year.</div>`;
  }

  let comingList = [];

  // One delegated handler for both lists: a row opens its pop-up; the 🌌 link just navigates.
  function wireRows(list, now) {
    const open = (el) => {
      if (el.dataset.now != null) { const x = list[+el.dataset.now]; openComet(x.c, now, nowTonight(+el.dataset.now)); }
      else if (el.dataset.coming != null) openComet(comingList[+el.dataset.coming], now, null);
    };
    document.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      const el = e.target.closest("[data-now],[data-coming]");
      if (el) open(el);
    });
    document.addEventListener("keydown", (e) => {
      const el = (e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("[data-now],[data-coming]");
      if (el) { e.preventDefault(); open(el); }
    });
  }

  async function boot() {
    let d;
    try {
      const r = await fetch("/api/comets");
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      d = await r.json();
    } catch (e) {
      const msg = `<div class="tm-state">The comet list couldn't be loaded just now (${esc(e.message)}). Please try again shortly.</div>`;
      ["#cmNow", "#cmComing"].forEach((id) => { $(id).innerHTML = msg; });
      $("#cmMap").innerHTML = "";
      return;
    }
    const now = Date.now();
    const list = d.comets.map((c) => ({ c, o: CometOrbit.observe(c, new Date(now)) }))
      .filter((x) => x.o.mag <= SHOW_MAG).sort((a, b) => a.o.mag - b.o.mag).slice(0, 8);
    renderNow(list, now);
    renderMap(list, now);
    renderComing(d.comets, now);
    wireRows(list, now);
    $("#cmAsOf").textContent = `Orbits from the Minor Planet Center, ${d.count} comets near perihelion · fetched ${fmtDate(d.fetched)}`;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
