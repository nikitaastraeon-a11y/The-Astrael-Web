// Real approximate RA/Dec coordinates for constellation stars
// RA in hours (0-24), Dec in degrees (-90 to +90)

export interface Star3D {
  ra: number;   // Right Ascension in hours
  dec: number;  // Declination in degrees
  mag: number;  // Visual magnitude (lower = brighter)
  name?: string;
  bright?: boolean;
}

export interface Constellation3D {
  id: string;
  name: string;
  abbreviation: string;
  isZodiac: boolean;
  description: string;
  mythology: string;
  stars: Star3D[];
  lines: [number, number][];
  bestSeason: string;
}

// Convert RA/Dec to 3D position on unit sphere
export function raDecToXYZ(ra: number, dec: number, radius: number = 50): [number, number, number] {
  const raRad = (ra / 24) * Math.PI * 2;
  const decRad = (dec / 180) * Math.PI;
  const x = radius * Math.cos(decRad) * Math.cos(raRad);
  const y = radius * Math.sin(decRad);
  const z = -radius * Math.cos(decRad) * Math.sin(raRad);
  return [x, y, z];
}

export const constellations3D: Constellation3D[] = [
  {
    id: "aries", name: "Aries", abbreviation: "Ari", isZodiac: true,
    description: "The Ram — a fire sign of courage and determination.",
    mythology: "In Greek mythology, the golden ram whose fleece was sought by Jason and the Argonauts.",
    bestSeason: "Autumn",
    stars: [
      { ra: 2.119, dec: 23.46, mag: 2.0, name: "Hamal", bright: true },
      { ra: 1.911, dec: 20.81, mag: 2.6, name: "Sheratan", bright: true },
      { ra: 1.892, dec: 19.29, mag: 3.9, name: "Mesarthim" },
      { ra: 2.833, dec: 27.26, mag: 3.6, name: "Botein" },
      { ra: 3.194, dec: 19.73, mag: 4.3 },
    ],
    lines: [[0, 1], [1, 2], [0, 3], [3, 4]],
  },
  {
    id: "taurus", name: "Taurus", abbreviation: "Tau", isZodiac: true,
    description: "The Bull — an earth sign of patience and reliability.",
    mythology: "Zeus transformed himself into a magnificent white bull to abduct Europa.",
    bestSeason: "Winter",
    stars: [
      { ra: 4.598, dec: 16.51, mag: 0.85, name: "Aldebaran", bright: true },
      { ra: 5.438, dec: 28.61, mag: 1.65, name: "Elnath", bright: true },
      { ra: 4.330, dec: 15.63, mag: 3.5 },
      { ra: 4.477, dec: 19.18, mag: 3.4, bright: true },
      { ra: 4.011, dec: 12.49, mag: 3.7 },
      { ra: 5.627, dec: 21.14, mag: 3.0, name: "Zeta Tau", bright: true },
      { ra: 3.792, dec: 24.11, mag: 2.9, name: "Alcyone", bright: true },
      { ra: 4.382, dec: 17.54, mag: 3.8 },
      { ra: 3.452, dec: 9.73, mag: 3.5 },
    ],
    lines: [[0, 2], [2, 4], [0, 3], [3, 7], [0, 7], [1, 5], [3, 6], [5, 1]],
  },
  {
    id: "gemini", name: "Gemini", abbreviation: "Gem", isZodiac: true,
    description: "The Twins — an air sign of curiosity and adaptability.",
    mythology: "Castor and Pollux, the twin brothers — one mortal, one divine.",
    bestSeason: "Winter",
    stars: [
      { ra: 7.577, dec: 31.88, mag: 1.6, name: "Castor", bright: true },
      { ra: 7.755, dec: 28.03, mag: 1.14, name: "Pollux", bright: true },
      { ra: 6.629, dec: 16.40, mag: 3.1, name: "Alhena", bright: true },
      { ra: 7.335, dec: 21.98, mag: 3.5 },
      { ra: 6.248, dec: 22.51, mag: 3.3 },
      { ra: 6.383, dec: 22.51, mag: 3.0, bright: true },
      { ra: 7.068, dec: 20.57, mag: 3.5 },
      { ra: 6.732, dec: 12.90, mag: 3.2 },
    ],
    lines: [[0, 3], [3, 5], [5, 4], [1, 6], [6, 2], [2, 7], [3, 6]],
  },
  {
    id: "cancer", name: "Cancer", abbreviation: "Cnc", isZodiac: true,
    description: "The Crab — a water sign of intuition and emotion.",
    mythology: "Hera sent a giant crab to distract Heracles during his battle with the Hydra.",
    bestSeason: "Spring",
    stars: [
      { ra: 8.745, dec: 18.15, mag: 3.5, name: "Acubens" },
      { ra: 8.778, dec: 21.47, mag: 4.0 },
      { ra: 8.275, dec: 9.19, mag: 3.9, name: "Al Tarf", bright: true },
      { ra: 8.721, dec: 28.76, mag: 4.7 },
      { ra: 8.447, dec: 19.55, mag: 3.9, name: "Asellus Borealis", bright: true },
    ],
    lines: [[0, 4], [4, 1], [4, 2], [1, 3]],
  },
  {
    id: "leo", name: "Leo", abbreviation: "Leo", isZodiac: true,
    description: "The Lion — a fire sign of creativity and passion.",
    mythology: "The Nemean Lion slain by Heracles as the first of his twelve labors.",
    bestSeason: "Spring",
    stars: [
      { ra: 10.139, dec: 11.97, mag: 1.35, name: "Regulus", bright: true },
      { ra: 11.818, dec: 14.57, mag: 2.14, name: "Denebola", bright: true },
      { ra: 10.333, dec: 19.84, mag: 2.6, name: "Algieba", bright: true },
      { ra: 11.235, dec: 20.52, mag: 2.5, name: "Zosma", bright: true },
      { ra: 10.122, dec: 23.77, mag: 3.4 },
      { ra: 9.764, dec: 23.77, mag: 3.0 },
      { ra: 9.879, dec: 26.01, mag: 3.5 },
      { ra: 11.399, dec: 10.53, mag: 3.3 },
    ],
    lines: [[0, 2], [2, 4], [4, 5], [5, 6], [2, 3], [3, 1], [1, 7]],
  },
  {
    id: "virgo", name: "Virgo", abbreviation: "Vir", isZodiac: true,
    description: "The Maiden — an earth sign of logic and practicality.",
    mythology: "Often identified as Astraea, goddess of justice, or Demeter, goddess of harvest.",
    bestSeason: "Spring",
    stars: [
      { ra: 13.420, dec: -11.16, mag: 0.97, name: "Spica", bright: true },
      { ra: 13.036, dec: 10.96, mag: 2.8, name: "Vindemiatrix", bright: true },
      { ra: 12.694, dec: -1.45, mag: 3.4 },
      { ra: 12.927, dec: 3.40, mag: 2.8, bright: true },
      { ra: 13.578, dec: -0.60, mag: 3.4 },
      { ra: 12.332, dec: -0.67, mag: 3.9 },
      { ra: 11.845, dec: 1.76, mag: 3.6 },
      { ra: 14.177, dec: -5.99, mag: 3.9 },
    ],
    lines: [[0, 4], [4, 3], [3, 2], [2, 5], [5, 6], [3, 1], [0, 7]],
  },
  {
    id: "libra", name: "Libra", abbreviation: "Lib", isZodiac: true,
    description: "The Scales — an air sign of balance and harmony.",
    mythology: "The scales of justice held by Astraea, representing fairness and equilibrium.",
    bestSeason: "Summer",
    stars: [
      { ra: 14.848, dec: -16.04, mag: 2.6, name: "Zubenelgenubi", bright: true },
      { ra: 15.283, dec: -9.38, mag: 2.6, name: "Zubeneschamali", bright: true },
      { ra: 15.592, dec: -14.79, mag: 3.9 },
      { ra: 15.068, dec: -25.28, mag: 3.3, bright: true },
      { ra: 14.682, dec: -15.99, mag: 4.5 },
    ],
    lines: [[0, 1], [1, 2], [2, 3], [0, 4], [0, 3]],
  },
  {
    id: "scorpius", name: "Scorpius", abbreviation: "Sco", isZodiac: true,
    description: "The Scorpion — a water sign of passion and resourcefulness.",
    mythology: "The scorpion sent by Gaia to slay the great hunter Orion.",
    bestSeason: "Summer",
    stars: [
      { ra: 16.490, dec: -26.43, mag: 0.96, name: "Antares", bright: true },
      { ra: 16.006, dec: -22.62, mag: 2.3, name: "Dschubba", bright: true },
      { ra: 16.091, dec: -19.81, mag: 2.6, bright: true },
      { ra: 15.981, dec: -26.11, mag: 2.9 },
      { ra: 16.836, dec: -34.29, mag: 2.7, bright: true },
      { ra: 17.203, dec: -43.24, mag: 1.6, name: "Shaula", bright: true },
      { ra: 17.560, dec: -37.10, mag: 2.7 },
      { ra: 16.354, dec: -25.59, mag: 2.9 },
      { ra: 17.622, dec: -39.03, mag: 3.0 },
      { ra: 16.865, dec: -38.05, mag: 2.4, bright: true },
    ],
    lines: [[2, 1], [1, 7], [7, 0], [0, 3], [3, 4], [4, 9], [9, 5], [5, 8], [8, 6]],
  },
  {
    id: "sagittarius", name: "Sagittarius", abbreviation: "Sgr", isZodiac: true,
    description: "The Archer — a fire sign of adventure and idealism.",
    mythology: "Often identified as the centaur Chiron, the wise teacher of heroes.",
    bestSeason: "Summer",
    stars: [
      { ra: 18.403, dec: -34.38, mag: 1.8, name: "Kaus Australis", bright: true },
      { ra: 18.350, dec: -29.83, mag: 2.7, name: "Kaus Media", bright: true },
      { ra: 18.229, dec: -25.42, mag: 2.8, bright: true },
      { ra: 19.044, dec: -29.88, mag: 2.6, name: "Nunki", bright: true },
      { ra: 18.921, dec: -26.30, mag: 2.1, name: "Ascella", bright: true },
      { ra: 18.097, dec: -30.42, mag: 3.0 },
      { ra: 18.466, dec: -25.17, mag: 2.9 },
      { ra: 19.163, dec: -21.02, mag: 3.5 },
    ],
    lines: [[0, 1], [1, 2], [1, 5], [2, 6], [3, 4], [4, 6], [3, 7]],
  },
  {
    id: "capricornus", name: "Capricornus", abbreviation: "Cap", isZodiac: true,
    description: "The Sea-Goat — an earth sign of discipline and responsibility.",
    mythology: "The god Pan, who leapt into the Nile and transformed his lower half into a fish.",
    bestSeason: "Autumn",
    stars: [
      { ra: 20.294, dec: -12.51, mag: 3.6, name: "Algedi", bright: true },
      { ra: 20.350, dec: -14.78, mag: 3.1, name: "Dabih", bright: true },
      { ra: 21.099, dec: -17.23, mag: 3.7 },
      { ra: 21.444, dec: -22.41, mag: 2.9, name: "Nashira", bright: true },
      { ra: 21.784, dec: -16.13, mag: 2.8, name: "Deneb Algedi", bright: true },
      { ra: 20.768, dec: -25.27, mag: 4.1 },
    ],
    lines: [[0, 1], [1, 5], [5, 2], [2, 3], [3, 4], [4, 0]],
  },
  {
    id: "aquarius", name: "Aquarius", abbreviation: "Aqr", isZodiac: true,
    description: "The Water Bearer — an air sign of independence and humanitarianism.",
    mythology: "Ganymede, the beautiful youth carried to Olympus by Zeus to serve as cupbearer.",
    bestSeason: "Autumn",
    stars: [
      { ra: 22.096, dec: -0.32, mag: 2.9, name: "Sadalsuud", bright: true },
      { ra: 21.526, dec: -5.57, mag: 2.9, name: "Sadalmelik", bright: true },
      { ra: 22.361, dec: -1.39, mag: 3.3 },
      { ra: 22.877, dec: -7.58, mag: 3.7 },
      { ra: 22.480, dec: -0.02, mag: 3.8 },
      { ra: 22.589, dec: -13.87, mag: 3.3, bright: true },
      { ra: 22.911, dec: -15.82, mag: 3.7 },
      { ra: 23.157, dec: -6.05, mag: 4.0 },
    ],
    lines: [[1, 0], [0, 2], [2, 4], [2, 3], [3, 5], [5, 6], [3, 7]],
  },
  {
    id: "pisces", name: "Pisces", abbreviation: "Psc", isZodiac: true,
    description: "The Fish — a water sign of compassion and intuition.",
    mythology: "Aphrodite and Eros transformed into fish to escape the monster Typhon.",
    bestSeason: "Autumn",
    stars: [
      { ra: 1.525, dec: 15.35, mag: 3.6, bright: true },
      { ra: 23.666, dec: 1.26, mag: 3.7 },
      { ra: 23.286, dec: 3.28, mag: 4.1 },
      { ra: 23.466, dec: 6.38, mag: 4.3 },
      { ra: 1.049, dec: 7.89, mag: 4.1 },
      { ra: 1.229, dec: 11.08, mag: 4.5 },
      { ra: 0.814, dec: 7.59, mag: 4.5 },
      { ra: 2.034, dec: 2.76, mag: 3.6, name: "Alrescha", bright: true },
    ],
    lines: [[0, 5], [5, 4], [4, 6], [6, 7], [1, 2], [2, 3], [3, 4]],
  },
  // Non-zodiac constellations
  {
    id: "orion", name: "Orion", abbreviation: "Ori", isZodiac: false,
    description: "The Hunter — one of the most recognizable constellations in the night sky.",
    mythology: "The great hunter placed in the sky by Zeus, forever chasing the Pleiades.",
    bestSeason: "Winter",
    stars: [
      { ra: 5.919, dec: 7.41, mag: 0.42, name: "Betelgeuse", bright: true },
      { ra: 5.242, dec: -8.20, mag: 0.12, name: "Rigel", bright: true },
      { ra: 5.679, dec: -1.94, mag: 1.7, name: "Alnilam", bright: true },
      { ra: 5.604, dec: -1.20, mag: 2.2, name: "Alnitak", bright: true },
      { ra: 5.533, dec: -0.30, mag: 1.77, name: "Mintaka", bright: true },
      { ra: 5.585, dec: 9.93, mag: 1.64, name: "Bellatrix", bright: true },
      { ra: 5.796, dec: -9.67, mag: 2.1, name: "Saiph", bright: true },
    ],
    lines: [[0, 5], [5, 4], [4, 3], [3, 2], [3, 0], [4, 1], [2, 6], [1, 6]],
  },
  {
    id: "ursa-major", name: "Ursa Major", abbreviation: "UMa", isZodiac: false,
    description: "The Great Bear — home to the famous Big Dipper asterism.",
    mythology: "The nymph Callisto, transformed into a bear by Hera and placed in the sky by Zeus.",
    bestSeason: "Spring",
    stars: [
      { ra: 11.062, dec: 61.75, mag: 1.8, name: "Dubhe", bright: true },
      { ra: 11.031, dec: 56.38, mag: 2.4, name: "Merak", bright: true },
      { ra: 11.897, dec: 53.69, mag: 2.4, name: "Phecda", bright: true },
      { ra: 12.257, dec: 57.03, mag: 3.3, name: "Megrez" },
      { ra: 12.900, dec: 55.96, mag: 1.8, name: "Alioth", bright: true },
      { ra: 13.399, dec: 54.93, mag: 2.1, name: "Mizar", bright: true },
      { ra: 13.792, dec: 49.31, mag: 1.86, name: "Alkaid", bright: true },
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]],
  },
  {
    id: "cassiopeia", name: "Cassiopeia", abbreviation: "Cas", isZodiac: false,
    description: "The Queen — easily recognized by its distinctive W shape.",
    mythology: "The vain queen Cassiopeia, chained to her throne in the heavens.",
    bestSeason: "Autumn",
    stars: [
      { ra: 0.675, dec: 56.54, mag: 2.2, name: "Schedar", bright: true },
      { ra: 0.153, dec: 59.15, mag: 2.3, name: "Caph", bright: true },
      { ra: 0.945, dec: 60.72, mag: 2.5, name: "Gamma Cas", bright: true },
      { ra: 1.430, dec: 60.24, mag: 2.7, bright: true },
      { ra: 1.907, dec: 63.67, mag: 3.4, bright: true },
    ],
    lines: [[1, 0], [0, 2], [2, 3], [3, 4]],
  },
  {
    id: "cygnus", name: "Cygnus", abbreviation: "Cyg", isZodiac: false,
    description: "The Swan — contains the bright star Deneb.",
    mythology: "Zeus disguised as a swan to seduce Leda, queen of Sparta.",
    bestSeason: "Summer",
    stars: [
      { ra: 20.690, dec: 45.28, mag: 1.25, name: "Deneb", bright: true },
      { ra: 20.370, dec: 40.26, mag: 2.5, name: "Sadr", bright: true },
      { ra: 19.512, dec: 27.96, mag: 2.2, name: "Albireo", bright: true },
      { ra: 20.770, dec: 33.97, mag: 2.5, name: "Gienah", bright: true },
      { ra: 19.749, dec: 45.13, mag: 2.9, bright: true },
    ],
    lines: [[0, 1], [1, 2], [1, 3], [1, 4]],
  },
  {
    id: "lyra", name: "Lyra", abbreviation: "Lyr", isZodiac: false,
    description: "The Lyre — home to Vega, one of the brightest stars visible.",
    mythology: "The lyre of Orpheus, whose music could charm all living things.",
    bestSeason: "Summer",
    stars: [
      { ra: 18.616, dec: 38.78, mag: 0.03, name: "Vega", bright: true },
      { ra: 18.982, dec: 32.69, mag: 3.2 },
      { ra: 18.746, dec: 33.36, mag: 3.5 },
      { ra: 18.834, dec: 36.90, mag: 3.3 },
      { ra: 19.143, dec: 36.06, mag: 3.5 },
    ],
    lines: [[0, 2], [0, 3], [2, 1], [3, 4], [1, 4]],
  },
  {
    id: "crux", name: "Crux", abbreviation: "Cru", isZodiac: false,
    description: "The Southern Cross — the smallest constellation, visible from the Southern Hemisphere.",
    mythology: "Used by navigators for centuries to find true south.",
    bestSeason: "Spring (Southern)",
    stars: [
      { ra: 12.443, dec: -63.10, mag: 0.77, name: "Acrux", bright: true },
      { ra: 12.795, dec: -59.69, mag: 1.25, name: "Mimosa", bright: true },
      { ra: 12.252, dec: -57.11, mag: 1.63, name: "Gacrux", bright: true },
      { ra: 12.519, dec: -57.11, mag: 2.8, bright: true },
    ],
    lines: [[0, 2], [1, 3]],
  },
];

// Generate random background stars across the celestial sphere
export function generateBackgroundStars(count: number): [number, number, number][] {
  const stars: [number, number, number][] = [];
  for (let i = 0; i < count; i++) {
    // Uniform distribution on sphere
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 48 + Math.random() * 4; // slightly varying radius
    stars.push([
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta),
    ]);
  }
  return stars;
}
