/* What's new — renders /api/feed into #wnFeed. Used on the home page (a short strip,
   data-limit="5") and on /new (everything, grouped by day). Same-origin only. */
(() => {
  "use strict";

  const box = document.getElementById("wnFeed");
  if (!box) return;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const HOUR = 36e5, DAY = 24 * HOUR;
  const limit = parseInt(box.dataset.limit, 10) || Infinity;
  const ICON = { fireball: "🌠", launch: "🚀", mission: "🛰️", meteors: "✨", planet: "🪐", site: "🆕" };
  const FILTERS = [["day", "Today", (i, n) => n - Date.parse(i.added) < DAY], ["week", "This week", (i, n) => n - Date.parse(i.added) < 7 * DAY],
    ["big", "Notable", (i) => i.sig >= 2], ["all", "Everything", () => true]];
  let items = [], pick = box.dataset.default || "week";

  const ago = (t, n) => {
    const d = n - t;
    if (d < 0) { const h = Math.round(-d / HOUR); return h < 48 ? `in ${Math.max(h, 1)}h` : `in ${Math.round(h / 24)}d`; }
    return d < HOUR ? "just now" : d < DAY ? `${Math.floor(d / HOUR)}h ago` : `${Math.floor(d / DAY)}d ago`;
  };

  function render() {
    const n = Date.now(), test = FILTERS.find((f) => f[0] === pick)[2];
    const shown = items.filter((i) => test(i, n)).slice(0, limit);
    const chips = FILTERS.map(([k, label]) => `<button type="button" class="wn-chip ${k === pick ? "active" : ""}" data-k="${k}">${label}</button>`).join("");
    let last = "", rows = "";
    for (const i of shown) {
      const day = new Date(i.added).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
      if (limit === Infinity && day !== last) { rows += `<h3 class="wn-day">${esc(day)}</h3>`; last = day; }
      const when = i.kind === "launch" ? ago(Date.parse(i.when), n) : ago(Date.parse(i.added), n);
      rows += `<a class="wn-item sig${i.sig}" href="${esc(i.href || "/")}"><span class="wn-ico" aria-hidden="true">${ICON[i.kind] || "•"}</span>
        <span class="wn-body"><b>${esc(i.title)}</b>${i.detail ? `<span>${esc(i.detail)}</span>` : ""}</span><span class="wn-when">${esc(when)}</span></a>`;
    }
    box.innerHTML = `<div class="wn-chips" role="group" aria-label="Filter">${chips}</div>` +
      (rows || `<div class="wn-err">Nothing new in this view. Try a wider filter.</div>`) +
      (limit !== Infinity ? `<p class="meta wn-more"><a href="/new">See everything that's new →</a></p>` : "");
  }

  box.addEventListener("click", (ev) => { const b = ev.target.closest("button[data-k]"); if (b) { pick = b.dataset.k; render(); } });

  fetch("/api/feed").then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => { items = d.items; render(); })
    .catch(() => { box.innerHTML = `<div class="wn-err">The what's-new feed isn't available right now.</div>`; });
})();
