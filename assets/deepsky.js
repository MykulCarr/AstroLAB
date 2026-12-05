/* /deepsky — the strange things beyond the planets: black holes, pulsars, quasars,
   dark matter… One card per topic (data/deepsky.json); each opens a wide pop-up with
   what it is, its story, who is working on it now (linked to their Currents card),
   where to look (linked to the Sky chart) and its sources. /deepsky#black-holes
   opens that topic. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let TOPICS = [];

  // How you'd see an example, from the start of its `see` note → a coloured badge.
  const SEE = [["naked eye", "ds-eye", "👁️ Naked eye"], ["binoculars", "ds-bino", "🔭 Binoculars"],
    ["small telescope", "ds-small", "🔭 Small scope"], ["large telescope", "ds-large", "🔭 Large scope"]];
  const seeBadge = (see) => {
    const s = String(see || "").toLowerCase();
    const m = SEE.find(([k]) => s.startsWith(k));
    return m ? `<span class="ds-see ${m[1]}">${m[2]}</span>` : `<span class="ds-see ds-none">Not visible to the eye</span>`;
  };
  const paras = (t) => String(t || "").split(/\n\s*\n/).map((p) => `<p>${esc(p)}</p>`).join("");

  function cardHTML(t) {
    const visible = t.examples.filter((e) => /^(naked|binoc|small)/i.test(e.see)).length;
    return `<button type="button" class="ds-card" data-id="${esc(t.id)}">
      <span class="ds-emoji" aria-hidden="true">${esc(t.emoji)}</span>
      <span class="ds-name">${esc(t.name)}</span>
      <span class="ds-head">${esc(t.headline)}</span>
      <span class="ds-foot">${t.history.length} milestones · ${t.now.length} programs${visible ? ` · <b>${visible} you can see</b>` : ""}${t.page ? ` · <b>full page</b>` : ""}</span>
    </button>`;
  }

  function topicHTML(t) {
    const hist = t.history.map((h) => `<li><span class="ds-date">${esc(h.date)}</span><b>${esc(h.heading)}</b><span>${esc(h.body)}</span></li>`).join("");
    const now = t.now.map((n) => `<li>${n.currentsName
      ? `<a href="/currents#${encodeURIComponent(n.currentsName)}"><b>${esc(n.program)}</b></a>`
      : `<b>${esc(n.program)}</b>`} — ${esc(n.what)}</li>`).join("");
    const ex = t.examples.map((e) => `<li class="ds-ex">
      <div class="ds-ex-top"><b>${esc(e.name)}</b>${seeBadge(e.see)}</div>
      <p>${esc(e.what)}</p>
      <div class="ds-ex-foot"><small>${esc(e.see)}</small>${e.ra != null && e.dec != null
        ? `<a href="/sky?ra=${e.ra}&amp;dec=${e.dec}&amp;name=${encodeURIComponent(e.name)}">Show on the Sky chart →</a>` : ""}</div></li>`).join("");
    const nums = t.numbers.map((n) => `<div class="ds-num"><span>${esc(n.label)}</span><b>${esc(n.value)}</b></div>`).join("");
    // A topic with its own page (`page` in deepsky.json) leads with a way there.
    return `<div class="ds-body">
      ${t.page ? `<p><a class="btn-more ds-page" href="${esc(t.page)}">Open the full ${esc(t.name)} page →</a></p>` : ""}
      <section>${paras(t.whatItIs)}</section>
      ${nums ? `<h3>Key numbers</h3><div class="ds-nums">${nums}</div>` : ""}
      <h3>The story so far</h3><ol class="ds-time">${hist}</ol>
      <h3>Who's working on it now</h3><ul class="ds-now">${now}</ul>
      <h3>Where to look</h3><ul class="ds-exs">${ex}</ul>
      ${t.unconfirmed?.length ? `<h3>Not yet confirmed</h3><ul class="ds-unc">${t.unconfirmed.map((u) => `<li>${esc(u)}</li>`).join("")}</ul>` : ""}
      <h3>Sources</h3><ul class="ds-src">${t.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)} ↗</a></li>`).join("")}</ul>
      ${window.Provenance ? Provenance.line(t.checked, "ds-checked") : ""}
    </div>`;
  }

  function openTopic(id) {
    const t = TOPICS.find((x) => x.id === id);
    if (!t) return;
    AstroModal.open({
      icon: t.emoji, title: t.name, sub: t.headline, wide: true, body: topicHTML(t),
      onClose: () => { if (location.hash === `#${id}`) history.replaceState(null, "", location.pathname); },
    });
  }

  async function boot() {
    const grid = $("#dsGrid");
    try {
      const r = await fetch("/data/deepsky.json");
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      TOPICS = (await r.json()).topics || [];
    } catch {
      grid.innerHTML = `<p class="ds-note">The topics couldn't be loaded just now. Please refresh to try again.</p>`;
      return;
    }
    grid.innerHTML = TOPICS.map(cardHTML).join("");
    grid.addEventListener("click", (e) => {
      const c = e.target.closest(".ds-card");
      if (c) { history.replaceState(null, "", `#${c.dataset.id}`); openTopic(c.dataset.id); }
    });
    const n = $("#dsCount");
    if (n) n.textContent = TOPICS.length;
    const fromHash = () => { const id = decodeURIComponent(location.hash.slice(1)); if (id) openTopic(id); };
    fromHash();
    addEventListener("hashchange", fromHash);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
