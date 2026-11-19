/* ============================================================
   AstroLAB — Telescope operator console
   Talks to the local bridge (HTTP/JSON), which relays commands to
   the mount over TCP using the Celestron AUX packet protocol.
   ============================================================ */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);

  const TARGETS = [
    ["— select a target —", null, null],
    ["Vega", 18.615, 38.78], ["Arcturus", 14.261, 19.18], ["Polaris", 2.530, 89.26],
    ["Sirius", 6.752, -16.72], ["Betelgeuse", 5.919, 7.41], ["Albireo (double star)", 19.512, 27.96],
    ["M13 — Hercules Cluster", 16.695, 36.46], ["M31 — Andromeda Galaxy", 0.712, 41.27],
    ["M42 — Orion Nebula", 5.588, -5.39], ["M45 — Pleiades", 3.783, 24.12],
    ["M57 — Ring Nebula", 18.893, 33.03], ["M27 — Dumbbell Nebula", 19.993, 22.72],
    ["M51 — Whirlpool Galaxy", 13.498, 47.20], ["M81 — Bode's Galaxy", 9.926, 69.07],
    ["Double Cluster", 2.333, 57.13]
  ];

  // Bright, well-distributed stars for sync-based alignment [name, RA hours, Dec deg]
  const ALIGN_STARS = [
    ["Vega", 18.615, 38.78], ["Arcturus", 14.261, 19.18], ["Capella", 5.278, 45.99],
    ["Deneb", 20.690, 45.28], ["Altair", 19.846, 8.87], ["Sirius", 6.752, -16.72],
    ["Betelgeuse", 5.919, 7.41], ["Rigel", 5.242, -8.20], ["Procyon", 7.655, 5.22],
    ["Pollux", 7.755, 28.03], ["Regulus", 10.139, 11.97], ["Spica", 13.420, -11.16],
    ["Antares", 16.490, -26.43], ["Aldebaran", 4.599, 16.51], ["Polaris", 2.530, 89.26]
  ];

  let base = "";          // bridge URL
  let timer = null;
  let rate = 5;
  let mountMine = false;  // we hold the mount (drives the Connect/Disconnect toggle)

  // Shared with the global topbar badge (assets/astro-shell.js): record that a
  // bridge is in use + where, so other pages can opt in to showing mount status.
  // Only pages that find a *recent* record will probe localhost at all.
  const BRIDGE_KEY = "astrolab_bridge_v1";
  const rememberBridge = (url) => {
    try { localStorage.setItem(BRIDGE_KEY, JSON.stringify({ url, ts: Date.now() })); } catch {}
  };

  const setDot = (cls) => { $("#telDot").className = "tel-dot" + (cls ? " " + cls : ""); };
  const setBadge = (state, text, busy) => {
    const b = $("#telStatusBadge");
    if (!b) return;
    b.className = "tel-statusbadge " + state + (busy ? " busy" : "");
    $("#telStatusBadgeText").textContent = text;
  };
  const msg = (kind, text) => { const el = $("#telMsg"); el.className = "tel-msg " + kind; el.textContent = text; };

  /* ---------- formatting ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  function fmtRA(deg) {
    let h = deg / 15; const H = Math.floor(h); let m = (h - H) * 60; const M = Math.floor(m); const S = Math.round((m - M) * 60);
    return `${H}h ${pad(M)}m ${pad(S)}s`;
  }
  function fmtDec(deg) {
    const s = deg < 0 ? "−" : "+"; const a = Math.abs(deg); const D = Math.floor(a); let m = (a - D) * 60; const M = Math.floor(m); const S = Math.round((m - M) * 60);
    return `${s}${D}° ${pad(M)}′ ${pad(S)}″`;
  }
  const fmtAA = (d) => (d == null ? "—" : `${d.toFixed(1)}°`);

  /* ---------- bridge calls ---------- */
  async function post(path, payload) {
    const r = await fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload || {}) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  }
  async function getStatus() {
    const r = await fetch(base + "/status", { cache: "no-store" });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  }

  /* ---------- connect + poll ----------
     Polling just watches the bridge; Connect/Disconnect tells the bridge to
     take or release the mount (it only talks to one app at a time, so
     "Disconnect" frees it for CPWI/SkyPortal without stopping the bridge). */
  function startPolling() {
    base = $("#telUrl").value.trim().replace(/\/+$/, "");
    if (!base) return;
    refresh(true);
    if (timer) clearInterval(timer);
    timer = setInterval(() => refresh(false), 1000);
  }
  function connect() {
    startPolling();
    post("/connect", {}).then(() => refresh(false)).catch(() => {}); // older bridges: no-op
  }
  function disconnect() {
    post("/disconnect", {}).then(() => refresh(false)).catch(() => msg("err", "Disconnect failed."));
  }

  async function refresh(first) {
    try {
      const s = await getStatus();
      rememberBridge(base);   // bridge reachable → let other pages know
      $("#telOffline").hidden = true;
      $("#telConsole").hidden = false;
      const sim = s.kind === "simulator";
      mountMine = s.connected !== false;
      $("#telConnect").textContent = mountMine ? "Disconnect" : "Connect";
      setDot(s.released ? "" : s.connected === false ? "err" : sim ? "sim" : "ok");
      $("#telStatus").textContent = s.released
        ? "Mount released — free for other apps. Connect to take it back."
        : s.connected === false
          ? `Bridge up, mount not connected${s.error ? " (" + s.error + ")" : ""}`
          : sim ? "Connected · simulator" : `Connected · ${s.kind} ${s.version || ""}`.trim();
      // Top-of-page badge mirrors the same state, with motion/tracking hints.
      if (s.released) setBadge("warn", "Mount released");
      else if (s.connected === false) setBadge("warn", "Bridge up · mount off");
      else {
        const hint = s.slewing ? " · slewing" : s.tracking ? " · tracking" : "";
        setBadge(sim ? "sim" : "ok", (sim ? "Simulator" : "Connected") + hint, !!s.slewing);
      }
      $("#telRA").textContent = Number.isFinite(s.ra) ? fmtRA(s.ra) : "—";
      $("#telDec").textContent = Number.isFinite(s.dec) ? fmtDec(s.dec) : "—";
      $("#telAz").textContent = fmtAA(s.az);
      $("#telAlt").textContent = fmtAA(s.alt);
      $("#telVer").textContent = `${s.kind || "—"} ${s.version || ""}`.trim();
      $("#telState").innerHTML = s.slewing ? `<span class="tel-pill slew">● Slewing</span>` : `<span class="tel-pill idle">● Idle</span>`;
      $("#telAligned").innerHTML = s.aligned
        ? `<span class="tel-pill idle">● Aligned${s.syncPoints ? ` · ${s.syncPoints} pt${s.syncPoints > 1 ? "s" : ""}` : ""}</span>`
        : `<span class="tel-pill none">○ Not aligned</span>`;
      const tr = $("#telTrack"); if (document.activeElement !== tr) tr.checked = !!s.tracking;
    } catch (e) {
      mountMine = false;
      $("#telConnect").textContent = "Connect";
      setDot("err");
      setBadge("offline", "Bridge offline");
      $("#telStatus").textContent = "Can't reach bridge — is it running?";
      if (first) { $("#telConsole").hidden = true; $("#telOffline").hidden = false; }
    }
  }

  /* ---------- controls ---------- */
  function bindDpad() {
    document.querySelectorAll(".tel-dir[data-axis]").forEach((btn) => {
      const axis = btn.dataset.axis, dir = Number(btn.dataset.dir);
      const start = (e) => { e.preventDefault(); btn.classList.add("active"); post("/slew", { axis, dir, rate }).catch(() => msg("err", "Slew command failed.")); };
      const stop = () => { btn.classList.remove("active"); post("/slew", { axis, dir: 0, rate: 0 }).catch(() => {}); };
      btn.addEventListener("mousedown", start);
      btn.addEventListener("touchstart", start, { passive: false });
      ["mouseup", "mouseleave", "touchend", "touchcancel"].forEach((ev) => btn.addEventListener(ev, stop));
    });
    $("#telDpadStop").addEventListener("click", abort);
  }

  async function abort() {
    document.querySelectorAll(".tel-dir.active").forEach((b) => b.classList.remove("active"));
    try { await post("/stop", {}); msg("ok", "Stopped."); } catch { msg("err", "Stop command failed!"); }
  }

  async function gotoEq(ra, dec) {
    if (!Number.isFinite(ra) || !Number.isFinite(dec)) { msg("err", "Enter valid coordinates."); return; }
    try { await post("/goto", { ra, dec }); msg("ok", `Slewing to ${fmtRA(ra)} ${fmtDec(dec)}…`); }
    catch { msg("err", "GoTo command failed."); }
  }

  /* ---------- alignment ---------- */
  function useLocation() {
    const el = $("#telSiteMsg");
    if (!navigator.geolocation) { el.textContent = "No geolocation — type lat/lon."; return; }
    el.textContent = "Locating…";
    navigator.geolocation.getCurrentPosition(
      (p) => { $("#telLat").value = p.coords.latitude.toFixed(3); $("#telLon").value = p.coords.longitude.toFixed(3); sendSite(p.coords.latitude, p.coords.longitude); },
      () => { el.textContent = "Location denied — type lat/lon."; }
    );
  }
  async function sendSite(lat, lon) {
    const el = $("#telSiteMsg");
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) { el.textContent = "Enter valid lat/lon."; return; }
    try { await post("/setsite", { lat, lon }); el.textContent = `✓ Sent ${lat.toFixed(2)}, ${lon.toFixed(2)}`; }
    catch { el.textContent = "Failed to send site."; }
  }
  async function alignSync() {
    const s = ALIGN_STARS[Number($("#telAlignStar").value)];
    const el = $("#telAlignMsg");
    if (!s) return;
    try { await post("/sync", { ra: s[1] * 15, dec: s[2] }); el.textContent = `✓ Synced on ${s[0]}`; }
    catch { el.textContent = "Sync failed."; }
  }

  // Eyepiece/Barlow/filter tool — opens a self-contained helper in a modal.
  // The iframe src is set on first open so the tool only loads when needed.
  function wireEyepieceTool() {
    const dlg = $("#telEyepieceModal");
    const frame = $("#telEyepieceFrame");
    const openBtn = $("#telEyepieceOpen");
    if (!dlg || !frame || !openBtn || typeof dlg.showModal !== "function") return;
    openBtn.addEventListener("click", () => {
      if (!frame.src) frame.src = "/telescope/eyepiece-tool";
      dlg.showModal();
    });
    $("#telEyepieceClose").addEventListener("click", () => dlg.close());
    // Click on the backdrop (outside the dialog box) closes it.
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  }

  function boot() {
    $("#telTarget").innerHTML = TARGETS.map(([name, raH, dec], i) => `<option value="${i}">${name}</option>`).join("");
    $("#telConnect").addEventListener("click", () => (mountMine ? disconnect() : connect()));
    $("#telUrl").addEventListener("keydown", (e) => { if (e.key === "Enter") connect(); });
    $("#telRate").addEventListener("input", (e) => { rate = Number(e.target.value); $("#telRateVal").textContent = rate; });
    bindDpad();
    $("#telAbort").addEventListener("click", abort);
    $("#telGoBtn").addEventListener("click", () => {
      const t = TARGETS[Number($("#telTarget").value)];
      if (!t || t[1] == null) { msg("err", "Pick a target first."); return; }
      gotoEq(t[1] * 15, t[2]); // RA hours → degrees
    });
    $("#telGoCoord").addEventListener("click", () => gotoEq(parseFloat($("#telRAin").value) * 15, parseFloat($("#telDecin").value)));
    $("#telTrack").addEventListener("change", (e) => post("/tracking", { on: e.target.checked }).catch(() => msg("err", "Tracking toggle failed.")));
    $("#telAlignStar").innerHTML = ALIGN_STARS.map(([n], i) => `<option value="${i}">${n}</option>`).join("");
    $("#telSiteBtn").addEventListener("click", useLocation);
    $("#telSiteManual").addEventListener("click", () => sendSite(parseFloat($("#telLat").value), parseFloat($("#telLon").value)));
    $("#telAlignGoto").addEventListener("click", () => { const s = ALIGN_STARS[Number($("#telAlignStar").value)]; if (s) gotoEq(s[1] * 15, s[2]); });
    $("#telAlignSync").addEventListener("click", alignSync);
    wireEyepieceTool();
    // auto-try the default localhost bridge — poll only, so a reload doesn't
    // steal the mount back if you released it for another app
    startPolling();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
