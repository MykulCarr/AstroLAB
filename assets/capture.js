/* ============================================================
   AstroLAB — Phone capture (NexYZ through-the-eyepiece)
   Uses getUserMedia for a live view, captures a photo (ImageCapture
   or canvas) or video (MediaRecorder), generates a thumbnail, and
   uploads to the Observatory via /api/upload.
   ============================================================ */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const TOKEN_KEY = "astrolab_admin_token";

  let stream = null, track = null;
  let facing = "environment", mode = "photo";
  let recorder = null, chunks = [], recStart = 0, recTimer = null;
  let captured = null, capturedKind = null, capturedExt = "jpg";

  const token = () => { try { return localStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; } };

  /* ---------- gate ---------- */
  function initGate() {
    $("#capGateBtn").addEventListener("click", () => {
      const v = $("#capGateInput").value.trim();
      if (!v) return;
      try { localStorage.setItem(TOKEN_KEY, v); } catch {}
      unlock();
    });
    $("#capGateInput").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#capGateBtn").click(); });
    if (token()) unlock();
  }
  function unlock() {
    $("#capGate").classList.add("adm-hidden");
    $("#capApp").classList.remove("adm-hidden");
    startCamera();
  }

  /* ---------- camera ---------- */
  async function startCamera() {
    stopStream();
    const msg = $("#capCamMsg");
    msg.textContent = "Starting camera…";
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false
      });
      $("#capVideo").srcObject = stream;
      track = stream.getVideoTracks()[0];
      msg.textContent = "";
      setupCapabilities();
    } catch (e) {
      msg.textContent = "Camera unavailable — allow camera access (and use HTTPS). " + (e.message || "");
    }
  }
  function stopStream() {
    if (recorder && recorder.state === "recording") { try { recorder.stop(); } catch {} }
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null; track = null;
  }

  function setupCapabilities() {
    const caps = track.getCapabilities ? track.getCapabilities() : {};
    const zw = $("#capZoomWrap"), zi = $("#capZoom");
    if (caps.zoom && caps.zoom.max > caps.zoom.min) {
      zw.hidden = false;
      zi.min = caps.zoom.min; zi.max = caps.zoom.max; zi.step = caps.zoom.step || 0.1;
      zi.value = track.getSettings().zoom || caps.zoom.min;
      zi.oninput = () => { track.applyConstraints({ advanced: [{ zoom: Number(zi.value) }] }).catch(() => {}); };
    } else { zw.hidden = true; }
    const torch = $("#capTorch");
    if (caps.torch) {
      torch.hidden = false;
      torch.onclick = () => {
        const on = torch.dataset.on === "1";
        track.applyConstraints({ advanced: [{ torch: !on }] }).then(() => { torch.dataset.on = on ? "0" : "1"; torch.style.background = on ? "" : "rgba(139,92,246,.5)"; }).catch(() => {});
      };
    } else { torch.hidden = true; }
  }

  /* ---------- capture ---------- */
  async function capturePhoto() {
    let blob = null;
    try {
      if (window.ImageCapture && track) blob = await new ImageCapture(track).takePhoto();
    } catch {}
    if (!blob) {
      const v = $("#capVideo");
      const cv = document.createElement("canvas");
      cv.width = v.videoWidth; cv.height = v.videoHeight;
      cv.getContext("2d").drawImage(v, 0, 0);
      blob = await new Promise((r) => cv.toBlob(r, "image/jpeg", 0.92));
    }
    capturedExt = (blob.type.includes("png")) ? "png" : "jpg";
    showReview(blob, "image");
  }

  function pickMime() {
    return ["video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]
      .find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || "";
  }
  function startRec() {
    if (!stream) return;
    const mime = pickMime();
    chunks = [];
    try { recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream); }
    catch { $("#capCamMsg").textContent = "Video recording not supported on this browser."; return; }
    recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    recorder.onstop = () => {
      const type = recorder.mimeType || mime || "video/webm";
      capturedExt = type.includes("mp4") ? "mp4" : "webm";
      showReview(new Blob(chunks, { type }), "video");
    };
    recorder.start();
    recStart = Date.now();
    $("#capShutter").classList.add("rec");
    $("#capRec").hidden = false;
    recTimer = setInterval(() => {
      const s = Math.floor((Date.now() - recStart) / 1000);
      $("#capTime").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    }, 500);
  }
  function stopRec() {
    if (recorder && recorder.state === "recording") recorder.stop();
    $("#capShutter").classList.remove("rec");
    $("#capRec").hidden = true;
    clearInterval(recTimer);
  }

  /* ---------- review ---------- */
  function showReview(blob, kind) {
    captured = blob; capturedKind = kind;
    const url = URL.createObjectURL(blob);
    $("#capPreview").innerHTML = kind === "video"
      ? `<video src="${url}" controls playsinline></video>`
      : `<img src="${url}" alt="capture preview" />`;
    if (!$("#capTitle").value && kind) $("#capDate").value = new Date().toISOString().slice(0, 10);
    $("#capStage").classList.add("adm-hidden");
    $("#capReview").classList.remove("adm-hidden");
  }
  function retake() {
    captured = null;
    $("#capReview").classList.add("adm-hidden");
    $("#capStage").classList.remove("adm-hidden");
    if (!stream) startCamera();
  }

  /* ---------- thumbnail ---------- */
  function imageThumb(blob) {
    return new Promise((res) => {
      const img = new Image(); const url = URL.createObjectURL(blob);
      img.onload = () => {
        const max = 640, sc = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement("canvas"); cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        cv.toBlob((b) => { URL.revokeObjectURL(url); res(b); }, "image/jpeg", 0.82);
      };
      img.onerror = () => { URL.revokeObjectURL(url); res(null); };
      img.src = url;
    });
  }
  function videoThumb(blob) {
    return new Promise((res) => {
      const v = document.createElement("video"); const url = URL.createObjectURL(blob);
      let done = false; const fin = (b) => { if (done) return; done = true; URL.revokeObjectURL(url); res(b); };
      v.muted = true; v.preload = "metadata";
      v.onloadeddata = () => { try { v.currentTime = Math.min(0.5, (v.duration || 1) * 0.1); } catch { fin(null); } };
      v.onseeked = () => {
        const max = 640, sc = Math.min(1, max / Math.max(v.videoWidth, v.videoHeight));
        const cv = document.createElement("canvas"); cv.width = Math.round(v.videoWidth * sc); cv.height = Math.round(v.videoHeight * sc);
        cv.getContext("2d").drawImage(v, 0, 0, cv.width, cv.height);
        cv.toBlob((b) => fin(b), "image/jpeg", 0.82);
      };
      v.onerror = () => fin(null);
      v.src = url;
    });
  }

  /* ---------- upload ---------- */
  function status(kind, text) { const el = $("#capStatus"); el.className = `adm-status show ${kind}`; el.textContent = text; }

  async function upload() {
    if (!captured) { status("err", "Capture something first."); return; }
    if (!$("#capTitle").value.trim() || !$("#capTarget").value.trim()) { status("err", "Add a title and target."); return; }
    if (captured.size > 95 * 1024 * 1024) { status("err", "Clip is over ~95 MB — record a shorter one (chunked upload isn't available here yet)."); return; }

    const btn = $("#capUpload"); btn.disabled = true;
    status("busy", "Generating thumbnail…");
    const thumb = await (capturedKind === "video" ? videoThumb(captured) : imageThumb(captured)).catch(() => null);

    const fd = new FormData();
    fd.append("file", captured, `nexyz-${Date.now()}.${capturedExt}`);
    if (thumb) fd.append("thumb", thumb, "thumb.jpg");
    fd.append("meta", JSON.stringify({
      title: $("#capTitle").value.trim(), target: $("#capTarget").value.trim(), type: $("#capType").value,
      media: capturedKind === "video" ? "video" : "image", captureDate: $("#capDate").value || new Date().toISOString().slice(0, 10),
      telescope: "NexStar 8SE", camera: "NexYZ + iPhone", focalLength: "Afocal · eyepiece",
      filter: "None", processing: "In-browser phone capture", location: "",
      tags: $("#capTags").value.split(",").map((t) => t.trim()).filter(Boolean),
      notes: $("#capNotes").value.trim(), featured: $("#capFeatured").checked
    }));

    status("busy", "Uploading…");
    try {
      const r = await fetch("/api/upload", { method: "POST", headers: { Authorization: `Bearer ${token()}` }, body: fd });
      if (r.status === 401) { status("err", "Wrong passphrase — re-enter it."); btn.disabled = false; return; }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      status("ok", "✓ Uploaded! It's live in the Observatory.");
      // reset for another shot
      ["capTitle", "capTarget", "capTags", "capNotes"].forEach((id) => $("#" + id).value = "");
      $("#capFeatured").checked = false;
      setTimeout(retake, 900);
    } catch (e) { status("err", "Upload failed: " + e.message); }
    finally { btn.disabled = false; }
  }

  /* ---------- boot ---------- */
  function boot() {
    initGate();
    $("#capModeToggle").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      mode = b.dataset.mode;
      $("#capModeToggle").querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b));
    }));
    $("#capFlip").addEventListener("click", () => { facing = facing === "environment" ? "user" : "environment"; startCamera(); });
    $("#capShutter").addEventListener("click", () => {
      if (mode === "photo") capturePhoto();
      else (recorder && recorder.state === "recording") ? stopRec() : startRec();
    });
    // Crosshair: centre an alignment star on the phone screen instead of squinting at the eyepiece.
    $("#capCrossBtn").addEventListener("click", (e) => {
      const on = $("#capCross").hidden;
      $("#capCross").hidden = !on;
      e.currentTarget.setAttribute("aria-pressed", String(on));
    });
    $("#capRetake").addEventListener("click", retake);
    $("#capUpload").addEventListener("click", upload);
    window.addEventListener("pagehide", stopStream);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
