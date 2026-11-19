/* AstroLAB — "what will I actually see?" for the Sky info card.
   Plain rules from an object's type and magnitude, written for the owner's kit (an
   8-inch NexStar 8SE, 10×50-class binoculars), plus the best time of year to look.

     SkyGuide.see(t, type, mag) → [[label, text], …]   eye / binoculars / telescope
     SkyGuide.season(raDeg, decDeg, lat) → "Best in late January evenings · climbs to 62° here"
                                           (null for things that wander: Sun, Moon, planets) */
(() => {
  "use strict";
  const name = (t) => t.label.replace(/^[^\p{L}\p{N}]+\s*/u, "").trim();

  const PLANETS = {
    Sun: [["⚠️ Safety", "Never look at the Sun by eye or through any optics without a certified solar filter — it causes instant, permanent eye damage."]],
    Moon: [["👁 Eye", "Seas and highlands, and earthshine on a thin crescent."], ["🔭 Binoculars", "Big craters along the terminator, the line between day and night."], ["🔭 Telescope", "Endless detail; the terminator shows the most, so avoid full Moon."]],
    Mercury: [["👁 Eye", "A bright star low in twilight, never far from the Sun."], ["🔭 Telescope", "A tiny disc showing a phase, like a small Moon."]],
    Venus: [["👁 Eye", "The brightest thing in the sky after the Moon."], ["🔭 Telescope", "Its phase, from crescent to almost full — no surface, only cloud tops."]],
    Mars: [["👁 Eye", "A distinctly orange-red star."], ["🔭 Telescope", "Polar cap and dark markings, but only within a few months of opposition."]],
    Jupiter: [["👁 Eye", "A steady, very bright cream-coloured star."], ["🔭 Binoculars", "Up to four moons in a line, changing night to night."], ["🔭 Telescope", "Cloud belts, the moons' shadows, and the Great Red Spot when it faces us."]],
    Saturn: [["👁 Eye", "A steady golden star."], ["🔭 Telescope", "The rings at any power; an 8-inch adds the Cassini Division and Titan."]],
    Uranus: [["👁 Eye", "At the very limit, under a dark sky."], ["🔭 Binoculars", "A faint 'star' you can find with a chart."], ["🔭 Telescope", "A tiny pale blue-green disc."]],
    Neptune: [["🔭 Binoculars", "A faint 'star', findable with a chart."], ["🔭 Telescope", "A small blue disc at high power."]],
    Pluto: [["🔭 Telescope", "Around magnitude 14.5 — beyond an 8-inch's reach by eye; a camera can catch it."]],
  };

  // Three tiers by magnitude, worded per type. `limit` = faintest that tier shows well.
  const KIND = [
    [/planetary/, ["Too small and faint to pick out.", "A tiny blur at best.", "A small disc at medium power, often blue-green; an OIII filter makes it pop."], [3.5, 8, 11]],
    [/supernova/, ["Not visible.", "A faint patch at best.", "A faint oval glow — the Crab's filaments need a camera."], [3.5, 8.5, 11]],
    [/nebula/, ["A misty patch under dark skies.", "A soft glow, best on a moonless night.", "Grey glow with structure; a UHC or OIII filter helps a lot."], [5, 8, 11]],
    [/galax/, ["A faint smudge, only from a dark site.", "A small oval glow.", "The bright core; spiral arms need dark skies and patience."], [4.5, 8.5, 11]],
    [/globular/, ["A faint fuzzy 'star'.", "A round fuzzy ball.", "An 8-inch starts breaking the edges into stars."], [5.5, 8.5, 11]],
    [/open|cluster/, ["A hazy patch of light.", "The best view — a scatter of stars.", "Use the lowest power: the field is wider than many clusters."], [5, 8.5, 11]],
    [/star/, ["A point of light.", "Its colour shows more clearly.", "Still a point — stars are too far to show a disc; doubles split."], [6, 9, 13]],
  ];
  const LABELS = ["👁 Eye", "🔭 Binoculars", "🔭 Telescope"];

  function see(t, type, mag) {
    const p = PLANETS[name(t)];
    if (p) return p;
    const ty = String(type || "").toLowerCase();
    if (/constellation/.test(ty)) return [["👁 Eye", "Learn its shape first — a dark site shows its fainter stars."], ["🔭 Binoculars", "Sweep along it for colours, doubles and clusters."]];
    const kind = KIND.find(([re]) => re.test(ty));
    if (!kind || !Number.isFinite(Number(mag))) return [];
    const m = Number(mag), [, text, limit] = kind;
    // Show the tiers that can see it; if even the telescope can't, say so once.
    const rows = LABELS.map((l, i) => (m <= limit[i] ? [l, text[i]] : null)).filter(Boolean);
    return rows.length ? rows : [["🔭 Telescope", `At magnitude ${m.toFixed(1)}, beyond an 8-inch by eye — a camera and long exposures.`]];
  }

  /* Best evening: when it is highest at about 10 pm. At local time 22h the sidereal
     time is the Sun's RA + 150°, so it culminates then when the Sun's RA = RA − 150°;
     the Sun's RA grows ~0.9856°/day from 0 at the March equinox (~day 80). */
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function season(ra, dec, lat) {
    if (!Number.isFinite(ra) || !Number.isFinite(dec)) return null;
    const doy = (80 + (((ra - 150) % 360) + 360) % 360 / 0.9856) % 365;
    const d = new Date(Date.UTC(2026, 0, 1) + doy * 864e5);
    const part = d.getUTCDate() <= 10 ? "early" : d.getUTCDate() <= 20 ? "mid" : "late";
    const best = `Best in ${part} ${MONTHS[d.getUTCMonth()]} evenings`;
    if (!Number.isFinite(lat)) return best;
    const top = 90 - Math.abs(lat - dec);
    return top <= 0 ? `${best} — but it never rises from your latitude` : `${best} · climbs to ${Math.round(top)}° here`;
  }

  window.SkyGuide = { see, season };
})();
