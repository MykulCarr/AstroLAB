/* ============================================================
   AstroLAB — Missions (Artemis II tracker)
   Ported from the legacy AstroLab. Self-contained: only the
   optional worker proxy base is read from localStorage.
   ============================================================ */
(() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const SNAPI_ARTICLES = "https://api.spaceflightnewsapi.net/v4/articles/";
  const CACHE = { artemis: { key: "cache_artemis_v1", ttlMs: 15 * 60 * 1000 } };

  let artemisTrackerData = null;
  let artemisPreviewFraction = null;
  let artemisPreviewResetTimer = null;

  const ARTEMIS_PROFILE = Object.freeze({
    mission: "Artemis II",
    type: "Crewed lunar flyby",
    crew: ["Reid Wiseman", "Victor Glover", "Christina Koch", "Jeremy Hansen"],
    vehicle: "SLS Block 1 + Orion",
    launchSite: "Kennedy Space Center LC-39B",
    launchTime: "2026-04-01T22:35:00Z",
    durationDays: 9,
    meanEarthMoonDistanceMi: 238855,
    lunarFlybyAltitudeMi: [3000, 9000],
    officialImage: "https://svs.gsfc.nasa.gov/vis/a020000/a020400/a020412/Artemis-II-Trajectory-Thumbnail_Small.jpg",
    officialVideo: "https://svs.gsfc.nasa.gov/vis/a020000/a020400/a020412/jsc2025m000169_Artemis_II_Mission_Map_720.mp4",
    officialPathUrl: "https://svs.gsfc.nasa.gov/20412/",
    nasaEyesUrl: "https://eyes.nasa.gov/apps/solar-system/#/sc_artemis_2?lighting=flood&surfaceMapTiling=true",
    missionUrl: "https://www.nasa.gov/mission/artemis-ii/",
    coverageUrl: "https://www.nasa.gov/missions/artemis/artemis-2/nasa-sets-coverage-for-artemis-ii-moon-mission/",
    trackUrl: "https://www.nasa.gov/missions/artemis-ii/arow/",
    phases: [
      { key: "launch", label: "Launch + Earth orbit", start: 0, end: 0.08, speedMph: [0, 17500], distanceFromEarthMi: [0, 22000], note: "Ascent, two Earth orbits, systems checkout, and departure setup." },
      { key: "translunar", label: "Outbound translunar coast", start: 0.08, end: 0.4, speedMph: [17500, 24500], distanceFromEarthMi: [22000, 232000], note: "Perigee and apogee raise burns lead into the translunar injection arc." },
      { key: "flyby", label: "Lunar flyby window", start: 0.4, end: 0.58, speedMph: [7800, 5200], distanceFromEarthMi: [232000, 247500], note: "Figure-eight swing around the Moon with a far-side pass and closest approach band." },
      { key: "return", label: "Return coast", start: 0.58, end: 0.94, speedMph: [5200, 20500], distanceFromEarthMi: [247500, 82000], note: "Outbound momentum reverses into the Earth-return corridor and re-entry targeting." },
      { key: "reentry", label: "Re-entry + splashdown", start: 0.94, end: 1, speedMph: [20500, 25000], distanceFromEarthMi: [82000, 0], note: "Final approach, atmospheric entry, and Pacific splashdown." }
    ],
    pathPoints: [
      [182, 220], [215, 158], [154, 148], [128, 218], [155, 286], [225, 282], [182, 220],
      [260, 205], [350, 178], [470, 146], [610, 126], [730, 136],
      [792, 150], [830, 198], [812, 252], [748, 246], [710, 188], [760, 116], [840, 122], [886, 188], [860, 278], [762, 302],
      [660, 300], [548, 308], [430, 300], [302, 274], [208, 250], [150, 276], [172, 324], [230, 286], [185, 220]
    ]
  });

  // ---- utilities ----
  const fmt = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = (t) => 0.5 - (Math.cos(Math.PI * clamp(t, 0, 1)) / 2);
  const escapeHtml = (str) => { const d = document.createElement("div"); d.textContent = str; return d.innerHTML; };
  const setMeta = (el, text) => { if (el) el.textContent = text; };
  const formatNumber = (v) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(v));

  function decodeHtmlToText(value) { const d = document.createElement("div"); d.innerHTML = String(value || ""); return d.textContent.replace(/\s+/g, " ").trim(); }
  function formatCompactDuration(ms) {
    const s = Math.max(0, Math.round(ms / 1000));
    const days = Math.floor(s / 86400), hours = Math.floor((s % 86400) / 3600), minutes = Math.floor((s % 3600) / 60);
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  }
  function formatAbbrevRelative(ms) {
    if (!Number.isFinite(ms) || ms < 0) return "now";
    const minutes = Math.round(ms / 60000);
    if (minutes < 60) return `${Math.max(1, minutes)}m ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 48) return `${hours}h ago`;
    return `${Math.round(hours / 24)}d ago`;
  }
  function uniqueBy(items, keyFn) {
    const seen = new Set();
    return (Array.isArray(items) ? items : []).filter((item) => {
      const key = keyFn(item);
      if (!key || seen.has(key)) return false;
      seen.add(key); return true;
    });
  }
  function summarizeText(text, maxLength = 160) {
    const cleaned = String(text || "").replace(/\s+/g, " ").trim();
    return cleaned.length <= maxLength ? cleaned : `${cleaned.slice(0, maxLength - 1).trimEnd()}…`;
  }
  function readCache(key) { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch { return null; } }
  function writeCache(key, data) { try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), data })); } catch {} }
  function isFresh(entry, ttlMs) { return !!(entry && entry.t) && (Date.now() - entry.t) < ttlMs; }
  async function fetchJSON(url) {
    const res = await fetch(url, { headers: { "Accept": "application/json" } });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return res.json();
  }

  // ============================================================
  // Snapshot math
  // ============================================================
  function buildArtemisSnapshot(missionFraction, statusKey, nowMs = Date.now()) {
    const launchMs = Date.parse(ARTEMIS_PROFILE.launchTime);
    const missionDurationMs = ARTEMIS_PROFILE.durationDays * 24 * 60 * 60 * 1000;
    const splashdownMs = launchMs + missionDurationMs;
    const safeFraction = clamp(missionFraction, 0, 1);
    const phase = ARTEMIS_PROFILE.phases.find((e) => missionFraction >= e.start && missionFraction <= e.end)
      || ARTEMIS_PROFILE.phases[ARTEMIS_PROFILE.phases.length - 1];
    const phaseFraction = phase.end > phase.start ? clamp((safeFraction - phase.start) / (phase.end - phase.start), 0, 1) : 1;
    const easedFraction = easeInOut(phaseFraction);
    const speedMph = (statusKey === "scheduled" || statusKey === "complete") ? 0 : lerp(phase.speedMph[0], phase.speedMph[1], easedFraction);
    const distanceFromEarthMi = (statusKey === "scheduled" || statusKey === "complete") ? 0 : lerp(phase.distanceFromEarthMi[0], phase.distanceFromEarthMi[1], easedFraction);
    const elapsedMs = safeFraction * missionDurationMs;
    const timeToLaunchMs = statusKey === "scheduled" ? Math.max(0, launchMs - nowMs) : 0;
    const timeToSplashdownMs = statusKey === "scheduled" ? missionDurationMs : Math.max(0, missionDurationMs - elapsedMs);
    const flightDay = statusKey === "scheduled" ? 0 : Math.min(ARTEMIS_PROFILE.durationDays, Math.floor(elapsedMs / 86400000) + 1);
    return {
      statusKey, missionFraction: safeFraction, phase, phaseFraction, speedMph, distanceFromEarthMi,
      moonOffsetMi: Math.abs(ARTEMIS_PROFILE.meanEarthMoonDistanceMi - distanceFromEarthMi),
      timeToLaunchMs, elapsedMs, timeToSplashdownMs, launchMs, splashdownMs, flightDay
    };
  }

  function getArtemisSnapshot(now = new Date()) {
    const launchMs = Date.parse(ARTEMIS_PROFILE.launchTime);
    const missionDurationMs = ARTEMIS_PROFILE.durationDays * 24 * 60 * 60 * 1000;
    const splashdownMs = launchMs + missionDurationMs;
    const nowMs = now.getTime();
    let statusKey = "scheduled";
    if (nowMs >= splashdownMs) statusKey = "complete";
    else if (nowMs >= launchMs) statusKey = "active";
    const missionFraction = clamp((nowMs - launchMs) / missionDurationMs, 0, 1);
    const snapshot = buildArtemisSnapshot(missionFraction, statusKey, nowMs);
    snapshot.timeToLaunchMs = Math.max(0, launchMs - nowMs);
    snapshot.timeToSplashdownMs = Math.max(0, splashdownMs - nowMs);
    return snapshot;
  }

  function getArtemisPreviewSnapshot(fraction) {
    if (!Number.isFinite(fraction)) return getArtemisSnapshot(new Date());
    const safeFraction = clamp(fraction, 0, 1);
    const statusKey = safeFraction <= 0 ? "scheduled" : safeFraction >= 1 ? "complete" : "active";
    return buildArtemisSnapshot(safeFraction, statusKey, Date.now());
  }

  function getPathPointAtFraction(points, fraction) {
    const safeFraction = clamp(fraction, 0, 1);
    if (!Array.isArray(points) || points.length < 2) return { x: 0, y: 0 };
    let total = 0;
    const segments = [];
    for (let i = 1; i < points.length; i++) {
      const [x1, y1] = points[i - 1], [x2, y2] = points[i];
      const length = Math.hypot(x2 - x1, y2 - y1);
      total += length;
      segments.push({ x1, y1, x2, y2, length });
    }
    let remaining = total * safeFraction;
    for (const seg of segments) {
      if (remaining <= seg.length || seg === segments[segments.length - 1]) {
        const ratio = seg.length > 0 ? remaining / seg.length : 0;
        return { x: lerp(seg.x1, seg.x2, ratio), y: lerp(seg.y1, seg.y2, ratio) };
      }
      remaining -= seg.length;
    }
    const [x, y] = points[points.length - 1];
    return { x, y };
  }

  const buildPathString = (points) =>
    (!Array.isArray(points) || !points.length) ? "" : points.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`).join(" ");

  function getArtemisStatusCopy(snapshot, payload) {
    const latestTitle = payload?.latestArticle?.title || "";
    if (snapshot.statusKey === "scheduled") {
      return { badgeClass: "profile", badgeText: "SCHEDULED",
        headline: `Artemis II launch window opens in ${formatCompactDuration(snapshot.timeToLaunchMs)}`,
        note: `Nominal lunar flyby profile is staged and ready. Mission feeds will populate automatically when coverage appears.` };
    }
    if (snapshot.statusKey === "complete") {
      return { badgeClass: "complete", badgeText: "COMPLETE",
        headline: `Artemis II completed its nominal ${ARTEMIS_PROFILE.durationDays}-day mission window`,
        note: latestTitle ? `Latest tracked headline: ${latestTitle}` : `Trajectory stats remain available from the published NASA reference profile.` };
    }
    return { badgeClass: "active-mission", badgeText: "ACTIVE",
      headline: `Flight day ${snapshot.flightDay}: ${snapshot.phase.label}`,
      note: payload?.watchItems?.length ? `Watch item: ${payload.watchItems[0].title}` : latestTitle || `Following NASA's published nominal figure-eight lunar flyby profile.` };
  }

  const getArtemisPhaseWindow = (phase) =>
    `Day ${(phase.start * ARTEMIS_PROFILE.durationDays).toFixed(1)} - ${(phase.end * ARTEMIS_PROFILE.durationDays).toFixed(1)}`;

  function buildArtemisStats(snapshot) {
    const missionClockValue = snapshot.statusKey === "scheduled" ? `T-${formatCompactDuration(snapshot.timeToLaunchMs)}`
      : snapshot.statusKey === "complete" ? `${ARTEMIS_PROFILE.durationDays}d nominal` : formatCompactDuration(snapshot.elapsedMs);
    const missionClockNote = snapshot.statusKey === "scheduled" ? `Launch target ${fmt(ARTEMIS_PROFILE.launchTime)}`
      : snapshot.statusKey === "complete" ? `Splashdown window ${fmt(snapshot.splashdownMs)}` : `${formatCompactDuration(snapshot.timeToSplashdownMs)} remaining in nominal profile`;
    const flightDayValue = snapshot.statusKey === "scheduled" ? "Prelaunch" : snapshot.statusKey === "complete" ? "Returned" : `Day ${snapshot.flightDay}`;
    return [
      { label: "Mission state", value: snapshot.statusKey === "scheduled" ? "Profile staged" : snapshot.statusKey === "complete" ? "Returned" : "In flight", note: snapshot.phase.label },
      { label: "Mission clock", value: missionClockValue, note: missionClockNote },
      { label: "Flight day", value: flightDayValue, note: getArtemisPhaseWindow(snapshot.phase) },
      { label: "Projected speed", value: snapshot.statusKey === "active" ? `${formatNumber(snapshot.speedMph)} mph` : "Awaiting flight", note: "Modeled from nominal phase timing" },
      { label: "Range from Earth", value: snapshot.statusKey === "active" ? `${formatNumber(snapshot.distanceFromEarthMi)} mi` : "On pad", note: "Projected along NASA reference trajectory" },
      { label: "Moon flyby band", value: `${formatNumber(ARTEMIS_PROFILE.lunarFlybyAltitudeMi[0])}-${formatNumber(ARTEMIS_PROFILE.lunarFlybyAltitudeMi[1])} mi`, note: "Approximate altitude above lunar surface" },
      { label: "Crew", value: `${ARTEMIS_PROFILE.crew.length} astronauts`, note: ARTEMIS_PROFILE.crew.join(" • ") },
      { label: "Vehicle", value: ARTEMIS_PROFILE.vehicle, note: ARTEMIS_PROFILE.launchSite }
    ];
  }

  // ============================================================
  // Renderers
  // ============================================================
  function renderArtemisStats(snapshot) {
    const mount = $("#artemisStats");
    if (!mount) return;
    mount.innerHTML = buildArtemisStats(snapshot).map((stat) => `
      <div class="artemis-stat">
        <div class="artemis-stat-label">${escapeHtml(stat.label)}</div>
        <div class="artemis-stat-value">${escapeHtml(stat.value)}</div>
        <div class="artemis-stat-note">${escapeHtml(stat.note)}</div>
      </div>`).join("");
    setMeta($("#artemisPhaseMeta"), snapshot.phase.label);
  }

  function renderArtemisTimeline(snapshot) {
    const mount = $("#artemisTimeline");
    if (!mount) return;
    mount.innerHTML = ARTEMIS_PROFILE.phases.map((phase) => {
      let stateClass = "", fillPercent = 0;
      if (snapshot.missionFraction > phase.end) { stateClass = "complete"; fillPercent = 100; }
      else if (snapshot.missionFraction >= phase.start && snapshot.missionFraction <= phase.end && snapshot.statusKey === "active") {
        stateClass = "active"; fillPercent = clamp(((snapshot.missionFraction - phase.start) / (phase.end - phase.start)) * 100, 0, 100);
      } else if (snapshot.statusKey === "complete") { stateClass = "complete"; fillPercent = 100; }
      return `
        <div class="artemis-timeline-item ${stateClass}">
          <div class="artemis-timeline-top">
            <div class="artemis-timeline-label">${escapeHtml(phase.label)}</div>
            <div class="artemis-timeline-window">${escapeHtml(getArtemisPhaseWindow(phase))}</div>
          </div>
          <div class="artemis-timeline-note">${escapeHtml(phase.note)}</div>
          <div class="artemis-timeline-bar"><div class="artemis-timeline-fill" style="width:${fillPercent.toFixed(1)}%"></div></div>
        </div>`;
    }).join("");
  }

  function renderArtemisPhaseChips(snapshot) {
    const mount = $("#artemisPhaseChips");
    if (!mount) return;
    mount.innerHTML = ARTEMIS_PROFILE.phases.map((phase) => {
      let stateClass = "";
      if (snapshot.statusKey === "complete" || snapshot.missionFraction > phase.end) stateClass = "complete";
      else if (snapshot.missionFraction >= phase.start && snapshot.missionFraction <= phase.end && snapshot.statusKey === "active") stateClass = "active";
      return `<span class="artemis-phase-chip ${stateClass}">${escapeHtml(phase.label)}</span>`;
    }).join("");
  }

  function renderArtemisEventStrip(payload) {
    const mount = $("#artemisEventStrip");
    if (!mount) return;
    const items = Array.isArray(payload?.stripItems) && payload.stripItems.length ? payload.stripItems
      : [{ title: "Awaiting official NASA Artemis II update feed", label: "Mission control" }];
    mount.innerHTML = [...items, ...items].map((item) => `
      <div class="artemis-event-pill">
        <strong>${escapeHtml(item.title)}</strong>
        <span>${escapeHtml(item.label || "Mission")}${item.when ? ` • ${escapeHtml(item.when)}` : ""}</span>
      </div>`).join("");
  }

  function buildTrajectoryStars() {
    return [
      [54, 48, 1.4], [132, 82, 1.1], [248, 46, 1.2], [316, 104, 1.6], [428, 72, 1.2],
      [540, 58, 1.5], [620, 96, 1.3], [720, 52, 1.8], [854, 84, 1.2], [920, 46, 1.1],
      [110, 162, 1.2], [196, 118, 1.0], [374, 174, 1.4], [508, 132, 1.0], [628, 184, 1.3],
      [846, 152, 1.5], [920, 204, 1.3], [80, 290, 1.1], [236, 338, 1.4], [422, 352, 1.2],
      [566, 308, 1.0], [704, 340, 1.4], [874, 312, 1.2]
    ].map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(255,255,255,0.78)" />`).join("");
  }

  function buildArtemisTrajectorySvg(snapshot) {
    const points = ARTEMIS_PROFILE.pathPoints;
    const progress = snapshot.statusKey === "scheduled" ? 0.01 : snapshot.statusKey === "complete" ? 1 : snapshot.missionFraction;
    const marker = getPathPointAtFraction(points, progress);
    const pathD = buildPathString(points);
    const labelX = clamp(marker.x + 16, 24, 820);
    const labelY = clamp(marker.y - 18, 38, 386);
    const milestoneDots = ARTEMIS_PROFILE.phases.map((phase) => {
      const point = getPathPointAtFraction(points, phase.end);
      return `<circle cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="4.5" fill="#f8fafc" stroke="rgba(15,23,42,0.75)" stroke-width="2"></circle>`;
    }).join("");
    return `
      <svg viewBox="0 0 980 420" role="img" aria-label="Artemis II projected Earth-Moon flight path">
        <defs>
          <linearGradient id="artemisPathBase" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#60a5fa"></stop><stop offset="45%" stop-color="#f97316"></stop><stop offset="100%" stop-color="#fbbf24"></stop>
          </linearGradient>
          <radialGradient id="artemisEarthGrad" cx="36%" cy="32%">
            <stop offset="0%" stop-color="#bfdbfe"></stop><stop offset="55%" stop-color="#2563eb"></stop><stop offset="100%" stop-color="#0f172a"></stop>
          </radialGradient>
          <radialGradient id="artemisMoonGrad" cx="34%" cy="28%">
            <stop offset="0%" stop-color="#f8fafc"></stop><stop offset="55%" stop-color="#cbd5e1"></stop><stop offset="100%" stop-color="#475569"></stop>
          </radialGradient>
          <filter id="artemisGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="blur"></feGaussianBlur>
            <feMerge><feMergeNode in="blur"></feMergeNode><feMergeNode in="SourceGraphic"></feMergeNode></feMerge>
          </filter>
        </defs>
        <rect x="0" y="0" width="980" height="420" fill="transparent"></rect>
        ${buildTrajectoryStars()}
        <circle cx="182" cy="220" r="58" fill="url(#artemisEarthGrad)" stroke="rgba(191,219,254,0.55)" stroke-width="2.5"></circle>
        <circle cx="792" cy="196" r="34" fill="url(#artemisMoonGrad)" stroke="rgba(248,250,252,0.35)" stroke-width="2"></circle>
        <text x="126" y="300" fill="rgba(191,219,254,0.92)" font-size="13" font-weight="700">Earth</text>
        <text x="758" y="248" fill="rgba(248,250,252,0.92)" font-size="13" font-weight="700">Moon</text>
        <text x="36" y="36" fill="rgba(148,163,184,0.9)" font-size="12" font-weight="700" letter-spacing="1.1px">PROJECTED LIVE POSITION</text>
        <path d="${pathD}" fill="none" stroke="rgba(148,163,184,0.24)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"></path>
        <path d="${pathD}" pathLength="100" fill="none" stroke="url(#artemisPathBase)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"></path>
        <path d="${pathD}" pathLength="100" fill="none" stroke="#fde68a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${Math.max(1, progress * 100).toFixed(2)} 100" opacity="0.7"></path>
        ${milestoneDots}
        <circle cx="${marker.x.toFixed(1)}" cy="${marker.y.toFixed(1)}" r="14" fill="rgba(251,146,60,0.22)" filter="url(#artemisGlow)"></circle>
        <circle cx="${marker.x.toFixed(1)}" cy="${marker.y.toFixed(1)}" r="8" fill="#f97316" stroke="#fff7ed" stroke-width="3"></circle>
        <rect x="${labelX}" y="${labelY - 18}" rx="10" ry="10" width="140" height="34" fill="rgba(15,23,42,0.84)" stroke="rgba(251,146,60,0.4)"></rect>
        <text x="${labelX + 12}" y="${labelY + 4}" fill="#fed7aa" font-size="12" font-weight="700">${escapeHtml(snapshot.phase.label)}</text>
        <text x="36" y="388" fill="rgba(148,163,184,0.95)" font-size="11">Launch: ${escapeHtml(fmt(ARTEMIS_PROFILE.launchTime))}</text>
        <text x="624" y="388" fill="rgba(148,163,184,0.95)" font-size="11">Projected tracker based on NASA's published nominal 10-day profile</text>
      </svg>`;
  }

  function renderArtemisTrajectory(snapshot) {
    const mount = $("#artemisTrajectoryGraphic");
    if (mount) mount.innerHTML = buildArtemisTrajectorySvg(snapshot);
  }

  // ============================================================
  // Feed parsing
  // ============================================================
  function normalizeArtemisArticles(input) {
    return (Array.isArray(input) ? input : [])
      .filter((item) => /artemis\s*ii/i.test(`${item?.title || ""} ${item?.summary || ""}`))
      .sort((l, r) => new Date(r.published_at || 0) - new Date(l.published_at || 0));
  }

  function normalizeOfficialArtemisEntries(input, sourceLabel) {
    return (Array.isArray(input) ? input : []).map((item) => {
      const rawTitle = typeof item?.title === "string" ? item.title : item?.title?.rendered;
      const rawSummary = typeof item?.summary === "string" ? item.summary : typeof item?.excerpt === "string" ? item.excerpt : item?.excerpt?.rendered;
      const publishedAt = item?.published_at || item?.publishedAt || item?.date_gmt || item?.date;
      const dateValue = typeof publishedAt === "string" && /Z$/.test(publishedAt) ? publishedAt : publishedAt ? `${publishedAt}Z` : "";
      return {
        id: item?.id || item?.link || rawTitle,
        title: decodeHtmlToText(rawTitle || "Artemis II update"),
        summary: decodeHtmlToText(rawSummary || ""),
        url: item?.url || item?.link || ARTEMIS_PROFILE.missionUrl,
        published_at: dateValue,
        news_site: item?.news_site || item?.source || sourceLabel
      };
    }).filter((item) => /artemis\s*(ii|2)/i.test(`${item.title} ${item.summary}`));
  }

  function deriveArtemisWatchItems(articles) {
    const cautionPattern = /(troubleshoot|issue|warning|problem|fault|anomaly|hold|delay|scrub|abort|leak|comm|communication|toilet|concern)/i;
    return articles.filter((a) => cautionPattern.test(`${a.title || ""} ${a.summary || ""}`)).slice(0, 4);
  }

  function buildArtemisPayload({ officialUpdates = [], officialBriefings = [], externalArticles = [], fetchedAt = Date.now(), source = "direct" } = {}) {
    const nasaBlogs = normalizeOfficialArtemisEntries(officialUpdates, "NASA Blog");
    const nasaPosts = normalizeOfficialArtemisEntries(officialBriefings, "NASA");
    const external = normalizeArtemisArticles(externalArticles).slice(0, 8);
    const updates = uniqueBy([...nasaBlogs, ...nasaPosts, ...external].sort((l, r) => new Date(r.published_at || 0) - new Date(l.published_at || 0)), (i) => i.url || i.title).slice(0, 10);
    const watchItems = deriveArtemisWatchItems(uniqueBy([...nasaBlogs, ...nasaPosts, ...external], (i) => i.url || i.title));
    const stripItems = updates.slice(0, 7).map((item) => ({
      title: summarizeText(item.title, 74),
      label: item.news_site || "Mission feed",
      when: item.published_at ? formatAbbrevRelative(Date.now() - new Date(item.published_at).getTime()) : ""
    }));
    return {
      officialUpdates: nasaBlogs, officialBriefings: nasaPosts, externalArticles: external, updates, watchItems, stripItems,
      latestArticle: updates[0] || nasaBlogs[0] || nasaPosts[0] || external[0] || null,
      fetchedAt, source, missionUrl: ARTEMIS_PROFILE.missionUrl, coverageUrl: ARTEMIS_PROFILE.coverageUrl, trackUrl: ARTEMIS_PROFILE.trackUrl
    };
  }

  async function fetchArtemisOfficialPayload() {
    const configuredBase = String(localStorage.getItem("jas_artemis_worker_base") || "").trim().replace(/\/+$/, "");
    const candidates = [];
    if (configuredBase) candidates.push(`${configuredBase}/v1/artemis/updates`);
    candidates.push("/v1/artemis/updates");
    for (const candidate of uniqueBy(candidates, (i) => i)) {
      try {
        const payload = await fetchJSON(candidate);
        if (payload?.officialUpdates || payload?.officialBriefings || payload?.ok) {
          return {
            officialUpdates: payload.officialUpdates || payload.updates || [],
            officialBriefings: payload.officialBriefings || payload.briefings || [],
            fetchedAt: payload.fetchedAt || Date.now(),
            source: payload.source || "worker"
          };
        }
      } catch {}
    }
    const [blogs, posts] = await Promise.all([
      fetchJSON("https://www.nasa.gov/wp-json/wp/v2/nasa-blog?categories=2918&per_page=8&_fields=id,date_gmt,link,title,excerpt"),
      fetchJSON("https://www.nasa.gov/wp-json/wp/v2/posts?categories=2918&per_page=6&_fields=id,date_gmt,link,title,excerpt,modified_gmt")
    ]);
    return { officialUpdates: blogs, officialBriefings: posts, fetchedAt: Date.now(), source: "direct" };
  }

  function syncArtemisMedia(snapshot) {
    const scrubber = $("#artemisProgressScrubber");
    const scrubberMeta = $("#artemisScrubberMeta");
    const video = $("#artemisFlightVideo");
    const fractionPercent = clamp(snapshot.missionFraction * 100, 0, 100);
    if (scrubber) scrubber.value = fractionPercent.toFixed(1);
    if (scrubberMeta) {
      scrubberMeta.textContent = artemisPreviewFraction == null
        ? (snapshot.statusKey === "active" ? `Live: ${snapshot.phase.label}` : snapshot.statusKey === "scheduled" ? `T-${formatCompactDuration(snapshot.timeToLaunchMs)}` : "Mission complete")
        : `Preview: ${snapshot.phase.label}`;
    }
    if (video) {
      if (video.getAttribute("src") !== ARTEMIS_PROFILE.officialVideo) video.setAttribute("src", ARTEMIS_PROFILE.officialVideo);
      const syncVideoPosition = () => {
        if (!Number.isFinite(video.duration) || video.duration <= 0) return;
        const targetTime = clamp(snapshot.missionFraction * video.duration, 0, Math.max(0, video.duration - 0.25));
        if (Math.abs(video.currentTime - targetTime) > 1.4) video.currentTime = targetTime;
      };
      if (video.readyState >= 1) syncVideoPosition();
      else video.onloadedmetadata = syncVideoPosition;
    }
    if ($("#artemisMissionLink")) $("#artemisMissionLink").href = ARTEMIS_PROFILE.missionUrl;
    if ($("#artemisCoverageLink")) $("#artemisCoverageLink").href = ARTEMIS_PROFILE.coverageUrl;
    if ($("#artemisTrackLink")) $("#artemisTrackLink").href = ARTEMIS_PROFILE.trackUrl;
    if ($("#artemisPathLink")) $("#artemisPathLink").href = ARTEMIS_PROFILE.officialPathUrl;
    if ($("#artemisEyesLink")) $("#artemisEyesLink").href = ARTEMIS_PROFILE.nasaEyesUrl;
    if ($("#artemisCommandMeta")) $("#artemisCommandMeta").textContent = artemisPreviewFraction == null ? "Official video" : "Preview mode";
  }

  function renderArtemisUpdates(payload) {
    const updatesMount = $("#artemisUpdates");
    const alertsMount = $("#artemisAlerts");
    if (!updatesMount || !alertsMount) return;
    const articles = payload?.updates || [];
    const watchItems = payload?.watchItems || [];
    if (!articles.length) {
      updatesMount.innerHTML = `<div class="artemis-empty"><strong>Live Artemis coverage is still warming up.</strong> Official NASA mission updates and external reporting will appear here as soon as the feed returns results for Artemis II.</div>`;
    } else {
      updatesMount.innerHTML = articles.slice(0, 6).map((article) => `
        <div class="artemis-update-item">
          <div>
            <div class="artemis-update-title"><a href="${escapeHtml(article.url || ARTEMIS_PROFILE.missionUrl)}" target="_blank" rel="noopener">${escapeHtml(article.title || "Artemis II update")}</a></div>
            <div class="artemis-update-summary">${escapeHtml(summarizeText(article.summary || "No summary available."))}</div>
          </div>
          <div class="artemis-update-meta">${escapeHtml(article.news_site || "Mission feed")}<br>${escapeHtml(article.published_at ? fmt(article.published_at) : "")}</div>
        </div>`).join("");
    }
    if (!watchItems.length) {
      alertsMount.innerHTML = `<div class="artemis-empty"><strong>No active caution items detected.</strong> Recent Artemis II headlines look nominal. This panel will surface troubleshooting or anomaly-style updates when they appear.</div>`;
    } else {
      alertsMount.innerHTML = watchItems.map((item) => `
        <div class="artemis-alert-item">
          <div class="artemis-alert-badge-row"><span class="badge watch">WATCH</span></div>
          <div class="artemis-alert-title"><a href="${escapeHtml(item.url || ARTEMIS_PROFILE.missionUrl)}" target="_blank" rel="noopener">${escapeHtml(item.title || "Flight note")}</a></div>
          <div class="artemis-alert-meta">${escapeHtml(item.news_site || "Mission feed")} • ${escapeHtml(item.published_at ? fmt(item.published_at) : "")}</div>
          <div class="artemis-alert-summary">${escapeHtml(summarizeText(item.summary || "No summary available.", 180))}</div>
        </div>`).join("");
    }
    setMeta($("#artemisUpdatesMeta"), payload?.fetchedAt ? `${payload.source === "worker" ? "Worker" : payload.source === "direct" ? "NASA direct" : "Feed"} • ${formatAbbrevRelative(Date.now() - new Date(payload.fetchedAt).getTime())}` : "Feed offline");
  }

  function renderArtemisTracker(payload) {
    const snapshot = artemisPreviewFraction == null ? getArtemisSnapshot(new Date()) : getArtemisPreviewSnapshot(artemisPreviewFraction);
    const statusCopy = getArtemisStatusCopy(snapshot, payload || {});
    const badge = $("#artemisStatusBadge");
    if (badge) { badge.className = `badge ${statusCopy.badgeClass}`; badge.textContent = statusCopy.badgeText; }
    if ($("#artemisStatusHeadline")) $("#artemisStatusHeadline").textContent = statusCopy.headline;
    if ($("#artemisStatusNote")) $("#artemisStatusNote").textContent = statusCopy.note;
    if ($("#artemisLastUpdated")) $("#artemisLastUpdated").textContent = payload?.fetchedAt ? `${fmt(payload.fetchedAt)} • ${formatAbbrevRelative(Date.now() - new Date(payload.fetchedAt).getTime())}` : "Static profile";
    if ($("#artemisMeta")) {
      $("#artemisMeta").textContent = artemisPreviewFraction == null
        ? `Official NASA feed • ${payload?.source === "worker" ? "worker-backed" : payload?.source === "direct" ? "direct" : "nominal profile"} • 15m refresh`
        : `Preview mode • day ${(snapshot.missionFraction * ARTEMIS_PROFILE.durationDays).toFixed(1)} • drag scrubber again to inspect another phase`;
    }
    renderArtemisTrajectory(snapshot);
    renderArtemisPhaseChips(snapshot);
    renderArtemisEventStrip(payload || { stripItems: [] });
    renderArtemisStats(snapshot);
    renderArtemisTimeline(snapshot);
    syncArtemisMedia(snapshot);
    renderArtemisUpdates(payload || { articles: [], watchItems: [], fetchedAt: 0 });
  }

  function initArtemisControls() {
    const scrubber = $("#artemisProgressScrubber");
    if (!scrubber || scrubber.dataset.ready === "1") return;
    scrubber.dataset.ready = "1";
    const applyPreview = () => {
      artemisPreviewFraction = clamp(Number(scrubber.value) / 100, 0, 1);
      renderArtemisTracker(artemisTrackerData || { updates: [], watchItems: [], stripItems: [], fetchedAt: 0 });
      if (artemisPreviewResetTimer) clearTimeout(artemisPreviewResetTimer);
      artemisPreviewResetTimer = setTimeout(() => {
        artemisPreviewFraction = null;
        renderArtemisTracker(artemisTrackerData || { updates: [], watchItems: [], stripItems: [], fetchedAt: 0 });
      }, 8000);
    };
    scrubber.addEventListener("input", applyPreview);
    scrubber.addEventListener("change", applyPreview);
  }

  async function loadArtemisTracker(forceRefresh = false) {
    const cached = readCache(CACHE.artemis.key);
    if (cached?.data) { artemisTrackerData = cached.data; renderArtemisTracker(artemisTrackerData); }
    else renderArtemisTracker({ articles: [], watchItems: [], fetchedAt: 0 });
    if (!forceRefresh && isFresh(cached, CACHE.artemis.ttlMs)) return;
    try {
      const articlesUrl = `${SNAPI_ARTICLES}?limit=10&search=${encodeURIComponent("Artemis II")}`;
      const [official, result] = await Promise.all([fetchArtemisOfficialPayload(), fetchJSON(articlesUrl)]);
      const payload = buildArtemisPayload({
        officialUpdates: official.officialUpdates,
        officialBriefings: official.officialBriefings,
        externalArticles: result.results || result,
        fetchedAt: official.fetchedAt || Date.now(),
        source: official.source || "direct"
      });
      artemisTrackerData = payload;
      writeCache(CACHE.artemis.key, payload);
      renderArtemisTracker(payload);
    } catch {
      if (!cached?.data) renderArtemisTracker({ updates: [], watchItems: [], stripItems: [], fetchedAt: 0 });
    }
  }

  // ============================================================
  // Data-driven mission catalogue (story cards)
  // ============================================================
  const esc = escapeHtml;

  // The live Artemis II telemetry block. Kept identical (same element IDs) so
  // the tracker engine above drives it unchanged — it is just injected from
  // here instead of living in the static HTML, and only for the mission that
  // opts in via tracker: "artemis2".
  function artemisTrackerSection() {
    return `
      <section class="mission-tracker">
        <div class="mission-tracker-head"><span class="badge active-mission">LIVE</span> Live mission tracker</div>
        <div class="mission-meta-row"><span id="artemisMeta">Official NASA feed • 15m refresh</span></div>

        <div class="artemis-banner">
          <div class="artemis-banner-copy">
            <!-- The headline is the one line that changes meaningfully as the
                 tracker refreshes; the panels around it re-render every minute
                 and would be unbearable to announce. -->
            <div role="status" aria-live="polite">
              <div class="artemis-banner-title" id="artemisStatusHeadline">Loading Artemis II mission tracker…</div>
              <div class="artemis-banner-note" id="artemisStatusNote">Projected position updates every minute from mission elapsed time. External updates refresh every 15 minutes.</div>
            </div>
          </div>
          <div class="artemis-banner-meta">
            <div class="artemis-banner-label">Last mission feed update</div>
            <div id="artemisLastUpdated">—</div>
          </div>
        </div>

        <div class="artemis-event-strip-shell"><div class="artemis-event-strip" id="artemisEventStrip"></div></div>
        <div class="artemis-phase-chips" id="artemisPhaseChips"></div>

        <div class="artemis-layout">
          <div class="artemis-column">
            <section class="artemis-panel">
              <div class="artemis-panel-head">
                <span>Projected Flight Path</span>
                <div class="artemis-panel-links">
                  <a class="btn small" id="artemisEyesLink" href="https://eyes.nasa.gov/apps/solar-system/#/sc_artemis_2?lighting=flood&surfaceMapTiling=true" target="_blank" rel="noopener">NASA Eyes</a>
                  <a class="btn small" id="artemisPathLink" href="https://svs.gsfc.nasa.gov/20412/" target="_blank" rel="noopener">Flight Path</a>
                  <a class="btn small" id="artemisTrackLink" href="https://www.nasa.gov/missions/artemis-ii/arow/" target="_blank" rel="noopener">Track Orion</a>
                </div>
              </div>
              <div class="artemis-trajectory-stage">
                <div id="artemisTrajectoryGraphic" class="artemis-trajectory-graphic" aria-live="polite"></div>
              </div>
              <div class="artemis-reference-card">
                <img id="artemisReferenceImage" src="https://svs.gsfc.nasa.gov/vis/a020000/a020400/a020412/Artemis-II-Trajectory-Thumbnail_Small.jpg" alt="NASA Artemis II nominal mission flight path illustration" loading="lazy" />
                <div>
                  <div class="artemis-reference-kicker">Official NASA reference</div>
                  <div class="artemis-reference-title">Earth orbits, translunar injection, lunar flyby, Earth return</div>
                  <div class="artemis-reference-note">The marker in the tracker above is a projected live position based on NASA's published 10-day Artemis II profile and the mission clock.</div>
                </div>
              </div>
            </section>

            <section class="artemis-panel artemis-command-panel">
              <div class="artemis-panel-head">
                <span>Mission Control Feed</span>
                <span class="meta" id="artemisCommandMeta">Official video</span>
              </div>
              <div class="artemis-video-frame">
                <video id="artemisFlightVideo" controls muted preload="metadata" poster="https://svs.gsfc.nasa.gov/vis/a020000/a020400/a020412/Artemis-II-Trajectory-Thumbnail_Small.jpg">
                  <source src="https://svs.gsfc.nasa.gov/vis/a020000/a020400/a020412/jsc2025m000169_Artemis_II_Mission_Map_720.mp4" type="video/mp4" />
                </video>
                <div class="artemis-video-caption">NASA SVS mission path animation. The scrubber below stays synchronized to the live projected mission fraction and can be dragged to preview other phases.</div>
              </div>
              <div class="artemis-scrubber-wrap">
                <div class="artemis-scrubber-top">
                  <span>Mission progress scrubber</span>
                  <span class="artemis-scrubber-meta" id="artemisScrubberMeta">Live mission clock</span>
                </div>
                <input id="artemisProgressScrubber" class="artemis-scrubber" type="range" min="0" max="100" value="0" step="0.1" aria-label="Artemis II mission progress scrubber" />
                <div class="artemis-scrubber-labels">
                  <span>Launch</span><span>Earth orbit</span><span>Lunar flyby</span><span>Return</span><span>Splashdown</span>
                </div>
              </div>
              <div class="artemis-command-links">
                <a class="artemis-command-link" id="artemisMissionLink" href="https://www.nasa.gov/mission/artemis-ii/" target="_blank" rel="noopener">
                  <strong>Mission page</strong>
                  <span>Official NASA Artemis II overview and multimedia</span>
                </a>
                <a class="artemis-command-link" id="artemisCoverageLink" href="https://www.nasa.gov/missions/artemis/artemis-2/nasa-sets-coverage-for-artemis-ii-moon-mission/" target="_blank" rel="noopener">
                  <strong>Coverage schedule</strong>
                  <span>Launch, downlinks, lunar flyby, and splashdown coverage plan</span>
                </a>
              </div>
            </section>
          </div>

          <div class="artemis-column">
            <section class="artemis-panel">
              <div class="artemis-panel-head"><span>Mission Updates</span><span class="meta" id="artemisUpdatesMeta">Official NASA + external</span></div>
              <div id="artemisUpdates" class="artemis-updates"></div>
            </section>
            <section class="artemis-panel">
              <div class="artemis-panel-head"><span>Trajectory Stats</span><span class="meta" id="artemisPhaseMeta">Loading</span></div>
              <div id="artemisStats" class="artemis-stats-grid"></div>
            </section>
            <section class="artemis-panel">
              <div class="artemis-panel-head"><span>Mission Timeline</span><span class="meta">Nominal</span></div>
              <div id="artemisTimeline" class="artemis-timeline"></div>
            </section>
            <section class="artemis-panel">
              <div class="artemis-panel-head"><span>Watch Items</span><span class="meta">Flight notes</span></div>
              <div id="artemisAlerts" class="artemis-alerts"></div>
            </section>
          </div>
        </div>
      </section>`;
  }

  function listCard(fallbackTitle, block, cls) {
    if (!block || !Array.isArray(block.items) || !block.items.length) return "";
    const head = block.heading || fallbackTitle;
    return `
      <section class="story-card ${cls}">
        <h4 class="story-card-h">${esc(head)}</h4>
        <ul class="story-ul">${block.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
      </section>`;
  }

  function missionStoryHTML(m) {
    const overline = [m.crewed ? "Crewed" : "Uncrewed", m.operator || m.agency, m.vehicle, m.when]
      .filter(Boolean).map(esc).join(" &middot; ");

    // A stub entry (title + date only) renders a clean placeholder.
    const hasDetail = (m.story && m.story.length) || m.firsts || m.challenges || m.legacy ||
      (m.stats && m.stats.length) || (m.crew && m.crew.length) || (m.links && m.links.length);
    if (!m.significance && !hasDetail) {
      return `<div class="mission-overline">${overline}</div>
        <p class="mission-soon-note">Full mission story coming soon.</p>`;
    }
    const lead = m.significance ? `<p class="story-lead">${esc(m.significance)}</p>` : "";
    if (!hasDetail) return `<div class="mission-overline">${overline}</div>${lead}`;

    // Finished missions open with the recap, which carries the story beats and the stat tiles.
    const recap = window.MissionRecap && MissionRecap.applies(m) ? MissionRecap.html(m) : "";
    // Missions with launches still to come open with the live launch tracker.
    const launch = window.MissionLaunch && MissionLaunch.applies(m) ? MissionLaunch.html(m) : "";
    // Active probes get a "where it is now" panel, filled only if /api/probes tracks them.
    const probe = window.MissionProbe && MissionProbe.applies(m) ? MissionProbe.html(m) : "";
    const beats = (m.story || []).map((b) => `
      <div class="story-beat">
        <span class="beat-dot" aria-hidden="true"></span>
        <div class="beat-body">
          <div class="beat-head">${b.date ? `<span class="beat-date">${esc(b.date)}</span>` : ""}${esc(b.heading)}</div>
          <p>${esc(b.body)}</p>
        </div>
      </div>`).join("");
    const stats = (m.stats || []).map((s) => `
      <div class="artemis-stat">
        <div class="artemis-stat-label">${esc(s.label)}</div>
        <div class="artemis-stat-value">${esc(s.value)}</div>
        ${s.note ? `<div class="artemis-stat-note">${esc(s.note)}</div>` : ""}
      </div>`).join("");
    const crew = (m.crew || []).map((c) => `<li><strong>${esc(c.name)}</strong><span>${esc(c.role)}</span></li>`).join("");
    const links = (m.links || []).map((l) => `
      <a class="artemis-command-link" href="${esc(l.url)}" target="_blank" rel="noopener">
        <strong>${esc(l.label)}</strong>${l.note ? `<span>${esc(l.note)}</span>` : ""}
      </a>`).join("");

    return `
      <div class="mission-overline">${overline}</div>
      ${lead}
      ${probe}
      ${launch}
      ${recap}
      <div class="story-grid">
        <div class="story-main">
          ${beats && !recap ? `<section class="story-section"><h3 class="story-h">The story</h3><div class="story-beats">${beats}</div></section>` : ""}
          ${listCard("Challenges faced", m.challenges, "is-challenge")}
        </div>
        <aside class="story-side">
          ${listCard("Accomplishments & firsts", m.firsts, "is-first")}
          ${listCard("Key takeaways & legacy", m.legacy, "is-legacy")}
          ${stats && !recap ? `<section class="story-card"><h4 class="story-card-h">By the numbers</h4><div class="artemis-stats-grid">${stats}</div></section>` : ""}
          ${crew ? `<section class="story-card"><h4 class="story-card-h">Crew</h4><ul class="mission-crew">${crew}</ul></section>` : ""}
          ${links ? `<section class="story-card"><h4 class="story-card-h">Explore</h4><div class="mission-links">${links}</div></section>` : ""}
        </aside>
      </div>`;
  }

  function missionCardHTML(m) {
    return `
      <section class="mission" id="${esc(m.id)}" data-crewed="${m.crewed ? "1" : "0"}">
        <details class="mission-details">
          <summary class="mission-summary">
            <span class="mission-emoji" aria-hidden="true">${m.emoji || "🚀"}</span>
            <div class="mission-id">
              <div class="mission-name">${esc(m.name)}</div>
              <div class="mission-tagline">${esc(m.tagline || "")}</div>
              <div class="mission-sub">${[m.operator || m.agency, m.when].filter(Boolean).map(esc).join(" · ")}</div>
            </div>
            <span class="mission-type ${m.crewed ? "is-crewed" : "is-robotic"}">${m.crewed ? "Crewed" : "Uncrewed"}</span>
            <span class="badge ${esc(m.status?.cls || "profile")}">${esc(m.status?.label || "")}</span>
            <span class="mission-chevron" aria-hidden="true">▾</span>
          </summary>
          <div class="mission-body">
            ${missionStoryHTML(m)}
            ${m.tracker === "artemis2" ? artemisTrackerSection() : ""}
          </div>
        </details>
      </section>`;
  }

  // ============================================================
  // Filter + render — grouped by interest (nation / company)
  // ============================================================
  const GROUPS = [["nasa", "NASA"], ["intl", "International"], ["commercial", "Commercial"]];
  const GROUP_LABEL = Object.fromEntries(GROUPS);
  let missionFilter = "all";

  // The catalogue is fetched from data/missions.json rather than shipped as a
  // script, so ~450 KB of mission prose doesn't block first paint. Populated
  // once by boot() before anything renders. Schema: data/README.md.
  let MISSIONS = [];

  // Order within a group: still-flying / upcoming missions first ("live"),
  // then completed/lost missions in chronological order. The sort key is read
  // from the `when` string (year, plus month when present), so entries can be
  // authored in any order in the data file.
  const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  const missionKey = (m) => {
    const w = String(m.when || "");
    const y = w.match(/\d{4}/);
    const mo = w.toLowerCase().match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/);
    return (y ? +y[0] : 9999) * 100 + (mo ? MONTHS[mo[1]] : 0);
  };
  const isLive = (m) => m.status && m.status.cls !== "complete" && m.status.cls !== "lost";
  const sortMissions = (list) => list.slice().sort((a, b) => (isLive(b) - isLive(a)) || (missionKey(a) - missionKey(b)));

  function renderFilterTabs() {
    const mount = $("#missionsFilter");
    if (!mount) return;
    const all = MISSIONS;
    const count = (k) => (k === "all" ? all.length : all.filter((m) => m.group === k).length);
    const tabs = [["all", "All missions"], ...GROUPS].filter(([k]) => k === "all" || count(k) > 0);
    mount.innerHTML = tabs
      .map(([k, label]) => `<button type="button" class="mission-tab ${k === missionFilter ? "active" : ""}" data-filter="${k}">${label}<span class="n">${count(k)}</span></button>`)
      .join("");
  }

  function hydrateArtemisIfPresent() {
    if (!$("#artemisTrajectoryGraphic")) return;
    initArtemisControls();
    if (artemisTrackerData) renderArtemisTracker(artemisTrackerData);
    else loadArtemisTracker();
  }

  // Render the list, with group section headers when viewing "All".
  function renderMissions() {
    const mount = $("#missionsList");
    if (!mount) return;
    const all = MISSIONS;
    const list = missionFilter === "all" ? all : all.filter((m) => m.group === missionFilter);
    if (!list.length) {
      mount.innerHTML = `<p class="mission-soon-note">No missions in this group yet.</p>`;
      return;
    }
    let html = "";
    if (missionFilter === "all") {
      const order = [...GROUPS.map(([k]) => k), "other"];
      for (const key of order) {
        const sub = sortMissions(list.filter((m) => (GROUP_LABEL[m.group] ? m.group : "other") === key));
        if (!sub.length) continue;
        html += `<h2 class="missions-group-head">${esc(GROUP_LABEL[key] || "Other")}<span class="missions-group-count">${sub.length}</span></h2>`;
        html += sub.map(missionCardHTML).join("");
      }
    } else {
      html = sortMissions(list).map(missionCardHTML).join("");
    }
    mount.innerHTML = html;
    hydrateArtemisIfPresent();
  }

  // ============================================================
  // Boot
  // ============================================================
  async function boot() {
    // Delegated, so it can be wired before the tabs themselves exist.
    const filterBar = $("#missionsFilter");
    if (filterBar) filterBar.addEventListener("click", (ev) => {
      const btn = ev.target.closest(".mission-tab");
      if (!btn || btn.dataset.filter === missionFilter) return;
      missionFilter = btn.dataset.filter;
      renderFilterTabs();
      renderMissions();
    });

    // `toggle` doesn't bubble, so listen in the capture phase to catch every card opening.
    const list = $("#missionsList");
    if (list) list.addEventListener("toggle", (ev) => {
      if (!ev.target.open) return;
      window.MissionRecap?.hydrate(ev.target);
      window.MissionLaunch?.hydrate(ev.target);
      window.MissionProbe?.hydrate(ev.target);
    }, true);

    try {
      const res = await fetch("/data/missions.json");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data) || !data.length) throw new Error("empty catalogue");
      MISSIONS = data;
    } catch {
      const mount = $("#missionsList");
      if (mount) {
        mount.innerHTML = `<p class="mission-soon-note">The mission catalogue couldn't be loaded just now. Please refresh to try again.</p>`;
      }
      return;
    }

    renderFilterTabs();
    renderMissions();
    setInterval(() => renderArtemisTracker(artemisTrackerData || { articles: [], watchItems: [], fetchedAt: 0 }), 60 * 1000);
    setInterval(() => loadArtemisTracker(true), CACHE.artemis.ttlMs);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
