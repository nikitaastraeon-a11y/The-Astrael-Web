import { lahiriAyanamsa } from "@/lib/birthsky/astro";

export interface ChartPoint {
  id: string;
  name: string;
  symbol: string;
  longitude: number; // 0 to 360 absolute ecliptic degree
  sign: string;
  signId: number; // 1 to 12 (1 = Aries)
  degreeInSign: number; // 0 to 30
  degreesStr: string; // e.g. "24° 04'"
  house: number; // 1 to 12
  isRetrograde?: boolean;
  isStationary?: boolean;
  category: "luminary" | "personal" | "social" | "transpersonal" | "node" | "point" | "asteroid";
  dignity?: string;
  meaning?: string;
}

export interface ChartAspect {
  id: string;
  point1: string;
  point2: string;
  type: "Conjunction" | "Opposition" | "Trine" | "Square" | "Sextile" | "Inconjunct";
  angle: number;
  exactAngle: number;
  orb: number;
  isApplying?: boolean;
  nature: "harmonious" | "dynamic" | "neutral";
  pattern?: "cradle" | "grand_trine" | "t_square" | "stellium";
}

export interface ChartHouseCusp {
  houseNum: number;
  longitude: number;
  sign: string;
  signId: number;
  degreeInSign: number;
  label: string;
  isAngle?: boolean;
  angleName?: "ASC" | "MC" | "DSC" | "IC";
}

export interface BeautifulChartData {
  title: string;
  event: string;
  dateStr: string;
  timeStr: string;
  location: string;
  coordinates: string;
  system: string;
  zodiac: string;
  houseSystem: string;
  ascendant: number;
  mc: number;
  dsc: number;
  ic: number;
  houses: ChartHouseCusp[];
  points: ChartPoint[];
  aspects: ChartAspect[];
  elementSummary: { fire: number; earth: number; air: number; water: number };
  modalitySummary: { cardinal: number; fixed: number; mutable: number };
}

// Zodiac definitions
export const ZODIAC_SIGNS_DATA = [
  { id: 1, name: "Aries", symbol: "♈", element: "fire", modality: "cardinal", startDeg: 0, ruler: "Mars" },
  { id: 2, name: "Taurus", symbol: "♉", element: "earth", modality: "fixed", startDeg: 30, ruler: "Venus" },
  { id: 3, name: "Gemini", symbol: "♊", element: "air", modality: "mutable", startDeg: 60, ruler: "Mercury" },
  { id: 4, name: "Cancer", symbol: "♋", element: "water", modality: "cardinal", startDeg: 90, ruler: "Moon" },
  { id: 5, name: "Leo", symbol: "♌", element: "fire", modality: "fixed", startDeg: 120, ruler: "Sun" },
  { id: 6, name: "Virgo", symbol: "♍", element: "earth", modality: "mutable", startDeg: 150, ruler: "Mercury" },
  { id: 7, name: "Libra", symbol: "♎", element: "air", modality: "cardinal", startDeg: 180, ruler: "Venus" },
  { id: 8, name: "Scorpio", symbol: "♏", element: "water", modality: "fixed", startDeg: 210, ruler: "Mars/Pluto" },
  { id: 9, name: "Sagittarius", symbol: "♐", element: "fire", modality: "mutable", startDeg: 240, ruler: "Jupiter" },
  { id: 10, name: "Capricorn", symbol: "♑", element: "earth", modality: "cardinal", startDeg: 270, ruler: "Saturn" },
  { id: 11, name: "Aquarius", symbol: "♒", element: "air", modality: "fixed", startDeg: 300, ruler: "Saturn/Uranus" },
  { id: 12, name: "Pisces", symbol: "♓", element: "water", modality: "mutable", startDeg: 330, ruler: "Jupiter/Neptune" },
];

export function formatDegreeMinutes(deg: number): string {
  const d = Math.floor(deg);
  const m = Math.round((deg - d) * 60);
  return `${d.toString().padStart(2, "0")}°${m.toString().padStart(2, "0")}'`;
}

// The exact transit chart from the user's uploaded image
const TROPICAL_SAMPLE: BeautifulChartData = {
  title: "Transits",
  event: "Event Sky",
  dateStr: "14 Apr 2025, Mon",
  timeStr: "10:53:55 am AEST",
  location: "Sydney, Australia",
  coordinates: "33°52'S, 151°12'E",
  system: "Geocentric",
  zodiac: "Tropical",
  houseSystem: "Placidus",
  ascendant: 81.25, // 21° Gemini 15'
  mc: 337.78,       // 07° Pisces 47'
  dsc: 261.25,      // 21° Sagittarius 15'
  ic: 157.78,       // 07° Virgo 47'
  houses: [
    { houseNum: 1, longitude: 81.25, sign: "Gemini", signId: 3, degreeInSign: 21.25, label: "ASC", isAngle: true, angleName: "ASC" },
    { houseNum: 2, longitude: 115.18, sign: "Cancer", signId: 4, degreeInSign: 25.18, label: "II" },
    { houseNum: 3, longitude: 122.82, sign: "Leo", signId: 5, degreeInSign: 2.82, label: "III" },
    { houseNum: 4, longitude: 157.78, sign: "Virgo", signId: 6, degreeInSign: 7.78, label: "IC", isAngle: true, angleName: "IC" },
    { houseNum: 5, longitude: 186.35, sign: "Libra", signId: 7, degreeInSign: 6.35, label: "V" },
    { houseNum: 6, longitude: 239.85, sign: "Scorpio", signId: 8, degreeInSign: 29.85, label: "VI" },
    { houseNum: 7, longitude: 261.25, sign: "Sagittarius", signId: 9, degreeInSign: 21.25, label: "DSC", isAngle: true, angleName: "DSC" },
    { houseNum: 8, longitude: 295.18, sign: "Capricorn", signId: 10, degreeInSign: 25.18, label: "VIII" },
    { houseNum: 9, longitude: 302.82, sign: "Aquarius", signId: 11, degreeInSign: 2.82, label: "IX" },
    { houseNum: 10, longitude: 337.78, sign: "Pisces", signId: 12, degreeInSign: 7.78, label: "MC", isAngle: true, angleName: "MC" },
    { houseNum: 11, longitude: 6.35, sign: "Aries", signId: 1, degreeInSign: 6.35, label: "XI" },
    { houseNum: 12, longitude: 59.85, sign: "Taurus", signId: 2, degreeInSign: 29.85, label: "XII" },
  ],
  points: [
    {
      id: "sun",
      name: "Sun",
      symbol: "☉",
      longitude: 24.067,
      sign: "Aries",
      signId: 1,
      degreeInSign: 24.067,
      degreesStr: "24° 04'",
      house: 11,
      category: "luminary",
      dignity: "Exalted in Aries",
      meaning: "Core vitality, sovereign self, divine solar purpose",
    },
    {
      id: "chiron",
      name: "Chiron",
      symbol: "⚷",
      longitude: 23.333,
      sign: "Aries",
      signId: 1,
      degreeInSign: 23.333,
      degreesStr: "23° 20'",
      house: 11,
      category: "asteroid",
      dignity: "Wounded Healer",
      meaning: "Primal initiation, turning deep existential vulnerability into mastery",
    },
    {
      id: "neptune",
      name: "Neptune",
      symbol: "♆",
      longitude: 0.517,
      sign: "Aries",
      signId: 1,
      degreeInSign: 0.517,
      degreesStr: "00° 31'",
      house: 10,
      category: "transpersonal",
      dignity: "World Point (0° Aries Ingress)",
      meaning: "Collective spiritual awakening, visionary dissolution of old illusions",
    },
    {
      id: "mercury",
      name: "Mercury",
      symbol: "☿",
      longitude: 358.633,
      sign: "Pisces",
      signId: 12,
      degreeInSign: 28.633,
      degreesStr: "28° 38'",
      house: 10,
      isRetrograde: true,
      category: "personal",
      dignity: "Detriment & Fall · Retrograde",
      meaning: "Intuitive channel, poetic thought, reviewing subconscious scripts",
    },
    {
      id: "north_node",
      name: "North Node",
      symbol: "☊",
      longitude: 357.267,
      sign: "Pisces",
      signId: 12,
      degreeInSign: 27.267,
      degreesStr: "27° 16'",
      house: 10,
      isRetrograde: true,
      category: "node",
      dignity: "Karmic Destiny (Rahu)",
      meaning: "The evolutionary pull toward surrender, mystic devotion, and boundless empathy",
    },
    {
      id: "saturn",
      name: "Saturn",
      symbol: "♄",
      longitude: 356.000,
      sign: "Pisces",
      signId: 12,
      degreeInSign: 26.000,
      degreesStr: "26° 00'",
      house: 10,
      category: "social",
      dignity: "Spiritual Architect",
      meaning: "Anchoring dreams into tangible structure, mastering boundaries of compassion",
    },
    {
      id: "venus",
      name: "Venus",
      symbol: "♀",
      longitude: 354.633,
      sign: "Pisces",
      signId: 12,
      degreeInSign: 24.633,
      degreesStr: "24° 38'",
      house: 10,
      isStationary: true,
      isRetrograde: true,
      category: "personal",
      dignity: "Exalted in Pisces ⭐ (Station)",
      meaning: "Supreme divine love, sublime aesthetic grace, transcendent devotion",
    },
    {
      id: "uranus",
      name: "Uranus",
      symbol: "♅",
      longitude: 55.383,
      sign: "Taurus",
      signId: 2,
      degreeInSign: 25.383,
      degreesStr: "25° 23'",
      house: 11,
      category: "transpersonal",
      dignity: "Fall in Taurus",
      meaning: "Revolutionary awakenings in material value, food, body, and earth sovereignty",
    },
    {
      id: "jupiter",
      name: "Jupiter",
      symbol: "♃",
      longitude: 78.150,
      sign: "Gemini",
      signId: 3,
      degreeInSign: 18.150,
      degreesStr: "18° 09'",
      house: 12,
      category: "social",
      dignity: "Detriment in Gemini (on ASC)",
      meaning: "Multiplying connections, philosophical discourse, expansive intellectual horizon",
    },
    {
      id: "mars",
      name: "Mars",
      symbol: "♂",
      longitude: 118.317,
      sign: "Cancer",
      signId: 4,
      degreeInSign: 28.317,
      degreesStr: "28° 19'",
      house: 2,
      category: "personal",
      dignity: "Fall in Cancer",
      meaning: "Fierce protective instincts, emotional courage, defending the sanctuary",
    },
    {
      id: "south_node",
      name: "South Node",
      symbol: "☋",
      longitude: 177.267,
      sign: "Virgo",
      signId: 6,
      degreeInSign: 27.267,
      degreesStr: "27° 16'",
      house: 4,
      isRetrograde: true,
      category: "node",
      dignity: "Karmic Past (Ketu)",
      meaning: "Releasing over-analysis, hyper-criticism, and neurotic need for control",
    },
    {
      id: "moon",
      name: "Moon",
      symbol: "☽",
      longitude: 215.067,
      sign: "Scorpio",
      signId: 8,
      degreeInSign: 5.067,
      degreesStr: "05° 04'",
      house: 5,
      category: "luminary",
      dignity: "Fall in Scorpio",
      meaning: "Deep psychic tides, emotional alchemy, piercing regenerative power",
    },
    {
      id: "lilith",
      name: "Black Moon Lilith",
      symbol: "⚸",
      longitude: 235.633,
      sign: "Scorpio",
      signId: 8,
      degreeInSign: 25.633,
      degreesStr: "25° 38'",
      house: 5,
      category: "point",
      dignity: "Wild Instinct",
      meaning: "Raw untamed shadow, refusal to submit, primordial creative sovereignty",
    },
    {
      id: "part_of_fortune",
      name: "Part of Fortune",
      symbol: "⊗",
      longitude: 272.333,
      sign: "Capricorn",
      signId: 10,
      degreeInSign: 2.333,
      degreesStr: "02° 20'",
      house: 7,
      category: "point",
      dignity: "Lot of Harmony",
      meaning: "Tangible prosperity gained through steadfast devotion and integrity",
    },
    {
      id: "pluto",
      name: "Pluto",
      symbol: "♇",
      longitude: 303.717,
      sign: "Aquarius",
      signId: 11,
      degreeInSign: 3.717,
      degreesStr: "03° 43'",
      house: 8,
      category: "transpersonal",
      dignity: "Generational Powerhouse",
      meaning: "Underworld metamorphosis, decentralized power, revolutionary rebirth",
    },
    {
      id: "vertex",
      name: "Vertex",
      symbol: "Vx",
      longitude: 305.467,
      sign: "Aquarius",
      signId: 11,
      degreeInSign: 5.467,
      degreesStr: "05° 28'",
      house: 8,
      category: "point",
      dignity: "Fated Crossroads",
      meaning: "Synchronistic encounters, destiny-defining connections and collective shifts",
    },
  ],
  aspects: [
    // ── Stellium Conjunctions ──
    {
      id: "asp-sun-chiron",
      point1: "Sun",
      point2: "Chiron",
      type: "Conjunction",
      angle: 0.73,
      exactAngle: 0,
      orb: 0.73,
      nature: "harmonious",
      pattern: "stellium",
    },
    {
      id: "asp-ven-sat",
      point1: "Venus",
      point2: "Saturn",
      type: "Conjunction",
      angle: 1.37,
      exactAngle: 0,
      orb: 1.37,
      nature: "harmonious",
      pattern: "stellium",
    },
    {
      id: "asp-sat-nn",
      point1: "Saturn",
      point2: "North Node",
      type: "Conjunction",
      angle: 1.27,
      exactAngle: 0,
      orb: 1.27,
      nature: "harmonious",
      pattern: "stellium",
    },
    {
      id: "asp-nn-mer",
      point1: "North Node",
      point2: "Mercury",
      type: "Conjunction",
      angle: 1.37,
      exactAngle: 0,
      orb: 1.37,
      nature: "harmonious",
      pattern: "stellium",
    },
    {
      id: "asp-mer-nep",
      point1: "Mercury",
      point2: "Neptune",
      type: "Conjunction",
      angle: 1.88,
      exactAngle: 0,
      orb: 1.88,
      nature: "harmonious",
      pattern: "stellium",
    },
    {
      id: "asp-plu-vx",
      point1: "Pluto",
      point2: "Vertex",
      type: "Conjunction",
      angle: 1.75,
      exactAngle: 0,
      orb: 1.75,
      nature: "harmonious",
    },

    // ── Grand Water Trines & Harmonious Flows ──
    {
      id: "asp-mar-mer",
      point1: "Mars",
      point2: "Mercury",
      type: "Trine",
      angle: 119.68,
      exactAngle: 120,
      orb: 0.32,
      nature: "harmonious",
      pattern: "grand_trine",
    },
    {
      id: "asp-mar-nn",
      point1: "Mars",
      point2: "North Node",
      type: "Trine",
      angle: 121.05,
      exactAngle: 120,
      orb: 1.05,
      nature: "harmonious",
      pattern: "grand_trine",
    },
    {
      id: "asp-mar-sat",
      point1: "Mars",
      point2: "Saturn",
      type: "Trine",
      angle: 122.32,
      exactAngle: 120,
      orb: 2.32,
      nature: "harmonious",
      pattern: "grand_trine",
    },
    {
      id: "asp-mar-ven",
      point1: "Mars",
      point2: "Venus",
      type: "Trine",
      angle: 123.68,
      exactAngle: 120,
      orb: 3.68,
      nature: "harmonious",
      pattern: "grand_trine",
    },

    // ── Sextiles & The Cosmic Cradle ──
    {
      id: "asp-ura-sat",
      point1: "Uranus",
      point2: "Saturn",
      type: "Sextile",
      angle: 59.38,
      exactAngle: 60,
      orb: 0.62,
      nature: "harmonious",
      pattern: "cradle",
    },
    {
      id: "asp-ura-ven",
      point1: "Uranus",
      point2: "Venus",
      type: "Sextile",
      angle: 60.75,
      exactAngle: 60,
      orb: 0.75,
      nature: "harmonious",
      pattern: "cradle",
    },
    {
      id: "asp-ura-mar",
      point1: "Uranus",
      point2: "Mars",
      type: "Sextile",
      angle: 62.93,
      exactAngle: 60,
      orb: 2.93,
      nature: "harmonious",
      pattern: "cradle",
    },
    {
      id: "asp-jup-sun",
      point1: "Jupiter",
      point2: "Sun",
      type: "Sextile",
      angle: 54.08,
      exactAngle: 60,
      orb: 5.92,
      nature: "harmonious",
    },
    {
      id: "asp-jup-chi",
      point1: "Jupiter",
      point2: "Chiron",
      type: "Sextile",
      angle: 54.82,
      exactAngle: 60,
      orb: 5.18,
      nature: "harmonious",
    },

    // ── Dynamic Tension (Squares & Oppositions) ──
    {
      id: "asp-moo-plu",
      point1: "Moon",
      point2: "Pluto",
      type: "Square",
      angle: 88.65,
      exactAngle: 90,
      orb: 1.35,
      nature: "dynamic",
      pattern: "t_square",
    },
    {
      id: "asp-moo-vx",
      point1: "Moon",
      point2: "Vertex",
      type: "Square",
      angle: 90.40,
      exactAngle: 90,
      orb: 0.40,
      nature: "dynamic",
    },
    {
      id: "asp-sun-mar",
      point1: "Sun",
      point2: "Mars",
      type: "Square",
      angle: 94.25,
      exactAngle: 90,
      orb: 4.25,
      nature: "dynamic",
    },
    {
      id: "asp-chi-mar",
      point1: "Chiron",
      point2: "Mars",
      type: "Square",
      angle: 94.98,
      exactAngle: 90,
      orb: 4.98,
      nature: "dynamic",
    },
    {
      id: "asp-ven-sn",
      point1: "Venus",
      point2: "South Node",
      type: "Opposition",
      angle: 177.37,
      exactAngle: 180,
      orb: 2.63,
      nature: "dynamic",
    },
    {
      id: "asp-sat-sn",
      point1: "Saturn",
      point2: "South Node",
      type: "Opposition",
      angle: 178.73,
      exactAngle: 180,
      orb: 1.27,
      nature: "dynamic",
    },
    {
      id: "asp-nn-sn",
      point1: "North Node",
      point2: "South Node",
      type: "Opposition",
      angle: 180.00,
      exactAngle: 180,
      orb: 0.00,
      nature: "dynamic",
    },
    {
      id: "asp-mer-sn",
      point1: "Mercury",
      point2: "South Node",
      type: "Opposition",
      angle: 178.63,
      exactAngle: 180,
      orb: 1.37,
      nature: "dynamic",
    },
  ],
  elementSummary: {
    fire: 3,  // Sun, Chiron, Neptune
    earth: 2, // Uranus, South Node (plus PoF)
    air: 4,   // Jupiter, Pluto, Vertex, Ascendant
    water: 7, // Mercury, Venus, Saturn, North Node, Mars, Moon, Lilith
  },
  modalitySummary: {
    cardinal: 5, // Sun, Chiron, Neptune, Mars, Libra/Cancer
    fixed: 4,    // Moon, Lilith, Uranus, Pluto
    mutable: 7,  // Venus, Saturn, Node, Mercury, South Node, Jupiter, Gemini
  },
};

// The Astrael is Vedic only: the sample was recorded in tropical longitudes,
// so shift every point and cusp into the sidereal zodiac (Lahiri) for that moment.
function toSidereal(chart: BeautifulChartData, at: Date): BeautifulChartData {
  const ayan = lahiriAyanamsa(at);
  const shift = (lon: number) => (((lon - ayan) % 360) + 360) % 360;
  const signOf = (lon: number) => ZODIAC_SIGNS_DATA[Math.floor(lon / 30)];
  const points = chart.points.map((pt) => {
    const longitude = shift(pt.longitude);
    const sign = signOf(longitude);
    const degreeInSign = longitude % 30;
    return { ...pt, longitude, sign: sign.name, signId: sign.id, degreeInSign, degreesStr: formatDegreeMinutes(degreeInSign),
      dignity: pt.dignity && pt.dignity.includes(sign.name) ? pt.dignity : undefined };
  });
  const tally = <K extends string>(key: "element" | "modality", keys: K[]) =>
    Object.fromEntries(keys.map((k) => [k, points.filter((pt) => signOf(pt.longitude)[key] === k).length])) as Record<K, number>;
  return {
    ...chart,
    zodiac: "Sidereal (Lahiri)",
    ascendant: shift(chart.ascendant), mc: shift(chart.mc), dsc: shift(chart.dsc), ic: shift(chart.ic),
    houses: chart.houses.map((h) => {
      const longitude = shift(h.longitude);
      const sign = signOf(longitude);
      return { ...h, longitude, sign: sign.name, signId: sign.id, degreeInSign: longitude % 30 };
    }),
    points,
    elementSummary: tally("element", ["fire", "earth", "air", "water"]),
    modalitySummary: tally("modality", ["cardinal", "fixed", "mutable"]),
  };
}

export const USER_TRANSIT_CHART_DATA = toSidereal(TROPICAL_SAMPLE, new Date("2025-04-14T00:53:55Z"));
