    // --- Audio Sound Effects (Web Audio API) ---
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    function playSound(type) {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        if (type === 'click') {
            osc.frequency.setValueAtTime(400, audioCtx.currentTime);
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
            osc.start(); osc.stop(audioCtx.currentTime + 0.1);
        } else if (type === 'success') {
            osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
            osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1); // E5
            osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.2); // G5
            gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
            osc.start(); osc.stop(audioCtx.currentTime + 0.4);
        } else if (type === 'error') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, audioCtx.currentTime);
            gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
            osc.start(); osc.stop(audioCtx.currentTime + 0.3);
        }
    }

    // --- Game Data ---
    let playerRole = "";
    let score = 0;
    let currentStep = 0;
    let teacherMode = false;
    let lives = 3;
    let timeRemaining = 30;
    let timerInterval = null;
    let currentPlayScenes = [];
    let defaultTimer = 30;

    const scenes = [
        {
            title: "Scene 1: Launch Pad",
            desc: "A 500-ton rocket is preparing to launch into space. To lift off, which physics principle must the rocket engines rely on, and how must the thrust be generated?",
            concept: "Force & Newton's 3rd Law of Motion (Action = Reaction)",
            teacherNote: "Emphasize that the action force (exhaust gas pushed downward) produces a reaction force (rocket pushed upward), and thrust must exceed weight (mg) for liftoff.",
            choices: [
                {
                    text: "Expel high-pressure exhaust gases downward to create an upward reaction force",
                    correct: true,
                    feedback: "Correct! By Newton's 3rd Law, expelling exhaust downward (Action) produces an equal and opposite upward force (Reaction) that propels the rocket into space."
                },
                {
                    text: "Ignite charges above the spacecraft to pull the upper air and lift the rocket",
                    correct: false,
                    hint: "Hint: Air does not act like a magnet pulling the rocket up. Think about Newton's 3rd Law of action and reaction.",
                    feedback: "Not quite! Rocket propulsion relies on expelling mass downward to generate an upward thrust according to Action = Reaction."
                },
                {
                    text: "Generate thrust exactly equal to the rocket's weight for a smooth liftoff",
                    correct: false,
                    hint: "Hint: If upward thrust equals downward weight, the net force is zero—the rocket will just hover without accelerating upward!",
                    feedback: "Close, but not enough! If thrust equals weight, the rocket only hovers. Thrust must be greater than weight to accelerate upward."
                }
            ]
        },
        {
            title: "Scene 2: Deep Space",
            desc: "The spacecraft has escaped Earth's atmosphere into the vacuum of deep space (no air, no friction), cruising at 20,000 km/h. If you shut down all engines now, what happens to its motion?",
            concept: "Motion, Velocity & Newton's 1st Law (Law of Inertia)",
            teacherNote: "Students often think 'no force means the ship stops.' Emphasize that without friction in space, an object maintains its constant velocity without burning fuel.",
            choices: [
                {
                    text: "The spacecraft will gradually slow down and stop because no engine is pushing it",
                    correct: false,
                    hint: "Hint: On Earth, cars stop because of friction from the road and air. Is there friction in deep space?",
                    feedback: "Not in space! In a vacuum there is no air resistance or friction to brake the spacecraft, so it will not slow down on its own."
                },
                {
                    text: "The spacecraft will continue moving at a constant 20,000 km/h in the same direction without using fuel",
                    correct: true,
                    feedback: "Excellent! By Newton's 1st Law (Inertia), with no external net force (like friction), the spacecraft maintains its constant velocity indefinitely."
                },
                {
                    text: "The spacecraft will spin out of control and immediately fall back to Earth",
                    correct: false,
                    hint: "Hint: The ship already has high forward velocity and has escaped Earth's pull. Think about inertia.",
                    feedback: "Incorrect! Having high forward velocity away from Earth, the spacecraft maintains its forward motion due to inertia."
                }
            ]
        },
        {
            title: "Scene 3: Asteroid Field",
            desc: "Radar detects an asteroid field ahead! Turning sharply requires massive fuel, but the scientist suggests using nearby Jupiter to help. What should the spacecraft do according to physics?",
            concept: "Gravity & Gravity Assist (Slingshot Effect)",
            teacherNote: "Connect gravity not just to 'falling down,' but to how real spacecraft (like Voyager) use planetary gravity to bend trajectories and gain speed.",
            choices: [
                {
                    text: "Fire high-powered lasers at Jupiter to push the spacecraft away in the opposite direction",
                    correct: false,
                    hint: "Hint: Light has negligible momentum for moving a massive spacecraft; this would waste huge energy for almost no effect.",
                    feedback: "Cool in sci-fi movies, but in physics the radiation pressure from a laser is far too weak to significantly alter a spacecraft's trajectory."
                },
                {
                    text: "Fly close past Jupiter to use its gravity to bend the trajectory and boost speed",
                    correct: true,
                    feedback: "Smart and accurate! This is a Gravity Assist (Slingshot). The spacecraft borrows orbital momentum from the planet to change direction and gain speed while saving fuel."
                },
                {
                    text: "Activate shields and ram straight through the asteroids so action force knocks them aside",
                    correct: false,
                    hint: "Hint: Remember the reaction force acts back on the spacecraft too! A direct collision would cause catastrophic damage.",
                    feedback: "Too dangerous! Even if the asteroids scatter, an equal and opposite reaction force would smash the spacecraft."
                }
            ]
        },
        {
            title: "Scene 4: Lunar Landing",
            desc: "We've reached Luna-9! This moon has 'no atmosphere' but has 'gravity' pulling the lander down with acceleration. How should you slow down for a soft landing?",
            concept: "Friction, Gravity & Acceleration",
            teacherNote: "The distractor is the parachute. Students must realize parachutes rely on air resistance (drag), which does not exist without an atmosphere.",
            choices: [
                {
                    text: "Deploy a giant parachute so air resistance slows the spacecraft down",
                    correct: false,
                    hint: "Hint: Read carefully—Luna-9 has NO atmosphere (no air). Can a parachute work without air?",
                    feedback: "A classic trap! Parachutes depend on air drag. With no atmosphere on the moon, a parachute cannot slow the lander at all!"
                },
                {
                    text: "Let the lander free-fall and deploy spring-loaded landing gear to absorb the full impact",
                    correct: false,
                    hint: "Hint: Even with weaker lunar gravity, free-falling from orbit builds enormous speed—far too much for springs alone.",
                    feedback: "Won't survive! The kinetic energy from orbital descent is far greater than landing springs can absorb."
                },
                {
                    text: "Fire retro-rockets downward to generate thrust opposing the moon's gravity",
                    correct: true,
                    feedback: "Mission-worthy decision! Without air for drag, we must create our own opposing force using retro-rockets to counter gravity and touch down softly."
                }
            ]
        },
        {
            title: "Crisis Scene: Space Debris",
            desc: "An old satellite fragment is hurtling toward the ship! You have a large unused spare oxygen tank. How can you apply physics to dodge the debris?",
            concept: "Conservation of Momentum & Newton's 3rd Law",
            teacherNote: "Demonstrates ejecting mass in one direction (Action) to propel the main body in the opposite direction (Reaction).",
            choices: [
                {
                    text: "Throw the oxygen tank toward the incoming debris so the reaction force pushes the ship backward",
                    correct: true,
                    feedback: "Quick thinking! Throwing the tank forward (Action) pushes the spacecraft backward (Reaction), helping you dodge the debris in time."
                },
                {
                    text: "Vent oxygen into a mist around the ship to slow the debris with air friction",
                    correct: false,
                    hint: "Hint: Gas in space disperses almost instantly at near-zero density—nowhere near enough to slow fast-moving debris.",
                    feedback: "Ineffective! The vented gas density is far too low to create meaningful drag on high-speed debris."
                },
                {
                    text: "Use the oxygen tank as a front bumper shield to absorb the impact",
                    correct: false,
                    hint: "Hint: A pressurized oxygen tank struck at high speed could explode!",
                    feedback: "Extremely dangerous! The pressurized tank could rupture and explode, causing even worse damage."
                }
            ]
        },
        {
            title: "Crisis Scene: Solar Flare",
            desc: "Mission Control warns that a solar flare carrying high-energy charged particles is about to hit the ship, threatening all electronics. How do we protect the spacecraft?",
            concept: "Magnetic Fields & Charged Particles",
            teacherNote: "Relate to Earth's magnetic field shielding us from solar wind: a magnetic field deflects moving charged particles.",
            choices: [
                {
                    text: "Shut down all power temporarily and deploy a wire mesh around the hull",
                    correct: false,
                    hint: "Hint: A wire mesh (Faraday cage) blocks electromagnetic waves, but high-energy charged particles can penetrate or damage it.",
                    feedback: "Not safe enough! High-energy charged particles from a solar flare can penetrate thin mesh and harm the crew."
                },
                {
                    text: "Activate an artificial magnetic field around the ship to deflect the charged particles",
                    correct: true,
                    feedback: "Correct! Moving charged particles experience a magnetic force that deflects their path—just like Earth's magnetosphere protects us."
                },
                {
                    text: "Accelerate straight into the solar flare at maximum speed to minimize exposure time",
                    correct: false,
                    hint: "Hint: Flying head-on at higher speed increases the relative impact energy of the particles!",
                    feedback: "Bad idea! Higher relative velocity means more energetic particle impacts and greater structural damage."
                }
            ]
        },
        {
            title: "Crisis Scene: Spacewalk",
            desc: "While repairing a communications cable outside in zero gravity, your tether snaps! You are drifting away from the ship with only a heavy wrench in hand. How do you get back?",
            concept: "Newton's 3rd Law in Weightlessness",
            teacherNote: "Classic physics problem: throwing an object in one direction propels you in the opposite direction.",
            choices: [
                {
                    text: "Make swimming motions in space to paddle back to the ship",
                    correct: false,
                    hint: "Hint: Swimming works by pushing water backward. Is there any matter to push against in a vacuum?",
                    feedback: "Exhausting and futile! In the vacuum of space there is no medium like water or air to push against."
                },
                {
                    text: "Throw the heavy wrench directly away from the ship so the reaction pushes you back toward it",
                    correct: true,
                    feedback: "Spot on! By Action = Reaction, throwing the wrench away from the ship exerts an equal force pushing you back toward safety."
                },
                {
                    text: "Keep the wrench and blow air forcefully backward to propel yourself",
                    correct: false,
                    hint: "Hint: You're wearing a sealed spacesuit helmet! Your breath can't even escape outside.",
                    feedback: "Your breath stays inside the helmet! Even if it escaped, air has far too little mass to move you in time."
                }
            ]
        },
        {
            title: "Crisis Scene: Heavy Lifting",
            desc: "The ship lands on Planet A, which has 1/6th of Earth's gravity. You must lift an ore rock with a mass of 600 kg. What are its mass and weight on this planet?",
            concept: "Mass stays constant, while Weight changes with gravity",
            teacherNote: "Distinguish between mass (amount of matter) and weight (gravitational force acting on mass).",
            choices: [
                {
                    text: "Mass is 100 kg, and weight is 6 times smaller",
                    correct: false,
                    hint: "Hint: Mass is the amount of matter in an object. Does matter disappear when you visit another planet?",
                    feedback: "Incorrect! Mass is constant everywhere in the universe; only Weight changes with gravity."
                },
                {
                    text: "Mass is 600 kg, and weight is 6 times smaller",
                    correct: true,
                    feedback: "Correct! The rock's mass remains 600 kg, while its weight (W = mg) drops to 1/6th because g is 1/6th of Earth's."
                },
                {
                    text: "Mass is 600 kg, and weight is the same as on Earth",
                    correct: false,
                    hint: "Hint: Weight depends on gravitational pull. If this planet has weaker gravity, can the weight stay the same?",
                    feedback: "Incorrect! With weaker gravity on this planet, the rock's weight must be less than on Earth."
                }
            ]
        },
        {
            title: "Crisis Scene: Hull Breach",
            desc: "A micrometeoroid punctures the hull, and cabin air blasts violently out into space. Why does the air rush outward?",
            concept: "Air Pressure",
            teacherNote: "Explain that fluids/gases flow from regions of high pressure to regions of low pressure.",
            choices: [
                {
                    text: "Space is a vacuum (near-zero pressure), so high-pressure cabin air expands outward",
                    correct: true,
                    feedback: "Correct! Gases always flow from high-pressure regions (inside the cabin) toward low-pressure regions (the vacuum of space)."
                },
                {
                    text: "The gravity of empty space sucks the air out",
                    correct: false,
                    hint: "Hint: Does a vacuum have a 'sucking force' of its own, or is it simply an absence of pressure?",
                    feedback: "Common misconception! A vacuum doesn't actively pull; the high pressure inside pushes the air out into zero-pressure space."
                },
                {
                    text: "Air has very low mass, so it gently floats away outside",
                    correct: false,
                    hint: "Hint: If it were just floating, why would it blast out violently? Think about pressure differences.",
                    feedback: "Not about buoyancy—it's driven by the huge pressure difference between the cabin and space."
                }
            ]
        },
        {
            title: "Crisis Scene: Sun Heat",
            desc: "The spacecraft orbits too close to the Sun. Even though space is a vacuum (no air), intense heat still reaches the ship. How is this heat transferred?",
            concept: "Thermal Radiation",
            teacherNote: "There are 3 modes of heat transfer (conduction, convection, radiation). Only radiation can travel through a vacuum.",
            choices: [
                {
                    text: "Conduction through cosmic dust to the spacecraft",
                    correct: false,
                    hint: "Hint: Cosmic dust is far too sparse to form a continuous solid medium for conduction.",
                    feedback: "Not conduction! Conduction requires direct contact through a continuous solid or dense medium."
                },
                {
                    text: "Convection carried by solar wind breezes",
                    correct: false,
                    hint: "Hint: Solar wind consists of sparse particles, not a dense fluid like Earth's air or water.",
                    feedback: "Incorrect! Convection requires a fluid medium (like air or water) circulating heat."
                },
                {
                    text: "Thermal radiation, which requires no medium at all",
                    correct: true,
                    feedback: "Awesome! Heat from the Sun travels as electromagnetic waves (infrared radiation), which pass freely through a vacuum."
                }
            ]
        },
        {
            title: "Crisis Scene: Silent Explosion",
            desc: "A satellite 1 km away explodes violently. You see a blinding flash of light, yet hear no sound at all. Why?",
            concept: "Sound Waves Require a Medium",
            teacherNote: "Emphasize that sound is a mechanical wave needing a medium, whereas light is an electromagnetic wave that travels through a vacuum.",
            choices: [
                {
                    text: "Sound travels much slower than light, so you have to wait much longer to hear it",
                    correct: false,
                    hint: "Hint: Even if you waited forever, you wouldn't hear it! What does sound need to travel through?",
                    feedback: "Not about speed! You could wait a hundred years and still hear nothing because sound cannot travel through space."
                },
                {
                    text: "Sound is a mechanical wave requiring a medium (like air); space is a vacuum, so no sound travels",
                    correct: true,
                    feedback: "Correct! Sound relies on vibrating molecules in a medium. Without air in space, sound waves cannot propagate."
                },
                {
                    text: "Electromagnetic waves from the explosion cancel out the sound waves",
                    correct: false,
                    hint: "Hint: Light and sound are completely different types of waves and cannot cancel each other out.",
                    feedback: "Light waves cannot cancel sound waves. The real reason is the lack of a medium for sound."
                }
            ]
        },
        {
            title: "Crisis Scene: Artificial Gravity",
            desc: "Prolonged weightlessness weakens the crew's muscles, so engineers spin a section of the ship continuously to simulate gravity. What force creates this effect?",
            concept: "Centripetal Force",
            teacherNote: "Explain centripetal force: the rotating hull pushes inward on the astronauts' feet, creating a normal force that feels like weight.",
            choices: [
                {
                    text: "Centripetal force: the hull pushes against the crew's feet, creating the sensation of weight",
                    correct: true,
                    feedback: "Correct! Rotation creates centripetal acceleration; the inner wall pushes inward on the crew's feet (normal force), mimicking gravity."
                },
                {
                    text: "Friction between the cabin air and the hull",
                    correct: false,
                    hint: "Hint: Air friction can't pin you to the floor. Think about what keeps you pressed into your seat on a looping roller coaster.",
                    feedback: "Not air friction! Spin-simulated gravity works through centripetal force."
                },
                {
                    text: "Electromagnetic force from the ship's spinning axis",
                    correct: false,
                    hint: "Hint: Astronauts aren't wearing magnetic boots, and spinning a hull doesn't create a gravity-like magnetic pull.",
                    feedback: "Incorrect! This is purely classical mechanics, not electromagnetism."
                }
            ]
        },
        {
            title: "Crisis Scene: Elliptical Orbit",
            desc: "The spacecraft follows an elliptical orbit around a planet. At its closest approach to the planet, what happens to its mechanical energy?",
            concept: "Conservation of Mechanical Energy",
            teacherNote: "Closer to the planet means lower gravitational potential energy and higher kinetic energy (faster speed) so total energy stays constant.",
            choices: [
                {
                    text: "Gravitational potential energy decreases while kinetic energy (speed) increases",
                    correct: true,
                    feedback: "Excellent! By conservation of mechanical energy, as altitude drops, potential energy converts into kinetic energy, making the ship move faster."
                },
                {
                    text: "Gravitational potential energy increases while kinetic energy decreases",
                    correct: false,
                    hint: "Hint: Closer to the planet means lower height/distance from the center. Should potential energy go up or down?",
                    feedback: "Backwards! Closer approach means lower potential energy, which accelerates the ship to higher kinetic energy."
                },
                {
                    text: "Both energies decrease because gravity pulls the ship down",
                    correct: false,
                    hint: "Hint: Total mechanical energy in a closed orbital system must remain constant.",
                    feedback: "Incorrect! Energy cannot simply vanish; when potential energy drops, kinetic energy rises to compensate."
                }
            ]
        },
        {
            title: "Crisis Scene: Methane Ocean",
            desc: "The lander must touch down on Titan's liquid methane sea (less dense than water). Designed to float just right in water, what will happen to it in liquid methane?",
            concept: "Density & Buoyancy",
            teacherNote: "Lower-density liquids provide less buoyant force than higher-density liquids.",
            choices: [
                {
                    text: "It will float higher than in water because methane is lighter",
                    correct: false,
                    hint: "Hint: If the liquid is less dense, does it push upward with more or less buoyant force?",
                    feedback: "Incorrect! Lower liquid density means weaker buoyant force, so the craft sinks deeper."
                },
                {
                    text: "It will sink deeper—or even submerge—because liquid methane is less dense",
                    correct: true,
                    feedback: "Correct! Buoyant force is proportional to liquid density. Since methane is less dense than water, it supports less weight and the craft sinks deeper."
                },
                {
                    text: "It will float at the exact same level because the ship's mass hasn't changed",
                    correct: false,
                    hint: "Hint: Floating depends not only on the ship's mass, but also on the density of the fluid supporting it.",
                    feedback: "The floating level must change because the supporting fluid has a different density."
                }
            ]
        },
        {
            title: "Crisis Scene: Laser Relay",
            desc: "The main antenna is damaged. You must send a laser signal back to the space station, but a massive asteroid blocks the line of sight. How can you route the laser around it?",
            concept: "Reflection of Light",
            teacherNote: "Law of reflection: Angle of incidence equals angle of reflection.",
            choices: [
                {
                    text: "Fire the laser through a glass prism so the beam curves around the asteroid",
                    correct: false,
                    hint: "Hint: A prism refracts light at an angle, but cannot make it curve smoothly around a giant obstacle.",
                    feedback: "Refraction through a prism cannot steer a beam around a huge obstacle to hit a distant station accurately."
                },
                {
                    text: "Position a flat mirror on a nearby satellite to reflect the beam at the right angle to the station",
                    correct: true,
                    feedback: "Brilliant! Using the law of reflection (angle of incidence = angle of reflection), a mirror satellite can bounce the laser cleanly around the asteroid."
                },
                {
                    text: "Boost the laser power to blast straight through the asteroid",
                    correct: false,
                    hint: "Hint: Asteroids are thick opaque rock—a communications laser cannot penetrate solid rock.",
                    feedback: "A comms laser can't drill through a massive rock; industrial cutting lasers require immense power."
                }
            ]
        },
        {
            title: "Crisis Scene: Cosmic Dust",
            desc: "The ship enters a dense cosmic dust cloud where optical cameras are blinded. Which type of wave should you switch your sensors to in order to scan through the dust?",
            concept: "Electromagnetic Spectrum",
            teacherNote: "Longer-wavelength waves (radio, microwave, infrared) pass through and diffract around dust particles much better than visible light.",
            choices: [
                {
                    text: "Radio waves or infrared radiation, because they have longer wavelengths",
                    correct: true,
                    feedback: "Correct! Longer wavelengths pass through dust clouds with minimal scattering—the same principle used by the James Webb Space Telescope."
                },
                {
                    text: "Ultraviolet (UV) rays, because they carry more energy than visible light",
                    correct: false,
                    hint: "Hint: Short-wavelength (high-energy) waves scatter or get absorbed by dust even more easily!",
                    feedback: "Incorrect! Short-wavelength UV rays scatter heavily off dust particles and cannot see through the cloud."
                },
                {
                    text: "Sonar waves (high-frequency sound)",
                    correct: false,
                    hint: "Hint: Sonar works underwater on Earth, but sonar is sound. Can sound travel in space?",
                    feedback: "Sonar uses sound waves, which cannot travel through the vacuum of space."
                }
            ]
        },
        {
            title: "Crisis Scene: Docking",
            desc: "Your spacecraft and the space station are both orbiting at exactly 28,000 km/h in the same direction and orbit. Looking out the window, how does the station appear to move?",
            concept: "Relative Velocity",
            teacherNote: "Emphasize relative velocity: two objects moving side-by-side at the same velocity appear stationary to each other.",
            choices: [
                {
                    text: "It blurs past at 28,000 km/h",
                    correct: false,
                    hint: "Hint: Imagine riding a train alongside another train at the exact same speed. Does the other train look blurry?",
                    feedback: "Incorrect! Your spacecraft is moving at the exact same speed and direction."
                },
                {
                    text: "It appears to float completely still relative to your spacecraft",
                    correct: true,
                    feedback: "Spot on! That's relative velocity: when two objects match speed and direction, their relative velocity is zero, so they appear stationary to each other."
                },
                {
                    text: "It slowly drifts backward",
                    correct: false,
                    hint: "Hint: It would only drift backward if your ship were moving faster than the station.",
                    feedback: "Incorrect! Since both speeds are identical, neither overtakes the other."
                }
            ]
        },
        {
            title: "Crisis Scene: Rover Slip",
            desc: "A smooth-wheeled rover is stuck spinning its tires on a sandy Martian slope. How should engineers modify it using physics to climb the dune?",
            concept: "Friction",
            teacherNote: "Deep treads/cleats increase traction and effective friction against loose sand.",
            choices: [
                {
                    text: "Reduce the rover's mass to lower the downward normal force",
                    correct: false,
                    hint: "Hint: Since f = μN, reducing normal force N actually reduces friction f, making the wheels slip even more!",
                    feedback: "Wrong direction! Lowering normal force decreases friction, causing even more slipping."
                },
                {
                    text: "Switch to wheels with deep treads or cleats to increase friction",
                    correct: true,
                    feedback: "Correct! Deep treads and cleats increase traction and effective friction, allowing the wheels to grip the sand and push forward."
                },
                {
                    text: "Spin the wheels at maximum RPM",
                    correct: false,
                    hint: "Hint: Spinning smooth tires faster on sand just sprays sand and digs the rover deeper.",
                    feedback: "Spinning faster only digs the rover deeper into the loose sand."
                }
            ]
        },
        {
            title: "Crisis Scene: Low Power",
            desc: "The ship's electric crane has very limited Power. To lift a heavy ore crate to the same height without overloading the motor, what should you do?",
            concept: "Work & Power (P = W/t)",
            teacherNote: "Power = Work / Time (P = W/t). Lifting the same weight to the same height requires the same Work (W), so reducing Power (P) requires increasing Time (t).",
            choices: [
                {
                    text: "Lift the crate faster to finish in less time",
                    correct: false,
                    hint: "Hint: Lifting a heavy load in 1 second takes much more power than lifting it slowly!",
                    feedback: "Incorrect! Doing the same work in less time demands higher power, which will overload the motor."
                },
                {
                    text: "Lift the crate slowly over a longer period of time",
                    correct: true,
                    feedback: "Correct! From P = W/t, doing the same work over a longer time (t) lowers the power (P) required, preventing motor overload."
                },
                {
                    text: "Swing the crate back and forth while lifting to use centrifugal force",
                    correct: false,
                    hint: "Hint: Swinging doesn't reduce vertical work and adds extra dynamic tension to the crane.",
                    feedback: "Dangerous! Swinging creates extra jerk forces that could snap or damage the crane."
                }
            ]
        },
        {
            title: "Crisis Scene: Binary Planets",
            desc: "Your ship hovers motionless at the exact midpoint between two identical planets of equal mass. What net gravitational force does the ship experience?",
            concept: "Newton's Law of Universal Gravitation",
            teacherNote: "Force is a vector: equal-magnitude pulls in opposite directions cancel to zero.",
            choices: [
                {
                    text: "Both planets pull violently, tearing the ship apart",
                    correct: false,
                    hint: "Hint: For a small spacecraft at the exact midpoint, the pulls from both sides oppose each other.",
                    feedback: "At the exact midpoint, the gravitational pulls cancel out rather than tearing a small ship apart."
                },
                {
                    text: "The two gravitational pulls cancel out, leaving the ship effectively weightless at that point",
                    correct: true,
                    feedback: "Well done! Equal masses at equal distances exert equal and opposite forces that sum to zero (similar to a Lagrange point)."
                },
                {
                    text: "The ship immediately falls randomly toward one of the planets",
                    correct: false,
                    hint: "Hint: If the ship is stationary at the exact symmetric center, why would it favor either side?",
                    feedback: "At the exact center with zero velocity, the net force is zero, so it stays balanced."
                }
            ]
        }
    ];

    // --- Init & LocalStorage ---
    document.addEventListener("DOMContentLoaded", () => {
        loadBadges();
    });

    function loadBadges() {
        const savedBadges = JSON.parse(localStorage.getItem('physicsPilotBadges')) || {};
        if (savedBadges['Mission Engineer']) document.getElementById('badge-engineer').classList.add('unlocked');
        if (savedBadges['Astronaut']) document.getElementById('badge-pilot').classList.add('unlocked');
        if (savedBadges['Scientist']) document.getElementById('badge-scientist').classList.add('unlocked');
    }

    function saveBadge(role) {
        const savedBadges = JSON.parse(localStorage.getItem('physicsPilotBadges')) || {};
        savedBadges[role] = true;
        localStorage.setItem('physicsPilotBadges', JSON.stringify(savedBadges));
    }

    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    // --- Game Functions ---
    function toggleTeacherMode() {
        teacherMode = !teacherMode;
        const btn = document.querySelector('.teacher-toggle');
        const note = document.getElementById('teacher-note-box');
        
        if (teacherMode) {
            btn.innerHTML = "👩‍🏫 Teacher Mode: ON (Notes Visible)";
            btn.style.background = "var(--warning)";
            btn.style.color = "var(--bg-dark)";
            if (currentStep > 0) note.style.display = "block";
        } else {
            btn.innerHTML = "👩‍🏫 Teacher Mode: OFF";
            btn.style.background = "#2d3846";
            btn.style.color = "var(--warning)";
            note.style.display = "none";
        }
    }

    function selectRole(role, icon, desc) {
        playSound('click');
        playerRole = role;
        document.querySelectorAll('.role-card').forEach(card => card.classList.remove('selected'));
        event.currentTarget.classList.add('selected');
        
        // Apply role mechanics
        if (role === 'Astronaut') {
            defaultTimer = 20;
            lives = 3;
        } else if (role === 'Mission Engineer') {
            defaultTimer = 30;
            lives = 4;
        } else if (role === 'Scientist') {
            defaultTimer = 40;
            lives = 3;
        }

        document.getElementById('selected-role-name').innerText = `${icon} ${role}`;
        document.getElementById('selected-role-desc').innerText = `"${desc}" (Lives: ${lives} | Time: ${defaultTimer}s)`;
        document.getElementById('role-confirm').classList.remove('hidden');
    }

    function startGame() {
        playSound('click');
        score = 0;
        currentStep = 0;
        
        // Ensure lives match role selection
        if (playerRole === 'Mission Engineer') lives = 4;
        else lives = 3;
        
        // Randomize scenes (pick 4)
        currentPlayScenes = shuffleArray([...scenes]).slice(0, 4);
        
        document.getElementById('ui-role').innerText = playerRole;
        document.getElementById('ui-score').innerText = score;
        document.getElementById('ui-lives').innerText = lives;
        
        document.getElementById('screen-intro').classList.add('hidden');
        document.getElementById('screen-game').classList.remove('hidden');
        document.getElementById('game-status').classList.remove('hidden');
        document.getElementById('progress-container').classList.remove('hidden');
        document.getElementById('timer-container').classList.remove('hidden');
        
        loadScene();
    }

    function loadScene() {
        const scene = currentPlayScenes[currentStep];
        
        // Update Progress
        const progressPct = ((currentStep) / currentPlayScenes.length) * 100;
        document.getElementById('ui-progress').style.width = `${progressPct}%`;
        document.getElementById('ui-lives').innerText = lives;

        // Reset and Start Timer
        timeRemaining = defaultTimer;
        updateTimerUI();
        clearInterval(timerInterval);
        timerInterval = setInterval(() => {
            timeRemaining--;
            updateTimerUI();
            if (timeRemaining <= 0) {
                clearInterval(timerInterval);
                handleTimeout();
            }
        }, 1000);

        // Load Content
        document.getElementById('scene-title').innerText = scene.title;
        document.getElementById('scene-desc').innerText = scene.desc;
        
        // Teacher Mode Note
        document.getElementById('teacher-note-text').innerText = scene.teacherNote;
        document.getElementById('teacher-note-box').style.display = teacherMode ? "block" : "none";

        // Hide old feedback
        document.getElementById('feedback-box').style.display = 'none';
        document.getElementById('feedback-box').className = 'feedback-box';

        // Load Choices
        const container = document.getElementById('choices-container');
        container.innerHTML = "";
        
        // Shuffle choices so correct answer isn't always at same position if played again
        const shuffledChoices = shuffleArray([...scene.choices]);
        
        shuffledChoices.forEach((choice, index) => {
            const btn = document.createElement('button');
            btn.className = 'btn';
            btn.innerHTML = `<span style="opacity:0.7; font-weight:bold; font-size:1.1em; width:20px;">${index + 1}.</span> <span>${choice.text}</span>`;
            btn.onclick = () => checkAnswer(choice, btn);
            container.appendChild(btn);
        });
    }

    function updateTimerUI() {
        const pct = (timeRemaining / defaultTimer) * 100;
        document.getElementById('ui-timer-bar').style.width = `${pct}%`;
        document.getElementById('ui-timer-text').innerText = `${timeRemaining}s`;
        
        if (timeRemaining <= 5) {
            document.getElementById('ui-timer-bar').style.background = "var(--danger)";
        } else {
            document.getElementById('ui-timer-bar').style.background = "linear-gradient(90deg, #feca57, #ff6b6b)";
        }
    }

    function handleTimeout() {
        const allBtns = document.querySelectorAll('#choices-container .btn');
        allBtns.forEach(b => b.disabled = true);
        
        playSound('error');
        lives--;
        document.getElementById('ui-lives').innerText = lives;
        
        const fbBox = document.getElementById('feedback-box');
        const fbTitle = document.getElementById('feedback-title');
        const fbText = document.getElementById('feedback-text');
        
        fbBox.style.display = 'block';
        fbBox.className = 'feedback-box error';
        fbTitle.innerText = "⏳ Time's Up!";
        fbText.innerHTML = `You ran out of time! The spacecraft took damage. <br><br>Remaining Lives: ${lives}`;
        
        if (lives <= 0) {
            document.getElementById('next-btn').innerText = "💀 Spacecraft Destroyed... ➔";
        } else if (currentStep === currentPlayScenes.length - 1) {
            document.getElementById('next-btn').innerText = "📋 View Mission Summary ➔";
        } else {
            document.getElementById('next-btn').innerText = "Next Scenario ➔";
        }
    }

    function checkAnswer(choice, btnElement) {
        clearInterval(timerInterval); // Stop timer

        const allBtns = document.querySelectorAll('#choices-container .btn');
        allBtns.forEach(b => b.disabled = true); // Disable all buttons after choice

        const fbBox = document.getElementById('feedback-box');
        const fbTitle = document.getElementById('feedback-title');
        const fbText = document.getElementById('feedback-text');
        
        fbBox.style.display = 'block';

        if (choice.correct) {
            playSound('success');
            // Bonus points for time
            const timeBonus = Math.floor(timeRemaining / 2);
            score += 25 + timeBonus;
            document.getElementById('ui-score').innerText = score;
            
            btnElement.style.background = "var(--success)";
            btnElement.style.color = "var(--bg-dark)";
            btnElement.style.borderColor = "var(--success)";
            
            fbBox.className = 'feedback-box success';
            fbTitle.innerText = "🎉 Excellent! Correct Decision";
            fbText.innerHTML = `${choice.feedback} <br><br><small>(Time Bonus: +${timeBonus} pts)</small>`;
        } else {
            playSound('error');
            lives--;
            document.getElementById('ui-lives').innerText = lives;
            
            btnElement.style.background = "var(--danger)";
            btnElement.style.color = "#fff";
            btnElement.style.borderColor = "var(--danger)";
            
            fbBox.className = 'feedback-box error';
            fbTitle.innerText = "⚠️ Mission Control Alert: Error!";
            fbText.innerHTML = `<strong>${choice.hint}</strong><br><br><u>Explanation:</u> ${choice.feedback} <br><br>Remaining Lives: ${lives}`;
        }
        
        if (lives <= 0) {
            document.getElementById('next-btn').innerText = "💀 Spacecraft Destroyed... ➔";
        } else if (currentStep === currentPlayScenes.length - 1) {
            document.getElementById('next-btn').innerText = "📋 View Mission Summary ➔";
        } else {
            document.getElementById('next-btn').innerText = "Next Scenario ➔";
        }
    }

    function nextScene() {
        playSound('click');
        if (lives <= 0) {
            showSummary();
            return;
        }
        currentStep++;
        if (currentStep < currentPlayScenes.length) {
            loadScene();
        } else {
            showSummary();
        }
    }

    function showSummary() {
        clearInterval(timerInterval);
        document.getElementById('screen-game').classList.add('hidden');
        document.getElementById('progress-container').classList.add('hidden');
        document.getElementById('timer-container').classList.add('hidden');
        document.getElementById('screen-summary').classList.remove('hidden');
        
        const endIcon = document.getElementById('end-icon');
        const endTitle = document.getElementById('end-title');
        const endDesc = document.getElementById('end-desc');
        const summaryList = document.getElementById('summary-list');

        // Dynamic summary based on played scenes
        summaryList.innerHTML = "";
        currentPlayScenes.forEach(scene => {
            let cleanTitle = scene.title.replace('Crisis Scene: ','').replace(/Scene \d+: /,'');
            summaryList.innerHTML += `<li><strong>${cleanTitle}:</strong> ${scene.concept}</li>`;
        });

        if (lives > 0 && score >= 50) {
            playSound('success');
            endIcon.innerText = "🏆🚀🌕";
            endTitle.innerText = "Mission Accomplished!";
            endTitle.style.color = "var(--success)";
            endDesc.innerText = `As "${playerRole}", you survived and landed safely! (Score: ${score} | Lives: ${lives})`;
            
            // Save badge
            saveBadge(playerRole);
        } else {
            playSound('error');
            endIcon.innerText = "💥🚀🌌";
            endTitle.innerText = "Mission Failed — Spacecraft Lost!";
            endTitle.style.color = "var(--danger)";
            endDesc.innerText = `Violating the laws of physics in space is dangerous! As "${playerRole}", you can learn from your mistakes and try again. (Score: ${score})`;
        }
    }
