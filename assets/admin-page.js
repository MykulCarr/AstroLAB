/* /admin — the owner's page: health, jobs (with run now), open questions, the Skywatch
   review queue, and the two settings (email alert rules, site notice). Everything it calls is under
   /api/admin/*, behind Cloudflare Access; see functions/api/admin/. Settings are
   edited as a draft with a live preview and one Save. */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const when = (iso) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const ago = (iso) => {
    const m = Math.round((Date.now() - Date.parse(iso)) / 6e4);
    return m < 60 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`;
  };
  const api = async (path, init = {}) => {
    const r = await fetch(`/api/admin/${path}`, { ...init, headers: { "content-type": "application/json", ...init.headers } });
    const body = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, body };
  };

  // ---- Health ------------------------------------------------------------
  async function loadHealth() {
    $("#apChecked").textContent = "Checking…";
    const { ok, body: h } = await api("health");
    if (!ok) { $("#apChecked").textContent = h.error || "Could not load health."; return; }
    $("#apChecked").textContent = `Checked ${when(h.checkedAt)}`;

    $("#apProblems").innerHTML = h.problems.length
      ? h.problems.map((p) => `<li class="bad">⚠ ${esc(p)}</li>`).join("")
      : `<li class="good">✓ None. The health job has nothing open.</li>`;

    $("#apSnapshots").innerHTML = h.snapshots.map((s) => `<div class="ap-row">
        <span>${esc(s.label)}</span>
        <span class="ap-muted">${s.updated ? `${when(s.updated)} · ${ago(s.updated)}` : "never written"}</span>
        <span class="ap-chip ${s.ok ? "good" : "bad"}">${s.ok ? "fresh" : "stale"}</span>
      </div>`).join("");

    $("#apJobs").innerHTML = h.jobs.error ? `<p class="ap-muted">${esc(h.jobs.error)}</p>` : h.jobs.map((j) => {
      const l = j.last, done = l && l.status === "completed";
      const state = !l ? "no runs yet" : !done ? `running (${esc(l.status)})` : l.conclusion === "success" ? "✓ passed" : `✗ ${esc(l.conclusion)}`;
      return `<div class="ap-job">
        <div><b>${esc(j.name)}</b><div class="ap-muted">${esc(j.what)}</div>
          <div class="ap-${!l || !done ? "muted" : l.conclusion === "success" ? "good" : "bad"}">${state}${l ? ` · ${when(l.at)} · <a href="${esc(l.url)}" target="_blank" rel="noopener">run log ↗</a>` : ""}</div></div>
        <button class="adm-btn ghost" type="button" data-run="${esc(j.file)}">Run now</button>
      </div>`;
    }).join("");

    $("#apQuestions").innerHTML = h.questions.length
      ? h.questions.map((q) => `<li class="${q.days >= 45 ? "bad" : ""}"><b>${esc(q.about)}</b>: ${esc(q.question)} <span class="ap-muted">(${q.days} days)</span></li>`).join("")
      : `<li class="good">✓ None open.</li>`;
  }

  $("#apJobs").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-run]");
    if (!b) return;
    b.disabled = true; b.textContent = "Starting…";
    const { ok, body } = await api("run", { method: "POST", body: JSON.stringify({ file: b.dataset.run }) });
    b.textContent = ok ? "Started ✓" : "Failed";
    if (!ok) alert(body.error || "Could not start it.");
    setTimeout(() => { b.disabled = false; b.textContent = "Run now"; }, 8000);
  });
  $("#apRefresh").addEventListener("click", loadHealth);

  // ---- Settings: draft → preview → Save ----------------------------------
  /* Each form maps its [data-f] fields to the setting's value and back; `preview`
     renders what the draft would mean. */
  const FORMS = {
    alerts: {
      root: $("#apAlerts"),
      read: (f) => ({
        fireballMinKt: Number(f.fireballMinKt.value), fireballLookbackDays: Number(f.fireballLookbackDays.value),
        skyfallLookbackDays: Number(f.skyfallLookbackDays.value), launchHoursAhead: Number(f.launchHoursAhead.value),
        weeklyNews: f.weeklyNews.checked,
        launchKeywords: f.launchKeywords.value.split("\n").map((s) => s.trim()).filter(Boolean),
      }),
      write: (f, v) => {
        for (const k of ["fireballMinKt", "fireballLookbackDays", "skyfallLookbackDays", "launchHoursAhead"]) f[k].value = v[k];
        f.weeklyNews.checked = v.weeklyNews;
        f.launchKeywords.value = v.launchKeywords.join("\n");
      },
      preview: (v, el) => {
        el.textContent = `You'll get an email for any sensor fireball of ${v.fireballMinKt} kt or more from the last ${v.fireballLookbackDays} days, ` +
          `any NASA eyewitness report from the last ${v.skyfallLookbackDays} days, and any launch within ${v.launchHoursAhead} hours whose name contains ` +
          `${v.launchKeywords.length ? v.launchKeywords.map((k) => `“${k}”`).join(", ") : "(nothing)"}. ` +
          `The Saturday news email is ${v.weeklyNews ? "on" : "off"}.`;
      },
    },
    notice: {
      root: $("#apNotice"),
      read: (f) => ({ on: f.on.checked, text: f.text.value, level: f.level.value }),
      write: (f, v) => { f.on.checked = v.on; f.text.value = v.text; f.level.value = v.level; },
      preview: (v, el) => {
        el.innerHTML = v.on && v.text.trim()
          ? `<div class="astro-notice${v.level === "warn" ? " warn" : ""}">${esc(v.text)}</div>`
          : `<p class="ap-muted">(No notice shows.)</p>`;
      },
    },
  };

  function setup(key) {
    const F = FORMS[key], root = F.root;
    const fields = Object.fromEntries([...root.querySelectorAll("[data-f]")].map((el) => [el.dataset.f, el]));
    let saved = null, isCustom = false;
    const draft = () => F.read(fields);
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const status = (t) => { $("[data-status]", root).textContent = t; };

    function refresh() {
      const d = draft(), dirty = saved && !same(d, saved);
      F.preview(d, $("[data-preview]", root));
      $("[data-save]", root).disabled = !dirty;
      $("[data-undo]", root).disabled = !dirty;
      $("[data-reset]", root).disabled = !isCustom;
      $("[data-badge]", root).textContent = isCustom ? "custom" : "default";
      status(dirty ? "Unsaved changes" : "");
    }
    function showErrors(errors = []) {
      root.querySelectorAll(".ap-bad-field").forEach((el) => el.classList.remove("ap-bad-field"));
      $("[data-errors]", root).innerHTML = errors.map((e) => {
        if (e.field && fields[e.field]) fields[e.field].classList.add("ap-bad-field");
        return `<li>${esc(e.field ? `${e.field}: ` : "")}${esc(e.msg)}</li>`;
      }).join("");
    }
    function load(desc) {
      saved = desc.value; isCustom = desc.custom;
      F.write(fields, saved);
      showErrors();
      refresh();
    }

    root.addEventListener("input", refresh);
    root.addEventListener("change", refresh);
    $("[data-undo]", root).addEventListener("click", () => { F.write(fields, saved); showErrors(); refresh(); });
    $("[data-save]", root).addEventListener("click", async () => {
      status("Saving…");
      const { ok, body } = await api(`settings/${key}`, { method: "PUT", body: JSON.stringify(draft()) });
      if (!ok) { showErrors(body.errors || [{ msg: body.error || "Could not save." }]); status("Not saved"); return; }
      load({ value: body.value, custom: true });
      status("Saved ✓");
    });
    $("[data-reset]", root).addEventListener("click", async () => {
      if (!confirm("Put this setting back to its built-in default?")) return;
      const { ok, body } = await api(`settings/${key}`, { method: "DELETE" });
      if (!ok) { status(body.error || "Could not reset."); return; }
      load({ value: body.value, custom: false });
      status("Back to default ✓");
    });
    api(`settings/${key}`).then(({ ok, body }) => (ok ? load(body) : status(body.error || "Could not load.")));
  }

  // ---- Skywatch review: one form per sighting, three outcomes ------------
  function skyItem(x, suspects, shown) {
    return `<form class="ap-sky" data-id="${esc(x.id)}">
      <div><a href="${esc(x.url)}" target="_blank" rel="noopener"><b>${esc(x.title)}</b> ↗</a>
        <div class="ap-muted">${esc(x.site)} · ${esc(new Date(x.date + "T12:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }))}${shown ? ` · now: ${x.suspect ? `Likely explained (${esc(x.suspect)})` : "Unverified"}` : ""}</div></div>
      <div class="ap-form">
        <label>Where it was seen<input class="adm-input" name="where" maxlength="80" value="${esc(x.where || "")}" placeholder="e.g. Phoenix, Arizona" /></label>
        <label>Likely cause (for “Likely explained”)<select class="adm-input" name="suspect"><option value="">—</option>${suspects.map((s) => `<option${s === x.suspect ? " selected" : ""}>${esc(s)}</option>`).join("")}</select></label>
        <label class="ap-wide">Note shown on the page (optional)<input class="adm-input" name="note" maxlength="300" value="${esc(x.note || "")}" placeholder="What it shows, in one line" /></label>
      </div>
      <ul class="ap-errors"></ul>
      <div class="ap-actions">
        <button class="adm-btn" type="button" data-act="likely">Likely explained</button>
        <button class="adm-btn ghost" type="button" data-act="open">Unverified</button>
        <button class="adm-btn ghost" type="button" data-act="reject">${shown ? "Take down" : "Not real"}</button>
      </div></form>`;
  }
  function skyRender(s) {
    $("#apSkyCount").textContent = s.queue.length ? `${s.queue.length} waiting` : "all reviewed";
    $("#apSkyQueue").innerHTML = s.queue.length ? s.queue.map((x) => skyItem(x, s.suspects, false)).join("") : `<p class="good">✓ Nothing waiting.</p>`;
    $("#apSkyPublic").innerHTML = s.public.length ? s.public.map((x) => skyItem(x, s.suspects, true)).join("") : `<p class="ap-muted">None yet.</p>`;
  }
  $("#apSky").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const f = b.closest("form"), act = b.dataset.act;
    if (act === "reject" && !confirm("Drop this one for good? It won't be suggested again.")) return;
    b.disabled = true;
    const { ok, body } = await api("skywatch", { method: "POST", body: JSON.stringify({
      id: f.dataset.id, action: act, where: f.where.value, note: f.note.value, suspect: f.suspect.value }) });
    b.disabled = false;
    if (ok) skyRender(body);
    else $(".ap-errors", f).innerHTML = (body.errors || [{ msg: "Could not save." }]).map((x) => `<li>${esc(x.msg)}</li>`).join("");
  });
  api("skywatch").then(({ ok, body }) => (ok ? skyRender(body) : ($("#apSkyQueue").textContent = body.error || "Could not load.")));

  loadHealth();
  setup("alerts");
  setup("notice");
})();
