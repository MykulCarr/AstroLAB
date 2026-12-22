/* /sources — live "how current is this?" table + what we couldn't confirm yet.
   Reads three small things, all from this site:
     data/sources.json        — each section, its source, how it stays current
     /api/freshness           — when each stored snapshot was last written
     data/open-questions.json — facts we searched for and could not confirm
   A section is fresh if its snapshot is under a day old (they rebuild every
   6 hours, so a day is several missed runs), late under three days, stale past
   that. Anything that fails to load shows a dash rather than a guess. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const H = 36e5;
  const getJson = (u) => fetch(u).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const day = (iso) => new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });

  function ago(ms) {
    if (ms < H) return `${Math.max(1, Math.round(ms / 6e4))} min ago`;
    if (ms < 48 * H) return `${Math.round(ms / H)} h ago`;
    return `${Math.round(ms / (24 * H))} days ago`;
  }

  function updated(s, snaps) {
    if (s.live === "visit") return `<span class="src-state is-live">● live</span><small>each visit</small>`;
    if (s.live === "device") return `<span class="src-state is-live">◐ on your device</span><small>as you look</small>`;
    if (s.live === "fixed") return `<span class="src-state is-curated">✓ reference</span><small>${esc(s.every)}</small>`;
    if (s.live === "curated") return `<span class="src-state is-curated">✓ checked</span><small>${s.reviewed ? esc(day(s.reviewed)) : "—"}</small>`;
    const t = snaps && snaps[s.live];
    if (!t) return `<span class="src-state">—</span><small>not available</small>`;
    const age = Date.now() - Date.parse(t);
    const cls = age < 24 * H ? "is-fresh" : age < 72 * H ? "is-late" : "is-stale";
    const word = { "is-fresh": "fresh", "is-late": "running late", "is-stale": "stale" }[cls];
    return `<span class="src-state ${cls}">● ${word}</span><small>${esc(ago(age))}</small>`;
  }

  function row(s, snaps) {
    const src = s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.source)}</a>` : esc(s.source);
    return `<tr>
      <th scope="row"><a href="${esc(s.href)}">${esc(s.name)}</a></th>
      <td data-label="Source">${src}</td>
      <td data-label="How it stays current">${esc(s.how)} <span class="src-every">(${esc(s.every)})</span></td>
      <td data-label="Updated" class="src-updated">${updated(s, snaps)}</td>
    </tr>`;
  }

  function questions(q) {
    const open = (q?.questions || []).filter((x) => x.status === "open" || x.status === "paused");
    if (!open.length) return `<p class="src-intro">Nothing outstanding right now.</p>`;
    return `<ul class="src-questions">${open.map((x) => `
      <li><strong>${esc(x.about)}</strong> — ${esc(x.question)}
        <small>${x.status === "paused" ? "paused — no official word expected" : `open since ${esc(day(x.since))}`}</small></li>`).join("")}</ul>`;
  }

  (async () => {
    const [cfg, fresh, q] = await Promise.all([getJson("data/sources.json"), getJson("/api/freshness"), getJson("data/open-questions.json")]);
    $("#srcTable").innerHTML = cfg
      ? `<table class="src-table"><thead><tr><th>Section</th><th>Source</th><th>How it stays current</th><th>Updated</th></tr></thead>
         <tbody>${cfg.sections.map((s) => row(s, fresh?.snapshots)).join("")}</tbody></table>`
      : `<p class="src-intro">The freshness table couldn't be loaded just now.</p>`;
    $("#srcQuestions").innerHTML = q ? questions(q) : `<p class="src-intro">The list couldn't be loaded just now.</p>`;
  })();
})();
