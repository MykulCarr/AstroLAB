/* Impacts — the curated catalogue of meteorites, craters and airbursts that
   have struck Earth (static data; the old NASA Socrata "Meteorite Landings" API
   was retired), with search, category, sort and when/where filters. The
   "Recent fireballs" section below it is impacts-fireballs.js. */
(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const CATS = [
    ["extinction", "Ancient & mass-extinction"],
    ["airburst",   "Airbursts"],
    ["predicted",  "Predicted impacts"],
    ["fall",       "Witnessed falls"],
    ["crater",     "Impact craters"],
    ["find",       "Great finds"],
  ];
  const CAT_LABEL = Object.fromEntries(CATS);
  const BADGE = { extinction: "Deep time", airburst: "Airburst", predicted: "Predicted impact", fall: "Witnessed fall", crater: "Crater", find: "Great find" };

  // year: numeric sort key. Negative = years before present (deep time).
  const EVENTS = [
    // ── Ancient & mass-extinction ──
    { name: "Chicxulub", when: "~66 million yrs ago", year: -66000000, loc: "Yucatán Peninsula, Mexico", at: [21.4, -89.5], cat: "extinction", tags: ["~6 mi asteroid", "110 mi crater", "K–Pg extinction"], url: "https://en.wikipedia.org/wiki/Chicxulub_crater",
      desc: "The impact that ended the age of dinosaurs. A ~6–9.3-mile asteroid struck the shallow sea off Yucatán, carving a 110-mile crater and triggering the Cretaceous–Paleogene extinction that wiped out ~75% of species. Drill cores from the peak ring still reveal the first minutes after impact." },
    { name: "Vredefort", when: "~2.02 billion yrs ago", year: -2020000000, loc: "Free State, South Africa", at: [-27, 27.5], cat: "extinction", tags: ["largest verified crater", "up to 190 mi", "Paleoproterozoic"], url: "https://en.wikipedia.org/wiki/Vredefort_impact_structure",
      desc: "The largest confirmed impact structure on Earth. Modeling published in 2022 raised the impactor estimate to 12–16 miles — a 9.3-mile body could only have cut a 107-mile crater, far short of the ~160-mile structure the rocks record. Erosion has stripped the rim, but the multi-ring scar is traceable up to 190 miles across. A UNESCO World Heritage Site." },
    { name: "Sudbury Basin", when: "~1.85 billion yrs ago", year: -1850000000, loc: "Ontario, Canada", at: [46.6, -81.183], cat: "extinction", tags: ["~81 mi", "nickel ore", "Paleoproterozoic"], url: "https://en.wikipedia.org/wiki/Sudbury_Basin",
      desc: "One of the oldest and largest impact structures. The Sudbury event melted the crust and concentrated nickel–copper ores mined for over a century — a rare impact with a major economic legacy." },
    { name: "Manicouagan", when: "~214 million yrs ago", year: -214000000, loc: "Québec, Canada", at: [51.127, -68.747], cat: "extinction", tags: ["~62 mi", "'eye of Québec'", "Triassic"], url: "https://en.wikipedia.org/wiki/Manicouagan_Reservoir",
      desc: "A ~62-mile Late-Triassic crater now ringed by a circular lake, one of the best-preserved large impact structures — easily spotted from orbit." },
    { name: "Popigai", when: "~35 million yrs ago", year: -35000000, loc: "Siberia, Russia", at: [71.65, 111.183], cat: "extinction", tags: ["~62 mi", "impact diamonds", "Eocene"], url: "https://en.wikipedia.org/wiki/Popigai_crater",
      desc: "A ~62-mile Siberian crater whose shocked graphite became vast deposits of impact diamonds, part of a cluster of late-Eocene impacts." },
    { name: "Chesapeake Bay", when: "~35 million yrs ago", year: -35000001, loc: "Virginia, USA", at: [37.283, -76.017], cat: "extinction", tags: ["~25 mi", "buried", "Eocene"], url: "https://en.wikipedia.org/wiki/Chesapeake_Bay_impact_crater",
      desc: "A buried ~25-mile crater beneath Chesapeake Bay from the same late-Eocene spike as Popigai; it still affects groundwater salinity in coastal Virginia." },

    // ── Airbursts ──
    { name: "Tunguska event", when: "June 30, 1908", year: 1908, loc: "Podkamennaya Tunguska, Siberia", at: [60.903, 101.91], cat: "airburst", tags: ["airburst", "~160–200 ft", "770 square miles flattened"], url: "https://en.wikipedia.org/wiki/Tunguska_event",
      desc: "The largest impact event in recorded history. A ~160–200-foot object exploded ~3–6 miles above the taiga with the energy of ~10–15 megatons, flattening ~80 million trees across 770 square miles. No crater formed." },
    { name: "Chelyabinsk meteor", when: "Feb 15, 2013", year: 2013, loc: "Chelyabinsk Oblast, Russia", at: [55.15, 61.41], cat: "airburst", tags: ["airburst", "~66 ft", "~1,500 injured"], url: "https://en.wikipedia.org/wiki/Chelyabinsk_meteor",
      desc: "A ~66-foot asteroid entered over Russia at ~43,000 mph and exploded with ~500 kt of energy. The shockwave shattered windows across the city, injuring ~1,500 people — the most-recorded and best-studied airburst ever, caught on countless dashcams." },
    { name: "Bering Sea bolide", when: "Dec 18, 2018", year: 2018, loc: "Bering Sea", at: [56.9, 172.4], cat: "airburst", tags: ["airburst", "~49 kt", "second strongest since 1988"], url: "https://en.wikipedia.org/wiki/Kamchatka_meteor",
      desc: "An asteroid blew up over empty ocean with about 49 kilotons of energy, by NASA’s current figure (it first said 173). It’s still second only to Chelyabinsk on NASA’s list, which goes back to 1988, yet the public didn’t hear about it for almost three months." },

    // ── Predicted impacts (asteroids spotted before they hit — a very short
    //    list that only began in 2008 and has grown quickly since) ──
    { name: "2008 TC3", when: "Oct 7, 2008", year: 2008.77, loc: "Nubian Desert, Sudan", at: [20.9, 31.4], cat: "predicted", tags: ["first predicted impact", "~13 ft", "Almahata Sitta"], url: "https://en.wikipedia.org/wiki/2008_TC3",
      desc: "The first asteroid ever spotted before it hit Earth. Found just 19 hours out, the ~13-foot rock exploded over Sudan's Nubian Desert and scattered the Almahata Sitta meteorites — stones later found to contain minerals never before seen in nature." },
    { name: "2014 AA", when: "Jan 2, 2014", year: 2014.01, loc: "Atlantic Ocean", at: [13.1, -44.2], cat: "predicted", tags: ["second predicted impact", "~10 ft", "no debris recovered"], url: "https://en.wikipedia.org/wiki/2014_AA",
      desc: "The second asteroid ever detected before impact — found only hours out and lost again before its atmospheric entry over the Atlantic could be pinned down closely enough to search for debris. A reminder that even a 'successful' prediction can give very little warning." },
    { name: "2018 LA", when: "Jun 2, 2018", year: 2018.42, loc: "Kalahari Desert, Botswana", at: [-21.2, 23.3], cat: "predicted", tags: ["third predicted impact", "Motopi Pan meteorites", "found by drone"], url: "https://en.wikipedia.org/wiki/2018_LA",
      desc: "Spotted 8 hours before impact, this small asteroid broke up over the Kalahari and dropped the Motopi Pan meteorites — among the first ever recovered with help from a drone survey, proving a predicted strewn field could be searched from telescope tracking alone." },
    { name: "2019 MO", when: "Jun 22, 2019", year: 2019.47, loc: "Caribbean Sea, near Puerto Rico", at: [14.9, -66.2], cat: "predicted", tags: ["fourth predicted impact", "~13 ft", "no debris recovered"], url: "https://en.wikipedia.org/wiki/2019_MO",
      desc: "Discovered by the ATLAS survey just 12 hours before it burned up over the Caribbean, this small asteroid showed that automated sky-scanning telescopes built to catch dangerous asteroids can also catch the harmless ones on their way in." },
    { name: "2022 EB5", when: "Mar 11, 2022", year: 2022.19, loc: "Arctic Ocean, near Iceland", at: [70, -9.1], cat: "predicted", tags: ["fifth predicted impact", "~7 ft", "2-hour warning"], url: "https://www.esa.int/Space_Safety/Planetary_Defence/Fifth_asteroid_ever_discovered_before_impact",
      desc: "Found only two hours before impact, this ~7-foot rock burned up over the Arctic Ocean north of Iceland — infrasound stations picked up the blast, closing the loop between a telescope's prediction and a physical confirmation." },
    { name: "2022 WJ1", when: "Nov 19, 2022", year: 2022.88, loc: "Golden Horseshoe, Ontario, Canada", at: [43, -81.7], cat: "predicted", tags: ["sixth predicted impact", "~3 ft", "under 4-hour warning"], url: "https://en.wikipedia.org/wiki/2022_WJ1",
      desc: "Discovered less than four hours before impact, this roughly 3-foot rock lit up the sky over Southern Ontario — one of the shortest warning times on record for a confirmed predicted impact." },
    { name: "2023 CX1", when: "Feb 13, 2023", year: 2023.12, loc: "Normandy, France", at: [49.8, 0.4], cat: "predicted", tags: ["seventh predicted impact", "Saint-Pierre-le-Viger meteorites", "revised size models"], url: "https://en.wikipedia.org/wiki/2023_CX1",
      desc: "Detected seven hours out, this small asteroid broke up over Normandy and dropped fragments recovered within days. It turned out smaller than brightness models predicted, prompting researchers to revisit how they estimate an incoming asteroid's size." },
    { name: "2024 BX1", when: "Jan 21, 2024", year: 2024.05, loc: "near Berlin, Germany", at: [52.621, 12.761], cat: "predicted", tags: ["eighth predicted impact", "Ribbeck meteorites", "3-hour warning"], url: "https://en.wikipedia.org/wiki/2024_BX1",
      desc: "Spotted three hours before impact, this small asteroid streaked over Berlin and scattered dozens of stones — the Ribbeck meteorites — across the German countryside, quickly recovered thanks to a tightly modeled strewn field." },
    { name: "2024 RW1", when: "Sep 4, 2024", year: 2024.68, loc: "Luzon Strait, Philippines", at: [18, 122.9], cat: "predicted", tags: ["ninth predicted impact", "~3 ft", "green fireball"], url: "https://en.wikipedia.org/wiki/2024_RW1",
      desc: "Caught hours before entry by the Catalina Sky Survey, this roughly 3-foot object burned up in a brilliant green fireball over the Philippines — green usually points to nickel-rich metal burning up in the upper atmosphere." },
    { name: "2024 UQ", when: "Oct 22, 2024", year: 2024.81, loc: "Northeast Pacific, off California", at: [30, -136], cat: "predicted", tags: ["tenth predicted impact", "~3 ft", "reported only after impact"], url: "https://neo.ssa.esa.int/past-impactors/2024uq", checked: { date: "2026-11-18", source: "ESA NEOCC", url: "https://neo.ssa.esa.int/past-impactors/2024uq", changed: true },
      desc: "Caught by the ATLAS survey in Hawaii less than two hours before it burned up over the Pacific — but the detection sat near the edge between two survey fields and was not reported until after the impact. It still counts: the object was seen in space first, and US weather satellites recorded the fireball." },
    { name: "2024 XA1", when: "Dec 3, 2024", year: 2024.92, loc: "Sakha Republic, Siberia, Russia", at: [60.9, 119.5], cat: "predicted", tags: ["eleventh predicted impact", "~620 mi from Tunguska", "10-hour warning"], url: "https://en.wikipedia.org/wiki/2024_XA1",
      desc: "Found ten hours before impact, this small meteoroid fell over a remote stretch of Siberia roughly 620 miles from where the Tunguska object detonated 116 years earlier — closing out a year with more predicted impacts than any before it." },
    { name: "2026 JN4", when: "May 15, 2026", year: 2026.37, loc: "between northern Australia and New Guinea", at: [-9.1, 137.1], cat: "predicted", tags: ["12th predicted impact", "~2–4.6 ft", "~3-hour warning"], url: "https://neo.ssa.esa.int/past-impactors/2026jn4", checked: { date: "2026-11-18", source: "ESA NEOCC", url: "https://neo.ssa.esa.int/past-impactors/2026jn4", changed: true },
      desc: "Found by a JPL team using synthetic tracking — stacking many short exposures to pull out a faint, fast-moving dot, the first impactor caught that way — about three hours before it hit. The short warning left the entry zone too wide to search, and no instrument recorded it: the only confirmation is one witness in Darwin who saw a bright fireball at the expected time and direction." },
    { name: "2026 RW1", when: "Sep 6, 2026", year: 2026.68, loc: "Indian Ocean, off northwest Australia", at: [-13.9, 116.1], cat: "predicted", tags: ["13th predicted impact", "~2–4.3 ft", "~7-hour warning"], url: "https://www.skyatnightmagazine.com/news/asteroid-2026-rw1-impact",
      desc: "Spotted by the Mount Lemmon Survey in Arizona roughly seven hours before it burned up over the Indian Ocean — counted as the 13th asteroid ever found before striking Earth. Size estimates run from about 2 to 4.3 feet. Early commentary suggests it may be the first Aten-group asteroid caught in space before impact; the earlier twelve were all Apollo-group, but that claim is still tentative." },

    // ── Witnessed falls ──
    { name: "Ensisheim", when: "Nov 7, 1492", year: 1492, loc: "Alsace, France", at: [47.853, 7.376], cat: "fall", tags: ["oldest preserved fall", "280 lb", "stony"], url: "https://en.wikipedia.org/wiki/Ensisheim_(meteorite)",
      desc: "The oldest meteorite fall in the Western world with a preserved, dated specimen. A 280-pound stone fell in a wheat field, was read as an omen by Emperor Maximilian, and pieces survive to this day." },
    { name: "Sikhote-Alin", when: "Feb 12, 1947", year: 1947, loc: "Primorye, Russia", at: [46.16, 134.653], cat: "fall", tags: ["iron", "~77 tons", "crater field"], url: "https://en.wikipedia.org/wiki/Sikhote-Alin_meteorite",
      desc: "One of the largest observed iron falls. A ~77-ton body broke up over the Sikhote-Alin Mountains, blasting dozens of small craters and scattering shrapnel-like fragments prized by collectors." },
    { name: "Allende", when: "Feb 8, 1969", year: 1969, loc: "Chihuahua, Mexico", at: [26.967, -105.317], cat: "fall", tags: ["carbonaceous CV3", "oldest solids", "4.567 Byr"], url: "https://en.wikipedia.org/wiki/Allende_meteorite",
      desc: "The most-studied meteorite in history. This carbonaceous chondrite scattered over Mexico and is rich in calcium–aluminum inclusions — the oldest solids in the solar system at ~4.567 billion years." },
    { name: "Murchison", when: "Sep 28, 1969", year: 1969.5, loc: "Victoria, Australia", at: [-36.617, 145.2], cat: "fall", tags: ["carbonaceous", "amino acids", "presolar grains"], url: "https://en.wikipedia.org/wiki/Murchison_meteorite",
      desc: "A cornerstone of astrobiology: it carries dozens of amino acids and other organics, plus grains older than the Sun — evidence that life's building blocks form in space." },
    { name: "Tagish Lake", when: "Jan 18, 2000", year: 2000, loc: "British Columbia, Canada", at: [59.704, -134.201], cat: "fall", tags: ["carbonaceous", "kept frozen", "pristine"], url: "https://en.wikipedia.org/wiki/Tagish_Lake_(meteorite)",
      desc: "Fragments fell onto a frozen lake and were collected without bare hands and kept frozen — among the most pristine carbonaceous meteorites ever studied, rich in organics." },
    { name: "Park Forest", when: "Mar 26, 2003", year: 2003, loc: "Illinois, USA", at: [41.485, -87.679], cat: "fall", tags: ["urban fall", "hit homes"], url: "https://en.wikipedia.org/wiki/Park_Forest_(meteorite)",
      desc: "One of the most densely populated areas ever struck by a meteorite shower; stones crashed through roofs in suburban Chicago, making it a thoroughly documented urban fall." },
    { name: "Carancas", when: "Sep 15, 2007", year: 2007, loc: "Puno, Peru", at: [-16.664, -69.044], cat: "fall", tags: ["fresh 43 ft crater", "stony", "fumes"], url: "https://en.wikipedia.org/wiki/Carancas_impact_event",
      desc: "A rare case of a stony meteorite surviving intact to blast a 43-foot crater near Lake Titicaca, ejecting groundwater and boiling mud; nearby residents reported nausea from the fumes." },
    { name: "Sutter's Mill", when: "Apr 22, 2012", year: 2012, loc: "California, USA", at: [37.6, -120.5], cat: "fall", tags: ["carbonaceous CM", "recovered in days"], url: "https://en.wikipedia.org/wiki/Sutter%27s_Mill_meteorite",
      desc: "A bright daytime fireball over California's Gold Country dropped rare carbonaceous fragments — recovered within days, before rain — preserving pristine organics for analysis." },
    { name: "Hamburg", when: "Jan 16, 2018", year: 2018.1, loc: "Michigan, USA", at: [42.45, -83.843], cat: "fall", tags: ["fell on ice", "quick recovery"], url: "https://www.fieldmuseum.org/about/press/fireball-meteorite-contains-pristine-extraterrestrial-organic-compounds",
      desc: "A fireball over Michigan dropped stones onto frozen lakes; rapid recovery from the ice kept them pristine, and study revealed thousands of ancient organic compounds." },
    { name: "Aguas Zarcas", when: "Apr 23, 2019", year: 2019, loc: "Alajuela, Costa Rica", at: [10.208, -84.34], cat: "fall", tags: ["carbonaceous CM2", "'mud ball'", "organics"], url: "https://meteorites.asu.edu/news/aguas-zarcas",
      desc: "A spectacular carbonaceous fall over Costa Rica that delivered pounds of organic-rich 'mud ball' meteorite — eagerly studied (and traded) for its pristine amino acids and water." },
    { name: "Winchcombe", when: "Feb 28, 2021", year: 2021, loc: "Gloucestershire, England", at: [51.951, -1.976], cat: "fall", tags: ["carbonaceous CM2", "driveway", "camera-tracked"], url: "https://en.wikipedia.org/wiki/Winchcombe_meteorite",
      desc: "The first UK meteorite recovered in 30 years. Tracked by fireball cameras and collected from a family's driveway within hours, it yielded pristine water and organics matching asteroid material." },
    { name: "Charlottetown meteorite", when: "Jul 25, 2024", year: 2024.56, loc: "Prince Edward Island, Canada", at: [46.289, -63.069], cat: "fall", tags: ["video & audio recorded", "only PEI fall", "chondrite"], url: "https://en.wikipedia.org/wiki/Charlottetown_meteorite",
      desc: "The first meteorite fall ever captured on both video and audio at the moment of impact — a doorbell camera caught the thud in a Charlottetown backyard. It's also the only meteorite fall ever recorded in Prince Edward Island." },
    { name: "2026 Koblenz meteor", when: "Mar 8, 2026", year: 2026.18, loc: "Koblenz, Germany", at: [50.343, 7.548], cat: "fall", tags: ["evening bolide", "roof strike", "3,200+ witness reports"], url: "https://en.wikipedia.org/wiki/2026_Koblenz_meteor",
      desc: "An evening fireball crossed Western Europe and broke up over Germany, punching a football-sized hole through a Koblenz roof — no one was hurt. Over 3,200 people reported the sighting, among the most-witnessed fireballs on record." },
    { name: "Houston meteorite", when: "Mar 21, 2026", year: 2026.22, loc: "Harris County, Texas, USA", at: [29.757, -95.365], cat: "fall", tags: ["roof strike", "about 1 ton", "26 tons of TNT"], url: "https://ares.jsc.nasa.gov/meteorite-falls/events/houston-tx",
      desc: "A rock of about 1 ton broke apart 29 miles above Houston with the energy of about 26 tons of TNT, rattling homes across the region — a fragment punched through a roof in northwest Harris County, bounced off the floor, and came to rest on a bed.",
      checked: { date: "2026-12-24", source: "NASA ARES", url: "https://ares.jsc.nasa.gov/meteorite-falls/events/houston-tx", changed: true } },
    { name: "Jalandhar", when: "Apr 10, 1621", year: 1621, loc: "Punjab, India", at: [31.326, 75.576], cat: "fall", tags: ["oldest Indian fall on record", "forged into royal swords", "Mughal chronicle"], url: "https://en.wikipedia.org/wiki/Jalandhar_meteorite",
      desc: "The oldest documented meteorite fall on the Indian subcontinent — witnessed in 1621 and recorded in the memoirs of Mughal Emperor Jahangir himself, who had the iron forged into a dagger, a knife, and two swords." },
    { name: "Nakhla", when: "Jun 28, 1911", year: 1911, loc: "Abu Hommos, Egypt", at: [31.15, 30.35], cat: "fall", tags: ["Mars meteorite", "apocryphal 'dog' legend", "aqueous history"], url: "https://en.wikipedia.org/wiki/Nakhla_meteorite",
      desc: "One of the first meteorites ever traced to Mars, this stony shower over the Nile Delta is key evidence for water once flowing on the Red Planet. A farmer claimed a fragment vaporized a dog on the spot — a famous story that's never been substantiated." },
    { name: "Zagami", when: "Oct 3, 1962", year: 1962, loc: "Katsina, Nigeria", at: [11.733, 7.083], cat: "fall", tags: ["Mars meteorite", "40 pounds", "seen to fall"], url: "https://en.wikipedia.org/wiki/Zagami_meteorite",
      desc: "This stone buried itself in a farmer's cornfield just 10 feet from where he stood. It was long the largest piece of Mars on Earth, until a 54-pound one was found in Niger in 2023. Its Martian origin, like Nakhla's, was confirmed decades later by matching trapped gases to those measured by NASA's Viking landers." },
    { name: "Valera", when: "Oct 15, 1972", year: 1972, loc: "Trujillo, Venezuela", at: [9.313, -70.607], cat: "fall", tags: ["killed a cow", "first confirmed animal death", "'hammer stone'"], url: "https://skyfallmeteorites.com/education-research/meteorite-wiki/hammer-stones-hammer-falls/valera-the-cow-killer/",
      desc: "The first meteorite fall ever confirmed to kill a living animal — a farmer found his cow dead the morning after a bright flash and a deafening boom lit up the night sky over his field." },
    { name: "Jilin", when: "Mar 8, 1976", year: 1976, loc: "Jilin, China", at: [44, 126.5], cat: "fall", tags: ["largest stony shower", "3,900 lb fragment", "5,767 lb total"], url: "https://meteorites.asu.edu/meteorites/jilin",
      desc: "The largest stony-meteorite shower ever recorded: a booming fireball scattered 138 fragments totaling 2.9 tons across the Chinese countryside, including the single largest stony meteorite mass ever found — a 3,900-pound giant now on display in Jilin." },
    { name: "Mbale", when: "Aug 14, 1992", year: 1992, loc: "Mbale, Uganda", at: [1.067, 34.167], cat: "fall", tags: ["chondrite shower", "boy struck, unharmed", "banana tree saved him"], url: "https://www.space.com/stargazing/meteor-showers/on-this-day-in-space-aug-14-1992-meteorite-shower-hits-uganda",
      desc: "A shower of stone fragments — from crumb-sized to a 60-pound boulder — rained across a Ugandan town; one small piece fell through a banana tree's leaves and bounced off a boy's head without hurting him. Locals treated the stones as a blessing from the heavens." },

    // ── Impact craters ──
    { name: "Barringer (Meteor Crater)", when: "~50,000 yrs ago", year: -50000, loc: "Arizona, USA", at: [35.028, -111.023], cat: "crater", tags: ["0.75 mi crater", "iron", "best-preserved"], url: "https://en.wikipedia.org/wiki/Meteor_Crater",
      desc: "The world's best-preserved impact crater — 0.75 miles wide, 560 feet deep — blasted out ~50,000 years ago by a ~160-foot iron meteorite. Gene Shoemaker's study here helped prove impacts are geological, not volcanic." },
    { name: "Wolfe Creek", when: "~120,000 yrs ago", year: -120000, loc: "Western Australia", at: [-19.172, 127.796], cat: "crater", tags: ["~2,870 ft crater", "iron"], url: "https://en.wikipedia.org/wiki/Wolfe_Creek_Crater",
      desc: "A striking 2,870-foot circular crater in the outback formed by an iron meteorite, long known to the local Jaru people through oral tradition." },
    { name: "Lonar", when: "~50,000 yrs ago", year: -50001, loc: "Maharashtra, India", at: [19.975, 76.507], cat: "crater", tags: ["in basalt", "saline lake", "Mars analog"], url: "https://en.wikipedia.org/wiki/Lonar_Lake",
      desc: "A rare impact crater excavated in volcanic basalt, now a saline-alkaline lake — a valuable analog for impacts into Mars-like basaltic terrain." },
    { name: "Nördlinger Ries", when: "~14.8 million yrs ago", year: -14800000, loc: "Bavaria, Germany", at: [48.883, 10.567], cat: "crater", tags: ["~15 mi", "town inside", "suevite"], url: "https://en.wikipedia.org/wiki/N%C3%B6rdlinger_Ries",
      desc: "A 15-mile crater so weathered that the town of Nördlingen sits within it — its medieval church is built from suevite impact rock studded with microscopic diamonds." },
    { name: "Kaali", when: "~3,500 yrs ago", year: -1500, loc: "Saaremaa, Estonia", at: [58.373, 22.669], cat: "crater", tags: ["crater field", "Bronze Age", "iron"], url: "https://en.wikipedia.org/wiki/Kaali_crater",
      desc: "A cluster of craters formed when an iron meteorite broke up over Estonia in the Bronze Age — likely witnessed, and woven into Baltic and Norse mythology." },
    { name: "Gosses Bluff", when: "~142 million yrs ago", year: -142000000, loc: "Northern Territory, Australia", at: [-23.821, 132.308], cat: "crater", tags: ["~3 mi ring", "eroded", "Jurassic"], url: "https://en.wikipedia.org/wiki/Gosses_Bluff_crater",
      desc: "A dramatic eroded central ring rising from the desert, the remnant of a much larger Jurassic crater and sacred to the Western Arrernte people." },
    { name: "Kamil", when: "<5,000 yrs ago", year: -5000, loc: "New Valley, Egypt", at: [22.018, 26.088], cat: "crater", tags: ["150 ft crater", "rayed structure", "iron"], url: "https://en.wikipedia.org/wiki/Kamil_Crater",
      desc: "One of the freshest, best-preserved small craters on Earth — a compact iron meteorite punched a 150-foot bowl into the Egyptian desert, still ringed by a crisp ray pattern usually only seen on other planets. It went unnoticed by science until satellite imagery flagged it in 2008." },
    { name: "Wabar", when: "~250 yrs ago (undated)", year: -250, loc: "Rub' al Khali, Saudi Arabia", at: [21.503, 50.474], cat: "crater", tags: ["iron meteorite", "Empty Quarter desert", "hunted by Philby"], url: "https://en.wikipedia.org/wiki/Wabar_craters",
      desc: "Hidden deep in Arabia's 'Empty Quarter,' these small craters were gouged by an iron meteorite that fell within the last few centuries. British explorer St John Philby stumbled onto them in 1932 while hunting for the legendary lost city of Ubar." },
    { name: "Tswaing", when: "~220,000 yrs ago", year: -220000, loc: "Gauteng, South Africa", at: [-25.409, 28.083], cat: "crater", tags: ["0.6 mi crater", "salt pan", "'place of salt'"], url: "https://en.wikipedia.org/wiki/Tswaing_Crater",
      desc: "A meteorite 98–160 feet across blasted this 0.6-mile-wide bowl north of Pretoria roughly 220,000 years ago; its floor now holds a shallow salt lake mined for millennia. 'Tswaing' means 'place of salt' in Setswana." },
    { name: "Zhamanshin", when: "~900,000 yrs ago", year: -900000, loc: "Torgai region, Kazakhstan", at: [48.4, 60.967], cat: "crater", tags: ["largest Quaternary crater", "irghizite tektites", "steppe"], url: "https://en.wikipedia.org/wiki/Zhamanshin_crater",
      desc: "The largest confirmed impact crater from within the last 2.6 million years — a scar on the Kazakh steppe whose melted ejecta cooled into distinctive glassy tektites called irghizites, found nowhere else on Earth." },
    { name: "Lake Bosumtwi", when: "~1.07 million yrs ago", year: -1070000, loc: "Ashanti, Ghana", at: [6.506, -1.409], cat: "crater", tags: ["6.5 mi crater", "sacred lake", "tektite source"], url: "https://en.wikipedia.org/wiki/Lake_Bosumtwi",
      desc: "One of the best-preserved young impact structures on Earth, this 1.07-million-year-old crater is now filled by Ghana's only natural lake — sacred to the Ashanti people as where souls bid farewell to the goddess Asase Ya. Its ejecta scattered glassy tektites as far as the Ivory Coast." },

    // ── Great finds ──
    { name: "Hoba", when: "Found 1920", year: 1920, loc: "Grootfontein, Namibia", at: [-19.593, 17.934], cat: "find", tags: ["largest meteorite", "~66 tons", "iron"], url: "https://en.wikipedia.org/wiki/Hoba_meteorite",
      desc: "The largest known intact meteorite and the most massive natural piece of iron on Earth's surface — ~66 tons of iron-nickel that never left its landing spot. Now a national monument." },
    { name: "Cape York (Ahnighito)", when: "Found 1894", year: 1894, loc: "Greenland", at: [76.133, -64.933], cat: "find", tags: ["~31 t fragment", "Inuit tools", "iron"], url: "https://en.wikipedia.org/wiki/Cape_York_meteorite",
      desc: "A giant iron whose fragments — including the 34-ton 'Ahnighito' — were used by the Inuit for tools for centuries before Robert Peary hauled them to New York's American Museum of Natural History." },
    { name: "Campo del Cielo (El Chaco)", when: "Known since ~1576", year: 1576, loc: "Chaco, Argentina", at: [-27.633, -61.7], cat: "find", tags: ["crater field", "~28 t fragment", "iron"], url: "https://en.wikipedia.org/wiki/Campo_del_Cielo",
      desc: "An ancient Argentine crater field ~4,000–5,000 years old; its iron masses include the ~31-ton 'El Chaco', among the heaviest single meteorites ever found." },
    { name: "Willamette", when: "Found 1902", year: 1902, loc: "Oregon, USA", at: [45.367, -122.583], cat: "find", tags: ["~17 tons", "iron", "'Tomanowos'"], url: "https://en.wikipedia.org/wiki/Willamette_Meteorite",
      desc: "The largest meteorite found in the US — a 17-ton iron sacred to the Clackamas people as 'Tomanowos', and a continuing touchstone in cultural-repatriation discussions." },
    { name: "Bacubirito", when: "Found 1863", year: 1863, loc: "Sinaloa, Mexico", at: [26.2, -107.833], cat: "find", tags: ["~22 tons", "iron", "~13 ft long"], url: "https://en.wikipedia.org/wiki/Bacubirito_meteorite",
      desc: "One of the longest meteorites known — a ~22-ton iron mass nearly 13 feet long, now displayed in Culiacán, Mexico." },
    { name: "Gibeon", when: "Known since prehistory", year: 1836, loc: "Namibia", at: [-25.333, 18], cat: "find", tags: ["iron", "Widmanstätten", "jewelry"], url: "https://en.wikipedia.org/wiki/Gibeon_(meteorite)",
      desc: "A large strewn field of iron meteorites famous for its beautiful Widmanstätten crystal pattern, widely used in jewelry and watch dials." },
    { name: "Allan Hills 84001", when: "Found 1984", year: 1984, loc: "Antarctica (from Mars)", at: [-76.92, 156.774], cat: "find", tags: ["from Mars", "'fossil' debate", "astrobiology"], url: "https://en.wikipedia.org/wiki/Allan_Hills_84001",
      desc: "A meteorite blasted off Mars and found in Antarctica that made global headlines in 1996 when NASA scientists reported possible microfossils — claims now widely doubted, but which helped launch modern astrobiology." },
    { name: "Nantan", when: "Fell 1516", year: 1516, loc: "Guangxi, China", at: [25.1, 107.7], cat: "find", tags: ["witnessed 1516 fireball", "recovered from 1958", "10 tons total"], url: "https://en.wikipedia.org/wiki/Nantan_meteorite",
      desc: "A brilliant fireball lit up Guangxi province in 1516, but the iron rain it scattered went unrecovered for over four centuries — a systematic village-by-village search launched in 1958 eventually turned up 10 tons of fragments, the largest weighing 2.2 tons." },
    { name: "Gancedo", when: "Found 2016", year: 2016, loc: "Chaco, Argentina", at: [-27.633, -61.7], cat: "find", tags: ["34 tons", "among the three heaviest", "Campo del Cielo field"], url: "https://en.wikipedia.org/wiki/Gancedo_(meteorite)",
      desc: "Pulled from the same ancient strewn field as El Chaco, this 34-ton iron mass sat buried and undetected until 2016. Only Namibia's Hoba is clearly heavier; Ahnighito, the big Cape York iron in New York, weighs almost exactly the same." },
  ];

  /* When/where filters (event-filters.js). `at` is each entry's [lat, lon] from
     its Wikipedia/Wikidata article (looked up 2026-12-02); entries without one
     still filter by region (from `loc`) but can't be "near my place".
     Filled 2026-12-03: predicted impacts use the NASA/JPL CNEOS fireball entry
     where one exists (TC3, LA, MO, EB5, RW1 2024, UQ), else Wikipedia's "List of
     predicted asteroid impacts on Earth" (citing the MPECs); Aguas Zarcas, Jilin
     and Mbale from Wikidata. The Meteoritical Bulletin blocks scripts, so Hamburg
     (Strawberry Lake), Koblenz (Güls), Houston, Jalandhar, Valera and Gancedo
     (Campo del Cielo field) use the named place's coordinates: a few km off,
     well inside the 500 mi radius. */
  const EF = window.EventFilters, NEAR_MI = 500;
  for (const e of EVENTS) { e.region = EF.worldRegion({ text: e.loc }); e.away = EF.away(e.at); }
  let inWhen = () => true, inWhere = () => true;

  let activeCat = "all", query = "", sortBy = "recent", expanded = false;
  const COLLAPSE_ROWS = 3;  // rows of tiles shown before the "show all" expander

  /* ---- stats ---- */
  function renderStats() {
    const counts = {};
    for (const e of EVENTS) counts[e.cat] = (counts[e.cat] || 0) + 1;
    $("#impStats").innerHTML = [
      [EVENTS.length, "Cataloged"],
      [counts.fall || 0, "Witnessed falls"],
      [counts.predicted || 0, "Predicted impacts"],
      [counts.crater || 0, "Craters"],
      [counts.airburst || 0, "Airbursts"],
    ].map(([n, l]) => `<div class="imp-stat"><b>${n}</b><span>${esc(l)}</span></div>`).join("");
  }

  /* ---- filter chips ---- */
  function renderChips() {
    const counts = {};
    for (const e of EVENTS) counts[e.cat] = (counts[e.cat] || 0) + 1;
    const chip = (id, label, n, active) =>
      `<button class="imp-chip ${active ? "active" : ""}" data-cat="${id}" type="button">${esc(label)}<span class="n">${n}</span></button>`;
    $("#impFilter").innerHTML =
      chip("all", "All", EVENTS.length, activeCat === "all") +
      CATS.map(([id, label]) => chip(id, label, counts[id] || 0, activeCat === id)).join("");
    $("#impFilter").querySelectorAll(".imp-chip").forEach((b) =>
      b.addEventListener("click", () => { activeCat = b.dataset.cat; expanded = false; renderChips(); renderGrid(); }));
  }

  function matches(e) {
    if (activeCat !== "all" && e.cat !== activeCat) return false;
    if (!inWhen(e.year) || !inWhere(e)) return false;
    if (!query) return true;
    const hay = `${e.name} ${e.loc} ${e.when} ${e.desc} ${e.tags.join(" ")} ${CAT_LABEL[e.cat]}`.toLowerCase();
    return hay.includes(query);
  }

  function sortList(list) {
    const by = {
      recent: (a, b) => b.year - a.year || a.name.localeCompare(b.name),
      oldest: (a, b) => a.year - b.year || a.name.localeCompare(b.name),
      name:   (a, b) => a.name.localeCompare(b.name),
      cat:    (a, b) => CAT_LABEL[a.cat].localeCompare(CAT_LABEL[b.cat]) || b.year - a.year,
    };
    return list.slice().sort(by[sortBy] || by.recent);
  }

  function card(e) {
    const tags = e.tags.map((t) => `<span class="imp-tag">${esc(t)}</span>`).join("");
    return `
      <article class="card imp-card cat-${e.cat}">
        <div class="imp-card-head">
          <h3>${esc(e.name)}</h3>
          <span class="imp-when">${esc(e.when)}</span>
          ${Provenance.chip(e.checked, "imp-updated")}
        </div>
        <div class="imp-loc">📍 ${esc(e.loc)}${$("#impWhere").value === "near" && e.away != null ? ` · ${Math.round(e.away).toLocaleString()} mi from you` : ""} · <span class="imp-badge">${esc(BADGE[e.cat])}</span></div>
        <p class="imp-desc">${esc(e.desc)}</p>
        <div class="imp-foot">
          <div class="imp-tags">${tags}</div>
          <a class="imp-link" href="${esc(e.url)}" target="_blank" rel="noopener">Read more ↗</a>
        </div>
        ${Provenance.line(e.checked, "imp-checked")}
      </article>`;
  }

  // How many tile columns the grid currently resolves to (depends on viewport).
  function gridColumns() {
    const tpl = getComputedStyle($("#impGrid")).gridTemplateColumns;
    return Math.max(1, tpl ? tpl.split(" ").filter(Boolean).length : 1);
  }

  function renderGrid() {
    const list = sortList(EVENTS.filter(matches));
    $("#impCount").textContent = `${list.length} of ${EVENTS.length} shown`;
    const grid = $("#impGrid");
    if (!list.length) {
      grid.innerHTML = `<div class="imp-err">No events match. Try a broader search, another category, a wider date range or another region.</div>`;
      $("#impExpand").innerHTML = "";
      return;
    }
    grid.innerHTML = list.map(card).join("");
    // Collapse to a few rows by default; hide the overflow tiles until expanded.
    const limit = gridColumns() * COLLAPSE_ROWS;
    const collapsible = list.length > limit;
    if (collapsible && !expanded) {
      [...grid.children].forEach((el, i) => { if (i >= limit) el.style.display = "none"; });
    }
    $("#impExpand").innerHTML = collapsible
      ? `<button type="button" class="imp-expand-btn">${expanded
          ? "Show less <span class=\"caret\">▴</span>"
          : `Show all ${list.length} <span class="caret">▾</span>`}</button>`
      : "";
  }

  /* ---- wire up ---- */
  $("#impSearch").addEventListener("input", (ev) => { query = ev.target.value.trim().toLowerCase(); expanded = false; renderGrid(); });
  $("#impSort").addEventListener("change", (ev) => { sortBy = ev.target.value; expanded = false; renderGrid(); });
  $("#impExpand").addEventListener("click", (ev) => {
    if (!ev.target.closest(".imp-expand-btn")) return;
    expanded = !expanded;
    renderGrid();
  });
  // Column count changes with viewport width — re-collapse to the right tile count.
  let rsz;
  window.addEventListener("resize", () => {
    if (expanded) return;
    clearTimeout(rsz);
    rsz = setTimeout(renderGrid, 150);
  });

  const regrid = () => { expanded = false; renderGrid(); };
  inWhen = EF.when({ select: $("#impWhen"), range: $("#impRange"), kind: "year", onChange: regrid });
  inWhere = EF.where({ select: $("#impWhere"), regions: EF.WORLD_REGIONS, items: EVENTS, nearMi: NEAR_MI, onChange: regrid });
  renderStats();
  renderChips();
  renderGrid();
})();
