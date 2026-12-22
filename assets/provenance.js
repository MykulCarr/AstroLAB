/* Provenance tags for curated entries (Missions, Currents, Impacts).
   An entry may carry `checked: { date: "YYYY-MM-DD", source, url?, changed? }`:
   when it was last verified and against what (schema in data/README.md).
     Provenance.line(c, cls) → "✓ Checked 18 Nov 2026 · NASA" (source linked)
     Provenance.chip(c, cls) → "Updated 18 Nov", only if the check changed the
                               content and is under 30 days old, so returning
                               readers can spot what moved; it ages out on its own.
   Dates are read as UTC so they never shift a day in other time zones. */
(() => {
  "use strict";
  const UPDATED_DAYS = 30;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const ms = (iso) => Date.parse(`${iso}T00:00:00Z`);
  const fmt = (iso, opts) => new Date(ms(iso)).toLocaleDateString("en-US", { timeZone: "UTC", ...opts });

  function line(c, cls) {
    if (!c || !c.date) return "";
    const src = c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.source)}</a>` : esc(c.source || "");
    return `<p class="${cls}"><span aria-hidden="true">✓</span> Checked ${esc(fmt(c.date, { day: "numeric", month: "short", year: "numeric" }))}${src ? ` · ${src}` : ""}</p>`;
  }

  function chip(c, cls) {
    if (!c || !c.changed || !c.date || Date.now() - ms(c.date) >= UPDATED_DAYS * 864e5) return "";
    return `<span class="${cls}">Updated ${esc(fmt(c.date, { day: "numeric", month: "short" }))}</span>`;
  }

  window.Provenance = { line, chip };
})();
