/* ============================================================
   AstroLAB — Admin upload
   Passphrase-gated client. The passphrase is validated server-side
   by /api/upload; here it's just stored and sent as a Bearer token.
   ============================================================ */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const TOKEN_KEY = "astrolab_admin_token";

  let file = null;

  /* ---------- gate ---------- */
  function token() { try { return localStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; } }
  function setToken(t) { try { localStorage.setItem(TOKEN_KEY, t); } catch {} }
  function clearToken() { try { localStorage.removeItem(TOKEN_KEY); } catch {} }

  function showApp() { $("#admGate").classList.add("adm-hidden"); $("#admApp").classList.remove("adm-hidden"); }
  function showGate() { $("#admApp").classList.add("adm-hidden"); $("#admGate").classList.remove("adm-hidden"); }

  function initGate() {
    $("#admGateBtn").addEventListener("click", () => {
      const v = $("#admGateInput").value.trim();
      if (!v) return;
      setToken(v);
      showApp();
    });
    $("#admGateInput").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#admGateBtn").click(); });
    $("#admSignout").addEventListener("click", () => { clearToken(); $("#admGateInput").value = ""; showGate(); });
    if (token()) showApp(); else showGate();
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
    $("#admPreview").innerHTML = (isVideo
      ? `<video src="${url}" controls></video>`
      : `<img src="${url}" alt="preview" />`) + `<div class="fname">${f.name} · ${(f.size / 1048576).toFixed(1)} MB · ${isVideo ? "video" : "image"}</div>`;
    $("#admPreview").classList.add("show");
    // auto-fill media + title guess
    if (!$("#fTitle").value) $("#fTitle").value = f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
  }

  /* ---------- submit ---------- */
  function status(kind, msg) {
    const el = $("#admStatus");
    el.className = `adm-status show ${kind}`;
    el.textContent = msg;
  }

  function initForm() {
    $("#admForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!file) { status("err", "Pick a photo or video first."); return; }
      const required = ["fTitle", "fTarget", "fType", "fDate"];
      for (const id of required) {
        if (!$("#" + id).value.trim()) { status("err", "Fill in the required fields (★)."); return; }
      }

      const fd = new FormData();
      fd.append("file", file);
      const fields = {
        title: $("#fTitle").value.trim(),
        target: $("#fTarget").value.trim(),
        type: $("#fType").value,
        media: file.type.startsWith("video/") ? "video" : "image",
        captureDate: $("#fDate").value,
        telescope: $("#fTelescope").value.trim(),
        camera: $("#fCamera").value.trim(),
        focalLength: $("#fFocal").value.trim(),
        filter: $("#fFilter").value.trim(),
        exposure: $("#fExposure").value.trim(),
        seeing: $("#fSeeing").value.trim(),
        bortle: $("#fBortle").value.trim(),
        processing: $("#fProcessing").value.trim(),
        location: $("#fLocation").value.trim(),
        notes: $("#fNotes").value.trim(),
        tags: $("#fTags").value.split(",").map(t => t.trim()).filter(Boolean),
        featured: $("#fFeatured").checked
      };
      fd.append("meta", JSON.stringify(fields));

      const btn = $("#admSubmit");
      btn.disabled = true;
      status("busy", "Uploading…");
      try {
        const res = await fetch("/api/upload", { method: "POST", headers: { Authorization: `Bearer ${token()}` }, body: fd });
        if (res.status === 401) { status("err", "Wrong passphrase — check it and try again."); btn.disabled = false; return; }
        if (!res.ok) throw new Error(`HTTP ${res.status} — ${(await res.text()).slice(0, 120)}`);
        const out = await res.json().catch(() => ({}));
        status("ok", `✓ Uploaded "${fields.title}". It's live in the gallery.`);
        $("#admForm").reset();
        $("#admPreview").classList.remove("show");
        $("#admPreview").innerHTML = "";
        file = null;
      } catch (err) {
        status("err", `Upload failed: ${err.message}. (Is the R2 backend deployed yet?)`);
      } finally {
        btn.disabled = false;
      }
    });
  }

  function boot() { initGate(); initFile(); initForm(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
