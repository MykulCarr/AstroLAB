/* AstroLAB — the one pop-up card the whole site uses.
   A native <dialog>, so focus, Esc and screen readers come for free. Centred card on
   a dimmed page; on a phone it slides up from the bottom as a sheet. Closes with ✕,
   Esc, or a tap outside it. Styles: .am-* in astro.css.

     AstroModal.open({
       icon, title, sub,                 // header (text — escaped here)
       facts: [[label, value], …],       // label/value rows (text — escaped here)
       body,                             // HTML, already escaped by the caller
       actions: [{ label, href, primary, external, onClick }],
       onClose,                          // called once when it closes
       wide,                             // true: up to 1100 px, for maps and charts
     }) → the card element, for interactive content
     AstroModal.close()
     AstroModal.esc(text)                // the escaper callers use for `body` */
(() => {
  "use strict";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let dlg = null, onClose = null;

  function ensure() {
    if (dlg) return dlg;
    dlg = document.createElement("dialog");
    dlg.className = "am";
    dlg.addEventListener("close", () => {
      document.documentElement.classList.remove("am-open");
      const f = onClose; onClose = null;
      if (f) f();
    });
    // The card fills the <dialog>, so a click that lands on the dialog element itself is
    // the backdrop. (Comparing the click's x/y with the card closed the pop-up whenever a
    // button inside it was pressed from the keyboard — those clicks report x = y = 0.)
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    document.body.appendChild(dlg);
    return dlg;
  }

  function open(o) {
    const d = ensure();
    if (d.open) d.close();
    onClose = o.onClose || null;
    const facts = (o.facts || []).filter((f) => f && f[1] != null && f[1] !== "");
    const actions = o.actions || [];
    d.innerHTML = `<div class="am-sheet${o.wide ? " am-wide" : ""}">
      <button type="button" class="am-close" aria-label="Close">✕</button>
      <div class="am-head">${o.icon ? `<span class="am-icon" aria-hidden="true">${esc(o.icon)}</span>` : ""}
        <div><h2>${esc(o.title)}</h2>${o.sub ? `<div class="am-sub">${esc(o.sub)}</div>` : ""}</div></div>
      ${facts.length ? `<div class="am-facts">${facts.map(([k, v]) => `<div class="am-fact"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`).join("")}</div>` : ""}
      ${o.body ? `<div class="am-body">${o.body}</div>` : ""}
      ${actions.length ? `<div class="am-actions">${actions.map((a, i) => a.href
        ? `<a class="am-btn${a.primary ? " primary" : ""}" href="${esc(a.href)}"${a.external ? ' target="_blank" rel="noopener"' : ""}>${esc(a.label)}${a.external ? " ↗" : ""}</a>`
        : `<button type="button" class="am-btn${a.primary ? " primary" : ""}" data-i="${i}">${esc(a.label)}</button>`).join("")}</div>` : ""}
    </div>`;
    d.querySelector(".am-close").onclick = () => d.close();
    d.querySelectorAll("button[data-i]").forEach((b) => { b.onclick = () => actions[+b.dataset.i].onClick?.(); });
    document.documentElement.classList.add("am-open");
    d.showModal();
    const sheet = d.querySelector(".am-sheet");
    sheet.scrollTop = 0;
    // Let other scripts add to what just opened (glossary-link.js underlines terms).
    document.dispatchEvent(new CustomEvent("astro-modal:open", { detail: sheet }));
    return sheet;   // for pages whose pop-up content is interactive (the Comets big map)
  }

  const close = () => { if (dlg && dlg.open) dlg.close(); };
  window.AstroModal = { open, close, esc };
})();
