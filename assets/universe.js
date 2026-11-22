/* AstroLAB — Our Place in Space (/universe): thirteen stops from the Moon to the edge of
   the observable universe, from data/universe.json. A sticky ruler on a log scale shows
   how far out the stop you're reading is; tapping a notch jumps there. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // "× 390 farther" between stops, rounded to two significant figures.
  function farther(a, b) {
    const x = b / a, p = Math.pow(10, Math.max(0, Math.floor(Math.log10(x)) - 1));
    const n = Math.round(x / p) * p;
    return n >= 1e6 ? `${(n / 1e6).toLocaleString("en-US")} million` : n.toLocaleString("en-US");
  }

  function render(stops) {
    const lo = Math.log10(stops[0].m), hi = Math.log10(stops[stops.length - 1].m);
    const pos = (m) => ((Math.log10(m) - lo) / (hi - lo)) * 100;

    $("#uvStops").innerHTML = stops.map((s, i) => `
      ${i ? `<li class="uv-gap" aria-hidden="true">↓ ${farther(stops[i - 1].m, s.m)}× farther</li>` : ""}
      <li class="uv-stop" id="${esc(s.id)}" data-i="${i}">
        <span class="uv-dot" aria-hidden="true">${esc(s.emoji)}</span>
        <div class="uv-card">
          <h2>${esc(s.name)}</h2>
          <p class="uv-far">${esc(s.far)}</p>
          <ul class="uv-facts">${s.facts.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
          <p class="uv-links">${s.links.map(([label, href]) => `<a class="btn-more" href="${esc(href)}">${esc(label)}</a>`).join("")}</p>
          ${window.Provenance ? Provenance.line(s.checked, "uv-checked") : ""}
        </div>
      </li>`).join("");

    $("#uvTrack").insertAdjacentHTML("beforeend", stops.map((s, i) =>
      `<a class="uv-notch" href="#${esc(s.id)}" style="left:${pos(s.m).toFixed(2)}%" title="${esc(s.name)}" data-i="${i}" aria-label="${esc(s.name)}">${esc(s.emoji)}</a>`).join(""));

    // The ruler sits just under the shared top bar, whose height changes with the screen.
    const fit = () => document.documentElement.style.setProperty("--uv-top", `${document.getElementById("astro-topbar").offsetHeight}px`);
    fit(); addEventListener("resize", fit);

    // The stop nearest the top third of the screen is "where you are".
    const cards = [...document.querySelectorAll(".uv-stop")];
    const show = (i) => {
      const s = stops[i];
      $("#uvNow").innerHTML = `${esc(s.emoji)} <b>${esc(s.name)}</b> <span>${esc(s.far.split(" — ")[0])}</span>`;
      $("#uvMarker").style.left = `${pos(s.m)}%`;
      document.querySelectorAll(".uv-notch").forEach((n) => n.classList.toggle("is-on", Number(n.dataset.i) === i));
    };
    const seen = new Set();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }
      const top = cards.filter((c) => seen.has(c)).sort((a, b) => a.offsetTop - b.offsetTop)[0];
      if (top) show(Number(top.dataset.i));
    }, { rootMargin: "-30% 0px -50% 0px" });
    cards.forEach((c) => io.observe(c));
    show(0);

    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }

  fetch("/data/universe.json").then((r) => r.json()).then((d) => render(d.stops))
    .catch(() => { $("#uvStops").innerHTML = `<li class="tm-state">Couldn't load the journey — try reloading.</li>`; });
})();
