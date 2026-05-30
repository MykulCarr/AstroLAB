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
  };

  // ---- utilities ----
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const escapeHtml = (str) => { const d = document.createElement("div"); d.textContent = str; return d.innerHTML; };
  const setMeta = (el, text) => { if (el) el.textContent = text; };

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
  // Sky date + pills
  // ============================================================
  function applySkyDateFromInput() {
    if (!window.Celestial) return;
    const v = $("#time")?.value;
    if (!v) return;
    const d = new Date(v);
    if (isNaN(d.getTime())) return;
    Celestial.date(d);
    Celestial.redraw();
  }

  function getMoonPhaseFraction(date) {
    const knownNewMoon = new Date(2000, 0, 6);
    const lunarMonth = 29.530588861;
    const days = (date - knownNewMoon) / (1000 * 60 * 60 * 24);
    const phase = (days % lunarMonth) / lunarMonth;
    return phase < 0 ? phase + 1 : phase;
  }

  function getMoonPhaseDetails(phaseFraction) {
    const illum = 0.5 * (1 - Math.cos(2 * Math.PI * phaseFraction));
    const waxing = phaseFraction < 0.5;
    const trend = waxing ? "Waxing" : "Waning";
    let phaseName = "Crescent";
    let emoji = waxing ? "🌒" : "🌘";
    if (phaseFraction < 0.03 || phaseFraction > 0.97) { phaseName = "New"; emoji = "🌑"; }
    else if (phaseFraction >= 0.22 && phaseFraction <= 0.28) { phaseName = "Quarter"; emoji = "🌓"; }
    else if (phaseFraction >= 0.47 && phaseFraction <= 0.53) { phaseName = "Full"; emoji = "🌕"; }
    else if (phaseFraction >= 0.72 && phaseFraction <= 0.78) { phaseName = "Quarter"; emoji = "🌗"; }
    else if (phaseFraction > 0.28 && phaseFraction < 0.47) { phaseName = "Gibbous"; emoji = "🌔"; }
    else if (phaseFraction > 0.53 && phaseFraction < 0.72) { phaseName = "Gibbous"; emoji = "🌖"; }
    const descriptor = (phaseName === "New" || phaseName === "Full") ? phaseName : `${trend} ${phaseName}`;
    return { illumination: illum, descriptor, emoji };
  }

  const classifyVisibility = (score) =>
    score >= 85 ? "Excellent" : score >= 70 ? "Good" : score >= 50 ? "Fair" : "Poor";

  async function fetchSkyVisibilityInputs(lat, lon) {
    const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
    const nowMs = Date.now();
    if (skyVisibilityCache.data && skyVisibilityCache.key === key && (nowMs - skyVisibilityCache.fetchedAt) < SKY_VISIBILITY_TTL_MS) {
      return skyVisibilityCache.data;
    }
    if (skyVisibilityCache.inflight && skyVisibilityCache.key === key) return skyVisibilityCache.inflight;
    skyVisibilityCache.key = key;
    skyVisibilityCache.inflight = (async () => {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=cloud_cover,relative_humidity_2m&timezone=auto`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error("Sky visibility weather fetch failed");
      const j = await res.json();
      const cloudCover = Number(j?.current?.cloud_cover);
      const humidity = Number(j?.current?.relative_humidity_2m);
      const payload = {
        cloudCover: Number.isFinite(cloudCover) ? clamp(cloudCover, 0, 100) : null,
        humidity: Number.isFinite(humidity) ? clamp(humidity, 0, 100) : null
      };
      skyVisibilityCache.data = payload;
      skyVisibilityCache.fetchedAt = Date.now();
      return payload;
    })();
    try { return await skyVisibilityCache.inflight; }
    finally { skyVisibilityCache.inflight = null; }
  }

  async function computeVisibilityText() {
    if (!Number.isFinite(userLat) || !Number.isFinite(userLon)) return "👁️ Visibility: --";
    try {
      const wx = await fetchSkyVisibilityInputs(userLat, userLon);
      const cloud = Number.isFinite(wx.cloudCover) ? wx.cloudCover : 50;
      const humidity = Number.isFinite(wx.humidity) ? wx.humidity : 60;
      const rawScore = 100 - (cloud * 0.72) - (Math.max(0, humidity - 45) * 0.55);
      const score = Math.max(5, Math.min(99, Math.round(rawScore)));
      return `👁️ Visibility: ${score}% (${classifyVisibility(score)})`;
    } catch { return "👁️ Visibility: --"; }
  }

  async function updateSkyPills() {
    const dateStr = $("#time")?.value;
    if (!dateStr) return;
    const date = new Date(dateStr);
    const moon = getMoonPhaseDetails(getMoonPhaseFraction(date));
    $("#moonPill").textContent = `🌙 Moon Illumination: ${moon.emoji} ${(moon.illumination * 100).toFixed(0)}% (${moon.descriptor})`;
    $("#seeingPill").textContent = await computeVisibilityText();
  }

  // ============================================================
  // Highlights & resources
  // ============================================================
  function loadHighlightsResources() {
    const highlights = [
      { title: "🪐 Planets", subtitle: "Visibility tonight", url: "https://in-the-sky.org/solarsystem.php" },
      { title: "☄️ Meteors", subtitle: "Active showers", url: "https://in-the-sky.org/newscal.php" },
      { title: "🛰️ ISS", subtitle: "Overhead passes", url: "https://www.heavens-above.com/" },
      { title: "🌙 Moon Phases", subtitle: "Lunar calendar", url: "https://www.timeanddate.com/moon/phases" }
    ];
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
    const highlightMount = $("#tonightHighlightsGrid");
    const resourceMount = $("#astroResourcesGrid");
    if (!highlightMount || !resourceMount) return;
    const renderItems = (items, minHeight) => items.map(item => `
      <div class="astrolab-item" style="cursor:pointer; padding:8px; min-height:${minHeight}px; display:flex; flex-direction:column; justify-content:center; transition:all .15s ease;"
           data-url="${escapeHtml(item.url)}">
        <div class="t" style="font-size:12px; margin-bottom:2px; font-weight:600;">${item.title}</div>
        <div class="s" style="font-size:10px; line-height:1.3;">${item.subtitle}</div>
      </div>`).join("");
    highlightMount.innerHTML = renderItems(highlights, 62);
    resourceMount.innerHTML = renderItems(resources, 60);
    document.querySelectorAll("#tonightHighlightsGrid .astrolab-item[data-url], #astroResourcesGrid .astrolab-item[data-url]").forEach(el => {
      el.addEventListener("click", () => window.open(el.dataset.url, "_blank", "noopener,noreferrer"));
    });
  }

  // ============================================================
  // Time controls
  // ============================================================
  function initTimeControls() {
    const t = $("#time");
    const slider = $("#hourSlider");
    const pad = (n) => String(n).padStart(2, "0");
    const setTimeValue = (d) => {
      t.value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
      slider.value = d.getHours();
    };
    setTimeValue(new Date());
    $("#tzDisplay").textContent = formatTimezoneDisplay(userTz);

    slider.addEventListener("input", () => {
      const d = new Date(t.value);
      d.setHours(parseInt(slider.value), 0, 0);
      setTimeValue(d);
      applySkyDateFromInput();
      updateSkyPills();
    });
    $("#now").addEventListener("click", () => {
      setTimeValue(new Date());
      applySkyDateFromInput();
      updateSkyPills();
    });
    t.addEventListener("change", () => {
      slider.value = new Date(t.value).getHours();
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
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m&timezone=auto`, { cache: "no-store" });
        if (res.ok) { const j = await res.json(); if (j?.timezone) return j.timezone; }
      } catch {}
      return userTz || "UTC";
    };

    const reverseLabelForCoords = async (lat, lon) => {
      try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/reverse?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&language=en&format=json`, { cache: "no-store" });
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
          userTz = (await findTimezoneForCoords(coords.lat, coords.lon)) || userTz;
          $("#tzDisplay").textContent = formatTimezoneDisplay(userTz);
          applyLocationToUi(coords.lat, coords.lon, label);
          persistManualLocation(coords.lat, coords.lon, label, userTz);
          return;
        }
        const resolved = await geocodePlaceText(raw);
        if (!resolved) throw new Error("No match");
        userTz = resolved.timezone || (await findTimezoneForCoords(resolved.lat, resolved.lon)) || userTz;
        $("#tzDisplay").textContent = formatTimezoneDisplay(userTz);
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
      if (saved.timezone) { userTz = saved.timezone; $("#tzDisplay").textContent = formatTimezoneDisplay(userTz); }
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
          userTz = (await findTimezoneForCoords(latitude, longitude)) || userTz;
          $("#tzDisplay").textContent = formatTimezoneDisplay(userTz);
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
    Celestial.display({
      container: "celestial-map",
      datapath: "https://cdn.jsdelivr.net/npm/d3-celestial@0.7.35/data/",
      width: 0,
      projection: "aitoff",
      transform: "horizontal",
      interactive: true,
      adaptable: true,
      stars: { show: true, limit: 6, size: 7, data: "stars.6.json" },
      dsos: { show: true, limit: 6, names: true, data: "dsos.bright.json" },
      constellations: { names: true, lines: true },
      planets: { show: true },
      horizon: { show: true, stroke: "#fbbf24", width: 3, fill: "#020713", opacity: 0.34 },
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
    const loadTimeEl = $("#loadTime");
    if (loadTimeEl) loadTimeEl.textContent = new Date().toLocaleTimeString();

    const jumpButtons = {
      sun: { planetId: "sol", lon: null, lat: null, label: "Sun", zoomFactor: 2 },
      mercury: { planetId: "mer", lon: null, lat: null, label: "Mercury", zoomFactor: 2.5 },
      venus: { planetId: "ven", lon: null, lat: null, label: "Venus", zoomFactor: 2.5 },
      moon: { planetId: "lun", lon: null, lat: null, label: "Moon", zoomFactor: 3 },
      mars: { planetId: "mar", lon: null, lat: null, label: "Mars", zoomFactor: 2.5 },
      jupiter: { planetId: "jup", lon: null, lat: null, label: "Jupiter", zoomFactor: 2.5 },
      saturn: { planetId: "sat", lon: null, lat: null, label: "Saturn", zoomFactor: 2.5 },
      uranus: { planetId: "ura", lon: null, lat: null, label: "Uranus", zoomFactor: 2.5 },
      neptune: { planetId: "nep", lon: null, lat: null, label: "Neptune", zoomFactor: 2.5 },
      pluto: { planetId: "plu", lon: null, lat: null, label: "Pluto", zoomFactor: 2 },
      orion: { planetId: null, lon: 83.85, lat: -5.45, label: "Orion Nebula", zoomFactor: 2.5 },
      andromeda: { planetId: null, lon: 10.5, lat: 41, label: "Andromeda", zoomFactor: 2 },
      pleiades: { planetId: null, lon: 57, lat: 24, label: "Pleiades", zoomFactor: 2.5 },
      hercules: { planetId: null, lon: 250.4, lat: 36.5, label: "M13 (Hercules Cluster)", zoomFactor: 2.5 },
      sirius: { planetId: null, lon: 101.3, lat: -16.7, label: "Sirius", zoomFactor: 2 },
      crab: { planetId: null, lon: 83.6, lat: 22, label: "M1 - Crab Nebula", zoomFactor: 2.5 },
      dumbbell: { planetId: null, lon: 299.9, lat: 22.7, label: "M27 - Dumbbell Nebula", zoomFactor: 2.5 },
      whirlpool: { planetId: null, lon: 202.5, lat: 47.2, label: "M51 - Whirlpool Galaxy", zoomFactor: 2 },
      ringnebula: { planetId: null, lon: 286.5, lat: 33, label: "M57 - Ring Nebula", zoomFactor: 2.5 },
      phantom: { planetId: null, lon: 24.1, lat: 15.7, label: "M74 - Phantom Galaxy", zoomFactor: 2 },
      bodes: { planetId: null, lon: 148.9, lat: 69.3, label: "M81 - Bode's Galaxy", zoomFactor: 2 },
      pinwheel: { planetId: null, lon: 210.8, lat: 54.3, label: "M101 - Pinwheel Galaxy", zoomFactor: 2 },
      owl: { planetId: null, lon: 148.5, lat: 55.0, label: "M97 - Owl Nebula", zoomFactor: 2.5 },
      sombrero: { planetId: null, lon: 190, lat: -11.5, label: "M104 - Sombrero Galaxy", zoomFactor: 2 },
      horsehead: { planetId: null, lon: 85, lat: -2.5, label: "Horsehead Nebula", zoomFactor: 2.5 }
    };

    const skySearchCatalog = [
      { id: "sun", label: "☀️ Sun", aliases: ["sol", "solar"], target: jumpButtons.sun },
      { id: "mercury", label: "☿ Mercury", aliases: ["mer", "messenger"], target: jumpButtons.mercury },
      { id: "venus", label: "♀ Venus", aliases: ["ven", "morning star", "evening star"], target: jumpButtons.venus },
      { id: "moon", label: "🌙 Moon", aliases: ["luna", "earth's moon", "lun"], target: jumpButtons.moon },
      { id: "mars", label: "♂ Mars", aliases: ["mar", "red planet"], target: jumpButtons.mars },
      { id: "jupiter", label: "♃ Jupiter", aliases: ["jup", "great red spot"], target: jumpButtons.jupiter },
      { id: "saturn", label: "♄ Saturn", aliases: ["sat", "ringed planet"], target: jumpButtons.saturn },
      { id: "uranus", label: "♅ Uranus", aliases: ["ura"], target: jumpButtons.uranus },
      { id: "neptune", label: "♆ Neptune", aliases: ["nep"], target: jumpButtons.neptune },
      { id: "pluto", label: "♇ Pluto", aliases: ["plu"], target: jumpButtons.pluto },
      { id: "sirius", label: "🌟 Sirius (Mag -1.46)", aliases: ["alpha canis majoris", "dog star", "brightest star"], target: { lon: 101.3, lat: -16.7, label: "Sirius", zoomFactor: 2 } },
      { id: "canopus", label: "🌟 Canopus (Mag -0.72)", aliases: ["alpha carinae", "south star"], target: { lon: 95.9, lat: -52.7, label: "Canopus", zoomFactor: 2 } },
      { id: "arcturus", label: "🌟 Arcturus (Mag -0.04)", aliases: ["alpha boötis", "orange giant"], target: { lon: 213.9, lat: 19.1, label: "Arcturus", zoomFactor: 2 } },
      { id: "vega", label: "🌟 Vega (Mag 0.03)", aliases: ["alpha lyrae", "lyre star"], target: { lon: 279.2, lat: 38.8, label: "Vega", zoomFactor: 2 } },
      { id: "capella", label: "🌟 Capella (Mag 0.08)", aliases: ["alpha aurigae"], target: { lon: 79.2, lat: 45.9, label: "Capella", zoomFactor: 2 } },
      { id: "rigel", label: "🌟 Rigel (Mag 0.13)", aliases: ["beta orionis", "blue hypergiant"], target: { lon: 78.6, lat: -8.2, label: "Rigel", zoomFactor: 2 } },
      { id: "procyon", label: "🌟 Procyon (Mag 0.40)", aliases: ["alpha canis minoris"], target: { lon: 114.8, lat: 5.2, label: "Procyon", zoomFactor: 2 } },
      { id: "betelgeuse", label: "🌟 Betelgeuse (Mag 0.45)", aliases: ["alpha orionis", "red supergiant", "shoulder of orion"], target: { lon: 88.8, lat: 7.4, label: "Betelgeuse", zoomFactor: 2 } },
      { id: "altair", label: "🌟 Altair (Mag 0.77)", aliases: ["alpha aquilae", "eagle star"], target: { lon: 297.7, lat: 8.9, label: "Altair", zoomFactor: 2 } },
      { id: "aldebaran", label: "🌟 Aldebaran (Mag 0.87)", aliases: ["alpha tauri", "eye of taurus"], target: { lon: 68.9, lat: 16.5, label: "Aldebaran", zoomFactor: 2 } },
      { id: "spica", label: "🌟 Spica (Mag 0.97)", aliases: ["alpha virginis"], target: { lon: 201.3, lat: -11.2, label: "Spica", zoomFactor: 2 } },
      { id: "polaris", label: "🌟 Polaris (Mag 1.97)", aliases: ["north star", "pole star", "alpha ursae minoris", "lodestar"], target: { lon: 37.9, lat: 89, label: "Polaris", zoomFactor: 2 } },
      { id: "deneb", label: "🌟 Deneb (Mag 1.25)", aliases: ["alpha cygni", "tail of swan"], target: { lon: 309.6, lat: 45.3, label: "Deneb", zoomFactor: 2 } },
      { id: "pollux", label: "🌟 Pollux (Mag 1.15)", aliases: ["beta geminorum"], target: { lon: 117.3, lat: 27.8, label: "Pollux", zoomFactor: 2 } },
      { id: "m1", label: "🔭 M1 - Crab Nebula", aliases: ["messier 1", "crab nebula", "ngc 1952"], target: { lon: 83.6, lat: 22, label: "M1 Crab", zoomFactor: 2.5 } },
      { id: "horsehead", label: "🐴 Horsehead Nebula", aliases: ["horsehead", "ic 434", "dark nebula"], target: jumpButtons.horsehead },
      { id: "m8", label: "🔭 M8 - Lagoon Nebula", aliases: ["messier 8", "lagoon nebula", "ngc 6523"], target: { lon: 270.9, lat: -24.4, label: "M8", zoomFactor: 2.5 } },
      { id: "m13", label: "✨ M13 - Hercules Cluster", aliases: ["messier 13", "hercules cluster", "great globular", "ngc 6205"], target: jumpButtons.hercules },
      { id: "m16", label: "🔭 M16 - Eagle Nebula", aliases: ["messier 16", "eagle nebula", "ngc 6611"], target: { lon: 274.6, lat: -13.8, label: "M16", zoomFactor: 2.5 } },
      { id: "m27", label: "🔭 M27 - Dumbbell Nebula", aliases: ["messier 27", "dumbbell", "ngc 6853"], target: { lon: 299.9, lat: 22.7, label: "M27", zoomFactor: 2.5 } },
      { id: "m31", label: "🌀 M31 - Andromeda Galaxy", aliases: ["messier 31", "andromeda", "ngc 224", "great andromeda"], target: jumpButtons.andromeda },
      { id: "m33", label: "🔭 M33 - Triangulum Galaxy", aliases: ["messier 33", "triangulum", "ngc 598"], target: { lon: 23.5, lat: 30.6, label: "M33", zoomFactor: 2 } },
      { id: "m42", label: "🔭 M42 - Orion Nebula", aliases: ["messier 42", "orion nebula", "ngc 1976"], target: jumpButtons.orion },
      { id: "m44", label: "🔭 M44 - Beehive Cluster", aliases: ["messier 44", "beehive", "praesepe", "ngc 2632"], target: { lon: 130.0, lat: 19.6, label: "M44", zoomFactor: 2 } },
      { id: "m45", label: "⭐ M45 - Pleiades", aliases: ["messier 45", "seven sisters", "pleiades"], target: jumpButtons.pleiades },
      { id: "m51", label: "🔭 M51 - Whirlpool Galaxy", aliases: ["messier 51", "whirlpool", "ngc 5194"], target: { lon: 202.5, lat: 47.2, label: "M51", zoomFactor: 2 } },
      { id: "m57", label: "🔭 M57 - Ring Nebula", aliases: ["messier 57", "ring nebula", "ngc 6720"], target: { lon: 286.5, lat: 33, label: "M57", zoomFactor: 2.5 } },
      { id: "m81", label: "🔭 M81 - Bode's Galaxy", aliases: ["messier 81", "bodes", "ngc 3031"], target: { lon: 148.9, lat: 69.3, label: "M81", zoomFactor: 2 } },
      { id: "m82", label: "🔭 M82 - Cigar Galaxy", aliases: ["messier 82", "cigar", "ngc 3034"], target: { lon: 148.9, lat: 69.7, label: "M82", zoomFactor: 2 } },
      { id: "m97", label: "🔭 M97 - Owl Nebula", aliases: ["messier 97", "owl nebula", "ngc 3587"], target: { lon: 148.5, lat: 55.0, label: "M97", zoomFactor: 2.5 } },
      { id: "m101", label: "🔭 M101 - Pinwheel Galaxy", aliases: ["messier 101", "pinwheel", "ngc 5457"], target: { lon: 210.8, lat: 54.3, label: "M101", zoomFactor: 2 } },
      { id: "m104", label: "🔭 M104 - Sombrero Galaxy", aliases: ["messier 104", "sombrero", "ngc 4594"], target: { lon: 189.9, lat: -11.6, label: "M104", zoomFactor: 2 } },
      { id: "orion_const", label: "🏹 Orion (The Hunter)", aliases: ["orion constellation", "great hunter"], target: { lon: 84.0, lat: 0, label: "Orion", zoomFactor: 1.2 } },
      { id: "ursa_major", label: "🐻 Ursa Major (Big Dipper)", aliases: ["big bear", "big dipper", "plough"], target: { lon: 165.0, lat: 60, label: "Ursa Major", zoomFactor: 1.2 } },
      { id: "cygnus", label: "🦢 Cygnus (The Swan)", aliases: ["swan", "northern cross"], target: { lon: 309.0, lat: 40, label: "Cygnus", zoomFactor: 1.2 } },
      { id: "lyra", label: "🎸 Lyra (The Lyre)", aliases: ["lyre", "harp"], target: { lon: 282.0, lat: 40, label: "Lyra", zoomFactor: 1.2 } },
      { id: "leo", label: "🦁 Leo (The Lion)", aliases: ["lion"], target: { lon: 152.0, lat: 15, label: "Leo", zoomFactor: 1.2 } },
      { id: "scorpius", label: "🦂 Scorpius (The Scorpion)", aliases: ["scorpion"], target: { lon: 241.0, lat: -30, label: "Scorpius", zoomFactor: 1.2 } },
      { id: "sagittarius", label: "🏹 Sagittarius (The Archer)", aliases: ["archer", "teapot"], target: { lon: 268.0, lat: -28, label: "Sagittarius", zoomFactor: 1.2 } }
    ];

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
        });
      });
    }

    function hideSuggestions() {
      if (suggestionsList) { suggestionsList.style.display = "none"; suggestionsList.innerHTML = ""; }
    }

    function jumpToObject(target) {
      if (!target || !window.Celestial) return;
      try {
        const safeCenter = target.lon !== null && target.lon !== undefined && target.lat !== null && target.lat !== undefined
          ? [target.lon, target.lat, 0] : null;
        const currentZoom = Celestial.zoomBy();
        const baseZoom = Number.isFinite(currentZoom) && currentZoom > 0 ? currentZoom : 1;
        const zoomFactor = Number.isFinite(target.zoomFactor) && target.zoomFactor > 0 ? target.zoomFactor : 1.5;
        const targetZoom = Math.min(baseZoom * zoomFactor, 10);
        if (target.planetId) {
          const timeInput = $("#time")?.value;
          const now = timeInput ? new Date(timeInput) : new Date();
          const planet = Celestial.getPlanet(target.planetId, now);
          if (planet?.ephemeris?.pos) {
            const center = planet.ephemeris.pos;
            const safeCenter2 = center.length === 2 ? [center[0], center[1], 0] : center;
            Celestial.animate([{ param: "center", value: safeCenter2, duration: 700 }, { param: "zoom", value: targetZoom, duration: 700 }], false);
          }
        } else if (safeCenter) {
          Celestial.animate([{ param: "center", value: safeCenter, duration: 700 }, { param: "zoom", value: targetZoom, duration: 700 }], false);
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
          if (match) { jumpToObject(match.target, match.label); hideSuggestions(); }
        }
      });
      skySearch.addEventListener("blur", () => setTimeout(hideSuggestions, 150));
    }

    document.querySelectorAll("[data-jump]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const obj = jumpButtons[btn.dataset.jump];
        if (!obj) return;
        btn.classList.add("active");
        setTimeout(() => btn.classList.remove("active"), 1500);
        jumpToObject(obj, obj.label);
      });
    });

    // Zoom slider
    const zoomSlider = $("#zoomSlider");
    const zoomLabel = $("#zoomLabel");
    let isSliderDragging = false;
    if (zoomSlider) {
      const setMapZoom = (zoomValue) => {
        if (!window.Celestial || !Number.isFinite(zoomValue) || zoomValue <= 0) return;
        if (typeof Celestial.apply === "function") { Celestial.apply({ zoom: zoomValue }); if (typeof Celestial.redraw === "function") Celestial.redraw(); return; }
        if (typeof Celestial.zoomTo === "function") { Celestial.zoomTo(zoomValue); return; }
        Celestial.animate([{ param: "zoom", value: zoomValue, duration: 0 }], false);
      };
      zoomSlider.addEventListener("pointerdown", () => { isSliderDragging = true; });
      window.addEventListener("pointerup", () => { isSliderDragging = false; });
      const handleZoomInput = (e) => {
        const zoomValue = parseFloat(e.target.value);
        zoomLabel.textContent = zoomValue.toFixed(1) + "x";
        setMapZoom(zoomValue);
      };
      zoomSlider.addEventListener("input", handleZoomInput);
      zoomSlider.addEventListener("change", handleZoomInput);
      setInterval(() => {
        if (!isSliderDragging && window.Celestial) {
          const currentZoom = Celestial.zoomBy();
          if (Number.isFinite(currentZoom) && currentZoom > 0) {
            const clampedZoom = Math.max(0.5, Math.min(10, currentZoom));
            zoomSlider.value = clampedZoom.toFixed(1);
            zoomLabel.textContent = clampedZoom.toFixed(1) + "x";
          }
        }
      }, 100);
    }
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
