/* ============================================================
   AstroLAB — Mission catalogue (data only)
   ------------------------------------------------------------
   A growing, hand-curated list of the missions that mattered —
   milestones of discovery and innovation, crewed and uncrewed.
   Organised by who flew them (interest group): a national space
   agency, or a private company.

   Rendered by assets/missions.js into collapsible "mission story"
   cards. Add a mission by appending an object here.

   SCHEMA
   ------
   id            unique slug (anchors / tracker hookup)
   name          display name
   emoji         glyph in the summary row
   group         interest group — "nasa" | "intl" | "commercial"
   operator      agency/company shown in the byline (e.g. "NASA / JPL")
   crewed        true = crewed/manned, false = uncrewed/robotic
   vehicle       launch vehicle + spacecraft (optional)
   when          human-readable date / span ("1969", "Jul 16–24, 1969")
   status        { label, cls }  cls ∈ active-mission | complete | profile
   tagline       one line under the name in the summary row

   --- everything below is OPTIONAL. A "stub" entry can stop here;
       it renders cleanly and the full story can be added later. ---
   significance  one bold paragraph: why this mission matters
   story[]       narrative beats — { heading, date?, body }
   firsts        { heading?, items[] }  accomplishments / records
   challenges    { heading?, items[] }  problems faced + response
   legacy        { heading?, items[] }  key takeaways / lasting impact
   stats[]       { label, value, note? }  "by the numbers"
   crew[]        { name, role }
   links[]       { label, url, note? }
   tracker       optional live telemetry module id ("artemis2")
   ============================================================ */
(function () {
  "use strict";

  // Convenience badge presets
  const DONE = { label: "COMPLETE", cls: "complete" };
  const LIVE = { label: "ACTIVE", cls: "active-mission" };
  const LOST = { label: "LOST", cls: "lost" };
  const PLAN = { label: "PLANNED", cls: "profile" };

  window.ASTRO_MISSIONS = [
    /* =========================================================
       NASA — flying now / next
       ========================================================= */
    {
      id: "artemis-2",
      name: "Artemis II",
      emoji: "🌕",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      vehicle: "SLS Block 1 + Orion 'Integrity'",
      when: "April 1–11, 2026",
      status: DONE,
      tagline: "Crewed lunar flyby • SLS Block 1 + Orion",
      significance:
        "Humanity's return to deep space. In April 2026, Artemis II carried four astronauts on a free-return loop around the Moon — the first crewed voyage beyond low-Earth orbit since Apollo 17 in 1972. The nine-day flight proved Orion with a crew aboard and set the stage for a lunar landing on Artemis III.",
      story: [
        { date: "Apr 1, 2026", heading: "Launch", body: "After a string of slips from February into April, the SLS lifted off from Kennedy's Launch Complex 39B at 22:35 UTC, sending Orion — christened Integrity by the crew — toward the Moon." },
        { date: "Day 1", heading: "Shakedown in Earth orbit", body: "The crew ran a high-Earth-orbit checkout, including a manual proximity-operations demonstration flying Orion against the spent upper stage, before committing to translunar injection." },
        { date: "Apr 5", heading: "Around the Moon", body: "Orion swung around the lunar far side at roughly 4,067 miles above the surface on a free-return trajectory — no insertion burn needed — while the crew photographed the Moon and a distant Earth." },
        { heading: "Farthest from home", body: "On the loop the crew reached 252,756 miles (406,771 km) from Earth, breaking the crewed distance record Apollo 13 had held since 1970." },
        { date: "Apr 11, 2026", heading: "Splashdown", body: "After 9 days, 1 hour and 32 minutes, Orion re-entered and splashed down in the Pacific with all primary objectives met — vindicating the entry redesign that followed Artemis I's heat-shield scare." },
      ],
      firsts: {
        heading: "Records & firsts set",
        items: [
          "First crewed flight beyond low-Earth orbit since Apollo 17 (1972)",
          "Christina Koch — first woman to travel around the Moon",
          "Victor Glover — first person of colour to travel around the Moon",
          "Jeremy Hansen — first non-American (Canadian) to fly to the Moon",
          "New crewed distance record: 252,756 mi (406,771 km), beating Apollo 13",
        ],
      },
      challenges: {
        heading: "What they overcame",
        items: [
          "Heat-shield concerns carried over from Artemis I, which drove an updated entry profile",
          "Repeated launch slips from February into April 2026",
          "First crewed checkout of Orion's life-support and the European Service Module",
        ],
      },
      legacy: {
        heading: "Why it matters",
        items: [
          "Cleared Orion + SLS for Artemis III, the first crewed lunar landing since 1972",
          "Returned humans to deep space and re-opened the cislunar frontier",
          "Validated the life-support, comms, and entry systems for sustained Moon-to-Mars operations",
        ],
      },
      stats: [
        { label: "Crew", value: "4", note: "Wiseman • Glover • Koch • Hansen" },
        { label: "Duration", value: "9d 1h 32m", note: "Apr 1 – 11, 2026" },
        { label: "Max distance", value: "252,756 mi", note: "406,771 km — a new crewed record" },
        { label: "Lunar flyby", value: "~4,067 mi", note: "Closest approach above the surface" },
        { label: "Spacecraft", value: "Orion “Integrity”", note: "CM-003 + European Service Module" },
        { label: "Outcome", value: "Success", note: "All primary objectives met" },
      ],
      crew: [
        { name: "Reid Wiseman", role: "Commander (NASA)" },
        { name: "Victor Glover", role: "Pilot (NASA)" },
        { name: "Christina Koch", role: "Mission Specialist (NASA)" },
        { name: "Jeremy Hansen", role: "Mission Specialist (CSA)" },
      ],
      links: [
        { label: "Mission page", url: "https://www.nasa.gov/mission/artemis-ii/", note: "Official NASA Artemis II overview" },
        { label: "Coverage schedule", url: "https://www.nasa.gov/missions/artemis/artemis-2/nasa-sets-coverage-for-artemis-ii-moon-mission/", note: "Launch, downlinks, flyby, splashdown" },
        { label: "Track Orion", url: "https://www.nasa.gov/missions/artemis-ii/arow/", note: "NASA's real-time outreach tool" },
      ],
      tracker: "artemis2",
    },

    {
      id: "artemis-3",
      name: "Artemis III",
      emoji: "👩‍🚀",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      vehicle: "SLS + Orion + Starship HLS",
      when: "Planned · ~2027",
      status: PLAN,
      tagline: "First crewed lunar landing since 1972",
      significance:
        "The Artemis program's headline goal: return humans to the lunar surface — this time near the south pole, where shadowed craters may hold water ice — and land the first woman and first person of colour on the Moon.",
      story: [
        { heading: "The plan", body: "Orion carries the crew to lunar orbit, where they transfer to a Starship Human Landing System for the descent near the lunar south pole, then return to Orion for the trip home." },
        { heading: "Why the south pole", body: "Permanently shadowed polar craters are cold traps that may hold billions of tonnes of water ice — a potential source of drinking water, breathable oxygen, and rocket propellant for a sustained presence." },
      ],
      firsts: {
        heading: "Goals",
        items: [
          "First crewed lunar landing since Apollo 17 (1972)",
          "First woman and first person of colour to walk on the Moon",
          "First crewed visit to the lunar south-pole region",
        ],
      },
      legacy: {
        items: [
          "Begins a sustained, long-term human presence on and around the Moon",
          "A proving ground for the technologies of an eventual crewed Mars mission",
        ],
      },
      links: [
        { label: "Mission page", url: "https://www.nasa.gov/mission/artemis-iii/", note: "Official NASA Artemis III" },
      ],
    },

    /* =========================================================
       NASA — the historical timeline (stubs to flesh out)
       ========================================================= */
    { id: "explorer-1", name: "Explorer 1", emoji: "🛰️", group: "nasa", operator: "NASA / JPL", crewed: false, when: "Jan 31, 1958", status: DONE, tagline: "First U.S. satellite — discovered the Van Allen radiation belts" },
    { id: "freedom-7", name: "Freedom 7 (Mercury-Redstone 3)", emoji: "🚀", group: "nasa", operator: "NASA", crewed: true, when: "May 5, 1961", status: DONE, tagline: "Alan Shepard becomes the first American in space" },
    { id: "friendship-7", name: "Friendship 7 (Mercury-Atlas 6)", emoji: "🌎", group: "nasa", operator: "NASA", crewed: true, when: "Feb 20, 1962", status: DONE, tagline: "John Glenn, first American to orbit the Earth" },
    { id: "gemini-4", name: "Gemini 4", emoji: "🧑‍🚀", group: "nasa", operator: "NASA", crewed: true, when: "June 3, 1965", status: DONE, tagline: "Ed White makes the first U.S. spacewalk" },
    { id: "apollo-1", name: "Apollo 1", emoji: "🕯️", group: "nasa", operator: "NASA", crewed: true, when: "Jan 27, 1967", status: LOST, tagline: "A cabin fire in a ground test claims Grissom, White & Chaffee" },
    { id: "apollo-8", name: "Apollo 8", emoji: "🌑", group: "nasa", operator: "NASA", crewed: true, when: "Dec 1968", status: DONE, tagline: "First humans to orbit the Moon — the 'Earthrise' photo" },

    {
      id: "apollo-11",
      name: "Apollo 11",
      emoji: "🌕",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      vehicle: "Saturn V + Apollo CSM/LM",
      when: "July 16–24, 1969",
      status: DONE,
      tagline: "First humans on the Moon • Saturn V",
      significance:
        "On 20 July 1969, Neil Armstrong and Buzz Aldrin became the first humans to set foot on another world. Apollo 11 fulfilled a national goal set eight years earlier and remains the defining achievement of the Space Age.",
      story: [
        { date: "Jul 16", heading: "Launch", body: "A Saturn V — the most powerful rocket ever flown to operational service — lifted the crew of three from Kennedy Space Center and sent them on a three-day coast to the Moon." },
        { date: "Jul 20", heading: "Powered descent", body: "Armstrong took manual control of the lunar module Eagle as it overflew a boulder-strewn crater, setting down on the Sea of Tranquility with the computer throwing overload alarms and barely 25 seconds of fuel to spare." },
        { date: "Jul 20", heading: "“One small step”", body: "Six hours after landing, Armstrong stepped onto the surface, followed by Aldrin. They spent about 2½ hours outside — planting a flag, taking photos, and collecting samples — while Michael Collins orbited above in Columbia." },
        { date: "Jul 24", heading: "Home", body: "The crew splashed down in the Pacific and entered three weeks of quarantine, a precaution against unknown lunar microbes that never materialised." },
      ],
      firsts: { items: ["First humans to land and walk on the Moon", "Returned 21.5 kg (47 lb) of the first lunar samples", "Met President Kennedy's 1961 goal of a crewed landing before the decade's end"] },
      challenges: { heading: "Challenges faced", items: ["1202/1201 guidance-computer alarms during descent — overloaded but never actually failing", "Automatic targeting aimed Eagle at a rocky crater; Armstrong flew long and landed manually", "Landed with only ~25 seconds of descent fuel remaining"] },
      legacy: { items: ["Effectively won the Space Race and became a generational symbol of what's achievable", "Six Apollo crews would walk on the Moon; 12 people total through 1972", "The returned samples reshaped our understanding of the Moon's origin"] },
      stats: [
        { label: "Crew", value: "3", note: "Armstrong • Aldrin • Collins" },
        { label: "Surface time", value: "21h 36m", note: "~2½ h outside the LM" },
        { label: "Samples", value: "21.5 kg", note: "First rocks from another world" },
        { label: "Duration", value: "8d 3h", note: "Launch to splashdown" },
      ],
      crew: [
        { name: "Neil Armstrong", role: "Commander" },
        { name: "Buzz Aldrin", role: "Lunar Module Pilot" },
        { name: "Michael Collins", role: "Command Module Pilot" },
      ],
      links: [{ label: "Mission overview", url: "https://www.nasa.gov/mission/apollo-11/", note: "NASA Apollo 11" }],
    },

    { id: "apollo-12", name: "Apollo 12", emoji: "🌑", group: "nasa", operator: "NASA", crewed: true, when: "Nov 1969", status: DONE, tagline: "Pinpoint landing beside the Surveyor 3 probe" },

    {
      id: "apollo-13",
      name: "Apollo 13",
      emoji: "🛟",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      vehicle: "Saturn V + Apollo CSM/LM",
      when: "April 11–17, 1970",
      status: DONE,
      tagline: "The successful failure • Saturn V",
      significance:
        "A routine third Moon landing turned into the greatest survival story in spaceflight. When an oxygen tank exploded 200,000 miles from home, mission control and crew improvised their way back alive — a triumph of engineering under pressure.",
      story: [
        { date: "Apr 11", heading: "Launch", body: "Jim Lovell's crew set off for the Fra Mauro highlands. An early engine shutdown on ascent was shrugged off; the real trouble was still two days away." },
        { date: "Apr 13", heading: "“Houston, we've had a problem”", body: "Routine stirring of an oxygen tank sparked an explosion that crippled the service module, venting oxygen and knocking out two of three fuel cells. The Moon landing was instantly off — survival was the only objective." },
        { heading: "Lifeboat", body: "The crew powered down the command module and moved into the lunar module Aquarius, never designed to keep three people alive. They looped around the Moon on a free-return trajectory to slingshot home." },
        { heading: "The mailbox", body: "Rising CO₂ threatened the crew until ground teams talked them through building an improvised scrubber adapter from a flight-plan cover, a sock, and duct tape. Power, water, and warmth were rationed to the edge for four freezing days." },
        { date: "Apr 17", heading: "Splashdown", body: "After a tense re-entry — the heat shield's condition unknown — Apollo 13 splashed down safely in the Pacific. All three came home." },
      ],
      firsts: { heading: "What they pulled off", items: ["Used the lunar module as a lifeboat — a contingency never truly flight-tested", "Improvised a CO₂ scrubber adapter from materials on board", "Set the record for the farthest humans have ever travelled from Earth"] },
      challenges: { heading: "The crisis", items: ["Oxygen tank #2 exploded, gutting the service module's power and air", "Carbon-dioxide buildup from mismatched scrubber canisters", "Severe power, water, and heat rationing in a cabin near freezing", "Re-entry with an unverified heat shield and no margin for error"] },
      legacy: { items: ["Reshaped NASA's approach to failure analysis, redundancy, and contingency planning", "Became the textbook case study in real-time problem solving under pressure", "Proved the value of a trained, improvising crew + ground team as one system"] },
      stats: [
        { label: "Crew", value: "3", note: "Lovell • Swigert • Haise" },
        { label: "Outcome", value: "All survived", note: "Landing aborted, crew recovered" },
        { label: "Max distance", value: "400,171 km", note: "Farthest humans have travelled" },
        { label: "Duration", value: "5d 22h", note: "Launch to splashdown" },
      ],
      crew: [
        { name: "Jim Lovell", role: "Commander" },
        { name: "Jack Swigert", role: "Command Module Pilot" },
        { name: "Fred Haise", role: "Lunar Module Pilot" },
      ],
      links: [{ label: "Mission overview", url: "https://www.nasa.gov/mission/apollo-13/", note: "NASA Apollo 13" }],
    },

    { id: "apollo-14", name: "Apollo 14", emoji: "🌑", group: "nasa", operator: "NASA", crewed: true, when: "Feb 1971", status: DONE, tagline: "Shepard returns to space and lands at Fra Mauro" },
    { id: "apollo-15", name: "Apollo 15", emoji: "🚙", group: "nasa", operator: "NASA", crewed: true, when: "Jul–Aug 1971", status: DONE, tagline: "First lunar roving vehicle on the Moon" },
    { id: "apollo-16", name: "Apollo 16", emoji: "🌑", group: "nasa", operator: "NASA", crewed: true, when: "Apr 1972", status: DONE, tagline: "Exploring the lunar highlands at Descartes" },
    { id: "apollo-17", name: "Apollo 17", emoji: "🌑", group: "nasa", operator: "NASA", crewed: true, when: "Dec 1972", status: DONE, tagline: "Last crewed Moon landing — first geologist on the Moon" },
    { id: "pioneer-10", name: "Pioneer 10", emoji: "🪐", group: "nasa", operator: "NASA", crewed: false, when: "1972", status: DONE, tagline: "First probe through the asteroid belt and past Jupiter" },
    { id: "skylab", name: "Skylab", emoji: "🛰️", group: "nasa", operator: "NASA", crewed: true, when: "1973–74", status: DONE, tagline: "First American space station" },
    { id: "apollo-soyuz", name: "Apollo–Soyuz Test Project", emoji: "🤝", group: "nasa", operator: "NASA / Soviet space program", crewed: true, when: "July 1975", status: DONE, tagline: "First international crewed docking — U.S. meets USSR in orbit" },
    { id: "viking-1", name: "Viking 1", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "1975–76", status: DONE, tagline: "First successful landing and photos from the surface of Mars" },
    { id: "voyager-2", name: "Voyager 2", emoji: "🪐", group: "nasa", operator: "NASA / JPL", crewed: false, when: "1977 – present", status: LIVE, tagline: "The only spacecraft to visit all four giant planets" },

    {
      id: "voyager-1",
      name: "Voyager 1",
      emoji: "🛰️",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      vehicle: "Titan IIIE-Centaur",
      when: "1977 – present",
      status: LIVE,
      tagline: "Humanity's farthest emissary • interstellar space",
      significance:
        "Launched in 1977, Voyager 1 toured the giant planets and then just kept going. In 2012 it became the first human-made object to cross into interstellar space — and, nearly half a century on, it is still faintly talking to Earth.",
      story: [
        { date: "1977", heading: "The Grand Tour", body: "A rare alignment of the outer planets let a single probe visit multiple worlds with gravity assists. Voyager 1 launched 16 days after Voyager 2 but took a faster route to Jupiter and Saturn." },
        { date: "1979–80", heading: "Jupiter & Saturn", body: "It revealed active volcanoes on Jupiter's moon Io — the first seen beyond Earth — and the intricate structure of Saturn's rings, before a close pass of the moon Titan flung it up and out of the planets' plane." },
        { date: "1990", heading: "Pale Blue Dot", body: "Turning back for a last look, Voyager 1 photographed Earth as a single pixel suspended in a sunbeam — an image that reframed our place in the cosmos." },
        { date: "2012", heading: "Into interstellar space", body: "Voyager 1 crossed the heliopause, the boundary where the Sun's bubble of solar wind gives way to the interstellar medium — the first spacecraft ever to do so." },
      ],
      firsts: { items: ["First human-made object to reach interstellar space", "Discovered active volcanism on Io, the first beyond Earth", "Most distant human-made object — and still receding", "Carries the Golden Record, a message to any finders"] },
      challenges: { heading: "Engineering against time", items: ["Decades-old computers with a few kilobytes of memory, programmed in obsolete code", "A plutonium power source that fades a little each year, forcing instruments to be switched off", "A ~20-hour one-way signal delay and a signal measured in billionths of a watt"] },
      legacy: { items: ["Gave the first close-up portraits of the outer Solar System", "Mapped the edge of the Sun's influence from the inside", "A cultural icon of exploration that will outlive the spacecraft and its makers"] },
      stats: [
        { label: "Distance", value: "24+ billion km", note: "And climbing every second" },
        { label: "Launched", value: "Sep 5, 1977", note: "Titan IIIE-Centaur" },
        { label: "Speed", value: "~17 km/s", note: "Relative to the Sun" },
        { label: "Signal delay", value: "~22 h", note: "One-way, light-speed" },
      ],
      links: [{ label: "Mission status", url: "https://voyager.jpl.nasa.gov/mission/status/", note: "JPL live Voyager status" }],
    },

    { id: "sts-1", name: "STS-1 (Columbia)", emoji: "🚀", group: "nasa", operator: "NASA", crewed: true, when: "Apr 12, 1981", status: DONE, tagline: "First flight of the Space Shuttle" },
    { id: "sts-51l", name: "STS-51-L (Challenger)", emoji: "💔", group: "nasa", operator: "NASA", crewed: true, when: "Jan 28, 1986", status: LOST, tagline: "Lost 73 seconds after launch; seven crew killed" },
    { id: "magellan", name: "Magellan", emoji: "🟠", group: "nasa", operator: "NASA / JPL", crewed: false, when: "1989–94", status: DONE, tagline: "Radar-mapped almost the entire surface of Venus" },
    { id: "galileo", name: "Galileo", emoji: "🪐", group: "nasa", operator: "NASA / JPL", crewed: false, when: "1989–2003", status: DONE, tagline: "First Jupiter orbiter; dropped a probe into its atmosphere" },

    {
      id: "hubble",
      name: "Hubble Space Telescope",
      emoji: "🔭",
      group: "nasa",
      operator: "NASA / ESA",
      crewed: false,
      vehicle: "Space Shuttle Discovery (STS-31)",
      when: "1990 – present",
      status: LIVE,
      tagline: "The observatory that rewrote cosmology",
      significance:
        "Hubble began as a near-disaster — a flawed mirror that blurred every image — and was rescued by astronauts into the most productive observatory in history. Its deep stares into empty sky changed our understanding of the universe's age, size, and fate.",
      story: [
        { date: "1990", heading: "Launch & a flawed mirror", body: "Deployed from Shuttle Discovery, Hubble's first images came back blurred. Its 2.4 m primary mirror had been ground to the wrong shape by a hair's width — spherical aberration that crippled its vision." },
        { date: "1993", heading: "The fix", body: "On the first servicing mission, spacewalking astronauts installed corrective optics — in effect, contact lenses for the telescope. Hubble's sight snapped into focus and the mission was saved." },
        { date: "1995", heading: "Deep Field", body: "Pointed at a seemingly empty patch of sky for ten days, Hubble revealed thousands of galaxies stretching back toward the dawn of the universe — one of the most profound images ever taken." },
        { date: "2009", heading: "Five servicing missions", body: "A succession of Shuttle crews upgraded Hubble's instruments and kept it alive — the only space telescope ever serviced by astronauts." },
      ],
      firsts: { items: ["Refined the universe's age to ~13.8 billion years", "Imaged some of the most distant galaxies ever seen (the Deep Fields)", "Provided key evidence for dark energy accelerating cosmic expansion", "The only telescope ever repaired and upgraded in orbit by astronauts"] },
      challenges: { heading: "Saved in orbit", items: ["A spherical-aberration flaw in the primary mirror blurred its first images", "Required corrective optics installed by spacewalkers on the 1993 servicing mission", "Kept operational across five Shuttle servicing missions through 2009"] },
      legacy: { items: ["The most scientifically productive observatory ever built", "Tens of thousands of papers and a generation of iconic cosmic images", "Still observing, now alongside the James Webb Space Telescope"] },
      stats: [
        { label: "Mirror", value: "2.4 m", note: "Primary aperture" },
        { label: "Orbit", value: "~535 km", note: "~95 min per orbit" },
        { label: "Launched", value: "Apr 24, 1990", note: "STS-31, Discovery" },
        { label: "Servicing", value: "5 missions", note: "1993 – 2009" },
      ],
      links: [{ label: "Hubble site", url: "https://science.nasa.gov/mission/hubble/", note: "NASA Hubble" }],
    },

    { id: "mars-pathfinder", name: "Mars Pathfinder & Sojourner", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "1996–97", status: DONE, tagline: "First rover to operate on Mars" },
    { id: "cassini", name: "Cassini–Huygens", emoji: "🪐", group: "nasa", operator: "NASA / ESA / ASI", crewed: false, when: "1997–2017", status: DONE, tagline: "Saturn orbiter; landed Huygens on the moon Titan" },
    { id: "iss", name: "International Space Station", emoji: "🛰️", group: "nasa", operator: "NASA / Roscosmos / ESA / JAXA / CSA", crewed: true, when: "1998 – present", status: LIVE, tagline: "Continuously crewed since 2000 — humanity's outpost in orbit" },
    { id: "sts-107", name: "STS-107 (Columbia)", emoji: "💔", group: "nasa", operator: "NASA", crewed: true, when: "Feb 1, 2003", status: LOST, tagline: "Lost during re-entry; seven crew killed" },
    { id: "mer", name: "Spirit & Opportunity", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2004–2018", status: DONE, tagline: "Twin Mars rovers — Opportunity roamed for 14 years" },
    { id: "spitzer", name: "Spitzer Space Telescope", emoji: "🔭", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2003–2020", status: DONE, tagline: "Saw the infrared universe through cosmic dust" },
    { id: "new-horizons", name: "New Horizons", emoji: "🌑", group: "nasa", operator: "NASA / JHUAPL", crewed: false, when: "2006 – present", status: LIVE, tagline: "First close-up flyby of Pluto (2015)" },
    { id: "kepler", name: "Kepler", emoji: "🔭", group: "nasa", operator: "NASA", crewed: false, when: "2009–2018", status: DONE, tagline: "Discovered thousands of exoplanets" },
    { id: "sts-135", name: "STS-135 (Atlantis)", emoji: "🚀", group: "nasa", operator: "NASA", crewed: true, when: "July 2011", status: DONE, tagline: "Final flight of the Space Shuttle program" },
    { id: "curiosity", name: "Curiosity (Mars Science Laboratory)", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2011 – present", status: LIVE, tagline: "Car-sized nuclear rover still exploring Gale Crater" },
    { id: "juno", name: "Juno", emoji: "🪐", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2011 – present", status: LIVE, tagline: "Polar orbiter peering beneath Jupiter's clouds" },
    { id: "osiris-rex", name: "OSIRIS-REx", emoji: "☄️", group: "nasa", operator: "NASA", crewed: false, when: "2016–2023", status: DONE, tagline: "Returned a sample of asteroid Bennu to Earth" },
    { id: "parker", name: "Parker Solar Probe", emoji: "☀️", group: "nasa", operator: "NASA / JHUAPL", crewed: false, when: "2018 – present", status: LIVE, tagline: "First spacecraft to fly through the Sun's corona" },
    { id: "perseverance", name: "Perseverance & Ingenuity", emoji: "🚁", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2021 – present", status: LIVE, tagline: "Mars rover + the first powered flight on another planet" },
    { id: "dart", name: "DART", emoji: "🎯", group: "nasa", operator: "NASA / JHUAPL", crewed: false, when: "2021–22", status: DONE, tagline: "First test of deflecting an asteroid by impact" },
    { id: "jwst", name: "James Webb Space Telescope", emoji: "🔭", group: "nasa", operator: "NASA / ESA / CSA", crewed: false, when: "2021 – present", status: LIVE, tagline: "The most powerful space telescope ever built" },
    { id: "artemis-1", name: "Artemis I", emoji: "🌙", group: "nasa", operator: "NASA", crewed: false, when: "Nov–Dec 2022", status: DONE, tagline: "Uncrewed first flight of SLS + Orion around the Moon" },
    { id: "europa-clipper", name: "Europa Clipper", emoji: "🪐", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2024 – en route", status: LIVE, tagline: "Headed to Jupiter's ocean moon Europa" },

    /* --- NASA, additional (stubs to flesh out) --- */
    { id: "ranger-7", name: "Ranger 7", emoji: "🌑", group: "nasa", operator: "NASA / JPL", crewed: false, when: "1964", status: DONE, tagline: "First close-up images of the Moon before impact" },
    { id: "mariner-4", name: "Mariner 4", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "1965", status: DONE, tagline: "First close-up images of another planet (Mars)" },
    { id: "gemini-3", name: "Gemini 3", emoji: "🧑‍🚀", group: "nasa", operator: "NASA", crewed: true, when: "1965", status: DONE, tagline: "First crewed Gemini — first orbital maneuvers by a crew" },
    { id: "gemini-6-7", name: "Gemini 6A & 7", emoji: "🤝", group: "nasa", operator: "NASA", crewed: true, when: "1965", status: DONE, tagline: "First crewed rendezvous of two spacecraft in orbit" },
    { id: "gemini-8", name: "Gemini 8", emoji: "🧑‍🚀", group: "nasa", operator: "NASA", crewed: true, when: "1966", status: DONE, tagline: "First docking of two spacecraft (Armstrong & Scott)" },
    { id: "surveyor-1", name: "Surveyor 1", emoji: "🌑", group: "nasa", operator: "NASA / JPL", crewed: false, when: "1966", status: DONE, tagline: "First U.S. soft landing on the Moon" },
    { id: "apollo-9", name: "Apollo 9", emoji: "🌑", group: "nasa", operator: "NASA", crewed: true, when: "1969", status: DONE, tagline: "First crewed test of the lunar module, in Earth orbit" },
    { id: "apollo-10", name: "Apollo 10", emoji: "🌑", group: "nasa", operator: "NASA", crewed: true, when: "1969", status: DONE, tagline: "Dress rehearsal — to within 9 miles of the lunar surface" },
    { id: "mariner-9", name: "Mariner 9", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "1971", status: DONE, tagline: "First spacecraft to orbit another planet (Mars)" },
    { id: "pioneer-11", name: "Pioneer 11", emoji: "🪐", group: "nasa", operator: "NASA", crewed: false, when: "1973", status: DONE, tagline: "First flyby of Saturn" },
    { id: "chandra", name: "Chandra X-ray Observatory", emoji: "🔭", group: "nasa", operator: "NASA", crewed: false, when: "1999 – present", status: LIVE, tagline: "NASA's flagship X-ray telescope" },
    { id: "stardust", name: "Stardust", emoji: "☄️", group: "nasa", operator: "NASA / JPL", crewed: false, when: "1999–2006", status: DONE, tagline: "First sample return of comet dust" },
    { id: "mars-odyssey", name: "2001 Mars Odyssey", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2001 – present", status: LIVE, tagline: "The longest-operating spacecraft at Mars" },
    { id: "messenger", name: "MESSENGER", emoji: "☿️", group: "nasa", operator: "NASA / JHUAPL", crewed: false, when: "2004–2015", status: DONE, tagline: "First spacecraft to orbit Mercury" },
    { id: "deep-impact", name: "Deep Impact", emoji: "☄️", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2005", status: DONE, tagline: "First mission to blast into a comet's nucleus" },
    { id: "mro", name: "Mars Reconnaissance Orbiter", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2005 – present", status: LIVE, tagline: "High-resolution eye in the sky over Mars" },
    { id: "dawn", name: "Dawn", emoji: "🪨", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2007–2018", status: DONE, tagline: "First to orbit two worlds — Vesta and Ceres" },
    { id: "phoenix", name: "Phoenix", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2008", status: DONE, tagline: "Confirmed water ice in the Martian soil" },
    { id: "lro", name: "Lunar Reconnaissance Orbiter", emoji: "🌑", group: "nasa", operator: "NASA", crewed: false, when: "2009 – present", status: LIVE, tagline: "Mapping the Moon in fine detail" },
    { id: "grail", name: "GRAIL", emoji: "🌑", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2011–12", status: DONE, tagline: "Mapped the Moon's gravity with twin probes" },
    { id: "maven", name: "MAVEN", emoji: "🔴", group: "nasa", operator: "NASA", crewed: false, when: "2013 – present", status: LIVE, tagline: "Studying how Mars lost its atmosphere" },
    { id: "insight", name: "InSight", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2018–2022", status: DONE, tagline: "First to measure marsquakes from the surface" },
    { id: "tess", name: "TESS", emoji: "🔭", group: "nasa", operator: "NASA", crewed: false, when: "2018 – present", status: LIVE, tagline: "All-sky hunter for nearby exoplanets" },
    { id: "lucy", name: "Lucy", emoji: "🪨", group: "nasa", operator: "NASA", crewed: false, when: "2021 – present", status: LIVE, tagline: "Touring Jupiter's Trojan asteroids" },
    { id: "psyche", name: "Psyche", emoji: "🪨", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2023 – en route", status: LIVE, tagline: "En route to a giant metal asteroid" },

    /* =========================================================
       International — other nations' agencies
       ========================================================= */
    { id: "sputnik-1", name: "Sputnik 1", emoji: "🛰️", group: "intl", operator: "Soviet space program", crewed: false, when: "Oct 4, 1957", status: DONE, tagline: "First artificial satellite — the Space Age begins" },
    { id: "luna-2", name: "Luna 2", emoji: "🌑", group: "intl", operator: "Soviet space program", crewed: false, when: "1959", status: DONE, tagline: "First human-made object to reach the Moon" },
    { id: "vostok-1", name: "Vostok 1", emoji: "🚀", group: "intl", operator: "Soviet space program", crewed: true, when: "Apr 12, 1961", status: DONE, tagline: "Yuri Gagarin becomes the first human in space" },
    { id: "vostok-6", name: "Vostok 6", emoji: "👩‍🚀", group: "intl", operator: "Soviet space program", crewed: true, when: "1963", status: DONE, tagline: "Valentina Tereshkova, first woman in space" },
    { id: "voskhod-2", name: "Voskhod 2", emoji: "🧑‍🚀", group: "intl", operator: "Soviet space program", crewed: true, when: "1965", status: DONE, tagline: "Alexei Leonov performs the first spacewalk" },
    { id: "luna-9", name: "Luna 9", emoji: "🌑", group: "intl", operator: "Soviet space program", crewed: false, when: "1966", status: DONE, tagline: "First soft landing on the Moon" },
    { id: "venera-7", name: "Venera 7", emoji: "🟠", group: "intl", operator: "Soviet space program", crewed: false, when: "1970", status: DONE, tagline: "First soft landing on another planet (Venus)" },
    { id: "lunokhod-1", name: "Lunokhod 1", emoji: "🚙", group: "intl", operator: "Soviet space program", crewed: false, when: "1970", status: DONE, tagline: "First roving vehicle on another world" },
    { id: "salyut-1", name: "Salyut 1", emoji: "🛰️", group: "intl", operator: "Soviet space program", crewed: true, when: "1971", status: DONE, tagline: "First space station" },
    { id: "mir", name: "Mir", emoji: "🛰️", group: "intl", operator: "Soviet space program / Roscosmos", crewed: true, when: "1986–2001", status: DONE, tagline: "Modular station that set long-duration records" },
    { id: "giotto", name: "Giotto", emoji: "☄️", group: "intl", operator: "ESA", crewed: false, when: "1986", status: DONE, tagline: "Close flyby of Halley's Comet" },
    { id: "mars-express", name: "Mars Express", emoji: "🔴", group: "intl", operator: "ESA", crewed: false, when: "2003 – present", status: LIVE, tagline: "ESA's first mission to Mars" },
    { id: "rosetta", name: "Rosetta & Philae", emoji: "☄️", group: "intl", operator: "ESA", crewed: false, when: "2004–2016", status: DONE, tagline: "First to orbit a comet and land on it" },
    { id: "gaia", name: "Gaia", emoji: "✨", group: "intl", operator: "ESA", crewed: false, when: "2013–2025", status: DONE, tagline: "Charted the precise positions of a billion+ stars" },
    { id: "juice", name: "JUICE", emoji: "🪐", group: "intl", operator: "ESA", crewed: false, when: "2023 – en route", status: LIVE, tagline: "Jupiter Icy Moons Explorer" },
    { id: "shenzhou-5", name: "Shenzhou 5", emoji: "🚀", group: "intl", operator: "CNSA", crewed: true, when: "2003", status: DONE, tagline: "First Chinese crewed spaceflight (Yang Liwei)" },
    { id: "change-4", name: "Chang'e 4", emoji: "🌑", group: "intl", operator: "CNSA", crewed: false, when: "2019", status: DONE, tagline: "First soft landing on the Moon's far side" },
    { id: "change-5", name: "Chang'e 5", emoji: "🌑", group: "intl", operator: "CNSA", crewed: false, when: "2020", status: DONE, tagline: "Returned the first lunar samples in 44 years" },
    { id: "tianwen-1", name: "Tianwen-1 & Zhurong", emoji: "🔴", group: "intl", operator: "CNSA", crewed: false, when: "2021", status: DONE, tagline: "China's first Mars orbiter and rover" },
    { id: "tiangong", name: "Tiangong", emoji: "🛰️", group: "intl", operator: "CNSA", crewed: true, when: "2021 – present", status: LIVE, tagline: "China's permanently crewed space station" },
    { id: "change-6", name: "Chang'e 6", emoji: "🌑", group: "intl", operator: "CNSA", crewed: false, when: "2024", status: DONE, tagline: "First samples returned from the Moon's far side" },
    { id: "chandrayaan-1", name: "Chandrayaan-1", emoji: "🌑", group: "intl", operator: "ISRO", crewed: false, when: "2008", status: DONE, tagline: "Helped confirm water on the Moon" },
    { id: "mangalyaan", name: "Mars Orbiter Mission (Mangalyaan)", emoji: "🔴", group: "intl", operator: "ISRO", crewed: false, when: "2013–2022", status: DONE, tagline: "Reached Mars on its very first attempt" },
    { id: "chandrayaan-3", name: "Chandrayaan-3", emoji: "🌑", group: "intl", operator: "ISRO", crewed: false, when: "2023", status: DONE, tagline: "First landing near the lunar south pole" },
    { id: "aditya-l1", name: "Aditya-L1", emoji: "☀️", group: "intl", operator: "ISRO", crewed: false, when: "2023 – present", status: LIVE, tagline: "India's first solar observatory" },
    { id: "hayabusa", name: "Hayabusa", emoji: "☄️", group: "intl", operator: "JAXA", crewed: false, when: "2003–2010", status: DONE, tagline: "First asteroid sample return (Itokawa)" },
    { id: "hayabusa2", name: "Hayabusa2", emoji: "☄️", group: "intl", operator: "JAXA", crewed: false, when: "2014–2020", status: DONE, tagline: "Sample return from asteroid Ryugu" },
    { id: "slim", name: "SLIM", emoji: "🌑", group: "intl", operator: "JAXA", crewed: false, when: "2024", status: DONE, tagline: "The “Moon Sniper” precision lunar lander" },

    /* =========================================================
       Commercial — private companies
       ========================================================= */
    { id: "falcon-1", name: "Falcon 1", emoji: "🚀", group: "commercial", operator: "SpaceX", crewed: false, when: "2008", status: DONE, tagline: "First privately developed liquid-fuel rocket to reach orbit" },
    { id: "dragon-cots", name: "Dragon (COTS Demo)", emoji: "📦", group: "commercial", operator: "SpaceX", crewed: false, when: "2012", status: DONE, tagline: "First commercial spacecraft to visit the ISS" },
    { id: "falcon9-landing", name: "Falcon 9 — first landing", emoji: "🚀", group: "commercial", operator: "SpaceX", crewed: false, when: "2015", status: DONE, tagline: "First orbital-class booster to land and be reused" },
    { id: "falcon-heavy", name: "Falcon Heavy / Starman", emoji: "🚗", group: "commercial", operator: "SpaceX", crewed: false, when: "2018", status: DONE, tagline: "Launched a Tesla spaceward; twin boosters landed together" },
    { id: "crew-dragon-demo2", name: "Crew Dragon Demo-2", emoji: "🧑‍🚀", group: "commercial", operator: "SpaceX", crewed: true, when: "2020", status: DONE, tagline: "First commercial crewed orbital flight" },
    { id: "inspiration4", name: "Inspiration4", emoji: "🌍", group: "commercial", operator: "SpaceX", crewed: true, when: "2021", status: DONE, tagline: "First all-civilian crew to orbit the Earth" },
    { id: "polaris-dawn", name: "Polaris Dawn", emoji: "🧑‍🚀", group: "commercial", operator: "SpaceX", crewed: true, when: "2024", status: DONE, tagline: "First commercial spacewalk" },
    { id: "starship", name: "Starship", emoji: "🚀", group: "commercial", operator: "SpaceX", crewed: false, when: "2023 – present", status: LIVE, tagline: "Largest, most powerful rocket ever — fully reusable" },
    { id: "new-shepard", name: "New Shepard", emoji: "🚀", group: "commercial", operator: "Blue Origin", crewed: true, when: "2015 – present", status: LIVE, tagline: "Reusable suborbital tourism vehicle" },
    { id: "new-glenn", name: "New Glenn", emoji: "🚀", group: "commercial", operator: "Blue Origin", crewed: false, when: "2025 – present", status: LIVE, tagline: "Heavy-lift, reusable orbital rocket" },
    { id: "electron", name: "Electron", emoji: "🚀", group: "commercial", operator: "Rocket Lab", crewed: false, when: "2018 – present", status: LIVE, tagline: "Dedicated small-satellite launcher" },
    { id: "vss-unity", name: "VSS Unity (SpaceShipTwo)", emoji: "🚀", group: "commercial", operator: "Virgin Galactic", crewed: true, when: "2021 – present", status: LIVE, tagline: "Air-launched crewed suborbital tourism" },
    { id: "starliner-cft", name: "Starliner Crew Flight Test", emoji: "🧑‍🚀", group: "commercial", operator: "Boeing", crewed: true, when: "2024", status: DONE, tagline: "First crewed Starliner — crew returned on Dragon" },
    { id: "im-1", name: "IM-1 Odysseus", emoji: "🌑", group: "commercial", operator: "Intuitive Machines", crewed: false, when: "2024", status: DONE, tagline: "First commercial spacecraft to land on the Moon" },
    { id: "beresheet", name: "Beresheet", emoji: "🌑", group: "commercial", operator: "SpaceIL", crewed: false, when: "2019", status: LOST, tagline: "First privately funded Moon-landing attempt (crash-landed)" },
  ];
})();
