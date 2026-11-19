/* AstroLAB — home page: Space Headlines, Astronomical Events and the month
   calendar. Moved out of index.html's inline <script>; the live "Right now"
   tiles at the top are in home-now.js. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const SNAPI = "https://api.spaceflightnewsapi.net/v4/articles/";

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => (
    { "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

  const fmtDate = (d) => d.toLocaleDateString(undefined, { month:"short", day:"numeric", year:"numeric" });
  const fmtDateTime = (d) => d.toLocaleString(undefined, { month:"short", day:"numeric", hour:"numeric", minute:"2-digit" });

  /* ---------- News (Spaceflight News API) ---------- */
  async function loadNews() {
    const mount = $("#news");
    try {
      const r = await fetch(`${SNAPI}?limit=9&ordering=-published_at`, { headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const data = await r.json();
      const items = data.results || [];
      if (!items.length) { mount.innerHTML = `<div class="empty">No headlines found.</div>`; return; }
      newsItems = items;
      mount.innerHTML = items.map((a, i) => {
        const when = a.published_at ? fmtDateTime(new Date(a.published_at)) : "";
        return `<div class="card link" role="button" tabindex="0" data-news="${i}">
          <h3>${esc(a.title || "Article")}</h3>
          <div class="sub">${esc(a.news_site || "")}${when ? " · " + when : ""}</div>
          ${a.summary ? `<div class="desc">${esc(a.summary.slice(0, 150))}${a.summary.length > 150 ? "…" : ""}</div>` : ""}
        </div>`;
      }).join("");
      $("#newsMeta").textContent = `${items.length} latest · Spaceflight News`;
    } catch (e) {
      mount.innerHTML = `<div class="empty">Couldn't load headlines (${esc(e.message)}).</div>`;
      $("#newsMeta").textContent = "offline";
    }
  }

  /* ---------- Events + Calendar (local data) ---------- */
  function expandEvents(data, year) {
    const out = [];
    (data.recurringEvents || []).forEach(e => {
      out.push({ ...e, date: `${year}-${String(e.month).padStart(2,"0")}-${String(e.day).padStart(2,"0")}`, _recurring: true });
    });
    (data.events || []).forEach(e => out.push({ ...e }));
    return out;
  }

  /* ---------- Live In-The-Sky calendar feed (iCal via Cloudflare proxy) ---------- */
  const ICAL_CACHE_KEY = "astro_ical_v1", ICAL_TTL = 6 * 3600 * 1000;

  function inferEventType(title) {
    const t = String(title).toLowerCase();
    if (/eclipse/.test(t)) return "eclipse";
    if (/meteor/.test(t)) return "meteor";
    if (/(conjunction|opposition|elongation|occultation|perigee|apogee|venus|mars|jupiter|saturn|mercury|uranus|neptune|lunar|moon|planet)/.test(t)) return "planet";
    return "external";
  }

  const parseIcalDateToIso = (raw) => {
    const m = String(raw || "").match(/(\d{4})(\d{2})(\d{2})/);
    return m ? `${m[1]}-${m[2]}-${m[3]}` : "";
  };

  function parseIcalText(icalText, fallbackUrl) {
    const out = [];
    if (typeof icalText !== "string") return out;
    const unfolded = icalText.replace(/\r?\n[ \t]/g, "");
    unfolded.split("BEGIN:VEVENT").slice(1).forEach(block => {
      const body = block.split("END:VEVENT")[0] || "";
      let summary = "", dtStart = "", url = "", uid = "";
      body.split(/\r?\n/).forEach(line => {
        const idx = line.indexOf(":");
        if (idx <= 0) return;
        const key = line.slice(0, idx).toUpperCase().split(";")[0];
        const value = line.slice(idx + 1).trim();
        if (key === "SUMMARY") summary = value;
        else if (key === "DTSTART") dtStart = value;
        else if (key === "URL") url = value;
        else if (key === "UID") uid = value;
      });
      const date = parseIcalDateToIso(dtStart);
      if (!summary || !date) return;
      const title = summary.replace(/\\n/g, " ").replace(/\\,/g, ",").replace(/\\;/g, ";").trim();
      out.push({ id: uid || `its-${date}-${title.slice(0, 20)}`, title, date, type: inferEventType(title), url: url || fallbackUrl, source: "In-The-Sky" });
    });
    return out;
  }

  /* One year of the In-The-Sky feed is ~170 KB. This used to fetch the current
     year AND the next one unconditionally — 334 KB on every first visit — when
     the page only ever shows the next handful of events plus one month of
     calendar. Fetch next year only when this year is running out of them,
     which is true for a few weeks in December rather than all year.

     `cache: "no-store"` was also forcing a fresh download every time, throwing
     away the 6-hour cache the proxy already sets. */
  async function fetchIcalYear(year) {
    try {
      const r = await fetch(`/api/ical?year=${year}`);
      if (!r.ok) return [];
      return parseIcalText(await r.text(), "https://in-the-sky.org/newscal.php");
    } catch (e) { return []; }
  }

  async function fetchInTheSkyEvents() {
    const year = new Date().getFullYear();
    const events = await fetchIcalYear(year);

    // The cards show 6 upcoming events; reach into next year only if this
    // year can no longer supply them.
    const today = new Date().toISOString().slice(0, 10);
    const remaining = events.filter(e => e.date >= today).length;
    if (remaining < 8) events.push(...await fetchIcalYear(year + 1));

    return events;
  }

  async function getInTheSkyEvents() {
    try {
      const c = JSON.parse(localStorage.getItem(ICAL_CACHE_KEY) || "null");
      if (c && Array.isArray(c.data) && Date.now() - c.t < ICAL_TTL) return c.data;
    } catch {}
    const ext = await fetchInTheSkyEvents();
    if (ext.length) { try { localStorage.setItem(ICAL_CACHE_KEY, JSON.stringify({ t: Date.now(), data: ext })); } catch {} }
    return ext;
  }

  function dedupeEvents(events) {
    const seen = new Set(), out = [];
    events.forEach(e => {
      const norm = String(e.title || "").toLowerCase().replace(/[^\w\s]/g, "").trim().slice(0, 40);
      const key = `${e.date}-${norm}`;
      if (!seen.has(key)) { seen.add(key); out.push(e); }
    });
    return out;
  }

  async function loadEventsAndCalendar() {
    let data;
    try {
      const r = await fetch("data/astronomy-events.json");
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      data = await r.json();
    } catch (e) {
      $("#events").innerHTML = `<div class="empty">Couldn't load events (${esc(e.message)}).</div>`;
      $("#calendar").innerHTML = `<div class="empty">Calendar unavailable.</div>`;
      return;
    }

    const now = new Date();
    const all = expandEvents(data, now.getFullYear());

    // --- Events cards: next 6 upcoming (rolling, recurring events wrap to next year) ---
    const withDates = all.map(e => {
      let d = new Date(e.date + "T00:00:00");
      if (e._recurring && d < now) d = new Date(`${now.getFullYear() + 1}-${String(e.month).padStart(2,"0")}-${String(e.day).padStart(2,"0")}T00:00:00`);
      return { ...e, _d: d };
    }).filter(e => e._d >= new Date(now.getFullYear(), now.getMonth(), now.getDate()))
      .sort((a, b) => a._d - b._d)
      .slice(0, 6);

    eventItems = withDates;
    $("#events").innerHTML = withDates.map((e, i) => `
      <div class="card evt link ${esc(e.type)}" role="button" tabindex="0" data-evt="${i}">
        <h3>${esc(e.title)}</h3>
        <div style="margin:4px 0 2px"><span class="pill accent">${esc(e.dateDisplay || fmtDate(e._d))}</span></div>
        <div class="desc">${esc(e.description || "")}</div>
        ${e.visibility ? `<div class="sub" style="margin-top:8px">👁️ ${esc(e.visibility)}</div>` : ""}
      </div>`).join("") || `<div class="empty">No upcoming events.</div>`;
    $("#eventsMeta").textContent = data.lastUpdated ? `updated ${data.lastUpdated}` : "";

    // Calendar: render local events immediately, then merge the live In-The-Sky feed.
    const safeRender = (pool) => {
      try { renderCalendar(now, pool); }
      catch (err) { $("#calendar").innerHTML = `<div class="empty">Calendar error: ${esc(err.message)}</div>`; }
    };
    safeRender(all);
    getInTheSkyEvents().then(ext => {
      if (ext && ext.length) safeRender(dedupeEvents([...all, ...ext]));
    });
  }

  const shortLabel = (title, max = 18) => {
    const t = String(title || "").trim();
    return t.length > max ? t.slice(0, max - 1) + "…" : t;
  };

  /* ---------- calendar picker: which kinds of event the month grid shows ----------
     In-The-Sky lists ~45 events a month, most of them the Moon passing something,
     so the grid gets crowded. A "Show" menu lets each visitor trim it; the choice
     is kept in this browser only. Order matters: "Moon and M44" is a Moon event. */
  const CAL_CATS = [
    ["moon", "🌙 Moon", /\bmoon\b|lunar/i],
    ["eclipse", "🌑 Eclipses", /eclipse/i],
    ["meteor", "🌠 Meteor showers", /meteor/i],
    ["comet", "☄️ Comets & asteroids", /comet|asteroid|\b\d+P\/|\bC\/\d/i],
    ["planet", "🪐 Planets", /mercury|venus|mars|jupiter|saturn|uranus|neptune|pluto|planet/i],
    ["dso", "🌌 Deep sky", /well placed|\bM\d+\b|\bNGC\b|cluster|nebula|galaxy/i],
    ["other", "✦ Other", /./],
  ];
  // Eclipses and meteors are checked before the Moon, so a lunar eclipse stays an eclipse.
  const catOf = (title) => (CAL_CATS.slice(1, 3).find(([, , re]) => re.test(title))
    || CAL_CATS.find(([, , re]) => re.test(title)))[0];
  const CAL_KEY = "astrolab_cal_show";
  const loadShow = () => { try { const v = JSON.parse(localStorage.getItem(CAL_KEY) || "null"); return Array.isArray(v) ? new Set(v) : null; } catch { return null; } };
  let calShow = loadShow() || new Set(CAL_CATS.map(([k]) => k));
  let calPool = [];

  function wirePicker() {
    const host = $("#calPick");
    if (!host) return;
    host.innerHTML = `<details class="cal-pick"><summary>Show ▾</summary><div class="cal-pick-menu" role="group" aria-label="Event types to show">
      ${CAL_CATS.map(([k, label]) => `<label><input type="checkbox" value="${k}"${calShow.has(k) ? " checked" : ""}> ${label}</label>`).join("")}
      <div class="cal-pick-row"><button type="button" data-all="1">All</button><button type="button" data-all="0">None</button></div></div></details>`;
    const menu = host.querySelector(".cal-pick");
    const apply = () => {
      calShow = new Set([...host.querySelectorAll("input:checked")].map((i) => i.value));
      try { localStorage.setItem(CAL_KEY, JSON.stringify([...calShow])); } catch { /* private mode */ }
      renderCalendar(new Date(), calPool);
    };
    host.addEventListener("change", apply);
    host.addEventListener("click", (e) => {
      const b = e.target.closest("[data-all]");
      if (!b) return;
      host.querySelectorAll("input").forEach((i) => { i.checked = b.dataset.all === "1"; });
      apply();
    });
    // Close when tapping anywhere else, like a normal menu.
    document.addEventListener("click", (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  }

  function renderCalendar(now, pool) {
    calPool = pool;
    calDays = {};
    const all = pool.filter((e) => calShow.has(catOf(e.title)));
    const year = now.getFullYear(), month = now.getMonth();
    const first = new Date(year, month, 1);
    const startDow = first.getDay();
    const daysIn = new Date(year, month + 1, 0).getDate();
    const today = now.getDate();

    // map day -> events (this month/year only)
    const byDay = {};
    all.forEach(e => {
      const d = new Date(e.date + "T00:00:00");
      if (d.getFullYear() === year && d.getMonth() === month) {
        (byDay[d.getDate()] ||= []).push(e);
      }
    });

    const dow = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d => `<div class="cal-dow">${d}</div>`).join("");
    let cells = "";
    for (let i = 0; i < startDow; i++) cells += `<div class="cal-cell"></div>`;
    let monthCount = 0;
    for (let day = 1; day <= daysIn; day++) {
      const evs = byDay[day] || [];
      monthCount += evs.length;
      // Labels are a preview; the whole day opens its pop-up with every event on it.
      let labels = evs.slice(0, 3).map(e => `<span class="cal-evt ${esc(e.type)}">${esc(shortLabel(e.title))}</span>`).join("");
      if (evs.length > 3) labels += `<span class="cal-evt more">+${evs.length - 3} more</span>`;
      if (evs.length) calDays[day] = { date: new Date(year, month, day), evs };
      cells += `<div class="cal-cell in${day === today ? " today" : ""}${evs.length ? " has-evts" : ""}"${evs.length ? ` role="button" tabindex="0" data-day="${day}" aria-label="${esc(`${day}: ${evs.length} event${evs.length > 1 ? "s" : ""}`)}"` : ""}>
        <div class="num">${day}</div>${labels ? `<div class="cal-evts">${labels}</div>` : ""}</div>`;
    }
    $("#calendar").innerHTML = `<div class="cal-grid">${dow}${cells}</div>`;
    const monthLabel = first.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    $("#calMeta").textContent = monthCount ? `${monthLabel} · ${monthCount} event${monthCount > 1 ? "s" : ""}` : monthLabel;
  }

  /* ---------- pop-up cards (astro-modal.js) ---------- */
  let newsItems = [], eventItems = [], calDays = {};
  // The Sky chart at 10 pm local on a given day.
  const skyThatNight = (d) => `/sky?t=${encodeURIComponent(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 22).toISOString())}`;

  function openNews(a) {
    AstroModal.open({
      icon: "📰", title: a.title || "Article",
      sub: [a.news_site, a.published_at && fmtDateTime(new Date(a.published_at))].filter(Boolean).join(" · "),
      body: a.summary ? `<p>${esc(a.summary)}</p>` : "",
      actions: [{ label: `Read on ${a.news_site || "the source"}`, href: a.url, external: true, primary: true }],
    });
  }
  function openEvent(e) {
    AstroModal.open({
      icon: "✨", title: e.title, sub: e.dateDisplay || fmtDate(e._d),
      facts: [["Where to see it", e.visibility || ""]],
      body: e.description ? `<p>${esc(e.description)}</p>` : "",
      actions: [
        { label: "🌌 That night on the Sky chart", href: skyThatNight(e._d), primary: true },
        ...(e.url ? [{ label: "Source", href: e.url, external: true }] : []),
      ],
    });
  }
  function openDay(day) {
    const { date, evs } = calDays[day];
    AstroModal.open({
      icon: "📅", title: date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }),
      sub: `${evs.length} event${evs.length > 1 ? "s" : ""}`,
      body: `<ul class="am-list">${evs.map((e) => `<li>${e.url ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.title)} ↗</a>` : esc(e.title)}</li>`).join("")}</ul>`,
      actions: [{ label: "🌌 That night on the Sky chart", href: skyThatNight(date), primary: true }],
    });
  }
  // One handler for every card: click or Enter/Space on a focused one.
  const openFrom = (el) => {
    if (el.dataset.news != null) openNews(newsItems[+el.dataset.news]);
    else if (el.dataset.evt != null) openEvent(eventItems[+el.dataset.evt]);
    else if (el.dataset.day != null) openDay(+el.dataset.day);
  };
  const CARD = "[data-news],[data-evt],[data-day]";
  document.addEventListener("click", (e) => { const el = e.target.closest(CARD); if (el) openFrom(el); });
  document.addEventListener("keydown", (e) => {
    const el = (e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest(CARD);
    if (el) { e.preventDefault(); openFrom(el); }
  });

  loadNews();
  wirePicker();
  loadEventsAndCalendar();
})();
