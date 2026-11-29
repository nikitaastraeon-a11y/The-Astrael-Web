import type { AuraColorDef, AuraColorId, ChakraId, VedicPlanetId } from "./types";

export const AURA_PALETTE: Record<AuraColorId, AuraColorDef> = {
  indigo: {
    id: "indigo",
    name: "Indigo",
    hex: "#514A9D",
    rgb: [81, 74, 157],
    hsl: [245, 36, 45],
    washStops: ["#514A9D", "#3B357A", "#685FBF", "#2A2559"],
    pencilTone: "#332D66",
    vedicPlanet: "Saturn / Ketu",
    archetypeKeyword: "Intuition & Inner Wisdom",
    description: "Deep perception, inner sight, meditative depth, and contemplative stillness.",
  },
  blue: {
    id: "blue",
    name: "Blue",
    hex: "#4779B8",
    rgb: [71, 121, 184],
    hsl: [213, 44, 50],
    washStops: ["#4779B8", "#345C8F", "#6297D6", "#213C60"],
    pencilTone: "#24446E",
    vedicPlanet: "Jupiter / Moon",
    archetypeKeyword: "Truth & Serenity",
    description: "Expansive calm, truthful expression, devotion, and receptive clarity.",
  },
  gold: {
    id: "gold",
    name: "Gold",
    hex: "#C9A84E",
    rgb: [201, 168, 78],
    hsl: [44, 54, 55],
    washStops: ["#C9A84E", "#A68632", "#E2C36D", "#735B1D"],
    pencilTone: "#7D621B",
    vedicPlanet: "Sun / Guru",
    archetypeKeyword: "Radiance & Mastery",
    description: "Solar vitality, spiritual sovereignty, illumination, and noble grace.",
  },
  green: {
    id: "green",
    name: "Green",
    hex: "#4D9A72",
    rgb: [77, 154, 114],
    hsl: [149, 33, 45],
    washStops: ["#4D9A72", "#387857", "#6CB58F", "#234F38"],
    pencilTone: "#22543A",
    vedicPlanet: "Mercury / Venus",
    archetypeKeyword: "Healing & Balance",
    description: "Heart resonance, organic growth, harmonious connection, and restorative vitality.",
  },
  pink: {
    id: "pink",
    name: "Pink",
    hex: "#C9829B",
    rgb: [201, 130, 155],
    hsl: [339, 41, 65],
    washStops: ["#C9829B", "#A8637D", "#E0A2B8", "#783B51"],
    pencilTone: "#7A3D53",
    vedicPlanet: "Venus",
    archetypeKeyword: "Devotion & Unconditional Love",
    description: "Subtle tenderness, creative warmth, aesthetic sensitivity, and heart-centered empathy.",
  },
  red: {
    id: "red",
    name: "Red",
    hex: "#C63B3B",
    rgb: [198, 59, 59],
    hsl: [0, 54, 50],
    washStops: ["#C63B3B", "#9E2828", "#E05A5A", "#6E1717"],
    pencilTone: "#6E1B1B",
    vedicPlanet: "Mars",
    archetypeKeyword: "Vital Force & Courage",
    description: "Primal fire, dynamic determination, grounded presence, and transformative courage.",
  },
  orange: {
    id: "orange",
    name: "Orange",
    hex: "#D98236",
    rgb: [217, 130, 54],
    hsl: [28, 68, 53],
    washStops: ["#D98236", "#B0601B", "#F09F56", "#7D400E"],
    pencilTone: "#823E0C",
    vedicPlanet: "Sun / Mars",
    archetypeKeyword: "Creative Spark & Joy",
    description: "Magnetic enthusiasm, sensual expression, spontaneous creativity, and warmth.",
  },
  yellow: {
    id: "yellow" as AuraColorId,
    name: "Yellow",
    hex: "#D8B83E",
    rgb: [216, 184, 62],
    hsl: [48, 65, 55],
    washStops: ["#D8B83E", "#B8961D", "#EBD16E", "#78600C"],
    pencilTone: "#826815",
    vedicPlanet: "Jupiter",
    archetypeKeyword: "Wisdom & Abundance",
    description: "Philosophical expansion, divine grace, higher learning, and joyful radiance.",
  },
  violet: {
    id: "violet",
    name: "Violet",
    hex: "#76539C",
    rgb: [118, 83, 156],
    hsl: [269, 31, 47],
    washStops: ["#76539C", "#59397D", "#9472B8", "#3E225C"],
    pencilTone: "#432566",
    vedicPlanet: "Rahu / Ketu",
    archetypeKeyword: "Mysticism & Transmutation",
    description: "Subtle dimensions, alchemical transformation, visionary synthesis, and cosmic connection.",
  },
  silver: {
    id: "silver",
    name: "White / Silver",
    hex: "#B8BEC8",
    rgb: [184, 190, 200],
    hsl: [218, 12, 75],
    washStops: ["#B8BEC8", "#949DAA", "#DCE1E8", "#6D7684"],
    pencilTone: "#5B6472",
    vedicPlanet: "Moon",
    archetypeKeyword: "Purity & Lunar Reflection",
    description: "Crystalline clarity, psychic receptivity, untainted aura boundary, and lunar calmness.",
  },
  "smoky-grey": {
    id: "smoky-grey",
    name: "Smoky Grey",
    hex: "#686A73",
    rgb: [104, 106, 115],
    hsl: [229, 5, 43],
    washStops: ["#686A73", "#4E5057", "#878994", "#35363B"],
    pencilTone: "#2E3036",
    vedicPlanet: "Saturn",
    archetypeKeyword: "Grounding & Protection",
    description: "Sacred boundary, deep stillness, psychic shielding, and anchored ancestral root.",
  },
};

export const VEDIC_GRAHA_COLORS: Record<
  VedicPlanetId,
  { name: string; sanskritName: string; hex: string; role: string; chakra: ChakraId; pencilTone: string }
> = {
  sun: {
    name: "Sun",
    sanskritName: "Surya",
    hex: "#C9A84E", // Radiant Gold / Amber
    role: "Soul Vitality & Sovereignty",
    chakra: "solar-plexus",
    pencilTone: "#7D621B",
  },
  moon: {
    name: "Moon",
    sanskritName: "Chandra",
    hex: "#B8BEC8", // Luminous Silver / Pearl
    role: "Subtle Mind & Lunar Receptivity",
    chakra: "crown",
    pencilTone: "#5B6472",
  },
  mars: {
    name: "Mars",
    sanskritName: "Mangala",
    hex: "#C63B3B", // Crimson Fire / Ruby Red
    role: "Courage & Primal Life Force",
    chakra: "root",
    pencilTone: "#6E1B1B",
  },
  mercury: {
    name: "Mercury",
    sanskritName: "Budha",
    hex: "#4D9A72", // Emerald Green
    role: "Intellect, Healing & Expression",
    chakra: "throat",
    pencilTone: "#22543A",
  },
  jupiter: {
    name: "Jupiter",
    sanskritName: "Guru",
    hex: "#D8B83E", // Royal Saffron / Golden Yellow
    role: "Spiritual Wisdom & Expansion",
    chakra: "crown",
    pencilTone: "#826815",
  },
  venus: {
    name: "Venus",
    sanskritName: "Shukra",
    hex: "#C9829B", // Rose Pink / Tender Coral
    role: "Unconditional Love & Creative Harmony",
    chakra: "heart",
    pencilTone: "#7A3D53",
  },
  saturn: {
    name: "Saturn",
    sanskritName: "Shani",
    hex: "#514A9D", // Deep Indigo / Cosmic Blue
    role: "Discipline, Boundaries & Ancestral Wisdom",
    chakra: "third-eye",
    pencilTone: "#332D66",
  },
  rahu: {
    name: "Rahu",
    sanskritName: "Rahu (North Node)",
    hex: "#76539C", // Electric Violet / Ultraviolet
    role: "Visionary Ambition & Astral Intuition",
    chakra: "third-eye",
    pencilTone: "#432566",
  },
  ketu: {
    name: "Ketu",
    sanskritName: "Ketu (South Node)",
    hex: "#686A73", // Smoky Ash Charcoal / Cosmic Void
    role: "Moksha Liberation & Root Transmutation",
    chakra: "root",
    pencilTone: "#2E3036",
  },
};

export const COLOR_OPTIONS: { id: AuraColorId; name: string; hex: string }[] = Object.values(
  AURA_PALETTE
).map((c) => ({
  id: c.id,
  name: c.name,
  hex: c.hex,
}));

/**
 * Converts hex to rgba string with custom alpha
 */
export function hexToRgba(hex: string, alpha: number): string {
  const c = hex.replace("#", "");
  const num = parseInt(c, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

/**
 * Blend two hex colors with a weight ratio t (0 = c1, 1 = c2)
 */
export function blendColors(c1: string, c2: string, t: number): string {
  const rgb1 = hexToRgb(c1);
  const rgb2 = hexToRgb(c2);
  const r = Math.round(rgb1[0] + (rgb2[0] - rgb1[0]) * t);
  const g = Math.round(rgb1[1] + (rgb2[1] - rgb1[1]) * t);
  const b = Math.round(rgb1[2] + (rgb2[2] - rgb1[2]) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const bigint = parseInt(clean, 16);
  return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
}
