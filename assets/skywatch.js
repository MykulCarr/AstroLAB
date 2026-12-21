/* Skywatch — renders data/uap.json (curated, sourced). Same-origin only. */
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const link = (l) => `<a href="${esc(l.u)}"${l.u.startsWith("http") ? ` target="_blank" rel="noopener"` : ""}>${esc(l.t)}</a>`;
  const TIMES = ["all", "seconds", "minutes", "hours"];
  let list = [], pick = "all";

  function cards() {
    $("#swCards").innerHTML = list.filter((c) => pick === "all" || c.time === pick).map((c) => `
      <article class="sw-card">
        <h3>${c.ico} ${esc(c.name)}</h3><span class="sw-time">Lasts ${esc(c.time)}</span>
        <p><b>Looks like:</b> ${esc(c.look)}</p><p><b>Tell-tale:</b> ${esc(c.tell)}</p>
        ${c.link ? link({ u: c.link, t: c.linkText }) : ""}
      </article>`).join("");
    $("#swFilter").innerHTML = TIMES.map((t) =>
      `<button type="button" class="imp-chip ${t === pick ? "active" : ""}" data-t="${t}">${t === "all" ? "Any length" : `Lasted ${t}`}</button>`).join("");
  }

  function record(d) {
    const a = d.aaro, n = d.nasa;
    $("#swAaro").innerHTML = `<div class="sw-rec"><h3>${esc(a.title)}</h3>
      <p class="meta">${esc(a.who)} · covers ${esc(a.period)} · released ${esc(a.released)}</p>
      <div class="imp-stats">${a.stats.map((s) => `<div class="imp-stat"><b>${esc(s.n)}</b><span>${esc(s.l)}</span></div>`).join("")}</div>
      <ul>${a.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
      ${a.disputed ? `<p class="sw-disputed"><b>Sources disagree.</b> ${esc(a.disputed)}</p>` : ""}
      <p class="sw-src">${a.caveat ? esc(a.caveat) + " " : ""}Sources: ${a.sources.map(link).join(" · ")}</p></div>`;
    $("#swNasa").innerHTML = `<div class="sw-rec"><h3>${esc(n.title)}</h3><p class="meta" style="margin:6px 0 0">${esc(n.text)}</p>
      <p class="sw-src">Source: ${link(n.source)}</p></div>`;
    const r = d.records;
    $("#swRecords").innerHTML = `<div class="sw-rec"><h3>${esc(r.title)}</h3><p class="meta" style="margin:6px 0 0">${esc(r.text)}</p>
      <p class="sw-src">Sources: ${r.sources.map(link).join(" · ")}</p></div>`;
    const g = d.geipan;
    $("#swGeipan").innerHTML = `<div class="sw-rec"><h3>${esc(g.title)}</h3>
      <p class="meta">Figures as of ${esc(g.asOf)}</p>
      <div class="imp-stats">${g.stats.map((s) => `<div class="imp-stat"><b>${esc(s.n)}</b><span>${esc(s.l)}</span></div>`).join("")}</div>
      <p class="meta" style="margin:6px 0 0">${esc(g.text)}</p>
      <p class="sw-src">Sources (in French): ${g.sources.map(link).join(" · ")}</p></div>`;
    $("#swWorld").innerHTML = `<div class="sw-rec"><h3>Official programs around the world</h3><ul class="sw-world">${d.world.map((w) =>
      `<li><b>${esc(w.where)}</b> · ${link({ t: w.who, u: w.u })}<br><span>${esc(w.text)}</span></li>`).join("")}</ul></div>`;
    // Case videos play from DVIDS only after a tap, so nothing goes to DVIDS until the reader asks.
    const c = d.cases;
    $("#swCases").innerHTML = `<p class="meta">${esc(c.intro)}</p>
      <div class="sw-cases" id="swCaseList">${c.list.map((k, i) => `<div class="sw-case${i >= 6 ? " sw-more" : ""}">
        <div class="sw-vid"><button type="button" class="sw-playbtn" data-id="${esc(k.id)}" aria-label="Play ${esc(k.ref)} from DVIDS">▶<span>${esc(k.len)} · plays from DVIDS</span></button></div>
        <p class="sw-tag"><span class="sw-label">Unexplained · AARO: unresolved</span></p>
        <h3>${esc(k.where)}, ${k.year}</h3>
        <p>${esc(k.note)}</p>
        <p class="sw-src">${esc(k.ref)} · ${link({ t: "DVIDS page", u: `https://www.dvidshub.net/video/${k.id}` })}</p></div>`).join("")}</div>
      ${c.list.length > 6 ? `<button type="button" class="imp-chip" id="swAllCases">Show all ${c.list.length} cases</button>` : ""}
      <p class="sw-src">${esc(c.credit)} Sources: ${c.sources.map(link).join(" · ")}</p>`;
    $("#swCases").addEventListener("click", (e) => {
      if (e.target.id === "swAllCases") { $("#swCaseList").classList.add("all"); e.target.remove(); return; }
      const b = e.target.closest(".sw-playbtn");
      if (!b) return;
      b.parentElement.innerHTML = `<iframe src="https://www.dvidshub.net/video/embed/${encodeURIComponent(b.dataset.id)}" title="AARO case video" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe>`;
    });
    const when = new Date(d.updated + "T12:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    $("#swUpdated").textContent = ` Curated figures last checked ${when}.`;
  }

  $("#swFilter").addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    pick = b.dataset.t; cards();
  });

  /* "Seen by the public": sightings people filmed that Mike added on /admin from the
     weekly scan (tools/event-media.mjs -> /api/skywatch-queue -> /api/skywatch-public).
     Pictures come through /api/event-media; a YouTube video loads only after a tap. */
  const ytId = (u) => (/(?:youtu\.be\/|[?&]v=|\/shorts\/)([\w-]{11})/.exec(u) || [])[1];
  const via = (u) => `/api/event-media?u=${encodeURIComponent(u)}`;
  function shared(items) {
    if (!items.length) { $("#swPublic").innerHTML = `<p class="meta">Nothing added yet. Each week we look for sightings people filmed or photographed; the ones worth a look appear here after review.</p>`; return; }
    $("#swPublic").innerHTML = `<div class="sw-cases">${items.map((l) => {
      const id = ytId(l.url), thumb = id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : l.img;
      const pic = thumb ? `<img src="${esc(via(thumb))}" alt="" loading="lazy">` : "";
      const vid = id ? `<button type="button" class="sw-playbtn sw-thumb" data-yt="${esc(id)}" aria-label="Play on YouTube">${pic}<span>▶ plays from YouTube</span></button>` : pic;
      return `<div class="sw-case">${vid ? `<div class="sw-vid">${vid}</div>` : ""}
        <p class="sw-tag"><span class="sw-label ${l.suspect ? "sw-likely" : "sw-unver"}">${l.suspect ? `Likely explained: ${esc(l.suspect)}` : "Unverified"}</span></p>
        <h3>${esc(l.where)}${l.date ? `, ${esc(new Date(l.date + "T12:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }))}` : ""}</h3>
        ${l.note ? `<p>${esc(l.note)}</p>` : ""}
        <p class="sw-src">${link({ t: `${l.site}: ${l.title}`, u: l.url })}</p></div>`;
    }).join("")}</div>`;
  }
  $("#swPublic").addEventListener("click", (e) => {
    const b = e.target.closest("[data-yt]");
    if (b) b.parentElement.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.yt)}?autoplay=1&rel=0" title="Shared sighting" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  });
  fetch("/api/skywatch-public").then((r) => r.json()).then(shared).catch(() => shared([]));

  fetch("/data/uap.json").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => { list = d.lookalikes; cards(); record(d); })
    .catch(() => { $("#swCards").innerHTML = `<div class="imp-err">Couldn't load this page's data right now.</div>`; });
})();
