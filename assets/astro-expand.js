/* AstroLAB — shared "pop out" overlay for maps/graphics.
   Wiring a trigger button to a panel RELOCATES that panel's existing DOM
   node into a full-size overlay (and back on close) instead of rebuilding
   it — so any pan/zoom/rotate state and event listeners already bound to
   it keep working untouched. */
(() => {
  "use strict";

  // opts.onOpen / opts.onClose fire after the move completes — for panels
  // that need to notify a library about their new size (e.g. d3-celestial
  // only redraws to fit its container when told to; a plain SVG or image
  // doesn't need either hook since CSS sizing alone makes it bigger).
  function wireExpand(trigger, panel, opts) {
    if (!trigger || !panel) return;
    // opts.className is added to the overlay, for a panel that wants its own
    // sheet styling (e.g. the sky chart’s edge-to-edge full-screen view).
    const { onOpen, onClose, className } = opts || {};
    const anchor = document.createComment("astro-expand-anchor");
    let overlay = null;

    function onKey(e) { if (e.key === "Escape") close(); }

    function close() {
      if (!overlay) return;
      anchor.parentNode.replaceChild(panel, anchor);
      overlay.remove();
      overlay = null;
      document.body.classList.remove("astro-expand-lock");
      document.removeEventListener("keydown", onKey);
      trigger.hidden = false;
      trigger.focus();
      if (onClose) onClose(panel);
    }

    function open() {
      // A panel that refreshes itself (e.g. a 5-min data poll) rebuilds its
      // innerHTML in place, which reprints a fresh trigger button even while
      // already expanded — guard on the panel's actual position, not just
      // this closure's own state, so that stray click can't nest a 2nd overlay.
      if (overlay || panel.closest(".astro-expand-overlay")) return;
      panel.parentNode.insertBefore(anchor, panel);
      overlay = document.createElement("div");
      overlay.className = `astro-expand-overlay${className ? ` ${className}` : ""}`;
      overlay.innerHTML = `<div class="astro-expand-sheet"><div class="astro-expand-head"><button type="button" class="astro-expand-close" aria-label="Close expanded view">✕</button></div><div class="astro-expand-body"></div></div>`;
      overlay.querySelector(".astro-expand-body").appendChild(panel);
      overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
      overlay.querySelector(".astro-expand-close").addEventListener("click", close);
      document.body.appendChild(overlay);
      document.body.classList.add("astro-expand-lock");
      document.addEventListener("keydown", onKey);
      // Hide the trigger while open — for panels where it lives inside the
      // moved content (e.g. the NEO map's own button cluster), it would
      // otherwise reappear, redundant, inside the view it just opened.
      trigger.hidden = true;
      if (onOpen) onOpen(panel);
    }

    trigger.addEventListener("click", open);
    return { close };
  }

  window.astroExpandWire = wireExpand;
})();
