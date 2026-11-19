/* AstroLAB — observing tools for the Sky page's full view (⛶).
   ------------------------------------------------------------
   Shown only inside the full view (CSS hides the block on the page itself):
     • Night vision — tints the whole full view deep red, the way observers
       protect their dark-adapted eyes at the telescope.
     • Time-lapse — steps the chart through time (10 min / 30 min / 1 h a
       frame), play/pause or one step at a time; the readouts follow.
     • Layers — constellation lines and names, deep-sky objects, Milky Way,
       coordinate grid (RA/Dec — the library has no alt/az grid), ecliptic,
       and how faint the stars go. Applied live through Celestial.apply();
       choices are remembered per browser and also show on the page.

     SkyTools.init({ mount, chartDate, setChartDate })
     SkyTools.stop()   — pause the time-lapse (the full view calls it on close) */
(() => {
  "use strict";
  const KEY = "astrolab_sky_layers";
  const FRAME_MS = 600;
  const DEFAULTS = { lines: true, names: true, dsos: true, mw: true, grid: true, ecliptic: true, mag: 6 };
  let o = null, timer = null, layers = { ...DEFAULTS };

  const load = () => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { ...DEFAULTS }; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(layers)); } catch { /* private mode */ } };

  function applyLayers() {
    if (!window.Celestial || typeof Celestial.apply !== "function") return;
    try {
      Celestial.apply({
        constellations: { lines: layers.lines, names: layers.names },
        dsos: { show: layers.dsos },
        mw: { show: layers.mw },
        stars: { limit: layers.mag },
        lines: { graticule: { show: layers.grid }, ecliptic: { show: layers.ecliptic } },
      });
    } catch (e) { console.error("layers:", e); }
  }

  const stepMin = () => Number(o.mount.querySelector(".sky-tl-speed")?.value || 10);
  const step = (dir) => o.setChartDate(new Date(o.chartDate().getTime() + dir * stepMin() * 60e3));

  function setPlaying(on) {
    clearInterval(timer);
    timer = on ? setInterval(() => step(1), FRAME_MS) : null;
    const b = o.mount.querySelector(".sky-tl-play");
    if (b) { b.textContent = on ? "⏸" : "▶"; b.setAttribute("aria-label", on ? "Pause" : "Play"); b.setAttribute("aria-pressed", String(on)); }
  }

  function render() {
    const box = (k, label) => `<label class="sky-check"><input type="checkbox" data-layer="${k}"${layers[k] ? " checked" : ""}> ${label}</label>`;
    // One row for night vision + time-lapse; layers as two columns of chips —
    // the whole block fits the full view without scrolling.
    o.mount.innerHTML = `
      <h3 class="sky-h">Observing tools</h3>
      <div class="sky-tl-row">
        <button type="button" class="btn sky-night-btn" title="Night vision (red)" aria-label="Night vision" aria-pressed="${document.documentElement.classList.contains("sky-night")}">🔴</button>
        <button type="button" class="btn sky-tl-back" title="Step back" aria-label="Step back">⏮</button>
        <button type="button" class="btn sky-tl-play" title="Play time-lapse" aria-label="Play" aria-pressed="false">▶</button>
        <button type="button" class="btn sky-tl-fwd" title="Step forward" aria-label="Step forward">⏭</button>
        <select class="input sky-tl-speed" aria-label="Time per step" title="Time per step">
          <option value="10">10 min</option><option value="30">30 min</option><option value="60">1 hour</option>
        </select>
      </div>
      <div class="sky-layers">
        ${box("lines", "Lines")}${box("names", "Names")}
        ${box("dsos", "Deep-sky")}${box("mw", "Milky Way")}
        ${box("grid", "Grid")}${box("ecliptic", "Ecliptic")}
      </div>
      <label class="sky-mag">Faintest stars <input type="range" class="sky-mag-range" min="2" max="6" step="0.5" value="${layers.mag}" aria-label="Faintest stars shown"><b>${layers.mag}</b></label>`;
  }

  function onClick(e) {
    if (e.target.closest(".sky-night-btn")) {
      const on = document.documentElement.classList.toggle("sky-night");
      e.target.closest(".sky-night-btn").setAttribute("aria-pressed", String(on));
    } else if (e.target.closest(".sky-tl-play")) setPlaying(!timer);
    else if (e.target.closest(".sky-tl-back")) { setPlaying(false); step(-1); }
    else if (e.target.closest(".sky-tl-fwd")) { setPlaying(false); step(1); }
  }

  function onInput(e) {
    const t = e.target;
    if (t.dataset.layer) { layers[t.dataset.layer] = t.checked; save(); applyLayers(); }
    else if (t.classList.contains("sky-mag-range")) {
      layers.mag = Number(t.value); t.nextElementSibling.textContent = layers.mag; save(); applyLayers();
    }
  }

  function init(opts) {
    o = opts;
    if (!o.mount) return;
    layers = load();
    render();
    o.mount.addEventListener("click", onClick);
    o.mount.addEventListener("change", onInput);
    o.mount.addEventListener("input", (e) => { if (e.target.classList.contains("sky-mag-range")) onInput(e); });
    // Saved layer choices take effect once the chart exists.
    if (JSON.stringify(layers) !== JSON.stringify(DEFAULTS)) applyLayers();
  }

  window.SkyTools = { init, stop: () => setPlaying(false) };
})();
