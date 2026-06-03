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
   when          human-readable date / span — include a month where it
                 matters for ordering ("Jul 1969" sorts after "Mar 1969")
   status        { label, cls }  cls ∈ active-mission | complete | profile | lost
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

  const DONE = { label: "COMPLETE", cls: "complete" };
  const LIVE = { label: "ACTIVE", cls: "active-mission" };
  const LOST = { label: "LOST", cls: "lost" };
  const PLAN = { label: "PLANNED", cls: "profile" };

  window.ASTRO_MISSIONS = [
    /* =========================================================
       NASA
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
      links: [{ label: "Mission page", url: "https://www.nasa.gov/mission/artemis-iii/", note: "Official NASA Artemis III" }],
    },

    /* --- NASA history --- */
    { id: "explorer-1", name: "Explorer 1", emoji: "🛰️", group: "nasa", operator: "NASA / JPL", crewed: false, when: "Jan 31, 1958", status: DONE, tagline: "First U.S. satellite — discovered the Van Allen radiation belts" },
    { id: "freedom-7", name: "Freedom 7 (Mercury-Redstone 3)", emoji: "🚀", group: "nasa", operator: "NASA", crewed: true, when: "May 5, 1961", status: DONE, tagline: "Alan Shepard becomes the first American in space" },
    { id: "friendship-7", name: "Friendship 7 (Mercury-Atlas 6)", emoji: "🌎", group: "nasa", operator: "NASA", crewed: true, when: "Feb 20, 1962", status: DONE, tagline: "John Glenn, first American to orbit the Earth" },
    { id: "ranger-7", name: "Ranger 7", emoji: "🌑", group: "nasa", operator: "NASA / JPL", crewed: false, when: "Jul 1964", status: DONE, tagline: "First close-up images of the Moon before impact" },
    { id: "gemini-3", name: "Gemini 3", emoji: "🧑‍🚀", group: "nasa", operator: "NASA", crewed: true, when: "Mar 1965", status: DONE, tagline: "First crewed Gemini — first orbital maneuvers by a crew" },
    { id: "gemini-4", name: "Gemini 4", emoji: "🧑‍🚀", group: "nasa", operator: "NASA", crewed: true, when: "June 3, 1965", status: DONE, tagline: "Ed White makes the first U.S. spacewalk" },
    { id: "mariner-4", name: "Mariner 4", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "Jul 1965", status: DONE, tagline: "First close-up images of another planet (Mars)" },
    { id: "gemini-6-7", name: "Gemini 6A & 7", emoji: "🤝", group: "nasa", operator: "NASA", crewed: true, when: "Dec 1965", status: DONE, tagline: "First crewed rendezvous of two spacecraft in orbit" },
    { id: "gemini-8", name: "Gemini 8", emoji: "🧑‍🚀", group: "nasa", operator: "NASA", crewed: true, when: "Mar 1966", status: DONE, tagline: "First docking of two spacecraft (Armstrong & Scott)" },
    { id: "surveyor-1", name: "Surveyor 1", emoji: "🌑", group: "nasa", operator: "NASA / JPL", crewed: false, when: "Jun 1966", status: DONE, tagline: "First U.S. soft landing on the Moon" },
    { id: "gemini-12", name: "Gemini 12", emoji: "🧑‍🚀", group: "nasa", operator: "NASA", crewed: true, when: "Nov 1966", status: DONE, tagline: "Aldrin masters spacewalking, closing out Project Gemini" },
    { id: "apollo-1", name: "Apollo 1", emoji: "🕯️", group: "nasa", operator: "NASA", crewed: true, when: "Jan 27, 1967", status: LOST, tagline: "A cabin fire in a ground test claims Grissom, White & Chaffee" },
    { id: "apollo-7", name: "Apollo 7", emoji: "🚀", group: "nasa", operator: "NASA", crewed: true, when: "Oct 1968", status: DONE, tagline: "First crewed Apollo flight — Earth-orbit shakedown" },

    {
      id: "apollo-8",
      name: "Apollo 8",
      emoji: "🌍",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      vehicle: "Saturn V + Apollo CSM",
      when: "Dec 21–27, 1968",
      status: DONE,
      tagline: "First humans to orbit the Moon — the 'Earthrise' flight",
      significance:
        "The boldest gamble of the Space Race. Barely a year after the Apollo 1 fire, NASA flew the first crewed Saturn V all the way to the Moon — and three astronauts became the first humans to leave Earth's gravity, orbit another world, and watch our planet rise over the lunar horizon.",
      story: [
        { date: "Dec 21", heading: "Leap of faith", body: "The first crewed launch of the giant Saturn V sent Borman, Lovell and Anders toward the Moon — a destination added to the flight only months earlier when the lunar module fell behind schedule." },
        { date: "Dec 24", heading: "Ten orbits of the Moon", body: "On Christmas Eve they became the first humans to orbit the Moon, broadcasting a reading from Genesis to the largest television audience in history." },
        { heading: "Earthrise", body: "Anders captured Earth rising over the barren lunar limb — a single photograph that helped ignite the modern environmental movement." },
        { date: "Dec 27", heading: "Home", body: "A flawless return and Pacific splashdown closed out humanity's first round trip to another world." },
      ],
      firsts: { items: ["First humans to leave low-Earth orbit", "First to orbit the Moon", "First crewed flight of the Saturn V", "The 'Earthrise' photograph"] },
      challenges: { heading: "The gamble", items: ["Flown on an accelerated schedule to beat a feared Soviet circumlunar flight", "First time humans rode the largest rocket ever built", "The engine simply had to fire to leave lunar orbit — there was no free-return margin once captured"] },
      legacy: { items: ["Proved the Saturn V and deep-space navigation, paving the way for Apollo 11", "'Earthrise' reframed how humanity saw its own planet"] },
      stats: [
        { label: "Crew", value: "3", note: "Borman • Lovell • Anders" },
        { label: "Lunar orbits", value: "10", note: "Christmas Eve, 1968" },
        { label: "Duration", value: "6d 3h", note: "Launch to splashdown" },
      ],
      crew: [
        { name: "Frank Borman", role: "Commander" },
        { name: "Jim Lovell", role: "Command Module Pilot" },
        { name: "Bill Anders", role: "Lunar Module Pilot" },
      ],
      links: [{ label: "Mission overview", url: "https://www.nasa.gov/mission/apollo-8/", note: "NASA Apollo 8" }],
    },

    { id: "apollo-9", name: "Apollo 9", emoji: "🌑", group: "nasa", operator: "NASA", crewed: true, when: "Mar 1969", status: DONE, tagline: "First crewed test of the lunar module, in Earth orbit" },
    { id: "apollo-10", name: "Apollo 10", emoji: "🌑", group: "nasa", operator: "NASA", crewed: true, when: "May 1969", status: DONE, tagline: "Dress rehearsal — to within 9 miles of the lunar surface" },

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
    { id: "mariner-9", name: "Mariner 9", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "May 1971", status: DONE, tagline: "First spacecraft to orbit another planet (Mars)" },
    { id: "apollo-15", name: "Apollo 15", emoji: "🚙", group: "nasa", operator: "NASA", crewed: true, when: "Jul–Aug 1971", status: DONE, tagline: "First lunar roving vehicle on the Moon" },
    { id: "pioneer-10", name: "Pioneer 10", emoji: "🪐", group: "nasa", operator: "NASA", crewed: false, when: "Mar 1972", status: DONE, tagline: "First probe through the asteroid belt and past Jupiter" },
    { id: "apollo-16", name: "Apollo 16", emoji: "🌑", group: "nasa", operator: "NASA", crewed: true, when: "Apr 1972", status: DONE, tagline: "Exploring the lunar highlands at Descartes" },

    {
      id: "apollo-17",
      name: "Apollo 17",
      emoji: "🌑",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      vehicle: "Saturn V + Apollo CSM/LM",
      when: "Dec 1972",
      status: DONE,
      tagline: "Last crewed Moon landing — first geologist on the Moon",
      significance:
        "Humanity's last walk on the Moon — so far. Apollo 17 was the longest and most scientifically ambitious lunar landing, and the only one to carry a professional geologist to the surface.",
      story: [
        { date: "Dec 7", heading: "Night launch", body: "The only nighttime Apollo launch turned the Florida coast to daylight as the final Saturn V climbed away." },
        { heading: "Three days at Taurus-Littrow", body: "Cernan and Schmitt drove the rover across a valley deeper than the Grand Canyon, where geologist Schmitt discovered startling orange volcanic glass." },
        { heading: "The last footprints", body: "Gene Cernan climbed the ladder last, becoming — for now — the most recent human to stand on another world." },
      ],
      firsts: { items: ["Only professional geologist (Harrison Schmitt) to walk on the Moon", "Longest lunar surface stay and longest rover traverse of the Apollo program", "Last crewed landing on the Moon to date"] },
      legacy: { items: ["Closed the Apollo era after six successful landings", "Its samples are still being studied decades later", "The 'last footprints' that Artemis now aims to follow"] },
      stats: [
        { label: "Crew", value: "3", note: "Cernan • Evans • Schmitt" },
        { label: "Surface time", value: "~75 h", note: "Three moonwalks" },
        { label: "Samples", value: "111 kg", note: "Most of any Apollo mission" },
      ],
      crew: [
        { name: "Gene Cernan", role: "Commander" },
        { name: "Ron Evans", role: "Command Module Pilot" },
        { name: "Harrison Schmitt", role: "Lunar Module Pilot · geologist" },
      ],
      links: [{ label: "Mission overview", url: "https://www.nasa.gov/mission/apollo-17/", note: "NASA Apollo 17" }],
    },

    { id: "mariner-10", name: "Mariner 10", emoji: "☿️", group: "nasa", operator: "NASA / JPL", crewed: false, when: "1973–75", status: DONE, tagline: "First Mercury flyby; first use of a gravity assist" },
    { id: "pioneer-11", name: "Pioneer 11", emoji: "🪐", group: "nasa", operator: "NASA", crewed: false, when: "Apr 1973", status: DONE, tagline: "First flyby of Saturn" },
    { id: "skylab", name: "Skylab", emoji: "🛰️", group: "nasa", operator: "NASA", crewed: true, when: "May 1973 – 1974", status: DONE, tagline: "First American space station" },
    { id: "viking-1", name: "Viking 1", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "1975–76", status: DONE, tagline: "First successful landing and photos from the surface of Mars" },
    { id: "apollo-soyuz", name: "Apollo–Soyuz Test Project", emoji: "🤝", group: "nasa", operator: "NASA / Soviet space program", crewed: true, when: "Jul 1975", status: DONE, tagline: "First international crewed docking — U.S. meets USSR in orbit" },
    { id: "viking-2", name: "Viking 2", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "1975–76", status: DONE, tagline: "Second Viking lander + orbiter at Mars" },
    { id: "voyager-2", name: "Voyager 2", emoji: "🪐", group: "nasa", operator: "NASA / JPL", crewed: false, when: "Aug 1977 – present", status: LIVE, tagline: "The only spacecraft to visit all four giant planets" },

    {
      id: "voyager-1",
      name: "Voyager 1",
      emoji: "🛰️",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      vehicle: "Titan IIIE-Centaur",
      when: "Sep 1977 – present",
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

    {
      id: "sts-51l",
      name: "STS-51-L (Challenger)",
      emoji: "💔",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      vehicle: "Space Shuttle Challenger",
      when: "Jan 28, 1986",
      status: LOST,
      tagline: "Lost 73 seconds after launch; seven crew killed",
      significance:
        "A national tragedy that reshaped human spaceflight. Challenger broke apart 73 seconds after liftoff, killing all seven aboard — including Christa McAuliffe, who would have been the first teacher in space — as a nation watched live.",
      story: [
        { heading: "A cold morning", body: "Challenger launched on an unusually freezing Florida morning, against the warnings of engineers worried about the booster seals." },
        { heading: "73 seconds", body: "A rubber O-ring in a solid rocket booster, stiffened by the cold, failed to seal. Hot gas burned through, and aerodynamic forces tore the orbiter apart over the Atlantic." },
        { heading: "Reckoning", body: "The Rogers Commission — with physicist Richard Feynman's famous ice-water demonstration — exposed how schedule pressure had overridden engineering caution." },
      ],
      challenges: { heading: "What went wrong", items: ["A solid-rocket-booster O-ring lost its seal in near-freezing temperatures", "Engineers' launch-eve warnings were overruled by management", "No crew-escape system existed on the early Shuttle"] },
      legacy: { items: ["Grounded the Shuttle fleet for nearly three years", "Forced a sweeping overhaul of NASA's safety culture and decision-making", "A permanent lesson in listening to the engineers closest to the data"] },
      stats: [
        { label: "Crew", value: "7", note: "All lost" },
        { label: "Failure", value: "T+73 s", note: "SRB O-ring burn-through" },
        { label: "Stand-down", value: "~32 months", note: "Until STS-26 in 1988" },
      ],
      crew: [
        { name: "Dick Scobee", role: "Commander" },
        { name: "Michael Smith", role: "Pilot" },
        { name: "Ronald McNair", role: "Mission Specialist" },
        { name: "Ellison Onizuka", role: "Mission Specialist" },
        { name: "Judith Resnik", role: "Mission Specialist" },
        { name: "Gregory Jarvis", role: "Payload Specialist" },
        { name: "Christa McAuliffe", role: "Payload Specialist · Teacher in Space" },
      ],
      links: [{ label: "Remembering Challenger", url: "https://www.nasa.gov/challenger-sts-51l-accident/", note: "NASA" }],
    },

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
      when: "Apr 1990 – present",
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
    { id: "chandra", name: "Chandra X-ray Observatory", emoji: "🔭", group: "nasa", operator: "NASA", crewed: false, when: "Jul 1999 – present", status: LIVE, tagline: "NASA's flagship X-ray telescope" },
    { id: "stardust", name: "Stardust", emoji: "☄️", group: "nasa", operator: "NASA / JPL", crewed: false, when: "1999–2006", status: DONE, tagline: "First sample return of comet dust" },

    {
      id: "cassini",
      name: "Cassini–Huygens",
      emoji: "🪐",
      group: "nasa",
      operator: "NASA / ESA / ASI",
      crewed: false,
      vehicle: "Titan IVB / Centaur",
      when: "1997–2017",
      status: DONE,
      tagline: "Saturn orbiter; landed Huygens on the moon Titan",
      significance:
        "Two decades exploring Saturn. The NASA–ESA Cassini orbiter studied the ringed planet, its rings, and its moons for 13 years, and parachuted ESA's Huygens probe onto Titan — the first and only landing in the outer Solar System.",
      story: [
        { date: "1997 → 2004", heading: "The long cruise", body: "Cassini took seven years and four gravity assists to reach Saturn, slipping into orbit in 2004 to begin the first long-term study of the planet." },
        { date: "2005", heading: "Huygens on Titan", body: "The European Huygens probe descended through Titan's thick orange haze and landed on a surface of water-ice 'rocks' and hydrocarbon mud — the most distant landing ever made." },
        { heading: "Ocean worlds", body: "Cassini discovered icy geysers erupting from the south pole of Enceladus and seas of liquid methane on Titan, revealing two of the Solar System's best places to look for life." },
        { date: "2017", heading: "The Grand Finale", body: "Low on fuel, Cassini was deliberately plunged into Saturn to avoid ever contaminating those moons — sending data until the very last second." },
      ],
      firsts: { items: ["First spacecraft to orbit Saturn", "First (and only) landing in the outer Solar System (Titan)", "Discovered the water-vapour plumes of Enceladus"] },
      legacy: { items: ["Turned Enceladus and Titan into prime targets in the search for life", "13 years of data still shaping planetary science"] },
      stats: [
        { label: "At Saturn", value: "2004–2017", note: "13 years in orbit" },
        { label: "Titan landing", value: "Jan 2005", note: "ESA Huygens probe" },
        { label: "Ended", value: "Sep 15, 2017", note: "Grand Finale dive" },
      ],
      links: [{ label: "Mission site", url: "https://science.nasa.gov/mission/cassini/", note: "NASA Cassini" }],
    },

    { id: "mars-odyssey", name: "2001 Mars Odyssey", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2001 – present", status: LIVE, tagline: "The longest-operating spacecraft at Mars" },
    { id: "messenger", name: "MESSENGER", emoji: "☿️", group: "nasa", operator: "NASA / JHUAPL", crewed: false, when: "2004–2015", status: DONE, tagline: "First spacecraft to orbit Mercury" },
    { id: "deep-impact", name: "Deep Impact", emoji: "☄️", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2005", status: DONE, tagline: "First mission to blast into a comet's nucleus" },
    { id: "mro", name: "Mars Reconnaissance Orbiter", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2005 – present", status: LIVE, tagline: "High-resolution eye in the sky over Mars" },

    {
      id: "new-horizons",
      name: "New Horizons",
      emoji: "🌑",
      group: "nasa",
      operator: "NASA / JHUAPL",
      crewed: false,
      vehicle: "Atlas V 551",
      when: "Jan 2006 – present",
      status: LIVE,
      tagline: "First close-up flyby of Pluto (2015)",
      significance:
        "The fastest spacecraft ever launched, sent to the last unexplored corner of the classical Solar System. In 2015 New Horizons gave humanity its first close look at Pluto, then pressed on deeper into the Kuiper Belt.",
      story: [
        { date: "2006", heading: "Fastest launch ever", body: "New Horizons left Earth faster than any spacecraft before it, yet still needed nine and a half years to cross the Solar System to Pluto." },
        { date: "Jul 2015", heading: "Pluto revealed", body: "The flyby transformed a fuzzy dot into a complex world of nitrogen-ice plains, water-ice mountains, and a giant heart-shaped glacier." },
        { date: "2019", heading: "Deeper still", body: "It flew past Arrokoth, a pristine 'contact binary' — the most distant object ever explored up close." },
      ],
      firsts: { items: ["First spacecraft to explore Pluto", "Most distant flyby of any object (Arrokoth, 2019)", "Completed humanity's reconnaissance of the classical planets"] },
      legacy: { items: ["Recast Pluto and the Kuiper Belt as geologically active worlds", "Still returning data from the outer Solar System"] },
      stats: [
        { label: "Launched", value: "Jan 19, 2006", note: "Fastest launch to date" },
        { label: "Pluto flyby", value: "Jul 14, 2015", note: "After 9.5-year cruise" },
        { label: "Arrokoth", value: "Jan 1, 2019", note: "Most distant flyby ever" },
      ],
      links: [{ label: "Mission site", url: "https://science.nasa.gov/mission/new-horizons/", note: "NASA New Horizons" }],
    },

    { id: "phoenix", name: "Phoenix", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2008", status: DONE, tagline: "Confirmed water ice in the Martian soil" },
    { id: "dawn", name: "Dawn", emoji: "🪨", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2007–2018", status: DONE, tagline: "First to orbit two worlds — Vesta and Ceres" },
    { id: "lro", name: "Lunar Reconnaissance Orbiter", emoji: "🌑", group: "nasa", operator: "NASA", crewed: false, when: "2009 – present", status: LIVE, tagline: "Mapping the Moon in fine detail" },
    { id: "kepler", name: "Kepler", emoji: "🔭", group: "nasa", operator: "NASA", crewed: false, when: "2009–2018", status: DONE, tagline: "Discovered thousands of exoplanets" },
    { id: "sts-135", name: "STS-135 (Atlantis)", emoji: "🚀", group: "nasa", operator: "NASA", crewed: true, when: "Jul 2011", status: DONE, tagline: "Final flight of the Space Shuttle program" },
    { id: "grail", name: "GRAIL", emoji: "🌑", group: "nasa", operator: "NASA / JPL", crewed: false, when: "Sep 2011 – 2012", status: DONE, tagline: "Mapped the Moon's gravity with twin probes" },
    { id: "juno", name: "Juno", emoji: "🪐", group: "nasa", operator: "NASA / JPL", crewed: false, when: "Aug 2011 – present", status: LIVE, tagline: "Polar orbiter peering beneath Jupiter's clouds" },

    {
      id: "curiosity",
      name: "Curiosity (Mars Science Laboratory)",
      emoji: "🔴",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      vehicle: "Atlas V 541",
      when: "Nov 2011 – present",
      status: LIVE,
      tagline: "Car-sized nuclear rover still exploring Gale Crater",
      significance:
        "A nuclear-powered, car-sized laboratory that has roamed Mars's Gale Crater since 2012, proving that the Red Planet once had lakes and the chemistry to support microbial life.",
      story: [
        { date: "Nov 2011", heading: "Launch", body: "Too heavy for airbags, Curiosity needed an entirely new way to land on Mars." },
        { date: "Aug 2012", heading: "Seven minutes of terror", body: "A rocket-powered 'sky crane' lowered the one-tonne rover to the surface on cables — a nerve-shredding sequence that worked flawlessly." },
        { heading: "An ancient lake", body: "Curiosity found a dried-up streambed and lakebed clays, confirming Gale Crater was once a habitable environment with liquid water." },
      ],
      firsts: { items: ["First rocket-powered 'sky crane' landing on Mars", "Confirmed Mars once had long-lived habitable lakes", "Detected organic molecules and seasonal methane"] },
      legacy: { items: ["Proved a large nuclear rover could be landed precisely", "Paved the way for Perseverance and sample return"] },
      stats: [
        { label: "Landed", value: "Aug 6, 2012", note: "Gale Crater" },
        { label: "Power", value: "Nuclear (RTG)", note: "No reliance on sunlight" },
        { label: "Status", value: "Still roving", note: "Climbing Mount Sharp" },
      ],
      links: [{ label: "Mission site", url: "https://science.nasa.gov/mission/msl-curiosity/", note: "NASA Curiosity" }],
    },

    { id: "maven", name: "MAVEN", emoji: "🔴", group: "nasa", operator: "NASA", crewed: false, when: "2013 – present", status: LIVE, tagline: "Studying how Mars lost its atmosphere" },
    { id: "osiris-rex", name: "OSIRIS-REx", emoji: "☄️", group: "nasa", operator: "NASA", crewed: false, when: "2016–2023", status: DONE, tagline: "Returned a sample of asteroid Bennu to Earth" },
    { id: "tess", name: "TESS", emoji: "🔭", group: "nasa", operator: "NASA", crewed: false, when: "Apr 2018 – present", status: LIVE, tagline: "All-sky hunter for nearby exoplanets" },
    { id: "parker", name: "Parker Solar Probe", emoji: "☀️", group: "nasa", operator: "NASA / JHUAPL", crewed: false, when: "Aug 2018 – present", status: LIVE, tagline: "First spacecraft to fly through the Sun's corona" },
    { id: "insight", name: "InSight", emoji: "🔴", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2018–2022", status: DONE, tagline: "First to measure marsquakes from the surface" },

    {
      id: "perseverance",
      name: "Perseverance & Ingenuity",
      emoji: "🚁",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      vehicle: "Atlas V 541",
      when: "Feb 2021 – present",
      status: LIVE,
      tagline: "Mars rover + the first powered flight on another planet",
      significance:
        "NASA's astrobiology rover, hunting for signs of ancient life in a dried-up river delta and caching rock samples for a future return to Earth — and carrying Ingenuity, the little helicopter that made the first powered flight on another world.",
      story: [
        { date: "Feb 2021", heading: "Touchdown in Jezero", body: "Perseverance sky-craned into Jezero Crater, an ancient lake and river delta — among the most promising places on Mars to find traces of past life." },
        { date: "Apr 2021", heading: "Ingenuity flies", body: "The 1.8 kg helicopter lifted off the Martian surface — the first powered, controlled flight on another planet, in air a hundred times thinner than Earth's." },
        { heading: "Caching the future", body: "The rover is drilling and sealing rock cores, building a depot of samples a later mission aims to bring home." },
      ],
      firsts: { items: ["First powered, controlled flight on another planet (Ingenuity)", "First caching of Mars samples for future return", "First production of oxygen from the Martian atmosphere (MOXIE)"] },
      legacy: { items: ["Ingenuity flew dozens of times, far beyond its planned five", "Building the sample cache central to Mars Sample Return"] },
      stats: [
        { label: "Landed", value: "Feb 18, 2021", note: "Jezero Crater" },
        { label: "Ingenuity", value: "72 flights", note: "First aircraft on Mars" },
        { label: "Status", value: "Active", note: "Exploring the delta" },
      ],
      links: [{ label: "Mission site", url: "https://science.nasa.gov/mission/mars-2020-perseverance/", note: "NASA Perseverance" }],
    },

    { id: "lucy", name: "Lucy", emoji: "🪨", group: "nasa", operator: "NASA", crewed: false, when: "Oct 2021 – present", status: LIVE, tagline: "Touring Jupiter's Trojan asteroids" },
    { id: "dart", name: "DART", emoji: "🎯", group: "nasa", operator: "NASA / JHUAPL", crewed: false, when: "2021–22", status: DONE, tagline: "First test of deflecting an asteroid by impact" },

    {
      id: "jwst",
      name: "James Webb Space Telescope",
      emoji: "🔭",
      group: "nasa",
      operator: "NASA / ESA / CSA",
      crewed: false,
      vehicle: "Ariane 5",
      when: "Dec 2021 – present",
      status: LIVE,
      tagline: "The most powerful space telescope ever built",
      significance:
        "Hubble's successor and the most powerful space telescope ever flown. From a vantage point a million miles from Earth, Webb sees the first galaxies to form, peers through dust into stellar nurseries, and reads the atmospheres of distant worlds — all in infrared.",
      story: [
        { date: "Dec 25, 2021", heading: "A perfect launch", body: "An Ariane 5 placed Webb on a precise path to the Sun-Earth L2 point, saving so much fuel it roughly doubled the telescope's expected lifetime." },
        { heading: "The unfolding", body: "Over a tense month, Webb unfurled a tennis-court-sized sunshield and a 6.5 m segmented gold mirror — hundreds of single-point failures that all had to work, a million miles from any repair." },
        { date: "2022", heading: "First light", body: "Its debut images reached deeper into the early universe than ever before and resolved the chemistry of exoplanet skies." },
      ],
      firsts: { items: ["Largest mirror ever flown in space (6.5 m)", "Sees some of the earliest galaxies yet observed", "Detailed chemical fingerprints of exoplanet atmospheres"] },
      challenges: { heading: "Nothing could go wrong", items: ["A complex deployment with ~344 single-point failure mechanisms", "Stationed at L2, ~1.5 million km away — far beyond any servicing mission", "Decades of development and cost overruns riding on one launch"] },
      legacy: { items: ["Opened a new window on the infant universe", "The flagship observatory of this generation, partnering with Hubble"] },
      stats: [
        { label: "Mirror", value: "6.5 m", note: "18 gold-coated segments" },
        { label: "Location", value: "Sun-Earth L2", note: "~1.5 million km away" },
        { label: "Launched", value: "Dec 25, 2021", note: "Ariane 5" },
      ],
      links: [{ label: "Webb site", url: "https://science.nasa.gov/mission/webb/", note: "NASA Webb" }],
    },

    { id: "artemis-1", name: "Artemis I", emoji: "🌙", group: "nasa", operator: "NASA", crewed: false, when: "Nov–Dec 2022", status: DONE, tagline: "Uncrewed first flight of SLS + Orion around the Moon" },
    { id: "psyche", name: "Psyche", emoji: "🪨", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2023 – en route", status: LIVE, tagline: "En route to a giant metal asteroid" },
    { id: "europa-clipper", name: "Europa Clipper", emoji: "🪐", group: "nasa", operator: "NASA / JPL", crewed: false, when: "2024 – en route", status: LIVE, tagline: "Headed to Jupiter's ocean moon Europa" },

    /* =========================================================
       International — other nations' agencies
       ========================================================= */
    {
      id: "sputnik-1",
      name: "Sputnik 1",
      emoji: "🛰️",
      group: "intl",
      operator: "Soviet space program",
      crewed: false,
      vehicle: "R-7 (Sputnik) rocket",
      when: "Oct 4, 1957",
      status: DONE,
      tagline: "First artificial satellite — the Space Age begins",
      significance:
        "The shot that started the Space Age. A polished metal sphere the size of a beach ball, Sputnik 1 was the first artificial satellite — and its steady radio beep, picked up by amateur sets worldwide, stunned the United States into the Space Race.",
      story: [
        { date: "Oct 4, 1957", heading: "Beep… beep…", body: "Sputnik reached orbit and began transmitting a simple repeating tone that anyone with a shortwave radio could hear passing overhead." },
        { heading: "The 'Sputnik crisis'", body: "That a rival could place an object over American skies triggered alarm, a surge in science education, and within a year the creation of NASA." },
      ],
      firsts: { items: ["First artificial satellite", "First human-made object placed in orbit", "Opened the Space Age and the Space Race"] },
      legacy: { items: ["Spurred the founding of NASA and DARPA", "Launched a generation's investment in science and engineering"] },
      stats: [
        { label: "Mass", value: "84 kg", note: "~58 cm sphere" },
        { label: "Orbit", value: "~96 min", note: "Per revolution" },
        { label: "Date", value: "Oct 4, 1957", note: "Baikonur" },
      ],
      links: [{ label: "About Sputnik", url: "https://www.nasa.gov/history/sputnik/", note: "NASA history" }],
    },

    { id: "luna-2", name: "Luna 2", emoji: "🌑", group: "intl", operator: "Soviet space program", crewed: false, when: "Sep 1959", status: DONE, tagline: "First human-made object to reach the Moon" },
    { id: "luna-3", name: "Luna 3", emoji: "🌑", group: "intl", operator: "Soviet space program", crewed: false, when: "Oct 1959", status: DONE, tagline: "First photographs of the far side of the Moon" },

    {
      id: "vostok-1",
      name: "Vostok 1",
      emoji: "🚀",
      group: "intl",
      operator: "Soviet space program",
      crewed: true,
      vehicle: "Vostok-K rocket",
      when: "Apr 12, 1961",
      status: DONE,
      tagline: "Yuri Gagarin becomes the first human in space",
      significance:
        "The first human in space. On 12 April 1961, Soviet cosmonaut Yuri Gagarin orbited the Earth once aboard Vostok 1 — a 108-minute flight that made him, overnight, the most famous person on the planet.",
      story: [
        { heading: "“Poyekhali!” — Off we go!", body: "Gagarin lifted off from Baikonur with the now-legendary cry, riding a capsule he could not fly: the controls were locked, the flight fully automatic." },
        { heading: "One orbit", body: "He circled the Earth a single time, becoming the first person to see the whole planet from space." },
        { heading: "A leap to land", body: "By design, Gagarin ejected from the capsule during descent and parachuted down separately — a detail kept quiet for years." },
      ],
      firsts: { items: ["First human in space", "First human to orbit the Earth"] },
      challenges: { heading: "Into the unknown", items: ["No one knew if a human could function in weightlessness — the capsule flew automatically just in case", "A service-module separation glitch caused a violent spin before re-entry steadied"] },
      legacy: { items: ["A defining Soviet triumph of the Space Race", "Pushed President Kennedy to commit America to the Moon weeks later"] },
      stats: [
        { label: "Duration", value: "108 min", note: "One orbit" },
        { label: "Pilot", value: "Yuri Gagarin", note: "Age 27" },
        { label: "Date", value: "Apr 12, 1961", note: "Now 'Yuri's Night'" },
      ],
      crew: [{ name: "Yuri Gagarin", role: "Pilot-Cosmonaut" }],
    },

    { id: "vostok-6", name: "Vostok 6", emoji: "👩‍🚀", group: "intl", operator: "Soviet space program", crewed: true, when: "Jun 1963", status: DONE, tagline: "Valentina Tereshkova, first woman in space" },

    {
      id: "voskhod-2",
      name: "Voskhod 2",
      emoji: "🧑‍🚀",
      group: "intl",
      operator: "Soviet space program",
      crewed: true,
      vehicle: "Voskhod rocket",
      when: "Mar 1965",
      status: DONE,
      tagline: "Alexei Leonov performs the first spacewalk",
      significance:
        "The first spacewalk. In March 1965 Alexei Leonov floated free of his Voskhod 2 capsule for twelve minutes — and very nearly couldn't get back in when his suit ballooned stiff in the vacuum.",
      story: [
        { heading: "Twelve minutes outside", body: "Tethered to the capsule, Leonov became the first human to move freely in open space." },
        { heading: "A suit gone rigid", body: "His pressurised suit swelled until he couldn't fit back through the airlock; he secretly bled off pressure to squeeze inside, soaked in sweat." },
        { heading: "Lost in the snow", body: "An automatic re-entry failure forced a manual landing far off course; the crew spent a freezing night in the Ural forest before rescuers reached them." },
      ],
      firsts: { items: ["First spacewalk (extravehicular activity)"] },
      challenges: { heading: "So much nearly went wrong", items: ["A ballooning suit that almost trapped Leonov outside", "A failed automatic re-entry, flown manually", "Landed in deep snow among wolves, awaiting rescue overnight"] },
      legacy: { items: ["Proved humans could survive and work outside a spacecraft", "Every EVA since — from Hubble repairs to the ISS — traces back to this flight"] },
      stats: [
        { label: "EVA", value: "~12 min", note: "First ever" },
        { label: "Crew", value: "2", note: "Belyayev • Leonov" },
        { label: "Date", value: "Mar 18, 1965", note: "Voskhod 2" },
      ],
      crew: [
        { name: "Pavel Belyayev", role: "Commander" },
        { name: "Alexei Leonov", role: "Pilot · first spacewalker" },
      ],
    },

    { id: "luna-9", name: "Luna 9", emoji: "🌑", group: "intl", operator: "Soviet space program", crewed: false, when: "Feb 1966", status: DONE, tagline: "First soft landing on the Moon" },
    { id: "venera-7", name: "Venera 7", emoji: "🟠", group: "intl", operator: "Soviet space program", crewed: false, when: "1970", status: DONE, tagline: "First soft landing on another planet (Venus)" },
    { id: "lunokhod-1", name: "Lunokhod 1", emoji: "🚙", group: "intl", operator: "Soviet space program", crewed: false, when: "Nov 1970", status: DONE, tagline: "First roving vehicle on another world" },
    { id: "salyut-1", name: "Salyut 1", emoji: "🛰️", group: "intl", operator: "Soviet space program", crewed: true, when: "1971", status: DONE, tagline: "First space station" },
    { id: "venera-9", name: "Venera 9", emoji: "🟠", group: "intl", operator: "Soviet space program", crewed: false, when: "1975", status: DONE, tagline: "First photograph from the surface of another planet" },
    { id: "giotto", name: "Giotto", emoji: "☄️", group: "intl", operator: "ESA", crewed: false, when: "1986", status: DONE, tagline: "Close flyby of Halley's Comet" },
    { id: "mir", name: "Mir", emoji: "🛰️", group: "intl", operator: "Soviet space program / Roscosmos", crewed: true, when: "1986–2001", status: DONE, tagline: "Modular station that set long-duration records" },
    { id: "mars-express", name: "Mars Express", emoji: "🔴", group: "intl", operator: "ESA", crewed: false, when: "2003 – present", status: LIVE, tagline: "ESA's first mission to Mars" },
    { id: "shenzhou-5", name: "Shenzhou 5", emoji: "🚀", group: "intl", operator: "CNSA", crewed: true, when: "Oct 2003", status: DONE, tagline: "First Chinese crewed spaceflight (Yang Liwei)" },

    {
      id: "rosetta",
      name: "Rosetta & Philae",
      emoji: "☄️",
      group: "intl",
      operator: "ESA",
      crewed: false,
      vehicle: "Ariane 5",
      when: "2004–2016",
      status: DONE,
      tagline: "First to orbit a comet and land on it",
      significance:
        "Europe's bold comet chaser. After a ten-year, four-billion-kilometre chase, ESA's Rosetta became the first spacecraft to orbit a comet — and dropped the Philae lander onto its surface, a first in the history of exploration.",
      story: [
        { date: "2004–2014", heading: "The long chase", body: "Rosetta looped through the inner Solar System for a decade, even hibernating for nearly three years, to catch up with comet 67P/Churyumov–Gerasimenko." },
        { date: "Nov 2014", heading: "Philae's bouncing landing", body: "The lander touched down but its harpoons failed; it bounced twice and came to rest in shadow, sending back historic data before its battery died." },
        { date: "2016", heading: "Touchdown finale", body: "Rosetta ended its mission by gently descending onto the comet itself, photographing all the way down." },
      ],
      firsts: { items: ["First spacecraft to orbit a comet", "First controlled landing on a comet (Philae)", "Watched a comet wake up as it neared the Sun"] },
      legacy: { items: ["Found comet water differs from Earth's, reshaping ideas of our oceans' origin", "A landmark of European deep-space exploration"] },
      stats: [
        { label: "Target", value: "Comet 67P", note: "Churyumov–Gerasimenko" },
        { label: "Cruise", value: "10 years", note: "~6.4 billion km flown" },
        { label: "Landing", value: "Nov 12, 2014", note: "Philae lander" },
      ],
      links: [{ label: "Mission site", url: "https://www.esa.int/Science_Exploration/Space_Science/Rosetta", note: "ESA Rosetta" }],
    },

    { id: "hayabusa", name: "Hayabusa", emoji: "☄️", group: "intl", operator: "JAXA", crewed: false, when: "2003–2010", status: DONE, tagline: "First asteroid sample return (Itokawa)" },
    { id: "chandrayaan-1", name: "Chandrayaan-1", emoji: "🌑", group: "intl", operator: "ISRO", crewed: false, when: "2008", status: DONE, tagline: "Helped confirm water on the Moon" },
    { id: "gaia", name: "Gaia", emoji: "✨", group: "intl", operator: "ESA", crewed: false, when: "2013–2025", status: DONE, tagline: "Charted the precise positions of a billion+ stars" },
    { id: "mangalyaan", name: "Mars Orbiter Mission (Mangalyaan)", emoji: "🔴", group: "intl", operator: "ISRO", crewed: false, when: "2013–2022", status: DONE, tagline: "Reached Mars on its very first attempt" },
    { id: "hayabusa2", name: "Hayabusa2", emoji: "☄️", group: "intl", operator: "JAXA", crewed: false, when: "2014–2020", status: DONE, tagline: "Sample return from asteroid Ryugu" },
    { id: "bepicolombo", name: "BepiColombo", emoji: "☿️", group: "intl", operator: "ESA / JAXA", crewed: false, when: "2018 – en route", status: LIVE, tagline: "European–Japanese mission to orbit Mercury" },
    { id: "change-4", name: "Chang'e 4", emoji: "🌑", group: "intl", operator: "CNSA", crewed: false, when: "2019", status: DONE, tagline: "First soft landing on the Moon's far side" },
    { id: "change-5", name: "Chang'e 5", emoji: "🌑", group: "intl", operator: "CNSA", crewed: false, when: "2020", status: DONE, tagline: "Returned the first lunar samples in 44 years" },
    { id: "tianwen-1", name: "Tianwen-1 & Zhurong", emoji: "🔴", group: "intl", operator: "CNSA", crewed: false, when: "2021", status: DONE, tagline: "China's first Mars orbiter and rover" },
    { id: "tiangong", name: "Tiangong", emoji: "🛰️", group: "intl", operator: "CNSA", crewed: true, when: "2021 – present", status: LIVE, tagline: "China's permanently crewed space station" },

    {
      id: "chandrayaan-3",
      name: "Chandrayaan-3",
      emoji: "🌑",
      group: "intl",
      operator: "ISRO",
      crewed: false,
      vehicle: "LVM3",
      when: "Aug 2023",
      status: DONE,
      tagline: "First landing near the lunar south pole",
      significance:
        "India's triumphant return to the Moon. In August 2023 Chandrayaan-3's Vikram lander touched down softly near the lunar south pole — making India the fourth nation ever to land on the Moon, and the first to reach that ice-rich polar region.",
      story: [
        { heading: "Redemption", body: "Chandrayaan-3 was built to finish what Chandrayaan-2 started, after that mission's lander crashed in 2019. The team rebuilt for robustness over ambition." },
        { date: "Aug 23, 2023", heading: "Soft landing", body: "Vikram settled onto the surface near the south pole as a nation watched live — a low-cost mission succeeding where others had failed." },
        { heading: "Pragyan roams", body: "The small Pragyan rover rolled out and confirmed sulphur and other elements in the polar soil before the lunar night set in." },
      ],
      firsts: { items: ["First soft landing near the lunar south pole", "India becomes the 4th country to land on the Moon", "A landmark low-cost interplanetary success"] },
      legacy: { items: ["Energised a new global race to the resource-rich lunar south pole", "Cemented ISRO as a major space power"] },
      stats: [
        { label: "Landing", value: "Aug 23, 2023", note: "Near the south pole" },
        { label: "Lander / rover", value: "Vikram / Pragyan", note: "ISRO" },
        { label: "Nation", value: "4th to land", note: "After USSR, US, China" },
      ],
      links: [{ label: "ISRO page", url: "https://www.isro.gov.in/Chandrayaan3.html", note: "ISRO Chandrayaan-3" }],
    },

    { id: "aditya-l1", name: "Aditya-L1", emoji: "☀️", group: "intl", operator: "ISRO", crewed: false, when: "2023 – present", status: LIVE, tagline: "India's first solar observatory" },
    { id: "slim", name: "SLIM", emoji: "🌑", group: "intl", operator: "JAXA", crewed: false, when: "2024", status: DONE, tagline: "The “Moon Sniper” precision lunar lander" },
    { id: "change-6", name: "Chang'e 6", emoji: "🌑", group: "intl", operator: "CNSA", crewed: false, when: "2024", status: DONE, tagline: "First samples returned from the Moon's far side" },
    { id: "juice", name: "JUICE", emoji: "🪐", group: "intl", operator: "ESA", crewed: false, when: "2023 – en route", status: LIVE, tagline: "Jupiter Icy Moons Explorer" },

    /* =========================================================
       Commercial — private companies
       ========================================================= */
    { id: "falcon-1", name: "Falcon 1", emoji: "🚀", group: "commercial", operator: "SpaceX", crewed: false, when: "Sep 2008", status: DONE, tagline: "First privately developed liquid-fuel rocket to reach orbit" },
    { id: "dragon-cots", name: "Dragon (COTS Demo)", emoji: "📦", group: "commercial", operator: "SpaceX", crewed: false, when: "May 2012", status: DONE, tagline: "First commercial spacecraft to visit the ISS" },

    {
      id: "falcon9-landing",
      name: "Falcon 9 — first landing",
      emoji: "🚀",
      group: "commercial",
      operator: "SpaceX",
      crewed: false,
      vehicle: "Falcon 9 (Orbcomm-2)",
      when: "Dec 2015",
      status: DONE,
      tagline: "First orbital-class booster to land and be reused",
      significance:
        "The night reusable rockets became real. In December 2015 a Falcon 9 delivered its payload to orbit and then flew its first stage back to a vertical landing — the breakthrough that has since slashed the cost of reaching space.",
      story: [
        { heading: "Land, don't ditch", body: "For sixty years rockets were thrown away after a single use. SpaceX bet that flying the booster back and reusing it could change the economics of spaceflight." },
        { date: "Dec 21, 2015", heading: "Touchdown", body: "After releasing 11 satellites, the Falcon 9 first stage reversed course and set down upright at Cape Canaveral — the first orbital-class booster ever recovered." },
        { heading: "Routine reuse", body: "What was once historic is now ordinary: SpaceX boosters land and re-fly dozens of times, on land and on drone ships at sea." },
      ],
      firsts: { items: ["First landing of an orbital-class rocket booster", "Ushered in routine, rapid rocket reuse"] },
      legacy: { items: ["Cut launch costs and raised flight cadence dramatically", "Made mega-constellations and ambitious missions economically viable"] },
      stats: [
        { label: "Date", value: "Dec 21, 2015", note: "Cape Canaveral" },
        { label: "Payload", value: "11 satellites", note: "Orbcomm OG2" },
        { label: "Reuse", value: "Now routine", note: "Boosters fly 20+ times" },
      ],
      links: [{ label: "SpaceX Falcon 9", url: "https://www.spacex.com/vehicles/falcon-9/", note: "SpaceX" }],
    },

    { id: "falcon-heavy", name: "Falcon Heavy / Starman", emoji: "🚗", group: "commercial", operator: "SpaceX", crewed: false, when: "Feb 2018", status: DONE, tagline: "Launched a Tesla spaceward; twin boosters landed together" },
    { id: "new-shepard", name: "New Shepard", emoji: "🚀", group: "commercial", operator: "Blue Origin", crewed: true, when: "2015 – present", status: LIVE, tagline: "Reusable suborbital tourism vehicle" },
    { id: "electron", name: "Electron", emoji: "🚀", group: "commercial", operator: "Rocket Lab", crewed: false, when: "2018 – present", status: LIVE, tagline: "Dedicated small-satellite launcher" },

    {
      id: "crew-dragon-demo2",
      name: "Crew Dragon Demo-2",
      emoji: "🧑‍🚀",
      group: "commercial",
      operator: "SpaceX",
      crewed: true,
      vehicle: "Falcon 9 + Crew Dragon",
      when: "2020",
      status: DONE,
      tagline: "First crewed orbital flight by a private company",
      significance:
        "American crewed launch, reborn — and privatised. In May 2020 SpaceX's Crew Dragon carried two NASA astronauts to the ISS: the first orbital human launch from U.S. soil since the Shuttle retired in 2011, and the first ever flown by a private company.",
      story: [
        { date: "May 30, 2020", heading: "Launch from home soil", body: "After nine years relying on Russian Soyuz seats, NASA astronauts again rode an American rocket to orbit — this one built and operated by a commercial company." },
        { heading: "Autonomous docking", body: "Crew Dragon flew itself to the ISS and docked automatically, the crew monitoring via touchscreens." },
        { date: "Aug 2, 2020", heading: "Splashdown", body: "The capsule returned to a Gulf of Mexico splashdown — the first crewed water landing for the U.S. since Apollo." },
      ],
      firsts: { items: ["First crewed orbital spaceflight by a private company", "Restored U.S. ability to launch its own astronauts", "First U.S. crewed water landing since 1975"] },
      legacy: { items: ["Opened NASA's Commercial Crew era", "Crew Dragon now routinely ferries crews to the ISS and on private flights"] },
      stats: [
        { label: "Crew", value: "2", note: "Behnken • Hurley" },
        { label: "Launched", value: "May 30, 2020", note: "Falcon 9, KSC 39A" },
        { label: "Docked", value: "ISS", note: "~2 months aboard" },
      ],
      crew: [
        { name: "Bob Behnken", role: "Joint Operations Commander (NASA)" },
        { name: "Doug Hurley", role: "Spacecraft Commander (NASA)" },
      ],
      links: [{ label: "Dragon", url: "https://www.spacex.com/vehicles/dragon/", note: "SpaceX" }],
    },

    { id: "inspiration4", name: "Inspiration4", emoji: "🌍", group: "commercial", operator: "SpaceX", crewed: true, when: "Sep 2021", status: DONE, tagline: "First all-civilian crew to orbit the Earth" },
    { id: "vss-unity", name: "VSS Unity (SpaceShipTwo)", emoji: "🚀", group: "commercial", operator: "Virgin Galactic", crewed: true, when: "2021 – present", status: LIVE, tagline: "Air-launched crewed suborbital tourism" },
    { id: "axiom-1", name: "Axiom Mission 1", emoji: "🧑‍🚀", group: "commercial", operator: "Axiom Space / SpaceX", crewed: true, when: "Apr 2022", status: DONE, tagline: "First fully private crew to visit the ISS" },

    {
      id: "starship",
      name: "Starship",
      emoji: "🚀",
      group: "commercial",
      operator: "SpaceX",
      crewed: false,
      vehicle: "Starship + Super Heavy",
      when: "2023 – present",
      status: LIVE,
      tagline: "Largest, most powerful rocket ever — fully reusable",
      significance:
        "The biggest rocket ever built — and the bet that full reusability can make humanity multi-planetary. Standing taller and more powerful than the Saturn V, Starship is also central to NASA's plan to land Artemis crews on the Moon.",
      story: [
        { date: "2023", heading: "Fail fast, fly again", body: "SpaceX began launching the full stack on rapid, deliberately risky test flights — each explosion or splashdown feeding the next iteration." },
        { heading: "Catching a rocket", body: "Super Heavy boosters returned to the launch tower to be caught by giant mechanical arms, a radical step toward aircraft-like reuse." },
        { heading: "The Artemis lander", body: "A version of Starship was selected as the crewed lunar lander for Artemis III and beyond, tying the program's future to its success." },
      ],
      firsts: { items: ["Most powerful rocket ever flown", "First attempts to catch a returning booster at the tower", "Selected as NASA's Artemis Human Landing System"] },
      challenges: { heading: "Still being proven", items: ["A loud, explosive, iterative flight-test campaign", "Orbital refuelling and full reuse remain to be demonstrated at scale"] },
      legacy: { items: ["Aims to slash the cost of reaching orbit by orders of magnitude", "Designed to carry people and cargo to the Moon and ultimately Mars"] },
      stats: [
        { label: "Thrust", value: "~2× Saturn V", note: "Super Heavy booster" },
        { label: "Reuse", value: "Fully reusable", note: "Both stages, by design" },
        { label: "Status", value: "Flight testing", note: "Artemis lander variant" },
      ],
      links: [{ label: "Starship", url: "https://www.spacex.com/vehicles/starship/", note: "SpaceX" }],
    },

    { id: "new-glenn", name: "New Glenn", emoji: "🚀", group: "commercial", operator: "Blue Origin", crewed: false, when: "2025 – present", status: LIVE, tagline: "Heavy-lift, reusable orbital rocket" },
    { id: "starliner-cft", name: "Starliner Crew Flight Test", emoji: "🧑‍🚀", group: "commercial", operator: "Boeing", crewed: true, when: "2024", status: DONE, tagline: "First crewed Starliner — crew returned on Dragon" },
    { id: "im-1", name: "IM-1 Odysseus", emoji: "🌑", group: "commercial", operator: "Intuitive Machines", crewed: false, when: "Feb 2024", status: DONE, tagline: "First commercial spacecraft to land on the Moon" },
    { id: "beresheet", name: "Beresheet", emoji: "🌑", group: "commercial", operator: "SpaceIL", crewed: false, when: "2019", status: LOST, tagline: "First privately funded Moon-landing attempt (crash-landed)" },
  ];
})();
