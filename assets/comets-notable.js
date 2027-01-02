/* AstroLAB — Comets page: "Notable comets" and "Close to Earth".
   Notable: data/comets-notable.json (why each matters) matched to MPC elements; the few
   the MPC file lacks (Swift-Tuttle, Tempel-Tuttle, Wirtanen…) come from JPL through
   /api/sbdb?phys=1 and are turned into the same element shape. Close to Earth: every
   comet pass within 0.1 AU, 1900–2100, from JPL's close-approach data (/api/neo?kind=c).

     CometsNotable.init({ comets, now, open(c, why), changed(list) })
       comets  — the MPC list from /api/comets
       open    — opens comets.js's pop-up for one comet (with its "why" line)
       changed — receives [{ c, why }] once loaded, so the big map can include them */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (t) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const DAY = 864e5, YEAR = 365.25 * DAY;
  const TAG = { return: "🔁 Returns", shower: "🌠 Meteor shower parent", visited: "🛰️ Visited", earth: "🌍 Close to Earth", interstellar: "🌌 Interstellar" };

  // JPL's elements → the MPC shape comets.js computes with. JPL's tp is the latest
  // perihelion at its epoch; K1 multiplies log r directly, the MPC's k is K1 / 2.5.
  const fromJpl = (d) => (d && Number.isFinite(d.q) && Number.isFinite(d.tp) ? {
    name: d.name, tp: (d.tp - 2440587.5) * DAY, q: d.q, e: d.e, w: d.w, node: d.om, i: d.i,
    H: d.phys?.m1 ?? 12, k: d.phys?.k1 != null ? d.phys.k1 / 2.5 : 4,
  } : null);

  // The next perihelion after now (an ellipse repeats every a^1.5 years).
  function nextBack(c, now) {
    if (c.e >= 1) return null;
    const P = Math.pow(c.q / (1 - c.e), 1.5) * YEAR;
    let t = c.tp;
    while (t < now) t += P;
    return t;
  }

  let rows = [];
  async function loadNotable(comets) {
    const list = await fetch("/data/comets-notable.json").then((r) => r.json()).catch(() => null);
    if (!list) return [];
    return (await Promise.all(list.comets.map(async (n) => {
      let c = comets.find((x) => x.name.startsWith(`${n.des}/`));
      if (!c) c = fromJpl(await fetch(`/api/sbdb?des=${encodeURIComponent(n.des)}&phys=1`).then((r) => (r.ok ? r.json() : null)).catch(() => null));
      return c ? { c, ...n } : null;
    }))).filter(Boolean);
  }

  // Interstellar visitors ("I" designations) close the list under their own heading:
  // they come from other stars, pass once, and one of them (ʻOumuamua) isn't a comet at all.
  function renderNotable(now) {
    const row = (x, i) => {
      const r = CometOrbit.helio(x.c, new Date(now)).r;
      const back = nextBack(x.c, now);
      const when = x.c.e >= 1 ? "passing through once" : x.c.tp > now - 120 * DAY && x.c.tp < now ? `at the Sun ${fmt(x.c.tp)}` : `back at the Sun ${new Date(back).getFullYear()}`;
      return `<div class="cm-row" role="button" tabindex="0" data-notable="${i}" aria-label="More about ${esc(x.c.name)}">
        <span class="cm-name"><b>${esc(x.c.name)}</b>${x.kind ? `<em class="cm-kind">${esc(x.kind)}</em>` : ""}<small>${esc(x.why)}</small>
          <span class="cm-tags">${x.tags.map((t) => `<span class="cm-tag">${esc(TAG[t] || t)}</span>`).join("")}</span></span>
        <span class="cm-peak"><span class="cm-when-sm">${esc(when)}</span><small>${r < 100 ? r.toFixed(1) : Math.round(r)} AU out now</small></span>
      </div>`;
    };
    const idx = rows.map((x, i) => [x, i]);
    const home = idx.filter(([x]) => !x.tags.includes("interstellar")), away = idx.filter(([x]) => x.tags.includes("interstellar"));
    $("#cmNotable").innerHTML = rows.length
      ? home.map(([x, i]) => row(x, i)).join("")
        + (away.length ? `<h3 class="cm-subhead">🌌 Interstellar visitors — from other stars</h3><p class="cm-subnote">Only three are known. Each falls in from outside the solar system on an open orbit, swings past the Sun once and leaves; their names carry an "I" for interstellar.</p>${away.map(([x, i]) => row(x, i)).join("")}` : "")
      : `<div class="tm-state">Couldn't load the notable comets just now.</div>`;
  }

  /* ---------- close to Earth (JPL close approaches, 0.1 AU, 1900–2100) ---------- */
  let passes = [];
  async function loadPasses() {
    const d = await fetch("/api/neo?kind=c").then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if (!d) return [];
    const F = Object.fromEntries(d.fields.map((f, i) => [f, i]));
    // One row per comet per pass: 73P's 2006 break-up alone is ~70 fragment rows.
    const by = new Map();
    for (const r of d.data) {
      const full = String(r[F.fullname]).trim(), base = full.replace(/-[A-Z]{1,2}$/, "");
      const m = String(r[F.cd]).match(/(\d{4})-(\w{3})-(\d{2}) (\d{2}):(\d{2})/);
      const t = m ? Date.UTC(+m[1], "JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(m[2]) / 3, +m[3], +m[4], +m[5]) : NaN;
      const key = `${base}|${m ? m[1] : ""}`, dist = parseFloat(r[F.dist]);
      const prev = by.get(key);
      if (!prev) by.set(key, { name: base, t, dist, v: parseFloat(r[F.v_rel]), pieces: full !== base ? 1 : 0 });
      else { if (full !== base) prev.pieces++; if (dist < prev.dist) Object.assign(prev, { t, dist, v: parseFloat(r[F.v_rel]) }); }
    }
    return [...by.values()].sort((a, b) => a.t - b.t);
  }

  function renderPasses(now) {
    const ld = (au) => au * 389.17;
    $("#cmEarth").innerHTML = passes.length ? passes.map((p, i) => {
      const future = p.t > now;
      return `<div class="cm-row${future ? " is-future" : ""}" role="button" tabindex="0" data-pass="${i}" aria-label="${esc(p.name)} close approach">
        <span class="cm-when">${esc(fmt(p.t))}</span>
        <span class="cm-name"><b>${esc(p.name)}</b><small>${ld(p.dist).toFixed(1)} times the Moon's distance · ${(p.dist * 92.956).toFixed(1)} million miles${p.pieces ? ` · ${p.pieces} fragments` : ""}</small></span>
        <span class="cm-peak"><span class="cm-reach ${future ? "scope" : "big"}">${future ? "Coming" : "Past"}</span></span>
      </div>`;
    }).join("") : `<div class="tm-state">JPL's close-approach list couldn't be loaded just now.</div>`;
    // Start the list near today: scroll the next upcoming pass into view inside its box.
    const next = $("#cmEarth .is-future");
    if (next) $("#cmEarth").scrollTop = next.offsetTop - $("#cmEarth").offsetTop - 60;
  }

  function openPass(p, comets, open) {
    const c = comets.find((x) => x.name === p.name || x.name.startsWith(p.name.split("/")[0] + "/"));
    AstroModal.open({
      icon: "🌍", title: p.name, sub: `${p.t > Date.now() ? "Coming" : "Passed"} close to Earth · ${fmt(p.t)}`,
      facts: [
        ["Closest", `${(p.dist * 389.17).toFixed(1)} times the Moon's distance (${(p.dist * 92.956).toFixed(1)} million miles, ${p.dist.toFixed(4)} AU)`],
        ["Speed past Earth", Number.isFinite(p.v) ? `${Math.round(p.v * 2236.936).toLocaleString("en-US")} mph relative to Earth` : ""],
        ["Pieces", p.pieces ? `${p.pieces} separate fragments, each tracked` : ""],
      ],
      body: `<p>A close pass for a comet, but no danger: 0.1 AU is still about 39 times farther than the Moon. Close passes are when comets look brightest and move fastest across the sky.</p>`,
      actions: [
        ...(c ? [{ label: "This comet now", onClick: () => open(c) }] : []),
        { label: "JPL close-approach data", href: `https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(p.name.split("/")[0])}`, external: true },
      ],
    });
  }

  async function init({ comets, now, open, changed }) {
    const [notable, ps] = await Promise.all([loadNotable(comets), loadPasses()]);
    rows = notable; passes = ps;
    renderNotable(now);
    renderPasses(now);
    changed(rows);
    const pick = (el) => {
      if (el.dataset.notable != null) { const x = rows[+el.dataset.notable]; open(x.c, x.why); }
      else if (el.dataset.pass != null) openPass(passes[+el.dataset.pass], comets, (c) => open(c));
    };
    document.addEventListener("click", (e) => { const el = e.target.closest("[data-notable],[data-pass]"); if (el) pick(el); });
    document.addEventListener("keydown", (e) => {
      const el = (e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("[data-notable],[data-pass]");
      if (el) { e.preventDefault(); pick(el); }
    });
  }

  window.CometsNotable = { init, nextBack };
})();
