/* ============================================================
   AstroLAB — Mission recap (finished missions)
   A horizontal timeline of a mission's dated story beats, a play
   button that steps through them, and stat tiles that count up the
   first time the card is opened. Built only from fields every
   catalogue entry already has (story, stats, status), so it needs
   no extra data. For these missions it replaces the vertical story
   list, so each beat's text lives in one place. missions.js calls
   html() and hydrate().
   ============================================================ */
(() => {
  "use strict";

  const FINISHED = new Set(["COMPLETE", "LOST", "RETIRED"]);
  const STEP_MS = 2600;
  const COUNT_MS = 1100;
  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Escapes quotes too, because some of this text lands inside attributes.
  const esc = (str) => String(str == null ? "" : str).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  const applies = (m) => FINISHED.has(m.status?.label) && Array.isArray(m.story) && m.story.length >= 2;

  function html(m) {
    const beats = m.story;
    const lost = m.status.label === "LOST";
    const dots = beats.map((b, i) => `
      <li style="--i:${i}">
        <button type="button" class="recap-dot" data-i="${i}" aria-pressed="${i === 0}">
          <span class="recap-date">${esc(b.date || `Step ${i + 1}`)}</span>
          <span class="recap-label">${esc(b.heading)}</span>
        </button>
      </li>`).join("");
    const details = beats.map((b, i) => `
      <div class="recap-detail" data-i="${i}" ${i === 0 ? "" : "hidden"}>
        <strong>${esc(b.heading)}</strong> — ${esc(b.body)}
      </div>`).join("");
    // Only values that contain a number count up; "Success" or "Orion" just appear.
    const stats = (m.stats || []).map((s) => `
      <div class="artemis-stat">
        <div class="artemis-stat-label">${esc(s.label)}</div>
        <div class="artemis-stat-value"${/\d/.test(s.value) ? ` data-count="${esc(s.value)}"` : ""}>${esc(s.value)}</div>
        ${s.note ? `<div class="artemis-stat-note">${esc(s.note)}</div>` : ""}
      </div>`).join("");
    return `
      <section class="recap" data-recap>
        <div class="recap-head">
          <span class="recap-kicker">Mission recap</span>
          <span class="badge ${lost ? "lost" : "complete"}">${lost ? "✕" : "✓"} ${esc(m.status.label)}</span>
          <button type="button" class="btn small recap-play" aria-pressed="false">▶ Play</button>
        </div>
        <ol class="recap-line">${dots}</ol>
        <div class="recap-details" aria-live="polite">${details}</div>
        ${stats ? `<div class="artemis-stats-grid recap-stats">${stats}</div>` : ""}
      </section>`;
  }

  function select(recap, i) {
    recap.querySelectorAll(".recap-dot").forEach((d) => {
      const n = +d.dataset.i;
      d.setAttribute("aria-pressed", String(n === i));
      d.parentElement.classList.toggle("is-past", n < i);
    });
    recap.querySelectorAll(".recap-detail").forEach((d) => { d.hidden = +d.dataset.i !== i; });
    recap.dataset.current = i;
  }

  function stopPlay(recap) {
    clearInterval(recap._timer);
    recap._timer = null;
    const btn = recap.querySelector(".recap-play");
    btn.setAttribute("aria-pressed", "false");
    btn.textContent = "▶ Play";
  }

  function togglePlay(recap) {
    if (recap._timer) return stopPlay(recap);
    const last = recap.querySelectorAll(".recap-dot").length - 1;
    // Play from the start if it already reached the end, otherwise carry on.
    if (+recap.dataset.current >= last) select(recap, 0);
    const btn = recap.querySelector(".recap-play");
    btn.setAttribute("aria-pressed", "true");
    btn.textContent = "❚❚ Pause";
    recap._timer = setInterval(() => {
      const next = +recap.dataset.current + 1;
      select(recap, next);
      if (next >= last) stopPlay(recap);
    }, STEP_MS);
  }

  // Animates every number inside a value ("9d 1h 32m", "252,756 mi") from zero,
  // keeping its commas and decimal places, so the final frame is the exact text.
  function countUp(el) {
    const final = el.dataset.count;
    const start = performance.now();
    const frame = (now) => {
      const t = Math.min(1, (now - start) / COUNT_MS);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = t >= 1 ? final : final.replace(/\d[\d,]*(\.\d+)?/g, (tok) => {
        const decimals = (tok.split(".")[1] || "").length;
        const n = parseFloat(tok.replace(/,/g, "")) * eased;
        return tok.includes(",") ? n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : n.toFixed(decimals);
      });
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  // Called when a mission card opens. The draw-in and count-up run once per card.
  function hydrate(card) {
    const recap = card.querySelector("[data-recap]");
    if (!recap || recap.dataset.ready) return;
    recap.dataset.ready = "1";
    select(recap, 0);
    recap.addEventListener("click", (ev) => {
      const dot = ev.target.closest(".recap-dot");
      if (dot) { stopPlay(recap); select(recap, +dot.dataset.i); return; }
      if (ev.target.closest(".recap-play")) togglePlay(recap);
    });
    requestAnimationFrame(() => recap.classList.add("is-shown"));
    if (!reducedMotion()) recap.querySelectorAll("[data-count]").forEach(countUp);
  }

  window.MissionRecap = { applies, html, hydrate };
})();
