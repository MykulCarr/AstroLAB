/* ============================================================
   AstroLAB — The Sky page
   Ported from the legacy AstroLab sky map. Self-contained:
   location is handled locally (localStorage + Open-Meteo),
   no dependency on the old window.App framework.
   ============================================================ */
(() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const LOC_KEY = "astrolab_loc"; // { lat, lon, label, timezone }
  const SKY_VISIBILITY_TTL_MS = 10 * 60 * 1000;

  let userLat = null, userLon = null, userLocation = "Not set";
  let userTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

  const skyVisibilityCache = { key: "", fetchedAt: 0, data: null, inflight: null };

  // ---- location persistence ----
  const loadSavedLoc = () => {
    try { return JSON.parse(localStorage.getItem(LOC_KEY) || "null"); } catch { return null; }
  };
  const saveLoc = (loc) => {
    try { localStorage.setItem(LOC_KEY, JSON.stringify(loc)); } catch {}
    dispatchEvent(new Event("astrolab:place"));   // the top bar's 📍 chip (astro-shell.js)
  };

  // ---- utilities ----
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const escapeHtml = (str) => { const d = document.createElement("div"); d.textContent = str; return d.innerHTML; };

  function formatTimezoneDisplay(tz) {
    const zone = String(tz || "UTC");
    const city = zone.includes("/") ? zone.split("/").pop().replace(/_/g, " ") : zone;
    let abbr = zone, offsetText = "UTC";
    try {
      const now = new Date();
      const shortName = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "short" })
        .formatToParts(now).find((p) => p.type === "timeZoneName")?.value || "";
      if (shortName) abbr = shortName;
      const rawOffset = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "shortOffset" })
        .formatToParts(now).find((p) => p.type === "timeZoneName")?.value || "";
      const match = rawOffset.match(/^GMT([+-])(\d{1,2})(?::(\d{2}))?$/);
      if (match) {
        const sign = match[1] === "-" ? "+" : "-";
        const mins = match[3] || "00";
        offsetText = mins === "00" ? `UTC ${sign}${match[2]}` : `UTC ${sign}${match[2]}:${mins}`;
      } else {
        offsetText = rawOffset.replace("GMT", "UTC ") || "UTC";
      }
    } catch { offsetText = "UTC"; }
    return `${abbr} ${city} (${offsetText})`;
  }

  // ============================================================
  // The chart's moment + the readouts under it
  // ============================================================
  // The time box shows a clock in the LOCATION's zone (see sky-astro.js), so it
  // is always read back through that zone — never with new Date(box.value),
  // which would use the device's zone and show the wrong sky.
  const chartDate = () => SkyAstro.fromZonedInput($("#time")?.value, userTz) || new Date();
  const hasLocation = () => Number.isFinite(userLat) && Number.isFinite(userLon);
  // ~1 km is plenty for a weather or place lookup, and tells the provider less.
  const coarse = (x) => Math.round(Number(x) * 100) / 100;

  function applySkyDateFromInput() {
    if (!window.Celestial) return;
    Celestial.date(chartDate());
    Celestial.redraw();
  }

  // [RA°, Dec°] of the Sun or Moon from d3-celestial's own ephemeris.
  const bodyPos = (id, date) => {
    try { const p = window.Celestial && Celestial.getPlanet(id, date)?.ephemeris?.pos; return p ? [p[0], p[1]] : null; } catch { return null; }
  };

  // Hourly cloud cover for the coming days (plus yesterday), so the readout can
  // match whatever hour the chart is set to — not just "now".
  async function fetchClouds(lat, lon) {
    const key = `${coarse(lat)},${coarse(lon)}`;
    if (skyVisibilityCache.data && skyVisibilityCache.key === key && Date.now() - skyVisibilityCache.fetchedAt < SKY_VISIBILITY_TTL_MS) return skyVisibilityCache.data;
    if (skyVisibilityCache.inflight && skyVisibilityCache.key === key) return skyVisibilityCache.inflight;
    skyVisibilityCache.key = key;
    skyVisibilityCache.inflight = (async () => {
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${coarse(lat)}&longitude=${coarse(lon)}&hourly=cloud_cover&timezone=GMT&past_days=1&forecast_days=16`, { cache: "no-store" });
      if (!res.ok) throw new Error("cloud forecast failed");
      const j = await res.json();
      const hours = (j?.hourly?.time || []).map((t, i) => [Date.parse(`${t}:00Z`), Number(j.hourly.cloud_cover[i])]);
      skyVisibilityCache.data = hours;
      skyVisibilityCache.fetchedAt = Date.now();
      return hours;
    })();
    try { return await skyVisibilityCache.inflight; } finally { skyVisibilityCache.inflight = null; }
  }

  async function cloudsAt(date) {
    if (!hasLocation()) return null;
    try {
      const hours = await fetchClouds(userLat, userLon);
      const hit = hours.find(([t]) => Math.abs(t - date.getTime()) <= 30 * 60e3);
      return hit && Number.isFinite(hit[1]) ? clamp(hit[1], 0, 100) : undefined;   // undefined = outside the forecast
    } catch { return null; }
  }

  const fmtChartTime = (d) => new Intl.DateTimeFormat("en-GB", { timeZone: userTz, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(d);

  async function updateSkyPills() {
    if (!$("#time")?.value) return;
    const date = chartDate();
    $("#loadTime").textContent = fmtChartTime(date);
    const lat = hasLocation() ? userLat : 40, lon = hasLocation() ? userLon : -98;
    const sun = bodyPos("sol", date), moon = bodyPos("lun", date);

    // Moon: real phase from the Sun–Moon angle, and whether it's in the sky.
    if (sun && moon) {
      const ph = SkyAstro.moonPhase(sun, moon);
      const up = SkyAstro.altitude(moon[0], moon[1], lat, lon, date) > 0;
      $("#moonPill").textContent = `${ph.emoji} ${ph.name} · ${Math.round(ph.illum * 100)}% lit · ${up ? "up" : "below horizon"}`;
    } else $("#moonPill").textContent = "🌙 Moon: —";

    // Darkness from the Sun's altitude — and say so plainly when stars can't be seen.
    const dark = sun ? SkyAstro.darkness(SkyAstro.altitude(sun[0], sun[1], lat, lon, date)) : null;
    $("#darkPill").textContent = dark ? `${dark.emoji} ${dark.label}` : "🌗 Darkness: —";
    const note = $("#skyNotice");
    if (note) {
      const msgs = [];
      if (!hasLocation()) msgs.push("Showing the sky from the middle of the USA. Set your location above for your own sky.");
      if (dark?.key === "day") msgs.push("The Sun is up at this time, so these stars can't actually be seen. Slide the hour into the night to plan a look.");
      note.textContent = msgs.join(" ");
      note.hidden = !msgs.length;
    }

    if (window.SkyInfo) { SkyInfo.markUp($("#skyTargets")); SkyInfo.refresh(); }
    if (window.SkyJump) SkyJump.refresh();
    renderTonight();

    const c = await cloudsAt(date);
    $("#cloudPill").textContent = c === null ? "☁️ Clouds: —"
      : c === undefined ? "☁️ Clouds: no forecast that far"
      : `☁️ Clouds ${Math.round(c)}% at ${new Intl.DateTimeFormat("en-GB", { timeZone: userTz, hour: "2-digit", minute: "2-digit" }).format(date)}`;
  }

  // Set the chart to a moment (used by the Tonight list).
  function setChartDate(d) {
    $("#time").value = SkyAstro.toZonedInput(d, userTz);
    $("#hourSlider").value = Number($("#time").value.slice(11, 13));
    applySkyDateFromInput();
    updateSkyPills();
  }

  // Tonight is a whole-night calculation, so wait until the slider settles.
  let tonightTimer = null;
  const renderTonight = () => { clearTimeout(tonightTimer); tonightTimer = setTimeout(() => window.SkyTonight && SkyTonight.render(), 400); };

  // Changing place can change the zone. Keep the same moment and rewrite the
  // box in the new zone's clock, so the sky doesn't jump.
  function setTz(tz) {
    if (!tz || tz === userTz) return;
    const keep = chartDate();
    userTz = tz;
    $("#time").value = SkyAstro.toZonedInput(keep, userTz);
    $("#hourSlider").value = Number($("#time").value.slice(11, 13));
    $("#tzDisplay").textContent = formatTimezoneDisplay(userTz);
  }

  // ============================================================
  // More resources (outside links). What's up tonight is computed beside the
  // chart by sky-tonight.js; the fixed "Tonight's Highlights" links are gone.
  // ============================================================
  function loadHighlightsResources() {
    const resources = [
      { title: "🌍 In-The-Sky", subtitle: "Sky events", url: "https://in-the-sky.org/" },
      { title: "🔭 Heavens-Above", subtitle: "Satellites", url: "https://www.heavens-above.com/" },
      { title: "📡 Sky & Telescope", subtitle: "News & guides", url: "https://www.skyandtelescope.org/" },
      { title: "🪐 NASA APOD", subtitle: "Daily picture", url: "https://apod.nasa.gov/" },
      { title: "📚 Stellarium", subtitle: "Planetarium", url: "https://stellarium.org/" },
      { title: "☀️ Space Weather", subtitle: "Auroras & solar", url: "https://spaceweather.com/" },
      { title: "🌎 EarthSky", subtitle: "Tonight's sky", url: "https://earthsky.org/tonight" },
      { title: "🌟 ClearDarkSky", subtitle: "Viewing forecast", url: "https://www.cleardarksky.com/" },
      { title: "🛰️ N2YO", subtitle: "Live satellites", url: "https://www.n2yo.com/" }
    ];
    const mount = $("#astroResourcesGrid");
    if (!mount) return;
    // Real links, so they work from the keyboard and can be opened in a new tab.
    mount.innerHTML = resources.map((item) => `
      <a class="astrolab-item sky-res" href="${escapeHtml(item.url)}" target="_blank" rel="noopener">
        <span class="t">${item.title}</span>
        <span class="s">${item.subtitle}</span>
      </a>`).join("");
  }

  // ============================================================
  // Time controls
  // ============================================================
  function initTimeControls() {
    const t = $("#time");
    const slider = $("#hourSlider");
    // Both the box and the slider speak the location's clock (userTz).
    const setTimeValue = (d) => {
      t.value = SkyAstro.toZonedInput(d, userTz);
      slider.value = Number(t.value.slice(11, 13));
    };
    setTimeValue(new Date());
    $("#tzDisplay").textContent = formatTimezoneDisplay(userTz);

    slider.addEventListener("input", () => {
      t.value = `${t.value.slice(0, 11)}${String(slider.value).padStart(2, "0")}:00`;
      applySkyDateFromInput();
      updateSkyPills();
    });
    $("#now").addEventListener("click", () => {
      setTimeValue(new Date());
      applySkyDateFromInput();
      updateSkyPills();
    });
    t.addEventListener("change", () => {
      slider.value = Number(t.value.slice(11, 13));
      applySkyDateFromInput();
      updateSkyPills();
    });
    t.addEventListener("input", applySkyDateFromInput);
  }

  // ============================================================
  // Geolocation (self-contained)
  // ============================================================
  async function initGeo() {
    const parseCoordsInput = (text) => {
      const m = String(text || "").trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
      if (!m) return null;
      const lat = Number(m[1]), lon = Number(m[2]);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
      if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
      return { lat, lon };
    };

    const findTimezoneForCoords = async (lat, lon) => {
      try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${coarse(lat)}&longitude=${coarse(lon)}&current=temperature_2m&timezone=auto`, { cache: "no-store" });
        if (res.ok) { const j = await res.json(); if (j?.timezone) return j.timezone; }
      } catch {}
      return userTz || "UTC";
    };

    const reverseLabelForCoords = async (lat, lon) => {
      try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/reverse?latitude=${coarse(lat)}&longitude=${coarse(lon)}&language=en&format=json`, { cache: "no-store" });
        if (!res.ok) return "";
        const j = await res.json();
        const row = Array.isArray(j?.results) ? j.results[0] : null;
        if (!row) return "";
        return [String(row.name || "").trim(), String(row.admin1 || "").trim()].filter(Boolean).join(", ");
      } catch { return ""; }
    };

    const geocodePlaceText = async (query) => {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`, { cache: "no-store" });
      if (!res.ok) throw new Error("Location lookup failed");
      const j = await res.json();
      const row = Array.isArray(j?.results) ? j.results[0] : null;
      if (!row) return null;
      const lat = Number(row.latitude), lon = Number(row.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
      const label = [String(row.name || "").trim(), String(row.admin1 || "").trim() || String(row.country_code || "").trim()].filter(Boolean).join(", ");
      return { lat, lon, label: label || `${lat.toFixed(4)}, ${lon.toFixed(4)}`, timezone: String(row.timezone || "").trim() };
    };

    const persistManualLocation = (lat, lon, label, timezone) => {
      saveLoc({ lat, lon, label, timezone: timezone || userTz || "UTC" });
    };

    const applyLocationToUi = (lat, lon, label) => {
      userLat = Number(lat);
      userLon = Number(lon);
      userLocation = String(label || `${userLat.toFixed(4)}, ${userLon.toFixed(4)}`);
      $("#loc").value = userLocation;
      if (window.Celestial) {
        if (typeof Celestial.location === "function") Celestial.location([userLat, userLon]);
        else if (typeof Celestial.apply === "function") Celestial.apply({ location: [userLat, userLon] });
        if (typeof Celestial.redraw === "function") Celestial.redraw();
      }
      updateSkyPills();
    };

    const applyManualLocationInput = async () => {
      const locInput = $("#loc");
      if (!locInput) return;
      const raw = String(locInput.value || "").trim();
      if (!raw) return;
      const priorValue = userLocation;
      locInput.disabled = true;
      try {
        const coords = parseCoordsInput(raw);
        if (coords) {
          const label = (await reverseLabelForCoords(coords.lat, coords.lon)) || `${coords.lat.toFixed(4)}, ${coords.lon.toFixed(4)}`;
          setTz(await findTimezoneForCoords(coords.lat, coords.lon));
          applyLocationToUi(coords.lat, coords.lon, label);
          persistManualLocation(coords.lat, coords.lon, label, userTz);
          return;
        }
        const resolved = await geocodePlaceText(raw);
        if (!resolved) throw new Error("No match");
        setTz(resolved.timezone || (await findTimezoneForCoords(resolved.lat, resolved.lon)));
        applyLocationToUi(resolved.lat, resolved.lon, resolved.label);
        persistManualLocation(resolved.lat, resolved.lon, resolved.label, userTz);
      } catch {
        locInput.value = priorValue;
      } finally {
        locInput.disabled = false;
      }
    };

    // Restore previously saved location
    const saved = loadSavedLoc();
    if (saved && Number.isFinite(Number(saved.lat)) && Number.isFinite(Number(saved.lon))) {
      if (saved.timezone) setTz(saved.timezone);
      applyLocationToUi(saved.lat, saved.lon, saved.label);
    }

    const locInput = $("#loc");
    if (locInput) {
      locInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); applyManualLocationInput(); } });
      locInput.addEventListener("change", applyManualLocationInput);
    }

    $("#useGeo").addEventListener("click", () => {
      if (!navigator.geolocation) return;
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          const label = (await reverseLabelForCoords(latitude, longitude)) || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
          setTz(await findTimezoneForCoords(latitude, longitude));
          applyLocationToUi(latitude, longitude, label);
          persistManualLocation(latitude, longitude, label, userTz);
        },
        () => {}
      );
    });
  }

  // ============================================================
  // Sky chart (D3-Celestial)
  // ============================================================
  function initSkyChart() {
    if (!window.Celestial) {
      const m = $("#loadTime"); if (m) m.textContent = "Celestial library not loaded";
      return;
    }
    // Zenith-centred local "all-sky" dome: you're looking straight up, the horizon is the
    // circle around the edge, N/E/S/W run around it. follow:"zenith" keeps the zenith in the
    // centre as time/location change; you can still drag to look anywhere on the sphere
    // (incl. below the horizon) and snap back with Home.
    const geopos = (Number.isFinite(userLat) && Number.isFinite(userLon)) ? [userLat, userLon] : [40, -98];
    Celestial.display({
      container: "celestial-map",
      datapath: "/assets/vendor/d3-celestial-0.7.35/data/",
      width: 0,
      projection: "stereographic",
      transform: "horizontal",
      follow: "zenith",
      location: true,
      geopos: geopos,
      interactive: true,
      adaptable: true,
      stars: { show: true, limit: 6, size: 7, data: "stars.6.json" },
      dsos: { show: true, limit: 6, names: true, data: "dsos.bright.json" },
      constellations: { names: true, lines: true },
      mw: { show: true },
      // Label every solar-system body so the Sun (and planets) are unmistakable.
      planets: {
        show: true,
        names: true,
        nameStyle: { fill: "#ffe08a", font: "bold 13px 'Helvetica Neue', Arial, sans-serif", align: "left", baseline: "middle" }
      },
      // Bright amber horizon ring (the dome's edge) with shaded ground below it.
      horizon: { show: true, stroke: "#ff9d2f", width: 3, fill: "#0a0f1a", opacity: 0.55 },
      daylight: { show: false },
      controls: false,
      form: false
    });

    if (Number.isFinite(userLat) && Number.isFinite(userLon)) {
      if (typeof Celestial.location === "function") Celestial.location([userLat, userLon]);
      else if (typeof Celestial.apply === "function") Celestial.apply({ location: [userLat, userLon] });
      if (typeof Celestial.redraw === "function") Celestial.redraw();
    }

    applySkyDateFromInput();
    updateSkyPills();
    // d3-celestial loads its planet data after display(), so the first readout
    // can land before the Sun and Moon exist. Retry briefly until they do.
    (function waitForEphemeris(tries) {
      if (bodyPos("sol", chartDate())) { updateSkyPills(); return; }
      if (tries > 0) setTimeout(() => waitForEphemeris(tries - 1), 300);
    })(20);

    // ── Target catalogue: single source of truth for BOTH the side panels and the search.
    // lon = J2000 right ascension (degrees), lat = declination (degrees). Planets use a live
    // ephemeris id instead of fixed coords. To grow the catalogue, just add rows here.
    const SKY_TARGETS = [
      // Solar System
      { cat: "Solar System", label: "☀️ Sun", planetId: "sol", zoomFactor: 2, aliases: ["sol", "solar"] },
      { cat: "Solar System", label: "🌙 Moon", planetId: "lun", zoomFactor: 3, aliases: ["luna"] },
      { cat: "Solar System", label: "☿ Mercury", planetId: "mer", zoomFactor: 2.5 },
      { cat: "Solar System", label: "♀ Venus", planetId: "ven", zoomFactor: 2.5, aliases: ["morning star", "evening star"] },
      { cat: "Solar System", label: "♂ Mars", planetId: "mar", zoomFactor: 2.5, aliases: ["red planet"] },
      { cat: "Solar System", label: "♃ Jupiter", planetId: "jup", zoomFactor: 2.5 },
      { cat: "Solar System", label: "♄ Saturn", planetId: "sat", zoomFactor: 2.5, aliases: ["ringed planet"] },
      { cat: "Solar System", label: "♅ Uranus", planetId: "ura", zoomFactor: 2.5 },
      { cat: "Solar System", label: "♆ Neptune", planetId: "nep", zoomFactor: 2.5 },
      { cat: "Solar System", label: "♇ Pluto", planetId: "plu", zoomFactor: 2 },
      // Bright Stars
      { cat: "Bright Stars", label: "Sirius", lon: 101.3, lat: -16.7, zoomFactor: 2, aliases: ["dog star", "brightest star", "alpha canis majoris"] },
      { cat: "Bright Stars", label: "Canopus", lon: 95.99, lat: -52.7, zoomFactor: 2, aliases: ["alpha carinae"] },
      { cat: "Bright Stars", label: "Arcturus", lon: 213.92, lat: 19.18, zoomFactor: 2, aliases: ["alpha bootis"] },
      { cat: "Bright Stars", label: "Vega", lon: 279.23, lat: 38.78, zoomFactor: 2, aliases: ["alpha lyrae"] },
      { cat: "Bright Stars", label: "Capella", lon: 79.17, lat: 46.0, zoomFactor: 2, aliases: ["alpha aurigae"] },
      { cat: "Bright Stars", label: "Rigel", lon: 78.63, lat: -8.2, zoomFactor: 2, aliases: ["beta orionis"] },
      { cat: "Bright Stars", label: "Procyon", lon: 114.83, lat: 5.22, zoomFactor: 2, aliases: ["alpha canis minoris"] },
      { cat: "Bright Stars", label: "Betelgeuse", lon: 88.79, lat: 7.41, zoomFactor: 2, aliases: ["alpha orionis", "red supergiant"] },
      { cat: "Bright Stars", label: "Achernar", lon: 24.43, lat: -57.24, zoomFactor: 2, aliases: ["alpha eridani"] },
      { cat: "Bright Stars", label: "Altair", lon: 297.7, lat: 8.87, zoomFactor: 2, aliases: ["alpha aquilae"] },
      { cat: "Bright Stars", label: "Aldebaran", lon: 68.98, lat: 16.51, zoomFactor: 2, aliases: ["alpha tauri", "eye of taurus"] },
      { cat: "Bright Stars", label: "Antares", lon: 247.35, lat: -26.43, zoomFactor: 2, aliases: ["alpha scorpii", "heart of the scorpion"] },
      { cat: "Bright Stars", label: "Spica", lon: 201.3, lat: -11.16, zoomFactor: 2, aliases: ["alpha virginis"] },
      { cat: "Bright Stars", label: "Pollux", lon: 116.33, lat: 28.03, zoomFactor: 2, aliases: ["beta geminorum"] },
      { cat: "Bright Stars", label: "Fomalhaut", lon: 344.41, lat: -29.62, zoomFactor: 2, aliases: ["alpha piscis austrini"] },
      { cat: "Bright Stars", label: "Deneb", lon: 310.36, lat: 45.28, zoomFactor: 2, aliases: ["alpha cygni"] },
      { cat: "Bright Stars", label: "Regulus", lon: 152.09, lat: 11.97, zoomFactor: 2, aliases: ["alpha leonis"] },
      { cat: "Bright Stars", label: "Castor", lon: 113.65, lat: 31.89, zoomFactor: 2, aliases: ["alpha geminorum"] },
      { cat: "Bright Stars", label: "Polaris", lon: 37.95, lat: 89.26, zoomFactor: 2, aliases: ["north star", "pole star"] },
      // Constellations
      { cat: "Constellations", label: "Orion", lon: 83, lat: 2, zoomFactor: 1.2, aliases: ["the hunter"] },
      { cat: "Constellations", label: "Ursa Major", lon: 165, lat: 56, zoomFactor: 1.1, aliases: ["big dipper", "plough", "great bear"] },
      { cat: "Constellations", label: "Ursa Minor", lon: 230, lat: 77, zoomFactor: 1.1, aliases: ["little dipper"] },
      { cat: "Constellations", label: "Cassiopeia", lon: 15, lat: 62, zoomFactor: 1.2, aliases: ["the queen"] },
      { cat: "Constellations", label: "Cygnus", lon: 308, lat: 42, zoomFactor: 1.2, aliases: ["the swan", "northern cross"] },
      { cat: "Constellations", label: "Lyra", lon: 283, lat: 38, zoomFactor: 1.4, aliases: ["the lyre"] },
      { cat: "Constellations", label: "Leo", lon: 160, lat: 18, zoomFactor: 1.2, aliases: ["the lion"] },
      { cat: "Constellations", label: "Scorpius", lon: 248, lat: -26, zoomFactor: 1.2, aliases: ["the scorpion"] },
      { cat: "Constellations", label: "Sagittarius", lon: 285, lat: -28, zoomFactor: 1.2, aliases: ["the archer", "teapot"] },
      { cat: "Constellations", label: "Taurus", lon: 67, lat: 18, zoomFactor: 1.2, aliases: ["the bull"] },
      { cat: "Constellations", label: "Gemini", lon: 105, lat: 23, zoomFactor: 1.2, aliases: ["the twins"] },
      { cat: "Constellations", label: "Andromeda", lon: 12, lat: 40, zoomFactor: 1.2, aliases: ["chained princess"] },
      { cat: "Constellations", label: "Pegasus", lon: 340, lat: 18, zoomFactor: 1.1, aliases: ["winged horse", "great square"] },
      { cat: "Constellations", label: "Boötes", lon: 218, lat: 30, zoomFactor: 1.2, aliases: ["bootes", "the herdsman"] },
      { cat: "Constellations", label: "Aquila", lon: 295, lat: 3, zoomFactor: 1.2, aliases: ["the eagle"] },
      { cat: "Constellations", label: "Draco", lon: 245, lat: 65, zoomFactor: 1.0, aliases: ["the dragon"] },
      // Galaxies
      { cat: "Galaxies", label: "M31 · Andromeda", lon: 10.68, lat: 41.27, zoomFactor: 2, aliases: ["messier 31", "ngc 224", "great andromeda"] },
      { cat: "Galaxies", label: "M33 · Triangulum", lon: 23.46, lat: 30.66, zoomFactor: 2, aliases: ["messier 33", "ngc 598"] },
      { cat: "Galaxies", label: "M51 · Whirlpool", lon: 202.47, lat: 47.2, zoomFactor: 2.5, aliases: ["messier 51", "ngc 5194"] },
      { cat: "Galaxies", label: "M81 · Bode's", lon: 148.89, lat: 69.07, zoomFactor: 2.5, aliases: ["messier 81", "ngc 3031"] },
      { cat: "Galaxies", label: "M82 · Cigar", lon: 148.97, lat: 69.68, zoomFactor: 2.5, aliases: ["messier 82", "ngc 3034"] },
      { cat: "Galaxies", label: "M101 · Pinwheel", lon: 210.8, lat: 54.35, zoomFactor: 2.5, aliases: ["messier 101", "ngc 5457"] },
      { cat: "Galaxies", label: "M104 · Sombrero", lon: 190.0, lat: -11.62, zoomFactor: 2.5, aliases: ["messier 104", "ngc 4594"] },
      { cat: "Galaxies", label: "M63 · Sunflower", lon: 198.96, lat: 42.03, zoomFactor: 2.5, aliases: ["messier 63", "ngc 5055"] },
      { cat: "Galaxies", label: "M64 · Black Eye", lon: 194.18, lat: 21.68, zoomFactor: 2.5, aliases: ["messier 64", "ngc 4826"] },
      { cat: "Galaxies", label: "M94", lon: 192.72, lat: 41.12, zoomFactor: 2.5, aliases: ["messier 94", "ngc 4736"] },
      { cat: "Galaxies", label: "M106", lon: 184.74, lat: 47.3, zoomFactor: 2.5, aliases: ["messier 106", "ngc 4258"] },
      { cat: "Galaxies", label: "Centaurus A", lon: 201.36, lat: -43.02, zoomFactor: 2.5, aliases: ["ngc 5128"] },
      { cat: "Galaxies", label: "Sculptor Galaxy", lon: 11.89, lat: -25.29, zoomFactor: 2.5, aliases: ["ngc 253", "silver coin"] },
      // Nebulae
      { cat: "Nebulae", label: "M42 · Orion", lon: 83.82, lat: -5.39, zoomFactor: 2.5, aliases: ["messier 42", "orion nebula", "ngc 1976"] },
      { cat: "Nebulae", label: "M8 · Lagoon", lon: 270.92, lat: -24.38, zoomFactor: 2.5, aliases: ["messier 8", "ngc 6523"] },
      { cat: "Nebulae", label: "M20 · Trifid", lon: 270.6, lat: -23.03, zoomFactor: 2.5, aliases: ["messier 20", "ngc 6514"] },
      { cat: "Nebulae", label: "M16 · Eagle", lon: 274.7, lat: -13.78, zoomFactor: 2.5, aliases: ["messier 16", "pillars of creation", "ngc 6611"] },
      { cat: "Nebulae", label: "M17 · Omega", lon: 275.2, lat: -16.17, zoomFactor: 2.5, aliases: ["messier 17", "swan nebula", "ngc 6618"] },
      { cat: "Nebulae", label: "M27 · Dumbbell", lon: 299.9, lat: 22.72, zoomFactor: 2.5, aliases: ["messier 27", "ngc 6853"] },
      { cat: "Nebulae", label: "M57 · Ring", lon: 283.4, lat: 33.03, zoomFactor: 2.5, aliases: ["messier 57", "ngc 6720"] },
      { cat: "Nebulae", label: "M97 · Owl", lon: 168.7, lat: 55.02, zoomFactor: 2.5, aliases: ["messier 97", "ngc 3587"] },
      { cat: "Nebulae", label: "M1 · Crab", lon: 83.63, lat: 22.01, zoomFactor: 2.5, aliases: ["messier 1", "ngc 1952"] },
      { cat: "Nebulae", label: "Horsehead", lon: 85.24, lat: -2.46, zoomFactor: 2.5, aliases: ["ic 434", "barnard 33"] },
      { cat: "Nebulae", label: "Helix", lon: 337.41, lat: -20.84, zoomFactor: 2.5, aliases: ["ngc 7293", "eye of god"] },
      { cat: "Nebulae", label: "North America", lon: 314.75, lat: 44.52, zoomFactor: 2, aliases: ["ngc 7000"] },
      { cat: "Nebulae", label: "Veil", lon: 311.5, lat: 30.7, zoomFactor: 2, aliases: ["ngc 6960", "cygnus loop"] },
      { cat: "Nebulae", label: "Rosette", lon: 97.95, lat: 4.95, zoomFactor: 2.5, aliases: ["ngc 2237"] },
      { cat: "Nebulae", label: "California", lon: 60.0, lat: 36.42, zoomFactor: 2, aliases: ["ngc 1499"] },
      { cat: "Nebulae", label: "Carina", lon: 161.27, lat: -59.87, zoomFactor: 2, aliases: ["ngc 3372", "eta carinae"] },
      // Star Clusters
      { cat: "Star Clusters", label: "M45 · Pleiades", lon: 56.75, lat: 24.12, zoomFactor: 2, aliases: ["messier 45", "seven sisters"] },
      { cat: "Star Clusters", label: "M44 · Beehive", lon: 130.1, lat: 19.67, zoomFactor: 2, aliases: ["messier 44", "praesepe", "ngc 2632"] },
      { cat: "Star Clusters", label: "M13 · Hercules", lon: 250.42, lat: 36.46, zoomFactor: 2.5, aliases: ["messier 13", "great globular", "ngc 6205"] },
      { cat: "Star Clusters", label: "M3", lon: 205.55, lat: 28.38, zoomFactor: 2.5, aliases: ["messier 3", "ngc 5272"] },
      { cat: "Star Clusters", label: "M5", lon: 229.64, lat: 2.08, zoomFactor: 2.5, aliases: ["messier 5", "ngc 5904"] },
      { cat: "Star Clusters", label: "M15", lon: 322.49, lat: 12.17, zoomFactor: 2.5, aliases: ["messier 15", "ngc 7078"] },
      { cat: "Star Clusters", label: "M22", lon: 279.1, lat: -23.9, zoomFactor: 2.5, aliases: ["messier 22", "ngc 6656"] },
      { cat: "Star Clusters", label: "Double Cluster", lon: 34.74, lat: 57.13, zoomFactor: 2, aliases: ["ngc 869", "ngc 884", "perseus double"] },
      { cat: "Star Clusters", label: "M11 · Wild Duck", lon: 282.77, lat: -6.27, zoomFactor: 2.5, aliases: ["messier 11", "ngc 6705"] },
      { cat: "Star Clusters", label: "M35", lon: 92.27, lat: 24.33, zoomFactor: 2.5, aliases: ["messier 35", "ngc 2168"] },
      { cat: "Star Clusters", label: "M67", lon: 132.83, lat: 11.81, zoomFactor: 2.5, aliases: ["messier 67", "ngc 2682"] },
      { cat: "Star Clusters", label: "Omega Centauri", lon: 201.69, lat: -47.48, zoomFactor: 2.5, aliases: ["ngc 5139"] },
      { cat: "Star Clusters", label: "47 Tucanae", lon: 6.02, lat: -72.08, zoomFactor: 2.5, aliases: ["ngc 104"] }
    ];

    const slugify = (s) => s.toLowerCase().replace(/[^\w]+/g, "-").replace(/(^-|-$)/g, "");
    const skySearchCatalog = SKY_TARGETS.map((t) => ({ id: slugify(t.label), label: t.label, aliases: t.aliases || [], target: t }));

    // The "Jump to" picker (assets/sky-jump.js): category chips, folded by
    // default; constellations come from the chart data with their stars under them.
    if (window.SkyJump) SkyJump.init({
      mount: $("#skyTargets"), targets: SKY_TARGETS,
      fly: (t) => jumpToObject(t, t.label),
      show: (t) => window.SkyInfo && SkyInfo.show(t),
      where: (t) => (window.SkyInfo ? SkyInfo.where(t) : ""),
    });

    // Tap-to-identify + the info card (assets/sky-info.js).
    if (window.SkyInfo) {
      SkyInfo.init({
        targets: SKY_TARGETS,
        chartDate,
        place: () => (hasLocation() ? [userLat, userLon] : [40, -98]),
        tz: () => userTz,
        fly: (t) => jumpToObject(t, t.label),
      });
      SkyInfo.markUp($("#skyTargets"));
    }
    // Full-view observing tools: night vision, time-lapse, layers (assets/sky-tools.js).
    if (window.SkyTools) SkyTools.init({ mount: $("#skyTools"), chartDate, setChartDate });

    if (window.SkyTonight) {
      SkyTonight.init({
        mount: $("#skyTonight"), targets: SKY_TARGETS, chartDate, setChartDate,
        place: () => (hasLocation() ? [userLat, userLon] : [40, -98]),
        tz: () => userTz,
        fly: (t) => jumpToObject(t, t.label),
        show: (t) => window.SkyInfo && SkyInfo.show(t),
      });
      renderTonight();
    }

    // Search also covers all 88 constellations and every named star, once the
    // chart data has been read (assets/sky-catalog.js).
    if (window.SkyCatalog) SkyCatalog.load().then(({ stars, cons }) => {
      const have = new Set(skySearchCatalog.map((x) => x.label.toLowerCase()));
      const add = (t) => { if (!have.has(t.label.toLowerCase())) { have.add(t.label.toLowerCase()); skySearchCatalog.push({ id: slugify(t.label), label: t.label, aliases: t.desig ? [t.desig.toLowerCase()] : [], target: t }); } };
      cons.forEach(add);
      stars.filter((x) => x.named && x.mag <= 6).forEach(add);
    });

    // Every Messier object, now that data/messier.json carries positions: searchable
    // and tappable. The ~30 already in SKY_TARGETS keep their entries; the rest are
    // appended to search and to SkyInfo's tap targets only, so the Jump-to lists
    // (which index SKY_TARGETS) are unchanged.
    fetch("data/messier.json").then((r) => (r.ok ? r.json() : null)).then((d) => {
      const have = new Set(SKY_TARGETS.map((t) => (t.label.match(/^M(\d+)\b/) || [])[1]).filter(Boolean).map(Number));
      const extra = (d?.objects || []).filter((o) => !have.has(o.n) && Number.isFinite(o.ra)).map((o) => ({
        cat: "Messier", label: `M${o.n}${o.name ? " · " + o.name : ""}`, lon: o.ra, lat: o.dec, zoomFactor: 2.5,
        type: o.type, con: o.con, mag: o.mag, aliases: [`messier ${o.n}`, (o.ngc || "").toLowerCase()].filter(Boolean),
      }));
      extra.forEach((t) => skySearchCatalog.push({ id: slugify(t.label), label: t.label, aliases: t.aliases, target: t }));
      if (window.SkyInfo) SkyInfo.addTargets(extra);
    }).catch(() => { /* search simply stays as it was */ });

    const skySearch = $("#skySearch");
    let suggestionsList = null;

    function createSuggestionsDropdown() {
      if (suggestionsList) suggestionsList.remove();
      suggestionsList = document.createElement("div");
      suggestionsList.style.cssText = "position:absolute;top:100%;left:0;right:0;background:rgba(20,25,35,.97);border:2px solid var(--link);border-top:none;border-radius:0 0 8px 8px;max-height:240px;overflow-y:auto;z-index:10;display:none;box-shadow:0 8px 32px rgba(0,0,0,.4);";
      skySearch.parentElement.style.position = "relative";
      skySearch.parentElement.appendChild(suggestionsList);
    }

    function showSuggestions(query) {
      if (!suggestionsList) createSuggestionsDropdown();
      if (!query.trim()) { suggestionsList.style.display = "none"; suggestionsList.innerHTML = ""; return; }
      const lowerQuery = query.toLowerCase().trim();
      const matches = skySearchCatalog.filter(obj =>
        obj.label.toLowerCase().includes(lowerQuery) || obj.id.includes(lowerQuery) || obj.aliases.some(a => a.includes(lowerQuery))
      ).slice(0, 8);
      if (matches.length === 0) {
        suggestionsList.innerHTML = '<div style="padding:12px;color:var(--muted);font-size:12px;">No objects found</div>';
        suggestionsList.style.display = "block";
        return;
      }
      suggestionsList.innerHTML = matches.map((obj, idx) =>
        `<div data-idx="${idx}" style="padding:10px 12px;border-bottom:1px solid var(--border);cursor:pointer;">${obj.label}</div>`
      ).join("");
      suggestionsList.style.display = "block";
      suggestionsList.querySelectorAll("[data-idx]").forEach((el) => {
        el.addEventListener("click", () => {
          const selected = matches[parseInt(el.dataset.idx)];
          skySearch.value = selected.label.replace(/^[^\w\s]+ /, "");
          hideSuggestions();
          jumpToObject(selected.target, selected.label);
          if (window.SkyInfo) SkyInfo.show(selected.target);
        });
      });
    }

    function hideSuggestions() {
      if (suggestionsList) { suggestionsList.style.display = "none"; suggestionsList.innerHTML = ""; }
    }

    // animate's "zoom" param is a RELATIVE factor — it runs the same internal
    // function zoomBy() does — not an absolute level. Multiplying the current
    // zoom by the target's factor therefore compounded: sitting at 2.0x, M31's
    // 2.5 asked for 5, was applied as another ×5, and hit the 8x ceiling, so a
    // few jumps in a row pinned the map at maximum magnification. Zeroing the
    // zoom first makes the factor absolute, so a target always arrives at the
    // same magnification however you got there.
    //
    // Order and durations are d3-celestial's own sequence for constellation
    // jumps: reset, centre, zoom, every step duration 0. Centre in the middle
    // means the map pans at 1x and only zooms once it arrives, which reads far
    // better than zooming into the sky you're leaving. duration only *delays*
    // the next step — it can't shorten the underlying transition — so 0 lets
    // the steps chain as soon as each finishes. The whole flight takes ~5s.
    // Framing: how far to zoom so the target is as close as possible while its
    // neighbours stay in view to find it by. The chart is stereographic: at
    // zoom z the view's edge is 2·atan(1/z) from the centre (zoom 1 = horizon
    // to horizon), so to show `half` degrees either side, z = 1 / tan(half/2).
    //   • a constellation fills the view with a small margin — its centre and
    //     radius are measured from its stick figure (sky-catalog.js);
    //   • anything else — star, planet, Moon, galaxy, cluster — gets a field
    //     about 30° across: the object centred, a few bright neighbours round it.
    const POINT_HALF_FIELD = 15;
    const zoomForHalf = (half) => Math.max(1, Math.min(9, 1 / Math.tan((half / 2) * Math.PI / 180)));
    let catalogCons = [];
    if (window.SkyCatalog) SkyCatalog.load().then((d) => { catalogCons = d.cons; });
    function framing(target) {
      let t = target;
      if (t.cat === "Constellations" && !t.size) {
        const name = t.label.toLowerCase();
        t = catalogCons.find((c) => c.label.toLowerCase() === name) || t;
      }
      // A constellation: its measured radius plus a quarter, and never tighter
      // than a single object gets, so even tiny Crux keeps its surroundings.
      if (t.radius) return { center: [t.lon, t.lat], zoom: zoomForHalf(Math.min(80, Math.max(POINT_HALF_FIELD, t.radius * 1.25 + 2))) };
      return { center: t.lon != null && t.lat != null ? [t.lon, t.lat] : null, zoom: zoomForHalf(POINT_HALF_FIELD) };
    }

    function jumpToObject(target) {
      if (!target || !window.Celestial) return;
      try {
        const frame = framing(target);
        const safeCenter = frame.center ? [frame.center[0], frame.center[1], 0] : null;
        const currentZoom = Celestial.zoomBy();
        const baseZoom = Number.isFinite(currentZoom) && currentZoom > 0 ? currentZoom : 1;
        const zoomFactor = frame.zoom;
        const flyTo = (center) => Celestial.animate([
          { param: "zoom", value: 1 / baseZoom, duration: 0 },
          { param: "center", value: center, duration: 0 },
          { param: "zoom", value: Math.min(zoomFactor, 10), duration: 0 },
        ], false);
        if (target.planetId) {
          const planet = Celestial.getPlanet(target.planetId, chartDate());
          if (planet?.ephemeris?.pos) {
            const center = planet.ephemeris.pos;
            flyTo(center.length === 2 ? [center[0], center[1], 0] : center);
          }
        } else if (safeCenter) {
          flyTo(safeCenter);
        }
      } catch (err) { console.error("Jump error:", err); }
    }

    if (skySearch) {
      skySearch.addEventListener("input", (e) => showSuggestions(e.target.value));
      skySearch.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          const query = skySearch.value.toLowerCase().trim();
          const match = skySearchCatalog.find(obj => obj.id === query || obj.label.toLowerCase().includes(query));
          if (match) { jumpToObject(match.target, match.label); hideSuggestions(); if (window.SkyInfo) SkyInfo.show(match.target); }
        }
      });
      skySearch.addEventListener("blur", () => setTimeout(hideSuggestions, 150));
    }

    // Zoom slider — d3-celestial only exposes RELATIVE zoom (zoomBy(factor)). The old code
    // called Celestial.apply({zoom}), which isn't a real config key, so nothing happened.
    // Convert the slider's absolute target into a relative factor off the current zoom.
    const zoomSlider = $("#zoomSlider");
    const zoomLabel = $("#zoomLabel");
    let isSliderDragging = false;
    const setMapZoom = (target) => {
      if (!window.Celestial || typeof Celestial.zoomBy !== "function") return;
      if (!Number.isFinite(target) || target <= 0) return;
      const cur = Celestial.zoomBy();
      if (!Number.isFinite(cur) || cur <= 0) return;
      if (Math.abs(target - cur) < 0.001) return;
      Celestial.zoomBy(target / cur);
    };
    if (zoomSlider) {
      zoomSlider.addEventListener("pointerdown", () => { isSliderDragging = true; });
      window.addEventListener("pointerup", () => { isSliderDragging = false; });
      const handleZoomInput = (e) => {
        const zoomValue = parseFloat(e.target.value);
        zoomLabel.textContent = zoomValue.toFixed(1) + "x";
        setMapZoom(zoomValue);
      };
      zoomSlider.addEventListener("input", handleZoomInput);
      zoomSlider.addEventListener("change", handleZoomInput);
      // Keep the slider in sync when the user zooms via mouse-wheel / pinch on the map.
      setInterval(() => {
        if (!isSliderDragging && window.Celestial && typeof Celestial.zoomBy === "function") {
          const currentZoom = Celestial.zoomBy();
          if (Number.isFinite(currentZoom) && currentZoom > 0) {
            const clampedZoom = Math.max(0.5, Math.min(10, currentZoom));
            zoomSlider.value = clampedZoom.toFixed(1);
            zoomLabel.textContent = clampedZoom.toFixed(1) + "x";
          }
        }
      }, 200);
    }

    // Home / recenter — snap back to the local zenith-up dome at default zoom after the user
    // has dragged or zoomed away. Re-applying the base config re-centres via follow:"zenith".
    const homeBtn = $("#homeBtn");
    if (homeBtn) {
      homeBtn.addEventListener("click", () => {
        if (!window.Celestial) return;
        try {
          const lat = Number.isFinite(userLat) ? userLat : 40;
          const lon = Number.isFinite(userLon) ? userLon : -98;
          const recentre = () => {
            if (typeof Celestial.apply === "function") {
              Celestial.apply({ follow: "zenith", location: true, geopos: [lat, lon] });
            } else if (typeof Celestial.location === "function") {
              Celestial.location([lat, lon]);
            }
            applySkyDateFromInput();
            if (typeof Celestial.redraw === "function") Celestial.redraw();
          };
          // Celestial.date() and redraw() cancel a zoom transition still in
          // flight, so resetting the zoom next to the recentre silently did
          // nothing at all: Home put you back over your head but left you at
          // whatever magnification the last jump set, with only the slider to
          // get out of it. Reset the zoom first and hang the recentre off
          // animate()'s own step callback, so the redraw can't land until the
          // zoom has finished.
          const cur = typeof Celestial.zoomBy === "function" ? Celestial.zoomBy() : 1;
          if (Number.isFinite(cur) && cur > 0 && Math.abs(cur - 1) > 0.01) {
            Celestial.animate([{ param: "zoom", value: 1 / cur, duration: 0, callback: recentre }], false);
          } else {
            recentre();
          }
          if (zoomSlider) { zoomSlider.value = "1.0"; if (zoomLabel) zoomLabel.textContent = "1.0x"; }
        } catch (err) { console.error("Recenter error:", err); }
      });
    }

    // Expand — d3-celestial's "adaptable" mode only recomputes its size on a
    // real window resize event, so fire a synthetic one once the map has
    // actually landed in its new (much bigger, or much smaller) container.
    const expandBtn = $("#skyMapExpand");
    // The full view takes the whole stage — map and target picker together — edge to edge.
    const mapCol = document.querySelector(".sky-stage");
    if (expandBtn && mapCol && window.astroExpandWire) {
      const nudge = () => {
        window.dispatchEvent(new Event("resize"));
        if (window.Celestial && typeof Celestial.redraw === "function") Celestial.redraw();
      };
      // Closing the full view pauses any running time-lapse.
      // The full view is laid out entirely in CSS (sky.css, "Full view: big map").
      const onOpen = () => nudge();
      const onClose = () => { nudge(); if (window.SkyTools) SkyTools.stop(); };
      window.astroExpandWire(expandBtn, mapCol, { onOpen, onClose, className: "sky-full" });
    }

    // Deep link from other pages (e.g. the NEO map's "Find in sky"):
    // sky.html?ra=<deg>&dec=<deg>&name=<label> → fly the chart there once it has loaded.
    try {
      const sp = new URLSearchParams(location.search);
      const ra = parseFloat(sp.get("ra")), dec = parseFloat(sp.get("dec"));
      if (Number.isFinite(ra) && Number.isFinite(dec)) {
        const nm = sp.get("name") || "Target";
        if (skySearch) skySearch.value = nm;
        setTimeout(() => jumpToObject({ lon: ra, lat: dec, zoomFactor: 3 }, nm), 1200);
      }
      // sky.html?t=<ISO time> → set the chart to that moment (This Month's night planner).
      const at = Date.parse(sp.get("t") || "");
      if (Number.isFinite(at)) setTimeout(() => setChartDate(new Date(at)), 1300);
      // sky.html?find=<name> → fly to that object by name, as if picked from search
      // (used by the Library search). Waits for the constellations and stars to be added.
      const want = (sp.get("find") || "").toLowerCase().trim();
      if (want) {
        const go = () => {
          const match = skySearchCatalog.find((o) => o.label.toLowerCase().replace(/^[^\w\s]+ /, "") === want)
            || skySearchCatalog.find((o) => o.label.toLowerCase().includes(want));
          if (!match) return;
          if (skySearch) skySearch.value = match.label.replace(/^[^\w\s]+ /, "");
          jumpToObject(match.target, match.label);
          if (window.SkyInfo) SkyInfo.show(match.target);
        };
        const ready = window.SkyCatalog ? SkyCatalog.load().catch(() => null) : Promise.resolve();
        ready.then(() => setTimeout(go, 1200));
      }
    } catch (e) { /* ignore */ }
  }

  // ============================================================
  // Boot
  // ============================================================
  async function boot() {
    initTimeControls();
    await initGeo();
    initSkyChart();
    loadHighlightsResources();
    updateSkyPills();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
