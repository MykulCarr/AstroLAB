/* ============================================================
   AstroLAB — Admin upload
   Passphrase-gated. Generates a client-side thumbnail (image or
   video frame). Small files go through /api/upload; files over the
   threshold use chunked multipart (mpu-create / mpu-part / mpu-complete).
   ============================================================ */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const TOKEN_KEY = "astrolab_admin_token";
  const MULTIPART_THRESHOLD = 80 * 1024 * 1024; // files over this use chunked upload
  const CHUNK = 25 * 1024 * 1024;               // per-part size (uniform except last)

  let file = null;

  const PRESETS = {
    neximage: { camera: "NexImage 20", focalLength: "5080mm (f/25, 2.5× Barlow)", filter: "UV/IR cut", processing: "AutoStakkert!3 + RegiStax 6" },
    nexyz: { camera: "NexYZ + iPhone", focalLength: "Afocal · 25mm eyepiece", filter: "None", processing: "Sequator + Snapseed" }
  };

  /* ---------- gate ---------- */
  const token = () => { try { return localStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; } };
  const setToken = (t) => { try { localStorage.setItem(TOKEN_KEY, t); } catch {} };
  const clearToken = () => { try { localStorage.removeItem(TOKEN_KEY); } catch {} };
  const showApp = () => { $("#admGate").classList.add("adm-hidden"); $("#admApp").classList.remove("adm-hidden"); loadStorage(); };

  async function loadStorage() {
    const el = $("#admStorage"); if (!el) return;
    try {
      const r = await fetch("/api/storage", { headers: { Authorization: `Bearer ${token()}` } });
      if (!r.ok) throw new Error();
      const d = await r.json();
      const gb = d.bytes / 1073741824, quota = d.quota / 1073741824, pct = Math.min(100, d.bytes / d.quota * 100);
      el.innerHTML = `
        <div class="adm-storage-top"><span class="lbl">Storage used</span><span class="val"><b>${gb.toFixed(2)} GB</b> of ${quota.toFixed(0)} GB · ${d.count} files</span></div>
        <div class="adm-bar"><div class="adm-bar-fill${pct > 85 ? " warn" : ""}" style="width:${pct.toFixed(1)}%"></div></div>`;
    } catch { el.innerHTML = ""; }
  }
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
    const big = f.size > MULTIPART_THRESHOLD;
    $("#admPreview").innerHTML = (isVideo
      ? `<video src="${url}" controls></video>`
      : `<img src="${url}" alt="preview" />`)
      + `<div class="fname">${f.name} · ${(f.size / 1048576).toFixed(1)} MB · ${isVideo ? "video" : "image"}${big ? " · large file — chunked upload" : ""}</div>`;
    $("#admPreview").classList.add("show");
    if (!$("#fTitle").value) $("#fTitle").value = f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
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

  const blobToBase64 = (blob) => new Promise((res) => {
    const r = new FileReader();
    r.onloadend = () => res(String(r.result || "").split(",")[1] || "");
    r.onerror = () => res("");
    r.readAsDataURL(blob);
  });

  /* ---------- upload paths ---------- */
  function status(kind, msg) { const el = $("#admStatus"); el.className = `adm-status show ${kind}`; el.textContent = msg; }

  async function apiJSON(path, payload) {
    const res = await fetch(path, { method: "POST", headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (res.status === 401) throw new Error("401");
    if (!res.ok) throw new Error(`HTTP ${res.status} — ${(await res.text()).slice(0, 120)}`);
    return res.json();
  }

  async function uploadSimple(f, thumbBlob, meta) {
    const fd = new FormData();
    fd.append("file", f);
    if (thumbBlob) fd.append("thumb", thumbBlob, "thumb.jpg");
    fd.append("meta", JSON.stringify(meta));
    status("busy", "Uploading…");
    const res = await fetch("/api/upload", { method: "POST", headers: { Authorization: `Bearer ${token()}` }, body: fd });
    if (res.status === 401) throw new Error("401");
    if (!res.ok) throw new Error(`HTTP ${res.status} — ${(await res.text()).slice(0, 120)}`);
    return res.json();
  }

  async function uploadMultipart(f, thumbBlob, meta) {
    status("busy", "Starting chunked upload…");
    const { key, uploadId, id } = await apiJSON("/api/mpu-create", { filename: f.name, contentType: f.type, target: meta.target, title: meta.title, captureDate: meta.captureDate });
    const total = Math.ceil(f.size / CHUNK);
    const parts = [];
    for (let i = 0; i < total; i++) {
      const chunk = f.slice(i * CHUNK, Math.min(f.size, (i + 1) * CHUNK));
      status("busy", `Uploading part ${i + 1} of ${total}… (${Math.round(((i) / total) * 100)}%)`);
      const res = await fetch(`/api/mpu-part?key=${encodeURIComponent(key)}&uploadId=${encodeURIComponent(uploadId)}&part=${i + 1}`, {
        method: "PUT", headers: { Authorization: `Bearer ${token()}` }, body: chunk
      });
      if (res.status === 401) throw new Error("401");
      if (!res.ok) throw new Error(`part ${i + 1} failed (HTTP ${res.status})`);
      const p = await res.json();
      parts.push({ partNumber: p.partNumber, etag: p.etag });
    }
    status("busy", "Finalizing…");
    const thumb = thumbBlob ? await blobToBase64(thumbBlob) : "";
    return apiJSON("/api/mpu-complete", { key, uploadId, id, parts, meta, thumb });
  }

  /* ---------- submit ---------- */
  function initForm() {
    $("#admForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!file) { status("err", "Pick a photo or video first."); return; }
      for (const id of ["fTitle", "fTarget", "fType", "fDate"]) {
        if (!$("#" + id).value.trim()) { status("err", "Fill in the required fields (★)."); return; }
      }

      const meta = {
        title: $("#fTitle").value.trim(), target: $("#fTarget").value.trim(), type: $("#fType").value,
        media: file.type.startsWith("video/") ? "video" : "image", captureDate: $("#fDate").value,
        telescope: $("#fTelescope").value.trim(), camera: $("#fCamera").value.trim(),
        focalLength: $("#fFocal").value.trim(), filter: $("#fFilter").value.trim(),
        exposure: $("#fExposure").value.trim(), seeing: $("#fSeeing").value.trim(),
        bortle: $("#fBortle").value.trim(), processing: $("#fProcessing").value.trim(),
        location: $("#fLocation").value.trim(), notes: $("#fNotes").value.trim(),
        tags: $("#fTags").value.split(",").map((t) => t.trim()).filter(Boolean),
        featured: $("#fFeatured").checked
      };

      const btn = $("#admSubmit");
      btn.disabled = true;
      status("busy", "Generating thumbnail…");
      const thumbBlob = await makeThumb(file).catch(() => null);

      try {
        if (file.size > MULTIPART_THRESHOLD) await uploadMultipart(file, thumbBlob, meta);
        else await uploadSimple(file, thumbBlob, meta);
        status("ok", `✓ Uploaded "${meta.title}". It's live in the gallery.`);
        loadStorage();
        $("#admForm").reset();
        document.querySelectorAll(".adm-preset").forEach((x) => x.classList.remove("active"));
        $("#admPreview").classList.remove("show"); $("#admPreview").innerHTML = "";
        file = null;
      } catch (err) {
        status("err", err.message === "401" ? "Wrong passphrase — check it and try again." : `Upload failed: ${err.message}`);
      } finally {
        btn.disabled = false;
      }
    });
  }

  function boot() { initGate(); initPresets(); initFile(); initForm(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
