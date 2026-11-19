/* ============================================================
   AstroLAB — This Month's Sky
   Moon phases (sun-moon.js) + live In-The-Sky feed (via /api/ical):
   Tonight's Top Targets ("well placed"), planet highlights, events.
   ============================================================ */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => (
    { "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

  const today = new Date();
  const todayMid = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const horizon = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 30);

  const fmtFull = (d) => d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  const dnum = (d) => d.getDate();
  const dmon = (d) => d.toLocaleDateString(undefined, { month: "short" });
  const PLANETS = ["Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"];

  /* ---------- moon (real positions: sun-moon.js) ---------- */
  function renderMoon() {
    const p = SunMoon.at(today), ph = SkyAstro.moonPhase(p.sun, p.moon);
    const up = SunMoon.phases(today, 40).slice(0, 4);
    const when = (d) => d.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    $("#tmMoon").innerHTML = `
      <div class="tm-moon-emoji">${ph.emoji}</div>
      <div class="tm-moon-main">
        <div class="phase">${esc(ph.name)}</div>
        <div class="illum">${Math.round(ph.illum * 100)}% illuminated · now</div>
      </div>
      <div class="tm-moon-up">
        ${up.map((q) => `<div class="tm-moon-chip"><span class="k">${q.emoji} ${esc(q.name)}</span><span class="v">${esc(when(q.date))}</span></div>`).join("")}
      </div>`;
  }

  /* ---------- tonight's digest ---------- */
  /* Written once a day by tools/build-digest.js (GitHub Actions), which asks
     the ai-engine for a short blurb and falls back to a plain-data summary
     when the engine — reachable only over Tailscale, and on a machine that
     sleeps — doesn't answer. /api/digest already hides anything missing or
     more than 36h old, so a `null` body here just means "nothing to show
     yet," not a broken feed; the section stays hidden rather than showing an
     error for what is, deliberately, a nice-to-have. */
  async function renderDigest() {
    let d;
    try {
      const r = await fetch("/api/digest");
      d = r.ok ? await r.json() : null;
    } catch { d = null; }
    if (!d || !d.text) return;
    $("#tmDigest").innerHTML = `<span class="k">Tonight</span><div class="text">${esc(d.text)}</div>`;
    $("#tmDigestSection").hidden = false;
  }

  /* ---------- iCal feed ---------- */
  function inferType(t) {
    const s = t.toLowerCase();
    if (/eclipse/.test(s)) return "eclipse";
    if (/meteor/.test(s)) return "meteor";
    if (/messier|\bm\d|\bngc|\bic\s?\d|galaxy|nebula|cluster/.test(s)) return "dso";
    if (PLANETS.some((p) => s.includes(p.toLowerCase())) || /moon|lunar|planet/.test(s)) return "planet";
    return "external";
  }
  function parseIcal(text) {
    const out = [];
    if (typeof text !== "string") return out;
    text.replace(/\r?\n[ \t]/g, "").split("BEGIN:VEVENT").slice(1).forEach((block) => {
      const body = block.split("END:VEVENT")[0] || "";
      let summary = "", dt = "", url = "";
      body.split(/\r?\n/).forEach((line) => {
        const i = line.indexOf(":"); if (i <= 0) return;
        const key = line.slice(0, i).toUpperCase().split(";")[0], val = line.slice(i + 1).trim();
        if (key === "SUMMARY") summary = val; else if (key === "DTSTART") dt = val; else if (key === "URL") url = val;
      });
      const m = String(dt).match(/(\d{4})(\d{2})(\d{2})/);
      if (!summary || !m) return;
      const title = summary.replace(/\\n/g, " ").replace(/\\,/g, ",").replace(/\\;/g, ";").trim();
      out.push({ title, date: new Date(+m[1], +m[2] - 1, +m[3]), url: url || "https://in-the-sky.org/newscal.php", type: inferType(title) });
    });
    return out;
  }
  async function getFeed() {
    // One year of the feed is ~170 KB; next year's only matters when the 30-day window reaches it.
    const years = horizon.getFullYear() > today.getFullYear() ? [today.getFullYear(), horizon.getFullYear()] : [today.getFullYear()];
    const all = [];
    for (const y of years) {
      try {
        const r = await fetch(`/api/ical?year=${y}`);
        if (r.ok) all.push(...parseIcal(await r.text()));
      } catch {}
    }
    return all;
  }

  /* ---------- renderers ---------- */
  /* This used to say the feed "only loads on the deployed site" and point at
     astrolaboratory.net. That is true of a file:// preview and nonsense
     anywhere else — when in-the-sky.org started serving a bot challenge to the
     proxy, production told its own visitors to go to the page they were
     already on, and the real outage stayed invisible. Only claim the local
     explanation when we are actually running locally. */
  const isLocalPreview = location.protocol === "file:";

  function feedError(ids) {
    const msg = isLocalPreview
      ? `The live feed needs the Cloudflare proxy, so it only loads on the deployed site. Check it at <a href="https://astrolaboratory.net/thismonth" style="color:var(--accent-2)">astrolaboratory.net</a>.`
      : `Sky events are unavailable right now — the In-The-Sky.org calendar didn't load. Moon phases above are computed locally and remain correct.`;
    ids.forEach((id) => { $(id).innerHTML = `<div class="tm-state">${msg}</div>`; });
  }

  function renderTargets(feed) {
    const seen = new Set();
    const targets = feed
      .filter((e) => /\bis well placed\b/i.test(e.title) && e.date >= todayMid && e.date <= horizon)
      .sort((a, b) => a.date - b.date)
      .map((e) => ({ ...e, name: e.title.replace(/\s+is well placed.*/i, "").trim() }))
      .filter((e) => { const k = e.name.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; })
      .slice(0, 10);
    if (!targets.length) { $("#tmTop").innerHTML = `<div class="tm-state">No "well placed" targets in the next 30 days from the feed.</div>`; return; }
    $("#tmTopMeta").textContent = `${targets.length} well-placed now · In-The-Sky.org`;
    popItems.t = targets;
    $("#tmTop").innerHTML = targets.map((t, i) => `
      <a class="tm-target" href="${esc(t.url)}" data-pop="t:${i}">
        <span class="rank"></span>
        <span class="body">
          <span class="name">${esc(t.name)}</span>
          <span class="sub">Well placed · ${fmtFull(t.date)}</span>
          <span class="typepill ${esc(t.type)}">${t.type === "dso" ? "Deep sky" : t.type}</span>
        </span>
      </a>`).join("");
  }

  function renderPlanets(feed) {
    const items = feed
      .filter((e) => !/\bis well placed\b/i.test(e.title)
        && PLANETS.some((p) => e.title.includes(p))
        && e.date >= todayMid && e.date <= horizon)
      .sort((a, b) => a.date - b.date).slice(0, 12);
    $("#tmPlanetMeta").textContent = items.length ? `next 30 days` : "";
    popItems.p = items;
    $("#tmPlanets").innerHTML = items.length
      ? items.map((e, i) => itemHTML(e, `p:${i}`)).join("")
      : `<div class="tm-state">No notable planet events in the next 30 days.</div>`;
  }

  function renderEvents(feed) {
    const re = /meteor shower|eclipse|equinox|solstice|supermoon|conjunction|occultation|at opposition|greatest elongation/i;
    const items = feed
      .filter((e) => re.test(e.title) && e.date.getMonth() === today.getMonth() && e.date.getFullYear() === today.getFullYear() && e.date >= todayMid)
      .sort((a, b) => a.date - b.date).slice(0, 16);
    $("#tmEventsMeta").textContent = today.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    popItems.e = items;
    $("#tmEvents").innerHTML = items.length
      ? items.map((e, i) => itemHTML(e, `e:${i}`)).join("")
      : `<div class="tm-state">Nothing notable left this month — check Tonight's Top Targets above.</div>`;
  }

  const itemHTML = (e, key) => `
    <a class="tm-item" href="${esc(e.url)}" data-pop="${key}">
      <span class="date"><span class="d">${dnum(e.date)}</span><span class="m">${esc(dmon(e.date))}</span></span>
      <span class="t">${esc(e.title)}<span class="src">In-The-Sky.org</span></span>
    </a>`;

  /* ---------- pop-up cards (astro-modal.js) ----------
     Each target and event is still a real link to In-The-Sky.org (so it works without
     scripts, and middle-click opens a tab), but a plain click opens its pop-up instead. */
  const popItems = { t: [], p: [], e: [] };
  const TYPE = { dso: "Deep sky", planet: "Planets & Moon", meteor: "Meteor shower", eclipse: "Eclipse", external: "Sky event" };
  const skyThatNight = (d) => `/sky?t=${encodeURIComponent(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 22).toISOString())}`;
  function openPop(key) {
    const [kind, i] = key.split(":"), x = popItems[kind][+i];
    if (!x) return;
    const target = kind === "t";
    AstroModal.open({
      icon: target ? "🔭" : x.type === "meteor" ? "🌠" : x.type === "eclipse" ? "🌑" : "🪐",
      title: target ? x.name : x.title,
      sub: `${target ? "Well placed" : TYPE[x.type] || "Sky event"} · ${fmtFull(x.date)}`,
      body: target ? `<p>In-The-Sky.org lists this as well placed for observing — high in a dark sky in the evening around this date.</p>` : "",
      actions: [
        // "The Hyades cluster" → "Hyades": the Sky chart's search knows the bare name.
        target ? { label: "🌌 Find on the Sky chart", href: `/sky?find=${encodeURIComponent(x.name.replace(/^the\s+/i, "").replace(/\s+(cluster|galaxy|nebula|star cluster)$/i, ""))}`, primary: true }
               : { label: "🌌 That night on the Sky chart", href: skyThatNight(x.date), primary: true },
        { label: "In-The-Sky.org", href: x.url, external: true },
      ],
    });
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-pop]");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;   // let new-tab clicks through
    e.preventDefault();
    openPop(a.dataset.pop);
  });

  /* ---------- boot ---------- */
  async function boot() {
    $("#tmAsOf").textContent = fmtFull(today);
    renderMoon();
    renderDigest();  // independent of the feed below; never blocks it
    const feedP = getFeed();
    window.ThisMonth = { feed: feedP };   // the night planner marks events from the same feed
    const feed = await feedP;
    if (!feed.length) { feedError(["#tmTop", "#tmPlanets", "#tmEvents"]); return; }
    renderTargets(feed);
    renderPlanets(feed);
    renderEvents(feed);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
