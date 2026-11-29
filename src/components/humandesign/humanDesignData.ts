// ─────────────────────────────────────────────────────────────────────────────
// The Astrael Human Design Studio — Data Structures, Meanings & Presets
// ─────────────────────────────────────────────────────────────────────────────

export interface GateActivation {
  gate: number;
  line?: number;
  type: "personality" | "design" | "both";
  planet?: string;
  designPlanet?: string;
  degree?: number;
}

export interface ChannelData {
  gateA: number;
  gateB: number;
  name: string;
  circuit?: string;
  type?: "personality" | "design" | "both";
}

export interface HumanDesignChartData {
  id: string;
  name: string;
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:MM
  birthPlace: string;
  coordinates?: { lat: number; lng: number };
  timezone?: string;
  utcTime?: string;
  designUtcTime?: string;
  type: string;
  strategy: string;
  authority: string;
  profile: string; // e.g. "2/5"
  profileName: string; // e.g. "Hermit / Heretic"
  definition: string; // e.g. "Split Definition"
  incarnationCross?: string;
  definedCenters: string[];
  undefinedCenters: string[];
  completelyOpenCenters?: string[];
  activeGates: Record<number, "personality" | "design" | "both">;
  activeChannels: [number, number, string][];
  planetaryActivations?: {
    personality: Record<string, { gate: number; line: number; longitude: number }>;
    design: Record<string, { gate: number; line: number; longitude: number }>;
  };
}

export interface CenterMeaning {
  name: string;
  role: string;
  biology: string;
  theme: string;
  notSelfQuestion: string;
  definedMeaning: string;
  undefinedMeaning: string;
  openWisdom: string;
  affirmation: string;
  gates: number[];
  color: string;
}

export interface GateMeaning {
  gate: number;
  name: string;
  iChing: string;
  center: string;
  channelWith: number;
  channelName: string;
  keynote: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// 9 CENTERS COMPREHENSIVE WISDOM
// ─────────────────────────────────────────────────────────────────────────────
export const CENTER_MEANINGS: Record<string, CenterMeaning> = {
  Head: {
    name: "Head Center",
    role: "Inspiration, Mental Pressure & Questions",
    biology: "Pineal Gland & Sub-cortical Brain",
    theme: "Mental Pressure to Know and Understand",
    notSelfQuestion: "Am I trying to answer everyone else's questions?",
    definedMeaning:
      "You have an innate, reliable stream of inspiration and mental contemplation. Your mind processes questions through a fixed internal architecture rather than being pushed around by external stimuli. You are designed to ignite inspiration in others.",
    undefinedMeaning:
      "Your head is an intellectual receiver and antenna, taking in ideas, inspirations, and questions from the collective. Your superpower is knowing which questions are genuinely worth asking and which can simply drift past without burdening your mind.",
    openWisdom:
      "The wisdom to observe ideas without needing to figure them all out or take mental action on them.",
    affirmation: "I am free from the pressure to resolve every mystery. I allow divine inspiration to pass through me.",
    gates: [64, 61, 63],
    color: "#F2DA78", // Radiant Solar Gold
  },
  Ajna: {
    name: "Ajna Center",
    role: "Awareness, Processing, Concepts & Mental Frameworks",
    biology: "Pituitary Gland & Neocortex",
    theme: "Certainty vs. Mental Flexibility",
    notSelfQuestion: "Am I trying to convince everyone that I am certain?",
    definedMeaning:
      "You possess a consistent, fixed way of processing ideas, creating logic, and storing mental information. You are mentally steady, capable of deep focus, and naturally hold reliable opinions. Your mind is an outer authority for others, not a decision-maker for your own life.",
    undefinedMeaning:
      "Your mind has extraordinary mental agility, capable of seeing multidimensional viewpoints and perspectives simultaneously. You are a natural philosopher and intuitive researcher. You thrive when you surrender the need to cling to dogmatic certainty.",
    openWisdom:
      "The wisdom of mental freedom — to be comfortable saying 'I don't know' and to delight in infinite possibilities.",
    affirmation: "My mind is an open landscape. I enjoy playing with perspectives without having to prove anything.",
    gates: [47, 24, 4, 17, 43, 11],
    color: "#6EBA92", // Sage Emerald
  },
  Throat: {
    name: "Throat Center",
    role: "Voice, Expression, Action & Physical Manifestation",
    biology: "Thyroid & Parathyroid Glands",
    theme: "Communication & Turning Thought into Reality",
    notSelfQuestion: "Am I trying to attract attention or speak just to fill silence?",
    definedMeaning:
      "You have a distinct, reliable voice that commands presence. When you speak or act, it carries the direct energetic charge of whatever motors or identity centers connect to your throat. Your voice initiates change, commands respect, and manifests intention into form.",
    undefinedMeaning:
      "Your voice is an adaptive vocal chameleon. You speak differently with different people, naturally articulating what is in the room. Your true power lies in comfortable silence — waiting for recognition or an invitation before speaking, so your words land like pure medicine.",
    openWisdom:
      "The wisdom of right timing and silence — knowing exactly when words have transformative power.",
    affirmation: "My words carry weight when spoken in right timing. I do not need to fight for attention.",
    gates: [62, 23, 56, 16, 20, 35, 12, 45, 33, 8, 31],
    color: "#D8A680", // Warm Terracotta Peach
  },
  "G-Center": {
    name: "G-Center (Identity)",
    role: "Higher Love, Core Identity & Trajectory in Life",
    biology: "Liver & Blood (Magnetic Monopole)",
    theme: "Knowing Who You Are and Where You Are Going",
    notSelfQuestion: "Am I desperately searching for love and direction?",
    definedMeaning:
      "You hold an unshakeable internal compass. You naturally know who you are and project a steady sense of direction and self-love into any room. Others are drawn into your orbit to feel anchored by your authentic gravity.",
    undefinedMeaning:
      "You are a fluid, boundaryless spirit of love. You don't have one rigid identity; instead, you sample and mirror the beauty of life around you. Your physical environment is sacred: if you are in the right place with the right people, your life blossoms effortlessly.",
    openWisdom:
      "The wisdom to understand that where you are is who you are. You navigate life by curating beautiful surroundings.",
    affirmation: "I am a vessel of universal love. I trust the geometry of life to place me exactly where I belong.",
    gates: [1, 7, 13, 10, 15, 2, 46, 25],
    color: "#DDB075", // Warm Golden Ochre
  },
  Heart: {
    name: "Heart / Ego Center",
    role: "Willpower, Ego, Self-Worth & Material Manifestation",
    biology: "Heart, Stomach & Gallbladder",
    theme: "Commitment, Promises & Material Drive",
    notSelfQuestion: "Am I constantly trying to prove my worth or keep promises I don't want to make?",
    definedMeaning:
      "You possess rare, dependable willpower (only ~30% of humanity). You have the muscle to push through obstacles, make binding commitments, and achieve material success. However, you must honor rest cycles — your heart motor requires downtime after exertion.",
    undefinedMeaning:
      "Your self-worth is divine, complete, and unmeasurable by hustle. You have nothing to prove to anyone. You are not built to maintain relentless willpower or grind through forced promises. Your gift is helping others see their true value without competing.",
    openWisdom:
      "The profound freedom of knowing you are worthy simply because you exist. You never over-promise.",
    affirmation: "My worth is inherent and absolute. I have nothing to prove and no need to compete.",
    gates: [21, 51, 26, 40],
    color: "#C86A62", // Coral Red
  },
  Spleen: {
    name: "Splenic Center",
    role: "Survival Instinct, Somatic Intuition, Health & Timing",
    biology: "Lymphatic System & B-Cells",
    theme: "Instant Intuitive Awareness in the Now",
    notSelfQuestion: "Am I holding onto things, jobs, or relationships that are no longer healthy for me?",
    definedMeaning:
      "You operate on split-second animal instinct and somatic intelligence. Your body whispers 'yes' or 'no' once, in real time. It never repeats or argues. Trust your first gut reaction or body chill — it is keeping you safe and vibrant.",
    undefinedMeaning:
      "You have an empathetic immune antenna. You walk into a room and instantly feel the physical vitality or hidden sickness of others. Your journey is learning not to hold on to toxic habits or comfort blankets out of a fear of the unknown.",
    openWisdom:
      "The wisdom of spontaneous vitality and discerning what is truly nourishing for the body, mind, and spirit.",
    affirmation: "I release what no longer serves my well-being. I trust my body's sensitivity as my greatest guide.",
    gates: [48, 57, 44, 50, 32, 28, 18],
    color: "#D2A17E", // Warm Amber Terracotta
  },
  "Solar Plexus": {
    name: "Solar Plexus (Emotional)",
    role: "Emotional Waves, Passion, Sensitivity & Spiritual Evolution",
    biology: "Kidneys, Pancreas & Solar Plexus Nerve Complex",
    theme: "Emotional Clarity Over Time (No Truth in the Now)",
    notSelfQuestion: "Am I avoiding confrontation and truth to keep the peace?",
    definedMeaning:
      "You are the author of an internal chemical wave of emotion (highs and lows). There is never absolute clarity in the immediate moment for you. Your greatest decisions come from sleeping on things, feeling the entire spectrum, and waiting until the wave settles into still water.",
    undefinedMeaning:
      "You are an emotional empath and crystal mirror. You absorb, amplify, and reflect the emotional weather around you. If someone nearby is anxious, you feel it twice as intensely. Your wisdom is realizing that 90% of what you feel does not belong to you.",
    openWisdom:
      "The cool calmness of a tranquil lake — feeling deep empathy for human emotion without drowning in it.",
    affirmation: "I honor my emotional clarity. I ride my wave with grace and speak my truth without fear of confrontation.",
    gates: [36, 22, 37, 6, 49, 55, 30],
    color: "#D8A680", // Warm Terracotta Peach
  },
  Sacral: {
    name: "Sacral Center",
    role: "Life Force, Sexual Vitality, Work Stamina & Creation",
    biology: "Ovaries, Testes & Sacral Nerve Plexus",
    theme: "Generative Response vs. Depletion",
    notSelfQuestion: "Do I know when enough is enough?",
    definedMeaning:
      "The energetic powerhouse of humanity (~70%). You have renewable, magnetic life force that hums with vitality when doing work you love. You navigate reality through somatic gut sounds ('uh-huh' / 'uhn-unh'). When you honor your response, burnout is impossible.",
    undefinedMeaning:
      "You are a non-energy guide (Projector, Manifestor, or Reflector). You are not built to endure the 40-hour work week grind. You are here to orchestrate, guide, streamline, and innovate. You need daily rest, naps, and space to discharge borrowed energy.",
    openWisdom:
      "The wisdom of sustainable energy — discerning how to direct life force without exhausting yourself.",
    affirmation: "I honor my sacred response. I invest my vitality only into what genuinely lights up my core.",
    gates: [5, 14, 29, 34, 27, 59, 42, 3, 9],
    color: "#D06E66", // Vibrant Rose Terracotta
  },
  Root: {
    name: "Root Center",
    role: "Adrenaline Pressure, Physical Drive, Momentum & Kundalini",
    biology: "Adrenal Glands & Stress Response",
    theme: "Transforming Physical Stress into Kinetic Action",
    notSelfQuestion: "Am I rushing through everything just to get free of the pressure?",
    definedMeaning:
      "You possess a steady, reliable adrenaline pressure pump. You thrive under deadlines, maintain calm during emergencies, and naturally pace your momentum to transform raw pressure into grounded, tangible results.",
    undefinedMeaning:
      "You absorb and amplify outside urgency like a magnifying glass. When someone says 'hurry', your nervous system spikes. Your supreme wisdom is realizing that someone else's fire drill is not your emergency. You move at the cadence of your own soul.",
    openWisdom:
      "The wisdom of stillness under pressure — moving through life deliberately and peacefully.",
    affirmation: "I breathe through all pressure. I am grounded, sovereign, and in perfect rhythm with time.",
    gates: [53, 60, 52, 54, 38, 58, 19, 39, 41],
    color: "#D2A17E", // Warm Clay Earth
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// 64 GATES METADATA & ARCHETYPAL NAMES
// ─────────────────────────────────────────────────────────────────────────────
export const GATE_NAMES: Record<number, { name: string; center: string; keynote: string }> = {
  1: { name: "The Creative", center: "G-Center", keynote: "Self-expression, originality, creative role model" },
  2: { name: "The Receptive", center: "G-Center", keynote: "Higher direction, receptivity, the keeper of keys" },
  3: { name: "Difficulty at Beginning", center: "Sacral", keynote: "Mutation, bringing order out of chaos" },
  4: { name: "Formulization", center: "Ajna", keynote: "Mental solutions, answers to doubts, logic" },
  5: { name: "Waiting / Fixed Rhythms", center: "Sacral", keynote: "Universal timing, natural bodily rhythms" },
  6: { name: "Friction / Intimacy", center: "Solar Plexus", keynote: "Emotional boundaries, peacemaking, intimacy" },
  7: { name: "The Army / The Guide", center: "G-Center", keynote: "Leadership, democratic guidance, visionary direction" },
  8: { name: "Contribution", center: "Throat", keynote: "Style, exemplifying contribution, holding space" },
  9: { name: "Focus / Taming of Small", center: "Sacral", keynote: "Meticulous detail, applied persistence, focus" },
  10: { name: "Treading / Self-Love", center: "G-Center", keynote: "Love of being oneself, authentic behavior" },
  11: { name: "Peace / Ideas", center: "Ajna", keynote: "Conceptual visual ideas, stories, light" },
  12: { name: "Standstill / Caution", center: "Throat", keynote: "Artistic expression, vocal moodiness, poetic silence" },
  13: { name: "Fellowship / The Listener", center: "G-Center", keynote: "Keeper of secrets, listening, historical memory" },
  14: { name: "Possession in Great Measure", center: "Sacral", keynote: "Abundance, passion for work, generative power" },
  15: { name: "Modesty / Extremes", center: "G-Center", keynote: "Love of humanity, embracing behavioral extremes" },
  16: { name: "Enthusiasm / Skills", center: "Throat", keynote: "Mastery, talent, enthusiasm for technique" },
  17: { name: "Following / Opinions", center: "Ajna", keynote: "Formulating opinions, foresight, mental architecture" },
  18: { name: "Work on What Has Been Spoiled", center: "Spleen", keynote: "Correction, perfection, discerning flaw" },
  19: { name: "Approach / Wanting", center: "Root", keynote: "Sensitivity to basic needs, community support, spirit" },
  20: { name: "Contemplation / The Now", center: "Throat", keynote: "Pure present awareness, immediate articulation" },
  21: { name: "Biting Through / Control", center: "Heart", keynote: "Treasury, resource management, commanding will" },
  22: { name: "Grace / Openness", center: "Solar Plexus", keynote: "Social charm, emotional poetry, deep listening" },
  23: { name: "Splitting Apart / Assimilation", center: "Throat", keynote: "Translating genius into simple words" },
  24: { name: "The Return / Rationalization", center: "Ajna", keynote: "Mental contemplation, finding sudden breakthroughs" },
  25: { name: "Innocence / Universal Love", center: "G-Center", keynote: "Spiritual innocence, love of spirit, healing wounds" },
  26: { name: "The Taming Power of the Great", center: "Heart", keynote: "The trickster/marketer, diplomacy, sales" },
  27: { name: "Nourishment / Caring", center: "Sacral", keynote: "Altruism, maternal care, feeding tribe" },
  28: { name: "Preponderance of Great / The Game Player", center: "Spleen", keynote: "Search for meaning, embracing challenge, bravery" },
  29: { name: "The Abysmal / Saying Yes", center: "Sacral", keynote: "Devotion, commitment to the cycle, perseverance" },
  30: { name: "The Clinging Fire / Desires", center: "Solar Plexus", keynote: "Passion, emotional intensity, surrender to fate" },
  31: { name: "Influence / Leading", center: "Throat", keynote: "The democrat, authoritative voice of the collective" },
  32: { name: "Duration / Continuity", center: "Spleen", keynote: "Preserving longevity, fear of failure, enduring value" },
  33: { name: "Retreat / Privacy", center: "Throat", keynote: "Retreat for wisdom, memory, witnessing" },
  34: { name: "The Power of the Great", center: "Sacral", keynote: "Pure raw power, independent physical momentum" },
  35: { name: "Progress / Change", center: "Throat", keynote: "Experience, wanderlust, hunger for novel wisdom" },
  36: { name: "Darkening of Light / Crisis", center: "Solar Plexus", keynote: "Emotional emotional turbulence, compassion through vulnerability" },
  37: { name: "The Family / Friendship", center: "Solar Plexus", keynote: "Bargains, community loyalty, emotional warmth" },
  38: { name: "Opposition / The Fighter", center: "Root", keynote: "Fighting for what matters, purpose, stubborn integrity" },
  39: { name: "Obstruction / The Provocateur", center: "Root", keynote: "Emotional provocation, unlocking spirit" },
  40: { name: "Deliverance / Aloneness", center: "Heart", keynote: "Work for the community, rest, maintaining boundaries" },
  41: { name: "Decrease / Contraction", center: "Root", keynote: "The initiatory spark of human experiential desire" },
  42: { name: "Increase / Growth", center: "Sacral", keynote: "Finishing cycles, completion, organic expansion" },
  43: { name: "Breakthrough / Insight", center: "Ajna", keynote: "Inner knowing, spontaneous acoustic insight" },
  44: { name: "Coming to Meet / Alertness", center: "Spleen", keynote: "Instinct for talent, memory of past patterns" },
  45: { name: "Gathering Together / The King/Queen", center: "Throat", keynote: "Possession of the realm, royal distributor" },
  46: { name: "Pushing Upward / Love of Body", center: "G-Center", keynote: "Sensual presence, serendipity, right place right time" },
  47: { name: "Oppression / Realization", center: "Ajna", keynote: "Making sense of past memories, epistemic clarity" },
  48: { name: "The Well / Depth", center: "Spleen", keynote: "Intuitive depth, systemic solutions, timeless taste" },
  49: { name: "Revolution / Principles", center: "Solar Plexus", keynote: "Moral boundaries, radical transformation, principles" },
  50: { name: "The Cauldron / Values", center: "Spleen", keynote: "Tribal guardian, preserving values, legislative care" },
  51: { name: "The Arousing / Shock", center: "Heart", keynote: "Initiation, waking up, bravery in the unknown" },
  52: { name: "Keeping Still / Mountain", center: "Root", keynote: "Stillness, meditative focus, patient observation" },
  53: { name: "Development / Beginnings", center: "Root", keynote: "Pressure to launch new cycles, initiation" },
  54: { name: "The Marrying Maiden / Ambition", center: "Root", keynote: "Drive to rise materially and spiritually" },
  55: { name: "Abundance / Spirit", center: "Solar Plexus", keynote: "Melancholy to bliss, emotional freedom, spirit" },
  56: { name: "The Wanderer / Storyteller", center: "Throat", keynote: "Philosophy, vivid narrative, engaging audience" },
  57: { name: "The Gentle / Intuition", center: "Spleen", keynote: "Acoustic intuition, instant clarity in the now" },
  58: { name: "The Joyous / Vitality", center: "Root", keynote: "Zest for life, joy, pressure to challenge and improve" },
  59: { name: "Dispersion / Sexuality", center: "Sacral", keynote: "Breaking down barriers, fertile bonding, intimacy" },
  60: { name: "Limitation / Acceptance", center: "Root", keynote: "Accepting constraints as fuel for mutation" },
  61: { name: "Inner Truth / Mystery", center: "Head", keynote: "Pressure to know the unknowable, cosmic truth" },
  62: { name: "Preponderance of Small / Details", center: "Throat", keynote: "Naming, scientific organization, precise clarity" },
  63: { name: "After Completion / Doubt", center: "Head", keynote: "Logical doubt, questioning patterns for verification" },
  64: { name: "Before Completion / Confusion", center: "Head", keynote: "Visual memories, imaginative kaleidoscope of history" },
};

// ─────────────────────────────────────────────────────────────────────────────
// PRESETS (Aria Winter matches the user's reference image exactly!)
// ─────────────────────────────────────────────────────────────────────────────
export const HUMAN_DESIGN_PRESETS: Record<string, HumanDesignChartData> = {
  aria_winter: {
    id: "aria_winter",
    name: "Aria Winter",
    birthDate: "1994-11-18",
    birthTime: "16:22",
    birthPlace: "New York, NY, USA",
    coordinates: { lat: 40.7128, lng: -74.006 },
    timezone: "America/New_York (UTC -05:00)",
    utcTime: "1994-11-18 21:22:00 UTC",
    designUtcTime: "1994-08-21 14:37:09 UTC",
    type: "MANIFESTING GENERATOR",
    strategy: "To Respond, then Inform before acting",
    authority: "Emotional (Solar Plexus)",
    profile: "2/5",
    profileName: "Hermit / Heretic",
    definition: "Split Definition",
    incarnationCross: "Right Angle Cross of Contagion 4 (14/8 | 29/30)",
    definedCenters: ["Throat", "G-Center", "Heart", "Sacral", "Solar Plexus"],
    undefinedCenters: ["Head", "Ajna", "Spleen", "Root"],
    completelyOpenCenters: ["Root"],
    activeGates: {
      14: "both",
      2: "both",
      1: "both",
      8: "personality",
      20: "personality",
      44: "both",
      28: "personality",
      4: "personality",
      37: "both",
      61: "both",
      29: "design",
      30: "design",
      55: "design",
      40: "design",
      48: "design",
      15: "design",
    },
    activeChannels: [
      [1, 8, "Inspiration (A Design of a Creative Role Model)"],
      [2, 14, "The Beat (A Design of Being the Keeper of Keys)"],
      [37, 40, "Community (A Design of a Bargain)"],
    ],
  },
  ra_uru_hu: {
    id: "ra_uru_hu",
    name: "Ra Uru Hu",
    birthDate: "1948-04-09",
    birthTime: "00:05",
    birthPlace: "Montreal, Canada",
    coordinates: { lat: 45.5017, lng: -73.5673 },
    timezone: "America/Montreal (UTC -05:00)",
    utcTime: "1948-04-09 05:05:00 UTC",
    designUtcTime: "1948-01-11 11:24:00 UTC",
    type: "MANIFESTOR",
    strategy: "To Inform before acting",
    authority: "Splenic",
    profile: "5/1",
    profileName: "Heretic / Investigator",
    definition: "Single Definition",
    incarnationCross: "Right Angle Cross of the Clarion (51/57 | 61/62)",
    definedCenters: ["Throat", "G-Center", "Heart", "Spleen"],
    undefinedCenters: ["Head", "Ajna", "Sacral", "Solar Plexus", "Root"],
    completelyOpenCenters: ["Solar Plexus"],
    activeGates: {
      51: "both",
      57: "both",
      61: "design",
      62: "design",
      25: "personality",
      20: "personality",
      10: "personality",
      7: "both",
      3: "design",
      17: "personality",
    },
    activeChannels: [
      [25, 51, "Initiation (A Design of Needing to Be First)"],
      [10, 20, "Awakening (A Design of Commitment to Higher Principles)"],
      [20, 57, "The Brainwave (A Design of Penetrating Awareness)"],
    ],
  },
  carl_jung: {
    id: "carl_jung",
    name: "Carl Gustav Jung",
    birthDate: "1875-07-26",
    birthTime: "19:29",
    birthPlace: "Kesswil, Switzerland",
    coordinates: { lat: 47.595, lng: 9.319 },
    timezone: "Europe/Zurich (UTC +00:37:16 LMT)",
    utcTime: "1875-07-26 18:51:44 UTC",
    designUtcTime: "1875-04-28 12:44:00 UTC",
    type: "GENERATOR",
    strategy: "To Respond",
    authority: "Emotional (Solar Plexus)",
    profile: "2/4",
    profileName: "Hermit / Opportunist",
    definition: "Split Definition",
    incarnationCross: "Right Angle Cross of the Four Ways 3 (31/41 | 27/28)",
    definedCenters: ["Sacral", "Solar Plexus", "Root", "G-Center"],
    undefinedCenters: ["Head", "Ajna", "Throat", "Heart", "Spleen"],
    completelyOpenCenters: ["Head"],
    activeGates: {
      31: "personality",
      41: "personality",
      27: "design",
      28: "design",
      49: "both",
      19: "both",
      5: "both",
      15: "both",
      29: "personality",
      42: "design",
    },
    activeChannels: [
      [19, 49, "Synthesis (A Design of Being Sensitive)"],
      [5, 15, "Rhythm (A Design of Being in the Flow)"],
    ],
  },
  barack_obama: {
    id: "barack_obama",
    name: "Barack Obama",
    birthDate: "1961-08-04",
    birthTime: "19:24",
    birthPlace: "Honolulu, Hawaii, USA",
    coordinates: { lat: 21.3069, lng: -157.8583 },
    timezone: "Pacific/Honolulu (UTC -10:00)",
    utcTime: "1961-08-05 05:24:00 UTC",
    designUtcTime: "1961-05-08 09:12:00 UTC",
    type: "PROJECTOR",
    strategy: "Wait for the Invitation & Recognition",
    authority: "Emotional (Solar Plexus)",
    profile: "6/2",
    profileName: "Role Model / Hermit",
    definition: "Single Definition",
    incarnationCross: "Left Angle Cross of the Clarion 2 (7/13 | 4/49)",
    definedCenters: ["Throat", "G-Center", "Solar Plexus"],
    undefinedCenters: ["Head", "Ajna", "Heart", "Spleen", "Sacral", "Root"],
    completelyOpenCenters: ["Root"],
    activeGates: {
      12: "both",
      22: "both",
      7: "personality",
      31: "personality",
      4: "design",
      49: "design",
      13: "personality",
    },
    activeChannels: [
      [12, 22, "Openness (A Design of Being a Social Being)"],
      [7, 31, "The Alpha (A Design of Leadership Good or Bad)"],
    ],
  },
  sandra_bullock: {
    id: "sandra_bullock",
    name: "Sandra Bullock",
    birthDate: "1964-07-26",
    birthTime: "03:15",
    birthPlace: "Arlington, VA, USA",
    coordinates: { lat: 38.8799, lng: -77.1067 },
    timezone: "America/New_York (UTC -04:00 DST)",
    utcTime: "1964-07-26 07:15:00 UTC",
    designUtcTime: "1964-04-28 14:10:00 UTC",
    type: "REFLECTOR",
    strategy: "Wait a Full Lunar Cycle (28.5 Days)",
    authority: "Lunar Cycle (Reflector)",
    profile: "2/4",
    profileName: "Hermit / Opportunist",
    definition: "No Definition (All 9 Centers Open)",
    incarnationCross: "Right Angle Cross of the Four Ways 3 (31/41 | 27/28)",
    definedCenters: [],
    undefinedCenters: [
      "Head",
      "Ajna",
      "Throat",
      "G-Center",
      "Heart",
      "Spleen",
      "Solar Plexus",
      "Sacral",
      "Root",
    ],
    completelyOpenCenters: ["Head", "Ajna", "Throat", "G-Center", "Heart", "Solar Plexus", "Root"],
    activeGates: {
      31: "personality",
      41: "personality",
      27: "design",
      28: "design",
      1: "personality",
      50: "design",
    },
    activeChannels: [],
  },
};

