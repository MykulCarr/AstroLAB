/* AstroLAB — the glossary, everywhere.
   Loads data/glossary.json once, opens a term's pop-up (astro-modal.js), and links
   the first mention of each term in a page's About section and in any pop-up: a
   dotted underline you can tap for the definition, in place. The Glossary page uses
   the same pop-up. astro-shell.js adds this script to every public page.

     Glossary.load()          → Promise<[{ t, c, d }]>
     Glossary.open(term)      → that term's pop-up (term name or object)
     Glossary.related(term)   → other terms its definition mentions, or that mention it
     Glossary.link(root)      → underline first mentions inside root

   Only words that mean one thing are linked: "seeing", "gain", "tracking" and
   "stacking" are everyday English, so they are left alone outside the Glossary. */
(() => {
  "use strict";
  if (window.Glossary) return;   // loaded twice (a page and astro-shell): keep the first
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // How each term is written in running text. null = never auto-link it.
  const ALIASES = {
    "Focal ratio (f/number)": ["focal ratio", "f-ratio", "f/number"],
    "Alt-azimuth mount": ["alt-azimuth", "alt-az"],
    "True field of view": ["true field of view", "true field"],
    "Bortle scale": ["Bortle"],
    "Kp index": ["Kp index", "Kp"],
    "Coronal mass ejection (CME)": ["coronal mass ejection", "CME"],
    "Solar flare": ["solar flare", "flares", "flare"],
    "Sunspot": ["sunspots", "sunspot"],
    "Geomagnetic storm": ["geomagnetic storms", "geomagnetic storm"],
    "Lunar distance (LD)": ["lunar distances", "lunar distance"],
    "Afocal vs eyepiece projection": ["afocal", "eyepiece projection"],
    "ROI (Region of Interest)": null, "Messier / NGC / IC": null,
    Seeing: null, Gain: null, Tracking: null, Stacking: null,
  };
  // Where to read more, by category.
  const MORE = {
    Optics: [["Eyepieces & filters guide", "/guides#eyepieces"]],
    Imaging: [["Planetary imaging guide", "/guides#planetary-imaging"]],
    Mounts: [["GoTo alignment guide", "/guides#alignment"]],
    Observing: [["Reading the sky guide", "/guides#sky-conditions"], ["This Month's best nights", "/thismonth"]],
    Sky: [["The Sky chart", "/sky"], ["This Month", "/thismonth"]],
    "Space weather": [["Space Weather, live", "/spaceweather"]],
  };

  let terms = null, pending = null, matcher = null;
  const keysOf = (x) => (x.t in ALIASES ? ALIASES[x.t] || [] : [x.t.replace(/\s*\(.*\)$/, "")]);

  function load() {
    pending ||= fetch("/data/glossary.json").then((r) => (r.ok ? r.json() : { terms: [] })).catch(() => ({ terms: [] }))
      .then((d) => {
        terms = d.terms || [];
        const keys = terms.flatMap((x) => keysOf(x).map((k) => [k, x])).sort((a, b) => b[0].length - a[0].length);
        // Word-bounded, case-insensitive (except all-caps words like GoTo, matched as written).
        matcher = keys.length ? {
          re: new RegExp(`(?<![\\w-])(${keys.map(([k]) => k.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")).join("|")})(?![\\w-])`, "gi"),
          find: (s) => keys.find(([k]) => k.toLowerCase() === s.toLowerCase())?.[1],
        } : null;
        return terms;
      });
    return pending;
  }

  const mentions = (text, x) => keysOf(x).some((k) => new RegExp(`(?<![\\w-])${k.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}(?![\\w-])`, "i").test(text));
  const related = (x) => terms.filter((y) => y !== x && (mentions(x.d, y) || mentions(y.d, x)));

  async function open(term) {
    await load();
    const x = typeof term === "string" ? terms.find((y) => y.t === term) : term;
    if (!x || !window.AstroModal) return;
    const rel = related(x);
    const sheet = AstroModal.open({
      icon: "📓", title: x.t, sub: `${x.c} · glossary`,
      body: `<p class="gl-pop-def">${esc(x.d)}</p>
        ${rel.length ? `<p class="gl-pop-k">Related</p><div class="gl-pop-rel">${rel.map((y) => `<button type="button" class="ms-chip" data-gl-term="${esc(y.t)}">${esc(y.t)}</button>`).join("")}</div>` : ""}`,
      actions: [...(MORE[x.c] || []).map(([label, href]) => ({ label, href })), { label: "Whole glossary", href: `/glossary?q=${encodeURIComponent(x.t)}` }],
    });
    sheet.querySelectorAll("[data-gl-term]").forEach((b) => { b.onclick = () => open(b.dataset.glTerm); });
    // A definition may mention other terms (linked) but shouldn't link to itself.
    const body = sheet.querySelector(".am-body");
    if (body) body.dataset.glSelf = x.t;
  }

  // Underline the first mention of each term inside root. Skips links, buttons,
  // headings and the bold lead of a paragraph, and only text nodes are touched.
  async function link(root) {
    if (!root) return;
    await load();
    if (!matcher) return;
    const seen = new Set(terms.filter((x) => x.t === root.dataset.glSelf));
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement.closest("a, button, h1, h2, h3, summary, .gl-link, .am-fact .k, p > b:first-child, script, style")
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const nodes = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
    for (const node of nodes) {
      const text = node.nodeValue;
      matcher.re.lastIndex = 0;
      let m, last = 0, frag = null;
      while ((m = matcher.re.exec(text))) {
        const x = matcher.find(m[1]);
        if (!x || seen.has(x)) continue;
        seen.add(x);
        frag ||= document.createDocumentFragment();
        frag.append(text.slice(last, m.index));
        const b = document.createElement("button");
        b.type = "button"; b.className = "gl-link"; b.textContent = m[1]; b.dataset.glTerm = x.t;
        b.title = `${x.t}: tap for the definition`;
        frag.append(b);
        last = m.index + m[1].length;
      }
      if (frag) { frag.append(text.slice(last)); node.replaceWith(frag); }
    }
  }

  // One handler for every underlined term on the page, wherever it was added.
  document.addEventListener("click", (e) => { const b = e.target.closest(".gl-link"); if (b) open(b.dataset.glTerm); });
  // Pop-ups announce themselves (astro-modal.js); link terms in each as it opens.
  document.addEventListener("astro-modal:open", (e) => link(e.detail.querySelector(".am-body")));
  // At start also link a pop-up that is already open: a deep link (/guides#eyepieces)
  // can open one before this script has loaded, so its "opened" event went unheard.
  const start = () => {
    document.querySelectorAll(".page-note").forEach((n) => link(n));
    link(document.querySelector("dialog.am[open] .am-body"));
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();

  window.Glossary = { load, open, related: (x) => (terms ? related(x) : []), link };
})();
