/* Fireballs & Meteors — "Fireballs people saw": NASA Meteoroid Environment
   Office write-ups of eyewitness fireballs (/api/skyfall-archive, seeded by
   tools/seed-skyfalls.mjs). Cards with a when/where filter, newest first. Hands
   the events to the map in fireballs.js through a "skyfalls" DOM event.
   The when/where filters are shared (event-filters.js); only the North
   American regions are local. Each card's 🎞 button opens "Photos, video &
   news": NASA's blurb, a gallery (NASA's camera stills and clips, approved
   YouTube videos and news pictures, all via /api/event-media) and links out —
   the AMS event page (witness media; AMS forbids reuse, so link only), NASA's
   report and a news search. The button reads "Media · n" or just "Links". */
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PAGE = 10, NEAR_MI = 300, EF = window.EventFilters;
  let events = [], shown = PAGE, inWhen = () => true, inWhere = () => true;

  /* NASA's place names are free text ("TN-NC Border", "Atlantic Ocean, south of
     Nantucket, RI", "West Virgina"), so each is put in a region by the first
     state or province it names. Offshore wins outright. */
  const REGIONS = [
    ["ne", "Northeast", /\b(Maine|New Hampshire|Vermont|Massachusetts|Rhode Island|RI|Connecticut|New York|New Jersey|Pennsylvania|Delaware|Maryland|Northeast)\b/],
    ["se", "Southeast", /\b(West Virgini?a|Virginia|North Carolina|NC|South Carolina|Georgia|Atlanta|Florida|Alabama|Mississippi|Tennessee|TN|Kentucky)\b/],
    ["mw", "Midwest & Great Lakes", /\b(Ohio|Michigan|Indiana|Illinois|Wisconsin|Minnesota|Iowa|Missouri|Kansas|Nebraska|North Dakota|South Dakota)\b/],
    ["sc", "South Central", /\b(Texas|Oklahoma|Arkansas|Louisiana)\b/],
    ["w", "West", /\b(California|Fresno|Oregon|Washington|Idaho|Montana|Nevada|Arizona|Utah|Colorado|New Mexico|Wyoming|Alaska|Hawaii)\b/],
    ["ca", "Canada", /\b(Ontario|British Columbia|Vancouver|Quebec|Alberta|Manitoba|Saskatchewan|Nova Scotia|New Brunswick|Cockburn Island|Canada)\b/],
  ];
  const OFFSHORE = /\b(Atlantic|Pacific|Ocean|Gulf)\b/;
  function regionOf(place) {
    if (!place) return "other";
    if (OFFSHORE.test(place)) return "sea";
    let best = "other", at = Infinity;
    for (const [id, , re] of REGIONS) { const i = place.search(re); if (i > -1 && i < at) { at = i; best = id; } }
    return best;
  }
  const REGION_LIST = [...REGIONS.map(([id, n]) => [id, n]), ["sea", "Offshore"], ["other", "Elsewhere"]];

  const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
  const mi = (km) => Math.round(km * 0.621371);
  const row = (k, v) => (v ? `<div class="imp-fb-row"><span class="k">${k}</span><span class="v">${esc(v)}</span></div>` : "");

  /* Where people's own accounts live. The AMS event page holds the witness reports
     and any photos/videos they sent; a news search finds the local coverage. */
  const amsUrl = (ams) => { const m = /^(\d+)-(\d{4})$/.exec(ams || ""); return m && `https://fireball.amsmeteors.org/members/imo_view/event/${m[2]}/${m[1]}`; };
  const newsUrl = (e) => `https://news.google.com/search?q=${encodeURIComponent(`fireball ${e.place || ""} ${fmtDate(e.t)}`)}`;

  // Extra links Mike OK'd from the weekly digest's event-media scan (tools/event-media.mjs).
  let extra = {};
  fetch("/data/event-media.json").then((r) => r.json()).then((j) => { extra = j.links || {}; if (events.length) render(); }).catch(() => {});

  /* What the pop-up can show on our own page, every file through /api/event-media:
     NASA's camera stills (each may play its clip), YouTube videos Mike approved
     (the player loads only after a tap, so YouTube hears nothing until then) and
     the picture of an approved news story. AMS media stays a link: AMS forbids reuse. */
  const via = (u) => `/api/event-media?u=${encodeURIComponent(u)}`;
  const NASA_HOST = "https://fireballs.ndc.nasa.gov";
  const ytId = (u) => (/(?:youtu\.be\/|[?&]v=|\/shorts\/)([\w-]{11})/.exec(u) || [])[1];
  function mediaOf(e) {
    const links = extra[`skyfall:${e.id}`] || [];
    const nasa = ((e.media && e.media.items) || []).map((x) => ({
      kind: x.video ? "clip" : "still", thumb: via(NASA_HOST + x.img), src: x.video && via(NASA_HOST + x.video),
      credit: `${e.media.credit}, via NASA`, label: "Camera view",
    }));
    const yt = links.filter((l) => ytId(l.url)).map((l) => ({
      kind: "youtube", id: ytId(l.url), thumb: via(`https://i.ytimg.com/vi/${ytId(l.url)}/hqdefault.jpg`), credit: l.label, label: l.label, url: l.url,
    }));
    const news = links.filter((l) => !ytId(l.url) && l.img).map((l) => ({ kind: "news", thumb: via(l.img), credit: l.label, label: l.label, url: l.url }));
    return { items: [...nasa, ...yt, ...news], plain: links.filter((l) => !ytId(l.url) && !l.img) };
  }

  function tile(m, i) {
    const play = m.kind === "clip" || m.kind === "youtube";
    const inner = `<img src="${esc(m.thumb)}" alt="${esc(m.label)}" loading="lazy">${play ? `<span class="sf-play" aria-hidden="true">▶</span>` : ""}`;
    return `<figure class="sf-tile">
      ${m.kind === "news" ? `<a href="${esc(m.url)}" target="_blank" rel="noopener">${inner}</a>` : `<button type="button" data-i="${i}" aria-label="${play ? "Play" : "Enlarge"}: ${esc(m.label)}">${inner}</button>`}
      ${m.kind === "news" ? `<figcaption>📰 ${esc(m.credit)}</figcaption>` : m.kind === "youtube" ? `<figcaption>YouTube · ${esc(m.credit)}</figcaption>` : ""}
    </figure>`;
  }

  // The tapped tile plays (or enlarges) in the stage above the grid.
  function stage(m) {
    if (m.kind === "youtube") return `<iframe src="https://www.youtube-nocookie.com/embed/${m.id}?autoplay=1&rel=0" title="${esc(m.label)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    if (m.src) return `<video src="${esc(m.src)}" poster="${esc(m.thumb)}" controls autoplay playsinline muted></video>`;
    return `<img src="${esc(m.thumb)}" alt="${esc(m.label)}">`;
  }

  function openMedia(e) {
    const ams = amsUrl(e.ams), { items, plain } = mediaOf(e);
    const card = AstroModal.open({
      icon: "🎞", title: "Photos, video & news", sub: `${e.place || "North America"} · ${fmtDate(e.t)}`, wide: items.length > 0,
      body: `<p>${esc(e.summary.split("\n\n")[0] || "NASA has not written this one up yet.")}</p>
        ${items.length ? `<div class="sf-stage" hidden></div><div class="sf-gallery">${items.map(tile).join("")}</div>
          ${e.media ? `<p class="ef-showing">Camera views: ${esc(e.media.credit)}, via NASA.</p>` : ""}<p class="ef-showing">Tap a picture to play it here. YouTube is only contacted once you press play on one of its videos.</p>` : ""}
        <p class="ef-showing">${ams ? "Witness photos and videos, when anyone sent them, are on the American Meteor Society's event page (they can't be shown here)." : "No American Meteor Society event is linked to this one."} News search results come from Google News.</p>`,
      actions: [
        ams && { label: "Witness reports, photos & video", href: ams, external: true, primary: true },
        { label: "NASA's report", href: e.url, external: true, primary: !ams },
        ...plain.map((l) => ({ label: l.label, href: l.url, external: true })),
        { label: "News coverage", href: newsUrl(e), external: true },
      ].filter(Boolean),
    });
    const box = card.querySelector(".sf-stage");
    card.querySelector(".sf-gallery")?.addEventListener("click", (ev) => {
      const b = ev.target.closest("button[data-i]");
      if (!b) return;
      const m = items[+b.dataset.i];
      box.innerHTML = stage(m);
      box.hidden = false;
      // A clip the browser can't decode (the seed weeds most out) falls back to its still.
      box.querySelector("video")?.addEventListener("error", () => {
        box.innerHTML = `<img src="${esc(m.thumb)}" alt="${esc(m.label)}"><p class="sf-noplay">This clip won't play in a browser. <a href="${esc(e.url)}" target="_blank" rel="noopener">See it on NASA's report ↗</a></p>`;
      });
      box.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  }

  // The card's button says whether there is anything to see here, or only links out.
  function mediaButton(e) {
    const n = mediaOf(e).items.length;
    return `<button class="sf-media${n ? " has" : ""}" type="button" data-id="${esc(e.id)}"
      aria-label="${n ? `${n} photos and videos` : "Links to photos, video and news"} about this fireball" title="Photos, video & news">
      <span class="ico" aria-hidden="true">🎞</span>${n ? `Media · ${n}` : "Links"}</button>`;
  }

  function card(e) {
    const lead = e.summary.split("\n\n")[0];
    const origin = e.origin && e.origin.replace(/^astroidal$/i, "asteroidal");   // NASA's own typo on some reports
    return `<article class="sf-card">
      <div class="fb-date">🌠 ${esc(fmtDate(e.t))} · ${esc(e.t.slice(11, 16))} UTC</div>
      <div class="fb-loc">${esc(e.place || "North America")}${origin ? ` <span class="sf-origin">${esc(origin)}</span>` : ""}</div>
      ${e.away != null ? `<div class="fb-near">📍 ${Math.round(e.away).toLocaleString()} mi from your place</div>` : ""}
      ${lead ? `<p class="sf-sum">${esc(lead)}</p>` : ""}
      <div class="imp-fb-rows">
        ${row("Height", e.altKm && `${mi(e.altKm[0])} → ${mi(e.altKm[1])} mi up`)}
        ${row("Speed", e.kms && `${Math.round(e.kms * 2236.936).toLocaleString()} mph`)}
        ${row("Size", e.size)}
        ${row("Peak brightness", e.mag != null && `magnitude ${e.mag}`)}
        ${row("Path worked out from", e.method)}
      </div>
      <div class="sf-foot">
        <a class="sf-more" href="${esc(e.url)}" target="_blank" rel="noopener">NASA's full report →</a>
        ${mediaButton(e)}
      </div>
    </article>`;
  }

  const matches = () => events.filter((e) => inWhen(e.ms) && inWhere(e));

  function render() {
    const list = matches();
    $("#sfShowing").textContent = list.length
      ? `Showing ${Math.min(shown, list.length)} of ${list.length} report${list.length > 1 ? "s" : ""}.`
      : "No reports match. Try a wider date range or another region.";
    $("#sfList").innerHTML = list.slice(0, shown).map(card).join("");
    $("#sfMore").innerHTML = shown < list.length
      ? `<button class="imp-expand-btn" type="button">Show more <span class="caret">▼</span></button>` : "";
  }
  const refilter = () => { shown = PAGE; render(); };

  fetch("/api/skyfall-archive").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((a) => {
    events = a.events.map((e) => {
      const pt = e.end || e.start;
      return { ...e, ms: Date.parse(e.t), region: regionOf(e.place), away: EF.away(pt) };
    });
    const years = [...new Set(events.map((e) => +e.t.slice(0, 4)))].sort((a, b) => b - a);
    inWhen = EF.when({ select: $("#sfWhen"), range: $("#sfRange"), years, onChange: refilter });
    inWhere = EF.where({ select: $("#sfWhere"), regions: REGION_LIST, items: events, nearMi: NEAR_MI, onChange: refilter });
    const yr = new Date().getUTCFullYear(), n = events.filter((e) => e.t.startsWith(yr)).length;
    $("#sfCount").textContent = ` ${events.length} since 2018, ${n} of them in ${yr}.`;
    render();
    document.dispatchEvent(new CustomEvent("skyfalls", { detail: a.events }));
  }).catch(() => { $("#sfList").innerHTML = `<div class="imp-err">NASA's eyewitness fireball reports are unavailable right now.</div>`; });

  $("#sfList").addEventListener("click", (ev) => {
    const b = ev.target.closest(".sf-media"), e = b && events.find((x) => x.id === b.dataset.id);
    if (e) openMedia(e);
  });
  $("#sfMore").addEventListener("click", (ev) => { if (ev.target.closest("button")) { shown += PAGE; render(); } });
})();
