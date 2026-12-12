/* "Your place" pop-up — set the observing location from any page.
   Loaded on demand by astro-shell.js when the top bar's 📍 chip (or any
   "set your place" link to /sky) is clicked. Saves the same record /sky does
   (localStorage astrolab_loc = { lat, lon, label, timezone }), then reloads the
   page, because every page reads that record once as it loads.
   Only Open-Meteo is asked, with a typed name or coordinates rounded to ~1 km —
   the same destination and rounding as the sky chart (see privacy.html). */
(() => {
  "use strict";
  const KEY = "astrolab_loc";
  const coarse = (x) => Math.round(Number(x) * 100) / 100;
  let dlg;

  const el = (tag, attrs = {}, text = "") => {
    const n = Object.assign(document.createElement(tag), attrs);
    if (text) n.textContent = text;
    return n;
  };
  const getJson = async (url) => { const r = await fetch(url, { cache: "no-store" }); if (!r.ok) throw new Error(r.status); return r.json(); };

  const save = (place) => {
    try { localStorage.setItem(KEY, JSON.stringify(place)); } catch { /* private mode */ }
    location.reload();
  };

  // A GPS fix or typed "lat, lon" has no zone yet: ask Open-Meteo's forecast for it.
  // (Open-Meteo has no reverse lookup — /v1/reverse is a 404 — so it is named by its numbers.)
  async function fromCoords(lat, lon) {
    const fc = await getJson(`https://api.open-meteo.com/v1/forecast?latitude=${coarse(lat)}&longitude=${coarse(lon)}&current=temperature_2m&timezone=auto`).catch(() => null);
    const timezone = fc?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    save({ lat, lon, label: `My location (${lat.toFixed(2)}, ${lon.toFixed(2)})`, timezone });
  }

  function build() {
    dlg = el("dialog", { className: "place-dialog" });
    dlg.setAttribute("aria-labelledby", "placeTitle");
    const head = el("div", { className: "place-head" });
    head.append(el("h2", { id: "placeTitle" }, "📍 Your place"));
    const x = el("button", { type: "button", className: "place-x" }, "✕");
    x.setAttribute("aria-label", "Close");
    x.addEventListener("click", () => dlg.close());
    head.append(x);

    const now = el("p", { className: "place-now" });
    const form = el("form", { className: "place-form" });
    const input = el("input", { type: "text", placeholder: "Town, or lat, lon", autocomplete: "off" });
    input.setAttribute("aria-label", "Town, or latitude and longitude");
    form.append(input, el("button", { type: "submit", className: "place-btn" }, "Search"));
    const gps = el("button", { type: "button", className: "place-btn place-gps" }, "📍 Use my location");
    const status = el("p", { className: "place-status" });
    status.setAttribute("role", "status");
    const list = el("div", { className: "place-list" });
    dlg.append(head, now, form, gps, status, list,
      el("p", { className: "place-note" }, "Kept on this device only. Used for rise and set times, darkness and clouds on every page."));

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const q = input.value.trim();
      list.replaceChildren();
      if (!q) return;
      const m = q.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
      if (m && Math.abs(m[1]) <= 90 && Math.abs(m[2]) <= 180) { status.textContent = "Saving…"; return fromCoords(Number(m[1]), Number(m[2])); }
      status.textContent = "Searching…";
      try {
        const j = await getJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en&format=json`);
        const rows = (j.results || []).filter((r) => Number.isFinite(r.latitude) && Number.isFinite(r.longitude));
        status.textContent = rows.length ? "Pick one:" : "No match — try a bigger town nearby, or type lat, lon.";
        for (const r of rows) {
          const label = [r.name, r.admin1 || r.country_code].filter(Boolean).join(", ");
          const b = el("button", { type: "button", className: "place-pick" }, [label, r.country].filter(Boolean).join(" · "));
          b.addEventListener("click", () => save({ lat: r.latitude, lon: r.longitude, label, timezone: r.timezone || "UTC" }));
          list.append(b);
        }
      } catch { status.textContent = "Lookup failed — check your connection and try again."; }
    });

    gps.addEventListener("click", () => {
      if (!navigator.geolocation) { status.textContent = "This browser can't share its location — search instead."; return; }
      status.textContent = "Asking your browser…";
      navigator.geolocation.getCurrentPosition(
        (p) => { status.textContent = "Saving…"; fromCoords(p.coords.latitude, p.coords.longitude); },
        () => { status.textContent = "Location was blocked — search for your town instead."; },
        { timeout: 15000, maximumAge: 600000 });
    });

    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });   // tap the backdrop to close
    document.body.append(dlg);
    return { now, input, status, list };
  }

  let parts;
  function open() {
    parts ||= build();
    let cur = null;
    try { cur = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { /* none */ }
    parts.now.textContent = cur ? `Now: ${cur.label || `${Number(cur.lat).toFixed(2)}, ${Number(cur.lon).toFixed(2)}`}` : "No place set yet.";
    parts.status.textContent = "";
    parts.list.replaceChildren();
    dlg.showModal();
    parts.input.focus();
  }

  window.AstroPlace = { open };
})();
