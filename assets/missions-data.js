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
    {
      id: "explorer-1",
      name: "Explorer 1",
      emoji: "🛰️",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "Jan 31, 1958",
      status: DONE,
      tagline: "First U.S. satellite — discovered the Van Allen radiation belts",
      significance:
        "Explorer 1 was the United States' first successful satellite, rushed into orbit in direct response to the Soviet Union's Sputnik launches. Its onboard cosmic-ray detector produced the first major scientific discovery of the Space Age: the belts of trapped radiation encircling Earth that were later named for physicist James Van Allen. The mission restored American confidence after the public failure of the Navy's Vanguard rocket and set the template for NASA's long-running Explorer program of science satellites.",
      story: [
        { heading: "Answering Sputnik", body: "After the Soviet Union launched Sputnik 1 in October 1957 and the U.S. Navy's Vanguard rocket exploded on its launch pad that December, the Army gave Wernher von Braun's rocket team and the Jet Propulsion Laboratory the go-ahead to fly a satellite of their own. Working around the clock, they readied a satellite and a modified Jupiter-C rocket, renamed Juno I, in just 84 days." },
        { date: "Jan 31, 1958", heading: "First American satellite", body: "Explorer 1 lifted off from Cape Canaveral late on January 31, 1958, becoming the first satellite launched by the United States. At about 14 kilograms, it carried a cosmic-ray detector built by James Van Allen's team at the University of Iowa, along with micrometeorite and temperature sensors." },
        { heading: "An unplanned tumble", body: "Explorer 1 was designed to spin steadily around its long axis, but instead it began tumbling end over end shortly after reaching orbit. Engineers traced the surprise to its four flexible whip antennas bleeding off rotational energy, an early lesson in how non-rigid spacecraft actually behave once in flight." },
        { heading: "Discovering the radiation belts", body: "The cosmic-ray counter kept returning puzzlingly low readings over parts of each orbit. Van Allen realized the instrument was not detecting less radiation but being overwhelmed and blanked out by far more of it than expected, trapped in Earth's magnetic field. Explorer 3, launched weeks later with a tape recorder to fill in the gaps, confirmed the finding." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First satellite launched by the United States, reaching orbit less than four months after Sputnik 1.",
          "Its data produced the first major scientific discovery of the Space Age, the Van Allen radiation belts.",
          "The first mission of NASA's Explorer program, still flying science spacecraft today.",
        ],
      },
      challenges: {
        heading: "Setbacks along the way",
        items: [
          "The U.S. Navy's Vanguard rocket, the original candidate to launch America's first satellite, exploded on the launch pad in December 1957, putting pressure on the Army and JPL to deliver quickly.",
          "Explorer 1 tumbled instead of spinning as designed, an unexpected side effect of its antennas losing energy as they flexed.",
          "Because Explorer 1 only transmitted in real time, ground stations missed stretches of its orbit, leaving the radiation readings ambiguous until Explorer 3 confirmed them with recorded data.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Launched NASA's Explorer program, still active today as its longest-running series of science satellites.",
          "The Van Allen belts remain central to understanding space weather and to shielding satellites and astronauts from radiation.",
          "Explorer 1 stayed in orbit until March 31, 1970, completing more than 58,000 trips around Earth before burning up over the Pacific.",
        ],
      },
      stats: [
        { label: "Launch vehicle", value: "Juno I", note: "a modified Jupiter-C rocket" },
        { label: "Mass", value: "~14 kg (30.8 lb)", note: "about 8 kg was scientific instruments" },
        { label: "Build time", value: "84 days", note: "from go-ahead to launch pad" },
        { label: "Transmitted data until", value: "May 23, 1958", note: "when batteries died" },
        { label: "Orbital lifetime", value: "~12 years", note: "reentered March 31, 1970, after 58,000+ orbits" },
      ],
    },
    {
      id: "freedom-7",
      name: "Freedom 7 (Mercury-Redstone 3)",
      emoji: "🚀",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "May 5, 1961",
      status: DONE,
      tagline: "Alan Shepard becomes the first American in space",
      significance:
        "Freedom 7 carried Alan Shepard on a fifteen-minute suborbital hop that made him the first American in space, just three weeks after Soviet cosmonaut Yuri Gagarin became the first human to fly beyond the atmosphere. The flight was far shorter and lower than Gagarin's orbital mission, but it proved that American hardware, ground control, and astronaut training could put a person into space and bring him home safely, and its success gave President Kennedy the confidence to commit the nation to landing on the Moon within the decade.",
      story: [
        { heading: "Racing to catch up", body: "After Gagarin's orbital flight on April 12, 1961, NASA pressed ahead with its own first crewed launch using the Redstone rocket, a booster powerful enough for a short suborbital arc but not for reaching orbit." },
        { date: "May 5, 1961", heading: "Fifteen minutes in space", body: "Shepard lifted off from Cape Canaveral atop the Mercury-Redstone rocket at 9:34 a.m. Eastern time, reaching an altitude of 116 miles and a peak speed above 5,100 mph before his capsule, which he had named Freedom 7, splashed down in the Atlantic Ocean about fifteen minutes later." },
        { heading: "Recovery and a hero's welcome", body: "Navy helicopters recovered Shepard and his capsule near the aircraft carrier USS Lake Champlain. He returned home to a ticker-tape parade and a Rose Garden ceremony with President Kennedy, becoming an instant national hero." },
        { date: "May 25, 1961", heading: "A spark for Apollo", body: "Encouraged by the flight's success, Kennedy addressed a joint session of Congress twenty days later and committed the United States to landing a man on the Moon and returning him safely before the decade was out." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First American to fly in space",
          "First crewed flight of the Mercury-Redstone launch vehicle",
          "Set the tradition of Mercury astronauts appending a “7” to their capsule names, honoring the original Mercury Seven",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "The launch slipped repeatedly through April 1961 for weather and technical checks, and by the time Freedom 7 finally flew, Gagarin had already beaten the United States into space by three weeks.",
          "Unlike Gagarin's automated flight, Shepard took manual control of the capsule's orientation partway through the mission, demonstrating that an astronaut could actively fly the spacecraft rather than just ride along.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved that American crewed spaceflight hardware and astronaut training worked, clearing the way for Project Mercury's later orbital flights.",
          "Shepard went on to command Apollo 14 in 1971, becoming the fifth person to walk on the Moon.",
        ],
      },
      stats: [
        { label: "Launch date", value: "May 5, 1961", note: "9:34 a.m. Eastern time" },
        { label: "Flight duration", value: "~15 minutes" },
        { label: "Max altitude", value: "116 miles", note: "187 km" },
        { label: "Max speed", value: "5,134 mph" },
        { label: "Launch vehicle", value: "Redstone rocket" },
        { label: "Recovery ship", value: "USS Lake Champlain" },
      ],
      crew: [
        { name: "Alan Shepard", role: "Pilot" },
      ],
      links: [{ label: "NASA: Mercury-Redstone 3 (Freedom 7)", url: "https://www.nasa.gov/mission/mercury-redstone-3-freedom-7/" }],
    },
    {
      id: "friendship-7",
      name: "Friendship 7 (Mercury-Atlas 6)",
      emoji: "🌎",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "Feb 20, 1962",
      status: DONE,
      tagline: "John Glenn, first American to orbit the Earth",
      significance:
        "On February 20, 1962, Marine Corps pilot John Glenn rode the Friendship 7 capsule atop an Atlas rocket to become the first American to orbit the Earth. The United States had already put two astronauts into space on short suborbital hops, but the Soviet Union had orbited two cosmonauts first, so Glenn's flight was watched as a critical test of whether America could match Soviet achievements in the space race. It made Glenn an instant national hero and gave the young NASA program its first orbital success.",
      story: [
        { date: "Feb 20, 1962", heading: "A long-delayed liftoff", body: "After weeks of scrubs due to weather and technical glitches, Friendship 7 finally launched from Cape Canaveral atop an Atlas booster, carrying Glenn into orbit." },
        { heading: "Three trips around the world", body: "Glenn circled the Earth three times in just under five hours, reaching a peak altitude of about 162 miles and orbital speeds near 17,500 miles per hour. He reported clouds of small glowing particles drifting past his window, which he nicknamed the “fireflies.”" },
        { heading: "A tense reentry warning", body: "Partway through the flight a malfunctioning thruster forced Glenn to fly much of the mission on manual control. Then a sensor suggested his heat shield and landing bag had come loose, so ground controllers had him keep the normally-jettisoned retrorocket pack strapped on during reentry as a precaution, in case it helped hold the heat shield in place." },
        { heading: "Splashdown and recovery", body: "Friendship 7 splashed down safely in the Atlantic Ocean near Grand Turk Island, and the destroyer USS Noa had Glenn and his capsule aboard within about twenty minutes. The heat shield had never actually been loose — the sensor reading was later found to be false." },
      ],
      firsts: { heading: "Firsts", items: ["First American to orbit the Earth", "First multi-orbit spaceflight by a United States astronaut"] },
      challenges: {
        heading: "Problems in flight",
        items: [
          "A stuck yaw thruster forced Glenn to fly large portions of the mission by hand instead of on autopilot, an early demonstration that a human pilot could take over when automation failed.",
          "A faulty sensor indicated the heat shield and landing bag might be loose, prompting a nerve-wracking decision to reenter with the retrorocket pack still attached; the heat shield turned out to be fine all along.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Glenn returned to a hero’s welcome, including a ticker-tape parade in New York and an address to a joint session of Congress, and the flight became a defining moment of the early space race.",
          "Glenn later served as a United States Senator from Ohio, and in 1998 flew aboard Space Shuttle Discovery on STS-95, becoming, at 77, the oldest person to fly in space at the time.",
        ],
      },
      stats: [
        { label: "Orbits completed", value: "3" },
        { label: "Mission duration", value: "4h 55m 23s" },
        { label: "Max altitude", value: "~162 mi (261 km)" },
        { label: "Orbital speed", value: "~17,500 mph" },
        { label: "Launch vehicle", value: "Atlas LV-3B" },
        { label: "Recovery ship", value: "USS Noa" },
      ],
      crew: [
        { name: "John Glenn", role: "Pilot" },
      ],
      links: [{ label: "NASA: Mercury-Atlas 6", url: "https://www.nasa.gov/missions/project-mercury/mercury-atlas-6/", note: "Official NASA mission overview" }],
    },
    {
      id: "ranger-7",
      name: "Ranger 7",
      emoji: "🌑",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "Jul 1964",
      status: DONE,
      tagline: "First close-up images of the Moon before impact",
      significance:
        "Ranger 7 was the first American spacecraft to return close-up pictures of the Moon, ending a string of six consecutive failures that had dogged NASA's Ranger program. In the final seventeen minutes before it deliberately crashed into the lunar surface, its cameras sent back images sharp enough to show craters far too small to see from Earth. The mission proved the Moon could be photographed in fine detail from close range, giving NASA the confidence it needed before committing astronauts to a landing there.",
      story: [
        { heading: "A troubled program", body: "Ranger 7 flew after six straight Ranger missions had failed to return usable data, prompting congressional scrutiny of NASA and JPL and a tightened quality review of the spacecraft before the next launch was approved." },
        { date: "July 28, 1964", heading: "Launch and approach", body: "An Atlas-Agena B rocket lifted Ranger 7 from Cape Canaveral on a direct path to the Moon. Its sole payload was six television cameras split into two independent channels, wide-angle and narrow-angle, built to keep working even if one channel failed." },
        { date: "July 31, 1964", heading: "Seventeen minutes of pictures", body: "As it fell toward the surface, Ranger 7 switched on its cameras and streamed live video back to Earth, returning 4,308 images before striking the Moon at about 2.6 kilometers per second. The final frame, taken roughly two seconds before impact, resolved features about half a meter across." },
        { heading: "A sea renamed", body: "The impact site, a smooth plain between Mare Nubium and Oceanus Procellarum, was renamed Mare Cognitum, meaning the Known Sea, and the pictures were used to judge whether the lunar surface could safely support a landing spacecraft." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First American spacecraft to transmit close-up photographs of the Moon",
          "First unqualified success of the Ranger program, after six earlier missions had failed",
          "Returned images at far higher resolution than any Earth-based telescope could achieve",
        ],
      },
      challenges: {
        heading: "A program under pressure",
        items: [
          "Each of the six previous Ranger spacecraft had failed in some way, from launch problems to a camera system that never switched on, drawing congressional scrutiny of the program's management before Ranger 7 flew",
          "Engineers tightened testing and quality control ahead of launch, and every system worked as planned on the day",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Findings from Ranger 7 and its two successors reassured NASA planners that the lunar surface was solid enough to support a landing, feeding directly into the Surveyor program and Apollo site selection",
          "Mission control's celebratory “lucky peanuts” tradition, still followed at JPL today, is said to have begun during Ranger 7's approach to the Moon",
        ],
      },
      stats: [
        { label: "Launch", value: "Jul 28, 1964" },
        { label: "Impact", value: "Jul 31, 1964", note: "Mare Cognitum" },
        { label: "Images returned", value: "4,308" },
        { label: "Final image resolution", value: "~0.5 m" },
        { label: "Spacecraft mass", value: "365.6 kg" },
      ],
      links: [{ label: "NASA Science: Ranger 7", url: "https://science.nasa.gov/mission/ranger-7/", note: "Official NASA mission page" }],
    },
    {
      id: "gemini-3",
      name: "Gemini 3",
      emoji: "🧑‍🚀",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "Mar 1965",
      status: DONE,
      tagline: "First crewed Gemini — first orbital maneuvers by a crew",
      significance:
        "Gemini 3 was the first crewed flight of NASA's two-man Gemini spacecraft and the first American mission to carry two astronauts at once. Its real importance was technical rather than dramatic: for the first time, a crew fired thrusters to deliberately change the shape of their orbit, proving that spacecraft could be actively maneuvered in space rather than simply following a fixed path. That capability was a direct rehearsal for the rendezvous and docking techniques Apollo would later need to reach the Moon.",
      story: [
        { date: "March 23, 1965", heading: "First two-man launch", body: "Gus Grissom and John Young lifted off from Complex 19 at Cape Canaveral aboard a Titan II rocket, becoming the first American crew of two to fly together. It was Grissom's second spaceflight and Young's first." },
        { heading: "Orbit changed by thrusters", body: "During the three-orbit flight Grissom fired the spacecraft's thrusters to reshape its orbit into a near-circular path, the first time a crewed vehicle had deliberately altered its own orbit. The crew also flew the first lifting reentry, using the capsule's shape to steer partway through descent instead of falling ballistically." },
        { heading: "Naming Molly Brown", body: "Grissom unofficially named the capsule Molly Brown, after the Broadway musical about the Unsinkable Molly Brown, a wry nod to his Mercury capsule Liberty Bell 7, which had sunk after splashdown in 1961. NASA managers were unhappy with the joke but let it stand, then barred crews from naming their own Gemini spacecraft afterward." },
        { heading: "Splashdown and recovery", body: "After 4 hours and 53 minutes and three orbits, the capsule splashed down in the Atlantic near Grand Turk Island and both astronauts were recovered in good health aboard the USS Intrepid." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First crewed flight of a Gemini spacecraft",
          "First American mission with a two-person crew",
          "First deliberate orbit-changing maneuver by a crewed spacecraft",
          "First lifting reentry by a crewed spacecraft",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved the Gemini spacecraft and its maneuvering thrusters worked, clearing the way for the rendezvous and docking flights later in the program.",
          "Those maneuvering techniques were direct rehearsals for the orbital mechanics Apollo needed to reach and return from the Moon.",
        ],
      },
      stats: [
        { label: "Launch date", value: "March 23, 1965" },
        { label: "Crew size", value: "2" },
        { label: "Duration", value: "4h 52m 31s" },
        { label: "Orbits", value: "3" },
        { label: "Launch vehicle", value: "Titan II" },
        { label: "Splashdown", value: "Atlantic Ocean, near Grand Turk Island" },
      ],
      crew: [
        { name: "Gus Grissom", role: "Command Pilot" },
        { name: "John Young", role: "Pilot" },
      ],
      links: [{ label: "NASA: Gemini III", url: "https://www.nasa.gov/mission/gemini-iii/", note: "Official NASA mission page" }],
    },
    {
      id: "gemini-4",
      name: "Gemini 4",
      emoji: "🧑‍🚀",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "June 3, 1965",
      status: DONE,
      tagline: "Ed White makes the first U.S. spacewalk",
      significance:
        "Gemini 4 is remembered chiefly for Ed White's spacewalk, the first time an American astronaut left a spacecraft to move freely in open space. It came barely three months after cosmonaut Alexei Leonov's pioneering spacewalk, closing a gap that worried NASA planners who considered extravehicular skill essential for a Moon landing. The flight's four day length also gave the United States its longest crewed spaceflight to date, a step toward the endurance an Apollo lunar mission would demand.",
      story: [
        { date: "June 3, 1965", heading: "Launch from Cape Kennedy", body: "James McDivitt and Ed White lifted off atop a Titan II rocket on the second crewed Gemini flight. Early in the mission McDivitt tried to fly the capsule close to the spent second stage of the booster, but the attempted rendezvous was abandoned after it burned more fuel than expected and revealed how poorly understood orbital maneuvering still was." },
        { date: "June 3, 1965", heading: "Ed White steps outside", body: "On the mission's third orbit White opened the hatch and pushed himself out using a hand held oxygen jet gun, tethered to the capsule by an umbilical line about eight metres long. He spent roughly 23 minutes outside, becoming the first American to walk in space, and was reportedly reluctant to climb back in, calling it the saddest moment of his life." },
        { heading: "Four days aloft, watched from Houston", body: "Resealing the hatch after the spacewalk proved harder than expected, a brief worry for a crew with no way to force it shut from outside. McDivitt and White then spent four more days in orbit, the first crewed mission tracked from NASA's newly opened Mission Control Center in Houston." },
        { date: "June 7, 1965", heading: "Splashdown", body: "Gemini 4 splashed down in the Atlantic after 62 orbits and was recovered by the aircraft carrier USS Wasp, closing out a flight that had matched the Soviet Union's early lead in both spaceflight endurance and spacewalking." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "Ed White becomes the first American to walk in space, and only the second person ever to do so, after cosmonaut Alexei Leonov.",
          "First Gemini flight to test a hand held maneuvering gun for controlling movement during a spacewalk.",
          "First NASA spaceflight directed from the newly opened Mission Control Center in Houston, which has run every crewed U.S. mission since.",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "An attempted rendezvous with the spent Titan II booster stage failed, burning valuable fuel and teaching controllers that closing in on a target in orbit does not work the way flying an aircraft does.",
          "The hatch was difficult to reseal after the spacewalk, a tense few minutes for a crew with no way to force it shut from outside the spacecraft.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved the United States could perform a spacewalk safely, a skill NASA judged essential before attempting a Moon landing.",
          "Established Houston's Mission Control Center as the permanent home of NASA human spaceflight operations.",
        ],
      },
      stats: [
        { label: "Launch date", value: "June 3, 1965" },
        { label: "Crew size", value: "2" },
        { label: "Mission duration", value: "About 4 days", note: "97 hours 56 minutes" },
        { label: "Orbits", value: "62" },
        { label: "Spacewalk duration", value: "23 minutes", note: "Ed White's EVA" },
        { label: "Splashdown", value: "June 7, 1965", note: "Recovered by USS Wasp" },
      ],
      crew: [
        { name: "James McDivitt", role: "Command Pilot" },
        { name: "Ed White", role: "Pilot" },
      ],
      links: [{ label: "Gemini IV: Learning to Walk in Space", url: "https://www.nasa.gov/feature/gemini-iv-learning-to-walk-in-space", note: "NASA mission feature" }],
    },
    {
      id: "mariner-4",
      name: "Mariner 4",
      emoji: "🔴",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "Jul 1965",
      status: DONE,
      tagline: "First close-up images of another planet (Mars)",
      significance:
        "Mariner 4 was the first spacecraft to survive a flight past Mars and send pictures back to Earth, and those pictures changed Mars from a subject of speculation into a place with actual, verified terrain. Its 21 grainy images showed a cratered, moon-like surface rather than the canals and vegetation many astronomers and the public had imagined for decades. The mission also proved out techniques -- deep-space trajectory correction, long-range telemetry, on-board data storage -- that every later planetary probe would depend on.",
      story: [
        { date: "November 28, 1964", heading: "Launch after a lost twin", body: "Mariner 4 lifted off from Cape Kennedy on an Atlas-Agena rocket about three weeks after its identical twin, Mariner 3, was lost when its protective shroud failed to separate and left the spacecraft without power." },
        { heading: "Eight-month cruise", body: "Over roughly seven and a half months the spacecraft covered about 525 million kilometers to reach Mars, firing its thrusters partway through the trip in the first mid-course trajectory correction ever carried out by an interplanetary probe." },
        { date: "July 14-15, 1965", heading: "Flying past Mars", body: "Mariner 4 swept within about 9,846 kilometers of the Martian surface, pointing its television camera at the planet and recording 21 images onto an onboard tape recorder as it went." },
        { heading: "Pictures trickle home", body: "With a radio link carrying data at only about 8 bits per second, playing back the recorded images took weeks; when they finally arrived they showed a bleak, heavily cratered world, not the canals or vegetation many had pictured." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First spacecraft to fly past Mars and survive the encounter",
          "First close-up photographs of another planet ever returned to Earth",
          "First mid-course trajectory correction performed by an interplanetary spacecraft",
        ],
      },
      challenges: {
        heading: "Setbacks",
        items: [
          "Its identical twin, Mariner 3, failed within hours of launch when its fiberglass shroud would not jettison, blocking the solar panels; engineers redesigned the shroud in time for Mariner 4's launch a few weeks later.",
          "The spacecraft's very low data rate meant each image took hours to transmit, so the full set of pictures was not completely downlinked to Earth until early August 1965, weeks after the flyby itself.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Replaced decades of speculation about Martian canals and life with the first real evidence of a cratered, ancient surface.",
          "Validated the trajectory-correction and deep-space communication methods that later Mars and outer-planet missions built on.",
          "Kept operating for years afterward, flying a joint solar-wind experiment with Mariner 5 in 1967 before contact was lost in December 1967.",
        ],
      },
      stats: [
        { label: "Launch", value: "Nov 28, 1964" },
        { label: "Mars flyby", value: "Jul 14-15, 1965" },
        { label: "Closest approach", value: "~9,846 km", note: "about 6,118 mi altitude" },
        { label: "Images returned", value: "21" },
        { label: "Spacecraft mass", value: "~260 kg", note: "about 575 lb" },
        { label: "Final contact", value: "Dec 1967" },
      ],
      links: [{ label: "NASA: Mariner 4", url: "https://science.nasa.gov/mission/mariner-4/", note: "NASA mission overview" }],
    },
    {
      id: "gemini-6-7",
      name: "Gemini 6A & 7",
      emoji: "🤝",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "Dec 1965",
      status: DONE,
      tagline: "First crewed rendezvous of two spacecraft in orbit",
      significance:
        "Gemini 6A and Gemini 7 flew together in December 1965 to prove that two crewed spacecraft could find each other in orbit and fly in close formation, a maneuver NASA needed to master before it could send astronauts to land on the Moon and rejoin a command module waiting above it. Gemini 7 also spent nearly two weeks in orbit, the longest human spaceflight yet attempted, showing that a crew could survive and function for the length of time a round trip to the Moon would require.",
      story: [
        { date: "Oct-Dec 1965", heading: "Two flights become one plan", body: "Gemini 6 was originally supposed to dock with an uncrewed Agena target vehicle, but the Agena was destroyed when its rocket failed on October 25, 1965. Rather than scrub the flight, NASA redesigned it as Gemini 6A and retargeted it to rendezvous with Gemini 7, which launched on December 4 carrying Frank Borman and Jim Lovell on a planned two-week endurance flight." },
        { date: "Dec 12, 1965", heading: "A launch that almost wasn't", body: "Wally Schirra and Tom Stafford's first launch attempt ended seconds after ignition when the Titan II's engines shut down automatically before the rocket left the pad. Schirra judged, correctly, that the booster had not actually lifted off and chose not to fire the ejection seats, a split-second call that saved the mission from being aborted." },
        { date: "Dec 15, 1965", heading: "Meeting in orbit", body: "Gemini 6A launched successfully and, within about six hours, Schirra and Stafford maneuvered their spacecraft to within roughly a foot of Gemini 7, the first time two crewed spacecraft had rendezvoused in space. The two capsules flew in close formation for several hours, at one point circling each other, before Gemini 6A separated and returned to Earth the next day." },
        { date: "Dec 18, 1965", heading: "Borman and Lovell come home", body: "Gemini 7 splashed down after nearly 14 days in orbit, the longest spaceflight yet flown, giving NASA its first solid data on how well astronauts could hold up physically over a lunar-mission-length flight." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First rendezvous of two crewed spacecraft in orbit",
          "Closest formation flying yet achieved between two piloted vehicles, closing to within about a foot of one another",
          "Gemini 7's nearly 14-day flight was the longest human spaceflight to date",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Gemini 6's original Agena docking target was lost when its launch vehicle failed, forcing NASA to redesign the mission around Gemini 7 in a matter of weeks",
          "A pad abort on December 12 saw the Titan II ignite and shut down before liftoff; Schirra's decision not to eject kept the spacecraft and its booster intact for a second attempt",
          "Two weeks confined to the small Gemini cabin tested Borman and Lovell physically, but both landed in good health, easing concerns about long lunar missions",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Validated the rendezvous techniques later used for lunar-orbit rendezvous on every crewed Apollo Moon landing",
          "Demonstrated that astronauts could function for roughly two weeks in space, the duration needed for an Apollo round trip to the Moon",
        ],
      },
      stats: [
        { label: "Gemini 7 duration", value: "~13 days, 18 hours", note: "longest spaceflight to date" },
        { label: "Gemini 6A duration", value: "~25 hours, 51 minutes" },
        { label: "Closest approach", value: "~1 foot (0.3 m)", note: "during formation flying" },
        { label: "Gemini 7 launch", value: "Dec 4, 1965" },
        { label: "Gemini 6A launch", value: "Dec 15, 1965" },
      ],
      crew: [
        { name: "Frank Borman", role: "Command Pilot, Gemini 7" },
        { name: "James Lovell", role: "Pilot, Gemini 7" },
        { name: "Walter Schirra", role: "Command Pilot, Gemini 6A" },
        { name: "Thomas Stafford", role: "Pilot, Gemini 6A" },
      ],
    },
    {
      id: "gemini-8",
      name: "Gemini 8",
      emoji: "🧑‍🚀",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "Mar 1966",
      status: DONE,
      tagline: "First docking of two spacecraft (Armstrong & Scott)",
      significance:
        "Gemini 8 achieved the first-ever docking of two spacecraft in orbit, a maneuver every later rendezvous mission and the Apollo lunar program depended on. Minutes after that success, a stuck thruster sent the joined vehicles into a violent, uncontrolled spin, turning a triumphant test flight into the first serious in-flight emergency of the U.S. crewed space program. Command pilot Neil Armstrong's calm recovery of the tumbling capsule, three years before he commanded Apollo 11, is still cited as one of the clearest examples of quick thinking under pressure in NASA's history.",
      story: [
        { date: "March 16, 1966", heading: "First docking in orbit", body: "Neil Armstrong and David Scott launched from Cape Canaveral aboard a Titan II rocket and, about five and a half hours later, guided their Gemini capsule to a smooth docking with an uncrewed Agena target vehicle already circling Earth — the first time two spacecraft had ever been joined together in space." },
        { heading: "Uncontrolled spin begins", body: "About 27 minutes after docking, the combined vehicle began to roll and tumble violently. Suspecting the Agena, Armstrong undocked from it, but the Gemini capsule alone spun even faster, reaching nearly one revolution per second; the real cause was a thruster on Gemini's own maneuvering system that had short-circuited and stuck open." },
        { heading: "Emergency splashdown", body: "Armstrong shut down the faulty system and used the capsule's reentry control thrusters to stop the spin, but firing those thrusters meant mission rules required an immediate end to the flight. Just under eleven hours after launch, Gemini 8 splashed down safely in the western Pacific, and the crew was recovered by the destroyer USS Leonard F. Mason." },
      ],
      legacy: {
        heading: "Legacy",
        items: [
          "Gemini 8 was the first serious in-flight emergency of the U.S. crewed space program, and it sharpened how NASA trained crews and flight controllers to diagnose and respond to malfunctions in real time.",
          "Armstrong's composed handling of the tumbling spacecraft reinforced a reputation for coolness under pressure that followed him into command of Apollo 11 three years later.",
        ],
      },
      stats: [
        { label: "Launch", value: "March 16, 1966", note: "Cape Canaveral, Complex 19" },
        { label: "Crew size", value: "2" },
        { label: "Mission duration", value: "10 hr 41 min" },
        { label: "Orbits completed", value: "7" },
        { label: "Splashdown", value: "Western Pacific Ocean", note: "recovered by USS Leonard F. Mason" },
      ],
      crew: [
        { name: "Neil A. Armstrong", role: "Command Pilot" },
        { name: "David R. Scott", role: "Pilot" },
      ],
      links: [
        { label: "NASA: Gemini VIII", url: "https://www.nasa.gov/mission/gemini-viii/" },
        { label: "NASA: Gemini's First Docking Turns to Wild Ride in Orbit", url: "https://www.nasa.gov/missions/gemini/gemini-viii/geminis-first-docking-turns-to-wild-ride-in-orbit/", note: "detailed account of the docking and the emergency" },
      ],
    },
    {
      id: "surveyor-1",
      name: "Surveyor 1",
      emoji: "🌑",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "Jun 1966",
      status: DONE,
      tagline: "First U.S. soft landing on the Moon",
      significance:
        "Surveyor 1 was the first American spacecraft to make a soft landing on another world, arriving in the Moon's Ocean of Storms less than four months after the Soviet Union's Luna 9 achieved the same feat. Its success proved that a spacecraft could survive an automated landing intact and that the lunar surface was solid enough to bear a lander's weight, clearing one of the biggest open questions standing in the way of the crewed Apollo landings.",
      story: [
        { date: "May 30 - Jun 2, 1966", heading: "Launch and landing", body: "Surveyor 1 launched from Cape Kennedy atop an Atlas-Centaur rocket and reached the Moon three days later, firing its retrorocket and vernier thrusters to touch down inside the crater Flamsteed P in the Ocean of Storms, only about nine miles from its intended target point." },
        { heading: "A close look at the surface", body: "Once down, the lander unfolded its camera and began sending back pictures almost immediately. Over its working life it returned more than 11,000 television images, giving scientists and Apollo planners their first close, ground-level view of lunar terrain." },
        { heading: "Answering the bearing-strength question", body: "How Surveyor 1's footpads settled into the soil, along with its onboard instruments, showed the ground had enough bearing strength to hold a spacecraft rather than swallowing it in deep dust, a fear engineers had held since before the mission." },
        { date: "Jul 1966 - Jan 1967", heading: "Outlasting its own design life", body: "Built with no heating system to survive the two-week lunar night, Surveyor 1 unexpectedly powered back up afterward and kept returning data into a second lunar day. Engineers kept intermittent contact with it until January 7, 1967." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First spacecraft to transmit photographs from the lunar surface for the United States",
          "Landed within about 9 miles (14 km) of its planned target, an early proof of automated landing guidance",
          "Operated far past its design lifetime, surviving a full lunar night it was not built to withstand",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Confirmed the Moon's surface could support a landing craft, a critical green light for the crewed Apollo landings that followed",
          "Set the pattern of soft-landing technique, cameras, and telemetry used by the six later Surveyor missions",
        ],
      },
      stats: [
        { label: "Launch date", value: "May 30, 1966" },
        { label: "Landing date", value: "Jun 2, 1966" },
        { label: "Landing site", value: "Ocean of Storms", note: "Flamsteed P crater" },
        { label: "Launch mass", value: "995 kg", note: "about 2,194 lb" },
        { label: "Images returned", value: "11,240+" },
        { label: "Last contact", value: "Jan 7, 1967" },
      ],
      links: [{ label: "NASA Science: Surveyor 1", url: "https://science.nasa.gov/mission/surveyor-1/", note: "Mission overview" }],
    },
    {
      id: "gemini-12",
      name: "Gemini 12",
      emoji: "🧑‍🚀",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "Nov 1966",
      status: DONE,
      tagline: "Aldrin masters spacewalking, closing out Project Gemini",
      significance:
        "Gemini 12, flown in November 1966, was the tenth and final crewed flight of Project Gemini, the NASA program built to prove out the rendezvous, docking, and spacewalking skills Apollo would need to reach the Moon. Its lasting reputation rests on pilot Buzz Aldrin, whose three carefully paced spacewalks finally solved the exhaustion and overheating problems that had plagued every earlier Gemini EVA, closing the program out on a strong technical note just as Apollo preparations were accelerating.",
      story: [
        { date: "November 11, 1966", heading: "A radar failure, solved by slide rule", body: "Command pilot James Lovell and pilot Buzz Aldrin launched atop a Titan II from Cape Kennedy, but the rendezvous radar guiding their approach to the Agena target vehicle failed en route. Aldrin, who held a doctorate in orbital mechanics from MIT, worked the intercept by hand with a sextant, a slide rule, and a rendezvous chart, and the crew docked with the Agena less than four hours into the flight." },
        { date: "November 12, 1966", heading: "An eclipse viewed from orbit", body: "A pressure anomaly during the Agena's own launch had already ruled out a planned high-altitude burn, so controllers instead fired the target vehicle's smaller secondary thrusters to nudge Gemini 12's orbit just enough to pass through the Moon's shadow, letting Lovell and Aldrin watch a solar eclipse race across South America from space." },
        { date: "November 12 to 14, 1966", heading: "Solving the spacewalk problem", body: "Over three EVAs totalling about five and a half hours, Aldrin worked calmly at handrails and foot restraints on the Agena and at the Gemini's rear equipment bay, pacing himself the way his underwater training sessions had taught him. Where earlier Gemini spacewalkers had come back exhausted and fogged up, Aldrin finished every planned task without incident." },
        { date: "November 15, 1966", heading: "An automatic ride home", body: "Gemini 12's onboard computer flew the reentry on its own, the first fully automatic guided reentry of the program, bringing Lovell and Aldrin down within sight of the recovery carrier USS Wasp and closing out Project Gemini after ten crewed flights in twenty months." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "Aldrin's three EVAs totalled about five and a half hours, the longest cumulative spacewalking time achieved to that point",
          "First Gemini reentry flown entirely under automatic computer control, splashing down within sight of the recovery ship",
          "First systematic use of underwater neutral buoyancy training to rehearse a spacewalk beforehand",
          "Final flight of Project Gemini, the last two seat American spacecraft to fly before Apollo",
        ],
      },
      challenges: {
        heading: "Problems worked around",
        items: [
          "The Agena target's rendezvous radar failed during approach, so Aldrin used hand calculations drawn from his MIT orbital mechanics training to guide the docking instead",
          "A thrust chamber pressure anomaly during the Agena's launch led controllers to cancel the planned high apogee burn, so the crew used the target's smaller secondary thrusters for a modest orbit shift instead",
          "The three prior Gemini EVAs had left their spacewalkers overheated and behind schedule; Aldrin's slower pace, added handholds, and rehearsed underwater training addressed the fatigue problem directly",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "The restraints, pacing, and underwater training Aldrin used became the standard playbook for Apollo and Skylab spacewalks",
          "Gemini 12 completed Project Gemini's full set of objectives just months before the first crewed Apollo flight was due to fly",
        ],
      },
      stats: [
        { label: "Launch", value: "November 11, 1966", note: "Cape Kennedy, Titan II rocket" },
        { label: "Splashdown", value: "November 15, 1966", note: "Atlantic Ocean, near USS Wasp" },
        { label: "Duration", value: "3 days 22 hours 34 minutes" },
        { label: "Orbits", value: "59" },
        { label: "Total EVA time", value: "About 5 hours 30 minutes", note: "across three spacewalks" },
        { label: "Crew size", value: "2" },
      ],
      crew: [
        { name: "James A. Lovell Jr.", role: "Command Pilot" },
        { name: "Edwin “Buzz” Aldrin Jr.", role: "Pilot" },
      ],
      links: [{ label: "NASA: Gemini XII Crew Masters the Challenges of Spacewalks", url: "https://www.nasa.gov/missions/gemini/gemini-xii-crew-masters-the-challenges-of-spacewalks/", note: "NASA mission retrospective" }],
    },
    {
      id: "apollo-1",
      name: "Apollo 1",
      emoji: "🕯️",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "Jan 27, 1967",
      status: LOST,
      tagline: "A cabin fire in a ground test claims Grissom, White & Chaffee",
      significance:
        "Apollo 1 was meant to be the first crewed flight of the Apollo program, a dress rehearsal in orbit for the missions that would carry Americans to the Moon. Instead, a fire during a routine ground test killed all three astronauts before the rocket ever left the pad. The tragedy forced NASA to rebuild the Apollo spacecraft from the ground up, and the redesigned capsule that emerged is widely credited with the safety record the later Moon missions achieved.",
      story: [
        { date: "Jan 27, 1967", heading: "A routine test on the pad", body: "Command Pilot Gus Grissom, Senior Pilot Ed White and Pilot Roger Chaffee sat inside their Command Module atop an unfueled Saturn IB at Launch Complex 34, running a “plugs-out” test meant to simulate launch conditions ahead of a planned February liftoff." },
        { heading: "Fire in a pure-oxygen cabin", body: "At around 6:31 pm Eastern time, a spark inside the cabin ignited in the capsule's pure-oxygen, higher-than-normal-pressure atmosphere. The fire spread in seconds, and the crew could not escape through the complex, inward-opening hatch in time. All three men died of asphyxiation before rescuers could get the hatch open." },
        { heading: "Grounding and rebuild", body: "NASA suspended crewed Apollo flights for over a year while a review board investigated the fire and traced it to flammable cabin materials, vulnerable wiring, and the hatch design. The spacecraft was extensively redesigned — a new quick-release, outward-opening hatch, fire-resistant materials, and a nitrogen-oxygen mix on the pad — before the next crewed mission, Apollo 7, flew in October 1968." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First fatal accident to occur during an American spaceflight mission, and the first in-spacecraft deaths in the U.S. space program",
          "The in-flight designation AS-204 was retroactively renamed Apollo 1 at the request of the astronauts' widows, honoring it as the first crewed Apollo mission",
        ],
      },
      challenges: {
        heading: "What went wrong",
        items: [
          "A pure-oxygen cabin atmosphere at above-ambient pressure meant that any spark could turn into an uncontrollable fire, and the capsule was full of flammable materials including foam padding and nylon netting",
          "The hatch design used multiple latches and opened inward, so it could not be released quickly under internal pressure, leaving the crew unable to escape",
          "The exact ignition source was never conclusively identified, though investigators pointed to damaged wiring near Grissom's seat as the most likely cause",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "The fire's lessons directly shaped the safer Block II command module that carried every crew from Apollo 7 through Apollo 17",
          "Grissom, White and Chaffee are honored on the Fallen Astronaut plaque left on the Moon by Apollo 15, and Launch Complex 34 remains a memorial site at Cape Canaveral",
        ],
      },
      stats: [
        { label: "Date of fire", value: "January 27, 1967" },
        { label: "Location", value: "Launch Complex 34, Cape Kennedy" },
        { label: "Spacecraft", value: "Command Module 012" },
        { label: "Crew lost", value: "3" },
        { label: "Next crewed Apollo flight", value: "Apollo 7, October 1968" },
      ],
      crew: [
        { name: "Virgil “Gus” Grissom", role: "Command Pilot" },
        { name: "Edward H. White II", role: "Senior Pilot" },
        { name: "Roger B. Chaffee", role: "Pilot" },
      ],
      links: [{ label: "NASA: Apollo 1", url: "https://www.nasa.gov/mission/apollo-1/", note: "Official NASA mission page" }],
    },
    {
      id: "apollo-7",
      name: "Apollo 7",
      emoji: "🚀",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "Oct 1968",
      status: DONE,
      tagline: "First crewed Apollo flight — Earth-orbit shakedown",
      significance:
        "Apollo 7 was the first crewed flight of the Apollo program, sent to prove that the Command and Service Module could safely carry astronauts after the Apollo 1 fire had killed three men and grounded the program for nearly two years. Its success in Earth orbit gave NASA the confidence to send the very next crewed mission, Apollo 8, all the way to the Moon just two months later.",
      story: [
        { heading: "Return to flight", body: "The Apollo program had been grounded since January 1967, when a cabin fire during a launch pad test killed astronauts Gus Grissom, Ed White, and Roger Chaffee. Engineers spent the next 21 months redesigning the Command Module before anyone would fly it again." },
        { date: "October 11, 1968", heading: "Launch and crew", body: "Apollo 7 lifted off from Cape Kennedy atop a Saturn IB rocket, carrying Commander Walter Schirra, Command Module Pilot Donn Eisele, and Lunar Module Pilot Walter Cunningham. It was the first three-person American crew launched into space." },
        { heading: "Eleven days in orbit", body: "Over nearly eleven days circling Earth, the crew thoroughly tested the redesigned spacecraft's systems and practiced a rendezvous with the spent upper stage of their own rocket. They also sent the first live television broadcasts from an American crewed spacecraft, informal segments the crew nicknamed the {Wally, Walt and Donn Show}." },
        { heading: "Colds and friction", body: "Schirra developed a head cold early in the flight that spread to the other two, and in weightlessness the congestion would not drain normally. Worried about ear damage from a pressure change while wearing sealed helmets, the crew argued with Mission Control and removed their helmets for reentry." },
        { date: "October 22, 1968", heading: "Splashdown", body: "Apollo 7 splashed down safely in the Atlantic Ocean, having met every major test objective. The mission cleared the way for Apollo 8's lunar orbital flight that December, though the friction during the flight meant none of its three astronauts were ever assigned to fly in space again." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First crewed flight of the Apollo program",
          "First three-person American crew launched together",
          "First live television broadcast from an American crewed spacecraft",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Apollo 1's fatal launch pad fire in January 1967 forced a lengthy redesign of the Command Module before any crew could fly it",
          "All three crew members caught head colds in orbit, and the resulting discomfort and disagreement over wearing helmets during reentry strained relations with Mission Control",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved the redesigned Command and Service Module was safe to fly, directly enabling Apollo 8's lunar orbital mission two months later",
          "Established live television broadcasts as a regular feature of later Apollo flights",
        ],
      },
      stats: [
        { label: "Launch date", value: "October 11, 1968" },
        { label: "Splashdown", value: "October 22, 1968" },
        { label: "Crew size", value: "3" },
        { label: "Launch vehicle", value: "Saturn IB" },
      ],
      crew: [
        { name: "Walter M. Schirra Jr.", role: "Commander" },
        { name: "Donn F. Eisele", role: "Command Module Pilot" },
        { name: "Walter Cunningham", role: "Lunar Module Pilot" },
      ],
      links: [{ label: "NASA: Apollo 7", url: "https://www.nasa.gov/mission/apollo-7/", note: "Official NASA mission page" }],
    },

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

    {
      id: "apollo-9",
      name: "Apollo 9",
      emoji: "🌑",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "Mar 1969",
      status: DONE,
      tagline: "First crewed test of the lunar module, in Earth orbit",
      significance:
        "Apollo 9 was the first crewed test of the full Apollo spacecraft stack, including the spidery Lunar Module that would eventually land astronauts on the Moon. Flying entirely in Earth orbit, James McDivitt, David Scott, and Rusty Schweickart proved that the Lunar Module could separate from the Command Module, fly and maneuver on its own, and dock again safely -- the essential rehearsal for the rendezvous technique every later Moon landing depended on.",
      story: [
        { date: "March 3, 1969", heading: "Launch and the Saturn V", body: "Apollo 9 lifted off from Kennedy Space Center atop a Saturn V, only the second time the giant rocket had carried a crew. McDivitt, Scott, and Schweickart settled into a ten-day Earth-orbit mission built entirely around testing hardware, not distance." },
        { date: "March 7, 1969", heading: "Spider flies free", body: "McDivitt and Schweickart climbed into the Lunar Module, nicknamed Spider, undocked from Scott in the Command Module Gumdrop, and flew it independently for over six hours. They fired its descent and ascent engines and flew it up to 111 miles away before rendezvousing and redocking with Gumdrop -- rehearsing the exact maneuver a Lunar Module would need to perform after leaving the Moon's surface." },
        { date: "March 6, 1969", heading: "Schweickart's spacewalk", body: "Schweickart stepped out onto Spider's porch wearing the Apollo spacesuit's new self-contained backpack for the first time, no longer tethered to the spacecraft's oxygen supply. Bouts of space sickness cut the excursion shorter than planned, but it proved the suit and backpack combination astronauts would wear on the lunar surface." },
        { date: "March 13, 1969", heading: "Splashdown", body: "After ten days that fully exercised the Command, Service, and Lunar Modules together, the crew splashed down in the Atlantic Ocean. The mission gave NASA the confidence to send Apollo 10 to the Moon for a full dress rehearsal just two months later." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First crewed flight of the Lunar Module",
          "First docking and undocking of two crewed spacecraft in flight",
          "First use of the self-contained Portable Life Support System backpack outside a spacecraft",
          "First mission to require separate radio call signs for two crewed vehicles flying at once (Gumdrop and Spider)",
        ],
      },
      challenges: {
        heading: "Risks and setbacks",
        items: [
          "Rusty Schweickart developed a bout of space adaptation sickness (motion sickness in zero gravity) early in the flight. As a result, NASA scaled back his planned spacewalk, cancelling a hand-over-hand transfer along the spacecraft's exterior to the Command Module and having him work only from the Lunar Module's porch instead.",
          "The Lunar Module had no heat shield and could not return to Earth on its own, so its ascent and descent engines had to work perfectly to bring McDivitt and Schweickart back to Scott in the Command Module. Both burns performed as planned and the two spacecraft redocked successfully.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved the lunar orbit rendezvous technique -- undocking, flying independently, and redocking two spacecraft -- that every subsequent Apollo landing mission depended on.",
          "Cleared the way for Apollo 10's full dress rehearsal in lunar orbit two months later, and for the Apollo 11 landing that followed in July 1969.",
        ],
      },
      stats: [
        { label: "Launched", value: "March 3, 1969", note: "Kennedy Space Center, Pad 39A" },
        { label: "Splashdown", value: "March 13, 1969", note: "Atlantic Ocean, north of Puerto Rico" },
        { label: "Duration", value: "10 days, 1 hour" },
        { label: "Crew size", value: "3" },
        { label: "Max LM-CM separation", value: "~179 km (111 mi)", note: "during independent flight of the Lunar Module" },
        { label: "Rocket", value: "Saturn V", note: "second crewed Saturn V flight, after Apollo 8" },
      ],
      crew: [
        { name: "James McDivitt", role: "Commander" },
        { name: "David Scott", role: "Command Module Pilot" },
        { name: "Russell “Rusty” Schweickart", role: "Lunar Module Pilot" },
      ],
      links: [{ label: "NASA: Apollo 9", url: "https://www.nasa.gov/gallery/apollo-9", note: "NASA mission gallery and overview" }],
    },
    {
      id: "apollo-10",
      name: "Apollo 10",
      emoji: "🌑",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "May 1969",
      status: DONE,
      tagline: "Dress rehearsal — to within 9 miles of the lunar surface",
      significance:
        "Apollo 10 was the full dress rehearsal for the first Moon landing, repeating every step of a landing mission except the landing itself. Command module pilot John Young stayed in lunar orbit while Tom Stafford and Gene Cernan flew the lunar module down to within about nine miles of the surface, scouting the Sea of Tranquility site that Apollo 11 would touch down on two months later. Its command and lunar modules, nicknamed Charlie Brown and Snoopy after the Peanuts comic strip, became some of the most recognizable callsigns of the whole program.",
      story: [
        { date: "May 18, 1969", heading: "Launch to the Moon", body: "A Saturn V lifted Stafford, Young, and Cernan from Kennedy Space Center on a mission designed to verify every phase of a lunar landing short of actually touching down." },
        { date: "May 22, 1969", heading: "Snoopy drops toward the surface", body: "Stafford and Cernan undocked the lunar module Snoopy from Charlie Brown and descended to roughly nine miles above the Sea of Tranquility, photographing and radar-mapping the site chosen for Apollo 11's landing." },
        { heading: "A wild few seconds", body: "After jettisoning the lunar module's descent stage, the ascent stage briefly pitched and rolled out of control because of a switch left in the wrong position. Cernan and Stafford took over manually and steadied the craft before redocking with Young." },
        { date: "May 26, 1969", heading: "Splashdown and a speed record", body: "The crew returned to Earth and splashed down in the Pacific, having reached the highest speed ever recorded for a crewed vehicle during the high-speed reentry home." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "Second crewed mission to orbit the Moon, after Apollo 8",
          "Fastest speed ever reached by a crewed vehicle, about 39,897 km/h (24,791 mph) on reentry, still a Guinness World Record",
          "First live color television broadcasts sent from space",
        ],
      },
      challenges: {
        heading: "A close call",
        items: [
          "Just after the lunar module's ascent stage separated from its descent stage, a switch set to the wrong mode caused the spacecraft to tumble unexpectedly. Stafford and Cernan disabled the faulty system and flew the reunion with Charlie Brown by hand.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Cleared the way for Apollo 11 by proving the lunar module, rendezvous procedures, and tracking network all worked together in lunar orbit",
          "Snoopy, chosen as the mission's safety-conscious mascot, went on to lend his name to NASA's Silver Snoopy award for outstanding contributions to human spaceflight safety",
        ],
      },
      stats: [
        { label: "Launch date", value: "May 18, 1969" },
        { label: "Splashdown", value: "May 26, 1969" },
        { label: "Mission duration", value: "~8 days" },
        { label: "Closest approach to surface", value: "~9 mi (15 km)" },
        { label: "Top speed (reentry)", value: "39,897 km/h", note: "24,791 mph — fastest by a crewed vehicle" },
      ],
      crew: [
        { name: "Thomas P. Stafford", role: "Commander" },
        { name: "John W. Young", role: "Command Module Pilot" },
        { name: "Eugene A. Cernan", role: "Lunar Module Pilot" },
      ],
      links: [{ label: "NASA: Apollo 10", url: "https://www.nasa.gov/mission/apollo-10/", note: "Official NASA mission overview" }],
    },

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

    {
      id: "apollo-12",
      name: "Apollo 12",
      emoji: "🌑",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "Nov 1969",
      status: DONE,
      tagline: "Pinpoint landing beside the Surveyor 3 probe",
      significance:
        "Apollo 12 was the second crewed Moon landing, and it proved NASA could do more than just get there — it could land precisely where planners wanted. Charles “Pete” Conrad and Alan Bean set the lunar module Intrepid down in the Ocean of Storms within an easy walk of Surveyor 3, an unmanned probe that had been sitting on the Moon since 1967. The mission also survived a genuine near-disaster in its first minute of flight, saved by a flight controller's quick recall of an obscure switch setting.",
      story: [
        { date: "14 November 1969", heading: "Struck by lightning at liftoff", body: "Launched from Kennedy Space Center into rainy, overcast skies, the Saturn V was hit by lightning twice within its first minute of flight, at about 36 and 52 seconds, knocking out telemetry and several instrument readings. Flight controller John Aaron recognized the garbled data from a test he remembered months earlier and radioed the call “SCE to auxiliary,” a switch setting that restored power to the instrumentation and let the mission continue safely to orbit." },
        { date: "19 November 1969", heading: "A pinpoint landing beside Surveyor 3", body: "Conrad and Bean flew Intrepid down to Oceanus Procellarum and landed within a couple of hundred metres of Surveyor 3, close enough to walk over to it — a deliberate test of the precision landing techniques future missions would need to reach specific scientific targets." },
        { heading: "Moonwalks and a Surveyor souvenir", body: "Over two moonwalks the astronauts deployed the first Apollo Lunar Surface Experiments Package, a set of nuclear-powered instruments left running long after the crew departed, and walked to Surveyor 3 to cut free its camera and a few other parts for return to Earth, letting scientists study how over two years of lunar exposure had affected the hardware." },
        { heading: "A camera lost to the Sun", body: "Early in the first moonwalk, Bean accidentally pointed the mission's new color television camera at the Sun, burning out its sensor and ending live TV coverage from the surface for the rest of the mission. The crew splashed down safely in the Pacific on 24 November 1969." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "Second crewed Moon landing, and the first precision landing at a specific pre-chosen target",
          "First spacecraft to rendezvous with a previously landed robotic probe on another world",
          "First Apollo Lunar Surface Experiments Package (ALSEP), the nuclear-powered science station design used on every landing that followed",
          "Pete Conrad became the third person to walk on the Moon",
        ],
      },
      challenges: {
        heading: "Close calls",
        items: [
          "Two lightning strikes in the first minute after launch knocked out telemetry and threatened an abort; EECOM John Aaron's obscure “SCE to auxiliary” call restored the readings and kept the mission on track",
          "The color TV camera was destroyed when it was pointed too close to the Sun, cutting off live pictures from the lunar surface for the rest of the flight",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved pinpoint lunar landings were possible, opening the door to later missions that targeted scientifically interesting but harder-to-reach sites",
          "The ALSEP science stations it introduced kept transmitting data from the Moon for years afterward",
        ],
      },
      stats: [
        { label: "Launch date", value: "Nov 14, 1969", note: "Kennedy Space Center, Pad 39A" },
        { label: "Moon landing", value: "Nov 19, 1969", note: "Oceanus Procellarum" },
        { label: "Splashdown", value: "Nov 24, 1969", note: "Pacific Ocean" },
        { label: "Distance from Surveyor 3", value: "~180 m", note: "walking distance" },
        { label: "Moonwalks", value: "2 EVAs", note: "about 7h 45m total" },
      ],
      crew: [
        { name: "Charles “Pete” Conrad", role: "Commander" },
        { name: "Richard Gordon", role: "Command Module Pilot" },
        { name: "Alan Bean", role: "Lunar Module Pilot" },
      ],
      links: [
        { label: "NASA: Apollo 12", url: "https://www.nasa.gov/mission/apollo-12/", note: "Official NASA mission overview" },
        { label: "NASA: Apollo 12, The Pinpoint Mission", url: "https://www.nasa.gov/missions/apollo/apollo-12-the-pinpoint-mission/", note: "NASA feature on the precision landing" },
      ],
    },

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

    {
      id: "apollo-14",
      name: "Apollo 14",
      emoji: "🌑",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "Feb 1971",
      status: DONE,
      tagline: "Shepard returns to space and lands at Fra Mauro",
      significance:
        "Apollo 14 was NASA's third crewed Moon landing and the mission that restored confidence in the lunar program after the near disastrous Apollo 13. It is best remembered for sending Alan Shepard, America's first astronaut a decade earlier, back into space as commander, and for the two golf balls he swung at on the lunar surface. The crew also finally reached the Fra Mauro highlands, the scientific target Apollo 13 had been forced to abandon.",
      story: [
        { date: "Jan 31, 1971", heading: "Back to Fra Mauro", body: "Apollo 14 launched from Kennedy Space Center commanded by Alan Shepard, with Stuart Roosa as Command Module Pilot and Edgar Mitchell as Lunar Module Pilot, bound for the Fra Mauro highlands that Apollo 13 had never reached." },
        { heading: "A rough start, a near abort", body: "After a difficult docking between the command module Kitty Hawk and the lunar module Antares, the descent to the surface was nearly aborted by a faulty switch and a landing radar that would not lock on, both fixed by the crew and ground controllers in real time." },
        { date: "Feb 5, 1971", heading: "Walking at Fra Mauro", body: "Shepard and Mitchell spent two moonwalks exploring the highlands near Cone Crater, deploying science instruments and hauling tools on a wheeled cart. Before climbing back aboard, Shepard attached a club head to a sample tool and hit two golf balls across the lunar surface." },
        { date: "Feb 9, 1971", heading: "Splashdown", body: "Kitty Hawk returned to Earth after just over nine days in space, splashing down in the Pacific with roughly 42 kilograms of lunar samples for scientists to study." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "Alan Shepard, who had been the first American in space aboard Freedom 7 in 1961, became the fifth person to walk on the Moon and, at 47, the oldest person to do so up to that time.",
          "The only golf shots ever played on the Moon, struck by Shepard with a makeshift club head fitted to a sample-collection tool.",
          "First use of the Modular Equipment Transporter, a hand pulled tool cart the crew nicknamed “the rickshaw,” for carrying gear across the surface.",
        ],
      },
      challenges: {
        heading: "Problems solved on the fly",
        items: [
          "The command module Kitty Hawk failed to dock with the lunar module Antares on five straight attempts. On the sixth try Mission Control had Stuart Roosa fly the two craft together and hold them pressed against each other with thrusters, which forced the docking latches to catch as the probe retracted.",
          "During the powered descent to the surface, a stray fleck of solder inside a cabin switch was sending false abort signals to the lunar module's computer. MIT engineer Don Eyles wrote an emergency software patch in under two hours, which the crew keyed in by hand to stop the computer from aborting the landing if the fault repeated.",
          "The lunar module's landing radar failed to lock onto the surface partway through descent, leaving the crew without reliable altitude and speed data. Cycling the radar's circuit breaker brought it back online at around 22,000 feet, in time for a normal landing.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Apollo 14 completed the geological work Apollo 13 had been sent to do, returning the first samples from the Fra Mauro highlands linked to the Moon's Imbrium basin impact.",
          "Tree seeds carried in Stuart Roosa's personal kit were germinated after the flight and planted across the United States as the “Moon Trees,” a small but enduring piece of the mission's public legacy.",
          "The emergency software patch written to save the landing became a well known case study in getting mission critical software right under extreme time pressure.",
        ],
      },
      stats: [
        { label: "Launch", value: "Jan 31, 1971", note: "Kennedy Space Center" },
        { label: "Moon landing", value: "Feb 5, 1971", note: "Fra Mauro highlands" },
        { label: "Splashdown", value: "Feb 9, 1971", note: "Pacific Ocean" },
        { label: "Mission duration", value: "9 days, 2 minutes" },
        { label: "Moonwalks", value: "2 EVAs, 9h 23m total" },
        { label: "Samples returned", value: "~42 kg of lunar material" },
        { label: "Spacecraft names", value: "Kitty Hawk (CM) / Antares (LM)" },
      ],
      crew: [
        { name: "Alan Shepard", role: "Commander" },
        { name: "Stuart Roosa", role: "Command Module Pilot" },
        { name: "Edgar Mitchell", role: "Lunar Module Pilot" },
      ],
      links: [{ label: "NASA: Apollo 14", url: "https://www.nasa.gov/mission/apollo-14/", note: "Official NASA mission overview" }],
    },
    {
      id: "mariner-9",
      name: "Mariner 9",
      emoji: "🔴",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "May 1971",
      status: DONE,
      tagline: "First spacecraft to orbit another planet (Mars)",
      significance:
        "Mariner 9 was the first spacecraft from any nation to successfully orbit another planet, reaching Mars in November 1971 just weeks ahead of two Soviet orbiters. Over the following year it returned the first comprehensive photographic map of the Martian surface, revealing a world of giant volcanoes, a vast canyon system, and dry channels that suggested water once flowed there, permanently changing how scientists understood Mars.",
      story: [
        { date: "May 30, 1971", heading: "Launch after a lost twin", body: "Mariner 9 lifted off from Cape Kennedy atop an Atlas-Centaur rocket. Its identical twin, Mariner 8, had been lost three weeks earlier when its Centaur upper stage malfunctioned, leaving Mariner 9 to carry out the full mapping mission alone." },
        { date: "November 14, 1971", heading: "Arrival in a dust storm", body: "Mariner 9 fired its rocket engine and settled into orbit around Mars, becoming the first spacecraft ever to orbit another planet. It arrived to find the entire planet engulfed in a global dust storm, with only the summits of a few giant volcanoes visible poking above the haze." },
        { heading: "Mapping the red planet", body: "Once the storm cleared over the following weeks, Mariner 9 spent nearly a year systematically photographing Mars, eventually imaging about 85 percent of the surface. It discovered Olympus Mons, the largest known volcano in the solar system, and a huge canyon system later named Valles Marineris in the spacecraft's honor. It also returned the first close-up images of the moons Phobos and Deimos." },
        { date: "October 1972", heading: "Mission's end", body: "After 349 days in orbit, Mariner 9 exhausted its supply of attitude-control gas and was commanded into a stable parking orbit, its cameras and instruments shut down for good." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First spacecraft to orbit another planet",
          "First close-up images of Mars's moons, Phobos and Deimos",
          "Discovered Olympus Mons, the solar system's largest known volcano",
          "Discovered the Valles Marineris canyon system, later named for the spacecraft",
        ],
      },
      challenges: {
        heading: "Setbacks",
        items: [
          "A global dust storm engulfed Mars just as Mariner 9 arrived, hiding almost the entire surface. Mission controllers held off on the main imaging campaign for weeks until the dust settled enough to see the ground.",
          "Its sister spacecraft, Mariner 8, never reached Mars after a launch vehicle failure, putting the full burden of the mission on Mariner 9 alone.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Its global photographic map became the primary tool used to pick landing sites for the twin Viking landers later in the decade.",
          "By revealing volcanoes, canyons, and channel-like features, it reframed Mars from a static, cratered world into a planet with a dynamic geological history.",
        ],
      },
      stats: [
        { label: "Orbits Mars", value: "349 days", note: "Nov 1971 to Oct 1972" },
        { label: "Surface mapped", value: "~85%" },
        { label: "Images returned", value: "7,000+" },
        { label: "Launch mass", value: "~998 kg" },
      ],
      links: [{ label: "NASA: Mariner 9", url: "https://science.nasa.gov/mission/mariner-9/", note: "Official NASA mission overview" }],
    },
    {
      id: "apollo-15",
      name: "Apollo 15",
      emoji: "🚙",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "Jul–Aug 1971",
      status: DONE,
      tagline: "First lunar roving vehicle on the Moon",
      significance:
        "Apollo 15 was the fourth crewed Moon landing and the first of NASA's more ambitious “J missions,“ built around a longer stay on the surface and a heavier load of science gear. It is best remembered for introducing the Lunar Roving Vehicle, which let astronauts drive miles from their lander for the first time, and for the striking Hadley-Apennine landing site at the foot of a lunar mountain range. The mission also returned the Genesis Rock, one of the oldest and most studied lunar samples ever collected.",
      story: [
        { date: "26 July 1971", heading: "Launch toward Hadley", body: "Apollo 15 lifted off from Kennedy Space Center atop a Saturn V, carrying commander David Scott, command module pilot Alfred Worden, and lunar module pilot James Irwin toward the Hadley-Apennine region of the Moon." },
        { date: "30 July 1971", heading: "Landing at Hadley-Apennine", body: "Scott and Irwin set the lunar module Falcon down in a valley at the foot of the lunar Apennine mountains, alongside a winding channel called Hadley Rille, a site chosen for its geological variety." },
        { heading: "First drive on the Moon", body: "The mission carried the first Lunar Roving Vehicle, an electric car that let Scott and Irwin range far beyond walking distance from the lander across three moonwalks, covering roughly 27 kilometers of terrain during their stay." },
        { date: "2 August 1971", heading: "Genesis Rock and a falling hammer", body: "Among their samples the astronauts collected the so-called Genesis Rock, an ancient anorthosite believed to be a piece of the Moon's original crust. Scott also dropped a geology hammer and a falcon feather together on live television, showing they fell at the same rate in the airless vacuum, just as Galileo had predicted." },
        { date: "7 August 1971", heading: "Homeward bound", body: "On the return trip Worden left the command module for a spacewalk to retrieve film cassettes from its instrument bay, the first spacewalk performed far from any planet or moon. The crew splashed down safely in the Pacific, though one of three main parachutes failed to fully inflate." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First Lunar Roving Vehicle driven on the Moon",
          "First of Apollo's extended “J-class” missions, with a longer surface stay and expanded science payload",
          "First deep-space EVA, performed by Worden between the Moon and Earth",
          "Longest lunar surface stay achieved up to that time",
        ],
      },
      challenges: {
        heading: "Setbacks",
        items: [
          "One of the three main parachutes did not fully inflate during descent, giving the crew a harder splashdown than planned, though no one was hurt.",
          "The crew carried unauthorized postal covers to the lunar surface that were later sold without NASA's approval. The resulting controversy led to an investigation and effectively ended the flying careers of all three astronauts.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Set the template for the two remaining Apollo missions, making the lunar rover a hallmark of late Apollo exploration.",
          "The Genesis Rock became one of the most closely studied lunar samples, shaping theories of how the Moon's early crust formed.",
        ],
      },
      stats: [
        { label: "Launch", value: "26 Jul 1971" },
        { label: "Splashdown", value: "7 Aug 1971" },
        { label: "Surface stay", value: "~67 hours" },
        { label: "Moonwalks", value: "3 EVAs" },
        { label: "Rover distance", value: "~27 km" },
      ],
      crew: [
        { name: "David Scott", role: "Commander" },
        { name: "Alfred Worden", role: "Command Module Pilot" },
        { name: "James Irwin", role: "Lunar Module Pilot" },
      ],
      links: [{ label: "NASA: Apollo 15", url: "https://www.nasa.gov/mission/apollo-15/", note: "Official NASA mission overview" }],
    },
    {
      id: "pioneer-10",
      name: "Pioneer 10",
      emoji: "🪐",
      group: "nasa",
      operator: "NASA",
      crewed: false,
      when: "Mar 1972",
      status: DONE,
      tagline: "First probe through the asteroid belt and past Jupiter",
      significance:
        "Pioneer 10 was the first spacecraft to travel through the main asteroid belt and the first to fly past Jupiter, opening the outer solar system to close-up study for the first time. It also carried a gold-anodized plaque intended as a message to any spacefaring civilization that might one day find the derelict craft. Its Jupiter encounter reshaped scientific understanding of the giant planet and directly informed the design of every outer-planet mission that followed.",
      story: [
        { date: "March 1972", heading: "Launch and asteroid crossing", body: "Pioneer 10 launched from Cape Canaveral on March 2, 1972, atop an Atlas-Centaur rocket. Over the following months it became the first spacecraft to cross the main asteroid belt, proving a probe could pass through the region without being destroyed by debris." },
        { date: "December 1973", heading: "First close look at Jupiter", body: "On December 3, 1973, Pioneer 10 passed within about 130,000 kilometers of Jupiter's cloud tops, returning the first close-up images of the planet and its Great Red Spot. It also measured Jupiter's intense radiation belts and magnetic field directly for the first time, finding conditions far harsher than scientists had expected." },
        { heading: "A message for the stars", body: "Bolted to its frame was the Pioneer plaque, a gold-anodized aluminum plate designed by Carl Sagan and Frank Drake and drawn by Linda Salzman Sagan. It depicts a man and woman, the spacecraft's trajectory, and Earth's location among the stars, the first physical message ever sent from Earth meant for any extraterrestrial intelligence that might one day encounter it." },
        { date: "January 2003", heading: "Fading into silence", body: "As its plutonium power source decayed, Pioneer 10's signal grew steadily weaker over three decades of tracking. The last confirmed signal was received on January 22, 2003, from roughly 12 billion kilometers away, after which the transmission faded below the threshold of detection." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First spacecraft to fly through the asteroid belt",
          "First spacecraft to visit Jupiter and return close-up images",
          "Carried the first physical message designed for extraterrestrial intelligence, the Pioneer plaque",
          "In June 1983 became the first spacecraft to cross the orbit of Neptune, then the outermost planet, leaving the realm of the known major planets behind",
          "One of five NASA spacecraft (with Pioneer 11, Voyager 1, Voyager 2, and New Horizons) now on trajectories that will eventually leave the solar system",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Jupiter's radiation belts proved far stronger than predicted, exposing the spacecraft's electronics to doses engineers had not fully planned for; Pioneer 10 survived the passage and the data it returned let later missions design better shielding.",
          "As its RTG power output declined over decades, ground controllers repeatedly cut power to onboard instruments to keep the transmitter alive as long as possible.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Its unexpectedly intense radiation readings at Jupiter directly shaped the shielding and instrument design of later missions such as Voyager, Galileo, and Juno.",
          "The Pioneer plaque set the precedent for the Voyager Golden Record, establishing the idea of sending physical artifacts into interstellar space.",
          "Pioneer 10 is now drifting toward the constellation Taurus, in the general direction of the star Aldebaran, though it would take over two million years to get anywhere near it.",
        ],
      },
      stats: [
        { label: "Launch date", value: "March 2, 1972" },
        { label: "Launch vehicle", value: "Atlas-Centaur" },
        { label: "Mass", value: "~258 kg" },
        { label: "Jupiter closest approach", value: "~130,000 km", note: "December 3, 1973" },
        { label: "Last contact", value: "January 22, 2003" },
        { label: "Distance at last contact", value: "~12 billion km", note: "about 80 AU" },
      ],
      links: [{ label: "Pioneer 10 — NASA Solar System Exploration", url: "https://solarsystem.nasa.gov/missions/pioneer-10/in-depth/", note: "NASA mission overview and history" }],
    },
    {
      id: "apollo-16",
      name: "Apollo 16",
      emoji: "🌑",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "Apr 1972",
      status: DONE,
      tagline: "Exploring the lunar highlands at Descartes",
      significance:
        "Apollo 16 was the fifth crewed Moon landing and only the second mission to explore the lunar highlands rather than the smoother lowland maria. It targeted the Descartes region specifically to test the idea that the highlands were built by ancient volcanic activity — a hypothesis the mission's own rock samples ended up disproving. Commander John Young and Lunar Module Pilot Charles Duke spent nearly three days on the surface, while Command Module Pilot Ken Mattingly orbited overhead and later performed a rare deep-space spacewalk on the way home.",
      story: [
        { date: "16 April 1972", heading: "Launch and a scare in lunar orbit", body: "Apollo 16 lifted off from Kennedy Space Center atop a Saturn V, carrying John Young, Ken Mattingly, and Charles Duke toward the Descartes highlands. While the lunar module Orion and command module Casper were already separated in lunar orbit, a problem with the backup steering system on Casper's main engine forced Mission Control to hold the landing for several hours while engineers worked out whether it was safe to proceed." },
        { date: "20 April 1972", heading: "Landing at Descartes", body: "With the engine issue cleared, Young and Duke landed Orion in the Descartes highlands, a rugged, cratered region picked because scientists suspected it was shaped by ancient volcanic flows." },
        { heading: "Three days on the highlands", body: "Young and Duke made three moonwalks using the second Lunar Roving Vehicle, driving across the highland terrain to sample craters and boulder fields and setting up scientific instruments. They collected roughly 95 kilograms of rock and soil, including a large breccia nicknamed the {Big Muley}, the largest single sample returned by any Apollo mission." },
        { heading: "A spacewalk on the way home", body: "During the return trip, Mattingly ventured outside the command module in deep space to retrieve film cassettes from the service module's instrument bay, one of only a handful of spacewalks ever performed outside Earth or lunar orbit." },
        { date: "27 April 1972", heading: "Splashdown", body: "The crew splashed down safely in the Pacific Ocean, closing out an eleven-day mission." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "Charles Duke became the youngest person to walk on the Moon, at age 36",
          "John Young set the lunar rover speed record during a test drive nicknamed the {lunar grand prix}",
          "The {Big Muley} sample remains the largest single moon rock ever returned to Earth",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "A fault in the command module's main-engine steering actuator appeared just before the planned descent, and Mission Control held the crew in lunar orbit for hours while engineers confirmed a workaround before clearing the landing",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "The Descartes samples turned out to be impact breccias rather than volcanic rock, overturning the theory that shaped the mission's landing site selection and reshaping how scientists understood the lunar highlands",
          "Its highland samples remain a key reference point for dating the Moon's early impact history",
        ],
      },
      stats: [
        { label: "Launch", value: "16 Apr 1972" },
        { label: "Landing site", value: "Descartes Highlands" },
        { label: "Surface stay", value: "~71 hours" },
        { label: "Moonwalks", value: "3 EVAs" },
        { label: "Samples returned", value: "~95 kg" },
        { label: "Splashdown", value: "27 Apr 1972" },
      ],
      crew: [
        { name: "John Young", role: "Commander" },
        { name: "Ken Mattingly", role: "Command Module Pilot" },
        { name: "Charles Duke", role: "Lunar Module Pilot" },
      ],
    },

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

    {
      id: "mariner-10",
      name: "Mariner 10",
      emoji: "☿️",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "1973–75",
      status: DONE,
      tagline: "First Mercury flyby; first use of a gravity assist",
      significance:
        "Mariner 10 was the first spacecraft to visit Mercury and the first to use a planetary gravity assist, swinging past Venus to bend its path toward the inner solar system. It was also the first mission to visit two planets, and it stayed the only spacecraft ever to reach Mercury until NASA's MESSENGER arrived more than three decades later. Its brief, distant looks at the planet returned the first close-up images of a world previously known only as a faint telescopic dot.",
      story: [
        { date: "November 1973 – February 1974", heading: "Gravity assist at Venus", body: "Mariner 10 launched on November 3, 1973 aboard an Atlas-Centaur rocket and flew past Venus on February 5, 1974, using the planet's gravity to bend its trajectory toward Mercury. It was the first time any spacecraft had used a gravity assist to reach another destination." },
        { date: "March 29, 1974", heading: "First close-up of Mercury", body: "On its first Mercury flyby, Mariner 10 became the first spacecraft to reach the innermost planet, passing roughly 700 kilometers above the surface and returning the first close-up images of a world that had only ever been seen as a blurred point of light through telescopes." },
        { date: "September 1974 – March 1975", heading: "Two more passes", body: "Italian scientist Giuseppe Colombo calculated that Mariner 10's new solar orbit would bring it back past Mercury roughly every two Mercury years, letting it fly by twice more without using extra fuel. Across all three passes the spacecraft mapped about 45 percent of the surface and detected a weak but genuine magnetic field, a surprise for such a small, slowly spinning planet." },
        { date: "March 24, 1975", heading: "Mission's end", body: "With its supply of attitude-control gas nearly exhausted, ground controllers switched off Mariner 10's transmitter after the third Mercury flyby. The spacecraft is presumed to still be silently orbiting the Sun." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First spacecraft to use a gravity assist, at Venus, to reach another planet",
          "First spacecraft to visit two planets in a single mission",
          "First spacecraft to reach Mercury, and the only one to do so for over 30 years",
          "First mission to fly past the same planet more than once by riding a resonant solar orbit",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Leaks steadily drained the nitrogen gas Mariner 10 used to keep itself pointed correctly. Engineers found they could tilt its two solar panels like sails so pressure from sunlight helped steady the spacecraft, a workaround nicknamed “solar sailing” that stretched the dwindling gas supply through the third Mercury flyby.",
          "Operating closer to the Sun than any previous NASA spacecraft, Mariner 10 carried a sunshade to protect its instruments and electronics from the intense heat, an added design challenge for a probe originally built around a Venus-Mercury mission profile.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Mariner 10 remained the only spacecraft to visit Mercury until NASA's MESSENGER arrived in 2008, 33 years later.",
          "The resonant-orbit trick that let it revisit Mercury, worked out by mathematician Giuseppe “Bepi” Colombo, later gave its name to the European/Japanese BepiColombo mission launched in 2018.",
        ],
      },
      stats: [
        { label: "Launch", value: "November 3, 1973", note: "Atlas-Centaur, Cape Canaveral" },
        { label: "Mercury flybys", value: "3", note: "March 1974, September 1974, March 1975" },
        { label: "Surface mapped", value: "~45%" },
        { label: "Spacecraft mass", value: "~503 kg (1,108 lb)" },
        { label: "Mission end", value: "March 24, 1975" },
      ],
      links: [{ label: "NASA mission overview", url: "https://science.nasa.gov/mission/mariner-10/", note: "Mariner 10 mission page, NASA Science" }],
    },
    {
      id: "pioneer-11",
      name: "Pioneer 11",
      emoji: "🪐",
      group: "nasa",
      operator: "NASA",
      crewed: false,
      when: "Apr 1973",
      status: DONE,
      tagline: "First flyby of Saturn",
      significance:
        "Pioneer 11 was the first spacecraft ever to fly past Saturn, arriving in September 1979 and returning humanity's first close-up look at the ringed planet a full year before Voyager 1 got there. Launched in 1973 as the twin of Pioneer 10, it also made a much closer pass by Jupiter than its sister craft, using the giant planet's gravity to bend its path outward toward Saturn — one of the earliest uses of a planetary gravity assist to reach the outer solar system. Its safe passage through Saturn's ring plane gave mission planners the confidence to send Voyager 1 through the same region a year later.",
      story: [
        { date: "April 5, 1973", heading: "Launch from Cape Canaveral", body: "Pioneer 11 lifted off atop an Atlas-Centaur rocket, following its twin Pioneer 10 into space less than a year after that craft's launch. It carried the same gold-anodized plaque as Pioneer 10, engraved with a man and woman and a map of Earth's location, meant as a message to whoever might one day find the spacecraft adrift." },
        { date: "December 2, 1974", heading: "A closer pass by Jupiter", body: "Pioneer 11 swept past Jupiter far closer than Pioneer 10 had the year before, skimming to within roughly 34,000 kilometres of the cloud tops. Engineers used the planet's gravity to redirect the spacecraft on a new heading toward Saturn, a maneuver that would let it reach a second giant planet no probe had ever visited." },
        { date: "September 1, 1979", heading: "First spacecraft at Saturn", body: "Pioneer 11 became the first human-made object to reach Saturn, passing about 21,000 kilometres above the cloud tops and threading through the plane of the rings. It sent back the first close-up images of Saturn and its rings, found a previously unknown ring, and turned up evidence of an additional moon." },
        { date: "September 30, 1995", heading: "Fading signal", body: "Power from its plutonium generators steadily declined through the 1980s and into the 1990s as Pioneer 11 coasted outward through the solar system. The last usable data reached Earth in September 1995, more than 22 years after launch, and the spacecraft has been silent ever since." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First spacecraft to fly past Saturn",
          "First spacecraft to cross Saturn's ring plane, clearing a route that Voyager 1 would follow a year later",
          "Second human-made object, after Pioneer 10, to fly by Jupiter and to reach solar-system escape velocity",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Its Saturn ring-plane crossing gave Voyager mission planners the data they needed to chart a safe path past the rings the following year",
          "Still carries the same plaque as Pioneer 10 describing Earth's location, now drifting silently on a course toward the constellation Aquila",
        ],
      },
      stats: [
        { label: "Launch", value: "April 5, 1973", note: "Cape Canaveral, Atlas-Centaur rocket" },
        { label: "Jupiter flyby", value: "Dec 2, 1974", note: "closest approach ~34,000 km" },
        { label: "Saturn flyby", value: "Sept 1, 1979", note: "closest approach ~21,000 km" },
        { label: "Mass", value: "259 kg" },
        { label: "Last contact", value: "Sept 30, 1995" },
      ],
      links: [{ label: "NASA: Pioneer 11", url: "https://solarsystem.nasa.gov/missions/pioneer-11/in-depth/", note: "Mission overview and in-depth facts" }],
    },
    {
      id: "skylab",
      name: "Skylab",
      emoji: "🛰️",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "May 1973 – 1974",
      status: DONE,
      tagline: "First American space station",
      significance:
        "Skylab was the first American space station, built by converting a spent Saturn V third stage into an orbital workshop rather than launching a purpose-built module. It is remembered as much for its dramatic near-failure at launch as for what followed: a hastily improvised orbital repair saved the station, and the three crews who lived aboard it set America's first long-duration spaceflight records and returned a large body of solar and human-physiology research that shaped how NASA planned every station that came after, including the International Space Station.",
      story: [
        { date: "May 14, 1973", heading: "Launch and near-disaster", body: "Skylab launched uncrewed atop a modified two-stage Saturn V. During ascent, aerodynamic forces tore away the station's micrometeoroid and sun shield, which in turn ripped off one solar array and jammed the other against the hull, leaving Skylab short on power and dangerously overheated." },
        { date: "May 25, 1973", heading: "First crew makes repairs", body: "Commander Charles “Pete” Conrad Jr., Paul Weitz, and Joseph Kerwin launched eleven days later on Skylab 2, carrying tools and a makeshift parasol-style sunshade devised on the ground. A spacewalk freed the jammed solar array and the sunshade cooled the interior, rescuing the mission and letting the crew complete a 28-day stay." },
        { heading: "Two more crews, a growing record", body: "Skylab 3's crew, Alan Bean, Jack Lousma, and Owen Garriott, flew 59 days that summer. Skylab 4's crew, Gerald Carr, William Pogue, and Edward Gibson, launched in November 1973 and stayed 84 days, the longest American spaceflight to that point, observing the newly discovered Comet Kohoutek and briefly halting routine communication with ground control in a dispute over their punishing workload." },
        { date: "July 11, 1979", heading: "Falls to Earth", body: "With no further missions planned and its orbit decaying faster than expected, Skylab reentered the atmosphere; ground controllers tumbled it in a bid to steer debris toward open ocean, but pieces landed across a sparsely populated stretch of Western Australia. The town of Esperance later issued NASA a novelty 400 dollar littering fine that went unpaid for decades." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First American space station",
          "First on-orbit repair that saved a crewed spacecraft mission",
          "84-day Skylab 4 flight was the longest American spaceflight at the time",
          "Apollo Telescope Mount returned the most extensive solar observations gathered from orbit up to that point",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Loss of the micrometeoroid shield and a jammed solar array at launch threatened to doom the station before any crew arrived; an improvised sunshade and spacewalk repair saved it.",
          "The Skylab 4 crew, worn down by an overloaded schedule, took an unplanned day off and briefly stopped routine communication with mission control, prompting NASA to rethink how it paced later long-duration flights.",
          "Skylab's atmospheric reentry could not be precisely controlled, and debris fell on Western Australia rather than the open ocean as planned.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Demonstrated that astronauts could live and work productively in orbit for months, directly informing later long-duration station programs including Mir and the International Space Station.",
          "The improvised in-orbit repair became a model NASA later drew on for Hubble Space Telescope servicing missions.",
        ],
      },
      stats: [
        { label: "Launch", value: "May 14, 1973", note: "Uncrewed, atop a modified two-stage Saturn V" },
        { label: "Mass", value: "~77 tonnes", note: "About 170,000 lb" },
        { label: "Crews hosted", value: "3", note: "9 astronauts total" },
        { label: "Combined time occupied", value: "171 days" },
        { label: "Longest single mission", value: "84 days", note: "Skylab 4" },
        { label: "Reentry", value: "July 11, 1979", note: "Debris fell over Western Australia" },
      ],
      crew: [
        { name: "Charles “Pete” Conrad Jr.", role: "Commander, Skylab 2" },
        { name: "Paul J. Weitz", role: "Pilot, Skylab 2" },
        { name: "Joseph P. Kerwin", role: "Science Pilot, Skylab 2" },
        { name: "Alan Bean", role: "Commander, Skylab 3" },
        { name: "Jack Lousma", role: "Pilot, Skylab 3" },
        { name: "Owen Garriott", role: "Science Pilot, Skylab 3" },
        { name: "Gerald Carr", role: "Commander, Skylab 4" },
        { name: "William Pogue", role: "Pilot, Skylab 4" },
        { name: "Edward Gibson", role: "Science Pilot, Skylab 4" },
      ],
      links: [
        { label: "NASA: 50 Years Ago, Skylab Launches", url: "https://www.nasa.gov/history/50-years-ago-the-launch-of-skylab-americas-first-space-station/" },
        { label: "NASA: The Real Story of the Skylab 4 “Strike”", url: "https://www.nasa.gov/history/the-real-story-of-the-skylab-4-strike-in-space/" },
      ],
    },
    {
      id: "viking-1",
      name: "Viking 1",
      emoji: "🔴",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "1975–76",
      status: DONE,
      tagline: "First successful landing and photos from the surface of Mars",
      significance:
        "Viking 1 was NASA's first mission to land a spacecraft successfully on Mars and operate there, touching down at Chryse Planitia on July 20, 1976. It sent back the first clear photographs ever taken from the Martian surface and carried out the first onboard search for life on another planet, a question its results left tantalizingly open. Together with its orbiter, it went on to become the longest-running Mars surface mission for decades and established the basic playbook every Mars lander since has followed.",
      story: [
        { date: "August 20, 1975", heading: "Launch and cruise to Mars", body: "Viking 1 lifted off from Cape Canaveral atop a Titan IIIE-Centaur rocket, beginning an eleven-month journey to Mars alongside its twin spacecraft, Viking 2." },
        { date: "June 1976", heading: "A landing site rethink", body: "After reaching Mars orbit, mission scientists studied close-up images of the planned Chryse Planitia landing zone and found it cut by a rocky, deeply incised riverbed, too dangerous for touchdown, so the planned July 4 Bicentennial landing was postponed while a safer spot was chosen." },
        { date: "July 20, 1976", heading: "First landing on Mars", body: "The lander touched down safely at Chryse Planitia, the seventh anniversary of the Apollo 11 Moon landing, and within minutes transmitted the first close-up photograph ever taken from the surface of Mars." },
        { heading: "Searching for Martian life", body: "Onboard biology experiments incubated samples of Martian soil and watched for signs of metabolism; one experiment produced a puzzling signal that looked biological but was never confirmed as life, a debate that has never fully closed." },
        { date: "November 11, 1982", heading: "A long silence", body: "The lander operated for more than six years, far beyond its planned mission, until a software update meant for its battery-charging system accidentally overwrote the data steering its antenna toward Earth, ending contact for good." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First spacecraft to land successfully and operate on Mars — the Soviet Mars 3 lander reached the surface in 1971 but fell silent roughly 20 seconds later",
          "First photographs ever taken from the surface of Mars",
          "First direct search for life on another planet, using onboard biology experiments",
          "Held the record for longest-operating Mars surface mission until NASA's Opportunity rover surpassed it in 2010",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "The original July 4, 1976 landing date, timed for the US Bicentennial, was scrapped after close-up orbiter images showed the planned site was cut by a deeply incised riverbed and too rocky for a safe touchdown, forcing a tense search for a safer spot nearby.",
          "The lander's biology experiments returned genuinely ambiguous results — one, the Labeled Release experiment, produced a signal that looked biological but was never confirmed as life, leaving the question open rather than settled.",
          "In November 1982 a command meant to update the lander's battery-charging software was accidentally written over the memory holding its antenna-pointing data, turning the dish away from Earth; four months of attempts to reacquire contact using the presumed antenna position failed.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved that landing and operating on Mars was achievable, setting the orbiter-plus-lander template that later missions such as Pathfinder, the Mars Exploration Rovers, Phoenix, and Curiosity built on",
          "The ambiguous biology results kept the Martian-life question open for decades; Phoenix's 2008 discovery of perchlorate salts in Martian soil offered a possible non-biological explanation for the Viking signal",
          "The lander was renamed the Thomas A. Mutch Memorial Station in memory of the Viking imaging team leader, who died in a 1980 mountaineering accident, and its resting place at Chryse Planitia is still visible in orbital images today",
        ],
      },
      stats: [
        { label: "Launch", value: "August 20, 1975", note: "Cape Canaveral, aboard a Titan IIIE-Centaur rocket" },
        { label: "Mars orbit insertion", value: "June 19, 1976" },
        { label: "Landing", value: "July 20, 1976", note: "Chryse Planitia, 7:53 a.m. EDT" },
        { label: "Lander operated", value: "Over 6 years", note: "Final transmission November 11, 1982" },
        { label: "Orbiter operated", value: "About 4 years", note: "Ran out of attitude-control propellant in 1980" },
      ],
      links: [{ label: "NASA Science: Viking 1", url: "https://science.nasa.gov/mission/viking-1/", note: "Official NASA mission overview, images, and history" }],
    },
    {
      id: "apollo-soyuz",
      name: "Apollo–Soyuz Test Project",
      emoji: "🤝",
      group: "nasa",
      operator: "NASA / Soviet space program",
      crewed: true,
      when: "Jul 1975",
      status: DONE,
      tagline: "First international crewed docking — U.S. meets USSR in orbit",
      significance:
        "The Apollo–Soyuz Test Project was the first crewed spaceflight carried out jointly by two nations, linking an American Apollo spacecraft with a Soviet Soyuz in Earth orbit in July 1975. It was as much a political gesture as an engineering feat, a visible symbol of détente between the United States and the Soviet Union after more than a decade of rivalry in space. The mission proved that astronauts and cosmonauts could rendezvous and dock using a shared system, an idea revisited two decades later for Shuttle–Mir and the International Space Station. It was also the final flight of an Apollo spacecraft and the last launch of a Saturn rocket.",
      story: [
        { date: "1972", heading: "Two rivals plan a handshake", body: "After years of Cold War competition in space, the United States and the Soviet Union signed an agreement in May 1972 to fly a joint mission. Engineers on both sides spent three years designing a common docking system that could join two spacecraft never built to connect, and whose cabins used different breathing atmospheres." },
        { date: "15 Jul 1975", heading: "Launch from two continents", body: "Soyuz 19, carrying commander Alexei Leonov and flight engineer Valeri Kubasov, lifted off from the Baikonur Cosmodrome in Kazakhstan. About seven hours later an Apollo spacecraft carrying Thomas Stafford, Vance Brand, and Donald “Deke” Slayton launched from Kennedy Space Center on the last Saturn rocket ever flown." },
        { date: "17 Jul 1975", heading: "A handshake in orbit", body: "The two craft docked using a purpose-built docking module that doubled as an airlock between Apollo's pure-oxygen cabin and Soyuz's nitrogen-oxygen mix. Stafford and Leonov clasped hands through the open hatch in a moment broadcast live around the world, and the crews spent nearly two days together running joint experiments and sharing meals." },
        { date: "24 Jul 1975", heading: "A dangerous homecoming", body: "During Apollo's final descent, a switch left in the wrong position let toxic reaction-control fumes vent into the cabin's air intake. The three American crew members inhaled nitrogen tetroxide and were hospitalized after splashdown, but all recovered fully." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First crewed spaceflight involving two different nations",
          "First docking of an American and a Soviet spacecraft in orbit",
          "Donald “Deke” Slayton, one of NASA's original Mercury Seven astronauts, finally flew in space on this, his only spaceflight, after being grounded for over a decade by a heart condition",
          "Alexei Leonov, the first person to walk in space in 1965, commanded the Soyuz side of the mission",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Apollo and Soyuz used incompatible docking hardware and different cabin atmospheres, requiring a specially built docking module that also served as an airlock",
          "A switch error during Apollo's reentry let toxic nitrogen tetroxide fumes enter the cabin; the crew was hospitalized after splashdown but made a full recovery",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Established the first international crewed docking standard, an idea revisited for the Shuttle–Mir program in the 1990s and later the International Space Station",
          "Marked a high point of détente-era cooperation between the US and Soviet space programs, closing out the Apollo era on a note of partnership rather than rivalry",
        ],
      },
      stats: [
        { label: "Docked together", value: "About 47 hours", note: "17–19 Jul 1975" },
        { label: "Crew size", value: "5", note: "3 American, 2 Soviet" },
        { label: "Apollo mission duration", value: "About 9 days", note: "15–24 Jul 1975" },
      ],
      crew: [
        { name: "Thomas P. Stafford", role: "Apollo Commander" },
        { name: "Vance D. Brand", role: "Command Module Pilot" },
        { name: "Donald “Deke” Slayton", role: "Docking Module Pilot" },
        { name: "Alexei Leonov", role: "Soyuz Commander" },
        { name: "Valeri Kubasov", role: "Flight Engineer" },
      ],
      links: [{ label: "Apollo-Soyuz Test Project Overview", url: "https://www.nasa.gov/missions/apollo-soyuz-test-project-overview/", note: "NASA official mission overview" }],
    },
    {
      id: "viking-2",
      name: "Viking 2",
      emoji: "🔴",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "1975–76",
      status: DONE,
      tagline: "Second Viking lander + orbiter at Mars",
      significance:
        "Viking 2 was the second of NASA's twin Mars spacecraft, each combining an orbiter and a lander, and it made the United States' second successful landing on Mars just six weeks after its sister craft Viking 1. Its lander spent nearly four years on the surface at Utopia Planitia, running the first direct biological search for life on another world and returning the first images of frost on Mars.",
      story: [
        { date: "September 9, 1975", heading: "Launch and cruise to Mars", body: "Viking 2 lifted off from Cape Canaveral atop a Titan IIIE-Centaur rocket, following Viking 1 by about three weeks on the roughly year-long journey to Mars." },
        { date: "August 7, 1976", heading: "Orbit insertion", body: "The spacecraft entered Mars orbit and began photographing candidate landing sites from above, allowing controllers to check the ground for boulders and steep slopes before committing to a landing." },
        { date: "September 3, 1976", heading: "Touchdown at Utopia Planitia", body: "The lander separated from the orbiter and set down in the northern plain of Utopia Planitia, becoming the second spacecraft to operate successfully on the Martian surface." },
        { heading: "Searching for life", body: "Both Viking landers carried a small robotic biology laboratory that mixed Martian soil with nutrients and radioactive tracers to look for signs of metabolism. The results were intriguing but ultimately ambiguous, and no definitive evidence of microbial life was confirmed." },
        { date: "1979", heading: "Frost and a long watch", body: "During its second Martian winter the lander's cameras captured a thin layer of water-ice frost coating the ground, the first direct observation of frost on another planet, before the mission wound down in the following year." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "One of the first two spacecraft, alongside Viking 1, to operate successfully on the surface of Mars",
          "Carried out the first direct experimental search for life on another planet",
          "Viking 2's lander returned the first photographs of frost on the Martian surface",
          "Held the record for longest-operating lander on Mars for roughly three decades, until NASA's Opportunity rover surpassed it in 2010",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Orbital images of the planned landing zone showed it was rockier than expected, forcing controllers to search for a safer touchdown site before releasing the lander.",
          "The biology experiments produced signals that looked superficially like metabolic activity, sparking a debate about their meaning that took years to settle in favor of a non-biological chemical explanation, one that some scientists still revisit today.",
          "Viking 1's seismometer failed to release from its launch restraint, leaving Viking 2's instrument as the mission's only working seismic sensor on the surface.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Viking 1 and 2 together supplied the first extended, close-up portrait of Mars, from weather and soil chemistry to thousands of surface images, shaping every Mars mission that followed.",
          "The inconclusive life-detection results helped define the cautious, evidence-based approach later missions use when searching for biosignatures.",
          "The lander's multi-year survival set an endurance benchmark for Mars surface missions that stood for decades.",
        ],
      },
      stats: [
        { label: "Launch", value: "September 9, 1975", note: "Cape Canaveral, Titan IIIE-Centaur" },
        { label: "Mars orbit insertion", value: "August 7, 1976" },
        { label: "Landing", value: "September 3, 1976", note: "Utopia Planitia" },
        { label: "Lander operated until", value: "April 1980", note: "about 3.5 years on the surface" },
        { label: "Orbiter operated until", value: "July 1978" },
      ],
      links: [{ label: "NASA: Viking 2", url: "https://science.nasa.gov/mission/viking-2/", note: "NASA Science mission overview" }],
    },
    {
      id: "voyager-2",
      name: "Voyager 2",
      emoji: "🪐",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "Aug 1977 – present",
      status: LIVE,
      tagline: "The only spacecraft to visit all four giant planets",
      significance:
        "Voyager 2 is the only spacecraft ever to fly past all four giant planets — Jupiter, Saturn, Uranus, and Neptune — riding a rare alignment of the outer planets that let it hop from one gravity assist to the next. It remains the sole source of close-up data on Uranus and Neptune, and after more than four decades of flight it is still transmitting from interstellar space, making it one of the longest-operating spacecraft in history.",
      story: [
        { date: "August 20, 1977", heading: "Launch and the Grand Tour", body: "Voyager 2 lifted off from Cape Canaveral on a trajectory designed to exploit a once-every-176-years alignment of the outer planets, a path mission planners called the “Grand Tour.” Its twin, Voyager 1, launched sixteen days later but took a faster route and reached Jupiter and Saturn first." },
        { date: "1979–1981", heading: "Jupiter and Saturn", body: "Voyager 2 flew past Jupiter in July 1979 and Saturn in August 1981, returning detailed images of both planets, their rings, and their moons. Each flyby also bent its path with a gravity assist, aiming it onward toward Uranus rather than out of the plane of the solar system as Voyager 1's trajectory had done." },
        { date: "January 24, 1986", heading: "Uranus, a first and only visit", body: "Voyager 2 became the first, and to date only, spacecraft to visit Uranus, discovering ten previously unknown moons and studying the planet's oddly tilted magnetic field and rings. Because Uranus rotates almost on its side, engineers had to reprogram the spacecraft's cameras to cope with the unusual lighting and geometry of the encounter." },
        { date: "August 25, 1989", heading: "Neptune closes the tour", body: "The planetary phase of the mission ended at Neptune, where Voyager 2 remains the only spacecraft ever to have visited. It photographed the Great Dark Spot, found six new moons, and captured active nitrogen geysers erupting from the surface of Neptune's largest moon, Triton." },
        { date: "November 5, 2018", heading: "Into interstellar space", body: "Voyager 2 crossed the heliopause, the boundary where the solar wind gives way to interstellar gas, becoming only the second human-made object after Voyager 1 to leave the Sun's bubble of influence. It continues to send back data on the interstellar environment as part of the ongoing Voyager Interstellar Mission." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "Only spacecraft to have visited all four giant planets: Jupiter, Saturn, Uranus, and Neptune",
          "Only spacecraft ever to fly past Uranus or Neptune",
          "Second human-made object to reach interstellar space, after Voyager 1",
          "Carries the Golden Record, a phonograph disc of sounds, images, and music meant to represent Earth to any future finder",
        ],
      },
      challenges: {
        heading: "Close calls",
        items: [
          "At Uranus in 1986, engineers reprogrammed Voyager 2's cameras and instruments on the fly to handle the planet's sideways rotation and much dimmer sunlight, squeezing usable images out of an encounter the spacecraft was never originally designed for.",
          "In 2023, a mistaken command tilted the spacecraft's antenna two degrees away from Earth, cutting off contact. NASA's Deep Space Network sent an unusually powerful signal, nicknamed an “interstellar shout,” on the chance it could still be heard, and Voyager 2 responded, restoring communication days later.",
          "As its plutonium power source fades, mission engineers have shut down several of the spacecraft's original science instruments one by one to keep the rest running as long as possible.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Voyager 2 remains the only source of close-up images and measurements of Uranus and Neptune, data planetary scientists still rely on today.",
          "The gravity-assist trajectory it flew on the Grand Tour became a standard technique for later missions, from Galileo to Cassini to New Horizons.",
        ],
      },
      stats: [
        { label: "Launched", value: "August 20, 1977" },
        { label: "Planets visited", value: "4", note: "Jupiter, Saturn, Uranus, Neptune" },
        { label: "Entered interstellar space", value: "November 5, 2018" },
        { label: "Power source", value: "3 radioisotope thermoelectric generators" },
      ],
      links: [{ label: "NASA Voyager mission site", url: "https://voyager.jpl.nasa.gov/", note: "Official JPL mission site with real-time spacecraft status" }],
    },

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

    {
      id: "sts-1",
      name: "STS-1 (Columbia)",
      emoji: "🚀",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "Apr 12, 1981",
      status: DONE,
      tagline: "First flight of the Space Shuttle",
      significance:
        "STS-1 was the first flight of NASA's Space Shuttle, and the first American crewed spaceflight since the Apollo-Soyuz Test Project six years earlier. It broke with decades of NASA practice by sending a brand-new spacecraft design into orbit with a crew aboard on its very first flight, with no prior uncrewed test mission — a level of risk the program accepted because the orbiter could glide home and land like an airplane rather than depend on a one-shot capsule splashdown.",
      story: [
        { date: "Apr 12, 1981", heading: "Columbia lifts off", body: "Space Shuttle Columbia launched from Pad 39A at Kennedy Space Center, carrying commander John Young and pilot Robert Crippen on the maiden flight of the Space Shuttle program. The date fell exactly twenty years after Yuri Gagarin became the first human in space." },
        { heading: "A two-day systems test", body: "Over 36 orbits, Young and Crippen ran Columbia through its paces, testing flight controls, opening and closing the payload bay doors, and checking the orbiter’s behavior in space, while engineers on the ground scrutinized launch imagery for damage." },
        { heading: "Tile damage scare", body: "Photos revealed that a number of heat-shield tiles had been lost from Columbia during ascent, raising fears about deeper damage to the vulnerable tiles on the ship’s underside that would be exposed to the worst heat of reentry. Analysis and, reportedly, imagery from a national security asset helped confirm the critical areas were intact." },
        { date: "Apr 14, 1981", heading: "Gliding home to Edwards", body: "After about two days and six hours in space, Columbia reentered and landed on the dry lakebed runway at Edwards Air Force Base, the first time a spacecraft returning from orbit touched down on a runway like an aircraft." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First crewed maiden flight of an all-new spacecraft design, with no preceding uncrewed test flight",
          "First spacecraft to fly to orbit and land on a runway, and the first reused by later missions",
          "Launched on the twentieth anniversary of Yuri Gagarin's Vostok 1, the first human spaceflight",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Several thermal protection tiles were lost during ascent, and ground teams spent the flight assessing whether the more critical underside tiles had also been damaged before clearing Columbia for reentry.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Opened the 30-year Space Shuttle era, during which the fleet would go on to build the International Space Station, deploy and service the Hubble Space Telescope, and fly 135 missions.",
          "Proved the basic shuttle design — solid rocket boosters, expendable external tank, reusable winged orbiter — sound enough to fly, though later missions would reveal the tile system's fragility as an ongoing risk.",
        ],
      },
      stats: [
        { label: "Launch", value: "April 12, 1981", note: "Kennedy Space Center, Pad 39A" },
        { label: "Landing", value: "April 14, 1981", note: "Edwards Air Force Base, California" },
        { label: "Duration", value: "2 days, 6 hr, 20 min" },
        { label: "Orbits", value: "36" },
        { label: "Crew size", value: "2" },
        { label: "Orbiter", value: "Columbia (OV-102)" },
      ],
      crew: [
        { name: "John Young", role: "Commander" },
        { name: "Robert Crippen", role: "Pilot" },
      ],
      links: [{ label: "NASA: STS-1 Mission", url: "https://www.nasa.gov/mission/sts-1/", note: "Official NASA mission page" }],
    },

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

    {
      id: "magellan",
      name: "Magellan",
      emoji: "🟠",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "1989–94",
      status: DONE,
      tagline: "Radar-mapped almost the entire surface of Venus",
      significance:
        "Magellan was NASA's Venus orbiter, built to see through the planet's permanent cloud cover using synthetic aperture radar. It produced the first, and still most complete, high-resolution map of Venus's surface, revealing a world dominated by volcanic plains and relatively few impact craters — evidence of a geologically young, possibly still active planet. The mission also proved out aerobraking, a fuel-saving technique that later became routine for spacecraft settling into orbit at Mars.",
      story: [
        { date: "May 4, 1989", heading: "Launch from a Space Shuttle", body: "Magellan rode into orbit aboard Space Shuttle Atlantis on mission STS-30 and was deployed with an Inertial Upper Stage booster, becoming the first planetary spacecraft launched by the shuttle program. Because the more powerful Centaur upper stage had been grounded after the Challenger disaster, Magellan flew a long, looping trajectory around the Sun rather than a direct path, taking about fifteen months to reach Venus." },
        { date: "August 10, 1990", heading: "Arrival at Venus", body: "Magellan entered orbit around Venus and began mapping the surface with synthetic aperture radar, which can see through the thick sulfuric-acid clouds that block ordinary cameras. Over several mapping cycles, each about 243 Earth days long — one Venus rotation — it steadily built up radar coverage of the planet." },
        { heading: "Near-complete global map", body: "By the end of its imaging campaign, Magellan had radar-mapped roughly 98 percent of Venus's surface at resolution far sharper than any earlier mission, revealing volcanoes, rift valleys, and impact craters in detail for the first time." },
        { date: "1993", heading: "Aerobraking experiment", body: "To reshape its orbit for gravity mapping without spending scarce fuel, controllers dipped Magellan repeatedly into the upper atmosphere and let drag reshape its path, the first operational use of aerobraking at another planet. The technique worked well enough that it became standard practice for later Mars orbiters." },
        { date: "October 1994", heading: "Plunge into Venus", body: "With its propellant nearly exhausted, Magellan was commanded into a final “windmill experiment,” spinning its solar panels like windmills to measure atmospheric drag as it spiraled deeper into Venus's atmosphere before losing contact and burning up. It was one of the first spacecraft deliberately flown to destruction in a planet's atmosphere to gather one last set of measurements." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First planetary spacecraft launched from a Space Shuttle",
          "First spacecraft to radar-map nearly an entire planet",
          "First operational use of aerobraking to reshape a spacecraft's orbit at another planet",
        ],
      },
      challenges: {
        heading: "Early troubles",
        items: [
          "In its first months at Venus, Magellan repeatedly lost contact with Earth because of problems with its onboard computers, forcing engineers to work out fixes before routine mapping could get underway.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Its radar mosaic remains the primary global map of Venus's surface, still used as a reference by planetary scientists decades later.",
          "Proved aerobraking as a workable technique, later used by Mars orbiters including Mars Global Surveyor, Mars Odyssey, and Mars Reconnaissance Orbiter to settle into orbit.",
          "Built partly from spare hardware left over from the Voyager, Galileo, and Ulysses missions to keep costs down.",
        ],
      },
      stats: [
        { label: "Launch", value: "May 4, 1989", note: "STS-30, Space Shuttle Atlantis" },
        { label: "Venus orbit insertion", value: "August 10, 1990" },
        { label: "Surface mapped", value: "~98%", note: "by synthetic aperture radar" },
        { label: "Mission end", value: "October 1994", note: "deliberate atmospheric entry" },
        { label: "Spacecraft mass", value: "~3,445 kg at launch", note: "~1,035 kg dry mass" },
      ],
      links: [{ label: "NASA: Magellan mission overview", url: "https://science.nasa.gov/mission/magellan/" }],
    },
    {
      id: "galileo",
      name: "Galileo",
      emoji: "🪐",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "1989–2003",
      status: DONE,
      tagline: "First Jupiter orbiter; dropped a probe into its atmosphere",
      significance:
        "Galileo was the first spacecraft to orbit Jupiter and the first mission ever to send a probe directly into the atmosphere of a giant planet. Over eight years circling the Jupiter system it found strong evidence for a hidden saltwater ocean beneath Europa's icy shell, discovered that the moon Ganymede generates its own magnetic field, and produced the first close-up study of an asteroid — reshaping how scientists think about where life might exist beyond Earth.",
      story: [
        { date: "October 18, 1989", heading: "Launch and a long detour", body: "Galileo launched from the Space Shuttle Atlantis on mission STS-34. Because a more powerful upper stage originally planned for the flight was no longer available after the 1986 Challenger disaster, controllers sent the spacecraft on a six-year, gravity-assisted path past Venus and Earth twice before it had enough speed to reach Jupiter." },
        { date: "1991", heading: "Antenna trouble", body: "Shortly after launch, Galileo's umbrella-like high-gain antenna failed to unfold fully, apparently because lubricant had degraded during years of prelaunch storage. Engineers on the ground rewrote the spacecraft's software and devised new data-compression techniques so it could still return most of its planned science over the far slower backup antenna." },
        { date: "1991–1993", heading: "Encounters along the way", body: "En route to Jupiter, Galileo flew past the asteroid Gaspra in 1991, returning the first close-up pictures ever taken of an asteroid. In 1993 it passed the asteroid Ida and discovered a tiny companion moon, Dactyl — the first moon ever found orbiting an asteroid." },
        { date: "December 7, 1995", heading: "Arrival and the plunge probe", body: "On arrival at Jupiter, Galileo released a heat-shielded probe that plunged into the planet's atmosphere, transmitting data on winds, composition, and lightning for nearly an hour before heat and pressure destroyed it. The main spacecraft settled into orbit to begin years of flybys of Jupiter's four largest moons." },
        { date: "1996–2003", heading: "Moon discoveries and a deliberate end", body: "Repeated close passes over Io, Europa, Ganymede, and Callisto revealed active volcanoes on Io, strong evidence of a salty ocean hidden beneath Europa's icy crust, and a magnetic field generated by Ganymede, the first ever detected around a moon. On September 21, 2003, controllers deliberately crashed Galileo into Jupiter to eliminate any chance of the spacecraft later contaminating Europa with microbes from Earth." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First spacecraft to orbit Jupiter",
          "First probe to descend directly into a giant planet's atmosphere",
          "First close-up flyby of an asteroid (Gaspra, 1991)",
          "First moon discovered orbiting an asteroid (Dactyl, at Ida, 1993)",
          "First detection of a magnetic field generated by a moon (Ganymede)",
        ],
      },
      challenges: {
        heading: "Problems and fixes",
        items: [
          "The main high-gain antenna never opened properly, cutting the spacecraft's planned data rate drastically; mission engineers compensated with onboard data compression and reprogrammed software to salvage most of the intended science.",
          "A redesigned, longer trajectory was forced on the mission after the Challenger disaster ruled out the higher-energy upper stage Galileo was originally meant to launch with, adding years to the trip to Jupiter.",
        ],
      },
      legacy: {
        heading: "Lasting impact",
        items: [
          "Its evidence for a subsurface ocean on Europa redirected the search for habitable environments beyond Earth and helped motivate later missions such as Europa Clipper.",
          "The atmospheric probe remains the only instrument to have measured a giant planet's atmosphere directly from the inside.",
          "The antenna failure and its workaround became a widely studied example of recovering a mission's science return after a major hardware loss.",
        ],
      },
      stats: [
        { label: "Launch", value: "October 18, 1989", note: "STS-34, Space Shuttle Atlantis" },
        { label: "Jupiter arrival", value: "December 7, 1995" },
        { label: "Jupiter orbits completed", value: "34" },
        { label: "Probe atmospheric descent", value: "~58 minutes" },
        { label: "Mission end", value: "September 21, 2003", note: "deliberate impact into Jupiter" },
      ],
      links: [{ label: "NASA: Galileo mission overview", url: "https://solarsystem.nasa.gov/missions/galileo/overview/", note: "Solar System Exploration, NASA" }],
    },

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

    {
      id: "mars-pathfinder",
      name: "Mars Pathfinder & Sojourner",
      emoji: "🔴",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "1996–97",
      status: DONE,
      tagline: "First rover to operate on Mars",
      significance:
        "Mars Pathfinder marked NASA's first landing on Mars in more than two decades, and it carried Sojourner, the first wheeled rover ever to operate on another planet. Built and launched on a shoestring budget as a technology demonstration, the mission proved that an inflatable airbag system could deliver a spacecraft safely to the Martian surface, a technique later reused for the twin Spirit and Opportunity rovers. It also became an unexpected public sensation, as NASA's mission website drew record-breaking traffic in the early days of the internet.",
      story: [
        { date: "December 4, 1996", heading: "Launch and cruise", body: "Mars Pathfinder launched aboard a Delta II rocket from Cape Canaveral, beginning a seven-month cruise to Mars as the second mission in NASA's low-cost Discovery Program." },
        { date: "July 4, 1997", heading: "Landing in Ares Vallis", body: "The spacecraft entered the Martian atmosphere directly, without first slipping into orbit, then slowed itself with a parachute and retrorockets before bouncing to a stop inside a cluster of protective airbags. Renamed the Carl Sagan Memorial Station after touchdown, it became the first craft to reach the Martian surface since the Viking landers in 1976." },
        { heading: "Sojourner rolls onto Mars", body: "The Sojourner rover, a battery and solar-powered vehicle about the size of a microwave oven and named after abolitionist Sojourner Truth, rolled down a ramp to become the first wheeled vehicle to explore the surface of another planet. It used an alpha proton X-ray spectrometer to study the chemical makeup of nearby rocks nicknamed “Barnacle Bill” and “Yogi.”" },
        { heading: "A mission far beyond expectations", body: "Designed to last about a week, Sojourner kept working for roughly twelve weeks, and the lander operated until contact was lost on September 27, 1997, returning thousands of images and extensive data on Martian rocks, soil, and weather." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First wheeled rover to operate on another planet",
          "First successful Mars landing since the Viking missions of 1976",
          "First spacecraft to land on Mars using an airbag-cushioned, direct-entry landing rather than orbital insertion",
          "Second mission flown under NASA's newly created Discovery Program",
        ],
      },
      challenges: {
        heading: "Risks and challenges",
        items: [
          "The airbag landing system had never been used on another world, and engineers had no certainty it would survive first contact with unknown, rock-strewn terrain; the bounce-and-roll landing worked essentially as designed.",
          "Commands for Sojourner's drives had to be planned a day at a time from images sent back the previous sol, since real-time joystick control was impossible across the Earth-Mars distance.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "The airbag landing technique proved out on Pathfinder was reused to land the Spirit and Opportunity rovers in 2004.",
          "The mission's live images and rover updates, distributed over the still-young internet, made it one of the first major public science events of the web era and helped build lasting public appetite for Mars exploration.",
        ],
      },
      stats: [
        { label: "Launch", value: "December 4, 1996", note: "Delta II from Cape Canaveral" },
        { label: "Landing", value: "July 4, 1997", note: "Ares Vallis, Mars" },
        { label: "Rover mass", value: "~10.6 kg" },
        { label: "Rover size", value: "~65 cm long", note: "roughly microwave-oven sized" },
        { label: "Mission end", value: "September 27, 1997", note: "last contact with lander" },
      ],
      links: [{ label: "NASA: Mars Pathfinder", url: "https://science.nasa.gov/mission/mars-pathfinder/" }],
    },
    {
      id: "chandra",
      name: "Chandra X-ray Observatory",
      emoji: "🔭",
      group: "nasa",
      operator: "NASA",
      crewed: false,
      when: "Jul 1999 – present",
      status: LIVE,
      tagline: "NASA's flagship X-ray telescope",
      significance:
        "Chandra is NASA's flagship X-ray telescope and one of the agency's four Great Observatories, alongside Hubble, Compton, and Spitzer. It gives astronomers their sharpest view yet of the universe's hottest and most violent phenomena, from the debris of exploded stars to matter swirling into black holes. Its X-ray images of colliding galaxy clusters have produced some of the most compelling direct evidence that dark matter exists. More than a quarter century after launch, it remains one of NASA's most scientifically productive active missions.",
      story: [
        { date: "23 July 1999", heading: "Launched aboard Columbia", body: "Chandra rode into orbit on Space Shuttle Columbia's STS-93 mission, commanded by Eileen Collins, the first woman to command a shuttle flight. At roughly 22,780 kilograms, it was the heaviest payload the Space Shuttle ever carried." },
        { heading: "Named for an astrophysicist", body: "Originally called AXAF, the Advanced X-ray Astrophysics Facility, the observatory was renamed through a NASA public naming contest. Chandra honors Subrahmanyan Chandrasekhar, the Indian-American physicist who won the 1983 Nobel Prize for his work on the physics of dying stars." },
        { heading: "Climbing to a high orbit", body: "After release from Columbia's cargo bay, Chandra's own rocket stages fired in sequence to push it into an unusually high, elliptical orbit that carries it about a third of the way to the Moon and back roughly every 64 hours, keeping it above Earth's radiation belts for long, uninterrupted observations." },
        { date: "August 1999", heading: "First light at Cassiopeia A", body: "Chandra's first published image, of the supernova remnant Cassiopeia A, revealed a compact object at its center that had never been seen before, now understood to be the collapsed neutron star left behind by the explosion." },
        { date: "2006", heading: "Weighing in on dark matter", body: "Combined with optical and gravitational-lensing data, Chandra's X-ray images of the Bullet Cluster, two galaxy clusters caught in the act of colliding, showed hot gas pulled apart from the bulk of the clusters' mass. It became one of the clearest observational cases that dark matter is real." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "Launched as the heaviest payload ever carried by a Space Shuttle",
          "Flew on the mission commanded by Eileen Collins, the first woman to command a Space Shuttle flight",
          "Delivered sharper X-ray imaging than any X-ray telescope before it",
          "First image revealed a previously unknown neutron star at the heart of Cassiopeia A",
        ],
      },
      challenges: {
        heading: "Threats along the way",
        items: [
          "Reaching its working orbit depended on a precise two-stage rocket firing, first an Inertial Upper Stage booster and then Chandra's own engine; a failure at either step would have stranded the telescope in a useless orbit, but both firings went as planned.",
          "NASA's proposed 2025 budget would have cut Chandra's funding so deeply that mission managers warned it could no longer keep operating; sustained pushback from astronomers and members of Congress won the observatory a funding reprieve, though its long-term future remains uncertain.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "One of NASA's four Great Observatories, giving astronomers their highest-resolution view yet of the X-ray sky.",
          "Still returning data more than 25 years into a mission designed to last five, with a catalogue of tens of thousands of observations used across nearly every field of high-energy astrophysics.",
        ],
      },
      stats: [
        { label: "Launched", value: "23 Jul 1999", note: "STS-93, Space Shuttle Columbia" },
        { label: "First light", value: "Aug 1999", note: "Cassiopeia A supernova remnant" },
        { label: "Launch mass", value: "~22,780 kg", note: "heaviest payload ever flown on the Space Shuttle" },
        { label: "Orbit", value: "Highly elliptical", note: "apogee about a third of the way to the Moon; ~64-hour period" },
        { label: "Designed lifetime", value: "5 years", note: "operating 25+ years and counting" },
      ],
      links: [{ label: "Chandra X-ray Observatory — NASA Science", url: "https://www.nasa.gov/mission/chandra-x-ray-observatory/" }],
    },
    {
      id: "stardust",
      name: "Stardust",
      emoji: "☄️",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "1999–2006",
      status: DONE,
      tagline: "First sample return of comet dust",
      significance:
        "Stardust was NASA's first mission to collect material from a comet and carry it back to Earth, and only the second robotic mission ever to return samples from beyond the Moon. The dust it brought home reshaped scientists' understanding of how comets form, showing that even bodies from the solar system's icy outer reaches carry material forged near the young Sun.",
      story: [
        { date: "February 7, 1999", heading: "Launch and asteroid rehearsal", body: "Stardust launched from Cape Canaveral atop a Delta II rocket as the fourth mission in NASA's Discovery Program. In November 2002 it flew past the small asteroid 5535 Annefrank, a rehearsal that tested its cameras and navigation ahead of the main comet encounter." },
        { date: "January 2, 2004", heading: "Flying through Wild 2's coma", body: "Stardust flew within a few hundred kilometers of comet 81P/Wild 2, extending a paddle-shaped collector packed with aerogel -- a silica material that is almost entirely empty space -- to catch dust streaming off the nucleus without destroying the fragile grains. Onboard cameras also returned close-up images of Wild 2's jagged, pitted surface." },
        { date: "January 15, 2006", heading: "Capsule lands in Utah", body: "The sample capsule separated from the main spacecraft and re-entered Earth's atmosphere at roughly 12.9 kilometers per second, among the fastest returns of a human-made object at the time, before a parachute carried it to a landing in the Utah desert. It was the first time comet material had been brought back to Earth for laboratory study." },
        { date: "February 14, 2011", heading: "A second comet, Tempel 1", body: "With its main mission complete, the spacecraft was redirected as Stardust-NExT to fly past comet Tempel 1, imaging the crater that NASA's Deep Impact probe had blasted into it back in 2005. NASA retired the spacecraft the following month once its remaining fuel was spent." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First mission to collect and return samples from a comet",
          "First spacecraft to visit two different comets (Wild 2 and Tempel 1)",
          "Among the fastest re-entries of a human-made object into Earth's atmosphere at the time",
        ],
      },
      challenges: {
        heading: "Risks along the way",
        items: [
          "Capturing comet dust intact meant catching particles moving many times faster than a rifle bullet; aerogel's sponge-like structure slowed and cushioned the grains without vaporizing them.",
          "NASA's Genesis sample-return capsule, built to a similar design, crashed in 2004 after its parachute failed to deploy, raising concern ahead of Stardust's own landing -- but Stardust's parachute system worked as planned in 2006.",
        ],
      },
      legacy: {
        heading: "Lasting impact",
        items: [
          "Laboratory analysis of the returned dust found minerals that could only have formed near the searing-hot young Sun, showing comets are not pristine deep-freeze leftovers but mix material from across the solar system.",
          "The Stardust@home project had volunteers scan millions of images of the aerogel online, and in 2014 the team announced likely finds of tiny interstellar dust grains -- particles that originated outside our solar system.",
        ],
      },
      stats: [
        { label: "Launch", value: "February 7, 1999", note: "Cape Canaveral, Delta II rocket" },
        { label: "Comet encounter", value: "January 2, 2004", note: "Comet 81P/Wild 2" },
        { label: "Sample return", value: "January 15, 2006", note: "Utah Test and Training Range" },
        { label: "Reentry speed", value: "~12.9 km/s", note: "about 46,000 km/h" },
        { label: "Program", value: "NASA Discovery Program", note: "4th mission in the series" },
      ],
      links: [{ label: "NASA Stardust mission overview", url: "https://science.nasa.gov/mission/stardust/", note: "NASA Science Mission Directorate page" }],
    },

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

    {
      id: "mars-odyssey",
      name: "2001 Mars Odyssey",
      emoji: "🔴",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "2001 – present",
      status: LIVE,
      tagline: "The longest-operating spacecraft at Mars",
      significance:
        "2001 Mars Odyssey holds the record for the longest continuous mission at another planet, having orbited Mars since October 2001. Its gamma-ray and neutron instruments made the first orbital detection of vast reserves of subsurface water ice, reshaping the search for habitable environments on Mars. For most of its working life it has also done double duty as a communications relay, carrying data from nearly every NASA rover and lander back to Earth.",
      story: [
        { date: "April 7, 2001", heading: "Launch and a Clarke tribute", body: "Odyssey lifted off from Cape Canaveral aboard a Delta II rocket. NASA named the mission in homage to Arthur C. Clarke's “2001: A Space Odyssey”, with the author's blessing." },
        { date: "October 24, 2001", heading: "Arrival at Mars", body: "Odyssey fired its main engine to enter Mars orbit, then spent several months using friction with the thin atmosphere, a technique called aerobraking, to shrink its orbit into a low circular path before starting science operations in early 2002." },
        { date: "2002", heading: "Water ice detected", body: "Odyssey's gamma-ray spectrometer suite found hydrogen signatures consistent with vast amounts of water ice hidden just beneath the Martian surface, especially near the poles, a discovery later confirmed directly by NASA's Phoenix lander in 2008." },
        { date: "2003", heading: "Radiation instrument lost", body: "A powerful solar flare damaged Odyssey's MARIE instrument, which had been measuring the radiation environment in Mars orbit to help plan for future human missions, ending its data collection." },
        { date: "2010 – present", heading: "Record-setting relay", body: "In December 2010 Odyssey passed Mars Global Surveyor to become the longest-operating spacecraft ever at Mars, a record it still holds. It continues to relay communications for surface missions including Curiosity and Perseverance." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "Longest continuously operating spacecraft at another planet",
          "First orbital detection of extensive subsurface water ice on Mars",
          "Carried the first instrument, MARIE, dedicated to measuring the Mars radiation environment for future astronauts",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "A major solar flare in 2003 disabled the MARIE radiation instrument years before the rest of the mission's science payload stopped working.",
          "The months-long aerobraking phase required repeatedly dipping into the upper atmosphere to shed speed and shrink the orbit without overheating or losing the spacecraft.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Odyssey's water-ice maps helped select the landing site for the Phoenix mission and continue to inform where scientists look for habitable conditions on Mars.",
          "By relaying data for Spirit, Opportunity, Phoenix, Curiosity, InSight, and Perseverance, Odyssey has quietly extended the reach of nearly every other Mars surface mission.",
        ],
      },
      stats: [
        { label: "Launch", value: "April 7, 2001", note: "Cape Canaveral, Delta II rocket" },
        { label: "Mars orbit insertion", value: "October 24, 2001" },
        { label: "Orbit", value: "~400 km, polar", note: "~2-hour period" },
        { label: "Record set", value: "December 2010", note: "Surpassed Mars Global Surveyor as longest-serving Mars spacecraft" },
      ],
      links: [{ label: "NASA — 2001 Mars Odyssey", url: "https://mars.nasa.gov/odyssey/" }],
    },
    {
      id: "messenger",
      name: "MESSENGER",
      emoji: "☿️",
      group: "nasa",
      operator: "NASA / JHUAPL",
      crewed: false,
      when: "2004–2015",
      status: DONE,
      tagline: "First spacecraft to orbit Mercury",
      significance:
        "MESSENGER was the first spacecraft ever to orbit Mercury, a planet so close to the Sun that reaching and staying near it is one of the hardest navigation problems in the solar system. Over four years in orbit it produced the first complete map of Mercury's surface and rewrote what scientists thought they knew about the planet, revealing water ice in permanently shadowed polar craters, a lopsided magnetic field, and a surface far richer in volatile elements than anyone expected.",
      story: [
        { date: "August 3, 2004", heading: "A six-year approach", body: "MESSENGER launched from Cape Canaveral atop a Delta II rocket. Because Mercury sits deep in the Sun's gravity well, the spacecraft could not simply fly straight there — it spent six and a half years looping through the inner solar system, using one flyby of Earth, two of Venus, and three of Mercury itself to bleed off speed before it could be captured into orbit." },
        { date: "March 18, 2011", heading: "First craft to orbit Mercury", body: "MESSENGER fired its main engine and settled into orbit around Mercury, becoming the first spacecraft to do so. The only previous visitor, Mariner 10, had managed just three flybys in 1974 and 1975 and never went into orbit." },
        { heading: "Mapping a misunderstood world", body: "Over its primary mission and two extensions, MESSENGER imaged the entire planet for the first time, confirmed deposits of water ice tucked inside permanently shadowed craters near the poles, and found a surface covered in dark organic-rich material. It also discovered that Mercury's magnetic field is offset far north of the planet's center and found evidence the whole planet is still slowly shrinking as its interior cools." },
        { date: "April 30, 2015", heading: "A planned impact", body: "With its propellant exhausted, MESSENGER could no longer maintain orbit. Controllers let it spiral down and strike Mercury's surface at roughly 8,750 mph, ending the mission and adding one final, small crater to the planet it had spent four years studying." },
      ],
      firsts: { heading: "Firsts", items: ["First spacecraft to orbit Mercury", "First complete photographic map of Mercury's surface", "First confirmation of water ice at Mercury's poles"] },
      challenges: {
        heading: "Challenges",
        items: [
          "Mercury's nearness to the Sun makes orbital capture extremely fuel-expensive; MESSENGER solved this with a six-flyby trajectory spanning six and a half years rather than a direct shot",
          "Sunlight near Mercury is many times more intense than at Earth, so the spacecraft carried a ceramic-cloth sunshade and had to keep it constantly pointed toward the Sun to protect its instruments and electronics from extreme heat",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Turned Mercury from the least-understood rocky planet into one of the best-mapped, reshaping models of how the inner planets formed",
          "Its data on water ice, volatiles, and Mercury's geology set the baseline that ESA and JAXA's BepiColombo mission is now following up on",
        ],
      },
      stats: [
        { label: "Launch", value: "Aug 3, 2004", note: "Delta II, Cape Canaveral" },
        { label: "Mercury orbit insertion", value: "Mar 18, 2011" },
        { label: "Mission end", value: "Apr 30, 2015", note: "controlled impact on Mercury" },
        { label: "Gravity-assist flybys", value: "6", note: "1 Earth, 2 Venus, 3 Mercury" },
        { label: "Time in orbit", value: "~4 years" },
      ],
      links: [{ label: "NASA Science: MESSENGER", url: "https://science.nasa.gov/mission/messenger/" }],
    },
    {
      id: "deep-impact",
      name: "Deep Impact",
      emoji: "☄️",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "2005",
      status: DONE,
      tagline: "First mission to blast into a comet's nucleus",
      significance:
        "Deep Impact was the first mission to look inside a comet by deliberately colliding with one, blasting material into space where a companion spacecraft and telescopes on Earth could study it. The July 2005 encounter with comet 9P/Tempel 1 showed that comet nuclei are fragile, porous bodies rather than solid chunks of ice, and confirmed they carry primitive organic compounds and water ice preserved since the solar system's formation. An extended mission later sent the same spacecraft past a second comet, a feat no other probe had managed before it.",
      story: [
        { date: "January 12, 2005", heading: "Launch and design", body: "Deep Impact launched from Cape Canaveral on a Delta II rocket carrying two vehicles bolted together: a flyby spacecraft meant to observe from a safe distance, and a 364-kilogram impactor probe built to be sacrificed." },
        { date: "July 4, 2005", heading: "Collision with Tempel 1", body: "Released a day earlier, the impactor steered itself into the path of comet 9P/Tempel 1 and struck the nucleus at roughly 37,000 kilometers per hour. The flyby craft, passing within about 500 kilometers of the nucleus soon after, photographed the flash and the plume of ice and dust thrown into space." },
        { heading: "Reading the debris", body: "Analysis of the ejected material and the fresh crater showed Tempel 1's nucleus was extremely weak and porous, more like packed snow than solid rock, and rich in organic compounds and water ice, supporting the idea that comets delivered such material to the early Earth." },
        { date: "2010 to 2013", heading: "Second comet, then silence", body: "With its main goal met, NASA repurposed the surviving flyby craft for the extended EPOXI mission, flying it past comet Hartley 2 in November 2010. Engineers lost contact with the spacecraft in August 2013 after a suspected software fault, and NASA declared the mission over that September, after more than 4.7 billion miles of flight." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First spacecraft to fly past two different comets, Tempel 1 in 2005 and Hartley 2 in 2010, the latter under the extended EPOXI mission.",
          "First direct evidence that a comet nucleus is a weak, porous body held together loosely by its own gravity rather than a solid mass of ice and rock.",
        ],
      },
      challenges: {
        heading: "Risks and challenges",
        items: [
          "The impactor had to steer itself into a nucleus only a few kilometers across during the final approach, with both spacecraft and comet closing at tens of thousands of kilometers per hour and no time for ground control to intervene.",
          "The flyby spacecraft carried a debris shield to survive passing through the cloud of dust and ice thrown up by the impact as it flew close by the nucleus.",
          "A suspected software fault in August 2013 left the aging spacecraft unable to point its antenna and solar panels correctly; recovery attempts failed and NASA declared the mission lost that September.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Reshaped scientific understanding of comets as fragile, primordial leftovers from the solar system's formation rather than solid dirty snowballs.",
          "Findings and techniques fed into later comet missions, including ESA's Rosetta rendezvous with comet 67P.",
        ],
      },
      stats: [
        { label: "Launch", value: "January 12, 2005", note: "Delta II rocket, Cape Canaveral" },
        { label: "Impactor mass", value: "364 kg" },
        { label: "Impact date", value: "July 4, 2005", note: "Comet 9P/Tempel 1" },
        { label: "Impact speed", value: "~37,000 km/h", note: "about 10.3 km/s" },
        { label: "Closest flyby pass", value: "~500 km from nucleus" },
        { label: "Total distance flown", value: "4.7 billion miles" },
        { label: "Mission end", value: "September 2013" },
      ],
      links: [{ label: "NASA Science: Deep Impact (EPOXI)", url: "https://science.nasa.gov/mission/deep-impact-epoxi/" }],
    },
    {
      id: "mro",
      name: "Mars Reconnaissance Orbiter",
      emoji: "🔴",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "2005 – present",
      status: LIVE,
      tagline: "High-resolution eye in the sky over Mars",
      significance:
        "Mars Reconnaissance Orbiter has spent two decades photographing Mars in more detail than any spacecraft before it, using its HiRISE camera to pick out features roughly the size of a dining table from orbit. Its high resolution images have been used to choose safe landing sites for nearly every NASA mission that followed it to the surface, and its radio relay has carried the bulk of the data those rovers and landers have sent back to Earth. Two decades after arriving, it remains one of the most productive science instruments operating anywhere in the solar system.",
      story: [
        { date: "August 12, 2005", heading: "Launch and cruise to Mars", body: "MRO launched from Cape Canaveral on an Atlas V rocket, beginning a seven month cruise carrying the largest telescope and sharpest camera yet sent to another planet." },
        { date: "March 10, 2006", heading: "Arrival and aerobraking", body: "The spacecraft fired its main engines to enter Mars orbit, then spent about six months dipping repeatedly into the thin upper atmosphere to shed speed, a technique called aerobraking that let it settle into a low science orbit without carrying extra fuel for the maneuver." },
        { heading: "Mapping the planet in detail", body: "Once science operations began in late 2006, HiRISE and its companion instruments started building a high resolution atlas of the Martian surface, sharp enough to see boulders, dune ripples, and seasonal frost. Mission planners used that imagery to select landing sites for Phoenix, Curiosity, InSight, and Perseverance." },
        { date: "2012 and 2021", heading: "Watching rovers land", body: "MRO photographed Curiosity descending under its parachute in August 2012 and did the same for Perseverance in February 2021, catching both rovers mid air over Mars from hundreds of kilometers away." },
        { heading: "Still on duty", body: "MRO continues to relay data from active Mars surface missions and to extend its long term record of the planet's changing surface, making it one of the longest serving spacecraft ever to operate at Mars." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "Carried HiRISE, the highest resolution camera ever flown to another planet, able to resolve features roughly a meter across",
          "Returned more data to Earth than every earlier interplanetary mission combined at the time",
          "Photographed two different Mars rovers, Curiosity and Perseverance, parachuting down to the surface",
        ],
      },
      challenges: {
        heading: "Problems along the way",
        items: [
          "In 2009 the spacecraft put itself into safe mode four separate times after unexplained computer reboots. Engineers traced the trouble to the electronics that switch between its two redundant onboard computers, never pinned down a definitive cause, and uploaded protective software that stopped the resets.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Its HiRISE image archive is a working atlas of Mars still used to plan landing sites for later missions, including elements of the planned Mars Sample Return effort.",
          "It changed how missions to Mars communicate, relaying most of the data sent home by NASA's rovers and landers rather than requiring each one to talk to Earth directly.",
        ],
      },
      stats: [
        { label: "Launch", value: "August 12, 2005", note: "Atlas V 401 from Cape Canaveral" },
        { label: "Mars orbit insertion", value: "March 10, 2006" },
        { label: "Mission cost", value: "about $717 million", note: "development, launch, and 5-year primary mission" },
        { label: "Launch mass", value: "2,180 kg (4,810 lb)" },
        { label: "HiRISE resolution", value: "about 0.3 m per pixel", note: "resolves objects roughly a meter across" },
      ],
      links: [{ label: "NASA MRO mission page", url: "https://science.nasa.gov/mission/mars-reconnaissance-orbiter/", note: "Overview, instruments, and latest science news" }],
    },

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

    {
      id: "phoenix",
      name: "Phoenix",
      emoji: "🔴",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "2008",
      status: DONE,
      tagline: "Confirmed water ice in the Martian soil",
      significance:
        "Phoenix was the first mission to land in the Martian arctic, and it directly confirmed what orbiting radar and neutron instruments had only inferred from a distance: a layer of water ice sits just beneath the soil at high Martian latitudes. It also revived a landing method NASA had not used since the 1970s, touching down on retrorockets instead of airbags, and along the way it turned up two genuine surprises, snow falling from Martian clouds and perchlorate salts in the soil, that reshaped later thinking about the planet's chemistry.",
      story: [
        { date: "August 2007 to May 2008", heading: "Launch and landing", body: "Phoenix launched from Cape Canaveral on August 4, 2007, and landed on May 25, 2008, on the flat northern plains of Vastitas Borealis, well inside the Martian arctic circle. It touched down under parachute and retrorockets rather than airbags, the first powered landing on Mars since the Viking missions of the 1970s." },
        { date: "June 2008", heading: "Digging up ice", body: "The lander's robotic arm scraped trenches into the soil, including one nicknamed the Dodo-Goldilocks trench, exposing bright white clumps that vanished over the following days as they turned straight to vapor in the thin air, a telltale sign of frozen water rather than salt. Weeks later the onboard TEGA oven baked a soil sample and detected water vapor directly, removing any doubt." },
        { heading: "Snow and salt", body: "Phoenix's laser instrument detected snow falling from Martian clouds several kilometers overhead, though it vaporized before reaching the ground, while its wet-chemistry lab found perchlorate salts in the soil, an unexpected result that raised new questions about the planet's chemistry and its potential to support life." },
        { date: "November 2008", heading: "Mission's end", body: "As the Martian arctic slid into winter, sunlight faded and temperatures dropped, and Phoenix's solar panels could no longer keep it powered. Engineers received their last signal from the lander on November 2, 2008, roughly five months after it touched down." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First spacecraft to directly sample and confirm water ice on Mars",
          "First powered rocket landing on Mars since the Viking landers in 1976",
          "First landing in the Martian polar region",
          "First direct observation of snow falling on another planet",
        ],
      },
      challenges: {
        heading: "Risks and surprises",
        items: [
          "The descent relied on a parachute and retrorockets with no airbags to cushion the touchdown, a landing technique NASA had not attempted since the Viking landers.",
          "Perchlorate salts turned up unexpectedly in soil samples, complicating an earlier hint of carbonates and forcing the science team to reassess the site's chemistry mid-mission.",
          "The lander worked against a hard deadline: as the Martian arctic tipped into winter, its solar panels were certain to lose the sunlight they needed, so the team had to finish its science before the light faded.",
        ],
      },
      legacy: {
        heading: "Lasting impact",
        items: [
          "Confirmed that shallow, reachable water ice exists at high Martian latitudes, a resource later missions could plan around.",
          "The unexpected discovery of perchlorates reshaped how scientists think about Martian soil chemistry and its implications for habitability.",
        ],
      },
      stats: [
        { label: "Launch", value: "August 4, 2007", note: "Cape Canaveral, Delta II rocket" },
        { label: "Landing", value: "May 25, 2008", note: "Vastitas Borealis, Martian arctic" },
        { label: "Mission end", value: "November 2, 2008", note: "Last signal received as solar power faded" },
        { label: "Principal investigator", value: "Peter Smith", note: "University of Arizona" },
      ],
      links: [{ label: "NASA Science: Mars Phoenix", url: "https://science.nasa.gov/mission/mars-phoenix/" }],
    },
    {
      id: "dawn",
      name: "Dawn",
      emoji: "🪨",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "2007–2018",
      status: DONE,
      tagline: "First to orbit two worlds — Vesta and Ceres",
      significance:
        "Dawn was a NASA Discovery Program mission that became the first spacecraft to orbit two different worlds beyond the Earth–Moon system: the giant asteroid Vesta and the dwarf planet Ceres, the two largest bodies in the main asteroid belt. It managed this using a solar-electric ion propulsion system rather than conventional chemical rockets, giving it the fuel efficiency to brake into orbit at one target, leave again, and settle into orbit at a second. Its close-up survey of both worlds showed them to be very different relics of the early solar system, reshaping ideas about what did and did not become a planet.",
      story: [
        { date: "September 27, 2007", heading: "Launch and ion-powered cruise", body: "Dawn launched from Cape Canaveral on a Delta II rocket and spent years spiraling outward under gentle, continuous thrust from three xenon ion engines, technology first proven on the earlier Deep Space 1 probe. A gravity-assist flyby of Mars in 2009 helped bend its path toward the asteroid belt." },
        { date: "July 2011 – September 2012", heading: "A year at giant asteroid Vesta", body: "Dawn entered orbit around Vesta on July 16, 2011, and spent about fourteen months mapping it. It found Rheasilvia, a colossal impact basin at Vesta's south pole, deeper and wider than telescopes from Earth had suggested, with a central peak among the tallest mountains in the solar system." },
        { date: "March 6, 2015", heading: "First orbit of a dwarf planet", body: "After a long ion-powered transit, Dawn arrived at Ceres and became the first spacecraft ever to orbit a dwarf planet. Cameras soon revealed dozens of intensely bright patches on Ceres's dark surface, later traced to salt deposits left behind as briny water reached the surface and evaporated." },
        { heading: "A lone ice volcano", body: "Among Ceres's biggest surprises was Ahuna Mons, a solitary mountain roughly three miles high that scientists interpret as a cryovolcano built from salty water rather than molten rock, evidence that Ceres may still hold liquid beneath its crust." },
        { date: "October 31, 2018", heading: "Mission's end", body: "With three of its four reaction wheels having failed over the years, Dawn had been relying on thruster fuel to keep pointed at Earth. That hydrazine ran out on October 31, 2018, silencing the spacecraft, which was left in a stable long-term orbit around Ceres rather than being deliberately crashed." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First spacecraft to orbit two extraterrestrial bodies beyond the Earth–Moon system",
          "First spacecraft to orbit a dwarf planet",
          "First mission to use ion propulsion to enter orbit around a solar system body, then leave and orbit a second",
        ],
      },
      challenges: {
        heading: "Reaction wheel failures",
        items: [
          "Three of Dawn's four reaction wheels, used to steady the spacecraft's pointing, failed at different points in the mission. Engineers responded by shifting attitude control onto the hydrazine thrusters, keeping the mission alive but making that limited fuel supply, rather than the ion engines' xenon, the resource that ultimately ended the mission.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Dawn's data pointed to a subsurface layer of brine on Ceres, adding a nearby dwarf planet to the short list of solar system bodies thought capable of hosting liquid water",
          "Because Ceres might be habitable to microbial life, Dawn was left parked in a stable orbit rather than crashed onto the surface, a precaution expected to keep it there for decades",
        ],
      },
      stats: [
        { label: "Launch", value: "September 27, 2007", note: "Cape Canaveral, Delta II rocket" },
        { label: "Vesta orbit", value: "July 2011 – Sept 2012" },
        { label: "Ceres orbit arrival", value: "March 6, 2015" },
        { label: "Mission end", value: "October 31, 2018", note: "hydrazine fuel exhausted" },
        { label: "Propulsion", value: "3 xenon ion thrusters", note: "derived from Deep Space 1" },
      ],
      links: [{ label: "NASA Dawn mission overview", url: "https://science.nasa.gov/mission/dawn/", note: "official NASA Science mission page" }],
    },
    {
      id: "lro",
      name: "Lunar Reconnaissance Orbiter",
      emoji: "🌑",
      group: "nasa",
      operator: "NASA",
      crewed: false,
      when: "2009 – present",
      status: LIVE,
      tagline: "Mapping the Moon in fine detail",
      significance:
        "Lunar Reconnaissance Orbiter has circled the Moon since 2009, longer than any other lunar orbiter in history, and its instruments have produced the most detailed maps of the lunar surface ever made. That data set underlies nearly every lunar mission that has followed, from choosing safe robotic landing spots to scouting terrain for NASA's Artemis crews. LRO also photographed all six Apollo landing sites in enough detail to make out the abandoned equipment and astronauts' footpaths, and it watched its companion probe LCROSS confirm water ice at the lunar south pole.",
      story: [
        { date: "June 18, 2009", heading: "Launch and lunar orbit", body: "LRO launched from Cape Canaveral atop an Atlas V rocket together with the LCROSS impactor probe, entering orbit around the Moon five days later on June 23, 2009." },
        { heading: "Mapping the Moon", body: "Settled into a near-polar orbit only about 50 kilometers up, LRO's seven instruments, including its LROC cameras and LOLA laser altimeter, built the most detailed topographic and image map of the Moon ever assembled, with some images resolving features down to about half a meter." },
        { date: "October 9, 2009", heading: "LCROSS finds water ice", body: "LRO looked on as the spent rocket stage that had carried it, guided in by the LCROSS spacecraft, deliberately crashed into the permanently shadowed floor of Cabeus crater near the lunar south pole. The debris plume it threw up contained water vapor and ice grains, confirming that the Moon's polar cold traps hold frozen water." },
        { heading: "Revisiting Apollo", body: "LROC's narrow angle cameras photographed all six Apollo landing sites clearly enough to pick out the abandoned descent stages, science instruments, and the faint trails worn into the dust by the astronauts' boots." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "Longest continuously operating lunar orbiter in history, still returning data after more than fifteen years",
          "Produced the highest-resolution global maps and elevation models of the Moon made to date",
          "First orbital images sharp enough to make out the Apollo landers and astronaut footpaths",
        ],
      },
      challenges: {
        heading: "Stretching the fuel budget",
        items: [
          "LRO's original one-year mapping mission carried limited fuel for staying in its tight, 50-kilometer circular orbit. In December 2011 engineers shifted it into an elongated orbit that needed far less station-keeping, cutting annual fuel use roughly thirtyfold and allowing the mission to continue for years afterward as an open-ended science mission.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Its maps, elevation models, and hazard data are still used to plan landing sites for NASA's Artemis crewed missions and commercial robotic lunar deliveries.",
          "Remains the benchmark data set for lunar science and exploration planning more than fifteen years after launch.",
        ],
      },
      stats: [
        { label: "Launch", value: "June 18, 2009", note: "Atlas V rocket, Cape Canaveral" },
        { label: "Lunar orbit insertion", value: "June 23, 2009" },
        { label: "Instruments", value: "7 science instruments" },
        { label: "Best image resolution", value: "~50 cm per pixel" },
        { label: "Current orbit", value: "~30 x 180 km", note: "elliptical, adopted Dec 2011 to save fuel" },
      ],
      links: [{ label: "LRO mission overview", url: "https://science.nasa.gov/mission/lro/", note: "NASA Science" }],
    },
    {
      id: "kepler",
      name: "Kepler",
      emoji: "🔭",
      group: "nasa",
      operator: "NASA",
      crewed: false,
      when: "2009–2018",
      status: DONE,
      tagline: "Discovered thousands of exoplanets",
      significance:
        "Kepler was NASA's first mission built specifically to find Earth-size planets orbiting other stars. By staring unblinking at one patch of sky for years and watching for the tiny, regular brightness dips caused by planets crossing in front of their stars, it turned exoplanets from rare curiosities into an expected feature of nearly every star system. Its data showed that the Milky Way holds more planets than stars and delivered the first confirmed Earth-size worlds found orbiting in their stars' habitable zones.",
      story: [
        { date: "March 7, 2009", heading: "Launch and the stare", body: "Kepler launched on a Delta II rocket from Cape Canaveral and settled into a Sun-orbiting path that trails Earth, free of the day-night cycle that would interrupt observations from orbit around Earth itself. It then fixed its 0.95-metre mirror on roughly 150,000 stars in the constellations Cygnus and Lyra, measuring their brightness every 30 minutes for years to catch the faint dimming of a planet passing in front of its star." },
        { heading: "Reaction wheels fail", body: "Kepler held its precise aim using spinning reaction wheels. One failed in July 2012 and a second in May 2013, leaving the spacecraft unable to hold the steady pointing its prime mission required and effectively ending the original survey." },
        { date: "2014", heading: "A second life as K2", body: "Engineers found a way to keep Kepler working by balancing it against the gentle push of sunlight, using its two remaining wheels and thrusters for fine control. This reborn K2 mission pointed at new patches of sky along the ecliptic every few months, adding thousands more candidate planets and other discoveries to Kepler's haul." },
        { date: "October 30, 2018", heading: "Running out of fuel", body: "NASA announced that Kepler had exhausted the fuel needed for further science and retired it in a safe orbit away from Earth. It left behind a catalogue of more than 2,600 confirmed exoplanets and an archive still being mined for new finds." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First mission designed specifically to find Earth-size planets in the habitable zones of other stars",
          "Found the first confirmed Earth-size planet in a star's habitable zone, Kepler-186f, in 2014",
          "Showed that planets outnumber stars in the Milky Way, and that small rocky planets are common",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Loss of two reaction wheels in 2012 and 2013 stripped Kepler of the precise pointing its original survey depended on",
          "Rather than retire the spacecraft, engineers devised the K2 mission, using sunlight pressure to help stabilise it so observations could continue in a different form for another four years",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Established the transit method as the workhorse technique of exoplanet science and reshaped ideas about how common planets are",
          "Its public data archive continues to yield new planet discoveries years after the spacecraft itself was retired",
          "Directly paved the way for NASA's Transiting Exoplanet Survey Satellite (TESS), which extended the planet search to the whole sky",
        ],
      },
      stats: [
        { label: "Launched", value: "March 7, 2009", note: "Delta II rocket, Cape Canaveral" },
        { label: "Mission end", value: "October 30, 2018", note: "retired after running out of fuel" },
        { label: "Confirmed exoplanets", value: "2,600+", note: "from Kepler and K2 data" },
        { label: "Stars monitored", value: "~150,000", note: "prime mission field in Cygnus/Lyra" },
      ],
      links: [{ label: "NASA — Kepler / K2", url: "https://science.nasa.gov/mission/kepler/", note: "official NASA mission page" }],
    },
    {
      id: "sts-135",
      name: "STS-135 (Atlantis)",
      emoji: "🚀",
      group: "nasa",
      operator: "NASA",
      crewed: true,
      when: "Jul 2011",
      status: DONE,
      tagline: "Final flight of the Space Shuttle program",
      significance:
        "STS-135 was the 135th and final flight of NASA's Space Shuttle program, closing out three decades of orbiter missions that began with STS-1 in 1981. Flown by Atlantis with a stripped-down crew of four, its main job was practical rather than ceremonial: stock the International Space Station with a large supply of food, spares, and equipment before the shuttle fleet retired and NASA's cargo lift capability to the station became uncertain. Its landing on July 21, 2011 brought the shuttle era to a close and left Atlantis as the last orbiter ever to fly.",
      story: [
        { date: "July 8, 2011", heading: "Final liftoff", body: "Atlantis lifted off from Launch Pad 39A at Kennedy Space Center at 11:29am EDT, carrying Commander Chris Ferguson, Pilot Doug Hurley, and Mission Specialists Sandra Magnus and Rex Walheim on the shuttle program's last trip to orbit." },
        { heading: "A deliberately small crew", body: "With no other orbiter ready to fly a rescue mission if Atlantis were damaged, NASA trimmed the crew to just four — the smallest shuttle complement since STS-6 in 1983 — so that, in an emergency, the astronauts could come home a few at a time on Soyuz seats instead of needing a full shuttle rescue flight." },
        { heading: "One last resupply run", body: "Docked with the International Space Station for over a week, the crew unloaded the Raffaello logistics module, packed with food, spare parts, and equipment meant to keep the station stocked for a year or more while NASA waited for new commercial cargo ships to come online." },
        { date: "July 21, 2011", heading: "Wheels stop", body: "Atlantis touched down on Runway 15 at Kennedy Space Center at 5:57am EDT, closing out the 30-year Space Shuttle program after 135 missions and marking the 33rd and final flight of Atlantis itself." },
      ],
      firsts: {
        heading: "Records",
        items: [
          "135th and final mission of the Space Shuttle program, which began with STS-1 in 1981",
          "33rd and final flight of orbiter Atlantis",
          "Smallest shuttle crew since 1983, at four astronauts",
        ],
      },
      challenges: {
        heading: "No safety net",
        items: [
          "Because STS-135 was the final scheduled flight, no backup orbiter stood ready to launch a rescue mission if Atlantis were damaged on ascent. Mission planners answered this by flying a bare crew of four and treating the space station itself as a safe haven, with a plan to bring the astronauts home in stages on Soyuz seats if Atlantis could not fly again.",
          "The flight almost did not happen at all. It began as hardware assembled for STS-335, a shuttle rescue mission that ultimately was not needed, and only became an official flight after Congress authorized it in the NASA Authorization Act of October 2010, with funding confirmed later.",
        ],
      },
      legacy: {
        heading: "After the shuttle",
        items: [
          "Pilot Doug Hurley went on to command SpaceX's Demo-2 flight in 2020, the first crewed launch from U.S. soil since STS-135 — making him the only astronaut to fly both the shuttle's final mission and the first commercial crew mission that followed it.",
          "Atlantis is now on permanent display at the Kennedy Space Center Visitor Complex in Florida.",
        ],
      },
      stats: [
        { label: "Launch", value: "July 8, 2011", note: "11:29am EDT, Pad 39A, Kennedy Space Center" },
        { label: "Landing", value: "July 21, 2011", note: "5:57am EDT, Kennedy Space Center" },
        { label: "Mission duration", value: "12 days, 18 hr, 28 min" },
        { label: "Crew size", value: "4", note: "smallest since STS-6 in 1983" },
        { label: "Shuttle program missions", value: "135", note: "STS-135 was the last" },
        { label: "Atlantis flights", value: "33", note: "STS-135 was its last" },
      ],
      crew: [
        { name: "Chris Ferguson", role: "Commander" },
        { name: "Doug Hurley", role: "Pilot" },
        { name: "Sandra Magnus", role: "Mission Specialist" },
        { name: "Rex Walheim", role: "Mission Specialist" },
      ],
      links: [{ label: "NASA: STS-135 Mission", url: "https://www.nasa.gov/mission/sts-135/" }],
    },
    {
      id: "grail",
      name: "GRAIL",
      emoji: "🌑",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "Sep 2011 – 2012",
      status: DONE,
      tagline: "Mapped the Moon's gravity with twin probes",
      significance:
        "GRAIL sent two identical NASA spacecraft into tandem lunar orbit to measure the Moon's gravity field with far greater precision than any earlier mission. By tracking tiny changes in the distance between the twin probes as they passed over regions of stronger and weaker gravity, the mission produced the most detailed gravity map of any body in the solar system at the time, exposing hidden structure inside the Moon's crust and interior.",
      story: [
        { date: "September 10, 2011", heading: "Twin probes launch", body: "GRAIL-A and GRAIL-B lifted off together from Cape Canaveral on a Delta II Heavy rocket and were sent on a long, fuel-efficient looping path to the Moon rather than a direct multi-day transfer." },
        { date: "Dec 31, 2011 – Jan 1, 2012", heading: "Arrival, one day apart", body: "The two spacecraft entered lunar orbit on consecutive days, then were renamed Ebb and Flow after a national student naming contest won by fourth-graders at Emily Dickinson Elementary School in Bozeman, Montana." },
        { heading: "Mapping gravity in formation", body: "Flying nose-to-tail around the Moon, the twins used the same precision microwave-ranging technique as the Earth-orbiting GRACE mission, measuring minute changes in the distance between them to chart variations in lunar gravity in unprecedented detail." },
        { date: "December 17, 2012", heading: "A deliberate ending", body: "With propellant nearly exhausted, both spacecraft were flown deliberately into a mountain near the Moon's north pole. The impact site was named “Sally Ride,” honoring the astronaut who had led the mission's MoonKAM student outreach program and died a few months earlier." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "Produced the highest-resolution gravity map of any body in the solar system at the time",
          "Principal investigator Maria Zuber of MIT became the first woman to lead a NASA planetary spacecraft mission",
          "Extended mission lowered the spacecraft to a far tighter orbit than the primary mission's 55-kilometre altitude, skimming close to the surface for finer detail",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Producing a high-resolution gravity map meant flying the twins in an extremely low, tightly controlled formation, which left little room for navigation error throughout the mission.",
          "As propellant ran low at the end of the extended mission, controllers chose a deliberate, controlled impact over an uncontrolled crash, steering the spacecraft away from historic sites such as the Apollo landing zones.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Showed that the Moon's crust is more fractured and porous than previously thought, reshaping models of its early bombardment history.",
          "Detected giant buried dikes, long straight gravity anomalies interpreted as ancient magma-filled cracks from a time when the Moon's interior was cooling and contracting.",
          "The gravity map remains a reference dataset for planning later lunar missions, including landing-site safety analysis.",
        ],
      },
      stats: [
        { label: "Launch", value: "September 10, 2011", note: "Delta II Heavy, Cape Canaveral" },
        { label: "Spacecraft", value: "2", note: "GRAIL-A and GRAIL-B, renamed Ebb and Flow" },
        { label: "Primary orbit altitude", value: "~55 km" },
        { label: "Mission end", value: "December 17, 2012", note: "Deliberate impact near the lunar north pole" },
        { label: "Principal investigator", value: "Maria Zuber, MIT" },
      ],
      links: [{ label: "GRAIL (Ebb and Flow) — NASA Science", url: "https://science.nasa.gov/mission/grail/", note: "Official NASA mission overview" }],
    },
    {
      id: "juno",
      name: "Juno",
      emoji: "🪐",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "Aug 2011 – present",
      status: LIVE,
      tagline: "Polar orbiter peering beneath Jupiter's clouds",
      significance:
        "Juno is NASA's mission to look beneath Jupiter's dense cloud tops and map what lies inside the solar system's largest planet: its core, its deep atmosphere, and its enormous magnetic field. Flying a highly elliptical polar orbit that dips inside the planet's radiation belts on every pass, it produced the first detailed picture of Jupiter's interior and reshaped ideas about how gas giants form. The mission is part of NASA's New Frontiers program and takes its name from the Roman goddess who could see through the clouds her husband Jupiter drew around himself to hide his mischief.",
      story: [
        { date: "August 5, 2011", heading: "Launch and cruise", body: "Juno launched from Cape Canaveral atop an Atlas V rocket and spent nearly five years reaching Jupiter, including an Earth flyby in October 2013 that used the planet's gravity to bend and speed up its trajectory." },
        { date: "July 4, 2016", heading: "Arrival at Jupiter", body: "A main-engine burn placed Juno into a polar orbit around Jupiter, timed to arrive on the US Independence Day. The polar path, swooping close over the poles rather than the equator, was chosen to limit the spacecraft's exposure to Jupiter's harshest radiation belts." },
        { heading: "Mapping the giant within", body: "Instruments shielded inside a titanium radiation vault measured Jupiter's gravity, magnetism, and microwave emissions on each close pass, revealing a core that is larger and more diffuse than models predicted, jet streams that reach thousands of kilometers deep, and clusters of cyclones ringing each pole." },
        { heading: "Extended mission to the moons", body: "With its Jupiter science underway, NASA extended Juno's mission and added close flybys of Ganymede, Europa, and Io, giving the mission its first near looks at those moons since the Galileo spacecraft two decades earlier." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First spacecraft to orbit Jupiter from pole to pole rather than over the equator.",
          "At launch, the most distant solar-powered spacecraft ever flown, surpassing ESA's Rosetta.",
          "First close-up images of Jupiter's poles, showing tightly packed cyclones rather than the familiar banded cloud stripes seen at other latitudes.",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "In October 2016, sluggish valves in the propulsion system led engineers to cancel a planned burn that would have shortened Juno's orbit from about 53 days to 14; rather than risk the engine, the spacecraft simply stayed in its longer orbit, which stretched out the primary mission but did not stop it from meeting its science goals.",
          "Jupiter's radiation belts can damage electronics within hours, so Juno's flight computer and key systems ride inside a titanium vault that shields them on every close pass.",
          "The spacecraft dropped into protective safe mode more than once during the mission, briefly pausing science observations before ground controllers restored normal operations.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Juno's gravity and magnetic field measurements gave planetary scientists their first real constraints on what is happening inside Jupiter, feeding directly into models of how giant planets, including those found around other stars, form and evolve.",
          "Its raw camera images, released for anyone to download and process, turned amateur image processing into a genuine part of the mission's science and public outreach.",
        ],
      },
      stats: [
        { label: "Launch", value: "August 5, 2011", note: "Cape Canaveral, Atlas V 551" },
        { label: "Jupiter orbit insertion", value: "July 4, 2016" },
        { label: "Principal investigator", value: "Scott Bolton", note: "Southwest Research Institute" },
        { label: "Program", value: "NASA New Frontiers" },
        { label: "Initial orbital period", value: "about 53.5 days" },
        { label: "Power source", value: "Three solar arrays", note: "Record distance for a solar-powered spacecraft at launch" },
      ],
      links: [{ label: "NASA: Juno mission overview", url: "https://science.nasa.gov/mission/juno/" }],
    },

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

    {
      id: "maven",
      name: "MAVEN",
      emoji: "🔴",
      group: "nasa",
      operator: "NASA",
      crewed: false,
      when: "2013 – present",
      status: LIVE,
      tagline: "Studying how Mars lost its atmosphere",
      significance:
        "MAVEN (Mars Atmosphere and Volatile Evolution) was NASA's first mission built specifically to study the upper atmosphere of Mars and find out how the planet lost most of the air and water it likely had billions of years ago. By measuring how fast gas is still escaping into space today, the mission worked backward to reconstruct why a once warmer, wetter Mars became the cold, dry world seen now. It operated for more than eleven years, far past its planned one-year mission, and also relayed data from NASA's surface rovers before contact with it was unexpectedly lost.",
      story: [
        { date: "November 18, 2013", heading: "Launch and cruise to Mars", body: "MAVEN launched from Cape Canaveral on an Atlas V rocket and spent about ten months cruising to Mars, carrying eight science instruments grouped into three packages for studying particles, fields, and gas composition." },
        { date: "September 21, 2014", heading: "Arrival at Mars", body: "MAVEN fired its main engines to enter Martian orbit, becoming the first spacecraft dedicated to studying the planet's upper atmosphere. It settled into a highly elliptical orbit that let it sample the atmosphere directly on close passes while also viewing it from farther out." },
        { date: "October 19, 2014", heading: "Comet Siding Spring flyby", body: "Comet Siding Spring passed close enough to Mars that its coma washed briefly over the planet. MAVEN sheltered behind Mars during the riskiest hours of dust exposure, then measured how the comet's material temporarily disrupted the Martian ionosphere and left behind a layer of metal ions." },
        { date: "2015", heading: "Confirming atmospheric loss", body: "Using measurements of ions and gas escaping into space, the MAVEN team showed that the solar wind strips the Martian atmosphere away at a rate that, projected over billions of years, could account for most of the atmosphere Mars has lost." },
        { date: "December 6, 2025", heading: "Extended service and sudden silence", body: "Long past its one-year primary mission, MAVEN kept collecting data and relaying communications for Mars rovers for over a decade. Mission controllers lost contact with the spacecraft after it passed behind Mars, and the loss proved permanent, closing out an eleven-year mission." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First NASA mission dedicated entirely to studying the Martian upper atmosphere and its loss to space",
          "First direct evidence that solar wind stripping is a major mechanism behind Mars losing its early atmosphere",
          "First direct observations of how a passing comet's coma disturbs a planet's ionosphere, during the Siding Spring encounter",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "The October 2014 Siding Spring flyby brought fast-moving comet dust close enough to threaten the spacecraft, so controllers oriented MAVEN to use Mars itself as partial shielding during the riskiest hours.",
          "In December 2025, after passing behind Mars during a routine orbit, MAVEN failed to reestablish contact with Earth. Engineers worked the problem for weeks, but the loss proved unrecoverable and NASA declared the mission over.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Reframed the story of Mars as a planet whose climate changed dramatically because its atmosphere was slowly eroded by the solar wind, helping explain how an early Mars capable of supporting liquid water became today's thin, cold atmosphere.",
          "For much of its operating life it also served as a relay, carrying data from Curiosity and later Perseverance back to Earth alongside its own science mission.",
          "Its eleven-plus years in orbit made it one of NASA's longest-running Mars missions before an abrupt, still not fully understood signal loss ended it in December 2025.",
        ],
      },
      stats: [
        { label: "Launch", value: "Nov 18, 2013", note: "Atlas V 401, Cape Canaveral" },
        { label: "Mars orbit insertion", value: "Sept 21, 2014" },
        { label: "Primary mission", value: "~1 Earth year", note: "extended repeatedly afterward" },
        { label: "Time at Mars", value: "11+ years", note: "until loss of signal, Dec 2025" },
        { label: "Instruments", value: "8", note: "in 3 science packages" },
      ],
      links: [{ label: "MAVEN mission page", url: "https://science.nasa.gov/mission/maven/", note: "NASA Science" }],
    },
    {
      id: "osiris-rex",
      name: "OSIRIS-REx",
      emoji: "☄️",
      group: "nasa",
      operator: "NASA",
      crewed: false,
      when: "2016–2023",
      status: DONE,
      tagline: "Returned a sample of asteroid Bennu to Earth",
      significance:
        "OSIRIS-REx was NASA's first mission to collect a sample from an asteroid and carry it back to Earth. Its target, the carbon-rich near-Earth asteroid Bennu, is thought to preserve material largely unchanged since the solar system formed, so the roughly 4.5-billion-year-old rock and dust it delivered gives scientists a direct, uncontaminated look at the chemistry that may have seeded the ingredients for life on Earth.",
      story: [
        { date: "September 8, 2016", heading: "Launch and cruise to Bennu", body: "OSIRIS-REx launched from Cape Canaveral on an Atlas V rocket and spent two years crossing the inner solar system before reaching the asteroid Bennu in December 2018." },
        { heading: "Mapping a rubble pile", body: "Close-up images showed Bennu was far rockier and more boulder-strewn than telescopes had predicted, forcing the team to abandon its shortlist of easy landing sites and hunt for a small, safer patch of ground, eventually choosing a crater nicknamed Nightingale." },
        { date: "October 20, 2020", heading: "Touch-and-go sample grab", body: "The spacecraft briefly touched Bennu's surface with its robotic arm and fired a burst of nitrogen gas to kick up material, sinking unexpectedly deep into the asteroid, a sign that its surface behaves more like a loose fluid than solid rock." },
        { date: "September 24, 2023", heading: "Sample delivered to Utah", body: "After a three-year return journey, OSIRIS-REx released its sample capsule, which parachuted down in the Utah desert carrying about 121.6 grams of Bennu material, well beyond the mission's 60-gram target." },
        { heading: "New name, new target", body: "With its main job done, the spacecraft was renamed OSIRIS-APEX and sent onward to study the asteroid Apophis, arriving shortly after that asteroid's close pass by Earth in 2029." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First NASA mission to collect a sample from an asteroid and return it to Earth",
          "Largest sample ever brought back from beyond the Moon",
          "Bennu is the smallest object a spacecraft has ever orbited",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Bennu's surface turned out to be covered in boulders rather than the smooth, sandy terrain scientists expected from ground-based observations, requiring an unplanned, more careful search for a safe sample site.",
          "During sampling, the collector head sank so far into the surface that the arm nearly hit ground it was never designed to touch, revealing Bennu's regolith has almost no cohesion.",
          "Post-collection images showed a rock had wedged the sample container's flap open, letting some material drift away, so engineers skipped planned characterization steps and stowed the sample early to avoid losing more of it.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Laboratory analysis of the Bennu sample turned up amino acids, other organic compounds, and minerals formed in the presence of liquid water, direct evidence that the chemical building blocks of life can survive in primitive asteroid material.",
          "Close study of Bennu, a potentially hazardous near-Earth asteroid, refined predictions of its orbit and feeds into planetary defense planning.",
          "The spacecraft lives on as OSIRIS-APEX, reusing its instruments for a second asteroid encounter rather than ending the mission after sample return.",
        ],
      },
      stats: [
        { label: "Launch", value: "Sept 8, 2016", note: "Atlas V, Cape Canaveral" },
        { label: "Arrived at Bennu", value: "Dec 3, 2018" },
        { label: "Sample collected", value: "Oct 20, 2020", note: "Touch-and-go (TAG) maneuver" },
        { label: "Sample returned", value: "Sept 24, 2023", note: "Landed in Utah desert" },
        { label: "Sample mass", value: "121.6 g", note: "Target was 60 g" },
      ],
      links: [{ label: "NASA OSIRIS-REx mission page", url: "https://science.nasa.gov/mission/osiris-rex/", note: "Official NASA mission overview" }],
    },
    {
      id: "tess",
      name: "TESS",
      emoji: "🔭",
      group: "nasa",
      operator: "NASA",
      crewed: false,
      when: "Apr 2018 – present",
      status: LIVE,
      tagline: "All-sky hunter for nearby exoplanets",
      significance:
        "TESS is NASA's successor to the Kepler space telescope, but with an opposite strategy: instead of staring deeply at one small patch of sky, it scans nearly the entire sky for planets crossing in front of nearby, bright stars. Because those host stars are close and bright, TESS's discoveries are unusually well suited to follow-up study, including atmosphere measurements by telescopes like JWST. It has become one of the most productive exoplanet-discovery machines ever flown, turning up thousands of candidate worlds.",
      story: [
        { date: "April 18, 2018", heading: "Launch and lunar-resonant orbit", body: "TESS launched on a SpaceX Falcon 9 from Cape Canaveral and settled into an unusual highly elliptical orbit with a roughly 13.7-day period, locked in a 2:1 resonance with the Moon's orbit. The orbit keeps the spacecraft stable for years without much fuel while still allowing long, uninterrupted observing stretches." },
        { heading: "Scanning the whole sky", body: "Four wide-field cameras stare in a long strip from near a celestial pole down toward the ecliptic, watching each 'sector' of sky for about 27 days before shifting to the next. Over its two-year primary mission, from 2018 to 2020, TESS covered most of the northern and southern sky this way, looking for the tiny brightness dips caused by planets passing in front of their stars." },
        { heading: "Early planets and a habitable-zone find", body: "TESS's first confirmed discoveries, including Pi Mensae c and LHS 3844 b, arrived within months of starting science operations. In January 2020 the mission announced TOI-700 d, the first Earth-size planet found by TESS orbiting in its star's habitable zone, with a sibling planet, TOI-700 e, confirmed in the same system in 2023." },
        { heading: "Extended mission", body: "With its primary survey complete, TESS has been extended multiple times, revisiting parts of the sky to catch longer-period planets and building a growing catalogue of TESS Objects of Interest (TOIs) for follow-up by ground and space telescopes." },
      ],
      firsts: {
        heading: "Firsts and notable finds",
        items: [
          "First all-sky transiting-exoplanet survey, in contrast to Kepler's single deep-staring field of view",
          "Discovered TOI-700 d, its first Earth-size habitable-zone planet, and later a second, TOI-700 e, in the same system",
          "Wide field of view has also caught supernovae, stellar oscillations (asteroseismology), and solar system objects as a byproduct of its planet search",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Built a catalogue of planets around bright, nearby stars that is the primary feeding ground for detailed atmospheric follow-up by JWST and large ground telescopes",
          "Remains an active, extended-mission survey, still adding to its list of thousands of candidate worlds",
        ],
      },
      stats: [
        { label: "Launch date", value: "April 18, 2018" },
        { label: "Launch vehicle", value: "SpaceX Falcon 9" },
        { label: "Cameras", value: "4 wide-field cameras" },
        { label: "Orbit period", value: "~13.7 days", note: "highly elliptical, 2:1 resonance with the Moon" },
        { label: "Primary mission", value: "2 years", note: "2018–2020" },
        { label: "Confirmed exoplanets", value: "400+", note: "from thousands of TESS Objects of Interest (TOIs) identified" },
      ],
      links: [{ label: "NASA TESS mission page", url: "https://science.nasa.gov/mission/tess/", note: "Official NASA science mission overview" }],
    },
    {
      id: "parker",
      name: "Parker Solar Probe",
      emoji: "☀️",
      group: "nasa",
      operator: "NASA / JHUAPL",
      crewed: false,
      when: "Aug 2018 – present",
      status: LIVE,
      tagline: "First spacecraft to fly through the Sun's corona",
      significance:
        "Parker Solar Probe is the first spacecraft built to fly directly through the Sun's outer atmosphere, the corona, gathering data no probe had ever collected from so close to a star. Its measurements are answering decades-old questions about why the corona is far hotter than the Sun's visible surface and what accelerates the solar wind to supersonic speeds. Getting there required repeated gravity assists that have also made it, as a byproduct, the fastest object humans have ever built.",
      story: [
        { date: "Aug 12, 2018", heading: "Named for a living scientist", body: "Parker Solar Probe was the first NASA mission named after a living person, honoring astrophysicist Eugene Parker, who in 1958 first proposed the existence of the solar wind. It launched on a Delta IV Heavy rocket from Cape Canaveral on a trajectory toward the inner solar system." },
        { heading: "Venus flybys shrink the orbit", body: "Rather than fly straight at the Sun, the spacecraft uses a series of gravity-assist flybys of Venus to bleed off orbital energy, tightening its orbit with each pass and bringing it, over years, well inside the orbit of Mercury." },
        { date: "April 28, 2021", heading: "Flying through the corona", body: "During its eighth close approach, Parker Solar Probe crossed the Alfvén critical surface, the boundary that marks the edge of the Sun's corona, becoming the first spacecraft to fly through a star's atmosphere and sample its particles and magnetic field directly." },
        { date: "Dec 24, 2024", heading: "Closest approach yet", body: "On Christmas Eve 2024 the probe passed within about 6.1 million kilometers of the Sun's visible surface, its closest approach to date, reaching roughly 690,000 kilometers an hour in the process." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First spacecraft to fly through a star's corona",
          "First NASA mission named after a living person",
          "Fastest human-made object ever flown, exceeding 690,000 km/h (430,000 mph)",
          "Closest any spacecraft has approached the Sun, about 6.1 million km from its surface",
        ],
      },
      challenges: {
        heading: "Surviving the heat",
        items: [
          "The spacecraft's carbon-composite heat shield faces temperatures near 1,370°C (2,500°F) on its Sun-facing side while the instruments tucked behind it stay near room temperature, a swing the shield has to hold across only a few centimeters of material.",
          "Because the Sun blocks direct communication and light-travel delays rule out real-time control during a close approach, the spacecraft has to autonomously keep its heat shield pointed exactly at the Sun without help from ground controllers.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "First direct, in-place measurements from inside a star's atmosphere, reshaping models of coronal heating and solar-wind acceleration",
          "Data feeding into space-weather forecasting, since eruptions from the corona can disrupt satellites and power grids at Earth",
        ],
      },
      stats: [
        { label: "Launch", value: "Aug 12, 2018", note: "Delta IV Heavy, Cape Canaveral" },
        { label: "Closest approach", value: "6.1 million km", note: "from Sun's surface, Dec 2024" },
        { label: "Top speed", value: "~690,000 km/h", note: "~430,000 mph" },
        { label: "Heat shield temperature", value: "~1,370°C", note: "~2,500°F, Sun-facing side" },
      ],
      links: [
        { label: "NASA: Parker Solar Probe", url: "https://science.nasa.gov/mission/parker-solar-probe/", note: "Official NASA mission page" },
        { label: "JHU Applied Physics Laboratory", url: "https://parkersolarprobe.jhuapl.edu/", note: "Mission operations site" },
      ],
    },
    {
      id: "insight",
      name: "InSight",
      emoji: "🔴",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "2018–2022",
      status: DONE,
      tagline: "First to measure marsquakes from the surface",
      significance:
        "InSight was NASA's first mission built to study the deep interior of another planet rather than its surface or atmosphere. By placing a sensitive seismometer directly on the Martian ground, it turned Mars itself into a giant instrument, listening for marsquakes whose vibrations revealed the size and structure of the planet's core, mantle, and crust for the first time.",
      story: [
        { date: "May–November 2018", heading: "Launch and landing", body: "InSight launched on May 5, 2018 from Vandenberg Air Force Base in California, the first interplanetary mission ever launched from the U.S. West Coast. It landed on the flat plain of Elysium Planitia on November 26, 2018, using retrorockets to touch down much as the Phoenix lander had a decade earlier." },
        { date: "April 2019", heading: "First marsquake detected", body: "After its French-built SEIS seismometer was carefully placed on the ground by InSight's robotic arm and shielded from wind and temperature swings, it recorded its first likely marsquake in April 2019. Over the following years SEIS would go on to detect more than 1,300 seismic events, including large quakes and vibrations from meteoroid impacts." },
        { date: "2019–2021", heading: "The mole that couldn't dig", body: "InSight also carried a German-built heat probe nicknamed “the mole,” designed to hammer itself five meters into the soil to measure heat flowing from Mars' interior. Unexpectedly cohesive, clumping soil at the landing site denied it the friction it needed to burrow, and after repeated rescue attempts using the robotic arm, the team declared the instrument's goal unachievable and ended efforts in January 2021." },
        { heading: "Mapping Mars from the inside", body: "By analyzing how seismic waves traveled through and around the planet, scientists used InSight's data to measure the size of Mars' core for the first time, finding it to be larger and more liquid than expected, and to map the thickness of the crust and layering of the mantle beneath the landing site." },
        { date: "December 2022", heading: "Mission's end", body: "With no way to clean its solar panels, InSight's power output slowly declined as Martian dust settled on them over the mission's four years on the surface. NASA received its last transmission on December 15, 2022, and declared the mission over on December 21, 2022, after two consecutive attempts to contact the lander went unanswered." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First mission to directly measure seismic activity (marsquakes) on another planet",
          "First direct measurement of the size and liquid state of Mars' core",
          "Carried the MarCO twin CubeSats, the first interplanetary CubeSats, which relayed live landing telemetry back to Earth before flying on past Mars",
          "First launch of an interplanetary mission from the U.S. West Coast",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "The HP3 heat-flow probe, or “mole,” repeatedly failed to penetrate the soil because the ground lacked the friction it was designed to dig against; engineers tried pressing on it with the scoop of the robotic arm for many months before giving up on its burrowing goal in 2021, though the instrument's surface sensors still returned useful data",
          "Dust gradually coated InSight's solar panels over its extended mission, steadily cutting available power; the team used the robotic arm to trickle sand near a panel so wind would blow dust off it, a trick that bought extra operating time before power finally ran too low to continue",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Gave scientists the first direct evidence for the size, density, and liquid nature of Mars' core, reshaping models of how the planet formed and cooled",
          "Showed that Mars is seismically active, though far less so than Earth, and demonstrated that planetary seismology can work even with a single seismometer on a single site",
          "Its interior models are now a baseline reference for comparing rocky planets and moons across the solar system",
        ],
      },
      stats: [
        { label: "Launch", value: "May 5, 2018", note: "Vandenberg Air Force Base, California" },
        { label: "Landing", value: "Nov 26, 2018", note: "Elysium Planitia, Mars" },
        { label: "Marsquakes detected", value: "1,300+" },
        { label: "Mission end", value: "Dec 21, 2022", note: "declared over after loss of power" },
        { label: "Program", value: "NASA Discovery Program" },
      ],
      links: [{ label: "NASA InSight Mission", url: "https://mars.nasa.gov/insight/", note: "Official NASA/JPL mission site" }],
    },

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

    {
      id: "lucy",
      name: "Lucy",
      emoji: "🪨",
      group: "nasa",
      operator: "NASA",
      crewed: false,
      when: "Oct 2021 – present",
      status: LIVE,
      tagline: "Touring Jupiter's Trojan asteroids",
      significance:
        "Lucy is NASA's first mission to explore the Jupiter Trojan asteroids, two swarms of small bodies that share Jupiter's orbit without ever approaching the planet, clustered far ahead of and behind it. Because the Trojans are thought to be leftover, largely unaltered material from the era when the outer planets formed, scientists see them as a kind of fossil record of the early solar system. Over a planned twelve-year journey the spacecraft is set to fly past more asteroids, up close, than any single mission before it.",
      story: [
        { date: "October 16, 2021", heading: "Launch and a namesake", body: "Lucy lifted off from Cape Canaveral on an Atlas V rocket, beginning a looping, decade-long tour of the inner and outer solar system. The spacecraft is named after the 3.2-million-year-old Australopithecus afarensis fossil “Lucy,” itself named after the Beatles song “Lucy in the Sky with Diamonds” after being unearthed in 1974; a plaque on the spacecraft carries lyrics from that song along with quotes chosen as a message to the future." },
        { date: "2021–2022", heading: "An unlatched solar array", body: "Shortly after launch, one of Lucy's two large circular solar arrays failed to fully latch open. Engineers spent months commanding its own deployment motor to tug the array further out; it never fully clicked into place, but tests showed it was stable enough to fly, and the mission proceeded on schedule." },
        { date: "November 1, 2023", heading: "A bonus moon at Dinkinesh", body: "Lucy's first flyby target was the small main-belt asteroid Dinkinesh, added mainly as an engineering test of the spacecraft's tracking system. Close-up images revealed a surprise: Dinkinesh has a small satellite, later named Selam, and follow-up pictures showed the moon itself is a contact binary, two smaller lobes touching one another." },
        { date: "April 20, 2025", heading: "Rehearsal at Donaldjohanson", body: "A second main-belt flyby target, asteroid Donaldjohanson, is named for the paleoanthropologist who discovered the Lucy fossil. The close pass served as a dress rehearsal for the spacecraft's instruments ahead of the main event: the Trojan encounters." },
        { date: "2027–2033", heading: "Trojans still to come", body: "Lucy is now heading toward its primary targets, the Jupiter Trojans, with flybys of Eurybates and Polymele planned for 2027, Leucus and Orus in 2028, and a finale at the binary pair Patroclus and Menoetius in 2033." },
      ],
      firsts: {
        heading: "Firsts and notable finds",
        items: [
          "First spacecraft mission to explore the Jupiter Trojan asteroids",
          "Discovered that Dinkinesh's small moon Selam is itself a contact binary, two lobes touching, an unexpected structure for such a tiny satellite",
          "On course to fly past more individual asteroids than any previous single spacecraft mission",
        ],
      },
      stats: [
        { label: "Launch", value: "Oct 16, 2021", note: "Atlas V rocket, Cape Canaveral" },
        { label: "Principal investigator", value: "Hal Levison", note: "Southwest Research Institute" },
        { label: "Prime mission", value: "2021–2033", note: "about 12 years" },
        { label: "Program", value: "NASA Discovery Program" },
      ],
      links: [{ label: "NASA: Lucy mission overview", url: "https://science.nasa.gov/mission/lucy/", note: "Official mission page" }],
    },
    {
      id: "dart",
      name: "DART",
      emoji: "🎯",
      group: "nasa",
      operator: "NASA / JHUAPL",
      crewed: false,
      when: "2021–22",
      status: DONE,
      tagline: "First test of deflecting an asteroid by impact",
      significance:
        "DART was NASA's first full-scale test of whether deliberately crashing a spacecraft into an asteroid could measurably change its orbit, proving out kinetic impact as a real planetary defense technique rather than just a theory. Its target, the small asteroid moonlet Dimorphos, became the first celestial object whose motion humans have intentionally and measurably altered.",
      story: [
        { date: "November 24, 2021", heading: "Launch toward Didymos", body: "DART launched from Vandenberg Space Force Base in California on a SpaceX Falcon 9, beginning a roughly ten-month cruise toward the Didymos–Dimorphos binary asteroid system. Neither asteroid posed any threat to Earth; they were chosen simply as a convenient, well-characterized test target." },
        { date: "September 26, 2022", heading: "Impact", body: "Guiding itself in its final hours with its own onboard camera and an autonomous navigation system called SMART Nav, the roughly 600-kilogram spacecraft deliberately struck Dimorphos, the smaller of the two asteroids, at about 6.6 kilometers per second. A shoebox-sized Italian companion craft, LICIACube, released from DART days earlier, flew past minutes afterward and photographed the impact plume." },
        { heading: "Deflection confirmed", body: "Over the following weeks, ground-based telescopes tracked how the combined brightness of the Didymos system varied as Dimorphos orbited its companion, showing that the impact had shortened Dimorphos's orbital period by about 32 minutes, far beyond the minimum change mission planners had set as the threshold for success." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First spacecraft to deliberately and measurably change the orbit of a celestial body",
          "First full-scale demonstration of the kinetic-impactor method for planetary defense",
          "First mission accompanied by a small companion cubesat (LICIACube) built specifically to photograph the spacecraft's own impact",
        ],
      },
      challenges: {
        heading: "A one-shot, self-guided impact",
        items: [
          "Didymos and Dimorphos could not be visually separated by DART's own camera until roughly an hour before impact, so the SMART Nav system had to identify Dimorphos and steer the spacecraft into it with no chance for ground controllers, more than 30 light-seconds away, to intervene or correct course.",
          "Because the outcome depended on a single irreversible collision, mission success rested entirely on the autonomous targeting software working correctly on the first and only attempt, which it did.",
        ],
      },
      legacy: {
        heading: "What DART left behind",
        items: [
          "Demonstrated that kinetic impact is a workable, already-available option for deflecting a hazardous asteroid, given enough advance warning.",
          "ESA's Hera mission, launched in October 2024, is traveling to the Didymos system to survey the impact site up close and refine the deflection measurements DART produced.",
        ],
      },
      stats: [
        { label: "Launch date", value: "November 24, 2021" },
        { label: "Impact date", value: "September 26, 2022" },
        { label: "Impact speed", value: "~6.6 km/s", note: "about 22,500 km/h" },
        { label: "Spacecraft mass", value: "~600 kg", note: "at impact" },
        { label: "Distance from Earth at impact", value: "~11 million km" },
        { label: "Orbital period change", value: "−32 minutes", note: "Dimorphos's orbit around Didymos" },
      ],
      links: [{ label: "NASA: DART mission", url: "https://science.nasa.gov/mission/dart/", note: "Official NASA mission page" }],
    },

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

    {
      id: "artemis-1",
      name: "Artemis I",
      emoji: "🌙",
      group: "nasa",
      operator: "NASA",
      crewed: false,
      when: "Nov–Dec 2022",
      status: DONE,
      tagline: "Uncrewed first flight of SLS + Orion around the Moon",
      significance:
        "Artemis I was the uncrewed shakedown flight for NASA's next generation of deep-space hardware, the Space Launch System rocket and the Orion spacecraft, sent around the Moon and back to prove the systems before astronauts climbed aboard. It was the first flight of a human-rated spacecraft beyond low Earth orbit since the Apollo program ended in 1972, and its successful three-and-a-half-week mission cleared the way for a crewed lunar flyby on Artemis II.",
      story: [
        { date: "Aug–Nov 2022", heading: "Delays on the pad", body: "Two launch attempts in late August and early September 2022 were scrubbed, first by a faulty engine-temperature sensor and then by a liquid hydrogen leak. The stacked rocket then had to ride out Hurricane Ian and Hurricane Nicole on the launch pad before a clear window finally opened." },
        { date: "November 16, 2022", heading: "Liftoff", body: "At 1:47 a.m. EST, SLS lifted off from Kennedy Space Center's Launch Complex 39B, sending the uncrewed Orion capsule toward the Moon on the rocket's maiden flight." },
        { heading: "Around the Moon", body: "Orion made two close lunar flybys, passing about 80 miles above the surface, and spent roughly a week in a distant retrograde orbit around the Moon. At its farthest point the spacecraft was about 268,563 miles from Earth, farther than any spacecraft built to carry humans had ever traveled." },
        { date: "December 11, 2022", heading: "Splashdown", body: "After twenty-five and a half days, Orion reentered Earth's atmosphere on a two-stage ‘skip’ trajectory meant to ease the loads on its heat shield, then splashed down under parachutes in the Pacific Ocean, where a US Navy ship recovered the capsule." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First integrated flight of the SLS rocket and Orion spacecraft",
          "Farthest a spacecraft built to carry humans has ever traveled from Earth, surpassing the distance record set by Apollo 13",
          "Longest single flight of an Orion capsule, testing its systems through 25.5 days in the deep-space radiation and thermal environment",
        ],
      },
      challenges: {
        heading: "Problems along the way",
        items: [
          "Repeated launch scrubs, from a faulty engine sensor to hydrogen fuel leaks, pushed the launch back nearly three months",
          "Hurricanes Ian and Nicole forced the rocket to weather severe conditions on the open pad; inspectors found only minor damage and cleared it to fly",
          "After splashdown, engineers found Orion's heat shield had lost charred material in more than a hundred places, more than predicted. The cause, gas pressure building up inside the shield's Avcoat material during the skip reentry, took nearly two years to fully diagnose and delayed the crewed Artemis II launch",
        ],
      },
      legacy: {
        heading: "Why it mattered",
        items: [
          "Proved the SLS and Orion combination could safely fly a lunar mission, the required step before putting astronauts aboard",
          "The heat shield investigation reshaped reentry planning for the Artemis missions that followed",
        ],
      },
      stats: [
        { label: "Launch", value: "Nov 16, 2022", note: "1:47 a.m. EST, LC-39B" },
        { label: "Splashdown", value: "Dec 11, 2022", note: "Pacific Ocean" },
        { label: "Mission duration", value: "25 days, 11 hrs" },
        { label: "Farthest distance from Earth", value: "268,563 mi", note: "about 432,000 km" },
        { label: "Closest lunar approach", value: "about 80 mi", note: "about 130 km" },
      ],
      links: [{ label: "NASA: Artemis I", url: "https://www.nasa.gov/mission/artemis-i/", note: "Official mission overview" }],
    },
    {
      id: "psyche",
      name: "Psyche",
      emoji: "🪨",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "2023 – en route",
      status: LIVE,
      tagline: "En route to a giant metal asteroid",
      significance:
        "Psyche is a NASA mission to explore 16 Psyche, a large metal-rich asteroid in the main asteroid belt that scientists believe may be the exposed nickel-iron core of an early planetesimal, stripped of its rocky mantle by ancient collisions. It is the first mission built to study a world made mostly of metal rather than rock or ice, offering a possible stand-in for examining a planetary core -- like Earth's -- that could never otherwise be reached. The spacecraft also carries Deep Space Optical Communications (DSOC), a laser-communication technology demonstration testing a system expected to give future deep-space missions far higher data rates than traditional radio links.",
      story: [
        { date: "October 13, 2023", heading: "A delayed launch", body: "Psyche was originally set to launch in 2022, but NASA postponed it after finding the spacecraft's flight software testing was badly behind schedule, an unusual late-stage stand-down. The spacecraft finally lifted off on a SpaceX Falcon Heavy from Kennedy Space Center." },
        { date: "November 2023", heading: "Laser comm first light", body: "Weeks after launch, the piggybacked DSOC experiment beamed its first laser-encoded signal back to Earth, testing high-bandwidth optical communication far beyond the Moon for the first time. Over the following months it returned data across record distances at rates many times faster than a comparable radio system." },
        { heading: "A long, quiet cruise", body: "Powered by solar-electric ion thrusters, Psyche is spiraling outward on a low-thrust trajectory that includes a Mars gravity-assist flyby in 2026 to bend its path toward the asteroid belt. Arrival at 16 Psyche is planned for 2029, when the spacecraft will settle into a series of closer and closer orbits to map the asteroid's shape, composition, and magnetic field." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First mission to study a metal-rich asteroid up close, rather than one made of rock or ice.",
          "First deep-space use of laser-based communication (DSOC), demonstrating data rates well beyond what radio achieves at planetary distances.",
        ],
      },
      challenges: {
        heading: "Setbacks along the way",
        items: [
          "The mission's biggest scare came before launch: in mid-2022 engineers realized flight-software testing was running so far behind that the planned launch window had to be scrubbed entirely, pushing the mission to 2023.",
          "In 2024, ground controllers noticed the spacecraft's ion thrusters were not firing at full strength; the team traced the problem to sticking valves in the propellant line and restored normal propulsion by rerouting the xenon flow.",
        ],
      },
      legacy: {
        heading: "Why it matters",
        items: [
          "Because 16 Psyche may be the exposed core of an early planetesimal, the mission offers an indirect look at the kind of metallic core buried deep inside Earth and the other rocky planets.",
          "DSOC's success is informing the communication systems being planned for future robotic and crewed deep-space missions.",
        ],
      },
      stats: [
        { label: "Launch date", value: "October 13, 2023", note: "Kennedy Space Center, Falcon Heavy" },
        { label: "Target", value: "Asteroid 16 Psyche", note: "about 220 km (140 mi) across" },
        { label: "Arrival", value: "2029", note: "via a 2026 Mars gravity assist" },
        { label: "Principal investigator", value: "Lindy Elkins-Tanton", note: "Arizona State University" },
      ],
      links: [{ label: "NASA Psyche mission", url: "https://science.nasa.gov/mission/psyche/", note: "official NASA mission page" }],
    },
    {
      id: "europa-clipper",
      name: "Europa Clipper",
      emoji: "🪐",
      group: "nasa",
      operator: "NASA / JPL",
      crewed: false,
      when: "2024 – en route",
      status: LIVE,
      tagline: "Headed to Jupiter's ocean moon Europa",
      significance:
        "Europa Clipper is NASA's mission to find out whether Jupiter's ice-covered moon Europa could support life. It doesn't search for life directly, but instead investigates whether the deep, salty ocean believed to lie beneath Europa's frozen crust has the water, chemistry, and energy needed for habitability. Europa's ocean is thought to hold roughly twice as much water as all of Earth's oceans combined, making it one of the most promising places in the solar system to look for the conditions life needs. Clipper is the largest spacecraft NASA has ever built for a planetary mission, and its findings will help decide whether a future mission should try to land on or drill into an icy moon.",
      story: [
        { date: "October 14, 2024", heading: "Launch on Falcon Heavy", body: "Europa Clipper launched from Kennedy Space Center on a SpaceX Falcon Heavy rocket, a few days later than planned after Hurricane Milton forced a delay. With solar arrays spanning about 30 metres (100 feet) tip to tip, it is the largest spacecraft NASA has ever built for a planetary mission." },
        { heading: "A long, looping journey", body: "Rather than fly straight to Jupiter, the spacecraft uses gravity-assist flybys of Mars in 2025 and Earth in 2026 to build up speed, covering roughly 2.9 billion kilometres (1.8 billion miles) before reaching Jupiter in April 2030." },
        { heading: "Dozens of close passes", body: "Once in orbit around Jupiter, Clipper will not orbit Europa itself, since the radiation near the moon is too intense for a long-lived orbiter. Instead it will loop around Jupiter and make roughly 49 close flybys of Europa, using cameras, ice-penetrating radar, a magnetometer, and spectrometers to map the ice shell and hunt for signs of the ocean below." },
        { heading: "A message riding along", body: "Bolted to the spacecraft is a metal plate carrying a poem written for the mission by U.S. Poet Laureate Ada Limón, “In Praise of Mystery: A Poem for Europa,” along with a microchip stencilled with millions of names submitted by the public — a small echo of the Golden Records the Voyager probes carried decades earlier." },
      ],
      firsts: {
        heading: "Firsts &amp; records",
        items: [
          "Largest spacecraft NASA has ever built for a planetary science mission",
          "First mission designed specifically to assess whether Europa's subsurface ocean could be habitable",
          "Carries the most names ever flown on a single spacecraft plate, stencilled onto a microchip alongside a poem written for the mission",
        ],
      },
      challenges: {
        heading: "Risks along the way",
        items: [
          "A tropical storm, Hurricane Milton, forced launch to slip from its original early-October target to October 14, 2024.",
          "In mid-2024 engineers discovered that transistors used throughout the spacecraft might be more vulnerable to Jupiter's intense radiation belts than expected. Months of testing showed the parts would hold up for the mission's planned flybys, and launch went ahead on schedule.",
        ],
      },
      stats: [
        { label: "Launch date", value: "October 14, 2024", note: "Falcon Heavy, Kennedy Space Center" },
        { label: "Arrival at Jupiter", value: "April 2030 (expected)" },
        { label: "Planned Europa flybys", value: "~49" },
        { label: "Solar array span", value: "~30.5 m (100 ft)", note: "tip to tip" },
        { label: "Total trajectory distance", value: "~2.9 billion km (1.8 billion miles)" },
      ],
      links: [{ label: "NASA: Europa Clipper", url: "https://europa.nasa.gov/", note: "Official mission site" }],
    },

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

    {
      id: "luna-2",
      name: "Luna 2",
      emoji: "🌑",
      group: "intl",
      operator: "Soviet space program",
      crewed: false,
      when: "Sep 1959",
      status: DONE,
      tagline: "First human-made object to reach the Moon",
      significance:
        "Luna 2 was the first human-made object to make contact with another world, striking the Moon on September 13, 1959, less than three years after Sputnik had opened the Space Age. Its success settled a question nobody had proven by trial before: that a spacecraft launched from Earth could actually hit a target some 384,000 kilometres away. The probe's brief measurements in its final hours also gave scientists their first direct look at the Moon's magnetic environment, finding none of the field or radiation belts that surround Earth.",
      story: [
        { date: "September 12, 1959", heading: "A second attempt", body: "Luna 2 launched from the Baikonur Cosmodrome on a Luna 8K72 rocket, eight months after its sister craft Luna 1 had sailed past the Moon without hitting it. This time the trajectory was tuned for a direct hit rather than a flyby." },
        { date: "September 13, 1959", heading: "First contact with another world", body: "After roughly a day and a half in flight, Luna 2 struck the lunar surface east of Mare Imbrium, near the craters Archimedes, Aristillus and Autolycus, becoming the first human-made object to reach another celestial body. Its radio signal cut off the instant of impact, confirming the hit." },
        { heading: "Reading the Moon's environment", body: "In its final approach the probe's instruments found no trace of a lunar magnetic field or of radiation belts like the ones circling Earth, an early and telling clue that the Moon is a very different kind of place from home." },
        { heading: "Pennants for the Kremlin", body: "Luna 2 carried two small metal spheres packed with pentagon-shaped titanium pennants stamped with the Soviet coat of arms, built to scatter across the impact site as physical proof the Soviets had gotten there. Days later, Premier Nikita Khrushchev handed a replica pennant to President Eisenhower during a visit to Washington, turning a scientific first into a pointed Cold War gesture." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First human-made object to reach the surface of another celestial body",
          "First close-up measurements of the Moon's magnetic and radiation environment",
          "First human-made objects, the scattered Soviet pennants, deposited on the Moon",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved a lunar impact was achievable, clearing the way for the later Luna, Ranger and Surveyor missions and eventually Apollo.",
          "The gifted pennant, now held by the Eisenhower Presidential Library, remains a small physical relic of the early space race.",
        ],
      },
      stats: [
        { label: "Launch", value: "September 12, 1959" },
        { label: "Lunar impact", value: "September 13, 1959", note: "21:02 UTC; September 14 by Moscow time" },
        { label: "Mass", value: "390.2 kg" },
        { label: "Impact site", value: "Near Archimedes, Aristillus & Autolycus craters", note: "east of Mare Imbrium" },
        { label: "Launch vehicle", value: "Luna 8K72" },
      ],
      links: [
        { label: "NASA Solar System Exploration: Luna 2", url: "https://solarsystem.nasa.gov/missions/luna-02/in-depth/", note: "Mission overview and facts" },
        { label: "NASA NSSDCA catalog entry", url: "https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1959-014A", note: "Spacecraft data sheet" },
      ],
    },
    {
      id: "luna-3",
      name: "Luna 3",
      emoji: "🌑",
      group: "intl",
      operator: "Soviet space program",
      crewed: false,
      when: "Oct 1959",
      status: DONE,
      tagline: "First photographs of the far side of the Moon",
      significance:
        "Luna 3, launched by the Soviet Union in October 1959, was the first spacecraft to photograph the far side of the Moon, the hemisphere permanently turned away from Earth because the Moon is tidally locked. Its grainy, radioed-back images showed for the first time that the far side looks strikingly different from the familiar near side. Coming weeks after Luna 2 became the first craft to reach the Moon, it extended the Soviet Union's early lead in lunar exploration and laid the groundwork for the first maps of the far side.",
      story: [
        { date: "4 Oct 1959", heading: "Launch toward the Moon", body: "Luna 3 lifted off from Baikonur exactly two years to the day after Sputnik 1, becoming the third Soviet probe sent to the Moon that year and the first built to loop around behind it." },
        { date: "7 Oct 1959", heading: "Picturing an unseen hemisphere", body: "Swinging around the far side, the spacecraft's dual-lens Yenisey-2 camera took 29 photographs covering roughly 70 percent of terrain no human eye had ever seen." },
        { heading: "Developing film in space", body: "The film was processed, fixed and dried by an automated onboard darkroom, then scanned line by line and radioed to ground stations as Luna 3 swung back toward Earth, with a clearer set of images received on 18 October 1959." },
        { heading: "A new lunar map", body: "Despite the blurred, low-contrast pictures, Soviet scientists used them to compile a tentative atlas of the far side, naming newly revealed features such as Mare Moscoviense and Mare Desiderii." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First photographs of the Moon's far side",
          "First spacecraft to photograph one celestial body and transmit the images back across space",
          "Basis for the first atlas of the lunar far side, published by Soviet scientists in 1960",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Getting the exposed film home required an automated onboard darkroom, since no earlier spacecraft had developed and scanned photographic film in flight.",
          "Signals picked up near the Moon were too faint to read clearly; sharper copies of the images only arrived once Luna 3 had flown back closer to Earth on 18 October.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Extended the Soviet Union's early lead in lunar exploration, coming weeks after Luna 2's impact on the Moon.",
          "Its rough far-side map introduced feature names, including Mare Moscoviense and the crater Tsiolkovskiy, still in use today.",
        ],
      },
      stats: [
        { label: "Launch", value: "4 October 1959", note: "Baikonur Cosmodrome, USSR" },
        { label: "Spacecraft mass", value: "278.5 kg (614 lb)" },
        { label: "Photos taken", value: "29", note: "covering about 70% of the far side" },
        { label: "Clear images returned", value: "18 October 1959", note: "on Luna 3's return pass near Earth" },
      ],
      links: [
        { label: "NASA NSSDCA — Luna 3", url: "https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1959-008A", note: "Official mission fact sheet" },
        { label: "NASA Science — First Photo of the Lunar Far Side", url: "https://science.nasa.gov/resource/first-photo-of-the-lunar-far-side/" },
      ],
    },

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

    {
      id: "vostok-6",
      name: "Vostok 6",
      emoji: "👩‍🚀",
      group: "intl",
      operator: "Soviet space program",
      crewed: true,
      when: "Jun 1963",
      status: DONE,
      tagline: "Valentina Tereshkova, first woman in space",
      significance:
        "Vostok 6 carried Valentina Tereshkova into orbit on 16 June 1963, making her the first woman to fly in space. It was also the first and, to date, only solo spaceflight ever flown by a woman — every other female space traveller since has flown as part of a crew. The mission paired Cold War propaganda ambitions with a genuine three-day test of a civilian pilot's endurance in orbit.",
      story: [
        { heading: "An unlikely cosmonaut", body: "Tereshkova was a 26-year-old textile factory worker and amateur skydiver with more than 100 parachute jumps but no flying experience when Soviet officials picked her from a pool of female applicants for a secret cosmonaut group. Parachuting skill mattered because Vostok pilots ejected from the capsule and landed under their own canopy, not inside the spacecraft." },
        { date: "16 June 1963", heading: "Launch and a twin flight", body: "Vostok 6 lifted off from Baikonur under the call sign Chaika, Seagull, two days after Vostok 5 had carried Valery Bykovsky into orbit. On its first circuit the two capsules passed within roughly five kilometres of each other and the cosmonauts exchanged radio contact." },
        { heading: "A close call in orbit", body: "Tereshkova discovered that the descent program had been entered incorrectly, meaning the capsule would climb into a higher orbit instead of coming home. She reported the fault to chief designer Sergei Korolev, and ground controllers transmitted a corrected program in time for a safe reentry." },
        { date: "19 June 1963", heading: "Splashdown in Siberia", body: "After 48 orbits and almost three days in space, Tereshkova ejected from the capsule as designed and parachuted to a landing in the Altai region of Siberia." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First woman in space",
          "Only woman ever to fly a solo spaceflight, a record that still stands",
          "Youngest woman to fly in space, a record that still stands",
          "Reached a 65 degree orbital inclination, the highest of any crewed flight until Fram2 in 2025",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "A programming error in the automatic descent sequence would have sent the capsule further from Earth rather than home; Tereshkova's report of the fault let engineers correct it before reentry.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "No woman flew in space again for another 19 years, until Svetlana Savitskaya's flight in 1982.",
          "Tereshkova became a Soviet national hero and later a long-serving political figure, but never flew in space again.",
        ],
      },
      stats: [
        { label: "Launch", value: "16 Jun 1963", note: "Baikonur Cosmodrome" },
        { label: "Landing", value: "19 Jun 1963", note: "Altai Krai, Siberia" },
        { label: "Duration", value: "2 days 22 hr 50 min" },
        { label: "Orbits", value: "48" },
        { label: "Orbital inclination", value: "65°" },
        { label: "Call sign", value: "Chaika", note: "“Seagull”" },
      ],
      crew: [
        { name: "Valentina Tereshkova", role: "Pilot-cosmonaut (solo)" },
      ],
      links: [{ label: "NASA NSSDCA: Vostok 6", url: "https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1963-023A", note: "Mission fact sheet" }],
    },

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

    {
      id: "luna-9",
      name: "Luna 9",
      emoji: "🌑",
      group: "intl",
      operator: "Soviet space program",
      crewed: false,
      when: "Feb 1966",
      status: DONE,
      tagline: "First soft landing on the Moon",
      significance:
        "Luna 9 was the first spacecraft from any nation to achieve a soft landing on the Moon, and the first to send back photographs from the surface of another world. Its safe touchdown in February 1966 answered an urgent, unresolved question for engineers on both sides of the Space Race: whether a lander's footpads would rest on solid ground or sink into a bed of loose dust. The mission's success helped clear the way for NASA's later Apollo landings by showing the lunar surface could bear a spacecraft's weight.",
      story: [
        { heading: "A run of failures", body: "Luna 9 followed five straight failed Soviet attempts to land on the Moon, Luna 4 through Luna 8, which missed the Moon entirely or were destroyed on impact between 1963 and 1965. Engineers reworked the lander's final-approach and cushioning system before trying again in early 1966." },
        { date: "3 February 1966", heading: "Landing in the Ocean of Storms", body: "Launched from Baikonur Cosmodrome on 31 January 1966, Luna 9 fired its retrorockets on final approach and ejected a spherical 99 kilogram landing capsule, which bounced across the surface of Oceanus Procellarum cushioned by airbags before rolling to a stop. Petal-shaped covers then sprang open to right the capsule and expose its antennas and camera, whatever orientation it had landed in." },
        { date: "4 February 1966", heading: "First pictures from the Moon", body: "Hours after landing, Luna 9 began radioing a panoramic photograph of the lunar surface, encoded in a format similar to newspaper wirephoto transmissions. Radio astronomers at Britain's Jodrell Bank Observatory intercepted the signal, recognized the format, borrowed a facsimile receiver from the Daily Express newspaper, and published the first photograph from the Moon's surface before the Soviet Union had released its own copy." },
        { heading: "Three days on the surface", body: "Over roughly three days Luna 9 returned four panoramic views and radiation readings before its batteries ran down on 6 February. It briefly came back to life two days later, sending three more images before falling silent for good." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First spacecraft to achieve a soft landing on the Moon, and on any body beyond Earth",
          "First photographs transmitted from the surface of another celestial body",
          "First direct proof that the lunar surface could support a lander's weight rather than swallowing it in dust",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Five earlier Luna landing attempts had failed outright, so the airbag-and-petal landing system flew with no successful precedent to build on.",
          "Some scientists feared the Moon was covered in a deep layer of fine dust that could swallow a lander; Luna 9's intact, upright landing settled the question.",
          "Jodrell Bank Observatory intercepted and published Luna 9's photographs before Moscow released them, an unplanned scoop Soviet officials had not anticipated.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved the lunar surface was solid enough to support a spacecraft, directly informing the landing gear design of later probes and crewed landers.",
          "Opened the era of soft robotic Moon landings that both the Soviet Union and United States built on through the rest of the 1960s.",
        ],
      },
      stats: [
        { label: "Launch", value: "31 January 1966", note: "Baikonur Cosmodrome" },
        { label: "Landing", value: "3 February 1966", note: "Oceanus Procellarum" },
        { label: "Total spacecraft mass", value: "1,538 kg" },
        { label: "Landing capsule", value: "99 kg", note: "58 cm sphere" },
        { label: "Surface operation", value: "About 3 days", note: "4 panoramas returned" },
      ],
      links: [{ label: "NASA NSSDCA — Luna 9", url: "https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1966-006A", note: "Mission facts from NASA's spacecraft catalog" }],
    },
    {
      id: "venera-7",
      name: "Venera 7",
      emoji: "🟠",
      group: "intl",
      operator: "Soviet space program",
      crewed: false,
      when: "1970",
      status: DONE,
      tagline: "First soft landing on another planet (Venus)",
      significance:
        "Venera 7 was the first human-made spacecraft to survive landing on another planet and transmit data back from its surface, achieving that milestone at Venus after three earlier Soviet probes had been crushed by the planet's atmosphere before touchdown. Its signal from the ground was so faint that engineers almost missed it, finding roughly 23 minutes of data buried in what first looked like recorder noise. That data gave humanity its first confirmed measurements of Venus's true surface temperature and pressure, showing the planet to be far more hostile than earlier estimates had suggested.",
      story: [
        { date: "August 17, 1970", heading: "Built to survive the surface", body: "Venera 4, 5 and 6, launched between 1967 and 1969, had each returned data as they descended through Venus's atmosphere but were crushed by the pressure before reaching the ground. For Venera 7, Soviet engineers built the landing capsule as a sealed titanium sphere designed to withstand pressures and heat far beyond what any earlier lander had faced, and launched it toward Venus on this date." },
        { date: "December 15, 1970", heading: "A torn parachute", body: "Venera 7 entered Venus's atmosphere and deployed its parachute as planned, but the canopy tore apart during the descent. The probe fell in near freefall for the rest of the way down and slammed into the surface, most likely toppling onto its side on impact." },
        { heading: "A signal hidden in the noise", body: "Controllers initially believed the impact had destroyed the probe, hearing only silence after touchdown. Weeks later, engineers reprocessing the recorded telemetry found about 23 minutes of extremely faint signal, at roughly one percent of normal strength, transmitted from the surface before the probe finally fell silent for good." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First spacecraft to achieve a soft landing on another planet.",
          "First spacecraft to transmit data from the surface of another planet.",
          "First confirmed direct measurement of Venus's surface temperature and pressure.",
        ],
      },
      challenges: {
        heading: "A landing that almost went unnoticed",
        items: [
          "The parachute meant to slow Venera 7's final descent tore apart, leaving the probe to fall nearly unchecked and hit the ground hard, most likely tipping over on landing.",
          "The impact weakened the capsule's antenna signal to near-noise levels, and mission controllers at first thought the probe had gone silent for good.",
          "Only after re-analyzing the recorded tape weeks later did engineers recover roughly 23 minutes of genuine surface data hidden inside what had looked like static.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Confirmed that Venus's surface is far too hot and high pressure for the kind of lightweight landers used elsewhere in the solar system, reshaping how later Venera missions were engineered.",
          "Opened the surface of Venus to direct study, leading to the Venera 8 through 14 landers later in the 1970s, which added imaging and soil analysis to the surface data Venera 7 first proved possible.",
        ],
      },
      stats: [
        { label: "Launch", value: "August 17, 1970" },
        { label: "Landing", value: "December 15, 1970" },
        { label: "Lander mass", value: "~490 kg", note: "descent capsule only" },
        { label: "Surface temperature measured", value: "475 ± 20 °C" },
        { label: "Surface pressure measured", value: "90 ± 15 atm" },
        { label: "Surface signal duration", value: "~23 minutes", note: "at about 1% of normal strength" },
      ],
      links: [
        { label: "NASA Solar System Exploration: Venera 7", url: "https://solarsystem.nasa.gov/missions/venera-7/in-depth/", note: "Mission overview and surface data" },
        { label: "NASA NSSDCA: Venera 7 spacecraft record", url: "https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1970-060A" },
      ],
    },
    {
      id: "lunokhod-1",
      name: "Lunokhod 1",
      emoji: "🚙",
      group: "intl",
      operator: "Soviet space program",
      crewed: false,
      when: "Nov 1970",
      status: DONE,
      tagline: "First roving vehicle on another world",
      significance:
        "Lunokhod 1 was the first robotic rover to operate on another world, landing on the Moon in November 1970 aboard the Luna 17 spacecraft, eight months before NASA astronauts drove the first crewed lunar rover during Apollo 15. Steered from a control center in Crimea by a five person driving team on Earth, it spent nearly a year exploring Mare Imbrium and proved that a machine could be teleoperated across another world from a quarter of a million miles away, a technique every planetary rover since has built on.",
      story: [
        { date: "17 November 1970", heading: "Landing in the Sea of Rains", body: "Luna 17 touched down in Mare Imbrium, and Lunokhod 1 rolled down a ramp from the lander onto the lunar surface, becoming the first wheeled vehicle to operate on another world." },
        { heading: "Driven from Crimea", body: "A five person crew, working in shifts from a control center near Simferopol, steered the eight wheeled rover by joystick using low frame rate television images and a communication lag of a few seconds, without ever having seen the Moon in person." },
        { heading: "Ten months on the Moon", body: "Over 322 Earth days and ten lunar day night cycles, Lunokhod 1 covered 10.5 kilometers, returned more than 20,000 photographs and hundreds of panoramas, and tested the soil's mechanical properties at hundreds of sites with an X ray spectrometer and other instruments." },
        { date: "September 1971", heading: "Falling silent", body: "Controllers held their last communication session on 14 September 1971; the rover did not respond after the lunar night that followed, and the mission was formally closed on 4 October 1971." },
        { date: "2010", heading: "Found again decades later", body: "NASA's Lunar Reconnaissance Orbiter pinpointed the rover's resting place, allowing scientists to bounce a laser off its French built retroreflector for the first time in nearly forty years and revive it as a tool for lunar laser ranging." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First remote controlled rover to operate on another celestial body",
          "First wheeled vehicle to drive on the Moon, arriving eight months before Apollo 15's crewed lunar rover",
          "Its retroreflector still returns laser pulses from Earth more than 50 years after launch",
        ],
      },
      challenges: {
        heading: "Driving blind",
        items: [
          "The control crew worked from slow, grainy still images refreshed every few seconds, with a communication delay that made judging slopes and craters difficult.",
          "The rover was powered by solar cells on its hinged lid and kept warm through the two week lunar nights by a polonium 210 heat source; it ultimately failed to respond after one such night, ending the mission.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Demonstrated that a vehicle could be teleoperated across another world, a template later used by Mars rovers such as Sojourner, Spirit, Opportunity, and Curiosity.",
          "Its rediscovered retroreflector remains in use for lunar laser ranging experiments that measure the Moon's distance and test gravity.",
        ],
      },
      stats: [
        { label: "Landed", value: "17 Nov 1970", note: "Mare Imbrium, the Sea of Rains" },
        { label: "Distance traveled", value: "10.5 km", note: "6.5 miles, over 10 lunar days" },
        { label: "Mission duration", value: "322 Earth days" },
        { label: "Mass", value: "756 kg" },
        { label: "Photographs", value: "20,000+" },
      ],
      links: [{ label: "NASA: Lunokhod 1", url: "https://solarsystem.nasa.gov/missions/lunokhod-01/in-depth/", note: "NASA Solar System Exploration mission profile" }],
    },
    {
      id: "salyut-1",
      name: "Salyut 1",
      emoji: "🛰️",
      group: "intl",
      operator: "Soviet space program",
      crewed: true,
      when: "1971",
      status: DONE,
      tagline: "First space station",
      significance:
        "Salyut 1 was the first space station of any kind placed in orbit around Earth, opening the era of long-duration human presence in space. Launched by the Soviet Union in April 1971, it proved that people could live and work aboard an orbiting outpost for weeks at a stretch, a model every station since — Skylab, Mir, and the International Space Station — has followed. Its mission also ended in the only fatal accident to occur in space itself, a disaster that permanently changed how cosmonauts fly.",
      story: [
        { date: "April 19, 1971", heading: "First station reaches orbit", body: "Salyut 1 launched uncrewed atop a Proton rocket from the Baikonur Cosmodrome, becoming the first space station ever placed in Earth orbit." },
        { date: "April 1971", heading: "A failed first approach", body: "Soyuz 10 docked with the station three days later, but a fault in the docking mechanism kept a hard seal from forming and the hatch would not open. The crew never boarded Salyut 1 and returned to Earth after several hours attached to it." },
        { date: "June 7, 1971", heading: "Three weeks aboard", body: "Soyuz 11 docked successfully, and cosmonauts Georgy Dobrovolsky, Vladislav Volkov, and Viktor Patsayev became the first people to live aboard a space station, spending 23 days conducting experiments and observations, a spaceflight endurance record at the time." },
        { date: "June 30, 1971", heading: "Fatal return to Earth", body: "During reentry, a cabin pressure equalization valve jolted open at high altitude when the descent module separated early. The crew died of asphyxiation before landing, and remain the only humans known to have died above the Kármán line, the recognized edge of space." },
        { date: "October 11, 1971", heading: "Station's end", body: "With no further crews launched after the accident, ground controllers deliberately deorbited Salyut 1 after about 175 days in orbit, closing the mission but leaving behind the proof of concept the world's space station programs would build on for decades." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First space station ever placed in orbit",
          "First crew to live aboard an orbital station, for 23 days",
          "Longest human spaceflight achieved to that date",
        ],
      },
      challenges: {
        heading: "Setbacks and tragedy",
        items: [
          "Soyuz 10's docking mechanism failed to form a hard seal, so its crew could never open the hatch and enter the station.",
          "The Soyuz 11 crew died from a sudden cabin depressurization during reentry, traced to a valve that opened prematurely; the disaster led to a permanent Soyuz redesign requiring cosmonauts to wear pressure suits during launch and landing.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved humans could live and work in orbit for weeks, directly shaping the later Salyut, Mir, and International Space Station programs.",
          "The Soyuz 11 tragedy remains the only fatal accident to occur in space itself, and led to safety changes still followed on Soyuz flights today.",
        ],
      },
      stats: [
        { label: "Launched", value: "April 19, 1971", note: "Proton rocket, Baikonur Cosmodrome" },
        { label: "Mass", value: "~18,500 kg" },
        { label: "Time in orbit", value: "~175 days", note: "deorbited October 11, 1971" },
        { label: "Time occupied", value: "23 days", note: "Soyuz 11 crew" },
      ],
      crew: [
        { name: "Georgy Dobrovolsky", role: "Commander (Soyuz 11)" },
        { name: "Vladislav Volkov", role: "Flight Engineer (Soyuz 11)" },
        { name: "Viktor Patsayev", role: "Research Engineer (Soyuz 11)" },
      ],
    },
    {
      id: "venera-9",
      name: "Venera 9",
      emoji: "🟠",
      group: "intl",
      operator: "Soviet space program",
      crewed: false,
      when: "1975",
      status: DONE,
      tagline: "First photograph from the surface of another planet",
      significance:
        "Venera 9, launched by the Soviet Union in 1975, sent back the first photograph ever taken from the surface of another planet, revealing a rocky Venusian landscape under hazy daylight. Its orbiter component also became the first spacecraft to circle Venus, serving as a relay for the brief transmission window before the lander was destroyed by the planet's atmosphere. The mission stands as the high point of the decade-long Soviet Venera program, whose landers were the only spacecraft to photograph the Venusian surface for years afterward.",
      story: [
        { date: "June 8, 1975", heading: "Launch from Baikonur", body: "Venera 9 lifted off on a Proton rocket, carrying a combined orbiter and a spherical descent lander built to survive Venus's crushing atmosphere. Its twin, Venera 10, followed six days later on a parallel trajectory." },
        { date: "October 1975", heading: "Orbit insertion", body: "After a roughly four-month cruise, the orbiter braked into orbit around Venus, becoming the first spacecraft ever to orbit the planet and giving the mission a relay link for the lander, which had already separated for its own descent." },
        { date: "October 22, 1975", heading: "Descent and landing", body: "The lander fell through Venus's dense carbon-dioxide atmosphere under a sequence of parachutes and touched down on a slope strewn with angular rocks. On the surface it endured a temperature around 460 degrees Celsius and pressure roughly ninety times Earth's before falling silent about 53 minutes later." },
        { heading: "First picture from another world", body: "In its short working life the lander's camera scanned a panorama of the ground beside it and radioed the data up to the orbiter, which relayed it to Earth. The resulting black-and-white image, the first photograph ever taken from the surface of another planet, showed sharp-edged, apparently young rocks rather than the wind-smoothed dust many scientists had expected." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First spacecraft to orbit Venus",
          "First photograph transmitted from the surface of another planet",
          "First close-up images of Venusian surface rock, showing an angular, apparently youthful landscape",
        ],
      },
      challenges: {
        heading: "Hazards and setbacks",
        items: [
          "One of the lander's two camera lens caps failed to eject, blocking one of its two imaging systems and leaving only a single partial panorama instead of the planned full view.",
          "Surface heat and pressure destroyed the lander after roughly 53 minutes, about the practical limit for Venera-era hardware on Venus's surface.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Overturned assumptions that Venus's surface was blanketed in fine wind-blown dust, showing exposed, sharp-edged rock instead.",
          "Established the paired orbiter-plus-lander pattern the Soviet Union repeated through the rest of the Venera program.",
        ],
      },
      stats: [
        { label: "Launch", value: "June 8, 1975", note: "Baikonur Cosmodrome" },
        { label: "Landing", value: "October 22, 1975" },
        { label: "Surface survival", value: "~53 minutes" },
        { label: "Surface temperature", value: "~460 °C" },
        { label: "Surface pressure", value: "~90 atm" },
      ],
    },
    {
      id: "giotto",
      name: "Giotto",
      emoji: "☄️",
      group: "intl",
      operator: "ESA",
      crewed: false,
      when: "1986",
      status: DONE,
      tagline: "Close flyby of Halley's Comet",
      significance:
        "Giotto was the European Space Agency's first mission beyond Earth orbit, and it delivered the first close-up images ever taken of a comet's nucleus. Flying through the coma of Halley's Comet at high speed, it revealed a dark, irregularly shaped body venting jets of gas and dust, confirming decades of theory about what comets are actually made of. It flew as part of an international fleet of spacecraft nicknamed the “Halley Armada“ and, years later, became the first spacecraft ever to visit two different comets.",
      story: [
        { heading: "A Painter's Comet", body: "The spacecraft was named after the Italian painter Giotto di Bondone, who saw Halley's Comet in 1301 and is thought to have used it as the model for the Star of Bethlehem in his fresco “Adoration of the Magi.” ESA borrowed the name for its own encounter with the same comet nearly 700 years later." },
        { date: "2 July 1985", heading: "Launch to Halley", body: "Giotto lifted off from Kourou, French Guiana, on an Ariane 1 rocket, becoming ESA's first interplanetary mission. The spin-stabilized probe carried a dust shield to protect it during a planned high-speed pass through a comet's coma." },
        { date: "14 March 1986", heading: "Flyby of Halley's Comet", body: "Giotto passed within roughly 596 kilometers of Halley's nucleus at a relative speed of about 68 kilometers per second, as part of an international fleet that also included the Soviet Vega probes and Japan's Sakigake and Suisei. Its camera returned the first close-up images of a cometary nucleus: a dark, irregularly shaped body around 15 kilometers long, jetting gas and dust from its sunlit side." },
        { date: "10 July 1992", heading: "A Second Comet", body: "After years in hibernation, Giotto used an Earth flyby in 1990 to bend its path toward a second target, Comet Grigg-Skjellerup, passing about 200 kilometers from its nucleus in 1992 and becoming the first spacecraft to visit two comets." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "ESA's first mission beyond Earth orbit",
          "First close-up images of a comet's nucleus",
          "First spacecraft to fly by two different comets (Halley and Grigg-Skjellerup)",
        ],
      },
      challenges: {
        heading: "A Close Call at Closest Approach",
        items: [
          "Moments before closest approach to Halley, a dust particle struck the spinning spacecraft, knocking it off its precise orientation and damaging its camera. Radio contact with Earth briefly dropped out before ground controllers stabilized Giotto's attitude and restored the link, allowing most of the flyby data to reach Earth.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Giotto's images and measurements confirmed the long-standing “dirty snowball” model of comets, showing a nucleus of ice mixed with dark, carbon-rich dust.",
          "Its success established ESA as a serious player in deep-space exploration and helped pave the way for later comet missions such as Rosetta.",
        ],
      },
      stats: [
        { label: "Launch", value: "2 July 1985", note: "Ariane 1, Kourou" },
        { label: "Halley closest approach", value: "~596 km", note: "14 March 1986" },
        { label: "Encounter speed", value: "~68 km/s", note: "relative to Halley's Comet" },
        { label: "Grigg-Skjellerup approach", value: "~200 km", note: "10 July 1992" },
      ],
    },
    {
      id: "mir",
      name: "Mir",
      emoji: "🛰️",
      group: "intl",
      operator: "Soviet space program / Roscosmos",
      crewed: true,
      when: "1986–2001",
      status: DONE,
      tagline: "Modular station that set long-duration records",
      significance:
        "Mir was the first modular space station, assembled in orbit from separate sections launched years apart, and it served as the main permanently crewed research outpost of the Soviet and then Russian space program through the final years of the Cold War and beyond. It set the record for the longest continuous human presence in space and the longest single human spaceflight, and its joint missions with the United States rehearsed the cooperation that later built the International Space Station.",
      story: [
        { date: "1986–1996", heading: "Assembling a station in orbit", body: "The core Mir module reached orbit on 20 February 1986, launched by a Proton rocket. Over the following decade five more modules — Kvant-1, Kvant-2, Kristall, Spektr and Priroda — were docked to it one by one, along with a port for the US Space Shuttle, gradually turning Mir into a multi-room complex." },
        { date: "1989–1999", heading: "A decade of continuous crews", body: "From September 1989 Mir was never left empty for almost ten years, the longest unbroken human presence in space up to that time. Cosmonaut Valeri Polyakov spent 437 consecutive days aboard between January 1994 and March 1995, still the longest single human spaceflight ever recorded." },
        { date: "1995–1998", heading: "Shuttle-Mir cooperation", body: "Under the Shuttle-Mir program, seven American astronauts lived aboard Mir and the US Space Shuttle docked with the station nine times, beginning with Atlantis in 1995. It was the first sustained cooperation in space between the former Cold War rivals and directly prepared the ground for the International Space Station." },
        { date: "1997", heading: "Fire and collision", body: "In February 1997 a malfunctioning oxygen-generating canister caught fire aboard the station, and that June an unpiloted Progress cargo craft collided with Mir during a manual docking test, puncturing the Spektr module. The crew sealed off the damaged module to stop the leak and kept the rest of the station running." },
        { date: "23 March 2001", heading: "Deorbit", body: "After fifteen years in orbit, well beyond its planned lifespan, Mir was deliberately deorbited and broke apart over the South Pacific Ocean, closing out the program as Russia shifted its focus to the International Space Station." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First modular space station, built by joining separately launched sections in orbit",
          "Valeri Polyakov's 437-day stay is still the longest continuous spaceflight by a human",
          "Longest continuously inhabited spacecraft of its era, crewed without a break for almost a decade",
        ],
      },
      challenges: {
        heading: "Accidents and close calls",
        items: [
          "A fire broke out aboard the Kvant-1 module in February 1997 when an oxygen-generating canister malfunctioned; the crew extinguished it before anyone was seriously hurt.",
          "An unpiloted Progress resupply ship collided with Mir in June 1997, puncturing and permanently depressurizing the Spektr module, which the crew sealed off to save the station.",
          "Power losses, computer failures, and other technical faults tested the crew and ground controllers repeatedly in Mir's later years, feeding debate over when to retire the aging station.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Showed that people could live and work in space for durations comparable to a Mars transit, shaping the medical and operational planning behind the International Space Station.",
          "Shuttle-Mir cooperation built the working relationship between NASA and Roscosmos that made the later ISS partnership possible.",
        ],
      },
      stats: [
        { label: "Core module launched", value: "20 Feb 1986" },
        { label: "Deorbited", value: "23 Mar 2001" },
        { label: "Time in orbit", value: "~15 years" },
        { label: "Continuous occupation", value: "~10 years", note: "Sept 1989 – Aug 1999" },
        { label: "Longest single spaceflight", value: "437 days", note: "Valeri Polyakov, 1994–95" },
        { label: "Assembled mass", value: "~120 tonnes" },
        { label: "Space Shuttle dockings", value: "9", note: "1995–1998" },
      ],
      links: [{ label: "ESA: Mir facts and history", url: "https://www.esa.int/About_Us/Corporate_news/Mir_FAQs_-_Facts_and_history", note: "Overview from the European Space Agency" }],
    },
    {
      id: "mars-express",
      name: "Mars Express",
      emoji: "🔴",
      group: "intl",
      operator: "ESA",
      crewed: false,
      when: "2003 – present",
      status: LIVE,
      tagline: "ESA's first mission to Mars",
      significance:
        "Mars Express was the European Space Agency's first mission to another planet, and it turned into one of the most productive and long-lived Mars orbiters ever flown. Launched in 2003, it has spent more than two decades mapping the Martian surface in fine detail, probing its atmosphere, and searching beneath the polar ice for water. Its British-built lander, Beagle 2, was lost on arrival, but the orbiter itself outlived nearly every early prediction for its working life.",
      story: [
        { date: "2 June 2003", heading: "A fast trip to Mars", body: "Mars Express launched from the Baikonur Cosmodrome on a Soyuz-Fregat rocket, taking advantage of an unusually close alignment between Earth and Mars that year to reach the planet in about six months. The name {Express} referred to that quick transfer, not to the spacecraft itself." },
        { date: "December 2003", heading: "Beagle 2 goes silent", body: "Mars Express released the British-built Beagle 2 lander for a Christmas Day touchdown, then fired its engines to settle into Mars orbit. Beagle 2 never phoned home, and its fate stayed a mystery for over a decade until NASA's Mars Reconnaissance Orbiter photographed it on the surface in 2015, showing it had landed safely but failed to fully unfold its solar panels, which blocked its antenna." },
        { heading: "Mapping the red planet", body: "With its lander gone, Mars Express settled into a long orbital science mission. Its High Resolution Stereo Camera built up detailed 3D maps of the Martian surface, while other instruments studied the atmosphere, mineralogy, and the two small moons, Phobos and Deimos." },
        { date: "2018", heading: "Water beneath the ice", body: "Radar data from the MARSIS instrument, which can see through Mars's polar ice caps, revealed evidence of a pool of liquid water buried under layers of ice near the south pole, one of the strongest hints yet that liquid water still exists on Mars today." },
        { heading: "Still flying", body: "Repeatedly extended by ESA, Mars Express passed its twentieth anniversary in orbit and continues to return data, while also serving as a communications relay for rovers and landers on the Martian surface." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "ESA's first mission to another planet and the first European spacecraft to orbit Mars",
          "Produced some of the most complete high-resolution 3D maps of the Martian surface",
          "MARSIS radar provided the first strong evidence of a liquid water reservoir under the Martian polar ice",
        ],
      },
      challenges: {
        heading: "Setbacks",
        items: [
          "The Beagle 2 lander was lost on arrival in 2003; its cause was unknown for twelve years until orbital imagery in 2015 showed a landing that succeeded but a solar panel that failed to fully deploy, cutting off communications.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved ESA could design, launch, and operate a successful interplanetary mission, paving the way for later probes such as Venus Express and the ExoMars program",
          "Its long-running high-resolution maps and atmospheric data remain a standard reference for Mars science and for planning future landing sites",
        ],
      },
      stats: [
        { label: "Launch date", value: "2 June 2003", note: "Soyuz-Fregat, Baikonur Cosmodrome" },
        { label: "Mars orbit insertion", value: "25 December 2003" },
        { label: "Years in operation", value: "20+", note: "as of the mission's 2023 anniversary" },
      ],
      links: [{ label: "ESA: Mars Express", url: "https://www.esa.int/Science_Exploration/Space_Science/Mars_Express", note: "Official ESA mission page" }],
    },
    {
      id: "shenzhou-5",
      name: "Shenzhou 5",
      emoji: "🚀",
      group: "intl",
      operator: "CNSA",
      crewed: true,
      when: "Oct 2003",
      status: DONE,
      tagline: "First Chinese crewed spaceflight (Yang Liwei)",
      significance:
        "Shenzhou 5 carried Yang Liwei into orbit on 15 October 2003, making China the third nation, after the Soviet Union and the United States, to launch a human into space aboard a spacecraft and rocket of its own design. The flight capped more than a decade of secretive development under China's human spaceflight program and opened the path to later multi-person Shenzhou missions and the Tiangong space stations.",
      story: [
        { date: "15 October 2003", heading: "Launch from Jiuquan", body: "A Long March 2F rocket lifted off from the Jiuquan Satellite Launch Center in the Gobi Desert, carrying Yang Liwei alone aboard the Shenzhou 5 capsule on China's first crewed flight." },
        { heading: "Fourteen orbits", body: "Yang circled Earth fourteen times over roughly 21 hours, monitoring the spacecraft's systems, eating specially prepared meals, and sending brief radio reports back to mission control in Beijing." },
        { date: "16 October 2003", heading: "Landing in Inner Mongolia", body: "The reentry capsule descended by parachute onto the grasslands of Siziwang Banner in Inner Mongolia, where recovery teams found Yang in good health after a flight lasting about 21 hours and 23 minutes." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First Chinese citizen to fly in space",
          "China becomes the third nation to independently launch a human into orbit",
          "First crewed flight of the Shenzhou spacecraft, after four uncrewed test missions",
        ],
      },
      challenges: {
        heading: "In-flight scares",
        items: [
          "During ascent, resonance in the launch vehicle produced several seconds of intense low-frequency vibration that Yang later described as almost unbearable; engineers studied the effect and reduced it on subsequent Long March 2F flights.",
          "Yang reported hearing an unexplained knocking sound during the flight, a detail he only discussed publicly years later; investigators concluded it came from pressure changes acting on the capsule's structure and posed no danger.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved out China's independent human-rated spacecraft and launch systems, clearing the way for two- and three-person Shenzhou crews and the later Tiangong space stations.",
          "Yang Liwei was awarded the title “Space Hero of China” and became a national icon, later taking on leadership roles within China's human spaceflight program.",
        ],
      },
      stats: [
        { label: "Launch date", value: "15 Oct 2003" },
        { label: "Crew size", value: "1", note: "Yang Liwei" },
        { label: "Mission duration", value: "~21h 23m" },
        { label: "Orbits", value: "14" },
        { label: "Launch vehicle", value: "Long March 2F" },
        { label: "Landing site", value: "Siziwang Banner, Inner Mongolia" },
      ],
      crew: [
        { name: "Yang Liwei", role: "Pilot / sole crew member" },
      ],
    },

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

    {
      id: "hayabusa",
      name: "Hayabusa",
      emoji: "☄️",
      group: "intl",
      operator: "JAXA",
      crewed: false,
      when: "2003–2010",
      status: DONE,
      tagline: "First asteroid sample return (Itokawa)",
      significance:
        "Hayabusa was JAXA's mission to visit a near-Earth asteroid and bring a physical piece of it home — the first spacecraft ever to land on an asteroid and return to Earth with samples from its surface. The mission survived a string of near-fatal technical failures, including a fuel leak, failed reaction wheels, and a lengthy loss of contact with Earth, before limping back for a dramatic reentry in 2010. It gave scientists their first laboratory samples of a near-Earth asteroid and laid the groundwork for Japan's follow-up mission, Hayabusa2.",
      story: [
        { date: "May 9, 2003", heading: "Launch toward an asteroid", body: "JAXA launched Hayabusa from Uchinoura Space Center aboard an M-V rocket, bound for the small near-Earth asteroid 25143 Itokawa. The spacecraft relied on four ion engines, an efficient but low-thrust form of propulsion, to make the roughly two-year cruise to its target." },
        { date: "2005", heading: "Arrival and touchdowns", body: "Hayabusa reached Itokawa in September 2005 and spent weeks studying the small, peanut-shaped asteroid up close before attempting two brief touchdowns that November to collect surface material. A tiny hopping rover called Minerva, released during the approach, missed the asteroid entirely and drifted off into space." },
        { heading: "Crippled and silent", body: "A fuel leak and failing reaction wheels left the spacecraft tumbling and out of contact with Earth for weeks after the touchdown attempts. Engineers eventually restored control with an improvised fix that used the ion engines in place of the damaged systems, but the return trip slipped by about three years as a result." },
        { date: "June 13, 2010", heading: "A fiery homecoming", body: "Hayabusa's sample capsule separated and parachuted into the Australian outback near Woomera while the spacecraft itself burned up on reentry, its destruction watched and filmed by observers aboard an aircraft. Inside the capsule, JAXA scientists later confirmed roughly fifteen hundred microscopic grains of Itokawa's surface material, the first samples ever brought back from an asteroid." },
      ],
      firsts: { heading: "Firsts", items: ["First spacecraft to land on an asteroid and lift off again", "First mission to return samples from an asteroid's surface to Earth"] },
      challenges: {
        heading: "Problems along the way",
        items: [
          "The Minerva hopping rover, released during the approach to Itokawa, missed the asteroid's weak gravity and was lost in space.",
          "The projectile meant to kick up sample material during touchdown apparently failed to fire, though the touchdowns themselves still stirred enough dust into the collection horn to capture tiny grains.",
          "A fuel leak and failing reaction wheels left the spacecraft tumbling and silent for weeks in late 2005, and the improvised repairs delayed the return trip by roughly three years.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved that a robotic round trip to an asteroid's surface and back was achievable, directly shaping the design of the more capable Hayabusa2 mission to asteroid Ryugu.",
          "Laboratory analysis of the roughly 1,500 grains recovered from Itokawa gave scientists their first direct evidence about the makeup and history of small rocky near-Earth asteroids.",
        ],
      },
      stats: [
        { label: "Launch", value: "May 9, 2003", note: "M-V rocket, Uchinoura Space Center" },
        { label: "Target asteroid", value: "25143 Itokawa", note: "roughly 500 m long" },
        { label: "Sample return", value: "June 13, 2010", note: "Woomera, Australia" },
        { label: "Grains recovered", value: "~1,500", note: "microscopic asteroid particles" },
      ],
    },
    {
      id: "chandrayaan-1",
      name: "Chandrayaan-1",
      emoji: "🌑",
      group: "intl",
      operator: "ISRO",
      crewed: false,
      when: "2008",
      status: DONE,
      tagline: "Helped confirm water on the Moon",
      significance:
        "Chandrayaan-1 was India's first mission beyond Earth orbit and the country's opening move in lunar exploration. Instruments aboard the spacecraft, most notably NASA's Moon Mineralogy Mapper, produced the data behind the first strong evidence of water molecules bound into the lunar surface, a finding that reshaped scientific thinking about the Moon's history and its value as a future resource.",
      story: [
        { date: "22 October 2008", heading: "Launch and lunar arrival", body: "Chandrayaan-1 lifted off from the Satish Dhawan Space Centre on a PSLV-C11 rocket, India's first spacecraft to leave Earth orbit. It reached the Moon on 8 November 2008 and was eventually settled into a 100-kilometre polar mapping orbit." },
        { date: "14 November 2008", heading: "Flag reaches the Moon", body: "The Moon Impact Probe separated from the orbiter and descended to the lunar surface near the south pole, striking close to Shackleton crater at a site later named Jawahar Point. Its outer panels carried the Indian tricolour, making India the fourth country to place a flag on the Moon, and its instruments caught early hints of water in the thin lunar atmosphere on the way down." },
        { date: "September 2009", heading: "Confirming lunar water", body: "Data from the American Moon Mineralogy Mapper instrument aboard Chandrayaan-1 revealed spectral signatures across the lunar surface, strongest near the poles, consistent with hydroxyl and water molecules bound into the soil. Announced alongside corroborating results from other spacecraft, the finding overturned decades of assumption that the Moon was essentially dry." },
        { date: "late August 2009", heading: "Mission ends early", body: "Ground controllers lost contact with the spacecraft roughly ten months into a planned two-year mission, most likely due to a failure in its power or thermal control systems. ISRO still judged the mission a success, having already met about 95 percent of its objectives." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "India's first mission beyond Earth orbit and its first lunar probe.",
          "The Moon Impact Probe made India the fourth country to place its flag on the Moon, after the Soviet Union, the United States and Japan.",
          "Provided the key data behind the first confirmed detection of water molecules on the Moon.",
        ],
      },
      challenges: {
        heading: "Setbacks",
        items: [
          "The mission ended about ten months into its planned two-year run when contact was lost in late August 2009, most likely due to a thermal or power system failure in lunar orbit.",
          "Despite the early end, enough data had already been gathered for ISRO and its partner agencies to call the mission a success.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "The water discovery renewed scientific and public interest in the Moon as a destination, influencing later missions from several space agencies.",
          "It laid the technical and institutional groundwork for Chandrayaan-2 in 2019 and Chandrayaan-3, whose lander achieved India's first soft landing on the Moon in 2023.",
        ],
      },
      stats: [
        { label: "Launch", value: "22 October 2008", note: "PSLV-C11 from Satish Dhawan Space Centre" },
        { label: "Launch mass", value: "1,380 kg" },
        { label: "Instruments", value: "11 on the orbiter, 3 on the impact probe", note: "built by India, the US, UK, Germany, Sweden and Bulgaria" },
        { label: "Lunar orbit insertion", value: "8 November 2008" },
        { label: "Mission length", value: "About 10 months", note: "of a planned 2 years" },
      ],
      links: [
        { label: "NASA: Chandrayaan-1 / Moon Impact Probe", url: "https://science.nasa.gov/mission/chandrayaan-1/" },
        { label: "ISRO: Chandrayaan-1 mission page", url: "https://www.isro.gov.in/PSLV_C11_chandrayaan_1.html" },
      ],
    },
    {
      id: "gaia",
      name: "Gaia",
      emoji: "✨",
      group: "intl",
      operator: "ESA",
      crewed: false,
      when: "2013–2025",
      status: DONE,
      tagline: "Charted the precise positions of a billion+ stars",
      significance:
        "Gaia is building the most precise three-dimensional map of the Milky Way ever made, measuring the positions, distances, and motions of well over a billion stars. It succeeded ESA's earlier Hipparcos satellite and pushed measurement precision up by roughly two orders of magnitude, turning what used to be a specialist technique — astrometry, the careful measurement of star positions — into a foundation now used across nearly all of modern astrophysics.",
      story: [
        { date: "19 December 2013", heading: "Launch and journey to L2", body: "Gaia launched on a Soyuz rocket from Europe's spaceport in Kourou, French Guiana, and travelled to the Sun-Earth L2 point, a stable gravitational balance point about 1.5 million kilometres from Earth, opposite the Sun." },
        { heading: "A billion-pixel scanning eye", body: "Gaia carried two telescopes feeding a single focal plane built from 106 CCD detectors, at the time the largest digital camera ever flown in space. Spinning slowly and continuously, it scanned the entire sky again and again for years, letting scientists extract each star's tiny parallax shift and proper motion with extraordinary precision." },
        { date: "2016–2022", heading: "Data releases reshape astronomy", body: "Successive public data releases — DR1 in 2016 through DR3 in 2022 — gave astronomers the positions, distances, and motions of more than 1.8 billion stars, along with brightness, temperature, and composition for large subsets. The catalogue revealed the warped, ringing shape of the Milky Way's disk and traces of an ancient galactic collision, now known as the Gaia-Enceladus merger, that helped build the galaxy roughly ten billion years ago." },
        { date: "2025", heading: "Mission end", body: "After more than a decade of observing, Gaia exhausted the cold gas propellant used for its precise micro-thrusters. Science observations ended in January 2025, and the spacecraft was deliberately decommissioned and moved to a permanent graveyard orbit around the Sun in March 2025, though further data releases from its banked observations are still to come." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "Most precise stellar catalogue ever made, with star positions measured to accuracies of tens of microarcseconds",
          "Largest digital camera flown in space at the time of launch, with a focal plane of roughly 938 megapixels",
          "First mission to discover stellar-mass black holes purely from the astrometric wobble they induce in an orbiting companion star (Gaia BH1, BH2, and BH3)",
          "Catalogued the orbits of well over 100,000 asteroids within our own solar system as a byproduct of its stellar survey",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Stray sunlight leaking around Gaia's sunshield was discovered soon after launch, slightly reducing the sharpness of its measurements; engineers compensated with refined data processing rather than a hardware fix.",
          "Micrometeoroid impacts gradually eroded the telescope mirrors' reflectivity over the mission's lifetime, a slow degradation the team tracked and calibrated for in the data pipeline.",
          "The mission's working life was ultimately capped by a finite supply of cold gas propellant needed for fine attitude control, ending science operations on a fixed timeline rather than through any single failure.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Gaia's catalogue now underpins the reference frame for essentially all Milky Way research, from stellar physics to galactic archaeology.",
          "Its data continues to power new discoveries — exoplanets, black holes, star clusters, and asteroid orbits — years after launch, with further releases still planned from data already collected.",
        ],
      },
      stats: [
        { label: "Launch date", value: "19 December 2013", note: "Soyuz-Fregat, Kourou" },
        { label: "Orbit", value: "Sun-Earth L2", note: "~1.5 million km from Earth" },
        { label: "Stars catalogued", value: "1.8+ billion", note: "as of Data Release 3, 2022" },
        { label: "Focal plane", value: "106 CCDs", note: "~938 megapixels" },
        { label: "Science operations ended", value: "January 2025" },
      ],
      links: [{ label: "ESA — Gaia mission", url: "https://www.esa.int/Science_Exploration/Space_Science/Gaia", note: "Official ESA mission overview" }],
    },
    {
      id: "mangalyaan",
      name: "Mars Orbiter Mission (Mangalyaan)",
      emoji: "🔴",
      group: "intl",
      operator: "ISRO",
      crewed: false,
      when: "2013–2022",
      status: DONE,
      tagline: "Reached Mars on its very first attempt",
      significance:
        "Mangalyaan made India the first nation to reach Mars orbit on its very first attempt, and the Indian Space Research Organisation only the fourth space agency in the world to succeed at Mars at all, after the Soviet Union, the United States, and Europe. Built and flown for a fraction of the cost of comparable missions elsewhere, it became a symbol of low-cost, high-reliability engineering and established India as a genuine interplanetary spacefaring nation.",
      story: [
        { date: "5 November 2013", heading: "A modest rocket, a long road to Mars", body: "Mangalyaan launched from Satish Dhawan Space Centre on a PSLV-C25 rocket, a launcher not powerful enough to send it straight to Mars. Instead the spacecraft spent nearly a month circling Earth in a series of orbit-raising burns, building up speed before firing its engine on 1 December 2013 to break free toward Mars." },
        { date: "24 September 2014", heading: "First-attempt arrival", body: "After a ten-month cruise, Mangalyaan fired its main engine, silent for close to 300 days, to slow into Mars orbit, a maneuver with no margin for error. It worked on the first try, making India the only country ever to reach Mars orbit on its maiden attempt." },
        { heading: "Eight years of bonus science", body: "Designed to operate for about six months, Mangalyaan kept returning data and images for nearly eight years, far outliving its planned mission. Its Mars Colour Camera produced thousands of images, including some of the only full-disc portraits of Mars ever taken by an orbiter." },
        { date: "2022", heading: "Mission's quiet end", body: "Contact with the spacecraft was lost in 2022 after it passed through an extended stretch of Mars's shadow; with its propellant essentially spent, it could no longer keep its solar panels pointed at the Sun or its batteries charged. ISRO declared the mission complete after nearly a decade in service." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First spacecraft from any nation to reach Mars orbit on its first attempt",
          "First Asian mission to reach Mars orbit",
          "Made India the fourth space agency to successfully orbit Mars, after the Soviet Union, NASA, and ESA",
          "Among the lowest-cost interplanetary missions ever flown, often noted as cheaper than the Hollywood film Gravity",
        ],
      },
      challenges: {
        heading: "Risks and challenges",
        items: [
          "The PSLV launch rocket lacked the power to send Mangalyaan directly to Mars, so the spacecraft used its own engine for a series of Earth orbit-raising loops before departing, a technique new for an ISRO interplanetary mission",
          "The main engine sat unused for close to 300 days during the cruise to Mars; ISRO tested it with a brief firing partway through the journey to confirm it would still work for orbit insertion",
          "The mission finally ended when an extended eclipse behind Mars drained the spacecraft's batteries faster than its depleted propellant reserves could compensate for, leaving it unable to keep its solar panels sun-facing",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Demonstrated that a first interplanetary mission could succeed on a tight budget, reshaping expectations for what smaller space programs can achieve at Mars",
          "Paved the way for India's follow-on Mars ambitions, including a planned future Mars lander mission",
        ],
      },
      stats: [
        { label: "Launch", value: "5 Nov 2013", note: "PSLV-C25, Satish Dhawan Space Centre" },
        { label: "Mars orbit insertion", value: "24 Sep 2014" },
        { label: "Mission cost", value: "~$74 million" },
        { label: "Payload mass", value: "15 kg", note: "five science instruments" },
        { label: "Design life vs actual", value: "6 months planned, about 8 years flown" },
      ],
      links: [{ label: "NASA: Mars Orbiter Mission", url: "https://science.nasa.gov/mission/mom/", note: "NASA Science mission overview" }],
    },
    {
      id: "hayabusa2",
      name: "Hayabusa2",
      emoji: "☄️",
      group: "intl",
      operator: "JAXA",
      crewed: false,
      when: "2014–2020",
      status: DONE,
      tagline: "Sample return from asteroid Ryugu",
      significance:
        "Hayabusa2 was JAXA's second asteroid sample-return mission, sent to the carbon-rich near-Earth asteroid Ryugu to collect material thought to be largely unchanged since the early solar system. It became the first mission to return samples dug from beneath an asteroid's surface, giving scientists pristine material to study for clues about the origin of water and organic compounds in the solar system. Along the way it also deployed some of the first small robots to hop across an asteroid and survive its surface.",
      story: [
        { date: "December 3, 2014", heading: "Launch and cruise to Ryugu", body: "Hayabusa2 launched on an H-IIA rocket from Tanegashima Space Center and spent more than three years cruising toward Ryugu, using ion engines and an Earth gravity-assist flyby to reach the asteroid." },
        { date: "2018", heading: "Arrival and rover deployment", body: "The spacecraft arrived at Ryugu on June 27, 2018, and released a series of small landers to explore the surface directly: the hopping MINERVA-II1 rovers and the Franco-German MASCOT lander, which returned images and surface data before its batteries ran out." },
        { date: "2019", heading: "Touchdown and an artificial crater", body: "Hayabusa2 briefly touched down in February 2019 to collect a surface sample, then fired a copper impactor into Ryugu to blast open a crater. A second touchdown in July 2019 collected material excavated from beneath the surface, material never exposed to space weathering." },
        { date: "December 6, 2020", heading: "Sample return to Earth", body: "After departing Ryugu in November 2019, Hayabusa2 released its sample capsule for a fiery re-entry, and it parachuted down near Woomera, Australia, delivering about 5.4 grams of asteroid material to laboratories on Earth." },
        { heading: "Extended mission underway", body: "With fuel still remaining, the spacecraft was retasked for an extended mission to fly past small asteroid 2001 CC21 and rendezvous with the fast-spinning asteroid 1998 KY26 around 2031." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First mission to return subsurface material excavated from an asteroid",
          "First successful deployment of hopping rovers (MINERVA-II1) that operated on an asteroid's surface",
          "Second Japanese asteroid sample-return mission, following the original Hayabusa's return from asteroid Itokawa in 2010",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Ryugu's surface turned out to be far rockier than predicted, with almost no flat, boulder-free ground, forcing engineers to shrink the planned landing target and refine the spacecraft's autonomous navigation before the first touchdown could proceed safely.",
          "Firing the crater-blasting impactor meant flying the main spacecraft behind Ryugu to shield it from debris thrown up by the explosion.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Ryugu samples let laboratories worldwide analyze unheated, unweathered asteroid material directly, strengthening evidence that carbon-rich asteroids delivered water and organic molecules to the early Earth.",
          "The spacecraft lives on in an extended mission, using its remaining fuel to visit further small asteroids through the early 2030s.",
        ],
      },
      stats: [
        { label: "Launch", value: "Dec 3, 2014", note: "H-IIA rocket, Tanegashima" },
        { label: "Arrived at Ryugu", value: "Jun 27, 2018" },
        { label: "Departed Ryugu", value: "Nov 13, 2019" },
        { label: "Sample return", value: "Dec 6, 2020", note: "Woomera, Australia" },
        { label: "Sample mass", value: "~5.4 g" },
      ],
      links: [{ label: "JAXA Hayabusa2 mission site", url: "https://www.hayabusa2.jaxa.jp/en/", note: "Official mission page" }],
    },
    {
      id: "bepicolombo",
      name: "BepiColombo",
      emoji: "☿️",
      group: "intl",
      operator: "ESA / JAXA",
      crewed: false,
      when: "2018 – en route",
      status: LIVE,
      tagline: "European–Japanese mission to orbit Mercury",
      significance:
        "BepiColombo is Europe's first mission to Mercury and only the third spacecraft in history, after NASA's Mariner 10 and MESSENGER, to visit the solar system's innermost planet. It is also the first mission built around two independent science orbiters, one from ESA and one from JAXA, flying to Mercury together before splitting into separate orbits. The mission is named for Giuseppe ‘Bepi’ Colombo, the Italian mathematician whose orbital mechanics insight let Mariner 10 use a gravity assist to fly past Mercury repeatedly, and who first worked out the planet's unusual 3:2 spin orbit resonance.",
      story: [
        { date: "20 October 2018", heading: "Launch from Kourou", body: "An Ariane 5 rocket lifted the BepiColombo stack off from Europe's spaceport in French Guiana. The spacecraft travelled as a single unit combining ESA's Mercury Planetary Orbiter, JAXA's Mio magnetospheric orbiter tucked inside a protective sunshield, and the Mercury Transfer Module, whose solar electric ion thrusters would power most of the journey." },
        { date: "2020–2025", heading: "A slow, looping cruise", body: "Reaching Mercury takes far more braking than reaching an outer planet, since the spacecraft must shed speed while falling deeper into the Sun's gravity well. BepiColombo used nine gravity assist flybys, one at Earth, two at Venus, and six at Mercury itself, combined with years of gentle ion thrust, to gradually slow down." },
        { date: "2021–2025", heading: "Early looks at Mercury", body: "Each of the six Mercury flybys let onboard monitoring cameras capture close-up views of the planet's cratered, sun-blasted surface well before the main science mission began, giving researchers an early preview of the instruments' target." },
        { date: "2024", heading: "Thruster fault delays arrival", body: "In April 2024 an electrical glitch cut the power available to the transfer module's ion thrusters. Mission engineers worked out a revised, lower-thrust trajectory that kept BepiColombo on course but pushed the planned Mercury orbit insertion back from late 2025 to November 2026." },
        { date: "planned November 2026", heading: "Arrival and orbit split", body: "Once captured by Mercury's gravity, the transfer module will separate and burn up, and the two orbiters will settle into their own polar orbits to begin parallel studies of the planet's surface, composition, and magnetosphere." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "Europe's first mission to Mercury, and only the third spacecraft ever to visit the planet",
          "First mission to deliver two independently operated science orbiters to Mercury at once",
          "Named after Giuseppe Colombo, whose trajectory calculations enabled Mariner 10's multiple Mercury flybys in the 1970s",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Matching Mercury's fast solar orbit demands enormous braking; BepiColombo solved this with nine gravity assist flybys spread across roughly seven years rather than a direct route.",
          "An April 2024 electrical fault reduced thrust from the transfer module's ion engines, forcing a revised trajectory that delayed Mercury orbit insertion by about a year, to November 2026.",
        ],
      },
      stats: [
        { label: "Launch date", value: "20 October 2018", note: "Ariane 5, Kourou, French Guiana" },
        { label: "Gravity assist flybys", value: "9", note: "1 Earth, 2 Venus, 6 Mercury" },
        { label: "Orbiters", value: "2", note: "ESA's Mercury Planetary Orbiter + JAXA's Mio" },
        { label: "Planned orbit insertion", value: "November 2026", note: "revised from December 2025" },
      ],
      links: [{ label: "ESA — BepiColombo mission", url: "https://www.esa.int/Science_Exploration/Space_Science/BepiColombo", note: "Official ESA mission page" }],
    },
    {
      id: "change-4",
      name: "Chang'e 4",
      emoji: "🌑",
      group: "intl",
      operator: "CNSA",
      crewed: false,
      when: "2019",
      status: DONE,
      tagline: "First soft landing on the Moon's far side",
      significance:
        "Chang'e 4 was the first spacecraft in history to achieve a soft landing on the far side of the Moon, the hemisphere that never faces Earth and that no lander had ever reached before. It touched down inside Von Kármán crater in the South Pole-Aitken basin, one of the oldest and deepest impact structures in the solar system, giving scientists their first ground level look at far side geology. Making the landing possible at all required solving a problem no earlier lunar mission faced: getting a signal to and from a spacecraft that can never see Earth directly.",
      story: [
        { date: "21 May 2018", heading: "A relay in deep space", body: "Months before launch, China placed the Queqiao (“Magpie Bridge”) satellite in a halo orbit beyond the Moon at the Earth-Moon L2 point. From that vantage it could see both Earth and the lunar far side at once, solving the basic problem that a far side lander cannot talk to Earth directly." },
        { date: "3 January 2019", heading: "Landing on the far side", body: "Chang'e 4 descended into Von Kármán crater, part of the South Pole-Aitken basin, becoming the first spacecraft ever to make a soft landing on the Moon's far side. Hours later its Yutu-2 rover rolled down a ramp onto the surface to begin exploring." },
        { heading: "A sprout on the Moon", body: "A small sealed canister aboard the lander, carrying cotton and other seeds as a biosphere experiment, produced the first sprout ever grown on the Moon. The seedling survived only a few days before the two week lunar night cut off its power and it froze." },
        { heading: "Years of roving", body: "Designed for a three month mission, Yutu-2 kept working far longer, waking each lunar day and hibernating through each freezing two week lunar night. It went on to become the longest operating rover on the Moon, still returning data years after landing." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First soft landing on the Moon's far side, and the first mission of any kind to reach it intact.",
          "First use of a dedicated relay satellite to communicate with a spacecraft beyond direct line of sight from Earth.",
          "First plant sprout grown on the Moon, from a cotton seed carried in the lander's small biosphere experiment.",
          "Yutu-2 became the longest operating rover on the lunar surface, surpassing the previous record set by the Soviet Lunokhod 1.",
        ],
      },
      challenges: {
        heading: "Solving the far side problem",
        items: [
          "The far side of the Moon never faces Earth, so no earlier lander could receive commands or send data from there directly. China solved this months ahead of time by stationing the Queqiao relay satellite beyond the Moon.",
          "The landing site, inside a heavily cratered basin, offered rougher terrain than earlier Chang'e landings, so the descent relied on the lander autonomously scanning for hazards and picking a safe spot in its final seconds.",
          "The lander's cotton sprout, the first plant ever grown on the Moon, died within about a week once lunar night arrived, since the small experiment carried no heater to keep it warm through the two week freeze.",
        ],
      },
      legacy: {
        heading: "Lasting impact",
        items: [
          "Demonstrated that a relay satellite can make far side, and potentially polar, landings practical, a technique other lunar missions have since planned or adopted.",
          "Gave scientists their first ground level data from the South Pole-Aitken basin, whose deep ancient impact may have exposed material from far below the Moon's crust.",
          "Yutu-2's years of continued operation showed a solar powered rover can survive repeated lunar nights on the far side well beyond its planned lifetime.",
        ],
      },
      stats: [
        { label: "Launch", value: "7 December 2018", note: "Long March 3B from Xichang Satellite Launch Center" },
        { label: "Landing", value: "3 January 2019", note: "Von Kármán crater, South Pole-Aitken basin" },
        { label: "Relay satellite", value: "Queqiao", note: "launched 21 May 2018 to the Earth-Moon L2 point" },
        { label: "Rover", value: "Yutu-2", note: "designed for 3 months, operated for years" },
      ],
    },
    {
      id: "change-5",
      name: "Chang'e 5",
      emoji: "🌑",
      group: "intl",
      operator: "CNSA",
      crewed: false,
      when: "2020",
      status: DONE,
      tagline: "Returned the first lunar samples in 44 years",
      significance:
        "Chang'e 5 was China's first lunar sample-return mission and the first attempt by any country to bring Moon rocks back to Earth since the Soviet Union's Luna 24 in 1976. It returned about 1.7 kilograms of lunar material from a young volcanic plain near Mons Rümker, and the samples turned out to be roughly two billion years old — far younger than any rock returned by Apollo or Luna — reshaping scientific understanding of how long the Moon stayed volcanically active. The mission also proved a chain of difficult robotic techniques, including an uncrewed liftoff from the lunar surface and an automated docking in lunar orbit, that China later reused for Chang'e 6's far-side sample return.",
      story: [
        { date: "23 November – 1 December 2020", heading: "Launch and landing", body: "Chang'e 5 launched from the Wenchang Spacecraft Launch Site on a Long March 5 rocket and landed six days later in Oceanus Procellarum, near a volcanic dome called Mons Rümker, on one of the youngest lava plains on the Moon's near side." },
        { heading: "Collecting the samples", body: "Working against a short deadline before local sunset, the lander gathered rock and soil with a scoop and a core drill. The drill hit unexpectedly compact, rocky ground and stopped short of its planned two-metre depth, so most of the material came from surface scooping; the samples were sealed inside the ascent vehicle." },
        { date: "3 December 2020", heading: "Liftoff and lunar-orbit docking", body: "Before departing, the lander unfurled a small glass-fibre Chinese flag on the surface, the first free-standing national flag displayed on the Moon since the Apollo era. The ascent vehicle then lifted off and carried out the first fully robotic rendezvous and docking in lunar orbit, transferring its sample container to the waiting orbiter-returner." },
        { date: "16 December 2020", heading: "Return to Earth", body: "The return capsule separated from the orbiter, skipped off the top of Earth's atmosphere to shed speed, and landed by parachute in Siziwang Banner, Inner Mongolia, carrying about 1,731 grams of lunar material back to Chinese scientists." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First lunar sample return in 44 years, and only the third nation, after the United States and Soviet Union, to bring Moon material back to Earth.",
          "First fully robotic rendezvous and docking of two spacecraft in lunar orbit.",
          "First free-standing national flag unfurled on the Moon since the Apollo missions.",
        ],
      },
      challenges: {
        heading: "A drill that hit its limit",
        items: [
          "The core drill was designed to bore about two metres into the regolith but stopped near one metre after hitting compacted, rocky ground and becoming obstructed by regolith particles; engineers compensated by relying more heavily on the surface scoop to reach the sample target.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Radiometric dating of Chang'e 5 basalts put their age at about two billion years, roughly a billion years younger than any previously sampled lunar rock, showing the Moon remained volcanically active far later than earlier missions had suggested.",
          "The mission's sampling, ascent, and lunar-orbit docking techniques were reflown, with modifications, on Chang'e 6, which returned the first samples from the Moon's far side in 2024.",
        ],
      },
      stats: [
        { label: "Launch", value: "23 November 2020", note: "Long March 5, Wenchang Spacecraft Launch Site" },
        { label: "Lunar landing", value: "1 December 2020", note: "Oceanus Procellarum, near Mons Rümker" },
        { label: "Sample mass", value: "1,731 g" },
        { label: "Earth return", value: "16 December 2020", note: "Siziwang Banner, Inner Mongolia" },
        { label: "Sample age", value: "~2 billion years", note: "Youngest lunar basalts yet radiometrically dated" },
      ],
      links: [{ label: "NASA NSSDCA — Chang'e 5", url: "https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=2020-087A", note: "Official mission fact sheet" }],
    },
    {
      id: "tianwen-1",
      name: "Tianwen-1 & Zhurong",
      emoji: "🔴",
      group: "intl",
      operator: "CNSA",
      crewed: false,
      when: "2021",
      status: DONE,
      tagline: "China's first Mars orbiter and rover",
      significance:
        "Tianwen-1 was China's first fully independent mission to another planet, and it attempted something no other nation had managed on a debut try: putting an orbiter into Mars orbit, landing a spacecraft, and driving a rover across the surface, all within a single mission. Its rover, Zhurong, made China only the second country ever to operate a working rover on Mars. Together the orbiter and rover surveyed a broad stretch of the northern plains, adding new evidence for water and ice in Mars's more recent geological past.",
      story: [
        { date: "July 23, 2020", heading: "Launch and journey to Mars", body: "Tianwen-1 lifted off from the Wenchang Space Launch Site on a Long March 5 rocket, carrying an orbiter, lander, and rover together as a single spacecraft. Its name, meaning roughly “Questions to Heaven,” comes from a poem by the ancient Chinese poet Qu Yuan." },
        { date: "February 10, 2021", heading: "Arrival at Mars", body: "The spacecraft fired its engines to enter orbit around Mars, arriving the same week as the United Arab Emirates' Hope orbiter and NASA's Perseverance rover, an unusual cluster of arrivals tied to a favorable Earth-Mars alignment." },
        { date: "May 2021", heading: "Landing in Utopia Planitia", body: "After months spent mapping candidate sites from orbit, the lander separated and touched down in Utopia Planitia, a vast plain in Mars's northern hemisphere, making China only the third nation to successfully soft-land a spacecraft on Mars." },
        { date: "2021–2022", heading: "Zhurong roves, then falls silent", body: "The six-wheeled, solar-powered rover studied local geology, searched for buried water ice with ground-penetrating radar, and tracked weather and the magnetic field for about a year, far outlasting its planned 90-sol mission. It entered hibernation for the Martian winter in May 2022 but never woke as scheduled that December, most likely because dust had settled on its solar panels." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First mission to place a spacecraft in Mars orbit, land it, and operate a rover, all on a single attempt",
          "China's first successful interplanetary mission, and only the third nation, after the Soviet Union and United States, to soft-land on Mars",
          "Zhurong made China the second country, after the United States, to operate a working rover on the Martian surface",
        ],
      },
      challenges: {
        heading: "Risks and setbacks",
        items: [
          "Entry, descent, and landing had to run fully automatically, since radio signals to Mars take many minutes each way, ruling out real-time control from Earth.",
          "Zhurong failed to wake from its planned hibernation in December 2022; dust accumulation on its solar panels, likely worsened by regional dust storms, is thought to have left the rover without enough power to continue.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Established China as an independent planetary exploration power, alongside the United States and Russia/Soviet Union.",
          "Zhurong's radar and imaging data added evidence for buried water ice and past water activity in Mars's mid-latitude plains.",
          "The Tianwen-1 orbiter remained active in Mars orbit conducting remote-sensing science after the rover fell silent.",
        ],
      },
      stats: [
        { label: "Launch date", value: "July 23, 2020", note: "Wenchang Space Launch Site, Long March 5" },
        { label: "Mars orbit insertion", value: "February 10, 2021" },
        { label: "Landing date", value: "May 2021", note: "Utopia Planitia" },
        { label: "Rover mass", value: "~240 kg", note: "Zhurong" },
        { label: "Planned rover mission", value: "90 Martian sols", note: "roughly 92 Earth days" },
        { label: "Actual rover operation", value: "~1 year", note: "May 2021 to May 2022" },
      ],
    },
    {
      id: "tiangong",
      name: "Tiangong",
      emoji: "🛰️",
      group: "intl",
      operator: "CNSA",
      crewed: true,
      when: "2021 – present",
      status: LIVE,
      tagline: "China's permanently crewed space station",
      significance:
        "Tiangong (“Heavenly Palace“) is China's first long-term space station and the centerpiece of an independent human spaceflight programme, built after the country was shut out of the International Space Station. Assembled in orbit between 2021 and 2022 from three linked modules, it made China only the third power, after the Soviet Union/Russia and the ISS partners, to operate a continuously crewed outpost in low Earth orbit. Rotating three-person Shenzhou crews have kept it permanently staffed since late 2022.",
      story: [
        { date: "April 29, 2021", heading: "Core module launches", body: "The Tianhe core module lifted off from Wenchang on a Long March 5B rocket, becoming the first piece of Tiangong in orbit and providing the station's main living quarters, life support and docking ports." },
        { date: "June 2021", heading: "First crew moves aboard", body: "Shenzhou 12 carried Nie Haisheng, Liu Boming and Tang Hongbo to Tiangong for a three-month stay, during which they carried out China's first spacewalks from the new station. The following Shenzhou 13 crew stretched that to six months and included Wang Yaping, who became the first Chinese woman to walk in space that November." },
        { date: "2022", heading: "Station completed", body: "The Wentian and Mengtian laboratory modules launched in July and October 2022 and docked with Tianhe, completing Tiangong's T-shaped, three-module configuration." },
        { date: "November–December 2022", heading: "First in-orbit handover", body: "When the Shenzhou 15 crew arrived while Shenzhou 14's crew was still aboard, six astronauts shared the station for several days in China's first in-orbit crew handover. Tiangong has been continuously, permanently crewed ever since." },
      ],
      firsts: {
        heading: "Firsts and milestones",
        items: [
          "China's first permanently crewed, modular space station, following the smaller single-module Tiangong-1 and Tiangong-2 test labs.",
          "Wang Yaping's November 2021 spacewalk was the first by a Chinese woman.",
          "The Shenzhou 14/15 handover in late 2022 was China's first in-orbit crew rotation, briefly putting six astronauts in orbit together.",
        ],
      },
      challenges: {
        heading: "Built outside the ISS",
        items: [
          "A 2011 US law, the Wolf Amendment, barred NASA from bilateral cooperation with China, closing off Chinese participation in the ISS and helping drive China to build its own station.",
          "The Long March 5B rockets used to launch each of Tiangong's three modules left large spent core stages that fell back to Earth uncontrolled, prompting repeated safety warnings from NASA and other space agencies.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Gives China an independent, continuously staffed foothold in low Earth orbit, kept running by regular Shenzhou crew rotations and Tianzhou cargo flights.",
          "China has said it will consider hosting foreign astronauts and international experiments, positioning Tiangong as a possible successor outpost as the ageing ISS nears retirement.",
        ],
      },
      stats: [
        { label: "Core module launch", value: "April 29, 2021", note: "Tianhe module, Long March 5B from Wenchang" },
        { label: "Modules", value: "3", note: "Tianhe, Wentian, Mengtian" },
        { label: "Mass", value: "~100 tonnes", note: "about a fifth of the ISS" },
        { label: "Orbit altitude", value: "340–450 km" },
      ],
    },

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

    {
      id: "aditya-l1",
      name: "Aditya-L1",
      emoji: "☀️",
      group: "intl",
      operator: "ISRO",
      crewed: false,
      when: "2023 – present",
      status: LIVE,
      tagline: "India's first solar observatory",
      significance:
        "Aditya-L1 is India's first space-based observatory dedicated to studying the Sun, parked in a halo orbit around the Sun-Earth L1 Lagrange point roughly 1.5 million kilometers from Earth. From that vantage point it watches the Sun continuously, without the day-night cycle or atmospheric interference that limit ground telescopes, gathering data on the solar corona, chromosphere, and solar wind. The mission made India one of only a few nations to operate a dedicated solar observatory at L1, and it arrived less than a month after Chandrayaan-3's Moon landing, capping a rapid run of ISRO successes.",
      story: [
        { date: "September 2, 2023", heading: "Launch from Sriharikota", body: "A PSLV-C57 rocket carried Aditya-L1 into orbit from the Satish Dhawan Space Centre, less than three weeks after Chandrayaan-3 touched down near the Moon's south pole. The spacecraft is named for Aditya, a Sanskrit word for the Sun, and carries seven instruments built to study solar radiation, particles, and magnetic fields." },
        { heading: "The long cruise to L1", body: "After several loops around Earth to build up speed, Aditya-L1 fired its engines for a trans-Lagrangian injection and spent about 127 days coasting roughly 1.5 million kilometers toward the L1 point, the spot where the gravitational pull of the Sun and Earth balance." },
        { date: "January 6, 2024", heading: "Halo orbit insertion", body: "Aditya-L1 fired its thrusters to settle into a halo orbit around L1, a wide loop that takes about six months to complete and never falls into Earth's or the Moon's shadow, giving the spacecraft an unbroken view of the Sun." },
        { heading: "Watching an active Sun", body: "With its instruments switched on, Aditya-L1 began returning images of the solar corona and disk, including observations of coronal mass ejections and flares as the Sun approached the peak of its 11-year activity cycle." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "India's first dedicated mission to study the Sun",
          "First Indian spacecraft placed in orbit around the Sun-Earth L1 point",
          "Prime payload VELC is one of only a handful of coronagraphs worldwide built to image the Sun's corona from space",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Extends India's heliophysics and space weather research, complementing earlier solar instruments flown on other ISRO satellites",
          "Joins a small international network of Sun-watching spacecraft near L1, alongside missions such as SOHO, adding an independent source of space weather data",
        ],
      },
      stats: [
        { label: "Launch date", value: "September 2, 2023" },
        { label: "Launch vehicle", value: "PSLV-C57" },
        { label: "Launch site", value: "Satish Dhawan Space Centre, Sriharikota" },
        { label: "Distance to L1", value: "~1.5 million km" },
        { label: "Transit time", value: "~127 days" },
        { label: "Halo orbit period", value: "~178 days" },
        { label: "Science payloads", value: "7 instruments" },
      ],
      links: [{ label: "ISRO — Aditya-L1 Mission", url: "https://www.isro.gov.in/Aditya_L1.html", note: "Official mission page" }],
    },
    {
      id: "slim",
      name: "SLIM",
      emoji: "🌑",
      group: "intl",
      operator: "JAXA",
      crewed: false,
      when: "2024",
      status: DONE,
      tagline: "The “Moon Sniper” precision lunar lander",
      significance:
        "SLIM (Smart Lander for Investigating Moon) was JAXA's demonstration of pinpoint lunar landing, built to prove a spacecraft could touch down within about 100 meters of a chosen target instead of the multi-kilometer landing zones used by earlier Moon missions. Its landing in January 2024, however untidy, made Japan the fifth nation to soft-land a spacecraft on the Moon, and the mission became almost as well known for its stubborn survival afterward as for the landing itself.",
      story: [
        { heading: "A precision landing test", body: "SLIM was designed to match camera images of craters against an onboard lunar map in real time and steer itself to a small target zone, a capability JAXA hoped to reuse on future missions to scientifically valuable but hard-to-reach sites such as polar craters." },
        { date: "7 September 2023", heading: "Launch with an X-ray telescope", body: "SLIM lifted off from Tanegashima Space Center on an H-IIA rocket, sharing the launch with JAXA's XRISM X-ray astronomy satellite, then spent about four months looping toward the Moon on a fuel-efficient trajectory." },
        { date: "20 January 2024", heading: "Touchdown, tipped over", body: "In the early hours of 20 January 2024, Japan time, SLIM reached the surface near Shioli crater, but one of its two main engines lost thrust in the final seconds of descent and the lander came to rest tipped onto its nose instead of standing upright. JAXA later confirmed it had still hit its target with unprecedented accuracy for a lunar landing." },
        { heading: "Small rovers, a brief blackout", body: "Moments before touchdown, SLIM released two small rovers, LEV-1 and the ball-shaped, transforming LEV-2 nicknamed SORA-Q, which photographed the lander on its side and relayed the images to Earth. With its solar panels facing away from the sun, SLIM ran on battery alone for a few hours before shutting down to wait for better lighting." },
        { heading: "Waking through lunar nights", body: "About nine days after landing, sunlight finally reached SLIM's panels and JAXA revived it to resume surface observations. The lander went on to survive several freezing two-week lunar nights it had never been designed to endure, powering back on each lunar morning until it stopped responding later in 2024." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "Japan's first successful soft landing on the Moon, and the fifth country overall to achieve one",
          "The most accurate lunar landing achieved up to that time, touching down close to a chosen target rather than within a multi-kilometer ellipse",
          "LEV-2 (SORA-Q) became the first fully autonomous rover operated by Japan on the Moon, and captured the first robot-to-robot photograph taken on the lunar surface",
        ],
      },
      challenges: {
        heading: "A landing that didn't go to plan",
        items: [
          "Loss of thrust in one main engine during final descent left SLIM tipped onto its nose rather than landing upright",
          "The unusual resting angle pointed its solar panels away from the sun, forcing an early shutdown on battery power alone within hours of landing",
          "Engineers had to wait for the sun's angle to shift before power returned, then nursed the lander through repeated lunar nights it was never built to survive",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved that vision-based pinpoint landing works on the Moon, a capability future missions can use to target specific craters, poles, or resource-rich sites rather than broad safe zones",
          "Became a symbol in Japan of engineering resilience after repeatedly reviving despite a rough landing and conditions it wasn't designed to survive",
        ],
      },
      stats: [
        { label: "Launch", value: "7 September 2023", note: "Tanegashima Space Center, H-IIA rocket, Japan time" },
        { label: "Landing", value: "20 January 2024", note: "near Shioli crater, Japan time" },
        { label: "Landing accuracy", value: "about 55 m from target", note: "later analysis suggested closer to 10 m" },
      ],
    },
    {
      id: "change-6",
      name: "Chang'e 6",
      emoji: "🌑",
      group: "intl",
      operator: "CNSA",
      crewed: false,
      when: "2024",
      status: DONE,
      tagline: "First samples returned from the Moon's far side",
      significance:
        "Chang'e 6 was the first mission in history to collect samples from the Moon's far side and bring them back to Earth. Every previous lunar sample — from Apollo, Luna, and China's own Chang'e 5 — came from the near side, the hemisphere that always faces us; the far side had never been sampled because it cannot communicate directly with Earth and its terrain is far rougher. The mission returned material from the South Pole–Aitken basin, the Moon's oldest and deepest impact structure, giving scientists their first physical evidence about a region long suspected to be geologically distinct from the near side.",
      story: [
        { date: "May 3 – June 2, 2024", heading: "Launch and far side descent", body: "Chang'e 6 launched on a Long March 5 rocket from Wenchang and, after several weeks in transit and lunar orbit, landed in the Apollo basin, a crater within the vast South Pole–Aitken basin on the Moon's far side. Because the far side never faces Earth, the landing and every later step depended on the Queqiao-2 relay satellite, which China had placed in a special lunar orbit months earlier to bridge the communication blackout." },
        { heading: "Sampling and a flag on the far side", body: "Over about two days on the surface, the lander used a scoop and a drill to collect roughly 1.9 kilograms of soil and rock, some from as deep as two metres below the surface. Before lifting off, it unfurled a small Chinese flag woven from basalt fibre, the first flag ever displayed on the Moon's far side." },
        { date: "June 3 – 25, 2024", heading: "Ascent, docking and return", body: "An ascent vehicle carried the samples into lunar orbit, docked with the waiting orbiter on June 6, and transferred the material into a return capsule. That capsule separated near Earth and parachuted down in Inner Mongolia on June 25, closing out a roughly 53-day mission." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First samples ever collected and returned from the Moon's far side",
          "First flag displayed on the lunar far side (woven from basalt fibre)",
          "Carried the first ESA-backed instrument to operate on the lunar surface, alongside payloads from France, Italy and Pakistan",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "The far side has no direct line of sight to Earth, so every command and every byte of data had to be relayed through the Queqiao-2 satellite, launched separately months before Chang'e 6 itself.",
          "The South Pole–Aitken basin is one of the roughest, most heavily cratered regions of the Moon, which narrowed the safe landing zone considerably.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Early analysis of the returned samples dated the South Pole–Aitken basin's formation to roughly 4.25 billion years ago, sharpening the timeline of the early Solar System's bombardment history.",
          "The samples gave the first direct evidence for compositional and volcanic differences between the Moon's near and far sides, feeding into long-standing theories of an asymmetric early lunar magma ocean.",
          "The Queqiao-2 relay infrastructure built for this mission is intended to support China's later far side and lunar south pole missions.",
        ],
      },
      stats: [
        { label: "Launch", value: "May 3, 2024", note: "Long March 5, Wenchang" },
        { label: "Landing site", value: "Apollo basin", note: "within the South Pole–Aitken basin, far side" },
        { label: "Sample mass returned", value: "1,935.3 g" },
        { label: "Earth return", value: "June 25, 2024", note: "Inner Mongolia" },
        { label: "Mission duration", value: "~53 days" },
      ],
      links: [{ label: "ESA: First detection of negative ions on the Moon", url: "https://www.esa.int/Science_Exploration/Human_and_Robotic_Exploration/First_detection_of_negative_ions_on_the_Moon", note: "ESA-backed NILS instrument results from Chang'e 6" }],
    },
    {
      id: "juice",
      name: "JUICE",
      emoji: "🪐",
      group: "intl",
      operator: "ESA",
      crewed: false,
      when: "2023 – en route",
      status: LIVE,
      tagline: "Jupiter Icy Moons Explorer",
      significance:
        "JUICE is the European Space Agency's flagship mission to the outer solar system, sent to make a detailed study of Jupiter and three of its largest moons — Ganymede, Callisto, and Europa — all suspected to hide oceans of liquid water beneath their icy crusts. Its central goal is to assess whether these worlds could ever have supported the right conditions for life. When it finally settles into orbit around Ganymede, JUICE will become the first spacecraft ever to orbit a moon other than Earth's own.",
      story: [
        { date: "April 14, 2023", heading: "Launch from Kourou", body: "JUICE lifted off aboard an Ariane 5 rocket from Europe's spaceport in French Guiana, beginning an eight-year journey out to the Jupiter system." },
        { date: "May 2023", heading: "A stuck antenna", body: "Days after launch, the spacecraft's long RIME ice-penetrating radar antenna failed to fully unfold, snagged by a jammed pin. Engineers fired a small mechanical device to jolt it loose, and the antenna deployed successfully." },
        { heading: "A long way around", body: "Because no rocket can send a probe this heavy straight to Jupiter, JUICE is using a chain of gravity-assist flybys past the Moon, Earth, and Venus to build up speed, including the first-ever lunar-Earth double gravity assist in August 2024." },
        { date: "July 2031 (planned)", heading: "Arrival at Jupiter", body: "JUICE is due to reach the Jupiter system in mid-2031, then spend several years making repeated flybys of Callisto and Europa before finally braking into orbit around Ganymede around the end of 2034, the mission's ultimate destination." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "Set to become the first spacecraft ever to orbit a moon other than Earth's own, once it reaches Ganymede",
          "Carries the largest solar array ever flown on a planetary mission — roughly 85 square meters — needed to gather enough sunlight so far from the Sun",
          "Performed the first-ever lunar-Earth double gravity assist flyby, in August 2024",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Shortly after launch, the RIME ice-penetrating radar antenna would not fully deploy; ESA traced the problem to a jammed mechanical pin and freed it with a small shock device, restoring the instrument to working order within weeks.",
        ],
      },
      stats: [
        { label: "Launch date", value: "April 14, 2023" },
        { label: "Launch vehicle", value: "Ariane 5", note: "from Kourou, French Guiana" },
        { label: "Target moons", value: "Ganymede, Callisto, Europa" },
        { label: "Jupiter arrival", value: "July 2031", note: "planned" },
        { label: "Ganymede orbit insertion", value: "~2034", note: "planned" },
        { label: "Solar array area", value: "~85 m²", note: "largest flown on a planetary probe" },
        { label: "Science instruments", value: "10" },
      ],
      links: [{ label: "ESA — JUICE mission", url: "https://www.esa.int/Science_Exploration/Space_Science/Juice" }],
    },

    /* =========================================================
       Commercial — private companies
       ========================================================= */
    {
      id: "falcon-1",
      name: "Falcon 1",
      emoji: "🚀",
      group: "commercial",
      operator: "SpaceX",
      crewed: false,
      when: "Sep 2008",
      status: DONE,
      tagline: "First privately developed liquid-fuel rocket to reach orbit",
      significance:
        "Falcon 1 was SpaceX's first rocket, built from scratch by a company only a few years old and flown on a shoestring budget. Its fourth launch attempt, on 28 September 2008, became the first liquid-fuel rocket developed and funded entirely by a private company to reach Earth orbit, arriving only after three consecutive failures had brought SpaceX close to running out of money. The flight is remembered as the moment that proved commercial rocketry could work, opening the door to the NASA contracts that later funded Falcon 9 and Dragon.",
      story: [
        { date: "2006-2008", heading: "Three failures", body: "Falcon 1's first three launch attempts, in March 2006, March 2007 and August 2008, each fell short of orbit -- undone in turn by a corroded fuel-line fitting that caused a fire, an oscillation triggered by fuel slosh that cut the second-stage engine off early, and a collision between the two stages moments after separation." },
        { date: "28 Sep 2008", heading: "Reaching orbit", body: "On its fourth attempt, launched from Omelek Island in the Kwajalein Atoll, Falcon 1 reached Earth orbit carrying a dummy payload nicknamed {Ratsat}, after a rat that had chewed through wiring during earlier launch preparations. It was the first privately developed liquid-fuel rocket ever to do so." },
        { heading: "A company saved", body: "The success came as SpaceX was down to its last funds; founder Elon Musk later said the company could not have afforded another failed attempt. Weeks later NASA awarded SpaceX a Commercial Resupply Services contract, work that helped fund development of the much larger Falcon 9 rocket and Dragon spacecraft." },
        { date: "Jul 2009", heading: "One more flight", body: "Falcon 1 flew once more, in July 2009, successfully placing Malaysia's RazakSAT satellite into orbit in its only commercial launch, before SpaceX retired the rocket to focus entirely on Falcon 9." },
      ],
      challenges: {
        heading: "Failures along the way",
        items: [
          "Flight 1, in March 2006, fell back near the launch pad about 30 seconds after liftoff when a corroded fuel-line fitting ruptured and caught fire.",
          "Flight 2, in March 2007, reached space but an oscillation in the second stage, triggered by fuel slosh, cut the engine off early and left the rocket just short of orbital velocity.",
          "Flight 3, in August 2008, failed when the spent first stage collided with the second stage moments after separation, caused by residual thrust in the first-stage engine.",
          "By the third failure SpaceX had very limited funding left, putting real pressure on the fourth attempt to succeed.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved that a privately built and funded rocket could reach orbit, reshaping how NASA and investors viewed commercial spaceflight.",
          "Experience with the Merlin engine and Falcon 1's overall design fed directly into the far larger Falcon 9, which first flew in 2010.",
        ],
      },
      stats: [
        { label: "Total flights", value: "5", note: "2006-2009" },
        { label: "Orbital successes", value: "2", note: "Flight 4 (2008), Flight 5 (2009)" },
        { label: "Launch site", value: "Omelek Island, Kwajalein Atoll" },
      ],
    },
    {
      id: "dragon-cots",
      name: "Dragon (COTS Demo)",
      emoji: "📦",
      group: "commercial",
      operator: "SpaceX",
      crewed: false,
      when: "May 2012",
      status: DONE,
      tagline: "First commercial spacecraft to visit the ISS",
      significance:
        "In May 2012 SpaceX's Dragon capsule became the first privately built and operated spacecraft to visit the International Space Station, berthing with the outpost and returning safely to Earth. Flown under NASA's Commercial Orbital Transportation Services (COTS) program, the mission proved that a commercial company could handle cargo transport to the station reliably enough to be trusted with it, opening the door to SpaceX's ongoing cargo contract with NASA and, years later, to crewed Dragon flights.",
      story: [
        { heading: "Two demo flights become one", body: "NASA's COTS program had originally planned two separate Dragon demonstration flights to prove out approach, then berthing. After Dragon's successful debut orbital flight in December 2010, NASA agreed the remaining objectives could be combined into a single mission, designated COTS 2+." },
        { date: "22 May 2012", heading: "Launch after a scrub", body: "A first launch attempt on 19 May was halted half a second before liftoff when onboard computers detected high pressure in one engine. Engineers fixed the issue and Falcon 9 successfully launched Dragon from Cape Canaveral three days later." },
        { date: "25 May 2012", heading: "Berthing with the station", body: "Dragon flew a cautious approach, including a fly-under and abort test, before NASA gave the go-ahead to close in. Astronaut Don Pettit then captured the capsule with the station's Canadarm2 robotic arm and berthed it to the Harmony module, the first time a commercial spacecraft had attached to the ISS." },
        { date: "31 May 2012", heading: "Cargo delivered and returned", body: "After nearly a week attached to the station, Dragon was released, reentered the atmosphere, and splashed down in the Pacific Ocean, completing the first round trip to the ISS by a commercially built spacecraft." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First privately built and operated spacecraft to visit the International Space Station",
          "First commercial spacecraft berthed to the ISS using the station's robotic arm",
          "First commercial spacecraft to deliver cargo to the ISS and return it safely to Earth",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "A launch attempt on 19 May 2012 was aborted half a second before liftoff by an automatic abort triggered by high pressure in one engine's combustion chamber; the issue was traced and fixed in time for a launch three days later.",
          "NASA required Dragon to pass a series of trust-building tests during its approach, including sensor checks and a deliberate abort maneuver, before allowing it to close in on the station.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Demonstrated the viability of NASA's commercial partnership model for ISS logistics, leading directly to SpaceX's Commercial Resupply Services contract and the first operational cargo run, CRS-1, later in 2012.",
          "Established the Dragon capsule design and berthing procedures later reused across dozens of cargo missions and, eventually, crewed Dragon flights to the station.",
        ],
      },
      stats: [
        { label: "Launch vehicle", value: "Falcon 9" },
        { label: "Launch site", value: "Cape Canaveral, SLC-40" },
        { label: "Berthed with ISS", value: "25 May 2012" },
        { label: "Mission duration", value: "~9 days", note: "22-31 May 2012" },
      ],
      links: [{ label: "SpaceX Dragon", url: "https://www.spacex.com/vehicles/dragon/", note: "Official SpaceX Dragon overview" }],
    },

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

    {
      id: "falcon-heavy",
      name: "Falcon Heavy / Starman",
      emoji: "🚗",
      group: "commercial",
      operator: "SpaceX",
      crewed: false,
      when: "Feb 2018",
      status: DONE,
      tagline: "Launched a Tesla spaceward; twin boosters landed together",
      significance:
        "Falcon Heavy's debut flight in February 2018 was SpaceX's first demonstration of a heavy-lift rocket built by strapping three reinforced Falcon 9 first stages together, and it remains one of the most-watched launches in spaceflight history because of its payload: Elon Musk's own Tesla Roadster, driven by a mannequin in a SpaceX spacesuit nicknamed Starman. Beyond the spectacle, the flight proved a low-cost path to heavy-lift capability and showed off SpaceX's booster-recovery technique at a larger scale, with two of the three boosters landing back on Earth in near-perfect unison.",
      story: [
        { date: "Feb 6, 2018", heading: "A rocket years in the making", body: "Falcon Heavy had been announced back in 2011 and was originally expected to fly within a couple of years, but combining three Falcon 9 cores into one vehicle proved far harder than anticipated, delaying the debut for the better part of a decade. Musk himself downplayed expectations beforehand, warning the untested rocket could fail on the pad." },
        { heading: "Starman takes the wheel", body: "In place of a normal test payload, SpaceX launched Musk's cherry-red Tesla Roadster with a mannequin “Starman” strapped into the driver's seat in a SpaceX spacesuit, David Bowie's “Space Oddity” looping on the sound system and “DON'T PANIC” displayed on the dashboard. The car was sent past Earth orbit onto a long looping path around the Sun that reaches out beyond the orbit of Mars." },
        { heading: "Two boosters land together", body: "Minutes after liftoff from Kennedy Space Center's Pad 39A, the two side boosters separated and flew themselves back to Cape Canaveral, touching down side by side at Landing Zones 1 and 2 in near-simultaneous fashion. The center core, meant to land on the drone ship “Of Course I Still Love You” far out in the Atlantic, ran out of the ignition fluid needed to relight enough engines and was destroyed on impact near the ship." },
        { heading: "A working heavy-lift rocket", body: "With its first flight successful, Falcon Heavy became the most powerful operational rocket in the world at the time, and went on to fly national-security, commercial, and NASA science payloads in the years that followed." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First flight of Falcon Heavy, the most powerful operational rocket in the world at its 2018 debut",
          "First simultaneous landing of two orbital-class rocket boosters",
          "First car sent beyond Earth orbit",
        ],
      },
      challenges: {
        heading: "What went wrong",
        items: [
          "Development dragged on for years longer than planned because of the structural and aerodynamic complexity of bolting three Falcon 9 cores together",
          "The center core missed its drone-ship landing after failing to relight enough engines for the descent burn, hitting the water near the ship at high speed and being destroyed",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved a heavy-lift rocket could be built cheaply by reusing existing Falcon 9 hardware rather than designing an all-new vehicle",
          "Starman and the Roadster remain in solar orbit, an odd piece of space debris that occasionally swings back near Earth's orbit",
          "Falcon Heavy went on to become a workhorse for the heaviest US national-security and NASA payloads, including NASA's Psyche asteroid mission",
        ],
      },
      stats: [
        { label: "Launch date", value: "Feb 6, 2018" },
        { label: "Launch site", value: "Kennedy Space Center, Pad 39A" },
        { label: "First-stage engines", value: "27 Merlin engines" },
        { label: "Height", value: "~70 m (230 ft)" },
        { label: "Boosters recovered", value: "2 of 3" },
      ],
      links: [{ label: "SpaceX: Falcon Heavy", url: "https://www.spacex.com/vehicles/falcon-heavy/", note: "Official vehicle page" }],
    },
    {
      id: "new-shepard",
      name: "New Shepard",
      emoji: "🚀",
      group: "commercial",
      operator: "Blue Origin",
      crewed: true,
      when: "2015 – present",
      status: LIVE,
      tagline: "Reusable suborbital tourism vehicle",
      significance:
        "New Shepard is Blue Origin's fully autonomous, reusable rocket and capsule system, named for Alan Shepard, the first American in space. It was the first vehicle to launch past the edge of space and land its booster upright for reuse, and it went on to carry Blue Origin's founder, researchers, and paying customers on brief suborbital hops above the Kármán line. Alongside Virgin Galactic, it helped open a commercial market for suborbital space tourism.",
      story: [
        { date: "November 23, 2015", heading: "First vertical landing", body: "A New Shepard booster flew past 100 kilometres in altitude and then landed itself upright back at the launch site in West Texas, the first time a rocket had flown to space and returned by a powered, vertical landing. The capsule came down separately under parachutes." },
        { date: "2016", heading: "Reuse proven", body: "The same booster that made the first landing was refuelled and flown again, eventually completing five flights and five landings, including a test in which the capsule's escape motor was fired mid-flight to prove crew could get clear of a failing booster." },
        { date: "July 20, 2021", heading: "First crewed flight", body: "New Shepard carried its first passengers on the 52nd anniversary of the Apollo 11 Moon landing: Jeff Bezos, his brother Mark, aviator Wally Funk, who at 82 became the oldest person to have flown to space, and 18 year old Oliver Daemen, its youngest." },
        { date: "September 12, 2022", heading: "In-flight abort", body: "An uncrewed research flight suffered a booster engine failure during ascent. The capsule's escape motor fired automatically, pulling it clear and returning it safely by parachute with no one aboard, and the failure grounded New Shepard for over a year while Blue Origin investigated." },
        { date: "2023 to present", heading: "Flights resume", body: "New Shepard returned to flight in December 2023 and has since flown further crewed tourism and research missions, including Ed Dwight, who at 90 became the oldest person to reach space, and, in April 2025, an all-female crew, the first since Valentina Tereshkova's solo flight in 1963." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First rocket to fly to space and land vertically for reuse, November 23, 2015",
          "First previously flown space vehicle to fly again, January 2016",
          "Carried the oldest person then living to have flown to space on separate occasions, including Wally Funk in 2021 and Ed Dwight in 2024",
          "Flew Oliver Daemen, the first person to buy a commercial ticket to space",
          "April 2025 flight carried the first all-female crew to fly to space since 1963",
        ],
      },
      challenges: {
        heading: "Setbacks",
        items: [
          "The September 2022 in-flight abort was New Shepard's only major failure: the capsule's escape system worked exactly as designed, and the booster fault that caused it was fixed before crewed flights resumed over a year later.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Demonstrated that a rocket booster reaching space could be recovered and reflown routinely, an approach later scaled up to orbital rockets across the industry.",
          "Opened suborbital spaceflight to private citizens, letting non-professional astronauts experience a few minutes of weightlessness and see the curvature of the Earth.",
        ],
      },
      stats: [
        { label: "First uncrewed flight", value: "April 2015" },
        { label: "First crewed flight", value: "July 20, 2021" },
        { label: "Typical apogee", value: "Just over 100 km", note: "past the Kármán line" },
        { label: "Flight duration", value: "10 to 11 minutes", note: "liftoff to capsule landing" },
        { label: "Capsule capacity", value: "Up to 6 passengers" },
      ],
    },
    {
      id: "electron",
      name: "Electron",
      emoji: "🚀",
      group: "commercial",
      operator: "Rocket Lab",
      crewed: false,
      when: "2018 – present",
      status: LIVE,
      tagline: "Dedicated small-satellite launcher",
      significance:
        "Electron is Rocket Lab's small orbital rocket, built specifically to give individual satellites in the tens-to-hundreds-of-kilogram range a dedicated ride rather than a seat as secondary cargo on a larger launch. Its carbon-composite airframe and 3D-printed, battery-powered Rutherford engines were unusual manufacturing choices when the rocket debuted, and Electron went on to become one of the most frequently flown orbital rockets in the world — in several recent years only SpaceX's Falcon 9 has launched more often among US-flown rockets.",
      story: [
        { date: "May 25, 2017", heading: "First flight, cut short", body: "Electron's debut flight, nicknamed “It's a Test,” lifted off from Rocket Lab's own launch pad on the Mahia Peninsula in New Zealand, the world's first private orbital launch site. A ground equipment fault disrupted tracking data partway through the flight, and range safety rules called for the mission to be terminated before reaching orbit, even though the rocket itself had flown normally." },
        { date: "January 21, 2018", heading: "Reaching orbit", body: "On its second flight, “Still Testing,” Electron reached orbit for the first time. Tucked aboard was a secret extra payload: a small reflective geodesic sphere called the Humanity Star, launched as a brief naked-eye art piece that drew both public fascination and criticism from astronomers over light pollution before it burned up a couple of months later." },
        { date: "2020–2022", heading: "Catching a falling booster", body: "Rocket Lab began experimenting with recovering and reusing Electron's first stage, first fishing spent boosters out of the ocean by parachute, then attempting to catch them mid-air with a helicopter. The first successful catch came in May 2022, though the crew released the booster into the sea after it handled differently on the line than in earlier tests." },
        { date: "June 2022", heading: "A small-satellite rocket goes to the Moon", body: "Paired with Rocket Lab's own Lunar Photon upper stage, Electron launched NASA's CAPSTONE spacecraft toward the Moon to test the near rectilinear halo orbit later planned for NASA's Gateway station, an unusually ambitious deep-space assignment for a rocket normally used to reach low Earth orbit." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First orbital-class rocket to fly with a 3D-printed engine as its primary propulsion, the Rutherford",
          "First rocket engine to use an electric, battery-powered turbopump instead of a conventional gas-generator or turbine system",
          "Launched from the world's first private orbital launch site, Rocket Lab Launch Complex 1 on New Zealand's Mahia Peninsula",
          "Opened a second launch pad, Launch Complex 2 at Wallops Island, Virginia, flying its first US mission there in January 2023",
        ],
      },
      challenges: {
        heading: "Setbacks along the way",
        items: [
          "Electron has suffered a handful of in-flight failures over its history, including launches that failed to reach orbit due to an electrical connection fault and, separately, an engine computer issue, each grounding the fleet for months while Rocket Lab and regulators investigated before returning to flight.",
          "Early helicopter recovery attempts caught the returning booster successfully but required releasing it into the ocean when its behaviour on the line didn't match ground testing, showing how much harder catching a rocket mid-air is than simulating it.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Proved there was a real market for dedicated small-satellite launches rather than only rideshare slots on larger rockets, helping spark a wider small-launch industry.",
          "Its engineering and flight-rate track record became the foundation for Rocket Lab's larger Neutron rocket and the company's growth into a broader space-systems business.",
        ],
      },
      stats: [
        { label: "First launch", value: "May 25, 2017" },
        { label: "Height", value: "18 m (59 ft)" },
        { label: "Diameter", value: "1.2 m (4 ft)" },
        { label: "Stages", value: "2, plus an optional Kick Stage / Photon upper stage" },
        { label: "Payload to low Earth orbit", value: "~300 kg", note: "to a 500 km sun-synchronous orbit" },
        { label: "First-stage engines", value: "9 Rutherford engines" },
      ],
    },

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

    {
      id: "inspiration4",
      name: "Inspiration4",
      emoji: "🌍",
      group: "commercial",
      operator: "SpaceX",
      crewed: true,
      when: "Sep 2021",
      status: DONE,
      tagline: "First all-civilian crew to orbit the Earth",
      significance:
        "Inspiration4 was the first spaceflight to carry an entirely private crew into Earth orbit, with no professional astronaut aboard. Chartered by entrepreneur and Shift4 Payments founder Jared Isaacman and flown aboard a SpaceX Crew Dragon, the three-day flight doubled as a fundraiser for St. Jude Children's Research Hospital and became an early proof point for fully commercial human spaceflight.",
      story: [
        { heading: "Four seats, four ideals", body: "Isaacman purchased the entire flight and built the other three seats around themes of leadership, hope, generosity and prosperity. Hayley Arceneaux, a St. Jude physician assistant and childhood cancer survivor, represented hope; Chris Sembroski, a data engineer, received his seat when a friend who had won it in a St. Jude fundraising raffle passed it on to him; Sian Proctor, a geoscientist and artist, earned hers through a Shift4 Shop entrepreneur competition." },
        { date: "September 15, 2021", heading: "Launch from Kennedy Space Center", body: "The crew launched atop a Falcon 9 in the Crew Dragon capsule Resilience, previously flown by NASA's Crew-1 astronauts, lifting off from historic pad 39A. It was the first orbital mission ever flown without a professional astronaut, pilot, or flight engineer aboard." },
        { heading: "Three days in orbit", body: "Dragon carried the crew to an altitude of about 585 kilometers, higher than the International Space Station and the Hubble Space Telescope, marking the highest crewed Earth orbit since the space shuttle's final Hubble servicing mission in 2009. A cupola-style observation dome, fitted in place of Dragon's normal docking port, gave the crew wide views of Earth and space, and they ran onboard health experiments contributing to research on how spaceflight affects the body." },
        { date: "September 18, 2021", heading: "Splashdown and results", body: "Dragon splashed down off the Florida coast after roughly three days in orbit. The mission's companion fundraising drive for St. Jude Children's Research Hospital surpassed its 200 million dollar goal." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First orbital spaceflight crewed entirely by private citizens, with no professional astronauts aboard",
          "Hayley Arceneaux became the youngest American to reach orbit at the time, the first person with a prosthetic body part in space, and the first childhood cancer survivor to fly to space",
          "Sian Proctor became the first Black woman to pilot a spacecraft",
        ],
      },
      challenges: {
        heading: "Risks and a hidden fault",
        items: [
          "Flying a crew with only about six months of training compressed what professional astronauts normally spend years on, covering emergency procedures, microgravity operations and Dragon's systems in a short program before launch.",
          "After splashdown, SpaceX disclosed that Dragon's toilet system had developed a leak in a waste-storage line during the flight, traced to a broken adhesive tube; the part was redesigned and fixed before the next crewed Dragon mission.",
        ],
      },
      legacy: {
        heading: "What it left behind",
        items: [
          "Demonstrated that a fully private, non-professional crew could safely fly an orbital mission, opening the door to later commercial flights such as Polaris Dawn and Axiom Space's crewed missions.",
          "Raised more than 200 million dollars for St. Jude Children's Research Hospital.",
        ],
      },
      stats: [
        { label: "Crew size", value: "4", note: "all civilians, no professional astronauts" },
        { label: "Duration", value: "about 3 days", note: "Sep 15–18, 2021" },
        { label: "Peak altitude", value: "about 585 km (364 mi)", note: "higher than the ISS and Hubble" },
        { label: "Spacecraft", value: "Crew Dragon Resilience", note: "previously flown on NASA's Crew-1" },
        { label: "Funds raised", value: "200 million dollars+", note: "for St. Jude Children's Research Hospital" },
      ],
      crew: [
        { name: "Jared Isaacman", role: "Commander" },
        { name: "Sian Proctor", role: "Pilot" },
        { name: "Hayley Arceneaux", role: "Chief Medical Officer" },
        { name: "Chris Sembroski", role: "Mission Specialist" },
      ],
    },
    {
      id: "vss-unity",
      name: "VSS Unity (SpaceShipTwo)",
      emoji: "🚀",
      group: "commercial",
      operator: "Virgin Galactic",
      crewed: true,
      when: "2021 – present",
      status: LIVE,
      tagline: "Air-launched crewed suborbital tourism",
      significance:
        "VSS Unity is Virgin Galactic's SpaceShipTwo-class rocket plane, the vehicle that carried company founder Richard Branson to the edge of space in 2021 and opened the era of routine commercial suborbital space tourism. Air-launched from beneath the carrier aircraft VMS Eve and boosted by its own hybrid rocket motor, Unity has flown paying passengers, researchers, and, in 2021, one of the best-known names in the industry above the atmosphere and back to a runway landing. It replaced Virgin Galactic's first SpaceShipTwo, VSS Enterprise, which was destroyed in a fatal 2014 test flight.",
      story: [
        { date: "February 2016", heading: "A second SpaceShipTwo", body: "Unity was unveiled at Mojave Air and Space Port and named by physicist Stephen Hawking. It was Virgin Galactic's second SpaceShipTwo-class vehicle, built after the first, VSS Enterprise, broke apart during a 2014 test flight, killing co-pilot Michael Alsbury." },
        { date: "December 13, 2018", heading: "First flight to space", body: "Piloted by Mark Stucky and CJ Sturckow, Unity fired its rocket motor to around 82 kilometers altitude, becoming the first crewed vehicle to launch from United States soil into space since the last Space Shuttle mission in 2011." },
        { date: "July 11, 2021", heading: "Branson's flight", body: "On the Unity 22 mission, Unity carried Virgin Galactic founder Richard Branson and five crewmates to roughly 86 kilometers, beating fellow billionaire Jeff Bezos's Blue Origin flight by nine days and putting the nascent space-tourism industry on front pages worldwide." },
        { date: "June 2023", heading: "Commercial service begins", body: "Nearly two years after Branson's flight, and after further safety upgrades, Unity flew Galactic 01, its first revenue-generating commercial spaceflight, carrying Italian researchers running microgravity experiments." },
        { date: "June 2024", heading: "Final flight, then a pause", body: "Unity flew Galactic 07, its last spaceflight, after which Virgin Galactic grounded the vehicle to concentrate resources on building its larger, more efficient Delta-class spaceships." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "The December 2018 flight was the first crewed spaceflight launched from United States soil since the Space Shuttle programme ended in 2011.",
          "Beth Moses, flying on Unity's February 2019 test flight, became the first woman to fly aboard a commercially built and launched spacecraft.",
          "Unity 22 carried six people at once, a record at the time for the most people aboard a single commercial spacecraft.",
        ],
      },
      challenges: {
        heading: "Setbacks and scrutiny",
        items: [
          "Unity's design followed the loss of sister ship VSS Enterprise, which broke apart during a 2014 test flight and killed co-pilot Michael Alsbury; the accident delayed Virgin Galactic's programme by years and led to changes in the vehicle's feather re-entry system.",
          "After the Branson flight, the US Federal Aviation Administration briefly grounded Virgin Galactic while it reviewed a report that Unity had dropped below its cleared descent corridor; flights resumed once the review closed.",
          "Because Unity's flights typically top out around 80 to 90 kilometers, below the internationally recognised 100-kilometer Karman line, some commentators questioned whether its passengers had truly reached space, even though the flights cleared the US government's 50-mile threshold.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Helped launch a commercial suborbital space tourism industry alongside Blue Origin's New Shepard, opening spaceflight to non-professional passengers and researchers.",
          "Lessons from Unity's flight campaign are feeding into Virgin Galactic's next-generation Delta-class spaceships, intended to fly more often and more affordably.",
        ],
      },
      stats: [
        { label: "First spaceflight", value: "December 13, 2018" },
        { label: "Peak altitude reached", value: "~86 km (53 mi)", note: "Unity 22, July 2021" },
        { label: "Seating", value: "2 pilots + 4 passengers" },
        { label: "Final flight before pause", value: "Galactic 07, June 2024" },
      ],
      crew: [
        { name: "Richard Branson", role: "Founder Astronaut (Unity 22, 2021)" },
        { name: "Dave Mackay", role: "Commander (Unity 22, 2021)" },
        { name: "Michael Masucci", role: "Pilot (Unity 22, 2021)" },
        { name: "Beth Moses", role: "Mission Specialist (Unity 22, 2021)" },
        { name: "Colin Bennett", role: "Mission Specialist (Unity 22, 2021)" },
        { name: "Sirisha Bandla", role: "Mission Specialist (Unity 22, 2021)" },
      ],
      links: [{ label: "Virgin Galactic", url: "https://www.virgingalactic.com/", note: "Official company site" }],
    },
    {
      id: "axiom-1",
      name: "Axiom Mission 1",
      emoji: "🧑‍🚀",
      group: "commercial",
      operator: "Axiom Space / SpaceX",
      crewed: true,
      when: "Apr 2022",
      status: DONE,
      tagline: "First fully private crew to visit the ISS",
      significance:
        "Axiom Mission 1 was the first spaceflight to send an entirely private, non-government crew to the International Space Station, organized and sold as a commercial product by Axiom Space rather than flown as a government astronaut rotation. It served as an early proof of concept for Axiom's business model of chartering trips to the ISS and, eventually, launching its own commercial space station modules. Rather than simple tourism, the paying crew worked through a packed schedule of science experiments and outreach during their stay, showing private citizens could function as a working crew in orbit.",
      story: [
        { date: "April 8, 2022", heading: "Launch aboard Endeavour", body: "Axiom Mission 1 launched from Kennedy Space Center's Pad 39A aboard the SpaceX Crew Dragon capsule Endeavour, riding a Falcon 9 rocket into orbit and docking with the International Space Station about a day later." },
        { heading: "A commander and three customers", body: "The crew was led by Michael López-Alegría, a veteran former NASA astronaut flying for Axiom Space, alongside three paying crew members: American entrepreneur Larry Connor, Canadian investor Mark Pathy, and Israeli former fighter pilot Eytan Stibbe." },
        { heading: "Work aboard the station", body: "Over their time docked to the ISS the crew worked through dozens of science experiments and technology demonstrations contributed by research groups and companies from several countries, alongside educational outreach events." },
        { date: "April 25, 2022", heading: "Delayed splashdown", body: "Poor weather off the Florida coast repeatedly pushed back undocking, stretching what was meant to be roughly an eight-day station stay into more than two weeks before Endeavour undocked and splashed down in the Atlantic." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First spaceflight crewed entirely by private, non-government astronauts to visit the International Space Station",
          "First commercial mission to the ISS organized end-to-end by a private company, Axiom Space, rather than a national space agency",
          "Eytan Stibbe became the second Israeli citizen to fly in space, nearly two decades after Ilan Ramon",
        ],
      },
      challenges: {
        heading: "Challenges",
        items: [
          "Weather over the splashdown zone forced repeated delays to undocking, extending the mission well beyond its planned length and adding pressure to the station's tight visiting-vehicle schedule.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Ax-1 set the template Axiom Space repeated with Ax-2, Ax-3, and Ax-4, each pairing a veteran commander with paying crew members bound for the ISS.",
          "It demonstrated a workable model for private orbital spaceflight beyond government astronaut corps, a step toward Axiom's plans for its own commercial space station modules.",
        ],
      },
      stats: [
        { label: "Launch date", value: "April 8, 2022" },
        { label: "Crew size", value: "4" },
        { label: "Vehicle", value: "Crew Dragon Endeavour", note: "Falcon 9 rocket" },
        { label: "Docked with ISS", value: "~15 days" },
        { label: "Splashdown", value: "April 25, 2022", note: "Off the coast of Florida" },
      ],
      crew: [
        { name: "Michael López-Alegría", role: "Commander" },
        { name: "Larry Connor", role: "Pilot" },
        { name: "Mark Pathy", role: "Mission Specialist" },
        { name: "Eytan Stibbe", role: "Mission Specialist" },
      ],
    },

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

    {
      id: "new-glenn",
      name: "New Glenn",
      emoji: "🚀",
      group: "commercial",
      operator: "Blue Origin",
      crewed: false,
      when: "2025 – present",
      status: LIVE,
      tagline: "Heavy-lift, reusable orbital rocket",
      significance:
        "New Glenn is Blue Origin's first orbital-class rocket, a heavy-lift launcher built to carry satellites, deep-space probes, and eventually crews far beyond the suborbital hops of the company's earlier New Shepard vehicle. Its debut gave the United States a second domestic launcher, alongside SpaceX's Falcon family, capable of landing and reusing a booster this large, and it positions Blue Origin to compete for NASA, national security, and commercial satellite launch contracts.",
      story: [
        { date: "January 16, 2025", heading: "Reaching orbit on the first try", body: "New Glenn's seven BE-4 engines lifted the rocket off Launch Complex 36 at Cape Canaveral before dawn, carrying Blue Origin's own Blue Ring Pathfinder technology demonstrator attached to the upper stage. The vehicle reached orbit on its very first flight, a feat few new rockets manage." },
        { heading: "Booster lost at sea", body: "The first-stage booster, nicknamed “So You're Telling Me There's a Chance,” attempted to land on the droneship Jacklyn in the Atlantic but was lost during descent. Recovering the booster was treated as a bonus goal rather than a requirement, so the mission itself was still declared a success." },
        { date: "November 13, 2025", heading: "First booster landing", body: "On its second flight, New Glenn launched NASA's twin ESCAPADE spacecraft toward Mars and then brought its booster down safely on Jacklyn, the first time a New Glenn first stage was recovered." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "Reached orbit on its first launch attempt, something few orbital rockets have managed.",
          "Flies one of the largest payload fairings ever put into service, about 7 meters across.",
          "Recovered and landed its reusable first stage for the first time on only its second flight.",
        ],
      },
      challenges: {
        heading: "Setbacks",
        items: [
          "New Glenn's development ran years behind Blue Origin's original schedule before its 2025 debut.",
          "The booster from the first launch was lost during its landing attempt on the droneship Jacklyn, though the primary orbital mission was unaffected.",
        ],
      },
      legacy: {
        heading: "Why it matters",
        items: [
          "Gives the United States a second reusable heavy-lift rocket alongside SpaceX's Falcon family, adding capacity and competition for NASA and commercial launches.",
          "The BE-4 engine that powers New Glenn's first stage also flies on United Launch Alliance's Vulcan rocket, making it a foundation engine for two major U.S. launch systems.",
        ],
      },
      stats: [
        { label: "Height", value: "98 m (322 ft)" },
        { label: "First-stage engines", value: "7 × BE-4", note: "liquid oxygen / liquefied natural gas" },
        { label: "Payload to LEO", value: "~45,000 kg" },
        { label: "Fairing diameter", value: "7 m (23 ft)" },
        { label: "First launch", value: "January 16, 2025" },
        { label: "First booster landing", value: "November 13, 2025", note: "NG-2 mission, on droneship Jacklyn" },
      ],
    },
    {
      id: "starliner-cft",
      name: "Starliner Crew Flight Test",
      emoji: "🧑‍🚀",
      group: "commercial",
      operator: "Boeing",
      crewed: true,
      when: "2024",
      status: DONE,
      tagline: "First crewed Starliner — crew returned on Dragon",
      significance:
        "The Crew Flight Test was Boeing's first attempt to launch astronauts on its CST-100 Starliner capsule, the final step toward certifying a second, independent crew vehicle to fly alongside SpaceX's Dragon for NASA. Butch Wilmore and Suni Williams reached the International Space Station safely, but helium leaks and failing thrusters discovered en route led NASA to judge Starliner too risky to bring them home again. The spacecraft returned to Earth empty while its crew stayed aboard the station for months longer than planned, making CFT one of the most closely watched setbacks in NASA's Commercial Crew Program.",
      story: [
        { date: "June 5, 2024", heading: "Launch on Atlas V", body: "After two earlier launch attempts were scrubbed, Wilmore and Williams lifted off from Cape Canaveral atop a ULA Atlas V rocket in the Starliner capsule Williams had named “Calypso,” becoming the first crew to fly Boeing's new spacecraft." },
        { date: "June 6, 2024", heading: "Trouble on approach", body: "As Starliner closed in on the space station, engineers found helium leaks in its propulsion system and five of its 28 reaction-control thrusters failed, forcing controllers to pause the approach twice before the capsule docked safely." },
        { heading: "An eight-day test stretches on", body: "What was planned as roughly a week-long stay extended for months while Boeing and NASA engineers investigated the thruster and helium problems on the ground, including test-firing a spare thruster at a New Mexico facility, trying to determine whether Starliner could be trusted to fly its crew home." },
        { date: "September 6, 2024", heading: "Starliner sent home empty", body: "Unable to fully resolve the risk, NASA decided Wilmore and Williams would stay aboard the station and return later on a SpaceX Dragon. Starliner undocked and flew itself back to a safe landing at White Sands, New Mexico, with no one aboard." },
        { date: "March 18, 2025", heading: "Home on Dragon", body: "Wilmore and Williams, folded into the Crew-9 mission as full station crew members, returned to Earth after 286 days in space — far longer than the roughly eight days originally planned." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "Wilmore and Williams became among the first astronauts to launch or land in four different types of crewed spacecraft over their careers — Space Shuttle, Soyuz, Starliner, and Dragon",
          "First time NASA astronauts who launched on one company's crew capsule returned to Earth on a different company's",
        ],
      },
      challenges: {
        heading: "Problems and how they were handled",
        items: [
          "Helium leaks in the propulsion system, first noticed hours after launch, grew to five separate leaks by the time Starliner left the station",
          "Five of 28 reaction-control thrusters failed during the docking approach; four were recovered in flight, but the underlying cause was never fully resolved before landing",
          "Months of ground testing, including firing a spare thruster to failure at a New Mexico test facility, could not give NASA enough confidence in the thrusters for a crewed reentry, so the agency chose to bring Starliner home without its crew",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Delayed Starliner's path to routine operational missions for NASA, leaving SpaceX Dragon as the only certified U.S. crew vehicle to the station for years longer than planned",
          "Turned what was meant to be a roughly week-long test flight into a nine-month stay that became one of the most closely followed astronaut stories of the decade",
        ],
      },
      stats: [
        { label: "Launch date", value: "June 5, 2024", note: "Cape Canaveral SLC-41, Atlas V" },
        { label: "Crew", value: "2", note: "Wilmore, Williams" },
        { label: "Planned mission length", value: "~8 days" },
        { label: "Actual time in space", value: "286 days", note: "Jun 5, 2024 – Mar 18, 2025" },
        { label: "Thrusters affected", value: "5 of 28", note: "reaction-control thrusters" },
        { label: "Uncrewed return", value: "Sept 6, 2024", note: "landed at White Sands, NM" },
      ],
      crew: [
        { name: "Barry “Butch” Wilmore", role: "Commander" },
        { name: "Sunita “Suni” Williams", role: "Pilot" },
      ],
      links: [{ label: "NASA: Boeing Crew Flight Test", url: "https://www.nasa.gov/mission/boeing-crewflighttest/", note: "Official NASA mission overview" }],
    },
    {
      id: "im-1",
      name: "IM-1 Odysseus",
      emoji: "🌑",
      group: "commercial",
      operator: "Intuitive Machines",
      crewed: false,
      when: "Feb 2024",
      status: DONE,
      tagline: "First commercial spacecraft to land on the Moon",
      significance:
        "IM-1 carried Intuitive Machines' Odysseus lander to the Moon in February 2024, making it the first commercially built and operated spacecraft to achieve a soft lunar landing, and the first American spacecraft to reach the Moon's surface since Apollo 17 in 1972. Flown under a NASA Commercial Lunar Payload Services contract, the mission showed that a private company could deliver a working lander to the Moon even after a landing that did not go entirely to plan.",
      story: [
        { date: "February 15, 2024", heading: "Launch from Florida", body: "Odysseus lifted off from Kennedy Space Center on a SpaceX Falcon 9 rocket, beginning a roughly week-long journey to lunar orbit." },
        { heading: "A laser problem, fixed overnight", body: "Hours before landing, flight controllers found that Odysseus's own laser range-finding sensors could not fire because a safety switch had been left engaged before launch. Rather than abort, engineers rewrote the descent software to instead use NASA's Navigation Doppler Lidar, an experimental instrument riding along only as a technology demonstration, and uploaded the fix in time for landing." },
        { date: "February 22, 2024", heading: "Touchdown near the south pole", body: "Odysseus landed inside a small crater near Malapert A, about 80 degrees south latitude, roughly a mile from its planned target. Coming down with some sideways drift on sloped ground, a landing leg caught and the lander tipped onto its side at roughly a 30-degree angle." },
        { heading: "A week of science, on its side", body: "Every instrument aboard kept working despite the tip-over, though the tilted antenna slowed communications with Earth well below the planned data rate. Odysseus operated for about a week, returning images and data, before its batteries ran down as the two-week lunar night began on February 29." },
      ],
      firsts: {
        heading: "Firsts",
        items: [
          "First commercially built and operated spacecraft to soft-land on the Moon",
          "First American spacecraft on the Moon since Apollo 17 in 1972",
          "First flight of Intuitive Machines' Nova-C lander design",
          "Landed farther south than any prior lunar mission, close to the Moon's south pole",
        ],
      },
      challenges: {
        heading: "What almost went wrong",
        items: [
          "Odysseus's own laser range finders were disabled by a safety switch nobody had reset before launch; engineers avoided scrubbing the landing by rerouting descent navigation through a NASA lidar payload that had not been designed for that job.",
          "The lander touched down with sideways drift on sloped ground and tipped onto its side, leaving its antenna poorly aimed at Earth and cutting the data rate well below what was planned.",
        ],
      },
      legacy: {
        heading: "Legacy",
        items: [
          "Validated NASA's CLPS approach of buying lunar deliveries as a commercial service rather than building landers itself.",
          "Showed that a lunar mission could still return useful science after a landing went wrong, feeding directly into Intuitive Machines' later IM-2 flight.",
        ],
      },
      stats: [
        { label: "Launch", value: "Feb 15, 2024", note: "Falcon 9, Kennedy Space Center" },
        { label: "Landing", value: "Feb 22, 2024", note: "near Malapert A crater, lunar south pole region" },
        { label: "Landing latitude", value: "80.1° S" },
        { label: "Lander height", value: "~4.3 m (14 ft)" },
        { label: "Surface operations", value: "~7 days" },
      ],
      links: [{ label: "NASA: CLPS IM-1 Landing", url: "https://www.nasa.gov/event/clps-landing-intuitive-machines-im-1/", note: "NASA's mission page for the CLPS IM-1 landing" }],
    },
    {
      id: "beresheet",
      name: "Beresheet",
      emoji: "🌑",
      group: "commercial",
      operator: "SpaceIL",
      crewed: false,
      when: "2019",
      status: LOST,
      tagline: "First privately funded Moon-landing attempt (crash-landed)",
      significance:
        "Beresheet was the first spacecraft built and funded by a private organization to attempt a Moon landing, developed by the Israeli nonprofit SpaceIL together with state-owned Israel Aerospace Industries. It never achieved the soft landing it was built for, but its crash still made Israel the fourth nation whose hardware ever reached the lunar surface, and its shoestring budget showed that a small non-governmental team could get most of the way to the Moon on private money alone.",
      story: [
        { date: "2011", heading: "Born from a prize", body: "SpaceIL formed in 2011 to compete for the Google Lunar X Prize, a 20 million dollar contest for the first privately funded Moon landing. The prize expired in 2018 with no winner, but SpaceIL kept building its lander anyway on donated funds." },
        { date: "February 22, 2019", heading: "A long way around", body: "Beresheet launched on a SpaceX Falcon 9 from Cape Canaveral, sharing the ride with an Indonesian communications satellite. Rather than flying straight to the Moon, it spent about six weeks spiraling outward through progressively larger orbits of Earth, a fuel-efficient trajectory suited to its small size and light launch mass." },
        { date: "April 4, 2019", heading: "Into lunar orbit", body: "Beresheet fired its engine to be captured by lunar gravity, making Israel the seventh nation to place a spacecraft in orbit around the Moon." },
        { date: "April 11, 2019", heading: "Crash landing", body: "During final descent toward Mare Serenitatis, the Sea of Serenity, a gyroscope fault triggered an unplanned shutdown of the main engine. Ground controllers restarted it, but by then Beresheet had lost too much altitude and speed control to recover, and it struck the surface rather than landing softly." },
      ],
      firsts: {
        heading: "Firsts and records",
        items: [
          "First spacecraft built and funded by a private organization to attempt a Moon landing",
          "Made Israel the fourth country whose spacecraft reached the lunar surface, after the Soviet Union, the United States, and China",
          "Among the smallest and lightest spacecraft ever to attempt a Moon landing, roughly the size of a washing machine",
        ],
      },
      challenges: {
        heading: "What went wrong",
        items: [
          "A malfunctioning inertial measurement unit set off a chain reaction that shut off the main engine partway through the landing burn. Engineers on the ground managed to restart it, but Beresheet was already too low and moving too fast to slow down in time, and the resulting impact destroyed the lander.",
        ],
      },
      legacy: {
        heading: "What remains",
        items: [
          "Beresheet carried a NASA-supplied laser retroreflector, a passive mirror array that needs no power and could still be used by future lunar missions to precisely locate the crash site",
          "The near miss encouraged SpaceIL to explore a follow-up mission, and proved a modestly funded nonprofit team could design, build, and fly a spacecraft almost all the way to a Moon landing",
        ],
      },
      stats: [
        { label: "Cost", value: "~$100 million", note: "financed mostly by private donors" },
        { label: "Launch mass", value: "585 kg", note: "fully fueled at liftoff" },
        { label: "Earth to Moon", value: "48 days", note: "launch to landing attempt" },
        { label: "Target site", value: "Mare Serenitatis", note: "Sea of Serenity" },
      ],
      links: [{ label: "NASA: Beresheet mission page", url: "https://science.nasa.gov/mission/beresheet", note: "overview and impact site details" }],
    },
  ];
})();
