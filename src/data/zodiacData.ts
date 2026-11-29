export interface ZodiacStar {
  cx: number;
  cy: number;
  r: number;
  bright?: boolean;
}

export interface ZodiacSign {
  id: string;
  name: string;
  symbol: string;
  dates: string;
  element: string;
  rulingPlanet: string;
  traits: string[];
  weaknesses: string[];
  nature: string;
  stars: ZodiacStar[];
  lines: [number, number][];
}

export const zodiacSigns: ZodiacSign[] = [
  {
    id: "aries",
    name: "Aries",
    symbol: "♈",
    dates: "March 21 – April 19",
    element: "Fire",
    rulingPlanet: "Mars",
    traits: ["Courageous", "Determined", "Confident", "Enthusiastic", "Optimistic"],
    weaknesses: ["Impatient", "Short-tempered", "Impulsive", "Aggressive"],
    nature: "Aries is the first sign of the zodiac, and that's pretty much how those born under this sign see themselves: first. Aries are the leaders of the pack, first in line to get things going.",
    // 4 main stars: 41 Ari, γ Ari, β Ari (Sheratan), α Ari (Hamal)
    stars: [
      { cx: 25, cy: 18, r: 2, bright: true },     // 0 - 41 Ari
      { cx: 38, cy: 32, r: 2.5 },                   // 1 - γ2 Ari
      { cx: 55, cy: 45, r: 2.5, bright: true },    // 2 - β Ari
      { cx: 78, cy: 52, r: 3, bright: true },      // 3 - α Ari (Hamal)
      { cx: 90, cy: 65, r: 2 },                     // 4 - δ Ari
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
  {
    id: "taurus",
    name: "Taurus",
    symbol: "♉",
    dates: "April 20 – May 20",
    element: "Earth",
    rulingPlanet: "Venus",
    traits: ["Reliable", "Patient", "Practical", "Devoted", "Responsible"],
    weaknesses: ["Stubborn", "Possessive", "Uncompromising"],
    nature: "Taurus is an earth sign represented by the bull. Like their celestial spirit animal, Taureans enjoy relaxing in serene, bucolic environments surrounded by soft sounds, soothing aromas, and succulent flavors.",
    // V-shape: Hyades cluster with horns extending
    stars: [
      { cx: 100, cy: 15, r: 2.5, bright: true },   // 0 - ζ Tau (north horn tip)
      { cx: 85, cy: 30, r: 2 },                      // 1
      { cx: 65, cy: 42, r: 3, bright: true },       // 2 - α Tau (Aldebaran)
      { cx: 50, cy: 35, r: 2 },                      // 3
      { cx: 40, cy: 28, r: 2.5 },                    // 4
      { cx: 30, cy: 20, r: 2.5, bright: true },     // 5
      { cx: 55, cy: 55, r: 2 },                      // 6 - lower V
      { cx: 45, cy: 65, r: 2.5, bright: true },     // 7
      { cx: 95, cy: 50, r: 2, bright: true },       // 8 - β Tau (south horn tip)
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [2, 8]],
  },
  {
    id: "gemini",
    name: "Gemini",
    symbol: "♊",
    dates: "May 21 – June 20",
    element: "Air",
    rulingPlanet: "Mercury",
    traits: ["Gentle", "Affectionate", "Curious", "Adaptable", "Quick learner"],
    weaknesses: ["Nervous", "Inconsistent", "Indecisive"],
    nature: "Expressive and quick-witted, Gemini represents two different personalities in one and you will never be sure which one you will face. They are sociable, communicative and ready for fun.",
    // Two stick figures: Castor (left) & Pollux (right)
    stars: [
      { cx: 35, cy: 10, r: 3, bright: true },      // 0 - α Gem (Castor)
      { cx: 55, cy: 12, r: 3, bright: true },       // 1 - β Gem (Pollux)
      { cx: 38, cy: 30, r: 2 },                      // 2
      { cx: 52, cy: 32, r: 2 },                      // 3
      { cx: 30, cy: 48, r: 2.5 },                    // 4
      { cx: 55, cy: 50, r: 2 },                      // 5
      { cx: 25, cy: 65, r: 2 },                      // 6
      { cx: 60, cy: 68, r: 2 },                      // 7
      { cx: 20, cy: 82, r: 2.5, bright: true },     // 8
      { cx: 65, cy: 85, r: 2.5, bright: true },     // 9
    ],
    lines: [[0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6, 8], [7, 9], [2, 3], [4, 5]],
  },
  {
    id: "cancer",
    name: "Cancer",
    symbol: "♋",
    dates: "June 21 – July 22",
    element: "Water",
    rulingPlanet: "Moon",
    traits: ["Tenacious", "Highly imaginative", "Loyal", "Emotional", "Sympathetic"],
    weaknesses: ["Moody", "Pessimistic", "Suspicious", "Manipulative"],
    nature: "Cancer is a cardinal water sign. Cancers are highly intuitive and their psychic abilities manifest in tangible spaces. Home is incredibly important to Cancer, and they nurture everything they touch.",
    // Small inverted-Y shape
    stars: [
      { cx: 30, cy: 25, r: 2.5, bright: true },    // 0 - ι Cnc
      { cx: 50, cy: 40, r: 2 },                      // 1 - γ Cnc
      { cx: 65, cy: 35, r: 2.5, bright: true },     // 2 - δ Cnc
      { cx: 80, cy: 20, r: 2, bright: true },       // 3 - β Cnc
      { cx: 55, cy: 60, r: 2.5, bright: true },     // 4 - α Cnc
    ],
    lines: [[0, 1], [1, 2], [2, 3], [1, 4]],
  },
  {
    id: "leo",
    name: "Leo",
    symbol: "♌",
    dates: "July 23 – August 22",
    element: "Fire",
    rulingPlanet: "Sun",
    traits: ["Creative", "Passionate", "Generous", "Warm-hearted", "Cheerful"],
    weaknesses: ["Arrogant", "Stubborn", "Self-centered", "Lazy"],
    nature: "Leo is represented by the lion and these spirited fire signs are the kings and queens of the celestial jungle. They're vivacious, theatrical, and passionate.",
    // Sickle (head) + triangle (body)
    stars: [
      { cx: 35, cy: 60, r: 3, bright: true },      // 0 - α Leo (Regulus)
      { cx: 30, cy: 42, r: 2 },                      // 1 - η Leo
      { cx: 25, cy: 25, r: 2.5, bright: true },     // 2 - μ Leo
      { cx: 40, cy: 15, r: 2 },                      // 3 - ε Leo
      { cx: 55, cy: 18, r: 2.5, bright: true },     // 4 - γ Leo (Algieba)
      { cx: 60, cy: 35, r: 2 },                      // 5 - ζ Leo
      { cx: 75, cy: 50, r: 2.5, bright: true },     // 6 - δ Leo
      { cx: 95, cy: 55, r: 2.5, bright: true },     // 7 - β Leo (Denebola)
      { cx: 85, cy: 70, r: 2 },                      // 8 - θ Leo
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [5, 6], [6, 7], [6, 8], [8, 7]],
  },
  {
    id: "virgo",
    name: "Virgo",
    symbol: "♍",
    dates: "August 23 – September 22",
    element: "Earth",
    rulingPlanet: "Mercury",
    traits: ["Loyal", "Analytical", "Kind", "Hardworking", "Practical"],
    weaknesses: ["Shyness", "Worry", "Overly critical", "All work no play"],
    nature: "Virgo is an earth sign historically represented by the goddess of wheat and agriculture. Virgos are logical, practical, and systematic in their approach to life.",
    // Y-shape with extensions
    stars: [
      { cx: 20, cy: 18, r: 2.5, bright: true },    // 0 - ν Vir
      { cx: 35, cy: 25, r: 2 },                      // 1 - β Vir
      { cx: 55, cy: 15, r: 2.5, bright: true },     // 2 - ε Vir (Vindemiatrix)
      { cx: 50, cy: 35, r: 2 },                      // 3 - δ Vir
      { cx: 65, cy: 40, r: 2.5, bright: true },     // 4 - γ Vir
      { cx: 45, cy: 52, r: 2 },                      // 5 - ζ Vir
      { cx: 55, cy: 65, r: 2.5, bright: true },     // 6 - η Vir
      { cx: 80, cy: 55, r: 2 },                      // 7 - θ Vir
      { cx: 75, cy: 75, r: 3, bright: true },       // 8 - α Vir (Spica)
      { cx: 95, cy: 65, r: 2 },                      // 9 - κ Vir
    ],
    lines: [[0, 1], [1, 3], [2, 4], [3, 4], [3, 5], [5, 6], [4, 7], [7, 8], [7, 9], [5, 8]],
  },
  {
    id: "libra",
    name: "Libra",
    symbol: "♎",
    dates: "September 23 – October 22",
    element: "Air",
    rulingPlanet: "Venus",
    traits: ["Cooperative", "Diplomatic", "Gracious", "Fair-minded", "Social"],
    weaknesses: ["Indecisive", "Avoids confrontations", "Self-pity", "Carries grudges"],
    nature: "Libra is an air sign represented by the scales, an association that reflects Libra's fixation on balance and harmony. Libra is obsessed with symmetry and strives to create equilibrium in all areas of life.",
    // Diamond / scale shape
    stars: [
      { cx: 35, cy: 25, r: 2.5, bright: true },    // 0 - β Lib
      { cx: 65, cy: 20, r: 2.5, bright: true },     // 1 - α Lib
      { cx: 50, cy: 50, r: 3, bright: true },       // 2 - γ Lib center
      { cx: 30, cy: 65, r: 2 },                      // 3 - τ Lib
      { cx: 75, cy: 60, r: 2.5, bright: true },     // 4 - σ Lib
    ],
    lines: [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4]],
  },
  {
    id: "scorpio",
    name: "Scorpio",
    symbol: "♏",
    dates: "October 23 – November 21",
    element: "Water",
    rulingPlanet: "Pluto",
    traits: ["Resourceful", "Brave", "Passionate", "Stubborn", "A true friend"],
    weaknesses: ["Distrusting", "Jealous", "Secretive", "Violent"],
    nature: "Scorpio is one of the most misunderstood signs of the zodiac. Because of its incredible passion and power, Scorpio is often mistaken for a fire sign. In fact, Scorpio is a water sign that derives its strength from the psychic, emotional realm.",
    // Long J-curve with stinger hook at end
    stars: [
      { cx: 15, cy: 20, r: 2.5, bright: true },    // 0 - β Sco (Graffias)
      { cx: 25, cy: 30, r: 2 },                      // 1 - δ Sco
      { cx: 30, cy: 42, r: 2.5 },                    // 2 - π Sco
      { cx: 35, cy: 50, r: 3, bright: true },       // 3 - α Sco (Antares)
      { cx: 42, cy: 58, r: 2 },                      // 4 - τ Sco
      { cx: 55, cy: 65, r: 2.5 },                    // 5 - ε Sco
      { cx: 68, cy: 72, r: 2 },                      // 6 - ζ Sco
      { cx: 80, cy: 78, r: 2.5, bright: true },     // 7 - η Sco
      { cx: 90, cy: 82, r: 2 },                      // 8 - θ Sco
      { cx: 100, cy: 75, r: 2 },                     // 9 - ι Sco
      { cx: 105, cy: 65, r: 2.5, bright: true },    // 10 - κ Sco (stinger)
      { cx: 110, cy: 55, r: 3, bright: true },      // 11 - λ Sco (Shaula)
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11]],
  },
  {
    id: "sagittarius",
    name: "Sagittarius",
    symbol: "♐",
    dates: "November 22 – December 21",
    element: "Fire",
    rulingPlanet: "Jupiter",
    traits: ["Generous", "Idealistic", "Great sense of humor", "Adventurous"],
    weaknesses: ["Promises more than can deliver", "Impatient", "Tactless"],
    nature: "Sagittarius is a mutable fire sign represented by the archer. These fire signs are natural-born adventurers and seekers of knowledge, always on a quest for new experiences and understanding.",
    // Sagittarius constellation from reference SVG
    stars: [
      { cx: 67, cy: 22, r: 2.5, bright: true },     // 0 - arrow tip (top)
      { cx: 70, cy: 30, r: 2 },                      // 1 - arrow shaft
      { cx: 53, cy: 35, r: 2.5, bright: true },     // 2 - left junction (bow)
      { cx: 38, cy: 41, r: 2.5, bright: true },     // 3 - far left
      { cx: 64, cy: 43, r: 2.5 },                    // 4 - center body
      { cx: 72, cy: 39, r: 2 },                      // 5 - upper center
      { cx: 79, cy: 43, r: 2.5, bright: true },     // 6 - right junction
      { cx: 88, cy: 40, r: 2 },                      // 7 - right
      { cx: 95, cy: 35, r: 2.5, bright: true },     // 8 - upper right
      { cx: 95, cy: 47, r: 2.5, bright: true },     // 9 - right middle
      { cx: 101, cy: 50, r: 2 },                     // 10 - far right
      { cx: 83, cy: 55, r: 2.5, bright: true },     // 11 - lower right junction
      { cx: 88, cy: 60, r: 2 },                      // 12 - lower right
      { cx: 42, cy: 71, r: 2.5, bright: true },     // 13 - lower left
      { cx: 59, cy: 69, r: 2 },                      // 14 - lower center
      { cx: 61, cy: 74, r: 2.5, bright: true },     // 15 - bottom
      { cx: 46, cy: 76, r: 2 },                      // 16 - bottom left
    ],
    lines: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [5, 6], [6, 7], [7, 8], [7, 9], [9, 10], [9, 11], [11, 12], [4, 11], [3, 13], [13, 14], [14, 15], [15, 16], [13, 16]],
  },
  {
    id: "capricorn",
    name: "Capricorn",
    symbol: "♑",
    dates: "December 22 – January 19",
    element: "Earth",
    rulingPlanet: "Saturn",
    traits: ["Responsible", "Disciplined", "Self-control", "Good managers"],
    weaknesses: ["Know-it-all", "Unforgiving", "Condescending", "Expecting the worst"],
    nature: "Capricorn is the last earth sign of the zodiac. Represented by the sea goat, Capricorn navigates both the material and emotional realms with ease. They are masters of self-control and possess the ability to lead the way.",
    // Triangle/arrowhead shape
    stars: [
      { cx: 40, cy: 20, r: 2.5, bright: true },    // 0 - α Cap (Algedi)
      { cx: 50, cy: 22, r: 2.5, bright: true },     // 1 - β Cap (Dabih)
      { cx: 70, cy: 30, r: 2 },                      // 2 - ψ Cap
      { cx: 85, cy: 35, r: 2.5, bright: true },     // 3 - ω Cap
      { cx: 90, cy: 50, r: 2 },                      // 4 - ζ Cap
      { cx: 80, cy: 62, r: 2.5, bright: true },     // 5 - δ Cap (Deneb Algedi)
      { cx: 60, cy: 65, r: 2 },                      // 6 - γ Cap
      { cx: 42, cy: 55, r: 2.5, bright: true },     // 7 - θ Cap
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]],
  },
  {
    id: "aquarius",
    name: "Aquarius",
    symbol: "♒",
    dates: "January 20 – February 18",
    element: "Air",
    rulingPlanet: "Uranus",
    traits: ["Progressive", "Original", "Independent", "Humanitarian"],
    weaknesses: ["Runs from emotional expression", "Temperamental", "Uncompromising", "Aloof"],
    nature: "Aquarius is the most humanitarian astrological sign. Despite the 'aqua' in its name, Aquarius is actually the last air sign of the zodiac. Aquarius is represented by the water bearer, the mystical healer who bestows water, or life, upon the land.",
    // Water-bearer: zigzag stream
    stars: [
      { cx: 30, cy: 15, r: 2.5, bright: true },    // 0 - β Aqr
      { cx: 45, cy: 20, r: 2 },                      // 1 - α Aqr
      { cx: 55, cy: 30, r: 2.5, bright: true },     // 2 - γ Aqr
      { cx: 40, cy: 42, r: 2 },                      // 3 - ζ Aqr
      { cx: 55, cy: 50, r: 2.5, bright: true },     // 4 - η Aqr
      { cx: 70, cy: 55, r: 2 },                      // 5 - λ Aqr
      { cx: 85, cy: 48, r: 2.5, bright: true },     // 6 - δ Aqr
      { cx: 65, cy: 70, r: 2.5, bright: true },     // 7 - ι Aqr
      { cx: 80, cy: 75, r: 2 },                      // 8 - θ Aqr
      { cx: 50, cy: 80, r: 2.5, bright: true },     // 9
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [4, 7], [7, 8], [7, 9]],
  },
  {
    id: "pisces",
    name: "Pisces",
    symbol: "♓",
    dates: "February 19 – March 20",
    element: "Water",
    rulingPlanet: "Neptune",
    traits: ["Compassionate", "Artistic", "Intuitive", "Gentle", "Wise"],
    weaknesses: ["Fearful", "Overly trusting", "Sad", "Desire to escape reality"],
    nature: "Pisces is the most intuitive, sensitive, and empathetic sign of the entire zodiac — and that's because it's the last of the signs. As the final sign, Pisces has absorbed every lesson learned by all of the other signs.",
    // Two fish connected by cord - V shape
    stars: [
      { cx: 25, cy: 25, r: 2.5, bright: true },    // 0 - west fish
      { cx: 20, cy: 40, r: 2 },                      // 1
      { cx: 30, cy: 52, r: 2 },                      // 2
      { cx: 42, cy: 58, r: 2.5, bright: true },     // 3 - α Psc (Alrescha - knot)
      { cx: 55, cy: 50, r: 2 },                      // 4
      { cx: 68, cy: 42, r: 2 },                      // 5
      { cx: 80, cy: 30, r: 2.5, bright: true },     // 6 - north fish
      { cx: 90, cy: 20, r: 2 },                      // 7
      { cx: 100, cy: 25, r: 2.5, bright: true },    // 8
      { cx: 95, cy: 38, r: 2 },                      // 9
      { cx: 50, cy: 70, r: 2 },                      // 10
      { cx: 38, cy: 75, r: 2 },                      // 11
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 6], [3, 10], [10, 11]],
  },
];
