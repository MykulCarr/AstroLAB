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
  const fmtDate = (t) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const DAY = 864e5;
  const SHOW_MAG = 15;   // fainter than this needs a big telescope and a camera

  // What it takes to see a comet of a given (predicted) magnitude.
  const reach = (m) => (m <= 6 ? ["Naked eye", "eye"] : m <= 9 ? ["Binoculars", "bino"] : m <= 12 ? ["Small telescope", "scope"] : ["Large telescope", "big"]);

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
  // Everything one comet's card says — shared by its pop-up and the big map's side panel.
  function details(c, now, tonightRow) {
    const d = new Date(now);
    const o = CometOrbit.observe(c, d);
    const pk = CometOrbit.peak(c);
    const lvl = o.mag > 16 ? "Too faint to see right now" : reach(o.mag)[0];
    const sunRa = SunMoon.at(d).sun[0];
    // Orbit: an ellipse returns (period = a^1.5 years); e ≥ 1 passes once and leaves.
    const orbit = c.e < 1
      ? (() => { const a = c.q / (1 - c.e), p = Math.pow(a, 1.5); return p < 200 ? `returns every ${p.toFixed(1)} years` : `long-period — roughly ${Math.round(p / 100) * 100} years round`; })()
      : "passes once — its orbit is open, it won't return";
    const tonight = !window.MessierTonight || !MessierTonight.loc ? "Set your place on The Sky to see this"
      : tonightRow && tonightRow.max >= 10 ? `highest ${Math.round(tonightRow.max)}° at ${MessierTonight.clock(tonightRow.at)}`
      : tonightRow ? "not above the horizon after dark" : "";
    const v = CometOrbit.speed(c, d);
    const heading = CometOrbit.inbound(c, d) ? `heading in towards the Sun (closest ${fmtDate(c.tp)})` : `heading back out, away from the Sun`;
    const des = c.name.replace(/\s*\(.*\)$/, "").replace(/^(\d+P)\/.*/, "$1");
    return {
      o, lvl, des,
      facts: [
        ["In the sky", skySide(o, sunRa)],
        ["Tonight", tonight],
        ["Journey", heading],
        ["Speed", `${Math.round(v * 2236.936).toLocaleString("en-US")} mph around the Sun`],
        ["From the Sun", `${o.r.toFixed(2)} AU`],
        ["From Earth", `${o.delta.toFixed(2)} AU (${Math.round(o.delta * 389.17)} times the Moon's distance)`],
        ["Closest to Sun", `${fmtDate(c.tp)} · ${c.q.toFixed(2)} AU`],
        ["Brightest", (pk.peak <= 30 ? `~${pk.peak.toFixed(1)} around ${fmtDate(pk.at)}` : "")
          + (pk.glare < pk.peak ? `${pk.peak <= 30 ? " · " : ""}~${pk.glare.toFixed(1)} right beside the Sun, where only space telescopes see it` : "")],
        ["Orbit", orbit],
      ],
      actions: [
        { label: "🌌 Find in the sky", href: findHref(c, o), primary: true },
        { label: "JPL orbit details", href: `https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(des)}`, external: true },
      ],
    };
  }

  // "Why it matters", and what study found, for notable comets (comets-notable.js).
  const notes = new Map();
  const whyHtml = (c) => (notes.get(c) ? `<p class="cm-why">${notes.get(c).kind ? `<b>${esc(notes.get(c).kind)}.</b> ` : ""}${esc(notes.get(c).why)}</p>` : "");

  /* "What's been found": only for comets someone has actually studied — what a mission
     or major telescope found (comets-notable.json `studied`), plus JPL's measured size,
     spin and density. A comet with neither gets one honest line, not filler; what
     comets are typically made of lives once, in the page's About section. */
  const UNSTUDIED = `<p class="cm-unstudied">Not studied up close — its size and make-up haven't been measured.</p>`;
  async function measured(des) {
    try {
      const r = await fetch(`/api/sbdb?des=${encodeURIComponent(des)}&phys=1`);
      const p = r.ok ? (await r.json()).phys : null;
      if (p && p.diameter) return `Nucleus about <b>${(p.diameter * 0.621371).toFixed(1)} miles</b> across${p.rotation ? `, spinning once every ${p.rotation.toFixed(1)} hours` : ""}${p.density ? `, density ${Math.round(p.density * 62.43)} pounds per cubic foot (lighter than water ice)` : ""} (JPL).`;
    } catch { /* no measurement to show */ }
    return "";
  }
  async function foundHtml(c, des) {
    const n = notes.get(c) || {};
    const study = n.studied || (n.kind && n.kind.includes("not a comet")
      ? "Still argued over. No gas or dust was ever seen, yet it sped up slightly as it left, as escaping gas would push it. Ideas include a fragment of hydrogen or nitrogen ice, or a thin, light shard; none is settled." : "");
    const size = await measured(des);
    if (!study && !size) return UNSTUDIED;
    return `<div class="cm-found"><b>What's been found</b>${study ? `<p>${esc(study)}</p>` : ""}${size ? `<p>${size}</p>` : ""}</div>`;
  }
  const fillFound = (box, c, des) => foundHtml(c, des).then((h) => { if (box && box.isConnected) box.outerHTML = h; });
  const factRows = (facts) => facts.filter((f) => f[1]).map(([k, v]) => `<div class="am-fact"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`).join("");

  function openComet(c, now, tonightRow) {
    const d = details(c, now, tonightRow);
    const sheet = AstroModal.open({
      icon: "💫", title: c.name,
      sub: `${d.lvl} · mag ~${d.o.mag.toFixed(1)} now (predicted)`,
      facts: d.facts,
      body: `${whyHtml(c)}<p class="cm-found-wait" id="cmFound">…</p><p class="cm-note">Brightness is a forecast from the Minor Planet Center's fitted formula; comets often run a magnitude or two away from it, and can flare or fade without warning.</p>`,
      actions: d.actions,
    });
    fillFound(sheet.querySelector("#cmFound"), c, d.des);
  }

  // The big map's side panel: the same card, in place.
  function mapInfo(list, now) {
    return (c, el) => {
      const n = list.findIndex((x) => x.c === c), d = details(c, now, nowTonight(n));
      el.innerHTML = `<h3>💫 ${esc(c.name)}</h3><p class="am-sub">${esc(d.lvl)} · mag ~${d.o.mag.toFixed(1)} now (predicted)</p>
        <div class="am-facts">${factRows(d.facts)}</div>
        ${whyHtml(c)}<p class="cm-found-wait">…</p>
        <div class="am-actions">${d.actions.map((a) => `<a class="am-btn${a.primary ? " primary" : ""}" href="${esc(a.href)}"${a.external ? ' target="_blank" rel="noopener"' : ""}>${esc(a.label)}${a.external ? " ↗" : ""}</a>`).join("")}</div>`;
      fillFound(el.querySelector(".cm-found-wait"), c, d.des);
    };
  }


  /* ---------- orbit map (comet-map.js): small here, tap to enlarge ---------- */
  function renderMap(list, now) {
    $("#cmMap").innerHTML = `${CometMap.svg(list, now, false)}<button type="button" class="cm-enlarge" id="cmEnlarge">⛶ Enlarge — whole journeys, tap a comet</button>`;
    const open = () => {
      const inView = extraForMap.filter((x) => !list.some((y) => y.c === x.c) && CometOrbit.helio(x.c, new Date(now)).r <= 10);
      const all = [...list, ...inView];
      CometMap.openBig(all, now, mapInfo(all, now));
    };
    $("#cmEnlarge").onclick = open;
    $("#cmMap").querySelector("svg").addEventListener("click", open);
  }

  let extraForMap = [];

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
    $("#cmAsOf").textContent = `Orbits from the Minor Planet Center (${d.count} comets) and NASA JPL · fetched ${fmtDate(d.fetched)}`;
    // Historical comets (comets-history.js): researched, fact-checked, with "Where is it now".
    if (window.CometsHistory) CometsHistory.init({ comets: d.comets, open: (c) => openComet(c, now, null) });
    // Notable comets and Earth close passes (comets-notable.js).
    if (window.CometsNotable) CometsNotable.init({
      comets: d.comets, now,
      open: (c) => openComet(c, now, null),
      changed: (rows) => { rows.forEach((x) => notes.set(x.c, { why: x.why, kind: x.kind, studied: x.studied })); extraForMap = rows.map((x) => ({ c: x.c, o: CometOrbit.observe(x.c, new Date(now)) })); },
    });
  }
  // A comet's own page (/halley …, comet-page.js) borrows the live card and skips the hub.
  window.CometsLive = { details, factRows };
  if (document.querySelector("main[data-comet]")) return;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
