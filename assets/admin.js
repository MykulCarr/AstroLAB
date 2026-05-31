/* ============================================================
   AstroLAB — Admin upload
   Passphrase-gated. Generates a client-side thumbnail (image or
   video frame) and uploads it alongside the full file.
   ============================================================ */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const TOKEN_KEY = "astrolab_admin_token";
  const MAX_SIMPLE = 95 * 1024 * 1024; // ~Function request limit; big-file path comes later

  let file = null;

  const PRESETS = {
    neximage: { camera: "NexImage 20", focalLength: "5080mm (f/25, 2.5× Barlow)", filter: "UV/IR cut", processing: "AutoStakkert!3 + RegiStax 6" },
    nexyz: { camera: "NexYZ + iPhone", focalLength: "Afocal · 25mm eyepiece", filter: "None", processing: "Sequator + Snapseed" }
  };

  /* ---------- gate ---------- */
  const token = () => { try { return localStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; } };
  const setToken = (t) => { try { localStorage.setItem(TOKEN_KEY, t); } catch {} };
  const clearToken = () => { try { localStorage.removeItem(TOKEN_KEY); } catch {} };
  const showApp = () => { $("#admGate").classList.add("adm-hidden"); $("#admApp").classList.remove("adm-hidden"); };
  const showGate = () => { $("#admApp").classList.add("adm-hidden"); $("#admGate").classList.remove("adm-hidden"); };

  function initGate() {
    $("#admGateBtn").addEventListener("click", () => {
      const v = $("#admGateInput").value.trim();
      if (!v) return;
      setToken(v); showApp();
    });
    $("#admGateInput").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#admGateBtn").click(); });
    $("#admSignout").addEventListener("click", () => { clearToken(); $("#admGateInput").value = ""; showGate(); });
    token() ? showApp() : showGate();
  }

  /* ---------- presets ---------- */
  function initPresets() {
    document.querySelectorAll(".adm-preset").forEach((b) => {
      b.addEventListener("click", () => {
        const p = PRESETS[b.dataset.preset];
        if (!p) return;
        $("#fCamera").value = p.camera;
        $("#fFocal").value = p.focalLength;
        $("#fFilter").value = p.filter;
        $("#fProcessing").value = p.processing;
        document.querySelectorAll(".adm-preset").forEach((x) => x.classList.toggle("active", x === b));
      });
    });
  }

  /* ---------- file picker + preview ---------- */
  function initFile() {
    const input = $("#admFile");
    const drop = $("#admDrop");
    drop.addEventListener("click", () => input.click());
    drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.style.borderColor = "var(--accent)"; });
    drop.addEventListener("dragleave", () => { drop.style.borderColor = ""; });
    drop.addEventListener("drop", (e) => {
      e.preventDefault(); drop.style.borderColor = "";
      if (e.dataTransfer.files[0]) { input.files = e.dataTransfer.files; onFile(input.files[0]); }
    });
    input.addEventListener("change", () => { if (input.files[0]) onFile(input.files[0]); });
  }

  function onFile(f) {
    file = f;
    const isVideo = f.type.startsWith("video/");
    const url = URL.createObjectURL(f);
    const big = f.size > MAX_SIMPLE;
    $("#admPreview").innerHTML = (isVideo
      ? `<video src="${url}" controls></video>`
      : `<img src="${url}" alt="preview" />`)
      + `<div class="fname">${f.name} · ${(f.size / 1048576).toFixed(1)} MB · ${isVideo ? "video" : "image"}${big ? ' · <span style="color:#fca5a5">over ~95 MB — big-file upload coming soon</span>' : ""}</div>`;
    $("#admPreview").classList.add("show");
    if (!$("#fTitle").value) $("#fTitle").value = f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
    if (!$("#fType").value || isVideo) { /* leave as-is */ }
  }

  /* ---------- thumbnail generation ---------- */
  function makeImageThumb(f) {
    return new Promise((res) => {
      const img = new Image();
      const url = URL.createObjectURL(f);
      img.onload = () => {
        const max = 640, scale = Math.min(1, max / Math.max(img.width, img.height));
        const cw = Math.round(img.width * scale), ch = Math.round(img.height * scale);
        const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
        cv.getContext("2d").drawImage(img, 0, 0, cw, ch);
        cv.toBlob((b) => { URL.revokeObjectURL(url); res(b); }, "image/jpeg", 0.82);
      };
      img.onerror = () => { URL.revokeObjectURL(url); res(null); };
      img.src = url;
    });
  }
  function makeVideoThumb(f) {
    return new Promise((res) => {
      const v = document.createElement("video");
      const url = URL.createObjectURL(f);
      let done = false;
      const finish = (b) => { if (done) return; done = true; URL.revokeObjectURL(url); res(b); };
      v.muted = true; v.preload = "metadata";
      v.onloadeddata = () => { try { v.currentTime = Math.min(1, (v.duration || 2) * 0.1); } catch { finish(null); } };
      v.onseeked = () => {
        const max = 640, scale = Math.min(1, max / Math.max(v.videoWidth, v.videoHeight));
        const cw = Math.round(v.videoWidth * scale), ch = Math.round(v.videoHeight * scale);
        const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
        cv.getContext("2d").drawImage(v, 0, 0, cw, ch);
        cv.toBlob((b) => finish(b), "image/jpeg", 0.82);
      };
      v.onerror = () => finish(null);
      v.src = url;
    });
  }
  const makeThumb = (f) => f.type.startsWith("video/") ? makeVideoThumb(f) : makeImageThumb(f);

  /* ---------- submit ---------- */
  function status(kind, msg) { const el = $("#admStatus"); el.className = `adm-status show ${kind}`; el.textContent = msg; }

  function initForm() {
    $("#admForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!file) { status("err", "Pick a photo or video first."); return; }
      if (file.size > MAX_SIMPLE) { status("err", "File is over ~95 MB. The big-file (chunked) upload path is coming next — please keep it under 95 MB for now."); return; }
      for (const id of ["fTitle", "fTarget", "fType", "fDate"]) {
        if (!$("#" + id).value.trim()) { status("err", "Fill in the required fields (★)."); return; }
      }

      const btn = $("#admSubmit");
      btn.disabled = true;
      status("busy", "Generating thumbnail…");
      const thumbBlob = await makeThumb(file).catch(() => null);

      const fd = new FormData();
      fd.append("file", file);
      if (thumbBlob) fd.append("thumb", thumbBlob, "thumb.jpg");
      fd.append("meta", JSON.stringify({
        title: $("#fTitle").value.trim(), target: $("#fTarget").value.trim(), type: $("#fType").value,
        media: file.type.startsWith("video/") ? "video" : "image", captureDate: $("#fDate").value,
        telescope: $("#fTelescope").value.trim(), camera: $("#fCamera").value.trim(),
        focalLength: $("#fFocal").value.trim(), filter: $("#fFilter").value.trim(),
        exposure: $("#fExposure").value.trim(), seeing: $("#fSeeing").value.trim(),
        bortle: $("#fBortle").value.trim(), processing: $("#fProcessing").value.trim(),
        location: $("#fLocation").value.trim(), notes: $("#fNotes").value.trim(),
        tags: $("#fTags").value.split(",").map((t) => t.trim()).filter(Boolean),
        featured: $("#fFeatured").checked
      }));

      status("busy", "Uploading…");
      try {
        const res = await fetch("/api/upload", { method: "POST", headers: { Authorization: `Bearer ${token()}` }, body: fd });
        if (res.status === 401) { status("err", "Wrong passphrase — check it and try again."); btn.disabled = false; return; }
        if (!res.ok) throw new Error(`HTTP ${res.status} — ${(await res.text()).slice(0, 120)}`);
        await res.json().catch(() => ({}));
        status("ok", `✓ Uploaded "${$("#fTitle").value.trim()}". It's live in the gallery.`);
        $("#admForm").reset();
        document.querySelectorAll(".adm-preset").forEach((x) => x.classList.remove("active"));
        $("#admPreview").classList.remove("show"); $("#admPreview").innerHTML = "";
        file = null;
      } catch (err) {
        status("err", `Upload failed: ${err.message}`);
      } finally {
        btn.disabled = false;
      }
    });
  }

  function boot() { initGate(); initPresets(); initFile(); initForm(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
