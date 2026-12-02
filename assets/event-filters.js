/* Shared "when" and "where" filters for event lists — Fireballs people saw,
   The log (/fireballs), Recent fireballs and the catalogue (/impacts).
   ------------------------------------------------------------------
   when():  a dropdown of quick ranges plus "Custom…", which shows From/To
            inputs — dates for recent events, years for the deep-time catalogue.
   where(): a region dropdown with counts, plus "Near my place", measured to the
            place saved on /sky (localStorage.astrolab_loc). Worked out in the
            browser; nothing is sent anywhere.
   worldRegion(): continent or ocean for a global event. */
window.EventFilters = (() => {
  "use strict";
  const DAY = 864e5;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const savedPlace = () => { try { return JSON.parse(localStorage.getItem("astrolab_loc") || "null"); } catch { return null; } };
  const miles = (a, b) => {   // great-circle distance, [lat, lon] pairs
    const r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
    return 3958.8 * 2 * Math.asin(Math.sqrt(h));
  };

  /* ---- when ----
     kind "date": values are ms timestamps (UTC, as the cards show them).
     kind "year": values are the catalogue's decimal years (negative = BCE / deep time). */
  function when({ select, range, kind = "date", years = [], onChange }) {
    const thisYear = new Date().getUTCFullYear();
    const quick = kind === "date"
      ? [["all", "All time"], ["d30", "Last 30 days"], ["d90", "Last 90 days"], ["d365", "Last 12 months"], ...years.map((y) => [`y${y}`, String(y)])]
      : [["all", "All time"], [`r${thisYear - 10}:9999`, "Last 10 years"], ["r1900:9999", "1900 to today"], ["r1500:1900", "1500–1899"], ["r-1e10:1500", "Before 1500 & deep time"]];
    select.innerHTML = [...quick, ["custom", kind === "date" ? "Custom dates…" : "Custom years…"]]
      .map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("");
    const input = kind === "date"
      ? (id) => `<input type="date" data-k="${id}" min="1988-01-01" max="${new Date().toISOString().slice(0, 10)}" />`
      : (id) => `<input type="number" inputmode="numeric" data-k="${id}" step="1" placeholder="${id === "from" ? "e.g. 1800" : thisYear}" />`;
    range.innerHTML = `<label>From ${input("from")}</label><label>To ${input("to")}</label>`;
    range.hidden = true;
    const [from, to] = range.querySelectorAll("input");
    if (kind === "date") { from.value = `${thisYear}-01-01`; to.value = new Date().toISOString().slice(0, 10); }
    select.addEventListener("change", () => { range.hidden = select.value !== "custom"; onChange(); });
    from.addEventListener("change", onChange); to.addEventListener("change", onChange);

    return (v) => {
      const s = select.value;
      if (s === "all") return true;
      if (s.startsWith("d")) return v >= Date.now() - parseInt(s.slice(1), 10) * DAY;
      if (s.startsWith("y")) return new Date(v).getUTCFullYear() === +s.slice(1);
      if (s.startsWith("r")) { const [a, b] = s.slice(1).split(":").map(Number); return v >= a && v < b; }
      // Custom: "to" includes that whole day (or year). An empty box means open-ended.
      if (kind === "date") {
        const a = Date.parse(`${from.value}T00:00:00Z`), b = Date.parse(`${to.value}T00:00:00Z`);
        return (!(a >= 0) || v >= a) && (!(b >= 0) || v < b + DAY);
      }
      const a = parseFloat(from.value), b = parseFloat(to.value);
      return (!Number.isFinite(a) || v >= a) && (!Number.isFinite(b) || v < b + 1);
    };
  }

  /* ---- where ----
     regions: [[id, label]]; items: the full list, each with .region and .away
     (miles from the saved place, or null). Returns a test(item). */
  function where({ select, regions, items, nearMi, onChange }) {
    const count = {};
    for (const e of items) count[e.region] = (count[e.region] || 0) + 1;
    const near = savedPlace()
      ? `<option value="near">Near my place (${nearMi} mi)</option>`
      : `<option value="near" disabled>Near my place — set it on The Sky</option>`;
    select.innerHTML = `<option value="all">All regions</option>${near}` +
      regions.filter(([id]) => count[id]).map(([id, l]) => `<option value="${id}">${esc(l)} (${count[id]})</option>`).join("");
    select.addEventListener("change", onChange);
    return (e) => select.value === "all" || (select.value === "near" ? e.away != null && e.away <= nearMi : e.region === select.value);
  }
  // Miles from the saved place to a [lat, lon] point, or null.
  const away = (pt) => { const p = savedPlace(); return p && pt ? miles([p.lat, p.lon], pt) : null; };

  /* ---- worldwide regions ----
     By country name when one is known (CNEOS's nearest-city country, or the
     catalogue's place text); a fireball more than 400 km from any city is
     named by the ocean it was over. Russia counts as Asia: almost every
     event in it is east of the Urals. */
  const WORLD = [
    ["na", "North & Central America", /\b(United States|USA|Canada|Mexico|Greenland|Cuba|Haiti|Dominican Republic|Puerto Rico|Antigua and Barbuda|Barbados|Guatemala|Honduras|Costa Rica|Panama|Nicaragua|El Salvador|Belize|Jamaica|Bahamas)\b/],
    ["sa", "South America", /\b(Argentina|Bolivia|Brazil|Chile|Colombia|Ecuador|French Guiana|Guyana|Suriname|Paraguay|Peru|Uruguay|Venezuela)\b/],
    ["eu", "Europe", /\b(Czechia|Finland|France|Germany|Greece|Iceland|Ireland|Italy|Portugal|Romania|Slovakia|Slovenia|Spain|Sweden|Norway|Denmark|Poland|Austria|Switzerland|Belgium|The Netherlands|Netherlands|Ukraine|United Kingdom|England|Scotland|Wales|Estonia|Latvia|Lithuania|Hungary|Croatia|Serbia|Bulgaria)\b/],
    ["af", "Africa", /\b(Algeria|Angola|Botswana|Cabo Verde|Cameroon|Central African Republic|Democratic Republic of the Congo|Congo|Egypt|Ethiopia|Ghana|Ivory Coast|Kenya|Liberia|Libya|Madagascar|Mali|Mauritania|Mauritius|Morocco|Mozambique|Namibia|Niger|Nigeria|Reunion|Senegal|Sierra Leone|Somalia|South Africa|South Sudan|Sudan|Tanzania|Uganda|Zambia|Zimbabwe|Chad|Tunisia)\b/],
    ["as", "Asia & Middle East", /\b(Afghanistan|China|India|Indonesia|Iran|Iraq|Israel|Japan|Kazakhstan|Malaysia|Maldives|Mongolia|Myanmar|Oman|Pakistan|Philippines|Russia|Siberia|Saudi Arabia|Sri Lanka|Syria|Thailand|Timor Leste|Turkey|United Arab Emirates|Uzbekistan|Vietnam|South Korea|North Korea|Taiwan|Bangladesh|Nepal|Yemen|Jordan)\b/],
    ["oc", "Australia & Oceania", /\b(Australia|Fiji|New Caledonia|New Zealand|Papua New Guinea|New Guinea|Solomon Islands|Vanuatu|Samoa|Tonga)\b/],
    ["an", "Antarctica", /\bAntarctica\b/],
  ];
  const OCEANS = [
    ["atl", "Atlantic Ocean", /\b(Atlantic|Caribbean|North Sea)\b/], ["pac", "Pacific Ocean", /\b(Pacific|Bering Sea)\b/],
    ["ind", "Indian Ocean", /\bIndian Ocean\b/], ["arc", "Arctic", /\bArctic\b/], ["sth", "Southern Ocean", /\bSouthern Ocean\b/],
  ];
  const WORLD_REGIONS = [...WORLD, ...OCEANS].map(([id, l]) => [id, l]).concat([["other", "Location not reported"]]);
  const first = (text, list) => {
    let best = null, at = Infinity;
    for (const [id, , re] of list) { const i = text.search(re); if (i > -1 && i < at) { at = i; best = id; } }
    return best;
  };
  function oceanAt(lat, lon) {
    if (lat >= 66) return "arc";
    if (lat <= -55) return "sth";
    if (lon >= 20 && lon < 120 && lat < 30) return "ind";
    if ((lon >= -70 && lon < 20) || (lon >= -98 && lon < -70 && lat >= 18 && lat <= 31)) return "atl";
    return "pac";
  }
  // { text } for a place name; { lat, lon, country, distKm } for a sensor event.
  function worldRegion({ text, lat, lon, country, distKm }) {
    if (text) return first(text, OCEANS) || first(text, WORLD) || "other";
    if (lat == null) return "other";
    if (country && !(distKm > 400)) return first(country, WORLD) || oceanAt(lat, lon);
    return oceanAt(lat, lon);
  }

  return { savedPlace, miles, away, when, where, worldRegion, WORLD_REGIONS };
})();
