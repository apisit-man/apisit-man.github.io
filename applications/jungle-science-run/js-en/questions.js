// Everyday Middle-School Science Question Bank (v2: 78 questions)
// zone 0 = Jungle (Physical Science) | zone 1 = Swamp (Matter & Biology) | zone 2 = Cavern (Energy, Earth & Space)
// Options are shuffled at display time, so correct does not have to stay at index 0.

export const QUESTIONS = [
  /* ============================ Zone 1 : Crystal Jungle ============================ */
  {
    id: 'z0-01', zone: 0, topic: 'Friction',
    q: 'Why do athletic shoe soles have deep tread patterns?',
    a: ['To increase friction and grip the ground', 'To make the shoes lighter', 'To keep water out better'],
    correct: 0,
    why: 'Treads increase friction between the sole and the ground so you do not slip while running.',
  },
  {
    id: 'z0-02', zone: 0, topic: 'Friction',
    q: 'Why do your hands feel warm when you rub them together hard?',
    a: ['Friction converts motion into heat', 'Your hands absorb heat from the air', 'Blood flows faster and heats them up'],
    correct: 0,
    why: 'Work done against friction is converted into thermal energy on the surface of your skin.',
  },
  {
    id: 'z0-03', zone: 0, topic: 'Pressure',
    q: 'Why can we drink liquid up through a straw?',
    a: ['Air pressure pushes the liquid up the straw', 'Our mouth pulls the liquid up directly', 'Gravity pulls the liquid upward'],
    correct: 0,
    why: 'Sucking lowers the air pressure inside the straw, so atmospheric pressure pushes the liquid up.',
  },
  {
    id: 'z0-04', zone: 0, topic: 'Pressure',
    q: 'Why is a sharper knife easier to cut with?',
    a: ['Smaller contact area creates higher pressure', 'A sharp knife is heavier', 'A sharp knife has more friction'],
    correct: 0,
    why: 'Pressure = Force / Area. A sharp edge concentrates the force on a tiny area, creating high pressure.',
  },
  {
    id: 'z0-05', zone: 0, topic: 'Buoyancy',
    q: 'Why do heavy cargo ships need wide hulls?',
    a: ['To displace more water for greater buoyant force', 'To reduce the ship\'s weight', 'To make the ship travel faster'],
    correct: 0,
    why: 'A wider hull displaces a larger volume of water, increasing the upward buoyant force.',
  },
  {
    id: 'z0-06', zone: 0, topic: 'Heat',
    q: 'Why does a metal spoon in hot soup heat your hand faster than a plastic spoon?',
    a: ['Metal conducts heat better', 'Metal always has a higher temperature', 'Plastic traps all the heat inside'],
    correct: 0,
    why: 'Metals have high thermal conductivity, so heat travels rapidly along the spoon to your hand.',
  },
  {
    id: 'z0-07', zone: 0, topic: 'Heat',
    q: 'How does a thermos flask keep drinks hot for a long time?',
    a: ['Double walls with a vacuum in between', 'It is made of non-conductive plastic', 'It has a fan circulating warm air'],
    correct: 0,
    why: 'A vacuum has almost no particles, greatly reducing heat loss by conduction and convection.',
  },
  {
    id: 'z0-08', zone: 0, topic: 'Heat',
    q: 'How does sweating help cool down your body?',
    a: ['Evaporation absorbs heat from your skin', 'Sweat has a very low temperature', 'Sweat reflects heat away'],
    correct: 0,
    why: 'Evaporating sweat requires latent heat, which it absorbs from your skin.',
  },
  {
    id: 'z0-09', zone: 0, topic: 'Heat',
    q: 'Why does a black pot heat up faster in sunlight than a white pot?',
    a: ['Dark surfaces absorb thermal radiation better', 'Black surfaces conduct electricity better', 'Black pots have less mass'],
    correct: 0,
    why: 'Dark surfaces absorb radiant heat much better than light, reflective surfaces.',
  },
  {
    id: 'z0-10', zone: 0, topic: 'Light',
    q: 'Which property of light causes shadows to form?',
    a: ['Light travels in straight lines', 'Light bends around all objects', 'Light passes through every material'],
    correct: 0,
    why: 'Because light travels in straight lines, opaque objects block it and cast a shadow.',
  },
  {
    id: 'z0-11', zone: 0, topic: 'Refraction',
    q: 'Why does a fish underwater appear shallower than it really is?',
    a: ['Light refracts as it exits water into air', 'Light reflects off the water surface', 'Our eyes misjudge the focus'],
    correct: 0,
    why: 'Light from the fish bends when leaving water into air, making the image appear higher.',
  },
  {
    id: 'z0-12', zone: 0, topic: 'Light',
    q: 'Why can we see our face in a mirror?',
    a: ['Light reflects from our face off the mirror', 'The mirror emits its own light', 'Light passes straight through the mirror'],
    correct: 0,
    why: 'A smooth mirror reflects light cleanly back to our eyes, forming a clear image.',
  },
  {
    id: 'z0-13', zone: 0, topic: 'Optics',
    q: 'Which type of lens does a nearsighted person need?',
    a: ['Concave lens', 'Convex lens', 'Flat glass lens'],
    correct: 0,
    why: 'A concave lens diverges light slightly so the image focuses properly on the retina.',
  },
  {
    id: 'z0-14', zone: 0, topic: 'Color & Light',
    q: 'What causes a rainbow to appear in the sky?',
    a: ['White light refracts and disperses in water droplets', 'Different colored clouds merge together', 'Light reflects off the ground'],
    correct: 0,
    why: 'Raindrops act like tiny prisms, refracting and separating white sunlight into colors.',
  },
  {
    id: 'z0-15', zone: 0, topic: 'Sound',
    q: 'When you tap a bottle with more water vs. less water, how does the sound differ?',
    a: ['The bottle with less water has a higher pitch', 'The bottle with more water has a higher pitch', 'Both produce the exact same pitch'],
    correct: 0,
    why: 'Water dampens vibration; with less water, the glass vibrates faster and produces a higher pitch.',
  },
  {
    id: 'z0-16', zone: 0, topic: 'Sound',
    q: 'Why is listening to very loud music on headphones for a long time harmful?',
    a: ['Sound-sensing hair cells in the inner ear are damaged', 'The eardrum grows thicker', 'Sound builds up in the ear until it bursts'],
    correct: 0,
    why: 'Tiny hair cells in the inner ear can be permanently damaged by prolonged loud sounds.',
  },
  {
    id: 'z0-17', zone: 0, topic: 'Sound',
    q: 'Why do you hear an echo when you shout inside a cave?',
    a: ['Sound waves reflect off the cave walls', 'Sound travels slower inside caves', 'Ears process sound more slowly'],
    correct: 0,
    why: 'Sound bounces off hard cave walls and reaches your ears slightly later as an echo.',
  },
  {
    id: 'z0-18', zone: 0, topic: 'Static Electricity',
    q: 'Why can a comb rubbed on hair pick up small pieces of paper?',
    a: ['The comb builds up static electric charge', 'The comb contains a magnet', 'The paper has no weight'],
    correct: 0,
    why: 'Friction transfers electrons, giving the comb a static charge that attracts light objects.',
  },
  {
    id: 'z0-19', zone: 0, topic: 'Circuits',
    q: 'Why does a light bulb turn on when you flip the switch?',
    a: ['The circuit closes so electric current can flow', 'The switch increases the voltage', 'The switch cools down the bulb'],
    correct: 0,
    why: 'Closing the switch completes the circuit path, allowing electric current to flow through the bulb.',
  },
  {
    id: 'z0-20', zone: 0, topic: 'Electromagnetism',
    q: 'What makes an electric fan spin?',
    a: ['Magnetic force acting on a current-carrying coil', 'Heat pushing the fan blades', 'Outside air pushing the blades'],
    correct: 0,
    why: 'An electric motor uses magnetic forces on current-carrying coils to spin the shaft.',
  },
  {
    id: 'z0-21', zone: 0, topic: 'Simple Machines',
    q: 'Why is it easier to lift a heavy rock using a wooden lever?',
    a: ['A lever multiplies the force applied to the rock', 'Wood is heavier than rock', 'Wood absorbs heat from the rock'],
    correct: 0,
    why: 'A lever and fulcrum increase the turning effect (moment) of your force, making lifting easier.',
  },
  {
    id: 'z0-22', zone: 0, topic: 'Simple Machines',
    q: 'How does a pulley system help lift heavy loads?',
    a: ['It changes force direction and reduces effort needed', 'It decreases the object\'s actual mass', 'It cuts gravity in half'],
    correct: 0,
    why: 'Pulleys redirect force and multiple pulleys share the load to reduce the effort required.',
  },
  {
    id: 'z0-23', zone: 0, topic: 'Density',
    q: 'Why does ice float on liquid water?',
    a: ['Ice is less dense than liquid water', 'Ice is lighter than air', 'Air bubbles push ice up'],
    correct: 0,
    why: 'Ice has a lower density than liquid water, so the buoyant force exceeds its weight.',
  },
  {
    id: 'z0-24', zone: 0, topic: 'Buoyancy',
    q: 'How can a steel ship weighing thousands of tons float?',
    a: ['Its hollow hull lowers its overall average density', 'Steel is lighter than water', 'Wind holds the ship up'],
    correct: 0,
    why: 'The hollow shape displaces a huge volume of water, making the buoyant force greater than the ship\'s weight.',
  },
  {
    id: 'z0-25', zone: 0, topic: 'Phase Change',
    q: 'Does melting ice absorb or release heat?',
    a: ['It absorbs heat from its surroundings', 'It releases heat outward', 'Heat is not involved'],
    correct: 0,
    why: 'Melting requires latent heat of fusion, which ice absorbs from the surrounding air or liquid.',
  },
  {
    id: 'z0-26', zone: 0, topic: 'Density',
    q: 'Why does an egg float in concentrated salt water?',
    a: ['Salt water is denser than fresh water', 'Salt makes the egg lighter', 'Salt pushes the egg with electricity'],
    correct: 0,
    why: 'Dissolved salt increases water density, increasing the buoyant force until it lifts the egg.',
  },

  /* ========================== Zone 2 : Glowing Swamp ========================== */
  {
    id: 'z1-01', zone: 1, topic: 'Dissolving',
    q: 'Why does sugar dissolve faster in hot water than in cold water?',
    a: ['Hot water molecules move faster', 'Hot water is denser than cold water', 'Hot water has stronger gravity'],
    correct: 0,
    why: 'Higher temperature makes water molecules move faster and collide with sugar more often.',
  },
  {
    id: 'z1-02', zone: 1, topic: 'Solutions',
    q: 'In salt water, what is the solute?',
    a: ['Salt', 'Water', 'Both salt and water'],
    correct: 0,
    why: 'Salt is the solute (dissolved substance), while water is the solvent.',
  },
  {
    id: 'z1-03', zone: 1, topic: 'Separation',
    q: 'How can you separate sand from water?',
    a: ['Filter through filter paper', 'Heat until it boils', 'Use a magnet'],
    correct: 0,
    why: 'Sand particles are larger than the pores in filter paper, so they stay behind on the filter.',
  },
  {
    id: 'z1-04', zone: 1, topic: 'Phase Change',
    q: 'What is it called when steam turns into water droplets on a pot lid?',
    a: ['Condensation', 'Evaporation', 'Melting'],
    correct: 0,
    why: 'Water vapor loses heat when hitting the cooler lid and condenses back into liquid water.',
  },
  {
    id: 'z1-05', zone: 1, topic: 'Acids & Bases',
    q: 'What property does lemon juice have?',
    a: ['Acidic, with a pH below 7', 'Basic, with a pH above 7', 'Neutral, with a pH equal to 7'],
    correct: 0,
    why: 'Citric acid in lemons gives lemon juice a pH of around 2 to 3.',
  },
  {
    id: 'z1-06', zone: 1, topic: 'Acids & Bases',
    q: 'What property does soap have?',
    a: ['Weakly basic, with a pH above 7', 'Strongly acidic', 'Completely neutral'],
    correct: 0,
    why: 'Soap is made from alkali and fats, giving it mildly basic (alkaline) properties.',
  },
  {
    id: 'z1-07', zone: 1, topic: 'Acids & Bases',
    q: 'How do antacid tablets relieve stomach acid?',
    a: ['They neutralize excess acid in the stomach', 'They add more acid to digest faster', 'They kill all bacteria'],
    correct: 0,
    why: 'Antacids are mild bases that react with and neutralize excess hydrochloric acid.',
  },
  {
    id: 'z1-08', zone: 1, topic: 'Acids & Bases',
    q: 'Why shouldn\'t you store lemon juice in a metal container for a long time?',
    a: ['Acids react with many metals', 'The lemon juice will get too cold', 'Metal absorbs all the juice'],
    correct: 0,
    why: 'Acids react with certain metals, corroding the container and contaminating the drink.',
  },
  {
    id: 'z1-09', zone: 1, topic: 'Digestive System',
    q: 'Which nutrient does an enzyme in saliva begin to digest?',
    a: ['Starch (carbohydrates)', 'Protein', 'Fat'],
    correct: 0,
    why: 'Amylase in saliva breaks down starch into smaller sugar molecules.',
  },
  {
    id: 'z1-10', zone: 1, topic: 'Digestive System',
    q: 'What does the stomach use to digest proteins?',
    a: ['Acid and the enzyme pepsin', 'Bile from the liver', 'Saliva'],
    correct: 0,
    why: 'The stomach secretes hydrochloric acid and pepsin to break proteins into smaller chains.',
  },
  {
    id: 'z1-11', zone: 1, topic: 'Digestive System',
    q: 'Where are most nutrients absorbed into the bloodstream?',
    a: ['Small intestine', 'Stomach', 'Esophagus'],
    correct: 0,
    why: 'The small intestine is lined with villi that maximize surface area for nutrient absorption.',
  },
  {
    id: 'z1-12', zone: 1, topic: 'Respiratory System',
    q: 'What does the diaphragm do when you inhale?',
    a: ['Contracts and moves downward', 'Relaxes and moves upward', 'Stops moving completely'],
    correct: 0,
    why: 'Contracting downward expands chest volume and lowers pressure, drawing air into the lungs.',
  },
  {
    id: 'z1-13', zone: 1, topic: 'Respiratory System',
    q: 'Which gases do the lungs take in and release, respectively?',
    a: ['Take in oxygen, release carbon dioxide', 'Take in carbon dioxide, release oxygen', 'Take in and release the same gases'],
    correct: 0,
    why: 'Lungs absorb O2 for cellular respiration and expel CO2 waste.',
  },
  {
    id: 'z1-14', zone: 1, topic: 'Circulatory System',
    q: 'Which blood vessels carry blood away from the heart?',
    a: ['Arteries', 'Veins', 'Lymph vessels'],
    correct: 0,
    why: 'Arteries carry blood pumped out of the heart to organs throughout the body.',
  },
  {
    id: 'z1-15', zone: 1, topic: 'Circulatory System',
    q: 'How many chambers does the human heart have?',
    a: ['4 chambers', '2 chambers', '3 chambers'],
    correct: 0,
    why: 'The human heart has 4 chambers: left and right atria, and left and right ventricles.',
  },
  {
    id: 'z1-16', zone: 1, topic: 'Nervous System',
    q: 'Why do you pull your hand back instantly after touching a hot pan?',
    a: ['A reflex arc through the spinal cord', 'The brain thinks carefully first', 'Muscles decide on their own'],
    correct: 0,
    why: 'A reflex takes a fast shortcut through the spinal cord for instant protection.',
  },
  {
    id: 'z1-17', zone: 1, topic: 'Nervous System',
    q: 'What does getting enough sleep benefit the most?',
    a: ['Brain function and learning', 'Stomach digestion', 'Fingernail growth'],
    correct: 0,
    why: 'Sleep helps the brain consolidate memories and repair cells.',
  },
  {
    id: 'z1-18', zone: 1, topic: 'Immunity',
    q: 'How do vaccines help prevent disease?',
    a: ['They train the body to build immunity in advance', 'They kill every germ in the body forever', 'They only provide extra vitamins'],
    correct: 0,
    why: 'Vaccines stimulate the immune system to produce antibodies and memory cells.',
  },
  {
    id: 'z1-19', zone: 1, topic: 'Immunity',
    q: 'What is the main job of white blood cells?',
    a: ['Fight germs and foreign invaders', 'Carry oxygen', 'Help blood clot'],
    correct: 0,
    why: 'White blood cells are a key part of the body\'s immune defense system.',
  },
  {
    id: 'z1-20', zone: 1, topic: 'Plants',
    q: 'What do plants need to make their own food?',
    a: ['Carbon dioxide, water, and sunlight', 'Oxygen and soil only', 'Water and minerals only'],
    correct: 0,
    why: 'Photosynthesis uses CO2, water, and light energy to produce sugar and oxygen.',
  },
  {
    id: 'z1-21', zone: 1, topic: 'Plants',
    q: 'What is the main function of plant roots?',
    a: ['Absorb water and minerals', 'Perform photosynthesis', 'Produce seeds'],
    correct: 0,
    why: 'Roots absorb water and minerals from soil and anchor the plant.',
  },
  {
    id: 'z1-22', zone: 1, topic: 'Plants',
    q: 'Do plants respire (breathe) at night?',
    a: ['Yes, they respire all the time', 'No, only during the day', 'They never respire'],
    correct: 0,
    why: 'Plants respire 24/7, though during the day photosynthesis produces more oxygen than they use.',
  },
  {
    id: 'z1-23', zone: 1, topic: 'Food Chains',
    q: 'In the food chain "Rice -> Rat -> Snake", what is the snake?',
    a: ['Secondary consumer', 'Producer', 'Decomposer'],
    correct: 0,
    why: 'Rice is the producer, rat is the primary consumer, so the snake is the secondary consumer.',
  },
  {
    id: 'z1-24', zone: 1, topic: 'Ecosystems',
    q: 'What is a major effect of deforestation?',
    a: ['Destroys habitats and reduces biodiversity', 'Makes the Earth cooler every year', 'Stops rain permanently everywhere'],
    correct: 0,
    why: 'Forests provide habitats and food; clearing them disrupts ecosystem balance.',
  },
  {
    id: 'z1-25', zone: 1, topic: 'Genetics',
    q: 'Why do offspring resemble their parents?',
    a: ['They inherit genes from both parents', 'They eat the same food', 'They breathe the same air'],
    correct: 0,
    why: 'Genes passed from both parents carry traits from one generation to the next.',
  },
  {
    id: 'z1-26', zone: 1, topic: 'Cells',
    q: 'What is the basic structural unit of all living things?',
    a: ['Cells', 'Atoms only', 'Minerals'],
    correct: 0,
    why: 'The cell is the smallest living unit that makes up all organisms.',
  },

  /* ========================== Zone 3 : Crystal Cavern ========================== */
  {
    id: 'z2-01', zone: 2, topic: 'Home Electricity',
    q: 'When does a circuit breaker trip and cut off power?',
    a: ['When electric current exceeds safe limits', 'When a light bulb burns out', 'When you turn off a wall switch'],
    correct: 0,
    why: 'Excessive current causes overheating; the breaker trips to prevent electrical fires.',
  },
  {
    id: 'z2-02', zone: 2, topic: 'Electrical Safety',
    q: 'Why should you never touch an electrical plug with wet hands?',
    a: ['Water conducts electricity easily through your body', 'Water melts plastic plugs', 'Water increases voltage'],
    correct: 0,
    why: 'Wet skin lowers electrical resistance, allowing dangerous current to flow through your body.',
  },
  {
    id: 'z2-03', zone: 2, topic: 'Electrical Safety',
    q: 'What is the purpose of a ground wire in a plug?',
    a: ['Safely directs leaked current into the ground', 'Boosts appliance voltage', 'Makes lights brighter'],
    correct: 0,
    why: 'A ground wire provides a safe path for fault current, reducing the risk of electric shock.',
  },
  {
    id: 'z2-04', zone: 2, topic: 'Electricity',
    q: 'Why are LED bulbs more energy-efficient than incandescent bulbs?',
    a: ['They convert more electrical energy into light', 'They produce less brightness', 'They run at lower voltage only'],
    correct: 0,
    why: 'Incandescent bulbs waste most energy as heat, while LEDs convert far more into light.',
  },
  {
    id: 'z2-05', zone: 2, topic: 'Energy',
    q: 'Which of these is a renewable energy source?',
    a: ['Wind energy', 'Coal', 'Crude oil'],
    correct: 0,
    why: 'Wind is naturally replenished, unlike fossil fuels which are finite.',
  },
  {
    id: 'z2-06', zone: 2, topic: 'Energy',
    q: 'What energy conversion happens in a solar panel?',
    a: ['Light energy into electrical energy', 'Heat into sound energy', 'Wind into electrical energy'],
    correct: 0,
    why: 'Solar cells convert sunlight directly into electrical energy.',
  },
  {
    id: 'z2-07', zone: 2, topic: 'Energy',
    q: 'When you drop a ball from a height, what energy transformation occurs?',
    a: ['Gravitational potential to kinetic energy', 'Kinetic to gravitational potential energy', 'Heat to light energy'],
    correct: 0,
    why: 'As the ball falls, stored gravitational potential energy turns into kinetic energy of motion.',
  },
  {
    id: 'z2-08', zone: 2, topic: 'Energy',
    q: 'What is the most effective way to save electricity at home?',
    a: ['Turn off appliances when not in use', 'Leave the AC running all day', 'Keep every room light on'],
    correct: 0,
    why: 'Switching off unused devices directly reduces electricity consumption.',
  },
  {
    id: 'z2-09', zone: 2, topic: 'Earth',
    q: 'Why are summer days longer than nights?',
    a: ['Earth\'s axis is tilted toward the Sun', 'Earth spins faster in summer', 'The Sun grows larger'],
    correct: 0,
    why: 'Earth\'s 23.5-degree axial tilt gives the summer hemisphere longer hours of sunlight.',
  },
  {
    id: 'z2-10', zone: 2, topic: 'Astronomy',
    q: 'Why does the Moon rise about 50 minutes later each day?',
    a: ['The Moon orbits in the same direction Earth rotates', 'The Moon spins slower each day', 'Earth rotates faster each day'],
    correct: 0,
    why: 'As the Moon moves forward in its orbit, Earth has to rotate a bit extra to face it again.',
  },
  {
    id: 'z2-11', zone: 2, topic: 'Astronomy',
    q: 'When does a solar eclipse happen?',
    a: ['The Moon is between Earth and the Sun', 'Earth is between the Moon and the Sun', 'The Sun is between Earth and the Moon'],
    correct: 0,
    why: 'The Moon casts its shadow onto Earth, blocking our view of the Sun.',
  },
  {
    id: 'z2-12', zone: 2, topic: 'Earth',
    q: 'What causes most earthquakes?',
    a: ['Movement of Earth\'s tectonic plates', 'Strong underground winds', 'Boiling groundwater'],
    correct: 0,
    why: 'Stress built up along moving tectonic plate boundaries is suddenly released as seismic waves.',
  },
  {
    id: 'z2-13', zone: 2, topic: 'Water Cycle',
    q: 'How does water from the ocean rise into the sky?',
    a: ['Evaporation heated by the Sun', 'Pulled up by gravity', 'Lifted directly by wind'],
    correct: 0,
    why: 'Solar heat warms ocean water, turning it into water vapor that rises into the atmosphere.',
  },
  {
    id: 'z2-14', zone: 2, topic: 'Weather',
    q: 'How does rain form?',
    a: ['Water vapor condenses into heavy droplets and falls', 'Clouds dissolve into liquid', 'Wind blows water up into the sky'],
    correct: 0,
    why: 'Water vapor condenses into cloud droplets that merge until they are heavy enough to fall.',
  },
  {
    id: 'z2-15', zone: 2, topic: 'Weather',
    q: 'What causes wind?',
    a: ['Air moving from high pressure to low pressure', 'The Moon pulling the air', 'Earth\'s spin sucking air'],
    correct: 0,
    why: 'Differences in atmospheric pressure cause air to flow from high-pressure to low-pressure areas.',
  },
  {
    id: 'z2-16', zone: 2, topic: 'Weather',
    q: 'Why do we hear thunder after seeing lightning?',
    a: ['Sound travels much slower than light', 'Thunder always happens later', 'Ears react slower than eyes'],
    correct: 0,
    why: 'Light travels at ~300,000 km/s, while sound travels at only ~340 m/s in air.',
  },
  {
    id: 'z2-17', zone: 2, topic: 'Solar System',
    q: 'Which planet is closest to the Sun?',
    a: ['Mercury', 'Venus', 'Earth'],
    correct: 0,
    why: 'Mercury is the innermost planet in our solar system.',
  },
  {
    id: 'z2-18', zone: 2, topic: 'Gravity',
    q: 'Why do astronauts float inside a space station?',
    a: ['They are in continuous free fall with the station', 'There is zero gravity in orbit', 'Space pulls them upward'],
    correct: 0,
    why: 'Both the station and astronauts fall around Earth together, creating weightlessness.',
  },
  {
    id: 'z2-19', zone: 2, topic: 'Materials',
    q: 'Why does plastic take so long to decompose?',
    a: ['Microorganisms cannot easily break down its bonds', 'Plastic is very heavy', 'Plastic absorbs water'],
    correct: 0,
    why: 'Plastic has strong synthetic polymer bonds that bacteria and fungi break down very slowly.',
  },
  {
    id: 'z2-20', zone: 2, topic: 'Environment',
    q: 'Which items belong in a recycling bin?',
    a: ['Plastic bottles and aluminum cans', 'Food scraps', 'Used diapers'],
    correct: 0,
    why: 'Clean plastic bottles and metal cans can be melted down and remade into new products.',
  },
  {
    id: 'z2-21', zone: 2, topic: 'Environment',
    q: 'Why must used batteries be separated from regular trash?',
    a: ['They contain heavy metals that pollute soil and water', 'They contain solid gold inside', 'Every battery explodes on its own'],
    correct: 0,
    why: 'Heavy metals in batteries like mercury and cadmium can leak and contaminate the environment.',
  },
  {
    id: 'z2-22', zone: 2, topic: 'Appliances',
    q: 'How does a refrigerator keep food cold?',
    a: ['It pumps heat from inside the fridge to the outside', 'It blows cold air in from outside', 'It stops air molecules from moving'],
    correct: 0,
    why: 'A refrigerant absorbs heat from inside the fridge and releases it outside.',
  },
  {
    id: 'z2-23', zone: 2, topic: 'Waves',
    q: 'How does a microwave oven heat food?',
    a: ['Microwaves make water molecules in food vibrate', 'Hot air blows on the food', 'Ultraviolet light heats the surface'],
    correct: 0,
    why: 'Microwaves cause water molecules in food to vibrate rapidly, generating heat.',
  },
  {
    id: 'z2-24', zone: 2, topic: 'Heat',
    q: 'Why does boiling water kill germs?',
    a: ['High heat denatures proteins in germs', 'Boiling water has extra oxygen', 'Bubbles crush the germs'],
    correct: 0,
    why: 'High temperatures denature proteins and damage the cell membranes of pathogens.',
  },
  {
    id: 'z2-25', zone: 2, topic: 'Energy',
    q: 'How does an air conditioner cool a room?',
    a: ['It removes heat from inside and releases it outside', 'It pumps cool air in from outdoors', 'It makes the air stop moving'],
    correct: 0,
    why: 'An AC transfers indoor heat to the outdoor unit via refrigerant.',
  },
  {
    id: 'z2-26', zone: 2, topic: 'Electricity',
    q: 'Why are electrical wires coated in plastic?',
    a: ['Plastic is an electrical insulator', 'Plastic conducts electricity well', 'Plastic increases voltage'],
    correct: 0,
    why: 'Plastic insulation prevents electric current from shocking anyone who touches the wire.',
  },
];

let customQuestions = null;

export function setCustomQuestions(list) {
  if (Array.isArray(list) && list.length > 0) {
    customQuestions = list;
    try {
      localStorage.setItem('jsr-custom-questions-v1', JSON.stringify(list));
    } catch (e) {}
  } else {
    customQuestions = null;
    try {
      localStorage.removeItem('jsr-custom-questions-v1');
    } catch (e) {}
  }
}

export function loadSavedCustomQuestions() {
  try {
    const raw = localStorage.getItem('jsr-custom-questions-v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        customQuestions = parsed;
        return customQuestions;
      }
    }
  } catch (e) {}
  customQuestions = null;
  return null;
}

export function getActiveQuestions() {
  if (!customQuestions) {
    loadSavedCustomQuestions();
  }
  return customQuestions && customQuestions.length > 0 ? customQuestions : QUESTIONS;
}

export function isUsingCustomQuestions() {
  if (!customQuestions) loadSavedCustomQuestions();
  return !!(customQuestions && customQuestions.length > 0);
}

/**
 * Assign questions to each gate by zone so difficulty/topics progress naturally
 * and avoid repeating questions within a single run.
 */
export function assignQuestions(gates, rng) {
  const active = getActiveQuestions();
  const pool = [[], [], []];
  for (const q of active) {
    const z = Math.max(0, Math.min(2, typeof q.zone === 'number' ? q.zone : 0));
    pool[z].push(q);
  }

  // Fallback if any zone has no questions
  const allAvailable = active.slice();
  for (let z = 0; z < 3; z++) {
    if (pool[z].length === 0) {
      pool[z] = allAvailable.length > 0 ? allAvailable.slice() : QUESTIONS.slice();
    }
  }

  const needs = [[], [], []];
  for (const g of gates) needs[g.zone].push(g);

  const assign = new Map();
  for (let z = 0; z < 3; z++) {
    const list = pool[z].slice();
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(rng.next() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    needs[z].forEach((g, i) => {
      if (!list.length) return;
      assign.set(g.index, list[i % list.length]);
    });
  }
  return assign;
}

export function topicList() {
  const active = getActiveQuestions();
  const set = new Set();
  for (const q of active) set.add(q.topic);
  return [...set];
}
