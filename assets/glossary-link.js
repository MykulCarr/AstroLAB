/* AstroLAB — the glossary, everywhere.
   Loads data/glossary.json once, opens a term's pop-up (astro-modal.js), and links the
   first mention of each term in every section of a page and in any pop-up — italic with
   a dotted underline. Hover (mouse) for a hint with the definition and links; tap for the
   full pop-up. The Glossary page uses the same pop-up. astro-shell.js adds this script
   to every public page.

     Glossary.load()          → Promise<[{ t, c, d, official? }]>
     Glossary.open(term)      → that term's pop-up (term name or object)
     Glossary.related(term)   → other terms its definition mentions, or that mention it
     Glossary.link(node)      → underline first mentions inside node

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
  // Where to read more on AstroLAB, by category.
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
  const reEsc = (k) => k.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

  function load() {
    pending ||= fetch("/data/glossary.json").then((r) => (r.ok ? r.json() : { terms: [] })).catch(() => ({ terms: [] }))
      .then((d) => {
        terms = d.terms || [];
        const keys = terms.flatMap((x) => keysOf(x).map((k) => [k, x])).sort((a, b) => b[0].length - a[0].length);
        // Word-bounded and case-insensitive.
        matcher = keys.length ? {
          re: new RegExp(`(?<![\\w-])(${keys.map(([k]) => reEsc(k)).join("|")})(?![\\w-])`, "gi"),
          find: (s) => keys.find(([k]) => k.toLowerCase() === s.toLowerCase())?.[1],
        } : null;
        return terms;
      });
    return pending;
  }

  const mentions = (text, x) => keysOf(x).some((k) => new RegExp(`(?<![\\w-])${reEsc(k)}(?![\\w-])`, "i").test(text));
  const related = (x) => terms.filter((y) => y !== x && (mentions(x.d, y) || mentions(y.d, x)));

  async function open(term) {
    await load();
    const x = typeof term === "string" ? terms.find((y) => y.t === term) : term;
    if (!x || !window.AstroModal) return;
    const rel = related(x);
    const sheet = AstroModal.open({
      icon: "📓", title: x.t, sub: `${x.c} · glossary`, stack: true,
      body: `<p class="gl-pop-def">${esc(x.d)}</p>
        ${rel.length ? `<p class="gl-pop-k">Related</p><div class="gl-pop-rel">${rel.map((y) => `<button type="button" class="ms-chip" data-gl-term="${esc(y.t)}">${esc(y.t)}</button>`).join("")}</div>` : ""}`,
      actions: [...(MORE[x.c] || []).map(([label, href]) => ({ label, href })),
        ...(x.official ? [{ label: x.official.label, href: x.official.url, external: true }] : []),
        { label: "Whole glossary", href: `/glossary?q=${encodeURIComponent(x.t)}` }],
    });
    sheet.querySelectorAll("[data-gl-term]").forEach((b) => { b.onclick = () => open(b.dataset.glTerm); });
    // A definition may mention other terms (linked) but shouldn't link to itself.
    const body = sheet.querySelector(".am-body");
    if (body) body.dataset.glSelf = x.t;
  }

  // Never inside something already interactive (one tap would fire both), headings, the
  // bold lead of a paragraph, charts, code, or the site's frame.
  const SKIP = "a, button, [role=button], [tabindex]:not([tabindex='-1']), summary, label, select, option, textarea, input, h1, h2, h3, h4, .gl-link, .gl-row, .am-fact .k, p > b:first-child, svg, script, style, code, pre, #astro-topbar, #astro-footer";
  // First mention per section: each block of a page keeps its own "already linked" set.
  const seenBy = new WeakMap();
  const seenFor = (root) => {
    if (!seenBy.has(root)) seenBy.set(root, new Set(terms.filter((x) => x.t === root.dataset?.glSelf)));
    return seenBy.get(root);
  };

  // Underline the first mention of each term inside node, counted against root's set.
  async function link(node, root = node) {
    if (!node) return;
    await load();
    if (!matcher) return;
    const seen = seenFor(root);
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement?.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const nodes = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
    for (const t of nodes) {
      const text = t.nodeValue;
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
        b.setAttribute("aria-label", `${m[1]} — glossary definition`);
        frag.append(b);
        last = m.index + m[1].length;
      }
      if (frag) { frag.append(text.slice(last)); t.replaceWith(frag); }
    }
  }

  /* The whole page: each section of <main> counts its own first mentions, and content a
     page draws later (lists, cards) is linked as it arrives. */
  const sectionOf = (el) => el.closest("main > *") || el;
  function linkPage() {
    const main = document.querySelector("main");
    if (!main) return;
    [...main.children].forEach((sec) => link(sec));
    let queued = new Set(), timer = null;
    new MutationObserver((recs) => {
      for (const r of recs) for (const n of r.addedNodes) {
        if (n.nodeType === 1 && !n.classList.contains("gl-link") && !n.closest(SKIP)) queued.add(n);
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        const batch = queued; queued = new Set();
        batch.forEach((n) => { if (n.isConnected) link(n, sectionOf(n)); });
      }, 120);
    }).observe(main, { childList: true, subtree: true });
  }

  /* Hover hint (mouse only): after a short pause, the definition and its links beside the
     word; it stays while the pointer is on the word or on the hint. Tapping opens the full
     pop-up, which is how touch screens get it. */
  let tip = null, showT = null, hideT = null;
  function hint(b) {
    const x = terms && terms.find((y) => y.t === b.dataset.glTerm);
    if (!x) return;
    if (!tip) { tip = document.createElement("div"); tip.className = "gl-tip"; tip.setAttribute("role", "tooltip"); }
    if (!tip.isConnected) document.body.appendChild(tip);
    const more = (MORE[x.c] || [])[0];
    tip.innerHTML = `<b>${esc(x.t)}</b><span class="gl-tip-c">${esc(x.c)}</span><p>${esc(x.d)}</p>
      <div class="gl-tip-links">${more ? `<a href="${esc(more[1])}">${esc(more[0])} →</a>` : ""}${x.official ? `<a href="${esc(x.official.url)}" target="_blank" rel="noopener">${esc(x.official.label)} ↗</a>` : ""}<button type="button" class="gl-tip-open" data-gl-term="${esc(x.t)}">Full definition →</button></div>`;
    tip.hidden = false;
    const r = b.getBoundingClientRect();
    tip.style.left = `${Math.max(8, Math.min(scrollX + r.left, scrollX + innerWidth - tip.offsetWidth - 8))}px`;
    // Below the word, or above it if it would run off the bottom of the window.
    tip.style.top = `${r.bottom + 8 + tip.offsetHeight > innerHeight ? scrollY + r.top - tip.offsetHeight - 8 : scrollY + r.bottom + 8}px`;
  }
  const hideSoon = () => { clearTimeout(showT); clearTimeout(hideT); hideT = setTimeout(() => { if (tip) tip.hidden = true; }, 220); };
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    if (tip && tip.contains(e.target)) { clearTimeout(hideT); return; }
    const b = e.target.closest(".gl-link");
    if (!b || b.closest("dialog")) return;   // inside a pop-up the tap is enough
    clearTimeout(hideT); clearTimeout(showT);
    showT = setTimeout(() => hint(b), 500);
  });
  document.addEventListener("pointerout", (e) => {
    if (e.target.closest?.(".gl-link") || (tip && tip.contains(e.target))) hideSoon();
  });

  // One handler for every underlined term on the page, wherever it was added.
  document.addEventListener("click", (e) => {
    // The hint's "Full definition" opens here, over the page, so ✕ returns to where you
    // were — it used to be a link to /glossary, which left you there instead.
    const b = e.target.closest(".gl-link, .gl-tip-open");
    if (b) { if (tip) tip.hidden = true; open(b.dataset.glTerm); }
  });
  // Pop-ups announce themselves (astro-modal.js); link terms in each as it opens.
  document.addEventListener("astro-modal:open", (e) => { const body = e.detail.querySelector(".am-body"); if (body) link(body); });
  // At start: the page, plus a pop-up already open — a deep link (/guides#eyepieces) can
  // open one before this script has loaded, so its "opened" event went unheard.
  const start = () => {
    linkPage();
    link(document.querySelector("dialog.am[open] .am-body"));
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();

  window.Glossary = { load, open, related: (x) => (terms ? related(x) : []), link };
})();
