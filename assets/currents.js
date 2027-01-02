/* Currents — a curated, comprehensive list of ongoing astronomical research
   programs, surveys and observatories at the world's prominent labs, sites
   and universities. Static data (no backend); rendered with live search,
   theme filters and sort. Keep entries factual and link to official sites. */
(() => {
  "use strict";

  // Research themes — id : display label. Order here drives the filter chips.
  const CATS = [
    ["cosmology",  "Cosmology & Dark Universe"],
    ["cmb",        "Cosmic Microwave Background"],
    ["gw",         "Gravitational Waves"],
    ["bh",         "Black Holes"],
    ["exo",        "Exoplanets"],
    ["transient",  "Time-Domain & Transients"],
    ["radio",      "Radio & FRBs"],
    ["galaxies",   "Galaxies & Optical/IR"],
    ["solar",      "Solar & Heliophysics"],
    ["highenergy", "High-Energy & Neutrinos"],
  ];
  const CAT_LABEL = Object.fromEntries(CATS);

  // status: "active" (observing now) | "commish" (commissioning) | "building"
  const STATUS_LABEL = { active: "Observing", commish: "Commissioning", building: "Under construction", data: "Releasing data" };  // data: retired, archive still being published

  const STUDIES = [
    // ---- Cosmology & Dark Universe ----
    { name: "Dark Energy Spectroscopic Instrument (DESI)", page: "desi", host: "Lawrence Berkeley National Lab / DOE", loc: "Kitt Peak National Observatory, Arizona", cat: "cosmology", status: "active", tags: ["spectroscopy", "BAO"], url: "https://www.desi.lbl.gov/", checked: { date: "2026-11-20", source: "DESI collaboration", url: "https://www.desi.lbl.gov/", changed: true },
      desc: "Building the largest 3-D map of the Universe by measuring redshifts of tens of millions of galaxies and quasars to trace dark energy through baryon acoustic oscillations." },
    { name: "Euclid", page: "euclid", host: "European Space Agency (with NASA)", loc: "Sun–Earth L2", cat: "cosmology", status: "active", tags: ["space telescope", "weak lensing"], url: "https://www.esa.int/missions/about-us/directorates/science/euclid", checked: { date: "2026-11-18", source: "ESA", url: "https://www.esa.int/articles/about-us/directorates/science/euclid/euclid-lays-the-foundation-for-its-best-ever-3d-map-of-the-universe", changed: true },
      desc: "Mapping the dark Universe over a third of the sky via weak gravitational lensing and galaxy clustering out to redshift ~2 to test dark energy and gravity." },
    { name: "Dark Energy Survey (DES)", host: "Fermilab + international collaboration", loc: "Cerro Tololo (CTIO), Chile", cat: "cosmology", status: "active", tags: ["DECam", "final analysis"], url: "https://www.darkenergysurvey.org/",
      desc: "Final cosmology analyses from a six-year wide-field imaging survey with the Dark Energy Camera, constraining dark energy from supernovae, lensing and clustering." },
    { name: "Vera C. Rubin Observatory — LSST", page: "rubin", host: "NSF–DOE (NOIRLab & SLAC)", loc: "Cerro Pachón, Chile", cat: "cosmology", status: "active", tags: ["survey", "time-domain"], url: "https://rubinobservatory.org/", checked: { date: "2026-11-18", source: "University of Washington", url: "https://www.washington.edu/news/2026/06/30/rubin-observatory-legacy-survey-space-time-lsst/", changed: true },
      desc: "The Legacy Survey of Space and Time began in June 2026 and will image the entire southern sky every few nights for a decade, cataloging billions of objects for dark energy, the Milky Way and transients. Its first weeks of observing alone turned up more than 11,000 previously unknown asteroids." },
    { name: "Nancy Grace Roman Space Telescope", page: "roman", host: "NASA Goddard Space Flight Center", loc: "Sun–Earth L2", cat: "cosmology", status: "commish", tags: ["wide-field IR", "survey"], url: "https://roman.gsfc.nasa.gov/", checked: { date: "2026-12-22", source: "NASA Roman blog: Coronagraph achieves key goal", url: "https://science.nasa.gov/blogs/roman/2026/12/22/nasas-roman-coronagraph-achieves-key-goal/", changed: true },
      desc: "A wide-field infrared survey telescope targeting dark energy, microlensing exoplanets and a vast census of galaxies. It launched on a Falcon Heavy on August 30, 2026, months ahead of its original schedule. NASA released its first images on December 7, 2026; commissioning continues, with full science operations expected by January 1, 2027." },

    // ---- Cosmic Microwave Background ----
    { name: "Simons Observatory", page: "simons-observatory", host: "Simons Foundation / Princeton, UC San Diego et al.", loc: "Cerro Toco, Atacama, Chile", cat: "cmb", status: "commish", tags: ["CMB", "polarization"], url: "https://simonsobservatory.org/", checked: { date: "2026-11-20", source: "Simons Observatory", url: "https://simonsobservatory.org/", changed: true },
      desc: "New microwave telescopes measuring the cosmic microwave background to probe cosmic inflation, neutrino mass and the contents of the early Universe." },
    { name: "South Pole Telescope (SPT)", host: "University of Chicago", loc: "Amundsen–Scott South Pole Station", cat: "cmb", status: "active", tags: ["CMB", "galaxy clusters"], url: "https://pole.uchicago.edu/",
      desc: "A 33-foot telescope surveying the CMB and finding galaxy clusters via the Sunyaev–Zel'dovich effect from the exceptionally dry polar plateau." },
    { name: "BICEP / Keck Array", host: "Harvard-Smithsonian CfA & Caltech/JPL", loc: "Amundsen–Scott South Pole Station", cat: "cmb", status: "active", tags: ["B-modes", "inflation"], url: "https://www.cfa.harvard.edu/facilities-technology/telescopes-instruments/bicep",
      desc: "Small-aperture telescopes hunting the primordial gravitational-wave signature — B-mode polarization — that cosmic inflation would imprint on the CMB." },

    // ---- Gravitational Waves ----
    { name: "Advanced LIGO", page: "ligo", host: "Caltech & MIT — LIGO Laboratory (NSF)", loc: "Hanford, WA & Livingston, LA", cat: "gw", status: "commish", tags: ["interferometer", "post-O4 upgrades"], url: "https://www.ligo.caltech.edu/", checked: { date: "2026-11-20", source: "LIGO Caltech", url: "https://www.ligo.caltech.edu/news/ligo20160211", changed: true },
      desc: "Twin 2.5-mile laser interferometers that detect gravitational waves from merging black holes and neutron stars. The O4 run ended in November 2025 after about 300 candidate signals; the detectors are now in an upgrade and commissioning phase ahead of the next observing run." },
    { name: "Virgo", host: "European Gravitational Observatory (EGO)", loc: "Cascina, Italy", cat: "gw", status: "active", tags: ["interferometer"], url: "https://www.virgo-gw.eu/",
      desc: "A 2-mile interferometer that, with LIGO and KAGRA, forms a global network triangulating gravitational-wave sources on the sky." },
    { name: "KAGRA", host: "University of Tokyo — ICRR", loc: "Kamioka mine, Japan", cat: "gw", status: "active", tags: ["underground", "cryogenic"], url: "https://gwcenter.icrr.u-tokyo.ac.jp/en/",
      desc: "An underground, cryogenic gravitational-wave interferometer adding a northern-hemisphere baseline to the international detector network." },
    { name: "NANOGrav", host: "North American Nanohertz Observatory for GWs", loc: "Green Bank & VLA pulsar timing", cat: "gw", status: "active", tags: ["pulsar timing array"], url: "https://nanograv.org/",
      desc: "Precisely times an array of millisecond pulsars to detect the nanohertz gravitational-wave background from merging supermassive black-hole binaries." },
    { name: "LISA", host: "European Space Agency (with NASA)", loc: "Heliocentric orbit (in development)", cat: "gw", status: "building", tags: ["space interferometer", "mHz"], url: "https://www.lisamission.org/",
      desc: "A future trio of spacecraft forming a million-mile laser interferometer to detect millihertz gravitational waves from massive black-hole mergers." },

    // ---- Black Holes ----
    { name: "Event Horizon Telescope (EHT)", page: "eht", host: "Global VLBI consortium (led from Harvard/SAO)", loc: "Earth-spanning radio array", cat: "bh", status: "active", tags: ["VLBI", "imaging"], url: "https://eventhorizontelescope.org/", checked: { date: "2026-11-20", source: "ESO", url: "https://www.eso.org/public/news/eso1907/", changed: true },
      desc: "Links radio dishes worldwide into an Earth-sized telescope that imaged the shadows of the black holes in M87 and the Milky Way's own Sgr A*." },
    { name: "GRAVITY / VLT Interferometer", host: "ESO & Max Planck Inst. for Extraterrestrial Physics", loc: "Cerro Paranal, Chile", cat: "bh", status: "active", tags: ["interferometry", "infrared"], url: "https://www.eso.org/public/teles-instr/paranal-observatory/vlt/vlt-instr/gravity/",
      desc: "Combines the four 26-foot VLT telescopes to track stars whipping around the Galactic-center black hole and test gravity in the strong-field regime." },

    // ---- Exoplanets ----
    { name: "Transiting Exoplanet Survey Satellite (TESS)", host: "MIT Kavli Institute / NASA", loc: "High Earth orbit", cat: "exo", status: "active", tags: ["transits", "all-sky"], url: "https://tess.mit.edu/",
      desc: "Surveys nearly the whole sky for planets transiting bright, nearby stars, building the catalog of worlds best suited to atmospheric follow-up." },
    { name: "ESPRESSO", host: "European Southern Observatory consortium", loc: "Cerro Paranal, Chile (VLT)", cat: "exo", status: "active", tags: ["radial velocity", "spectrograph"], url: "https://www.eso.org/sci/facilities/paranal/instruments/espresso.html",
      desc: "An ultra-stable spectrograph measuring a star's wobble at inches per second to find and weigh low-mass, potentially rocky exoplanets." },
    { name: "CHEOPS", host: "ESA / University of Bern", loc: "Low Earth orbit", cat: "exo", status: "active", tags: ["photometry"], url: "https://www.esa.int/missions/about-us/directorates/science/cheops/cheops",
      desc: "Measures the precise radii of already-known exoplanets so their bulk densities — and likely compositions — can be pinned down." },
    { name: "NASA Exoplanet Science Institute (NExScI)", host: "Caltech / IPAC", loc: "Pasadena, California", cat: "exo", status: "active", tags: ["archive", "data center"], url: "https://nexsci.caltech.edu/",
      desc: "Operates the NASA Exoplanet Archive and observing support, curating the authoritative catalog of confirmed planets for the whole community." },
    { name: "PLATO", host: "European Space Agency", loc: "Sun–Earth L2 (in development)", cat: "exo", status: "building", tags: ["transits", "habitable zone"], url: "https://platomission.com/",
      desc: "A future 26-camera mission to find and characterise Earth-sized planets, including those in the habitable zones of Sun-like stars." },

    // ---- Time-Domain & Transients ----
    { name: "Zwicky Transient Facility (ZTF)", host: "Caltech", loc: "Palomar Observatory, California", cat: "transient", status: "active", tags: ["optical survey", "alerts"], url: "https://www.ztf.caltech.edu/",
      desc: "Scans the northern sky each night to catch supernovae, variable stars and near-Earth objects, streaming millions of alerts to the transient community." },
    { name: "Pan-STARRS", host: "University of Hawai'i Institute for Astronomy", loc: "Haleakalā, Maui", cat: "transient", status: "active", tags: ["survey", "NEO"], url: "https://panstarrs.stsci.edu/",
      desc: "Wide-field telescopes that repeatedly image the sky for moving and changing objects — a leading discoverer of near-Earth asteroids, comets and interstellar 'Oumuamua." },
    { name: "ASAS-SN", host: "Ohio State University", loc: "Global robotic telescope network", cat: "transient", status: "active", tags: ["bright transients"], url: "https://www.astronomy.ohio-state.edu/asassn/",
      desc: "The All-Sky Automated Survey for Supernovae monitors the entire visible sky every night with small telescopes to catch bright supernovae and stellar outbursts." },
    { name: "Catalina Sky Survey", host: "University of Arizona — Lunar & Planetary Lab", loc: "Catalina Mountains, Arizona", cat: "transient", status: "active", tags: ["NEO", "planetary defense"], url: "https://catalina.lpl.arizona.edu/",
      desc: "A NASA-funded survey discovering and tracking near-Earth asteroids and comets for planetary defense, among the most prolific NEO finders." },
    { name: "ATLAS", host: "University of Hawai'i Institute for Astronomy", loc: "Hawai'i, Chile & South Africa", cat: "transient", status: "active", tags: ["impact warning"], url: "https://atlas.fallingstar.com/",
      desc: "The Asteroid Terrestrial-impact Last Alert System — robotic telescopes scanning nightly for incoming asteroids and broadcasting transient alerts." },

    // ---- Radio & FRBs ----
    { name: "CHIME", host: "UBC / McGill / Toronto", loc: "DRAO, Penticton, Canada", cat: "radio", status: "active", tags: ["FRB", "21 cm"], url: "https://chime-experiment.ca/",
      desc: "A wide-field radio telescope mapping neutral hydrogen and detecting fast radio bursts by the hundreds, transforming the young field of FRB science." },
    { name: "MeerKAT", host: "South African Radio Astronomy Observatory (SARAO)", loc: "Karoo, South Africa", cat: "radio", status: "active", tags: ["array", "SKA precursor"], url: "https://www.sarao.ac.za/science/meerkat/",
      desc: "A 64-dish radio array — an SKA precursor — imaging the radio sky, pulsars and the Galactic center with exceptional sensitivity." },
    { name: "FAST", host: "National Astronomical Observatories, CAS", loc: "Guizhou, China", cat: "radio", status: "active", tags: ["single dish", "pulsars"], url: "https://fast.bao.ac.cn/",
      desc: "The Five-hundred-meter (1,600-foot) Aperture Spherical Telescope — the world's largest filled-aperture dish — surveying pulsars, hydrogen and fast radio bursts." },
    { name: "Square Kilometre Array (SKA)", page: "ska", host: "SKA Observatory (intergovernmental)", loc: "South Africa & Western Australia", cat: "radio", status: "building", tags: ["next-gen", "array"], url: "https://www.skao.int/", checked: { date: "2026-11-20", source: "SKAO", url: "https://www.skao.int/en/explore/construction-journey", changed: true },
      desc: "A continent-scale radio array under construction — SKA-Mid in the Karoo and SKA-Low in Australia — to map hydrogen across cosmic time." },
    { name: "Karl G. Jansky Very Large Array (VLA)", host: "U.S. National Radio Astronomy Observatory", loc: "Plains of San Agustin, New Mexico", cat: "radio", status: "active", tags: ["interferometer"], url: "https://public.nrao.edu/telescopes/vla/",
      desc: "A 27-antenna radio interferometer studying everything from protostars to distant radio galaxies, and the testbed for the planned ngVLA." },
    { name: "Green Bank Telescope (GBT)", host: "Green Bank Observatory", loc: "Green Bank, West Virginia", cat: "radio", status: "active", tags: ["single dish", "pulsars"], url: "https://greenbankobservatory.org/",
      desc: "The world's largest fully steerable radio telescope, used for pulsar timing, molecular spectroscopy and technosignature searches." },
    { name: "Breakthrough Listen", host: "UC Berkeley SETI Research Center", loc: "Green Bank, Parkes & MeerKAT", cat: "radio", status: "active", tags: ["SETI", "technosignatures"], url: "https://breakthroughinitiatives.org/initiative/1",
      desc: "The most comprehensive search for technosignatures, scanning nearby stars and the Galactic plane in radio and optical for signs of technology." },

    // ---- Galaxies & Optical/IR ----
    { name: "James Webb Space Telescope (JWST)", page: "jwst", host: "STScI — NASA, ESA & CSA", loc: "Sun–Earth L2", cat: "galaxies", status: "active", tags: ["infrared", "deep fields"], url: "https://webb.nasa.gov/", checked: { date: "2026-12-22", source: "NASA: Webb details some of first stars to form", url: "https://science.nasa.gov/missions/webb/evidence-stacks-up-nasas-webb-details-some-of-first-stars-to-form/", changed: true },
      desc: "The flagship 21-foot infrared observatory probing the first galaxies, star birth and exoplanet atmospheres — the defining telescope of the decade." },
    { name: "Hubble Space Telescope (HST)", page: "hubble", host: "STScI — NASA & ESA", loc: "Low Earth orbit", cat: "galaxies", status: "active", tags: ["UV/optical"], url: "https://hubblesite.org/", checked: { date: "2026-11-18", source: "The Register / NASA RFI", url: "https://www.theregister.com/science/2026/10/30/nasa-ponders-a-hubble-servicing-mission-or-a-controlled-deorbit/5306622", changed: true },
      desc: "After three decades, Hubble continues UV–optical imaging and spectroscopy, complementing Webb across the electromagnetic spectrum." },
    { name: "ALMA", page: "alma", host: "ESO / NRAO / NAOJ", loc: "Chajnantor plateau, Chile", cat: "galaxies", status: "active", tags: ["mm/submm", "disks"], url: "https://www.almaobservatory.org/", checked: { date: "2026-11-20", source: "ESO", url: "https://www.eso.org/public/teles-instr/alma/", changed: true },
      desc: "A 66-antenna array imaging cold gas and dust — protoplanetary disks, star formation and high-redshift galaxies — at millimeter wavelengths." },
    { name: "Sloan Digital Sky Survey V (SDSS-V)", host: "International consortium", loc: "Apache Point (NM) & Las Campanas (Chile)", cat: "galaxies", status: "active", tags: ["spectroscopy", "multi-object"], url: "https://www.sdss.org/",
      desc: "An all-sky, multi-epoch spectroscopic survey — Milky Way Mapper, Black Hole Mapper and Local Volume Mapper — charting stars, black holes and the interstellar medium." },
    { name: "W. M. Keck Observatory", host: "Caltech & University of California", loc: "Maunakea, Hawai'i", cat: "galaxies", status: "active", tags: ["33 ft", "adaptive optics"], url: "https://www.keckobservatory.org/",
      desc: "Twin 33-foot telescopes with adaptive optics driving exoplanet, Galactic-center and high-redshift galaxy science." },
    { name: "Very Large Telescope (VLT)", host: "European Southern Observatory", loc: "Cerro Paranal, Chile", cat: "galaxies", status: "active", tags: ["four 26 ft", "interferometry"], url: "https://www.eso.org/public/teles-instr/paranal-observatory/vlt/",
      desc: "ESO's flagship: four 27-foot telescopes plus interferometry, hosting workhorse instruments from the MUSE spectrograph to GRAVITY." },
    { name: "Subaru Telescope", host: "National Astronomical Observatory of Japan", loc: "Maunakea, Hawai'i", cat: "galaxies", status: "active", tags: ["wide-field"], url: "https://subarutelescope.org/",
      desc: "A 27-foot telescope whose Hyper Suprime-Cam and Prime Focus Spectrograph deliver wide, deep surveys of galaxies and dark matter." },
    { name: "Gemini Observatory", host: "NSF NOIRLab international partnership", loc: "Maunakea (HI) & Cerro Pachón (Chile)", cat: "galaxies", status: "active", tags: ["twin 26 ft"], url: "https://www.gemini.edu/",
      desc: "Twin 27-foot telescopes giving full-sky access for flexible, fast-turnaround observing of transients, exoplanets and galaxies." },
    { name: "Gaia", page: "gaia", host: "European Space Agency", loc: "Retired to a solar orbit in 2025 (data releases ongoing)", cat: "galaxies", status: "data", tags: ["astrometry"], url: "https://www.cosmos.esa.int/web/gaia",
      desc: "Charted the positions, motions and distances of nearly two billion stars. Data Release 4 (December 2026) added 23 black holes and ~9,600 exoplanet candidates; DR5 follows no earlier than end-2030." },
    { name: "Extremely Large Telescope (ELT)", host: "European Southern Observatory", loc: "Cerro Armazones, Chile", cat: "galaxies", status: "building", tags: ["130 ft", "optical/IR"], url: "https://elt.eso.org/",
      desc: "ESO's 130-foot giant under construction — the largest optical/infrared telescope ever built — aimed at imaging exoplanets and the first galaxies." },
    { name: "Giant Magellan Telescope (GMT)", host: "GMTO — Carnegie & U.S. universities", loc: "Las Campanas, Chile", cat: "galaxies", status: "building", tags: ["82 ft", "segmented"], url: "https://giantmagellan.org/",
      desc: "An 82-foot telescope of seven giant mirrors, under construction, to probe exoplanet atmospheres and cosmic dawn." },
    { name: "Thirty Meter Telescope (TMT)", host: "TMT International Observatory", loc: "Site under review (Maunakea / alternate)", cat: "galaxies", status: "building", tags: ["98 ft"], url: "https://www.tmt.org/",
      desc: "A planned 98-foot telescope intended to deliver resolution beyond Hubble's across exoplanet, galaxy and cosmology science." },

    // ---- Solar & Heliophysics ----
    { name: "Daniel K. Inouye Solar Telescope (DKIST)", host: "NSF National Solar Observatory", loc: "Haleakalā, Maui", cat: "solar", status: "active", tags: ["13 ft solar"], url: "https://nso.edu/telescopes/inouye-solar-telescope/",
      desc: "The world's largest solar telescope, resolving features ~19 miles across to study the Sun's magnetic field and the drivers of space weather." },
    { name: "Parker Solar Probe", host: "Johns Hopkins APL / NASA", loc: "Through the solar corona", cat: "solar", status: "active", tags: ["in-situ", "corona"], url: "https://science.nasa.gov/mission/parker-solar-probe/",
      desc: "Flies through the Sun's outer atmosphere on repeated record-close passes to measure how the corona is heated and the solar wind accelerated." },
    { name: "Solar Orbiter", host: "ESA / NASA", loc: "Inclined heliocentric orbit", cat: "solar", status: "active", tags: ["imaging", "solar poles"], url: "https://www.esa.int/missions/about-us/directorates/science/solar-orbiter/solar-orbiter",
      desc: "Imaging the Sun from close range and beginning to view its poles, connecting solar activity to conditions across the heliosphere." },
    { name: "Solar Dynamics Observatory (SDO)", host: "NASA Goddard Space Flight Center", loc: "Geosynchronous orbit", cat: "solar", status: "active", tags: ["continuous imaging"], url: "https://sdo.gsfc.nasa.gov/",
      desc: "Watches the full solar disk continuously in many wavelengths, tracking flares, eruptions and the rhythm of the solar cycle." },

    // ---- High-Energy & Neutrinos ----
    { name: "IceCube Neutrino Observatory", host: "University of Wisconsin–Madison / NSF", loc: "Amundsen–Scott South Pole Station", cat: "highenergy", status: "active", tags: ["neutrinos", "polar ice"], url: "https://icecube.wisc.edu/",
      desc: "A quarter of a cubic mile of instrumented Antarctic ice detecting high-energy cosmic neutrinos and tracing them back to blazars and other accelerators." },
    { name: "Chandra X-ray Observatory", page: "chandra", host: "Smithsonian Astrophysical Observatory / NASA", loc: "High Earth orbit", cat: "highenergy", status: "active", tags: ["X-ray imaging"], url: "https://chandra.harvard.edu/", checked: { date: "2026-11-18", source: "The Planetary Society", url: "https://www.planetary.org/articles/advocacy-success-fy2026-nasa-budget", changed: true },
      desc: "NASA's flagship X-ray telescope, resolving hot gas in clusters, supernova remnants and the violent surroundings of black holes." },
    { name: "XMM-Newton", host: "European Space Agency", loc: "Highly elliptical Earth orbit", cat: "highenergy", status: "active", tags: ["X-ray spectroscopy"], url: "https://www.cosmos.esa.int/web/xmm-newton",
      desc: "A high-throughput X-ray observatory studying the hot, energetic Universe from neutron stars to active galactic nuclei." },
    { name: "eROSITA", host: "Max Planck Inst. for Extraterrestrial Physics", loc: "Sun–Earth L2 (on SRG)", cat: "highenergy", status: "active", tags: ["X-ray all-sky"], url: "https://www.mpe.mpg.de/eROSITA",
      desc: "An X-ray telescope that completed all-sky surveys cataloging millions of accreting black holes and galaxy clusters for cosmology." },
    { name: "Fermi Gamma-ray Space Telescope", host: "NASA / Stanford (SLAC)", loc: "Low Earth orbit", cat: "highenergy", status: "active", tags: ["gamma-ray"], url: "https://fermi.gsfc.nasa.gov/",
      desc: "Surveys the entire sky in gamma rays, monitoring blazars, pulsars and gamma-ray bursts and anchoring multimessenger alerts." },
    { name: "NICER", host: "NASA Goddard Space Flight Center", loc: "International Space Station", cat: "highenergy", status: "active", tags: ["neutron stars", "X-ray timing"], url: "https://science.nasa.gov/mission/nicer/",
      desc: "An X-ray timing instrument on the ISS measuring neutron-star radii and masses to constrain the behavior of ultra-dense matter." },
    { name: "Pierre Auger Observatory", host: "International collaboration", loc: "Mendoza Province, Argentina", cat: "highenergy", status: "active", tags: ["cosmic rays"], url: "https://www.auger.org/",
      desc: "A 1,200-square-mile array studying the highest-energy cosmic rays — where they come from and what accelerates them to such extremes." },
    { name: "Cherenkov Telescope Array Observatory (CTAO)", host: "International consortium", loc: "La Palma (Spain) & Paranal (Chile)", cat: "highenergy", status: "building", tags: ["TeV gamma-ray"], url: "https://www.ctao.org/",
      desc: "A next-generation ground array under construction to study the very-high-energy gamma-ray sky with an order-of-magnitude better sensitivity." },
  ];

  // The big programs (those with `page`) each have a full page, /jwst, /gaia, …,
  // which reads this list through program-page.js. On such a page the hub below is skipped.
  window.Currents = { STUDIES, STATUS_LABEL, CAT_LABEL };
  if (document.querySelector("main[data-program]")) return;

  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let activeCat = "all";
  let query = "";
  let sortBy = "theme";

  const statsHost = $("#curStats");
  const chipsHost = $("#curFilter");
  const gridHost  = $("#curGrid");
  const countHost = $("#curCount");
  const searchEl  = $("#curSearch");
  const sortEl    = $("#curSort");

  function renderStats() {
    const total = STUDIES.length;
    const active = STUDIES.filter((s) => s.status === "active").length;
    const future = STUDIES.filter((s) => s.status === "building" || s.status === "commish").length;
    statsHost.innerHTML = [
      [total, "Programs"],
      [active, "Observing now"],
      [future, "Coming online"],
      [CATS.length, "Research themes"],
    ].map(([n, l]) => `<div class="cur-stat"><b>${n}</b><span>${esc(l)}</span></div>`).join("");
  }

  function renderChips() {
    const counts = {};
    for (const s of STUDIES) counts[s.cat] = (counts[s.cat] || 0) + 1;
    const chip = (id, label, n, active) =>
      `<button class="cur-chip ${active ? "active" : ""}" data-cat="${id}" type="button">${esc(label)}<span class="n">${n}</span></button>`;
    chipsHost.innerHTML =
      chip("all", "All", STUDIES.length, activeCat === "all") +
      CATS.map(([id, label]) => chip(id, label, counts[id] || 0, activeCat === id)).join("");
    chipsHost.querySelectorAll(".cur-chip").forEach((b) =>
      b.addEventListener("click", () => { activeCat = b.dataset.cat; renderChips(); renderGrid(); }));
  }

  function matches(s) {
    if (activeCat !== "all" && s.cat !== activeCat) return false;
    if (!query) return true;
    const hay = `${s.name} ${s.host} ${s.loc} ${s.desc} ${s.tags.join(" ")} ${CAT_LABEL[s.cat]}`.toLowerCase();
    return hay.includes(query);
  }

  const STATUS_RANK = { building: 0, commish: 1, active: 2, data: 3 }; // upcoming first when sorting by status

  function sortList(list) {
    const by = {
      theme: (a, b) => CAT_LABEL[a.cat].localeCompare(CAT_LABEL[b.cat]) || a.name.localeCompare(b.name),
      name:  (a, b) => a.name.localeCompare(b.name),
      status:(a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status] || a.name.localeCompare(b.name),
    };
    return list.slice().sort(by[sortBy] || by.theme);
  }

  // A big program's card opens its full page; the rest open a pop-up (astro-modal.js).
  // The "Official site" link still just goes there.
  function card(s) {
    const tags = s.tags.map((t) => `<span class="cur-tag">${esc(t)}</span>`).join("");
    return `
      <article class="card cur-card" data-cat="${s.cat}" data-name="${esc(s.name)}" role="button" tabindex="0" aria-label="More about ${esc(s.name)}">
        <div class="cur-card-head">
          <h3>${esc(s.name)}</h3>
          <span class="pill status-${s.status}">${esc(STATUS_LABEL[s.status])}</span>
          ${Provenance.chip(s.checked, "pill is-updated")}
        </div>
        <div class="cur-host">${esc(s.host)}</div>
        <div class="cur-loc">📍 ${esc(s.loc)} · ${esc(CAT_LABEL[s.cat])}</div>
        <p class="cur-desc">${esc(s.desc)}</p>
        <div class="cur-foot">
          <div class="cur-tags">${tags}</div>
          ${s.page ? `<a class="cur-has-story" href="/${s.page}">📖 Full page →</a>` : ""}
          <a class="cur-link" href="${esc(s.url)}" target="_blank" rel="noopener">Official site ↗</a>
        </div>
      </article>`;
  }

  function openStudy(s) {
    if (s.page) { location.href = `/${s.page}`; return; }
    AstroModal.open({
      icon: "🔭", title: s.name,
      sub: `${STATUS_LABEL[s.status]} · ${CAT_LABEL[s.cat]}`,
      facts: [["Run by", s.host], ["Where", s.loc], ["Theme", CAT_LABEL[s.cat]], ["Status", STATUS_LABEL[s.status]]],
      body: `<p>${esc(s.desc)}</p>
        <div class="cur-tags">${s.tags.map((t) => `<span class="cur-tag">${esc(t)}</span>`).join("")}</div>
        ${Provenance.line(s.checked, "cur-checked")}`,
      actions: [{ label: "Official site", href: s.url, external: true, primary: true }],
    });
  }

  function renderGrid() {
    const list = sortList(STUDIES.filter(matches));
    countHost.textContent = `${list.length} of ${STUDIES.length} shown`;
    gridHost.innerHTML = list.length
      ? list.map(card).join("")
      : `<div class="cur-empty">No programs match your search. Try a broader term or a different theme.</div>`;
  }

  searchEl.addEventListener("input", () => { query = searchEl.value.trim().toLowerCase(); renderGrid(); });
  sortEl.addEventListener("change", () => { sortBy = sortEl.value; renderGrid(); });
  const openFrom = (e) => {
    if (e.target.closest("a")) return;   // the Official site / Full page links
    const el = e.target.closest(".cur-card");
    if (el) openStudy(STUDIES.find((x) => x.name === el.dataset.name));
  };
  gridHost.addEventListener("click", openFrom);
  gridHost.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches(".cur-card")) { e.preventDefault(); openFrom(e); } });

  renderStats();
  renderChips();
  renderGrid();
  // /currents#<program name> (Deep Sky, the Library) opens that program; a big one forwards to its page.
  const fromHash = () => {
    const s = STUDIES.find((x) => x.name === decodeURIComponent(location.hash.slice(1)));
    if (s?.page) location.replace(`/${s.page}`);
    else if (s) openStudy(s);
  };
  addEventListener("hashchange", fromHash);
  fromHash();
})();
