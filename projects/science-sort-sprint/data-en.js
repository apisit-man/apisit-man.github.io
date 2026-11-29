// Science Sort Sprint - Middle School Science Question Bank (Grades 7–9)
// Categorized into 4 Strands: Physics, Chemistry, Biology, Earth & Space
// Each item includes: grade (1=Grade 7, 2=Grade 8, 3=Grade 9), topic, text, and pedagogical explanation.

const gameData = {
    facts: [
        // ==========================================
        // ⚛️ Physics
        // ==========================================
        // Grade 7 (M.1)
        {
            id: "phy-01",
            grade: 1,
            cat: "Physics",
            topic: "Thermal Energy",
            text: "Heat transfers best through solids by conduction",
            explanation: "Conduction relies on closely packed particles vibrating and passing energy to neighbors, making solids the best conductors of heat."
        },
        {
            id: "phy-02",
            grade: 1,
            cat: "Physics",
            topic: "Thermal Energy",
            text: "Thermal radiation can travel through a vacuum without a medium",
            explanation: "Thermal radiation transfers energy as electromagnetic waves (such as infrared rays), allowing it to travel through the vacuum of space."
        },
        {
            id: "phy-03",
            grade: 1,
            cat: "Physics",
            topic: "Thermal Energy",
            text: "When matter absorbs heat, its particles move faster and expand",
            explanation: "Thermal energy increases the average kinetic energy of particles, causing them to vibrate or move farther apart so the material expands."
        },
        {
            id: "phy-04",
            grade: 1,
            cat: "Physics",
            topic: "Thermal Energy",
            text: "The freezing point of pure water is 0 °C or 32 °F",
            explanation: "This is the standard phase-change temperature between liquid water and ice at 1 atmosphere of pressure."
        },
        // Grade 8 (M.2)
        {
            id: "phy-05",
            grade: 2,
            cat: "Physics",
            topic: "Motion & Forces",
            text: "Speed is a scalar quantity, whereas velocity is a vector quantity",
            explanation: "Speed only describes magnitude (distance/time), while velocity specifies both magnitude and direction (displacement/time)."
        },
        {
            id: "phy-06",
            grade: 2,
            cat: "Physics",
            topic: "Motion & Forces",
            text: "Acceleration is the rate of change of velocity per unit time",
            explanation: "Acceleration (a = Δv/t) occurs whenever an object speeds up, slows down, or changes direction."
        },
        {
            id: "phy-07",
            grade: 2,
            cat: "Physics",
            topic: "Force & Friction",
            text: "Static friction reaches its maximum right as an object is about to move",
            explanation: "Static friction increases to oppose an applied force up to a maximum threshold; once motion begins, it transitions to lower kinetic friction."
        },
        {
            id: "phy-08",
            grade: 2,
            cat: "Physics",
            topic: "Work & Energy",
            text: "Mechanical work is zero when the force is perpendicular to the direction of motion",
            explanation: "Physics work is W = F·s·cos(θ). When the force is perpendicular (θ = 90°), cos(90°) = 0, so no work is done (e.g., carrying a box horizontally)."
        },
        {
            id: "phy-09",
            grade: 2,
            cat: "Physics",
            topic: "Buoyancy & Pressure",
            text: "An object floats in water when its density is less than the density of water",
            explanation: "By Archimedes' principle, buoyant force equals the weight of displaced fluid, so less dense objects float."
        },
        {
            id: "phy-10",
            grade: 2,
            cat: "Physics",
            topic: "Buoyancy & Pressure",
            text: "Liquid pressure increases with depth and fluid density",
            explanation: "Gauge pressure in a liquid is given by P = ρgh; the deeper you go, the greater the weight of liquid above, increasing pressure."
        },
        // Grade 9 (M.3)
        {
            id: "phy-11",
            grade: 3,
            cat: "Physics",
            topic: "Electricity",
            text: "Ohm's law states that voltage equals current times resistance (V = IR)",
            explanation: "A fundamental law of electric circuits: current is directly proportional to voltage and inversely proportional to resistance."
        },
        {
            id: "phy-12",
            grade: 3,
            cat: "Physics",
            topic: "Electricity",
            text: "In a parallel circuit, each component receives the same voltage",
            explanation: "Parallel wiring keeps the potential difference equal across every branch, which is why household outlets operate independently."
        },
        {
            id: "phy-13",
            grade: 3,
            cat: "Physics",
            topic: "Light & Optics",
            text: "A concave lens diverges light and always forms a smaller, upright virtual image",
            explanation: "Light rays refract away from the principal axis; extending the refracted rays backward produces a diminished, upright virtual image."
        },
        {
            id: "phy-14",
            grade: 3,
            cat: "Physics",
            topic: "Light & Optics",
            text: "Light refracts when passing between media with different optical densities",
            explanation: "Because light travels at different speeds in different media, a beam entering at an angle bends at the boundary."
        },
        {
            id: "phy-15",
            grade: 3,
            cat: "Physics",
            topic: "Electromagnetic Waves",
            text: "Electromagnetic waves travel in a vacuum at about 300,000 km/s",
            explanation: "All electromagnetic waves, including visible light, share a constant speed in a vacuum of c ≈ 3 × 10⁸ m/s."
        },
        {
            id: "phy-16",
            grade: 3,
            cat: "Physics",
            topic: "Energy Conservation",
            text: "The law of conservation of energy states that energy cannot be created or destroyed, only transformed",
            explanation: "The total energy of a closed system remains constant, such as gravitational potential energy converting into kinetic energy during a fall."
        },
        {
            id: "phy-17",
            grade: 2,
            cat: "Physics",
            topic: "Simple Machines",
            text: "A first-class lever has the fulcrum positioned between the effort and the load",
            explanation: "Examples include scissors, pliers, and crowbars, where the pivot point sits between the applied force and the resistance."
        },
        {
            id: "phy-18",
            grade: 3,
            cat: "Physics",
            topic: "Light & Optics",
            text: "Total internal reflection occurs when light travels from a denser to a less dense medium beyond the critical angle",
            explanation: "This key optical principle is used in fiber-optic cables to transmit data at the speed of light."
        },

        // ==========================================
        // 🧫 Chemistry
        // ==========================================
        // Grade 7 (M.1)
        {
            id: "chem-01",
            grade: 1,
            cat: "Chemistry",
            topic: "Pure Substances & Mixtures",
            text: "Pure substances have fixed, constant boiling and melting points",
            explanation: "Because they consist of only one type of particle, their phase-change temperatures remain sharp and constant, unlike mixtures."
        },
        {
            id: "chem-02",
            grade: 1,
            cat: "Chemistry",
            topic: "Separation of Mixtures",
            text: "Sublimation is the direct transition of a solid to a gas without becoming a liquid",
            explanation: "Examples include mothballs (naphthalene), camphor, and dry ice (solid carbon dioxide)."
        },
        {
            id: "chem-03",
            grade: 1,
            cat: "Chemistry",
            topic: "Separation of Mixtures",
            text: "Fractional distillation separates liquid mixtures with close boiling points",
            explanation: "It uses differences in boiling points, such as refining crude oil into gas, gasoline, diesel, and fuel oil."
        },
        {
            id: "chem-04",
            grade: 1,
            cat: "Chemistry",
            topic: "Separation of Mixtures",
            text: "Chromatography separates substances based on differences in solubility and adsorption",
            explanation: "Substances that dissolve well and adsorb weakly travel farthest up the medium, as seen when separating ink pigments."
        },
        // Grade 8 (M.2)
        {
            id: "chem-05",
            grade: 2,
            cat: "Chemistry",
            topic: "Atomic Structure",
            text: "Protons and neutrons cluster at the center of an atom to form the nucleus",
            explanation: "The nucleus holds nearly all of an atom's mass, while electrons orbit around the outside."
        },
        {
            id: "chem-06",
            grade: 2,
            cat: "Chemistry",
            topic: "Elements & Periodic Table",
            text: "Isotopes are atoms of the same element with the same number of protons but different numbers of neutrons",
            explanation: "They share the same atomic number (and chemical properties) but have different mass numbers, such as Carbon-12 and Carbon-14."
        },
        {
            id: "chem-07",
            grade: 2,
            cat: "Chemistry",
            topic: "Elements & Periodic Table",
            text: "Group 8A elements are noble gases that are chemically stable and unreactive",
            explanation: "With a full outer shell of 8 valence electrons (octet rule), elements like helium, neon, and argon rarely form chemical bonds."
        },
        {
            id: "chem-08",
            grade: 2,
            cat: "Chemistry",
            topic: "Solutions, Acids & Bases",
            text: "A solution with pH below 7 is acidic and turns blue litmus paper red",
            explanation: "Acids release hydrogen ions (H⁺), taste sour, turn blue litmus red, and can corrode certain metals."
        },
        {
            id: "chem-09",
            grade: 2,
            cat: "Chemistry",
            topic: "Solutions, Acids & Bases",
            text: "Bases react with fats to form soap and feel slippery to the touch",
            explanation: "This reaction is called saponification; bases have a pH greater than 7 and turn red litmus paper blue."
        },
        {
            id: "chem-10",
            grade: 2,
            cat: "Chemistry",
            topic: "Solutions",
            text: "A saturated solution cannot dissolve any more solute at that given temperature",
            explanation: "In a saturated solution, the rate of solute dissolving equals the rate of recrystallization in dynamic equilibrium."
        },
        // Grade 9 (M.3)
        {
            id: "chem-11",
            grade: 3,
            cat: "Chemistry",
            topic: "Chemical Bonding",
            text: "Covalent bonds form when nonmetal atoms share valence electrons",
            explanation: "When nonmetals bond together, neither readily gives up electrons, so they share electron pairs to form molecules like H₂O and CO₂."
        },
        {
            id: "chem-12",
            grade: 3,
            cat: "Chemistry",
            topic: "Chemical Bonding",
            text: "Ionic bonds form through the transfer of electrons between a metal and a nonmetal",
            explanation: "Metals donate electrons to become positive ions, nonmetals accept them to become negative ions, and electrostatic attraction binds them (e.g., NaCl)."
        },
        {
            id: "chem-13",
            grade: 3,
            cat: "Chemistry",
            topic: "Chemical Reactions",
            text: "Iron rusting is a chemical reaction that requires both water and oxygen",
            explanation: "Iron, oxygen, and water undergo oxidation to form hydrated iron oxide (rust)."
        },
        {
            id: "chem-14",
            grade: 3,
            cat: "Chemistry",
            topic: "Chemical Reactions",
            text: "The law of conservation of mass states that total mass before and after a reaction in a closed system is equal",
            explanation: "Atoms are neither created nor destroyed during a chemical reaction—they are simply rearranged into new substances."
        },
        {
            id: "chem-15",
            grade: 3,
            cat: "Chemistry",
            topic: "Polymers",
            text: "Plastics, natural rubber, and proteins are all classified as polymers",
            explanation: "Polymers are macromolecules built from repeating smaller molecular units called monomers linked together."
        },
        {
            id: "chem-16",
            grade: 3,
            cat: "Chemistry",
            topic: "Chemical Reactions",
            text: "Neutralization is the reaction between an acid and a base to produce a salt and water",
            explanation: "For example: hydrochloric acid (HCl) + sodium hydroxide (NaOH) → table salt (NaCl) + water (H₂O)."
        },
        {
            id: "chem-17",
            grade: 3,
            cat: "Chemistry",
            topic: "Chemical Reactions",
            text: "Complete combustion of hydrocarbons produces carbon dioxide gas and water vapor",
            explanation: "Fuel + sufficient O₂ → CO₂ + H₂O + heat and light energy."
        },
        {
            id: "chem-18",
            grade: 2,
            cat: "Chemistry",
            topic: "Elements & Compounds",
            text: "Water (H₂O) and carbon dioxide (CO₂) are compounds, not elements",
            explanation: "They consist of atoms of different elements chemically combined in fixed, definite ratios."
        },

        // ==========================================
        // 🧬 Biology
        // ==========================================
        // Grade 7 (M.1)
        {
            id: "bio-01",
            grade: 1,
            cat: "Biology",
            topic: "Cells & Organisms",
            text: "Chloroplasts are organelles in plant cells responsible for photosynthesis",
            explanation: "Chloroplasts contain chlorophyll, which absorbs light energy to convert water and CO₂ into glucose."
        },
        {
            id: "bio-02",
            grade: 1,
            cat: "Biology",
            topic: "Cells & Organisms",
            text: "Plant cell walls are made of cellulose, providing rigidity and structural support",
            explanation: "Animal cells lack cell walls and have only a cell membrane, which is why plants have stiffer structures."
        },
        {
            id: "bio-03",
            grade: 1,
            cat: "Biology",
            topic: "Cellular Transport",
            text: "Osmosis is the movement of water from high to low water concentration across a selectively permeable membrane",
            explanation: "It is a specialized form of diffusion for water molecules across cell membranes to balance solute concentrations."
        },
        {
            id: "bio-04",
            grade: 1,
            cat: "Biology",
            topic: "Plants & Photosynthesis",
            text: "Xylem vessels transport water and minerals upward from the roots to the leaves",
            explanation: "Xylem conducts water one-way upward, whereas phloem transports food (sugars) throughout the plant."
        },
        {
            id: "bio-05",
            grade: 1,
            cat: "Biology",
            topic: "Cells & Organisms",
            text: "Mitochondria generate ATP energy for the cell, acting like a powerhouse",
            explanation: "They are the site of cellular respiration, converting nutrients into usable chemical energy (ATP)."
        },
        // Grade 8 (M.2)
        {
            id: "bio-06",
            grade: 2,
            cat: "Biology",
            topic: "Digestive System",
            text: "Amylase enzyme in saliva begins breaking down starch into maltose sugar",
            explanation: "Chemical digestion starts in the mouth, where salivary amylase cleaves long starch polysaccharides into shorter sugars."
        },
        {
            id: "bio-07",
            grade: 2,
            cat: "Biology",
            topic: "Circulatory System",
            text: "Arteries carry blood away from the heart to organs throughout the body",
            explanation: "Arteries have thick, elastic walls to withstand the high pressure of blood pumped from the ventricles."
        },
        {
            id: "bio-08",
            grade: 2,
            cat: "Biology",
            topic: "Respiratory System",
            text: "Alveoli in the lungs have thin walls surrounded by capillaries for gas exchange",
            explanation: "Oxygen diffuses into the bloodstream while carbon dioxide diffuses from the blood into the alveoli to be exhaled."
        },
        {
            id: "bio-09",
            grade: 2,
            cat: "Biology",
            topic: "Excretory System",
            text: "Nephrons in the kidneys filter urea waste and excess substances from the blood",
            explanation: "Blood is filtered at the glomerulus and Bowman's capsule, useful solutes are reabsorbed, and waste is excreted as urine."
        },
        {
            id: "bio-10",
            grade: 2,
            cat: "Biology",
            topic: "Nervous System",
            text: "The cerebellum controls balance and coordinates smooth muscle movement",
            explanation: "It ensures walking, running, and other body movements remain steady and well-coordinated."
        },
        // Grade 9 (M.3)
        {
            id: "bio-11",
            grade: 3,
            cat: "Biology",
            topic: "Genetics",
            text: "Meiosis is a type of cell division that produces reproductive gametes",
            explanation: "Daughter cells end up with half the chromosome count (haploid, n) so fertilization restores the full count."
        },
        {
            id: "bio-12",
            grade: 3,
            cat: "Biology",
            topic: "Genetics",
            text: "Genotype is the genetic makeup of alleles, while phenotype is the observable trait",
            explanation: "For instance, genotypes TT or Tt both express the tall-stem phenotype."
        },
        {
            id: "bio-13",
            grade: 3,
            cat: "Biology",
            topic: "Genetics",
            text: "DNA has a double-stranded spiral structure known as a double helix",
            explanation: "It consists of four complementary bases: adenine pairs with thymine (A-T) and guanine pairs with cytosine (G-C)."
        },
        {
            id: "bio-14",
            grade: 3,
            cat: "Biology",
            topic: "Ecosystems",
            text: "In a food web, only about 10% of energy transfers from one trophic level to the next",
            explanation: "The remaining 90% is lost as heat, respiration, and waste at each feeding level (Lindeman's 10% rule)."
        },
        {
            id: "bio-15",
            grade: 3,
            cat: "Biology",
            topic: "Ecosystems",
            text: "Decomposers such as bacteria and fungi break down dead organisms into soil minerals",
            explanation: "They recycle nutrients back into the ecosystem so producers (plants) can reuse them."
        },
        {
            id: "bio-16",
            grade: 3,
            cat: "Biology",
            topic: "Genetics",
            text: "Human body cells contain 46 chromosomes, or 23 pairs",
            explanation: "This includes 22 pairs of autosomes and 1 pair of sex chromosomes (XX in females, XY in males)."
        },
        {
            id: "bio-17",
            grade: 2,
            cat: "Biology",
            topic: "Immune System",
            text: "White blood cells defend the body by attacking and destroying pathogens",
            explanation: "Some engulf microbes directly (phagocytosis), while others produce antibodies to neutralize foreign invaders."
        },
        {
            id: "bio-18",
            grade: 1,
            cat: "Biology",
            topic: "Plant Reproduction",
            text: "The pistil consists of the stigma, style, and ovary, which develops into a fruit",
            explanation: "After fertilization, ovules inside the ovary become seeds while the ovary wall matures into the fruit."
        },

        // ==========================================
        // 🌍 Earth & Space
        // ==========================================
        // Grade 7 (M.1)
        {
            id: "earth-01",
            grade: 1,
            cat: "Earth & Space",
            topic: "Atmosphere",
            text: "The troposphere is the lowest atmospheric layer where nearly all weather occurs",
            explanation: "It holds the highest concentration of water vapor and air mass, producing clouds, rain, storms, and snow."
        },
        {
            id: "earth-02",
            grade: 1,
            cat: "Earth & Space",
            topic: "Atmosphere",
            text: "The stratosphere contains dense ozone gas that absorbs harmful ultraviolet (UV) radiation",
            explanation: "Ozone (O₃) shields life from dangerous UV rays, and the calm air in this layer is ideal for jet aircraft."
        },
        {
            id: "earth-03",
            grade: 1,
            cat: "Earth & Space",
            topic: "Weather",
            text: "Tropical cyclones form over warm ocean waters exceeding 26.5 °C",
            explanation: "Warm ocean surfaces fuel massive evaporation, releasing latent heat that powers rotating storm winds."
        },
        {
            id: "earth-04",
            grade: 1,
            cat: "Earth & Space",
            topic: "Climate Change",
            text: "The greenhouse effect occurs when gases like CO₂ and methane trap heat in Earth's atmosphere",
            explanation: "Without greenhouse gases Earth would freeze, but excessive amounts cause abnormal global warming."
        },
        // Grade 8 (M.2)
        {
            id: "earth-05",
            grade: 2,
            cat: "Earth & Space",
            topic: "Geology",
            text: "Metamorphic rocks form when existing rocks undergo intense heat and pressure beneath Earth's crust",
            explanation: "For example, limestone transforms into marble and granite into gneiss without melting into magma."
        },
        {
            id: "earth-06",
            grade: 2,
            cat: "Earth & Space",
            topic: "Geology",
            text: "Igneous rocks form from the cooling and crystallization of molten magma or lava",
            explanation: "Slow underground cooling forms intrusive rocks (like granite), while rapid surface cooling forms extrusive rocks (like basalt)."
        },
        {
            id: "earth-07",
            grade: 2,
            cat: "Earth & Space",
            topic: "Geohazards",
            text: "Earthquakes occur when accumulated stress is suddenly released along tectonic fault lines",
            explanation: "When built-up strain exceeds rock strength, plates slip abruptly and radiate seismic waves in all directions."
        },
        {
            id: "earth-08",
            grade: 2,
            cat: "Earth & Space",
            topic: "Earth's Structure",
            text: "Earth's liquid iron-nickel outer core swirls to generate the planet's magnetic field",
            explanation: "Convection of molten metal in the outer core acts as a geodynamo, shielding Earth from cosmic radiation."
        },
        {
            id: "earth-09",
            grade: 2,
            cat: "Earth & Space",
            topic: "Geological Resources",
            text: "Fossils are most commonly preserved in sedimentary rocks",
            explanation: "Gradual sediment deposition buries remains gently without the extreme heat that destroys fossils in igneous rocks."
        },
        // Grade 9 (M.3)
        {
            id: "earth-10",
            grade: 3,
            cat: "Earth & Space",
            topic: "Astronomy",
            text: "Jupiter is the largest and most massive planet in our Solar System",
            explanation: "This gas giant has a powerful magnetic field and the Great Red Spot, a massive storm system."
        },
        {
            id: "earth-11",
            grade: 3,
            cat: "Earth & Space",
            topic: "Astronomy",
            text: "Moon phases occur as the Moon orbits Earth and reflects sunlight at changing angles",
            explanation: "Observers on Earth see varying sunlit portions of the Moon over a ~29.5-day lunar cycle."
        },
        {
            id: "earth-12",
            grade: 3,
            cat: "Earth & Space",
            topic: "Astronomy",
            text: "Ocean tides are driven by tidal gravitational forces between Earth, the Moon, and the Sun",
            explanation: "Because the Moon is much closer to Earth, its tidal influence on oceans is roughly twice as strong as the Sun's."
        },
        {
            id: "earth-13",
            grade: 3,
            cat: "Earth & Space",
            topic: "Astronomy",
            text: "A solar eclipse happens when the Moon passes directly between Earth and the Sun",
            explanation: "The Moon's shadow falls onto Earth's surface, temporarily darkening the Sun during daytime."
        },
        {
            id: "earth-14",
            grade: 3,
            cat: "Earth & Space",
            topic: "Astronomy",
            text: "Stars generate heat and light through nuclear fusion at their cores",
            explanation: "Under extreme temperature and pressure, hydrogen nuclei fuse into helium—the process powering our Sun."
        },
        {
            id: "earth-15",
            grade: 3,
            cat: "Earth & Space",
            topic: "Astronomy",
            text: "A comet is an icy body whose tail always points away from the Sun as it approaches",
            explanation: "Solar wind and radiation pressure push vaporized gas and dust outward, away from the Sun."
        },
        {
            id: "earth-16",
            grade: 3,
            cat: "Earth & Space",
            topic: "Space Technology",
            text: "The James Webb Space Telescope (JWST) detects infrared light to peer through cosmic dust clouds",
            explanation: "This allows astronomers to observe the earliest galaxies and analyze water vapor in exoplanet atmospheres."
        },
        {
            id: "earth-17",
            grade: 3,
            cat: "Earth & Space",
            topic: "Astronomy",
            text: "Polaris (the North Star) aligns with Earth's northern rotational axis, appearing stationary in the sky",
            explanation: "Other stars appear to wheel around Polaris as Earth rotates, making it a reliable navigation marker for true north."
        },
        {
            id: "earth-18",
            grade: 1,
            cat: "Earth & Space",
            topic: "Meteorology",
            text: "A land breeze blows from land toward the sea at night because land cools faster than water",
            explanation: "At night the ocean stays warmer so air rises over the sea, drawing cooler air from the land to replace it."
        }
    ],

    // Trick Cards: Pseudoscience & Science Misconceptions to test critical thinking
    trickCards: [
        {
            id: "trick-01",
            cat: "TRICK",
            text: "Drinking lemon juice mixed with baking soda cures 100% of cancer cells",
            explanation: "Pseudoscience myth: Dietary acidity or alkalinity cannot alter blood pH to cure cancer."
        },
        {
            id: "trick-02",
            cat: "TRICK",
            text: "The Earth is a flat disc enclosed beneath a giant glass ice dome",
            explanation: "Conspiracy myth: Earth is an oblate spheroid, confirmed by satellite imagery and orbital mechanics."
        },
        {
            id: "trick-03",
            cat: "TRICK",
            text: "Microwave ovens leave radioactive contamination inside heated food",
            explanation: "Misconception: Microwaves use non-ionizing radiation that vibrates water molecules to heat food, leaving zero radioactivity."
        },
        {
            id: "trick-04",
            cat: "TRICK",
            text: "Charging a smartphone overnight leaks electrical current directly into your brain",
            explanation: "Fake news: Modern phones and chargers have automatic shutoff circuits and proper electrical insulation."
        },
        {
            id: "trick-05",
            cat: "TRICK",
            text: "Eating tapioca pearls from bubble tea forms permanent plastic clumps in your stomach",
            explanation: "Rumor: Tapioca pearls are made from cassava starch, which human digestive enzymes break down naturally."
        },
        {
            id: "trick-06",
            cat: "TRICK",
            text: "Vaccines contain microscopic tracking microchips to monitor human coordinates",
            explanation: "Conspiracy myth: Vaccines contain immune-stimulating antigens; no tracking microchip can pass through a standard syringe needle."
        }
    ]
};
