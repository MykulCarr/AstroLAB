/* ============================================================
   AstroLAB — Telescope operator console
   Talks to the local bridge (HTTP/JSON) which relays NexStar
   commands to the mount over TCP.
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

  let base = "";          // bridge URL
  let timer = null;
  let rate = 5;

  const setDot = (cls) => { $("#telDot").className = "tel-dot" + (cls ? " " + cls : ""); };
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

  /* ---------- connect + poll ---------- */
  function connect() {
    base = $("#telUrl").value.trim().replace(/\/+$/, "");
    if (!base) return;
    refresh(true);
    if (timer) clearInterval(timer);
    timer = setInterval(() => refresh(false), 1000);
  }

  async function refresh(first) {
    try {
      const s = await getStatus();
      $("#telOffline").hidden = true;
      $("#telConsole").hidden = false;
      const sim = s.kind === "simulator";
      setDot(s.connected === false ? "err" : sim ? "sim" : "ok");
      $("#telStatus").textContent = s.connected === false
        ? `Bridge up, mount not connected${s.error ? " (" + s.error + ")" : ""}`
        : sim ? "Connected · simulator" : `Connected · ${s.kind} ${s.version || ""}`.trim();
      $("#telRA").textContent = Number.isFinite(s.ra) ? fmtRA(s.ra) : "—";
      $("#telDec").textContent = Number.isFinite(s.dec) ? fmtDec(s.dec) : "—";
      $("#telAz").textContent = fmtAA(s.az);
      $("#telAlt").textContent = fmtAA(s.alt);
      $("#telVer").textContent = `${s.kind || "—"} ${s.version || ""}`.trim();
      $("#telState").innerHTML = s.slewing ? `<span class="tel-pill slew">● Slewing</span>` : `<span class="tel-pill idle">● Idle</span>`;
      const tr = $("#telTrack"); if (document.activeElement !== tr) tr.checked = !!s.tracking;
    } catch (e) {
      setDot("err");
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

  function boot() {
    $("#telTarget").innerHTML = TARGETS.map(([name, raH, dec], i) => `<option value="${i}">${name}</option>`).join("");
    $("#telConnect").addEventListener("click", connect);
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
    // auto-try the default localhost bridge
    connect();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
