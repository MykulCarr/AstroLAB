/* ============================================================
   AstroLAB — This Month's Sky
   Moon phases (computed) + live In-The-Sky feed (via /api/ical):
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

  /* ---------- moon ---------- */
  function moonFrac(date) {
    const known = new Date(2000, 0, 6), month = 29.530588861;
    const days = (date - known) / 86400000;
    const p = (days % month) / month;
    return p < 0 ? p + 1 : p;
  }
  function moonDetails(f) {
    const illum = 0.5 * (1 - Math.cos(2 * Math.PI * f)), waxing = f < 0.5, trend = waxing ? "Waxing" : "Waning";
    let name = "Crescent", emoji = waxing ? "🌒" : "🌘";
    if (f < 0.03 || f > 0.97) { name = "New"; emoji = "🌑"; }
    else if (f >= 0.22 && f <= 0.28) { name = "Quarter"; emoji = "🌓"; }
    else if (f >= 0.47 && f <= 0.53) { name = "Full"; emoji = "🌕"; }
    else if (f >= 0.72 && f <= 0.78) { name = "Quarter"; emoji = "🌗"; }
    else if (f > 0.28 && f < 0.47) { name = "Gibbous"; emoji = "🌔"; }
    else if (f > 0.53 && f < 0.72) { name = "Gibbous"; emoji = "🌖"; }
    const label = (name === "New" || name === "Full") ? name + " Moon" : `${trend} ${name}`;
    return { illum, label, emoji };
  }
  function crossed(a, b, t) { return b >= a ? (t > a && t <= b) : (t > a || t <= b); }
  function upcomingPhases() {
    const targets = [
      { name: "New Moon", emoji: "🌑", f: 0 }, { name: "First Quarter", emoji: "🌓", f: 0.25 },
      { name: "Full Moon", emoji: "🌕", f: 0.5 }, { name: "Last Quarter", emoji: "🌗", f: 0.75 }
    ];
    const res = {};
    let prev = moonFrac(today);
    for (let i = 1; i <= 40; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      const f = moonFrac(d);
      for (const t of targets) if (!res[t.name] && crossed(prev, f, t.f)) res[t.name] = { ...t, date: d };
      prev = f;
    }
    return targets.map((t) => res[t.name]).filter(Boolean).sort((a, b) => a.date - b.date);
  }
  function renderMoon() {
    const d = moonDetails(moonFrac(today));
    const up = upcomingPhases().slice(0, 4);
    $("#tmMoon").innerHTML = `
      <div class="tm-moon-emoji">${d.emoji}</div>
      <div class="tm-moon-main">
        <div class="phase">${esc(d.label)}</div>
        <div class="illum">${Math.round(d.illum * 100)}% illuminated · tonight</div>
      </div>
      <div class="tm-moon-up">
        ${up.map((p) => `<div class="tm-moon-chip"><span class="k">${p.emoji} ${esc(p.name)}</span><span class="v">${fmtFull(p.date)}</span></div>`).join("")}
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
    const years = [today.getFullYear(), today.getFullYear() + 1];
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
    $("#tmTop").innerHTML = targets.map((t) => `
      <a class="tm-target" href="${esc(t.url)}" target="_blank" rel="noopener">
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
    $("#tmPlanets").innerHTML = items.length
      ? items.map((e) => itemHTML(e)).join("")
      : `<div class="tm-state">No notable planet events in the next 30 days.</div>`;
  }

  function renderEvents(feed) {
    const re = /meteor shower|eclipse|equinox|solstice|supermoon|conjunction|occultation|at opposition|greatest elongation/i;
    const items = feed
      .filter((e) => re.test(e.title) && e.date.getMonth() === today.getMonth() && e.date.getFullYear() === today.getFullYear() && e.date >= todayMid)
      .sort((a, b) => a.date - b.date).slice(0, 16);
    $("#tmEventsMeta").textContent = today.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    $("#tmEvents").innerHTML = items.length
      ? items.map((e) => itemHTML(e)).join("")
      : `<div class="tm-state">Nothing notable left this month — check Tonight's Top Targets above.</div>`;
  }

  const itemHTML = (e) => `
    <a class="tm-item" href="${esc(e.url)}" target="_blank" rel="noopener">
      <span class="date"><span class="d">${dnum(e.date)}</span><span class="m">${esc(dmon(e.date))}</span></span>
      <span class="t">${esc(e.title)}<span class="src">In-The-Sky.org</span></span>
    </a>`;

  /* ---------- boot ---------- */
  async function boot() {
    $("#tmAsOf").textContent = fmtFull(today);
    renderMoon();
    renderDigest();  // independent of the feed below; never blocks it
    const feed = await getFeed();
    if (!feed.length) { feedError(["#tmTop", "#tmPlanets", "#tmEvents"]); return; }
    renderTargets(feed);
    renderPlanets(feed);
    renderEvents(feed);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
