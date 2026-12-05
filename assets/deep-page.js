/* Deep Sky full pages (/supernovae, /blackholes, …) — one renderer for all of them.
   Each page's <main data-src="/data/<topic>.json"> names its curated, sourced data
   (types, famous events, landmark studies, links to follow). Same-origin only. */
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ext = (u, html) => `<a href="${esc(u)}" target="_blank" rel="noopener">${html}</a>`;
  const SCOPES = [["all", "Everywhere"], ["milky", "Our galaxy"], ["other", "Other galaxies"]];
  let d, scope = "all", topic = "All";

  const chips = (opts, cur, attr) => opts.map(([v, label]) =>
    `<button type="button" class="imp-chip ${v === cur ? "active" : ""}" data-${attr}="${esc(v)}">${esc(label)}</button>`).join("");

  function types() {
    const [a, b] = d.typeLabels || ["How", "Leaves"];   // Supernovae: How/Leaves; Black holes: Forms/Mass
    $("#snTypes").innerHTML = d.types.map((t) => `
      <article class="sn-card">
        <h3>${t.ico} ${esc(t.name)}</h3>
        <p><b>${esc(a)}:</b> ${esc(t.how)}</p><p><b>${esc(b)}:</b> ${esc(t.leaves)}</p><p>${esc(t.why)}</p>
      </article>`).join("");
  }

  function events() {
    // A page with nothing in our galaxy (gamma-ray bursts) gets no galaxy filter.
    $("#snFilter").innerHTML = d.events.some((e) => e.scope === "milky") ? chips(SCOPES, scope, "s") : "";
    $("#snEvents").innerHTML = d.events.filter((e) => scope === "all" || e.scope === scope).map((e) => `
      <article class="sn-card">
        <h3>${esc(e.name)}</h3><span class="sn-tag">${esc(e.when)} · ${esc(e.type)}</span>
        <p class="sn-where">${esc(e.where)}</p><p>${esc(e.desc)}</p>
        ${ext(e.url, "Read more →")}
      </article>`).join("");
  }

  function studies() {
    const topics = ["All", ...new Set(d.studies.map((s) => s.topic))];
    $("#snTopics").innerHTML = chips(topics.map((t) => [t, t]), topic, "t");
    $("#snStudies").innerHTML = d.studies.filter((s) => topic === "All" || s.topic === topic).map((s) => `
      <li><span class="sn-year">${s.year}</span>
        <div><b>${ext(`https://doi.org/${s.doi}`, esc(s.title))}</b>
          <span class="meta">${esc(s.who)} · <i>${esc(s.journal)}</i> · ${esc(s.topic)}</span>
          <p>${esc(s.why)}</p></div></li>`).join("");
  }

  $("#snFilter").addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    scope = b.dataset.s; events();
  });
  $("#snTopics").addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    topic = b.dataset.t; studies();
  });

  fetch($("main").dataset.src).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((data) => {
      d = data;
      types(); events(); studies();
      $("#snWatch").innerHTML = d.watch.map((w) =>
        `<a href="${esc(w.u)}" target="_blank" rel="noopener"><div class="t">${esc(w.t)}</div><div class="s">${esc(w.s)}</div></a>`).join("");
      $("#snUpdated").textContent = `Curated content last checked ${d.updated}.`;
    })
    .catch(() => { $("#snTypes").innerHTML = `<div class="imp-err">Couldn't load this page's data right now.</div>`; });
})();
