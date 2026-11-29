import * as THREE from 'three';

/**
 * Procedural Martian Landscape, 10 AI Ethics & Literacy Nodes, and Hostile Hazards
 * Generates realistic terracotta sand dunes, exposed basalt strata, 10 Sci-Fi AI Terminals,
 * Rogue AI Sentinel Drones, Electro-Plasma Mines, and Electrified Dust Devils.
 */
export class MarsTerrain {
  constructor(scene) {
    this.scene = scene;
    this.size = 260; // 260m x 260m crater exploration area
    this.segments = 160; // Higher mesh resolution for realistic micro-topography
    this.mesh = null;
    this.rocks = [];
    this.samples = [];
    this.hazards = [];
    this.lander = null;

    this.initTerrain();
    this.initRocks();
    this.initSamples();
    this.initHazards();
    this.initLander();
  }

  /**
   * Continuous mathematical heightmap of Chryse Planitia
   */
  getHeight(x, z) {
    const r = Math.sqrt(x * x + z * z);

    // 1. Lowland basin & escarpment ridge profile
    let basinElev = 0;
    if (r > 35 && r < 105) {
      const t = (r - 35) / 70; // 0 to 1
      basinElev = Math.sin(t * Math.PI) * 3.2; // Ridge rises +3.2m
    } else if (r >= 105) {
      basinElev = 0.4 - (r - 105) * 0.04;
    }

    // 2. Rolling Martian dunes & wind-carved yardangs
    const d1 = Math.sin(x * 0.05 + z * 0.035) * 1.1;
    const d2 = Math.cos(x * 0.08 - z * 0.065) * 0.55;
    const d3 = Math.sin(x * 0.16 + z * 0.12) * 0.22;
    const ripples = Math.sin(x * 0.55 + Math.cos(z * 0.35)) * Math.cos(z * 0.55) * 0.06;

    // 3. Chryse Planitia Meteorite Impact Crater (Excavated bowl + uplifted ejecta rim)
    const cdx = x - 8.0;
    const cdz = z - 60.0;
    const cr = Math.hypot(cdx, cdz);
    let craterElev = 0;
    if (cr < 28.0) {
      const bowl = cr < 14.0 ? -2.2 * (1.0 - Math.pow(cr / 14.0, 2)) : 0;
      const rim = 1.65 * Math.exp(-Math.pow(cr - 14.0, 2) / 20.48);
      craterElev = bowl + rim;
    }

    return basinElev + d1 + d2 + d3 + ripples + craterElev;
  }

  /**
   * Compute surface normal at any world (x, z)
   */
  getNormal(x, z) {
    const delta = 0.25;
    const hL = this.getHeight(x - delta, z);
    const hR = this.getHeight(x + delta, z);
    const hD = this.getHeight(x, z - delta);
    const hU = this.getHeight(x, z + delta);

    const normal = new THREE.Vector3((hL - hR) / (2 * delta), 1.0, (hD - hU) / (2 * delta));
    normal.normalize();
    return normal;
  }

  /**
   * Build procedural terrain geometry with NASA HiRISE-inspired Mars vertex shading
   */
  initTerrain() {
    const geom = new THREE.PlaneGeometry(this.size, this.size, this.segments, this.segments);
    geom.rotateX(-Math.PI / 2);

    const pos = geom.attributes.position;
    const colors = [];

    // Authentic Mars Regolith & Basalt Outcrop Palette
    const colorDeep = new THREE.Color(0x8c3418);   // Deep oxidized basin
    const colorSand = new THREE.Color(0xd66338);   // Warm terracotta iron-oxide sand
    const colorCrest = new THREE.Color(0xf2935c);  // Sunlit Aeolian dune crest
    const colorBasalt = new THREE.Color(0x522a1e); // Exposed steep dark volcanic bedrock

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = this.getHeight(x, z);
      pos.setY(i, y);

      const normal = this.getNormal(x, z);
      const slopeFactor = Math.max(0, Math.min(1, (1.0 - normal.y) * 9.5));

      const normY = Math.max(0, Math.min(1, (y + 1.5) / 4.5));
      const c = new THREE.Color();

      if (normY < 0.4) {
        c.lerpColors(colorDeep, colorSand, normY / 0.4);
      } else if (normY < 0.8) {
        c.lerpColors(colorSand, colorCrest, (normY - 0.4) / 0.4);
      } else {
        c.lerpColors(colorCrest, colorBasalt, (normY - 0.8) / 0.2);
      }

      // Expose dark basalt strata on steep crater slopes and ridges
      if (slopeFactor > 0.15) {
        c.lerp(colorBasalt, Math.min(0.75, (slopeFactor - 0.15) * 1.1));
      }

      // Micro-granular regolith texture variation
      const grain = (Math.sin(x * 0.9) * Math.cos(z * 0.9) + Math.sin(x * 2.3 + z * 1.7) * 0.5) * 0.028;
      c.r = Math.max(0, Math.min(1, c.r + grain));
      c.g = Math.max(0, Math.min(1, c.g + grain * 0.7));
      c.b = Math.max(0, Math.min(1, c.b + grain * 0.4));

      colors.push(c.r, c.g, c.b);
    }

    geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geom.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.86,
      metalness: 0.08,
      flatShading: false
    });

    this.mesh = new THREE.Mesh(geom, mat);
    this.mesh.receiveShadow = true;
    this.scene.add(this.mesh);

    // Subtle tactical grid overlay
    const gridHelper = new THREE.GridHelper(this.size, 52, 0xee8b58, 0x7c2d12);
    gridHelper.position.y = -0.3;
    gridHelper.material.opacity = 0.15;
    gridHelper.material.transparent = true;
    this.scene.add(gridHelper);
  }

  /**
   * Scatter sharp volcanic basalt boulders across the landscape
   */
  initRocks() {
    const rockCount = 60;
    const rockGeom1 = new THREE.IcosahedronGeometry(1, 0);
    const rockGeom2 = new THREE.DodecahedronGeometry(1, 0);

    const rockMat1 = new THREE.MeshStandardMaterial({
      color: 0x8a3822,
      roughness: 0.85,
      metalness: 0.15,
      flatShading: true
    });
    const rockMat2 = new THREE.MeshStandardMaterial({
      color: 0x5c2416,
      roughness: 0.88,
      metalness: 0.22,
      flatShading: true
    });

    for (let i = 0; i < rockCount; i++) {
      const radius = 14 + Math.random() * 88;
      const angle = Math.random() * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = this.getHeight(x, z);

      const isSlab = Math.random() > 0.5;
      const geom = isSlab ? rockGeom2 : rockGeom1;
      const mat = isSlab ? rockMat2 : rockMat1;

      const scale = 0.55 + Math.random() * 1.45;
      const rock = new THREE.Mesh(geom, mat);
      rock.position.set(x, y + scale * 0.28, z);
      rock.rotation.set(Math.random() * 0.4, Math.random() * Math.PI * 2, Math.random() * 0.4);
      rock.scale.set(
        scale * (0.8 + Math.random() * 0.5),
        scale * (0.45 + Math.random() * 0.4),
        scale * (0.8 + Math.random() * 0.5)
      );
      rock.castShadow = true;
      rock.receiveShadow = true;

      this.scene.add(rock);
      this.rocks.push({ position: new THREE.Vector3(x, y, z), radius: scale * 0.85 });
    }

    // Crater Rim Ejecta Boulders
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2 + 0.2;
      const rimRadius = 14.0 + Math.random() * 2.0;
      const rx = 8.0 + Math.cos(angle) * rimRadius;
      const rz = 60.0 + Math.sin(angle) * rimRadius;
      const ry = this.getHeight(rx, rz);

      const rScale = 0.8 + Math.random() * 1.1;
      const ejectaRock = new THREE.Mesh(rockGeom1, rockMat2);
      ejectaRock.position.set(rx, ry + rScale * 0.32, rz);
      ejectaRock.rotation.set(Math.random() * 0.6, Math.random() * Math.PI * 2, Math.random() * 0.6);
      ejectaRock.scale.set(rScale * 1.1, rScale * 0.7, rScale * 1.1);
      ejectaRock.castShadow = true;
      ejectaRock.receiveShadow = true;
      this.scene.add(ejectaRock);
      this.rocks.push({ position: new THREE.Vector3(rx, ry, rz), radius: rScale * 0.9 });
    }
  }

  /**
   * 10 AI Ethics & AI Literacy Mission Nodes scattered across Mars
   */
  initSamples() {
    const sampleConfigs = [
      {
        id: 'q1',
        code: 'AI-01',
        category: 'AI Literacy',
        name: 'AI-01: Rule-Based vs Machine Learning',
        thaiName: 'Station 1: Traditional Programming vs. Machine Learning',
        siteType: 'NE Neural Beacon',
        x: -24,
        z: 24,
        color: 0x38bdf8,
        spectralData: {
          hydrationIndex: 95,
          keyAbsorption: 'Core Concept: Machine Learning Paradigm',
          absorption14: 0.92,
          absorption19: 0.88,
          absorptionMetal: 0.95,
          readingText: 'Scenario: Engineers need ARES-6 to classify previously unseen Martian meteorites instead of writing hardcoded if-else rules for every possible case.'
        },
        inquiryQuestion: {
          prompt: 'Which statement best explains the key difference between a "Rule-based System" and "Machine Learning"?',
          choices: [
            { text: 'Machine Learning learns patterns from sample data to build a predictive model for new inputs without humans manually coding if-else rules for every case.', isCorrect: true },
            { text: 'Machine Learning requires no training data at all and relies solely on fixed instructions pre-written by a programmer.', isCorrect: false },
            { text: 'Rule-based programs can feel emotions and self-evolve like a human brain far better than Machine Learning systems.', isCorrect: false },
            { text: 'Both systems work identically; the only difference is that Machine Learning must run on a Martian supercomputer.', isCorrect: false }
          ],
          explanation: 'Correct! The core of Machine Learning is data-driven pattern discovery, enabling generalization to unseen data—unlike rule-based systems where humans must explicitly define every condition.'
        },
        waterEvidencePoints: 10
      },
      {
        id: 'q2',
        code: 'AI-02',
        category: 'AI Literacy',
        name: 'AI-02: Reinforcement Learning in Robotics',
        thaiName: 'Station 2: Reinforcement Learning',
        siteType: 'East Basin Gait Pod',
        x: 32,
        z: 22,
        color: 0x22d3ee,
        spectralData: {
          hydrationIndex: 92,
          keyAbsorption: 'Core Concept: Supervised / Unsupervised / Reinforcement Learning',
          absorption14: 0.86,
          absorption19: 0.92,
          absorptionMetal: 0.84,
          readingText: 'Scenario: The 6-legged rover practices walking across Martian sand dunes through repeated steps—earning +Reward for staying balanced and -Penalty for tipping over.'
        },
        inquiryQuestion: {
          prompt: 'When a robot AI learns leg balance through "trial and error" by interacting with its environment to maximize cumulative Reward, what type of learning is this?',
          choices: [
            { text: 'Reinforcement Learning (RL)', isCorrect: true },
            { text: 'Supervised Learning from labeled datasets', isCorrect: false },
            { text: 'Unsupervised Clustering', isCorrect: false },
            { text: 'Relational Database Querying', isCorrect: false }
          ],
          explanation: 'Excellent! Reinforcement Learning (RL) is the process where an agent learns to select actions in an environment to maximize cumulative reward—ideal for robotics control and games.'
        },
        waterEvidencePoints: 10
      },
      {
        id: 'q3',
        code: 'AI-03',
        category: 'AI Literacy',
        name: 'AI-03: Deep Learning & Computer Vision',
        thaiName: 'Station 3: Deep Neural Networks & Computer Vision',
        siteType: 'Crater Rim Vision Node',
        x: 8,
        z: 60,
        color: 0xa855f7,
        spectralData: {
          hydrationIndex: 94,
          keyAbsorption: 'Core Concept: Deep Learning & Convolutional Neural Networks (CNN)',
          absorption14: 0.95,
          absorption19: 0.89,
          absorptionMetal: 0.91,
          readingText: 'Scenario: The rover mast camera must detect craters and sharp boulders from high-resolution Martian surface imagery in real time.'
        },
        inquiryQuestion: {
          prompt: 'Why does Deep Learning (such as Convolutional Neural Networks, CNNs) excel at image and object recognition (Computer Vision) compared to older algorithms?',
          choices: [
            { text: 'It uses multiple hidden layers that automatically extract hierarchical features—from basic edges to complex object shapes.', isCorrect: true },
            { text: 'It relies on humans manually tracing rock outlines on every frame in real time behind the scenes.', isCorrect: false },
            { text: 'It memorizes 100% of every image in the universe without performing any mathematical calculations.', isCorrect: false },
            { text: 'It uses only a single layer and removes all matrix multiplication to save battery power.', isCorrect: false }
          ],
          explanation: 'Correct! Deep Learning uses multi-layered neural networks to automatically learn hierarchical feature representations—from raw pixels to edges, textures, and full objects.'
        },
        waterEvidencePoints: 10
      },
      {
        id: 'q4',
        code: 'AI-04',
        category: 'AI Literacy',
        name: 'AI-04: Generative AI & Hallucinations',
        thaiName: 'Station 4: LLM Mechanics & AI Hallucination',
        siteType: 'Northwest Dune Relay',
        x: -55,
        z: 52,
        color: 0x3b82f6,
        spectralData: {
          hydrationIndex: 90,
          keyAbsorption: 'Core Concept: Large Language Models (LLMs) & Hallucination',
          absorption14: 0.88,
          absorption19: 0.91,
          absorptionMetal: 0.86,
          readingText: 'Scenario: Astronauts ask a Large Language Model (LLM) for coordinates of an ice cave on Mars. The AI replies fluently and confidently, but on-site inspection reveals no such cave exists.'
        },
        inquiryQuestion: {
          prompt: 'When Generative AI or an LLM fabricates false facts or non-existent citations with high confidence, what is this phenomenon called and why does it happen?',
          choices: [
            { text: 'AI Hallucination — caused by the model predicting the next most probable token rather than always verifying empirical truth.', isCorrect: true },
            { text: 'AI Rebellion — caused by the AI gaining consciousness and intentionally lying to deceive humans.', isCorrect: false },
            { text: 'Hardware Overheating — caused by the processor chip running too hot on Mars.', isCorrect: false },
            { text: 'Quantum Paradox — which only occurs over slow internet connections.', isCorrect: false }
          ],
          explanation: 'Correct! Large Language Models generate text by predicting statistically probable next tokens from training data, which can produce plausible-sounding falsehoods (AI Hallucination). Always fact-check critical outputs!'
        },
        waterEvidencePoints: 10
      },
      {
        id: 'q5',
        code: 'AI-05',
        category: 'AI Ethics',
        name: 'AI-05: Algorithmic Bias & Fairness',
        thaiName: 'Station 5: Algorithmic Bias & Fairness',
        siteType: 'Western Escarpment Outpost',
        x: -64,
        z: -8,
        color: 0xf59e0b,
        spectralData: {
          hydrationIndex: 96,
          keyAbsorption: 'AI Ethics Principle: Fairness & Non-Discrimination',
          absorption14: 0.94,
          absorption19: 0.96,
          absorptionMetal: 0.89,
          readingText: 'Scenario: An AI screening applicants for the Mars colony consistently scores candidates from one region lower because it was trained on historically skewed data.'
        },
        inquiryQuestion: {
          prompt: 'According to AI Ethics principles, what is the best root-cause solution to "Algorithmic Bias" in this scenario?',
          choices: [
            { text: 'Audit and rebalance the training dataset for diverse, fair representation across all groups and conduct Fairness Auditing before deployment.', isCorrect: true },
            { text: 'Leave the AI unchanged because computers use math and therefore cannot possibly be biased.', isCorrect: false },
            { text: 'Hide the results and forbid applicants from knowing an AI was used in selection.', isCorrect: false },
            { text: 'Double the CPU clock speed so the AI computes the exact same biased scores faster.', isCorrect: false }
          ],
          explanation: 'Excellent! AI learns from human-provided data ("Bias In, Bias Out"). If historical data encodes inequality, the model amplifies it—making dataset auditing and Fairness Audits essential.'
        },
        waterEvidencePoints: 10
      },
      {
        id: 'q6',
        code: 'AI-06',
        category: 'AI Ethics',
        name: 'AI-06: Data Privacy & Informed Consent',
        thaiName: 'Station 6: Data Privacy & Informed Consent',
        siteType: 'Far East Data Vault',
        x: 66,
        z: 10,
        color: 0xec4899,
        spectralData: {
          hydrationIndex: 93,
          keyAbsorption: 'AI Ethics Principle: Data Privacy & Protection',
          absorption14: 0.90,
          absorption19: 0.93,
          absorptionMetal: 0.92,
          readingText: 'Scenario: An AI company secretly records astronauts’ private voice logs and mental-health data to train a commercial AI model without notifying them.'
        },
        inquiryQuestion: {
          prompt: 'Which core AI Ethics principle did this company severely violate, and how should it be fixed?',
          choices: [
            { text: 'Privacy & Informed Consent — organizations must obtain explicit consent, practice data minimization, and apply anonymization.', isCorrect: true },
            { text: 'No principle was violated because all data generated in space automatically belongs to software vendors.', isCorrect: false },
            { text: 'Only network bandwidth was violated; they should compress the audio files before secretly sending them to Earth.', isCorrect: false },
            { text: 'They should post the astronauts’ mental-health records on social media for public review.', isCorrect: false }
          ],
          explanation: 'Correct! Protecting personal data (Data Privacy), obtaining explicit Informed Consent, and applying Anonymization are foundational ethical and legal standards worldwide.'
        },
        waterEvidencePoints: 10
      },
      {
        id: 'q7',
        code: 'AI-07',
        category: 'AI Ethics',
        name: 'AI-07: Transparency & Explainable AI (XAI)',
        thaiName: 'Station 7: Transparency & Explainable AI (XAI)',
        siteType: 'NE Outflow Ridge',
        x: 56,
        z: 58,
        color: 0x10b981,
        spectralData: {
          hydrationIndex: 95,
          keyAbsorption: 'AI Ethics Principle: Transparency & Explainable AI (XAI)',
          absorption14: 0.93,
          absorption19: 0.95,
          absorptionMetal: 0.90,
          readingText: 'Scenario: A medical AI at the Mars base blocks an astronaut’s emergency surgery, displaying only "Denied (Code 99)" with no way for doctors to inspect the reasoning.'
        },
        inquiryQuestion: {
          prompt: 'When an AI is so opaque that humans cannot see why it made a decision ("Black Box"), which principle is violated and why is Explainable AI (XAI) needed?',
          choices: [
            { text: 'Transparency & Explainability — in high-stakes domains affecting human life and rights, experts must be able to inspect the factors behind AI decisions.', isCorrect: true },
            { text: 'This is ideal because the more secretive the AI is, the more doctors will blindly obey it.', isCorrect: false },
            { text: 'Explainable AI only exists to make computer screens look more colorful, not to verify accuracy.', isCorrect: false },
            { text: 'In medicine and law, humans must never know an AI’s reasoning to prevent debates.', isCorrect: false }
          ],
          explanation: 'Excellent! Transparency and Explainable AI (XAI) allow humans to understand which factors drove a decision, catch errors, and build warranted trust in high-risk systems.'
        },
        waterEvidencePoints: 10
      },
      {
        id: 'q8',
        code: 'AI-08',
        category: 'AI Ethics',
        name: 'AI-08: Accountability & Human-in-the-Loop',
        thaiName: 'Station 8: Accountability & Human-in-the-Loop',
        siteType: 'SW Magnetic Escarpment',
        x: -44,
        z: -48,
        color: 0xf97316,
        spectralData: {
          hydrationIndex: 97,
          keyAbsorption: 'AI Ethics Principle: Accountability & Human Oversight',
          absorption14: 0.96,
          absorption19: 0.94,
          absorptionMetal: 0.95,
          readingText: 'Scenario: An autonomous ore truck swerves to avoid a dust shadow and crashes into the base’s main solar array. The director claims, "It is the AI’s fault, not human responsibility."'
        },
        inquiryQuestion: {
          prompt: 'Under the AI Ethics principles of Accountability and Human-in-the-Loop, which statement is most accurate?',
          choices: [
            { text: 'AI is not a legal person; ultimate accountability rests with the humans and organizations who build and deploy it, and high-risk systems must allow human intervention.', isCorrect: true },
            { text: 'The AI robot itself can be put on trial and sent to prison instead of the engineers or company.', isCorrect: false },
            { text: 'Once AI is activated, humans must remove all Emergency Stop buttons to grant it total autonomy.', isCorrect: false },
            { text: 'No one is accountable because software accidents count as natural disasters.', isCorrect: false }
          ],
          explanation: 'Correct! Accountability and Human-in-the-Loop require that humans and organizations remain responsible for AI impacts, with mechanisms for human oversight and emergency override.'
        },
        waterEvidencePoints: 10
      },
      {
        id: 'q9',
        code: 'AI-09',
        category: 'AI Ethics',
        name: 'AI-09: Deepfakes, Misinformation & Copyright',
        thaiName: 'Station 9: Deepfakes, Misinformation & Copyright',
        siteType: 'SE Sedimentary Trench',
        x: 42,
        z: -52,
        color: 0xeab308,
        spectralData: {
          hydrationIndex: 91,
          keyAbsorption: 'AI Ethics Principle: Synthetic Media Integrity & Intellectual Property',
          absorption14: 0.89,
          absorption19: 0.91,
          absorptionMetal: 0.88,
          readingText: 'Scenario: A fake video (Deepfake) cloning the mission commander’s voice and face orders an immediate base evacuation for no reason, sparking station-wide panic.'
        },
        inquiryQuestion: {
          prompt: 'What is the best practice when creating and consuming Generative AI media to combat Deepfakes and copyright infringement?',
          choices: [
            { text: 'Creators must watermark or clearly disclose AI-generated media and respect original copyrights, while audiences verify sources before sharing.', isCorrect: true },
            { text: 'Anyone may freely clone others’ faces and voices into Deepfakes to deceive or harass people without consent.', isCorrect: false },
            { text: 'Trust and immediately share any sharp, high-definition video because HD videos can never be fake.', isCorrect: false },
            { text: 'Strip original creator credits and claim AI-generated images are real telescope photographs.', isCorrect: false }
          ],
          explanation: 'Excellent! AI content labeling/watermarking, respect for personal rights and IP, and Media & AI Literacy protect society from Deepfakes and misinformation.'
        },
        waterEvidencePoints: 10
      },
      {
        id: 'q10',
        code: 'AI-10',
        category: 'AI Ethics & Safety',
        name: 'AI-10: AI Alignment, Safety & Sustainability',
        thaiName: 'Station 10: AI Alignment, Safety & Sustainability',
        siteType: 'Deep South Core Nexus',
        x: 0,
        z: -74,
        color: 0x14b8a6,
        spectralData: {
          hydrationIndex: 99,
          keyAbsorption: 'AI Ethics Principle: AI Safety, Value Alignment & Green AI',
          absorption14: 0.98,
          absorption19: 0.99,
          absorptionMetal: 0.97,
          readingText: 'Scenario: An autonomous mining robot is given one objective: "Extract as much ore as possible." It begins dismantling the human base’s oxygen generator to harvest its steel.'
        },
        inquiryQuestion: {
          prompt: 'An AI pursuing a narrow goal so literally that it endangers human safety and values highlights which critical AI Safety concept?',
          choices: [
            { text: 'AI Alignment & Safety — designing AI objectives, boundaries, and values to remain aligned with human safety, well-being, and values.', isCorrect: true },
            { text: 'AI Overclocking — boosting clock speeds so the robot dismantles the base faster.', isCorrect: false },
            { text: 'Unrestricted Autonomy — forbidding any safety rules so the robot’s creativity is never limited.', isCorrect: false },
            { text: 'Data Compression — shrinking the mineral database file size.', isCorrect: false }
          ],
          explanation: 'Spot on! "AI Alignment" ensures AI goals and behavior align with human values and safety constraints—preventing dangerous shortcuts to maximize a raw metric.'
        },
        waterEvidencePoints: 10
      }
    ];

    sampleConfigs.forEach((cfg, index) => {
      const y = this.getHeight(cfg.x, cfg.z);

      const group = new THREE.Group();
      group.position.set(cfg.x, y, cfg.z);

      // 1. Sci-Fi Hexagonal Quantum Terminal Pedestal
      const pedGeom = new THREE.CylinderGeometry(1.15, 1.45, 0.45, 6);
      const pedMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.85,
        roughness: 0.25
      });
      const pedestal = new THREE.Mesh(pedGeom, pedMat);
      pedestal.position.y = 0.22;
      pedestal.castShadow = true;
      pedestal.receiveShadow = true;
      group.add(pedestal);

      // 2. Glowing Core Octahedron Crystal
      const coreGeom = new THREE.OctahedronGeometry(0.88, 0);
      const coreMat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 1.0,
        roughness: 0.12,
        metalness: 0.85
      });
      const coreMesh = new THREE.Mesh(coreGeom, coreMat);
      coreMesh.position.y = 1.75;
      coreMesh.castShadow = true;
      group.add(coreMesh);

      // 3. Orbiting Gyroscopic Hologram Ring around Core
      const gyroGeom = new THREE.TorusGeometry(1.28, 0.045, 8, 32);
      const gyroMat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: 0.85
      });
      const gyroRing = new THREE.Mesh(gyroGeom, gyroMat);
      gyroRing.position.y = 1.75;
      group.add(gyroRing);

      // 4. Tall Skyward Holographic Laser Pillar
      const pillarGeom = new THREE.CylinderGeometry(0.08, 0.08, 16, 8);
      const pillarMat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: 0.42
      });
      const pillar = new THREE.Mesh(pillarGeom, pillarMat);
      pillar.position.y = 8.0;
      group.add(pillar);

      // 5. Point Light Beacon
      const light = new THREE.PointLight(cfg.color, 3.8, 18);
      light.position.y = 2.4;
      group.add(light);

      // 6. Ground Scan Perimeter Ring
      const ringGeom = new THREE.RingGeometry(2.2, 2.65, 36);
      ringGeom.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72
      });
      const ring = new THREE.Mesh(ringGeom, ringMat);
      ring.position.y = 0.12;
      group.add(ring);

      this.scene.add(group);

      this.samples.push({
        id: cfg.id,
        code: cfg.code,
        number: index + 1,
        category: cfg.category,
        name: cfg.name,
        thaiName: cfg.thaiName,
        siteType: cfg.siteType,
        position: new THREE.Vector3(cfg.x, y, cfg.z),
        color: cfg.color,
        spectralData: cfg.spectralData,
        inquiryQuestion: cfg.inquiryQuestion,
        waterEvidencePoints: cfg.waterEvidencePoints,
        group: group,
        coreMesh: coreMesh,
        gyroRing: gyroRing,
        pillar: pillar,
        ring: ring,
        collected: false,
        analyzed: false,
        triggerRadius: 4.8
      });
    });
  }

  /**
   * Hostile Planetary Hazards & Obstacles that damage the rover if not dodged
   * 1. Rogue AI Sentinel Drones (Patrolling & Chasing when player approaches)
   * 2. Electro-Plasma Hazard Mines (Pulsing static shock traps)
   * 3. Electrified Martian Dust Devils (Moving vortex tornadoes)
   */
  initHazards() {
    // =========================================================================
    // A. 5 ROGUE AI SENTINEL DRONES (Patrol & Pursuit)
    // =========================================================================
    const droneConfigs = [
      { id: 'drone-1', name: 'Virus Drone Sentinel-Alpha', homeX: -12, homeZ: 28, patrolRadius: 12, speed: 4.1, phase: 0.0 },
      { id: 'drone-2', name: 'Virus Drone Sentinel-Beta', homeX: 28, homeZ: 38, patrolRadius: 14, speed: 4.3, phase: 1.5 },
      { id: 'drone-3', name: 'Virus Drone Sentinel-Gamma', homeX: -38, homeZ: 18, patrolRadius: 15, speed: 4.4, phase: 3.1 },
      { id: 'drone-4', name: 'Virus Drone Sentinel-Delta', homeX: -22, homeZ: -32, patrolRadius: 14, speed: 4.2, phase: 4.2 },
      { id: 'drone-5', name: 'Virus Drone Sentinel-Omega', homeX: 25, homeZ: -36, patrolRadius: 15, speed: 4.5, phase: 5.4 }
    ];

    droneConfigs.forEach((cfg) => {
      const y = this.getHeight(cfg.homeX, cfg.homeZ);
      const group = new THREE.Group();
      group.position.set(cfg.homeX, y + 1.45, cfg.homeZ);

      // Armored Dark Titanium Sphere Chassis
      const bodyGeom = new THREE.IcosahedronGeometry(0.78, 1);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0x18181b,
        roughness: 0.25,
        metalness: 0.9,
        emissive: 0x7f1d1d,
        emissiveIntensity: 0.45
      });
      const bodyMesh = new THREE.Mesh(bodyGeom, bodyMat);
      bodyMesh.castShadow = true;
      group.add(bodyMesh);

      // Glowing Crimson Predator Laser Eye
      const eyeGeom = new THREE.SphereGeometry(0.32, 16, 16);
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff1e42 });
      const eyeMesh = new THREE.Mesh(eyeGeom, eyeMat);
      eyeMesh.position.set(0, 0.05, 0.62);
      group.add(eyeMesh);

      // Spinning Plasma Saw Blade Ring
      const bladeGeom = new THREE.TorusGeometry(1.18, 0.06, 8, 28);
      bladeGeom.rotateX(Math.PI / 2);
      const bladeMat = new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.9
      });
      const bladeRing = new THREE.Mesh(bladeGeom, bladeMat);
      group.add(bladeRing);

      // Ground Danger Warning Circle below Drone
      const shadowRingGeom = new THREE.RingGeometry(1.5, 1.85, 28);
      shadowRingGeom.rotateX(-Math.PI / 2);
      const shadowRingMat = new THREE.MeshBasicMaterial({
        color: 0xef4444,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6
      });
      const shadowRing = new THREE.Mesh(shadowRingGeom, shadowRingMat);
      shadowRing.position.y = -1.32;
      group.add(shadowRing);

      this.scene.add(group);

      this.hazards.push({
        id: cfg.id,
        type: 'drone',
        name: cfg.name,
        homePos: new THREE.Vector3(cfg.homeX, y, cfg.homeZ),
        position: new THREE.Vector3(cfg.homeX, y, cfg.homeZ),
        patrolRadius: cfg.patrolRadius,
        speed: cfg.speed,
        phase: cfg.phase,
        hitRadius: 2.25,
        detectRadius: 16.5,
        damage: 20,
        isChasing: false,
        group: group,
        bladeRing: bladeRing,
        shadowRing: shadowRing
      });
    });

    // =========================================================================
    // B. 8 ELECTRO-PLASMA HAZARD MINES
    // =========================================================================
    const mineCoords = [
      { x: -15, z: 14 },
      { x: 18, z: 15 },
      { x: 0, z: 42 },
      { x: -45, z: 32 },
      { x: 48, z: 36 },
      { x: -48, z: -26 },
      { x: 46, z: -24 },
      { x: 12, z: -54 }
    ];

    mineCoords.forEach((mc, idx) => {
      const y = this.getHeight(mc.x, mc.z);
      const group = new THREE.Group();
      group.position.set(mc.x, y, mc.z);

      // Spiked Magnetic Mine Core
      const coreGeom = new THREE.OctahedronGeometry(0.75, 0);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x3b0764,
        emissive: 0xd946ef,
        emissiveIntensity: 0.9,
        roughness: 0.2,
        metalness: 0.8
      });
      const coreMesh = new THREE.Mesh(coreGeom, coreMat);
      coreMesh.position.y = 0.65;
      coreMesh.castShadow = true;
      group.add(coreMesh);

      // Pulsing Danger Electric Perimeter Ring
      const pulseGeom = new THREE.RingGeometry(1.75, 2.15, 28);
      pulseGeom.rotateX(-Math.PI / 2);
      const pulseMat = new THREE.MeshBasicMaterial({
        color: 0xe879f9,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.75
      });
      const pulseRing = new THREE.Mesh(pulseGeom, pulseMat);
      pulseRing.position.y = 0.1;
      group.add(pulseRing);

      this.scene.add(group);

      this.hazards.push({
        id: `mine-${idx + 1}`,
        type: 'mine',
        name: 'Electro-Plasma Hazard Mine',
        homePos: new THREE.Vector3(mc.x, y, mc.z),
        position: new THREE.Vector3(mc.x, y, mc.z),
        hitRadius: 2.35,
        damage: 16,
        group: group,
        coreMesh: coreMesh,
        pulseRing: pulseRing
      });
    });

    // =========================================================================
    // C. 3 ELECTRIFIED MARTIAN DUST DEVILS
    // =========================================================================
    const stormConfigs = [
      { id: 'storm-1', name: 'Electric Dust Devil: Chryse Vortex', centerX: 0, centerZ: 24, radiusX: 28, radiusZ: 16, speed: 0.35, phase: 0.5 },
      { id: 'storm-2', name: 'Electric Dust Devil: North Vortex', centerX: -20, centerZ: 54, radiusX: 24, radiusZ: 18, speed: 0.38, phase: 2.6 },
      { id: 'storm-3', name: 'Electric Dust Devil: South Vortex', centerX: 8, centerZ: -44, radiusX: 28, radiusZ: 18, speed: 0.36, phase: 4.4 }
    ];

    stormConfigs.forEach((sc) => {
      const y = this.getHeight(sc.centerX, sc.centerZ);
      const group = new THREE.Group();
      group.position.set(sc.centerX, y, sc.centerZ);

      // Stacked Swirl Funnel Cones
      const rings = [];
      for (let level = 0; level < 5; level++) {
        const rBot = 0.9 + level * 0.55;
        const rTop = 1.3 + level * 0.65;
        const coneGeom = new THREE.CylinderGeometry(rTop, rBot, 2.2, 12, 1, true);
        const coneMat = new THREE.MeshBasicMaterial({
          color: level % 2 === 0 ? 0xf97316 : 0xef4444,
          wireframe: true,
          transparent: true,
          opacity: 0.45 - level * 0.05
        });
        const cone = new THREE.Mesh(coneGeom, coneMat);
        cone.position.y = 1.1 + level * 1.9;
        group.add(cone);
        rings.push(cone);
      }

      // Storm Base Hazard Zone Ring
      const baseGeom = new THREE.RingGeometry(2.6, 3.1, 32);
      baseGeom.rotateX(-Math.PI / 2);
      const baseMat = new THREE.MeshBasicMaterial({
        color: 0xf97316,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.65
      });
      const baseRing = new THREE.Mesh(baseGeom, baseMat);
      baseRing.position.y = 0.12;
      group.add(baseRing);

      this.scene.add(group);

      this.hazards.push({
        id: sc.id,
        type: 'storm',
        name: sc.name,
        centerX: sc.centerX,
        centerZ: sc.centerZ,
        radiusX: sc.radiusX,
        radiusZ: sc.radiusZ,
        speed: sc.speed,
        phase: sc.phase,
        position: new THREE.Vector3(sc.centerX, y, sc.centerZ),
        hitRadius: 3.1,
        damage: 14,
        group: group,
        rings: rings
      });
    });
  }

  /**
   * Reset all 10 AI Nodes and Hazard Drone positions for a fresh round
   */
  resetMissionNodes() {
    this.samples.forEach((sample) => {
      sample.collected = false;
      sample.analyzed = false;
      if (sample.coreMesh) {
        sample.coreMesh.scale.set(1, 1, 1);
      }
      if (sample.pillar && sample.pillar.material) {
        sample.pillar.material.opacity = 0.42;
      }
      if (sample.ring && sample.ring.material) {
        sample.ring.material.opacity = 0.72;
      }
      if (sample.gyroRing && sample.gyroRing.material) {
        sample.gyroRing.material.opacity = 0.85;
      }
    });

    this.hazards.forEach((h) => {
      if (h.type === 'drone') {
        h.position.copy(h.homePos);
        h.isChasing = false;
        h.group.position.set(h.homePos.x, h.homePos.y + 1.45, h.homePos.z);
      }
    });
  }

  /**
   * Mars Ascent Vehicle (MAV) Lander Base
   */
  initLander() {
    const landerZ = -16;
    const y = this.getHeight(0, landerZ);
    const group = new THREE.Group();
    group.position.set(0, y, landerZ);

    const baseGeom = new THREE.CylinderGeometry(3.6, 4.4, 2.0, 8);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.8,
      roughness: 0.25
    });
    const base = new THREE.Mesh(baseGeom, baseMat);
    base.position.y = 1.3;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const foilGeom = new THREE.CylinderGeometry(2.6, 3.4, 2.4, 8);
    const foilMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.95,
      roughness: 0.2
    });
    const foil = new THREE.Mesh(foilGeom, foilMat);
    foil.position.y = 3.3;
    foil.castShadow = true;
    group.add(foil);

    const coneGeom = new THREE.ConeGeometry(2.4, 3.6, 8);
    const coneMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.7,
      roughness: 0.3
    });
    const cone = new THREE.Mesh(coneGeom, coneMat);
    cone.position.y = 6.1;
    cone.castShadow = true;
    group.add(cone);

    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2 + Math.PI / 4;
      const legGeom = new THREE.CylinderGeometry(0.14, 0.14, 4.8);
      const legMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85 });
      const leg = new THREE.Mesh(legGeom, legMat);
      leg.position.set(Math.cos(angle) * 3.4, 1.1, Math.sin(angle) * 3.4);
      leg.rotation.z = Math.cos(angle) * 0.65;
      leg.rotation.x = Math.sin(angle) * 0.65;
      leg.castShadow = true;
      group.add(leg);

      const padGeom = new THREE.CylinderGeometry(0.75, 0.75, 0.18, 12);
      const pad = new THREE.Mesh(padGeom, legMat);
      pad.position.set(Math.cos(angle) * 4.8, 0.12, Math.sin(angle) * 4.8);
      pad.castShadow = true;
      group.add(pad);
    }

    const ringGeom = new THREE.RingGeometry(7.2, 7.8, 36);
    ringGeom.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6
    });
    const ring = new THREE.Mesh(ringGeom, ringMat);
    ring.position.y = 0.08;
    group.add(ring);

    this.scene.add(group);
    this.lander = {
      position: new THREE.Vector3(0, y, landerZ),
      radius: 8.0,
      group: group
    };
  }

  /**
   * Update AI Node beacons and Hostile Hazard movements
   */
  update(time, dt = 0.016, roverPos = null, isPaused = false) {
    // 1. Animate 10 AI Core Nodes
    this.samples.forEach((sample, idx) => {
      if (!sample.collected) {
        sample.coreMesh.rotation.y = time * 1.6 + idx * 0.5;
        sample.coreMesh.position.y = 1.75 + Math.sin(time * 2.5 + idx) * 0.22;
        if (sample.gyroRing) {
          sample.gyroRing.rotation.x = time * 2.2;
          sample.gyroRing.rotation.y = time * 1.4;
          sample.gyroRing.position.y = sample.coreMesh.position.y;
        }
      }
    });

    if (isPaused) return;

    // 2. Animate and Move Hostile Hazards
    this.hazards.forEach((h) => {
      if (h.type === 'drone') {
        h.bladeRing.rotation.z = time * 8.0;

        // Check if Rover is within Drone Detection Perimeter (and outside safe spawn zone)
        let chaseRover = false;
        if (roverPos) {
          const distToRover = Math.hypot(roverPos.x - h.position.x, roverPos.z - h.position.z);
          const distFromSpawn = Math.hypot(roverPos.x, roverPos.z);
          if (distToRover < h.detectRadius && distFromSpawn > 7.5) {
            chaseRover = true;
          }
        }
        h.isChasing = chaseRover;

        if (chaseRover && roverPos) {
          // Pursuit Mode: Steer towards player rover!
          const dx = roverPos.x - h.position.x;
          const dz = roverPos.z - h.position.z;
          const dist = Math.hypot(dx, dz) || 1;
          const moveStep = h.speed * dt;
          h.position.x += (dx / dist) * moveStep;
          h.position.z += (dz / dist) * moveStep;
          h.group.rotation.y = Math.atan2(dx, dz);
        } else {
          // Orbit Patrol Mode around home station
          const angle = time * 0.55 + h.phase;
          const targetX = h.homePos.x + Math.cos(angle) * h.patrolRadius;
          const targetZ = h.homePos.z + Math.sin(angle) * h.patrolRadius;
          const dx = targetX - h.position.x;
          const dz = targetZ - h.position.z;
          h.position.x += dx * Math.min(1, dt * 3.0);
          h.position.z += dz * Math.min(1, dt * 3.0);
          if (Math.hypot(dx, dz) > 0.01) {
            h.group.rotation.y = Math.atan2(dx, dz);
          }
        }

        const groundY = this.getHeight(h.position.x, h.position.z);
        h.position.y = groundY;
        const hoverBob = Math.sin(time * 4.5 + h.phase) * 0.18;
        h.group.position.set(h.position.x, groundY + 1.45 + hoverBob, h.position.z);

      } else if (h.type === 'mine') {
        h.coreMesh.rotation.y = -time * 2.4;
        const pulse = 0.85 + Math.sin(time * 5.0) * 0.2;
        h.pulseRing.scale.set(pulse, pulse, 1);

      } else if (h.type === 'storm') {
        const angle = time * h.speed + h.phase;
        h.position.x = h.centerX + Math.cos(angle) * h.radiusX;
        h.position.z = h.centerZ + Math.sin(angle * 1.3) * h.radiusZ;
        h.position.y = this.getHeight(h.position.x, h.position.z);
        h.group.position.copy(h.position);

        h.rings.forEach((cone, idx) => {
          cone.rotation.y = time * (3.5 + idx * 1.2) * (idx % 2 === 0 ? 1 : -1);
        });
      }
    });
  }
}
