/* AstroLAB — one full page per big Currents program (/jwst, /rubin, /gaia, …), one
   renderer for all thirteen. Each page names its program in
   <main data-program="Gaia" data-news="Gaia">: data-program is the exact `name` in
   currents.js (which exposes its list as window.Currents), data-news the words a
   headline must contain. The story, numbers and sources are data/currents-detail.json
   (rendered by currents-detail.js, as the old pop-up did); the latest headlines come
   from the Spaceflight News API — the page's only outside request. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const SNAPI = "https://api.spaceflightnewsapi.net/v4/articles/";
  const { program: NAME, news: WORDS } = $("main").dataset;
  const { STUDIES, STATUS_LABEL, CAT_LABEL } = window.Currents;
  const s = STUDIES.find((x) => x.name === NAME);

  function fillAbout() {
    const facts = [["Run by", s.host], ["Where", s.loc], ["Theme", CAT_LABEL[s.cat]], ["Status", STATUS_LABEL[s.status]]]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
    $("#prAbout").innerHTML = `
      <p><span class="pill status-${s.status}">${esc(STATUS_LABEL[s.status])}</span></p>
      <p class="pr-desc">${esc(s.desc)}</p>
      <dl class="pl-facts">${facts}</dl>
      <div class="cur-tags">${s.tags.map((t) => `<span class="cur-tag">${esc(t)}</span>`).join("")}</div>
      <a class="btn-more" href="${esc(s.url)}" target="_blank" rel="noopener">Official site ↗</a>
      ${Provenance.line(s.checked, "cur-checked")}`;
  }

  async function fillStory() {
    const d = (await CurrentsDetail.load())[NAME];
    $("#prStory").innerHTML = d ? CurrentsDetail.html(d) : `<p class="pl-quiet">The story isn't available right now.</p>`;
  }

  /* ---------- headlines naming the program ---------- */
  async function fillNews() {
    const el = $("#prNews");
    try {
      const r = await fetch(`${SNAPI}?title_contains=${encodeURIComponent(WORDS)}&limit=6&ordering=-published_at`, { headers: { Accept: "application/json" } });
      const items = r.ok ? (await r.json()).results || [] : [];
      const date = (t) => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
      el.innerHTML = items.length
        ? `<ul class="pl-news-list">${items.map((a) => `<li><a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.title)}</a><small>${esc(a.news_site)} · ${esc(date(a.published_at))}</small></li>`).join("")}</ul>
          <p class="pl-quiet">Headlines naming “${esc(WORDS)}”, newest first, from the Spaceflight News API — not checked by AstroLAB.</p>`
        : `<p class="pl-quiet">No recent headlines name “${esc(WORDS)}”.</p>`;
    } catch { el.innerHTML = `<p class="pl-quiet">Headlines are unavailable right now.</p>`; }
  }

  fillAbout();
  fillStory();
  fillNews();
})();
