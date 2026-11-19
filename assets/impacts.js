/* Impacts — meteorites, craters and airbursts that have struck Earth, plus
   the live fireball/bolide feed. The historical catalogue is curated, static
   data (the old NASA Socrata "Meteorite Landings" API was retired). Recent
   atmospheric impacts come live from NASA/JPL CNEOS via the same-origin
   /api/fireball proxy. Each section renders independently. */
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
    { name: "Chicxulub", when: "~66 million yrs ago", year: -66000000, loc: "Yucatán Peninsula, Mexico", cat: "extinction", tags: ["~10 km asteroid", "180 km crater", "K–Pg extinction"], url: "https://en.wikipedia.org/wiki/Chicxulub_crater",
      desc: "The impact that ended the age of dinosaurs. A ~10–15 km asteroid struck the shallow sea off Yucatán, carving a 180 km crater and triggering the Cretaceous–Paleogene extinction that wiped out ~75% of species. Drill cores from the peak ring still reveal the first minutes after impact." },
    { name: "Vredefort", when: "~2.02 billion yrs ago", year: -2020000000, loc: "Free State, South Africa", cat: "extinction", tags: ["largest verified crater", "up to 300 km", "Paleoproterozoic"], url: "https://en.wikipedia.org/wiki/Vredefort_impact_structure",
      desc: "The largest confirmed impact structure on Earth. Modelling published in 2022 raised the impactor estimate to 20–25 km — a 15 km body could only have cut a 172 km crater, far short of the ~250 km structure the rocks record. Erosion has stripped the rim, but the multi-ring scar is traceable up to 300 km across. A UNESCO World Heritage Site." },
    { name: "Sudbury Basin", when: "~1.85 billion yrs ago", year: -1850000000, loc: "Ontario, Canada", cat: "extinction", tags: ["~130 km", "nickel ore", "Paleoproterozoic"], url: "https://en.wikipedia.org/wiki/Sudbury_Basin",
      desc: "One of the oldest and largest impact structures. The Sudbury event melted the crust and concentrated nickel–copper ores mined for over a century — a rare impact with a major economic legacy." },
    { name: "Manicouagan", when: "~214 million yrs ago", year: -214000000, loc: "Québec, Canada", cat: "extinction", tags: ["~100 km", "'eye of Québec'", "Triassic"], url: "https://en.wikipedia.org/wiki/Manicouagan_Reservoir",
      desc: "A ~100 km Late-Triassic crater now ringed by a circular lake, one of the best-preserved large impact structures — easily spotted from orbit." },
    { name: "Popigai", when: "~35 million yrs ago", year: -35000000, loc: "Siberia, Russia", cat: "extinction", tags: ["~100 km", "impact diamonds", "Eocene"], url: "https://en.wikipedia.org/wiki/Popigai_crater",
      desc: "A ~100 km Siberian crater whose shocked graphite became vast deposits of impact diamonds, part of a cluster of late-Eocene impacts." },
    { name: "Chesapeake Bay", when: "~35 million yrs ago", year: -35000001, loc: "Virginia, USA", cat: "extinction", tags: ["~40 km", "buried", "Eocene"], url: "https://en.wikipedia.org/wiki/Chesapeake_Bay_impact_crater",
      desc: "A buried ~40 km crater beneath Chesapeake Bay from the same late-Eocene spike as Popigai; it still affects groundwater salinity in coastal Virginia." },

    // ── Airbursts ──
    { name: "Tunguska event", when: "30 June 1908", year: 1908, loc: "Podkamennaya Tunguska, Siberia", cat: "airburst", tags: ["airburst", "~50–60 m", "2,000 km² flattened"], url: "https://en.wikipedia.org/wiki/Tunguska_event",
      desc: "The largest impact event in recorded history. A ~50–60 m object exploded ~5–10 km above the taiga with the energy of ~10–15 megatons, flattening ~80 million trees across 2,000 km². No crater formed." },
    { name: "Chelyabinsk meteor", when: "15 Feb 2013", year: 2013, loc: "Chelyabinsk Oblast, Russia", cat: "airburst", tags: ["airburst", "~20 m", "~1,500 injured"], url: "https://en.wikipedia.org/wiki/Chelyabinsk_meteor",
      desc: "A ~20 m asteroid entered over Russia at ~19 km/s and exploded with ~500 kt of energy. The shockwave shattered windows across the city, injuring ~1,500 people — the most-recorded and best-studied airburst ever, caught on countless dashcams." },
    { name: "Bering Sea bolide", when: "18 Dec 2018", year: 2018, loc: "Bering Sea", cat: "airburst", tags: ["airburst", "~10 m", "~173 kt"], url: "https://en.wikipedia.org/wiki/Kamchatka_meteor",
      desc: "A ~10 m asteroid detonated over the Bering Sea with ~173 kt energy — the second-largest airburst since Tunguska — yet went almost unnoticed until satellite and infrasound data revealed it days later." },

    // ── Predicted impacts (asteroids spotted before they hit — a very short
    //    list that only began in 2008 and has grown quickly since) ──
    { name: "2008 TC3", when: "7 Oct 2008", year: 2008.77, loc: "Nubian Desert, Sudan", cat: "predicted", tags: ["first predicted impact", "~4 m", "Almahata Sitta"], url: "https://en.wikipedia.org/wiki/2008_TC3",
      desc: "The first asteroid ever spotted before it hit Earth. Found just 19 hours out, the ~4 m rock exploded over Sudan's Nubian Desert and scattered the Almahata Sitta meteorites — stones later found to contain minerals never before seen in nature." },
    { name: "2014 AA", when: "2 Jan 2014", year: 2014.01, loc: "Atlantic Ocean", cat: "predicted", tags: ["second predicted impact", "~3 m", "no debris recovered"], url: "https://en.wikipedia.org/wiki/2014_AA",
      desc: "The second asteroid ever detected before impact — found only hours out and lost again before its atmospheric entry over the Atlantic could be pinned down closely enough to search for debris. A reminder that even a 'successful' prediction can give very little warning." },
    { name: "2018 LA", when: "2 Jun 2018", year: 2018.42, loc: "Kalahari Desert, Botswana", cat: "predicted", tags: ["third predicted impact", "Motopi Pan meteorites", "found by drone"], url: "https://en.wikipedia.org/wiki/2018_LA",
      desc: "Spotted 8 hours before impact, this small asteroid broke up over the Kalahari and dropped the Motopi Pan meteorites — among the first ever recovered with help from a drone survey, proving a predicted strewn field could be searched from telescope tracking alone." },
    { name: "2019 MO", when: "22 Jun 2019", year: 2019.47, loc: "Caribbean Sea, near Puerto Rico", cat: "predicted", tags: ["fourth predicted impact", "~4 m", "no debris recovered"], url: "https://en.wikipedia.org/wiki/2019_MO",
      desc: "Discovered by the ATLAS survey just 12 hours before it burned up over the Caribbean, this small asteroid showed that automated sky-scanning telescopes built to catch dangerous asteroids can also catch the harmless ones on their way in." },
    { name: "2022 EB5", when: "11 Mar 2022", year: 2022.19, loc: "Arctic Ocean, near Iceland", cat: "predicted", tags: ["fifth predicted impact", "~2 m", "2-hour warning"], url: "https://www.esa.int/Space_Safety/Planetary_Defence/Fifth_asteroid_ever_discovered_before_impact",
      desc: "Found only two hours before impact, this ~2 m rock burned up over the Arctic Ocean north of Iceland — infrasound stations picked up the blast, closing the loop between a telescope's prediction and a physical confirmation." },
    { name: "2022 WJ1", when: "19 Nov 2022", year: 2022.88, loc: "Golden Horseshoe, Ontario, Canada", cat: "predicted", tags: ["sixth predicted impact", "~1 m", "under 4-hour warning"], url: "https://en.wikipedia.org/wiki/2022_WJ1",
      desc: "Discovered less than four hours before impact, this roughly 1 m rock lit up the sky over Southern Ontario — one of the shortest warning times on record for a confirmed predicted impact." },
    { name: "2023 CX1", when: "13 Feb 2023", year: 2023.12, loc: "Normandy, France", cat: "predicted", tags: ["seventh predicted impact", "Saint-Pierre-le-Viger meteorites", "revised size models"], url: "https://en.wikipedia.org/wiki/2023_CX1",
      desc: "Detected seven hours out, this small asteroid broke up over Normandy and dropped fragments recovered within days. It turned out smaller than brightness models predicted, prompting researchers to revisit how they estimate an incoming asteroid's size." },
    { name: "2024 BX1", when: "21 Jan 2024", year: 2024.05, loc: "near Berlin, Germany", cat: "predicted", tags: ["eighth predicted impact", "Ribbeck meteorites", "3-hour warning"], url: "https://en.wikipedia.org/wiki/2024_BX1",
      desc: "Spotted three hours before impact, this small asteroid streaked over Berlin and scattered dozens of stones — the Ribbeck meteorites — across the German countryside, quickly recovered thanks to a tightly modeled strewn field." },
    { name: "2024 RW1", when: "4 Sep 2024", year: 2024.68, loc: "Luzon Strait, Philippines", cat: "predicted", tags: ["ninth predicted impact", "~1 m", "green fireball"], url: "https://en.wikipedia.org/wiki/2024_RW1",
      desc: "Caught hours before entry by the Catalina Sky Survey, this roughly 1 m object burned up in a brilliant green fireball over the Philippines — green usually points to nickel-rich metal burning up in the upper atmosphere." },
    { name: "2024 UQ", when: "22 Oct 2024", year: 2024.81, loc: "Northeast Pacific, off California", cat: "predicted", tags: ["tenth predicted impact", "~1 m", "reported only after impact"], url: "https://neo.ssa.esa.int/past-impactors/2024uq", checked: { date: "2026-11-18", source: "ESA NEOCC", url: "https://neo.ssa.esa.int/past-impactors/2024uq", changed: true },
      desc: "Caught by the ATLAS survey in Hawaii less than two hours before it burned up over the Pacific — but the detection sat near the edge between two survey fields and was not reported until after the impact. It still counts: the object was seen in space first, and US weather satellites recorded the fireball." },
    { name: "2024 XA1", when: "3 Dec 2024", year: 2024.92, loc: "Sakha Republic, Siberia, Russia", cat: "predicted", tags: ["eleventh predicted impact", "~1,000 km from Tunguska", "10-hour warning"], url: "https://en.wikipedia.org/wiki/2024_XA1",
      desc: "Found ten hours before impact, this small meteoroid fell over a remote stretch of Siberia roughly 1,000 km from where the Tunguska object detonated 116 years earlier — closing out a year with more predicted impacts than any before it." },
    { name: "2026 JN4", when: "15 May 2026", year: 2026.37, loc: "between northern Australia and New Guinea", cat: "predicted", tags: ["12th predicted impact", "~0.6–1.4 m", "~3-hour warning"], url: "https://neo.ssa.esa.int/past-impactors/2026jn4", checked: { date: "2026-11-18", source: "ESA NEOCC", url: "https://neo.ssa.esa.int/past-impactors/2026jn4", changed: true },
      desc: "Found by a JPL team using synthetic tracking — stacking many short exposures to pull out a faint, fast-moving dot, the first impactor caught that way — about three hours before it hit. The short warning left the entry zone too wide to search, and no instrument recorded it: the only confirmation is one witness in Darwin who saw a bright fireball at the expected time and direction." },
    { name: "2026 RW1", when: "6 Sep 2026", year: 2026.68, loc: "Indian Ocean, off northwest Australia", cat: "predicted", tags: ["13th predicted impact", "~0.6–1.3 m", "~7-hour warning"], url: "https://www.skyatnightmagazine.com/news/asteroid-2026-rw1-impact",
      desc: "Spotted by the Mount Lemmon Survey in Arizona roughly seven hours before it burned up over the Indian Ocean — counted as the 13th asteroid ever found before striking Earth. Size estimates run from about 0.6 to 1.3 m. Early commentary suggests it may be the first Aten-group asteroid caught in space before impact; the earlier twelve were all Apollo-group, but that claim is still tentative." },

    // ── Witnessed falls ──
    { name: "Ensisheim", when: "7 Nov 1492", year: 1492, loc: "Alsace, France", cat: "fall", tags: ["oldest preserved fall", "127 kg", "stony"], url: "https://en.wikipedia.org/wiki/Ensisheim_(meteorite)",
      desc: "The oldest meteorite fall in the Western world with a preserved, dated specimen. A 127 kg stone fell in a wheat field, was read as an omen by Emperor Maximilian, and pieces survive to this day." },
    { name: "Sikhote-Alin", when: "12 Feb 1947", year: 1947, loc: "Primorye, Russia", cat: "fall", tags: ["iron", "~70 tonnes", "crater field"], url: "https://en.wikipedia.org/wiki/Sikhote-Alin_meteorite",
      desc: "One of the largest observed iron falls. A ~70-tonne body broke up over the Sikhote-Alin Mountains, blasting dozens of small craters and scattering shrapnel-like fragments prized by collectors." },
    { name: "Allende", when: "8 Feb 1969", year: 1969, loc: "Chihuahua, Mexico", cat: "fall", tags: ["carbonaceous CV3", "oldest solids", "4.567 Byr"], url: "https://en.wikipedia.org/wiki/Allende_meteorite",
      desc: "The most-studied meteorite in history. This carbonaceous chondrite scattered over Mexico and is rich in calcium–aluminium inclusions — the oldest solids in the solar system at ~4.567 billion years." },
    { name: "Murchison", when: "28 Sep 1969", year: 1969.5, loc: "Victoria, Australia", cat: "fall", tags: ["carbonaceous", "amino acids", "presolar grains"], url: "https://en.wikipedia.org/wiki/Murchison_meteorite",
      desc: "A cornerstone of astrobiology: it carries dozens of amino acids and other organics, plus grains older than the Sun — evidence that life's building blocks form in space." },
    { name: "Tagish Lake", when: "18 Jan 2000", year: 2000, loc: "British Columbia, Canada", cat: "fall", tags: ["carbonaceous", "kept frozen", "pristine"], url: "https://en.wikipedia.org/wiki/Tagish_Lake_(meteorite)",
      desc: "Fragments fell onto a frozen lake and were collected without bare hands and kept frozen — among the most pristine carbonaceous meteorites ever studied, rich in organics." },
    { name: "Park Forest", when: "26 Mar 2003", year: 2003, loc: "Illinois, USA", cat: "fall", tags: ["urban fall", "hit homes"], url: "https://en.wikipedia.org/wiki/Park_Forest_(meteorite)",
      desc: "One of the most densely populated areas ever struck by a meteorite shower; stones crashed through roofs in suburban Chicago, making it a thoroughly documented urban fall." },
    { name: "Carancas", when: "15 Sep 2007", year: 2007, loc: "Puno, Peru", cat: "fall", tags: ["fresh 13 m crater", "stony", "fumes"], url: "https://en.wikipedia.org/wiki/Carancas_impact_event",
      desc: "A rare case of a stony meteorite surviving intact to blast a 13 m crater near Lake Titicaca, ejecting groundwater and boiling mud; nearby residents reported nausea from the fumes." },
    { name: "Sutter's Mill", when: "22 Apr 2012", year: 2012, loc: "California, USA", cat: "fall", tags: ["carbonaceous CM", "recovered in days"], url: "https://en.wikipedia.org/wiki/Sutter%27s_Mill_meteorite",
      desc: "A bright daytime fireball over California's Gold Country dropped rare carbonaceous fragments — recovered within days, before rain — preserving pristine organics for analysis." },
    { name: "Hamburg", when: "16 Jan 2018", year: 2018.1, loc: "Michigan, USA", cat: "fall", tags: ["fell on ice", "quick recovery"], url: "https://www.fieldmuseum.org/about/press/fireball-meteorite-contains-pristine-extraterrestrial-organic-compounds",
      desc: "A fireball over Michigan dropped stones onto frozen lakes; rapid recovery from the ice kept them pristine, and study revealed thousands of ancient organic compounds." },
    { name: "Aguas Zarcas", when: "23 Apr 2019", year: 2019, loc: "Alajuela, Costa Rica", cat: "fall", tags: ["carbonaceous CM2", "'mud ball'", "organics"], url: "https://meteorites.asu.edu/news/aguas-zarcas",
      desc: "A spectacular carbonaceous fall over Costa Rica that delivered kilograms of organic-rich 'mud ball' meteorite — eagerly studied (and traded) for its pristine amino acids and water." },
    { name: "Winchcombe", when: "28 Feb 2021", year: 2021, loc: "Gloucestershire, England", cat: "fall", tags: ["carbonaceous CM2", "driveway", "camera-tracked"], url: "https://en.wikipedia.org/wiki/Winchcombe_meteorite",
      desc: "The first UK meteorite recovered in 30 years. Tracked by fireball cameras and collected from a family's driveway within hours, it yielded pristine water and organics matching asteroid material." },
    { name: "Charlottetown meteorite", when: "25 Jul 2024", year: 2024.56, loc: "Prince Edward Island, Canada", cat: "fall", tags: ["video & audio recorded", "only PEI fall", "chondrite"], url: "https://en.wikipedia.org/wiki/Charlottetown_meteorite",
      desc: "The first meteorite fall ever captured on both video and audio at the moment of impact — a doorbell camera caught the thud in a Charlottetown backyard. It's also the only meteorite fall ever recorded in Prince Edward Island." },
    { name: "2026 Koblenz meteor", when: "8 Mar 2026", year: 2026.18, loc: "Koblenz, Germany", cat: "fall", tags: ["evening bolide", "roof strike", "3,200+ witness reports"], url: "https://en.wikipedia.org/wiki/2026_Koblenz_meteor",
      desc: "An evening fireball crossed Western Europe and broke up over Germany, punching a football-sized hole through a Koblenz roof — no one was hurt. Over 3,200 people reported the sighting, among the most-witnessed fireballs on record." },
    { name: "Houston meteorite", when: "21 Mar 2026", year: 2026.22, loc: "Harris County, Texas, USA", cat: "fall", tags: ["roof strike", "~1 tonne", "~26 kt airburst"], url: "https://ares.jsc.nasa.gov/meteorite-falls/events/houston-tx",
      desc: "A roughly 1-tonne rock broke apart 29 miles above Houston with the energy of ~26 tons of TNT, rattling homes across the region — a fragment punched through a roof in northwest Harris County, bounced off the floor, and came to rest on a bed." },
    { name: "Jalandhar", when: "10 Apr 1621", year: 1621, loc: "Punjab, India", cat: "fall", tags: ["oldest Indian fall on record", "forged into royal swords", "Mughal chronicle"], url: "https://en.wikipedia.org/wiki/Jalandhar_meteorite",
      desc: "The oldest documented meteorite fall on the Indian subcontinent — witnessed in 1621 and recorded in the memoirs of Mughal Emperor Jahangir himself, who had the iron forged into a dagger, a knife, and two swords." },
    { name: "Nakhla", when: "28 Jun 1911", year: 1911, loc: "Abu Hommos, Egypt", cat: "fall", tags: ["Mars meteorite", "apocryphal 'dog' legend", "aqueous history"], url: "https://en.wikipedia.org/wiki/Nakhla_meteorite",
      desc: "One of the first meteorites ever traced to Mars, this stony shower over the Nile Delta is key evidence for water once flowing on the Red Planet. A farmer claimed a fragment vaporized a dog on the spot — a famous story that's never been substantiated." },
    { name: "Zagami", when: "3 Oct 1962", year: 1962, loc: "Katsina, Nigeria", cat: "fall", tags: ["Mars meteorite", "largest known", "18 kg recovered"], url: "https://en.wikipedia.org/wiki/Zagami_meteorite",
      desc: "The largest Martian meteorite ever recovered on Earth, this stone embedded itself in a farmer's cornfield just 10 feet from where he stood. Its Martian origin, like Nakhla's, was confirmed decades later by matching trapped gases to those measured by NASA's Viking landers." },
    { name: "Valera", when: "15 Oct 1972", year: 1972, loc: "Trujillo, Venezuela", cat: "fall", tags: ["killed a cow", "first confirmed animal death", "'hammer stone'"], url: "https://skyfallmeteorites.com/education-research/meteorite-wiki/hammer-stones-hammer-falls/valera-the-cow-killer/",
      desc: "The first meteorite fall ever confirmed to kill a living animal — a farmer found his cow dead the morning after a bright flash and a deafening boom lit up the night sky over his field." },
    { name: "Jilin", when: "8 Mar 1976", year: 1976, loc: "Jilin, China", cat: "fall", tags: ["largest stony shower", "1,770 kg fragment", "2,616 kg total"], url: "https://meteorites.asu.edu/meteorites/jilin",
      desc: "The largest stony-meteorite shower ever recorded: a booming fireball scattered 138 fragments totalling 2.6 tonnes across the Chinese countryside, including the single largest stony meteorite mass ever found — a 1,770 kg giant now on display in Jilin." },
    { name: "Mbale", when: "14 Aug 1992", year: 1992, loc: "Mbale, Uganda", cat: "fall", tags: ["chondrite shower", "boy struck, unharmed", "banana tree saved him"], url: "https://www.space.com/stargazing/meteor-showers/on-this-day-in-space-aug-14-1992-meteorite-shower-hits-uganda",
      desc: "A shower of stone fragments — from crumb-sized to a 27 kg boulder — rained across a Ugandan town; one small piece fell through a banana tree's leaves and bounced off a boy's head without hurting him. Locals treated the stones as a blessing from the heavens." },

    // ── Impact craters ──
    { name: "Barringer (Meteor Crater)", when: "~50,000 yrs ago", year: -50000, loc: "Arizona, USA", cat: "crater", tags: ["1.2 km crater", "iron", "best-preserved"], url: "https://en.wikipedia.org/wiki/Meteor_Crater",
      desc: "The world's best-preserved impact crater — 1.2 km wide, 170 m deep — blasted out ~50,000 years ago by a ~50 m iron meteorite. Gene Shoemaker's study here helped prove impacts are geological, not volcanic." },
    { name: "Wolfe Creek", when: "~120,000 yrs ago", year: -120000, loc: "Western Australia", cat: "crater", tags: ["~875 m crater", "iron"], url: "https://en.wikipedia.org/wiki/Wolfe_Creek_Crater",
      desc: "A striking 875 m circular crater in the outback formed by an iron meteorite, long known to the local Jaru people through oral tradition." },
    { name: "Lonar", when: "~50,000 yrs ago", year: -50001, loc: "Maharashtra, India", cat: "crater", tags: ["in basalt", "saline lake", "Mars analog"], url: "https://en.wikipedia.org/wiki/Lonar_Lake",
      desc: "A rare impact crater excavated in volcanic basalt, now a saline-alkaline lake — a valuable analog for impacts into Mars-like basaltic terrain." },
    { name: "Nördlinger Ries", when: "~14.8 million yrs ago", year: -14800000, loc: "Bavaria, Germany", cat: "crater", tags: ["~24 km", "town inside", "suevite"], url: "https://en.wikipedia.org/wiki/N%C3%B6rdlinger_Ries",
      desc: "A 24 km crater so weathered that the town of Nördlingen sits within it — its medieval church is built from suevite impact rock studded with microscopic diamonds." },
    { name: "Kaali", when: "~3,500 yrs ago", year: -1500, loc: "Saaremaa, Estonia", cat: "crater", tags: ["crater field", "Bronze Age", "iron"], url: "https://en.wikipedia.org/wiki/Kaali_crater",
      desc: "A cluster of craters formed when an iron meteorite broke up over Estonia in the Bronze Age — likely witnessed, and woven into Baltic and Norse mythology." },
    { name: "Gosses Bluff", when: "~142 million yrs ago", year: -142000000, loc: "Northern Territory, Australia", cat: "crater", tags: ["~5 km ring", "eroded", "Jurassic"], url: "https://en.wikipedia.org/wiki/Gosses_Bluff_crater",
      desc: "A dramatic eroded central ring rising from the desert, the remnant of a much larger Jurassic crater and sacred to the Western Arrernte people." },
    { name: "Kamil", when: "<5,000 yrs ago", year: -5000, loc: "New Valley, Egypt", cat: "crater", tags: ["45 m crater", "rayed structure", "iron"], url: "https://en.wikipedia.org/wiki/Kamil_Crater",
      desc: "One of the freshest, best-preserved small craters on Earth — a compact iron meteorite punched a 45 m bowl into the Egyptian desert, still ringed by a crisp ray pattern usually only seen on other planets. It went unnoticed by science until satellite imagery flagged it in 2008." },
    { name: "Wabar", when: "~250 yrs ago (undated)", year: -250, loc: "Rub' al Khali, Saudi Arabia", cat: "crater", tags: ["iron meteorite", "Empty Quarter desert", "hunted by Philby"], url: "https://en.wikipedia.org/wiki/Wabar_craters",
      desc: "Hidden deep in Arabia's 'Empty Quarter,' these small craters were gouged by an iron meteorite that fell within the last few centuries. British explorer St John Philby stumbled onto them in 1932 while hunting for the legendary lost city of Ubar." },
    { name: "Tswaing", when: "~220,000 yrs ago", year: -220000, loc: "Gauteng, South Africa", cat: "crater", tags: ["1 km crater", "salt pan", "'place of salt'"], url: "https://en.wikipedia.org/wiki/Tswaing_Crater",
      desc: "A meteorite 30–50 m across blasted this kilometre-wide bowl north of Pretoria roughly 220,000 years ago; its floor now holds a shallow salt lake mined for millennia. 'Tswaing' means 'place of salt' in Setswana." },
    { name: "Zhamanshin", when: "~900,000 yrs ago", year: -900000, loc: "Torgai region, Kazakhstan", cat: "crater", tags: ["largest Quaternary crater", "irghizite tektites", "steppe"], url: "https://en.wikipedia.org/wiki/Zhamanshin_crater",
      desc: "The largest confirmed impact crater from within the last 2.6 million years — a scar on the Kazakh steppe whose melted ejecta cooled into distinctive glassy tektites called irghizites, found nowhere else on Earth." },
    { name: "Lake Bosumtwi", when: "~1.07 million yrs ago", year: -1070000, loc: "Ashanti, Ghana", cat: "crater", tags: ["10.5 km crater", "sacred lake", "tektite source"], url: "https://en.wikipedia.org/wiki/Lake_Bosumtwi",
      desc: "One of the best-preserved young impact structures on Earth, this 1.07-million-year-old crater is now filled by Ghana's only natural lake — sacred to the Ashanti people as where souls bid farewell to the goddess Asase Ya. Its ejecta scattered glassy tektites as far as the Ivory Coast." },

    // ── Great finds ──
    { name: "Hoba", when: "Found 1920", year: 1920, loc: "Grootfontein, Namibia", cat: "find", tags: ["largest meteorite", "~60 tonnes", "iron"], url: "https://en.wikipedia.org/wiki/Hoba_meteorite",
      desc: "The largest known intact meteorite and the most massive natural piece of iron on Earth's surface — ~60 tonnes of iron-nickel that never left its landing spot. Now a national monument." },
    { name: "Cape York (Ahnighito)", when: "Found 1894", year: 1894, loc: "Greenland", cat: "find", tags: ["~31 t fragment", "Inuit tools", "iron"], url: "https://en.wikipedia.org/wiki/Cape_York_meteorite",
      desc: "A giant iron whose fragments — including the 31-tonne 'Ahnighito' — were used by the Inuit for tools for centuries before Robert Peary hauled them to New York's American Museum of Natural History." },
    { name: "Campo del Cielo (El Chaco)", when: "Known since ~1576", year: 1576, loc: "Chaco, Argentina", cat: "find", tags: ["crater field", "~28 t fragment", "iron"], url: "https://en.wikipedia.org/wiki/Campo_del_Cielo",
      desc: "An ancient Argentine crater field ~4,000–5,000 years old; its iron masses include the ~28-tonne 'El Chaco', among the heaviest single meteorites ever found." },
    { name: "Willamette", when: "Found 1902", year: 1902, loc: "Oregon, USA", cat: "find", tags: ["~15 tonnes", "iron", "'Tomanowos'"], url: "https://en.wikipedia.org/wiki/Willamette_Meteorite",
      desc: "The largest meteorite found in the US — a 15-tonne iron sacred to the Clackamas people as 'Tomanowos', and a continuing touchstone in cultural-repatriation discussions." },
    { name: "Bacubirito", when: "Found 1863", year: 1863, loc: "Sinaloa, Mexico", cat: "find", tags: ["~20 tonnes", "iron", "~4 m long"], url: "https://en.wikipedia.org/wiki/Bacubirito_meteorite",
      desc: "One of the longest meteorites known — a ~20-tonne iron mass nearly 4 m long, now displayed in Culiacán, Mexico." },
    { name: "Gibeon", when: "Known since prehistory", year: 1836, loc: "Namibia", cat: "find", tags: ["iron", "Widmanstätten", "jewelry"], url: "https://en.wikipedia.org/wiki/Gibeon_(meteorite)",
      desc: "A large strewn field of iron meteorites famous for its beautiful Widmanstätten crystal pattern, widely used in jewelry and watch dials." },
    { name: "Allan Hills 84001", when: "Found 1984", year: 1984, loc: "Antarctica (from Mars)", cat: "find", tags: ["from Mars", "'fossil' debate", "astrobiology"], url: "https://en.wikipedia.org/wiki/Allan_Hills_84001",
      desc: "A meteorite blasted off Mars and found in Antarctica that made global headlines in 1996 when NASA scientists reported possible microfossils — claims now widely doubted, but which helped launch modern astrobiology." },
    { name: "Nantan", when: "Fell 1516", year: 1516, loc: "Guangxi, China", cat: "find", tags: ["witnessed 1516 fireball", "recovered from 1958", "9.5 tonnes total"], url: "https://en.wikipedia.org/wiki/Nantan_meteorite",
      desc: "A brilliant fireball lit up Guangxi province in 1516, but the iron rain it scattered went unrecovered for over four centuries — a systematic village-by-village search launched in 1958 eventually turned up 9.5 tonnes of fragments, the largest weighing 2 tonnes." },
    { name: "Gancedo", when: "Found 2016", year: 2016, loc: "Chaco, Argentina", cat: "find", tags: ["30.8 tonnes", "2nd-largest single mass", "Campo del Cielo field"], url: "https://en.wikipedia.org/wiki/Gancedo_(meteorite)",
      desc: "Pulled from the same ancient strewn field as El Chaco, this 30.8-tonne iron mass sat buried and undetected until 2016 — making it the second-heaviest single meteorite ever found on Earth, after Namibia's Hoba." },
  ];

  let activeCat = "all", query = "", sortBy = "recent", expanded = false;
  const COLLAPSE_ROWS = 3;  // rows of tiles shown before the "show all" expander

  /* ---- stats ---- */
  function renderStats() {
    const counts = {};
    for (const e of EVENTS) counts[e.cat] = (counts[e.cat] || 0) + 1;
    $("#impStats").innerHTML = [
      [EVENTS.length, "Catalogued"],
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
        <div class="imp-loc">📍 ${esc(e.loc)} · <span class="imp-badge">${esc(BADGE[e.cat])}</span></div>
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
      grid.innerHTML = `<div class="imp-err">No events match your search. Try a broader term or a different category.</div>`;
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

  /* ---- live fireball / bolide feed (JPL CNEOS via /api/fireball) ---- */
  function fbDate(s) {
    const d = new Date(String(s).replace(" ", "T") + "Z");
    return Number.isFinite(d.getTime())
      ? d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })
      : esc(s);
  }
  function fbLoc(r, F) {
    const lat = r[F.lat], lon = r[F.lon];
    if (lat == null || lon == null) return { text: "Location not reported", near: null, map: null };
    const latS = `${parseFloat(lat).toFixed(1)}°${r[F["lat-dir"]] || ""}`;
    const lonS = `${parseFloat(lon).toFixed(1)}°${r[F["lon-dir"]] || ""}`;
    const latSigned = (r[F["lat-dir"]] === "S" ? -1 : 1) * parseFloat(lat);
    const lonSigned = (r[F["lon-dir"]] === "W" ? -1 : 1) * parseFloat(lon);
    // Nearest populated place (resolved server-side in /api/fireball).
    let near = null;
    const place = F["near-place"] != null ? r[F["near-place"]] : null;
    if (place) {
      const country = r[F["near-country"]];
      const dist = r[F["near-dist-km"]];
      const brg = r[F["near-bearing"]];
      const where = country ? `${place}, ${country}` : place;
      const miles = dist != null ? Math.round(dist * 0.621371) : null;
      near = miles != null && miles >= 1
        ? `${miles.toLocaleString()} mi ${brg || ""} of ${where}`.replace("  ", " ")
        : `at ${where}`;
    }
    return { text: `${latS}, ${lonS}`, near, map: `https://www.google.com/maps?q=${latSigned},${lonSigned}` };
  }

  async function loadFireballs() {
    const host = $("#impFireballs");
    const sort = $("#impFbSort") ? $("#impFbSort").value : "-date";
    host.innerHTML = `<div class="imp-err">Loading recent fireballs…</div>`;
    try {
      const r = await fetch(`/api/fireball?limit=18&sort=${encodeURIComponent(sort)}`, { cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      const data = await r.json();
      const F = Object.fromEntries((data.fields || []).map((f, i) => [f, i]));
      const rows = data.data || [];
      if (!rows.length) { host.innerHTML = `<div class="imp-err">No recent fireball events reported.</div>`; return; }
      host.innerHTML = `<div class="imp-fb-grid">${rows.map((r) => {
        const energy = r[F["impact-e"]] != null ? parseFloat(r[F["impact-e"]]) : null;
        const alt = r[F.alt], vel = r[F.vel];
        const loc = fbLoc(r, F);
        const big = energy != null && energy >= 5;
        return `
          <div class="imp-fb ${big ? "big" : ""}">
            <div class="fb-date">☄️ ${esc(fbDate(r[F.date]))}</div>
            <div class="fb-loc">${esc(loc.text)}</div>
            ${loc.near ? `<div class="fb-near">📍 ${esc(loc.near)}</div>` : ""}
            <div class="imp-fb-rows">
              <div class="imp-fb-row"><span class="k">Impact energy</span><span class="v">${energy != null ? `${energy >= 1 ? energy.toFixed(energy < 10 ? 1 : 0) : energy.toFixed(2)} kt` : "—"}</span></div>
              <div class="imp-fb-row"><span class="k">Altitude</span><span class="v">${alt != null ? `${(parseFloat(alt) * 0.621371).toFixed(1)} mi` : "—"}</span></div>
              <div class="imp-fb-row"><span class="k">Velocity</span><span class="v">${vel != null ? `${Math.round(parseFloat(vel) * 2236.936).toLocaleString()} mph` : "—"}</span></div>
            </div>
            ${loc.map ? `<a class="fb-map" href="${loc.map}" target="_blank" rel="noopener">View location ↗</a>` : ""}
          </div>`;
      }).join("")}</div>`;
    } catch (e) {
      host.innerHTML = `<div class="imp-err">Recent-fireball feed is unavailable. (The /api/fireball proxy runs on the deployed site; it won't load from a local <code>file://</code> preview.)</div>`;
    }
  }

  /* ---- wire up ---- */
  $("#impSearch").addEventListener("input", (ev) => { query = ev.target.value.trim().toLowerCase(); expanded = false; renderGrid(); });
  $("#impSort").addEventListener("change", (ev) => { sortBy = ev.target.value; expanded = false; renderGrid(); });
  if ($("#impFbSort")) $("#impFbSort").addEventListener("change", loadFireballs);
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

  renderStats();
  renderChips();
  renderGrid();
  loadFireballs();
})();
