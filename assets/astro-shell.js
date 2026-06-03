/* AstroLAB shared shell — injects the topbar + footer on every page so
   navigation lives in one place. No build step, no dependencies. */
(() => {
  "use strict";

  const NAV = [
    { key: "index",       href: "index.html",       label: "Home",        ico: "🏠" },
    { key: "spaceweather",href: "spaceweather.html",label: "Space Weather", ico: "☀️" },
    { key: "impacts",     href: "impacts.html",     label: "Impacts",     ico: "☄️" },
    { key: "sky",         href: "sky.html",         label: "The Sky",     ico: "🌌" },
    { key: "observatory", href: "observatory.html", label: "Observatory", ico: "🔭" },
    { key: "telescope",   href: "telescope.html",   label: "Telescope",   ico: "🛰️" },
    { key: "currents",    href: "currents.html",    label: "Currents",    ico: "🌊" },
    { key: "missions",    href: "missions.html",    label: "Missions",    ico: "🚀" },
    { key: "library",     href: "library.html",     label: "Library",     ico: "📚" },
  ];

  const file = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const current = file === "" ? "index" : file.replace(/\.html$/, "");

  const navLinks = NAV.map(n => {
    const active = (n.key === current) || (current === "" && n.key === "index");
    const soon = n.soon && !active ? ` <span class="soon">soon</span>` : "";
    return `<a href="${n.href}" class="${active ? "active" : ""}" data-key="${n.key}">
      <span class="ico" aria-hidden="true">${n.ico}</span>${n.label}${soon}</a>`;
  }).join("");

  const topbar = document.getElementById("astro-topbar");
  if (topbar) {
    topbar.className = "astro-topbar";
    topbar.innerHTML = `
      <div class="wrap">
        <a class="astro-brand" href="index.html" aria-label="AstroLAB home">
          <span class="dot" aria-hidden="true"></span><span>Astro<b>LAB</b></span>
        </a>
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
  }

  const footer = document.getElementById("astro-footer");
  if (footer) {
    footer.className = "astro-footer";
    footer.innerHTML = `
      <div class="wrap">
        <span>© ${new Date().getFullYear()} AstroLAB — a personal observatory & sky guide</span>
        <span class="links">
          <a href="help.html">Help &amp; About</a>
          <a href="sources.html">Data Sources</a>
          <a href="privacy.html">Privacy</a>
          <a href="terms.html">Terms</a>
        </span>
      </div>`;
  }
})();
