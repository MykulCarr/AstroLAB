/* AstroLAB shared shell — injects the topbar + footer on every page so
   navigation lives in one place. No build step, no dependencies. */
(() => {
  "use strict";

  const NAV = [
    { key: "index",        href: "/",             label: "The Record",    ico: "🏠" },
    { key: "spaceweather", href: "/spaceweather", label: "Space Weather", ico: "☀️" },
    { key: "impacts",      href: "/impacts",      label: "Impacts",       ico: "☄️" },
    { key: "fireballs",    href: "/fireballs",    label: "Fireballs",     ico: "🌠" },
    { key: "comets",       href: "/comets",       label: "Comets",        ico: "💫" },
    // The famous comets' own pages: not in the nav rows, listed so Comets lights up on them.
    ...["halley", "swift-tuttle", "ikeya-seki", "shoemaker-levy-9", "hyakutake", "hale-bopp", "mcnaught", "67p", "oumuamua", "neowise", "tsuchinshan-atlas", "3i-atlas"]
      .map((key) => ({ key, href: `/${key}`, label: key, ico: "☄️", parent: "comets" })),
    { key: "skywatch",     href: "/skywatch",     label: "Skywatch",      ico: "👁️" },
    { key: "missions",     href: "/missions",     label: "Missions",      ico: "🗺️" },
    { key: "mission",      href: "/missions",     label: "Mission",       ico: "🗺️", parent: "missions" },  // /mission?id=… pages
    { key: "frontier",     href: "/frontier",     label: "The Frontier",  ico: "🏗️", parent: "missions" },
    { key: "launches",     href: "/launches",     label: "Launches",      ico: "🚀" },
    { key: "currents",     href: "/currents",     label: "Currents",      ico: "🌊" },
    // The big programs' own pages: not in the nav rows, listed so Currents lights up on them.
    ...["roman", "jwst", "rubin", "euclid", "hubble", "chandra", "desi", "simons-observatory", "eht", "ligo", "alma", "ska", "gaia"]
      .map((key) => ({ key, href: `/${key}`, label: key, ico: "🔭", parent: "currents" })),
    { key: "deepsky",      href: "/deepsky",      label: "Deep Sky",      ico: "🌀" },
    { key: "supernovae",   href: "/supernovae",   label: "Supernovae",    ico: "💥", parent: "deepsky" },
    { key: "blackholes",   href: "/blackholes",   label: "Black holes",   ico: "🕳️", parent: "deepsky" },
    { key: "fast-radio-bursts", href: "/fast-radio-bursts", label: "Fast radio bursts", ico: "📡", parent: "deepsky" },
    { key: "gamma-ray-bursts", href: "/gamma-ray-bursts", label: "Gamma-ray bursts", ico: "💫", parent: "deepsky" },
    { key: "magnetars",    href: "/magnetars",    label: "Magnetars",     ico: "🧲", parent: "deepsky" },
    { key: "universe",     href: "/universe",     label: "Our Place",     ico: "🌐" },
    { key: "observatory",  href: "/observatory/", label: "Observatory",   ico: "🔭" },
    { key: "sky",          href: "/sky",          label: "The Sky",       ico: "🌌" },
    { key: "planets",      href: "/planets",      label: "Planets",       ico: "🪐" },
    { key: "moon", href: "/moon", label: "The Moon", ico: "🌙", parent: "planets" },
    { key: "mercury", href: "/mercury", label: "Mercury", ico: "☿️", parent: "planets" },
    { key: "venus", href: "/venus", label: "Venus", ico: "♀️", parent: "planets" },
    { key: "mars", href: "/mars", label: "Mars", ico: "♂️", parent: "planets" },
    { key: "jupiter", href: "/jupiter", label: "Jupiter", ico: "♃", parent: "planets" },
    { key: "saturn", href: "/saturn", label: "Saturn", ico: "♄", parent: "planets" },
    { key: "uranus", href: "/uranus", label: "Uranus", ico: "⛢", parent: "planets" },
    { key: "neptune", href: "/neptune", label: "Neptune", ico: "♆", parent: "planets" },
    { key: "telescope",    href: "/telescope/",   label: "Telescope",     ico: "🛰️" },
    { key: "library",      href: "/library",      label: "Library",       ico: "📚" },
  ];

  /* Owner-only pages. They live in their own directories behind a 404 gate
     (functions/lib/private-gate.js); this just keeps them out of the nav so the
     public site shows no trace of them. The gate sets a JS-readable cookie
     precisely so this check can work — it's concealment, not security. */
  const PRIVATE = ["observatory", "telescope"];
  const unlocked = document.cookie.split(";").some((c) => c.trim() === "astrolab_private=1");
  const visible = (key) => unlocked || !PRIVATE.includes(key);

  // Handles both /missions.html and directory URLs like /observatory/.
  const seg = location.pathname.replace(/\/index\.html$/, "/").split("/").filter(Boolean).pop() || "index";
  const current = seg.toLowerCase().replace(/\.html$/, "");

  const byKey = Object.fromEntries(NAV.map(n => [n.key, n]));
  // A page reached from another (parent) section lights up that section in the nav.
  const here = byKey[current]?.parent || current;
  const linkHtml = (key) => {
    const n = byKey[key];
    if (!n) return "";
    const active = (n.key === here) || (here === "" && n.key === "index");
    const soon = n.soon && !active ? ` <span class="soon">soon</span>` : "";
    return `<a href="${n.href}" class="${active ? "active" : ""}" data-key="${n.key}"><span class="ico" aria-hidden="true">${n.ico}</span>${n.label}${soon}</a>`;
  };
  // Two slim rows, like with like. Row 1: the night sky, seen from the ground;
  // row 2: the Sun and spaceflight. When unlocked, the owner pages get their own
  // short row between them, centered, instead of pushing row 1 into a wrap.
  const ROW1 = ["index", "sky", "planets", "fireballs", "comets", "impacts", "skywatch", "library"];
  const OWNER = PRIVATE.filter(visible);
  const ROW2 = ["spaceweather", "launches", "missions", "currents", "deepsky", "universe"];
  const navLinks = [ROW1, OWNER, ROW2].filter((r) => r.length)
    .map((r) => `<div class="astro-nav-row">${r.map(linkHtml).join("")}</div>`).join("");

  const topbar = document.getElementById("astro-topbar");
  if (topbar) {
    topbar.className = "astro-topbar";
    // First focusable thing on the page, so a keyboard or screen-reader user
    // can jump the two nav rows instead of tabbing ~14 links on every page.
    topbar.innerHTML = `
      <a class="astro-skip" href="#main">Skip to main content</a>
      <div class="wrap">
        <a class="astro-brand" href="/" aria-label="AstroLAB — home">
          <img src="/brand/astrolab-wordmark.svg?v=2026-11-21" alt="AstroLAB" />
        </a>
        <div class="astro-right"><button type="button" class="astro-place" id="astroPlace" title="Your place — tap to change">📍 <span></span></button></div>
        <button class="astro-burger" id="astroBurger" aria-label="Menu" aria-expanded="false">
          <span></span><span></span><span></span>
        </button>
        <nav class="astro-nav" id="astroNav">${navLinks}</nav>
      </div>`;

    const burger = topbar.querySelector("#astroBurger");
    const nav = topbar.querySelector("#astroNav");
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
    setupPlace();
  }

  /* 📍 Your place, from any page. The chip shows the place saved in localStorage
     (astrolab_loc — the one /sky has always saved) and opens a small pop-up
     (assets/place-picker.js, fetched on first use) to change it. Existing
     "Set your place on The Sky" links open the same pop-up instead of leaving
     the page; they stay plain links if the script can't load. */
  function setupPlace() {
    const chip = topbar.querySelector("#astroPlace");
    const show = () => {
      let loc = null;
      try { loc = JSON.parse(localStorage.getItem("astrolab_loc") || "null"); } catch { /* none */ }
      chip.querySelector("span").textContent = loc ? (loc.label || `${Number(loc.lat).toFixed(1)}°, ${Number(loc.lon).toFixed(1)}°`) : "Set place";
      chip.classList.toggle("unset", !loc);
    };
    show();
    addEventListener("storage", (e) => { if (e.key === "astrolab_loc") show(); });   // another tab
    addEventListener("astrolab:place", show);   // /sky's own place box (sky.js)
    let ready;
    const load = () => ready || (ready = new Promise((ok, fail) => {
      const s = Object.assign(document.createElement("script"), { src: "/assets/place-picker.js?v=2026-12-12" });
      s.onload = ok; s.onerror = () => { ready = null; fail(); };
      document.head.append(s);
    }));
    const open = () => load().then(() => window.AstroPlace.open(), () => { location.href = "/sky"; });
    chip.addEventListener("click", open);
    document.addEventListener("click", (e) => {
      const a = e.target.closest?.('a[href="/sky"]');
      if (!a || !/place/i.test(a.textContent) || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      e.preventDefault();
      open();
    });
  }

  /* Site notice set on /admin: one line under the top bar. Asked for at most every
     ten minutes per tab (sessionStorage, no cookie), so a visit costs one request. */
  function setupNotice() {
    if (!topbar) return;
    const show = (n) => {
      if (!n || !n.on || !n.text) return;
      const d = Object.assign(document.createElement("div"), { className: `astro-notice${n.level === "warn" ? " warn" : ""}`, textContent: n.text });
      d.setAttribute("role", "status");
      topbar.after(d);
    };
    try {
      const c = JSON.parse(sessionStorage.getItem("astrolab_notice") || "null");
      if (c && Date.now() - c.at < 6e5) return show(c.n);
    } catch { /* storage off: just ask */ }
    fetch("/api/notice").then((r) => (r.ok ? r.json() : null)).then((n) => {
      try { sessionStorage.setItem("astrolab_notice", JSON.stringify({ at: Date.now(), n })); } catch { /* fine */ }
      show(n);
    }).catch(() => {});
  }
  setupNotice();

  const footer = document.getElementById("astro-footer");
  if (footer) {
    // Feedback opens the pop-up form (assets/feedback.js, loaded only on click). The link is
    // still a real mailto naming the page, so it works if that script can't load. The
    // address is assembled here, like the .mailto spans below, to dodge scrapers.
    const addr = ["hn-station", "protonmail.com"].join("@");
    const page = document.title.split(" — ")[0].replace(/^AstroLAB$/, "Home");
    const mail = `mailto:${addr}?subject=${encodeURIComponent(`AstroLAB feedback: ${page}`)}`
      + `&body=${encodeURIComponent(`Page: ${location.origin}${location.pathname}\n\n`)}`;
    footer.className = "astro-footer";
    footer.innerHTML = `
      <div class="wrap">
        <div class="astro-foot-brand">
          <img src="/brand/astrolab-wordmark.svg?v=2026-11-21" alt="AstroLAB" />
          <span>© ${new Date().getFullYear()} AstroLAB. All rights reserved.<br>
            <small>Space data and imagery © their owners — see <a href="/sources">Data Sources</a>. Feedback: <span class="nowrap">${addr}</span></small></span>
        </div>
        <span class="links">
          <a href="/help">Help &amp; About</a>
          <a href="/sources">Data Sources</a>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href="${mail}" class="astro-foot-feedback">💬 Feedback</a>
        </span>
      </div>`;
    // Fetch the pop-up (~11 KB) once the footer nears the screen, so it is already here by
    // the click: fetching on click cost ~0.5 s on the first open (measured in Firefox).
    // Open only once both the script and its stylesheet have arrived.
    const fbLink = footer.querySelector(".astro-foot-feedback");
    let fbReady;
    const loadFeedback = () => fbReady || (fbReady = Promise.all(["css", "js"].map((ext) => new Promise((ok, fail) => {
      const url = `/assets/feedback.${ext}?v=2026-11-22e`;
      const tag = ext === "css" ? Object.assign(document.createElement("link"), { rel: "stylesheet", href: url })
        : Object.assign(document.createElement("script"), { src: url });
      tag.onload = ok; tag.onerror = fail;
      document.head.append(tag);
    }))));
    const near = new IntersectionObserver((seen) => {
      if (seen.some((s) => s.isIntersecting)) { near.disconnect(); loadFeedback().catch(() => {}); }
    }, { rootMargin: "300px" });
    near.observe(fbLink);
    fbLink.addEventListener("click", (e) => {
      e.preventDefault();
      loadFeedback().then(() => window.AstroFeedback.open(page), () => { location.href = mail; });
    });
  }

  /* Contact addresses are split across data attributes so the plain address
     never appears in the served HTML for naive scrapers to harvest. Assemble
     the real mailto: link at runtime. With JS off the markup still reads as
     "user [at] domain.com", so the address stays reachable by a human. */
  for (const el of document.querySelectorAll(".mailto[data-user][data-domain]")) {
    const addr = `${el.dataset.user}@${el.dataset.domain}`;
    const link = document.createElement("a");
    link.href = `mailto:${addr}`;
    link.textContent = addr;
    el.replaceWith(link);
  }

  /* ── Opt-in global mount-status badge ───────────────────────────────────────
     The mount connection lives in a *local* bridge (http://localhost:8765), so
     it persists no matter which page you're on. To keep mount awareness while
     browsing other tabs, any page can show a small topbar badge — but ONLY if
     the Telescope page recently recorded a reachable bridge (assets/telescope.js
     writes astrolab_bridge_v1). For everyone else this does nothing and never
     touches localhost, so there's no console noise or wasted requests.
     The Telescope page has its own prominent badge, so we skip it there.       */
  function setupBridgeBadge() {
    // Also skipped when locked — the badge links to Telescope and would give it away.
    if (current === "telescope" || !topbar || !unlocked) return;
    let rec;
    try { rec = JSON.parse(localStorage.getItem("astrolab_bridge_v1") || "null"); } catch { rec = null; }
    // Only activate if a bridge was seen in the last 24h (a sliding session window).
    if (!rec || !rec.url || !(Date.now() - rec.ts < 24 * 3600 * 1000)) return;

    const wrap = topbar.querySelector(".astro-right");
    if (!wrap) return;
    const badge = document.createElement("a");
    badge.className = "astro-bridge-badge";
    badge.id = "astroBridgeBadge";
    badge.href = "/telescope/";
    badge.title = "Telescope mount status — click to open the console";
    badge.hidden = true;
    badge.innerHTML = `<span class="abb-dot" aria-hidden="true"></span><span class="abb-text">Mount</span>`;
    wrap.appendChild(badge);

    const show = (state, text, busy) => {
      badge.hidden = false;
      badge.className = "astro-bridge-badge " + state + (busy ? " busy" : "");
      badge.querySelector(".abb-text").textContent = text;
    };

    let fails = 0, poll = null;
    async function probe() {
      try {
        const r = await fetch(rec.url + "/status", { cache: "no-store" });
        if (!r.ok) throw new Error(String(r.status));
        const s = await r.json();
        fails = 0;
        try { localStorage.setItem("astrolab_bridge_v1", JSON.stringify({ url: rec.url, ts: Date.now() })); } catch {}
        if (s.connected === false) show("warn", "Mount off");
        else {
          const sim = s.kind === "simulator";
          const hint = s.slewing ? "Slewing" : s.tracking ? "Tracking" : sim ? "Simulator" : "Connected";
          show(sim && !s.slewing && !s.tracking ? "sim" : "ok", hint, !!s.slewing);
        }
      } catch {
        badge.hidden = true;
        // The bridge is likely just not running now — give up after ~1 min so we
        // aren't probing localhost (and logging connection errors) indefinitely.
        if (++fails >= 6 && poll) { clearInterval(poll); poll = null; }
      }
    }
    probe();
    poll = setInterval(probe, 10000);
  }
  setupBridgeBadge();

  /* Deep links (e.g. from the Library search): /guides#collimation, /missions#voyager-1.
     Opens the <details> the hash names (or the first one inside it), scrolls to it and
     flashes it. Pages that render their list late call AstroShell.openHash() after. */
  function openHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    const el = id && document.getElementById(id);
    if (!el || el.id.startsWith("astro-")) return false;
    const d = el.matches("details") ? el : el.querySelector("details");
    if (d) d.open = true;
    el.scrollIntoView({ block: "start" });
    el.classList.add("hash-flash");
    setTimeout(() => el.classList.remove("hash-flash"), 2400);
    return true;
  }
  window.AstroShell = { openHash };
  addEventListener("hashchange", openHash);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", openHash);
  else openHash();

  /* PWA: link the manifest and register the service worker so Chrome offers
     "Install app". Done here so every page gets it from one place. */
  const mf = document.createElement("link");
  mf.rel = "manifest";
  mf.href = "/manifest.json";
  document.head.appendChild(mf);
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});

  /* The glossary, site-wide (glossary-link.js): glossary terms in About sections and
     pop-ups get a dotted underline that opens their definition. It needs the shared
     pop-up, so that comes too on pages that don't already load it. Same-origin files. */
  // Checked once the whole page is parsed: this shell runs before a page's own script
  // tags exist, so checking now would miss a page that loads them itself (Glossary).
  const addScript = (src) => { const s = document.createElement("script"); s.src = src; s.async = false; document.head.appendChild(s); };
  const addGlossary = () => {
    if (!document.querySelector('script[src*="astro-modal.js"]')) addScript("/assets/astro-modal.js?v=2026-11-20c");
    if (!document.querySelector('script[src*="glossary-link.js"]')) addScript("/assets/glossary-link.js?v=2026-11-20g");
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addGlossary); else addGlossary();

  /* Anonymous usage counters (site-analytics, our own collector — see
     privacy.html). Skipped on owner-only pages so their names never show up
     in the counts, and on any host but the live one so beta and preview visits
     don't pose as real traffic. The script itself stands down on localhost and
     for DNT/GPC. */
  const top = location.pathname.split("/")[1] || "";
  if (!PRIVATE.includes(top) && location.hostname === "astrolaboratory.net") {
    const sa = document.createElement("script");
    sa.defer = true;
    sa.src = "https://analytics.thegnus.net/analytics.js";
    document.head.appendChild(sa);
  }
})();
