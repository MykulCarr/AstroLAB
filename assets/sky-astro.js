/* AstroLAB — sky maths for the Sky page (no dependencies).
   ------------------------------------------------------------
   Two jobs that used to be done loosely in sky.js:

   TIME ZONES. The date/time box is a <input type="datetime-local">, which has no
   zone of its own — the browser reads it as the DEVICE's local time. The page
   labels it with the chosen location's zone, so the box must be read and written
   in that zone instead. toZonedInput/fromZonedInput do that with Intl alone.

   POSITIONS. d3-celestial already computes where the Sun and Moon are
   (Celestial.getPlanet → ephemeris.pos = [RA°, Dec°]). From those:
     altitude()   — height above the horizon for a place and moment
     moonPhase()  — illumination from the real Sun–Moon angle, replacing a
                    mean-month count from 2000 that could be a day out
     darkness()   — daylight / twilight / dark from the Sun's altitude
   Accuracy is about a degree (no refraction or lunar parallax), far finer than
   anything the readouts show. */
(() => {
  "use strict";
  const D2R = Math.PI / 180;

  // ---- time zones ----
  // How many minutes the zone is ahead of UTC at that instant (DST-aware).
  function tzOffsetMin(date, tz) {
    const p = new Intl.DateTimeFormat("en-US", {
      timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).formatToParts(date);
    const g = (t) => Number(p.find((x) => x.type === t).value);
    return Math.round((Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second")) - date.getTime()) / 6e4);
  }

  // Instant → "YYYY-MM-DDTHH:MM" as a clock in `tz` would show it.
  const toZonedInput = (date, tz) => new Date(date.getTime() + tzOffsetMin(date, tz) * 6e4).toISOString().slice(0, 16);

  // "YYYY-MM-DDTHH:MM" read as a clock in `tz` → the instant. Two passes, so a
  // time near a DST change uses the offset in force at that time, not now.
  function fromZonedInput(str, tz) {
    const n = String(str || "").match(/\d+/g);
    if (!n || n.length < 5) return null;
    const wall = Date.UTC(+n[0], +n[1] - 1, +n[2], +n[3], +n[4]);
    let t = wall - tzOffsetMin(new Date(wall), tz) * 6e4;
    t = wall - tzOffsetMin(new Date(t), tz) * 6e4;
    return new Date(t);
  }

  // ---- positions ----
  const gmstDeg = (date) => {
    const d = date.getTime() / 864e5 + 2440587.5 - 2451545.0;   // days since J2000
    return (((280.46061837 + 360.98564736629 * d) % 360) + 360) % 360;
  };

  function altitude(raDeg, decDeg, lat, lon, date) {
    const ha = (gmstDeg(date) + lon - raDeg) * D2R, la = lat * D2R, de = decDeg * D2R;
    return Math.asin(Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(ha)) / D2R;
  }

  // Compass bearing (0 = north, 90 = east) of a point in the sky.
  function azimuth(raDeg, decDeg, lat, lon, date) {
    const ha = (gmstDeg(date) + lon - raDeg) * D2R, la = lat * D2R, de = decDeg * D2R;
    const az = Math.atan2(-Math.cos(de) * Math.sin(ha), Math.sin(de) * Math.cos(la) - Math.cos(de) * Math.cos(ha) * Math.sin(la)) / D2R;
    return (az + 360) % 360;
  }
  const compass = (az) => ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"][Math.round(az / 45) % 8];

  const separation = (a, b) => {
    const c = Math.sin(a[1] * D2R) * Math.sin(b[1] * D2R) + Math.cos(a[1] * D2R) * Math.cos(b[1] * D2R) * Math.cos((a[0] - b[0]) * D2R);
    return Math.acos(Math.max(-1, Math.min(1, c))) / D2R;
  };

  // sun, moon = [RA°, Dec°]. The Moon is lit by the angle between it and the Sun;
  // it is waxing while it sits east of the Sun (RA ahead by under 180°).
  function moonPhase(sun, moon) {
    const elong = separation(sun, moon);
    const illum = (1 - Math.cos(elong * D2R)) / 2;
    const waxing = (((moon[0] - sun[0]) % 360) + 360) % 360 < 180;
    let name, emoji;
    if (illum < 0.03) { name = "New Moon"; emoji = "🌑"; }
    else if (illum > 0.97) { name = "Full Moon"; emoji = "🌕"; }
    else if (Math.abs(illum - 0.5) < 0.06) { name = waxing ? "First Quarter" : "Last Quarter"; emoji = waxing ? "🌓" : "🌗"; }
    else if (illum < 0.5) { name = waxing ? "Waxing Crescent" : "Waning Crescent"; emoji = waxing ? "🌒" : "🌘"; }
    else { name = waxing ? "Waxing Gibbous" : "Waning Gibbous"; emoji = waxing ? "🌔" : "🌖"; }
    return { illum, waxing, name, emoji };
  }

  // The usual twilight bands, by how far the Sun is below the horizon.
  function darkness(sunAlt) {
    if (sunAlt > -0.833) return { key: "day", label: "Sun is up", emoji: "☀️" };
    if (sunAlt > -6) return { key: "civil", label: "Civil twilight", emoji: "🌇" };
    if (sunAlt > -12) return { key: "nautical", label: "Nautical twilight", emoji: "🌆" };
    if (sunAlt > -18) return { key: "astro", label: "Astronomical twilight", emoji: "🌌" };
    return { key: "dark", label: "Fully dark", emoji: "🌑" };
  }

  window.SkyAstro = { tzOffsetMin, toZonedInput, fromZonedInput, altitude, azimuth, compass, separation, moonPhase, darkness };
})();
