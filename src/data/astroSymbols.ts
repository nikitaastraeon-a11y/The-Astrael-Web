// SVG path data for astrological symbols (designed for viewBox="0 0 32 32")

export interface AstroSymbol {
  id: string;
  name: string;
  category: "zodiac" | "planet" | "moon" | "element" | "alchemy" | "celestial";
  path: string;
  description: string;
}

// Zodiac sign SVG paths
export const zodiacSymbolPaths: Record<string, string> = {
  aquarius:
    "M6 14 L10 10 L14 14 L18 10 L22 14 L26 10 M6 20 L10 16 L14 20 L18 16 L22 20 L26 16",
  pisces:
    "M10 6 C6 10 6 14 10 18 C14 22 14 26 10 26 M22 6 C26 10 26 14 22 18 C18 22 18 26 22 26 M6 16 L26 16",
  aries:
    "M10 26 L10 14 C10 8 16 6 16 12 M22 26 L22 14 C22 8 16 6 16 12",
  taurus:
    "M10 16 C10 10 16 6 16 6 C16 6 22 10 22 16 M6 12 C6 8 10 6 16 6 C22 6 26 8 26 12",
  gemini:
    "M8 6 L24 6 M8 26 L24 26 M12 6 L12 26 M20 6 L20 26",
  cancer:
    "M10 14 A4 4 0 1 1 10 14.01 M22 18 A4 4 0 1 1 22 18.01 M14 14 C18 14 22 14 22 18 M18 18 C14 18 10 18 10 14",
  leo:
    "M10 18 A4 4 0 1 1 10 18.01 M14 18 C14 10 20 8 22 12 C24 16 20 20 22 24",
  virgo:
    "M8 8 L8 22 C8 22 12 22 12 16 L12 8 C12 8 16 8 16 14 L16 22 C16 22 20 22 20 16 L20 8 M20 16 L24 20 M22 18 L26 14",
  libra:
    "M6 22 L26 22 M16 22 L16 14 C16 10 12 8 8 10 M16 14 C16 10 20 8 24 10 M6 26 L26 26",
  scorpio:
    "M8 8 L8 22 C8 22 12 22 12 16 L12 8 C12 8 16 8 16 14 L16 22 C16 22 20 22 20 16 L20 8 M20 16 L20 22 L24 18 M22 20 L26 24",
  sagittarius:
    "M6 26 L26 6 M18 6 L26 6 L26 14 M8 18 L18 18 M13 13 L13 23",
  capricorn:
    "M8 6 L8 20 C8 24 12 26 14 22 C16 18 14 14 18 14 C22 14 24 18 24 22 A4 4 0 1 1 20 22",
};

// All symbols for the symbols page
export const astroSymbols: AstroSymbol[] = [
  // Zodiac Signs
  { id: "aries", name: "Aries", category: "zodiac", path: zodiacSymbolPaths.aries, description: "The Ram — Cardinal Fire" },
  { id: "taurus", name: "Taurus", category: "zodiac", path: zodiacSymbolPaths.taurus, description: "The Bull — Fixed Earth" },
  { id: "gemini", name: "Gemini", category: "zodiac", path: zodiacSymbolPaths.gemini, description: "The Twins — Mutable Air" },
  { id: "cancer", name: "Cancer", category: "zodiac", path: zodiacSymbolPaths.cancer, description: "The Crab — Cardinal Water" },
  { id: "leo", name: "Leo", category: "zodiac", path: zodiacSymbolPaths.leo, description: "The Lion — Fixed Fire" },
  { id: "virgo", name: "Virgo", category: "zodiac", path: zodiacSymbolPaths.virgo, description: "The Maiden — Mutable Earth" },
  { id: "libra", name: "Libra", category: "zodiac", path: zodiacSymbolPaths.libra, description: "The Scales — Cardinal Air" },
  { id: "scorpio", name: "Scorpio", category: "zodiac", path: zodiacSymbolPaths.scorpio, description: "The Scorpion — Fixed Water" },
  { id: "sagittarius", name: "Sagittarius", category: "zodiac", path: zodiacSymbolPaths.sagittarius, description: "The Archer — Mutable Fire" },
  { id: "capricorn", name: "Capricorn", category: "zodiac", path: zodiacSymbolPaths.capricorn, description: "The Sea-Goat — Cardinal Earth" },
  { id: "aquarius", name: "Aquarius", category: "zodiac", path: zodiacSymbolPaths.aquarius, description: "The Water Bearer — Fixed Air" },
  { id: "pisces", name: "Pisces", category: "zodiac", path: zodiacSymbolPaths.pisces, description: "The Fish — Mutable Water" },

  // Planets
  { id: "sun", name: "Sun", category: "planet", path: "M16 8 A8 8 0 1 1 16 8.01 M16 12 A4 4 0 1 1 16 12.01", description: "Vitality, ego & self-expression" },
  { id: "moon", name: "Moon", category: "planet", path: "M18 8 A8 8 0 0 0 18 24 A10 10 0 0 1 18 8", description: "Emotions, instincts & the subconscious" },
  { id: "mercury", name: "Mercury", category: "planet", path: "M16 10 A5 5 0 1 1 16 10.01 M16 20 L16 26 M12 24 L20 24 M12 6 A4 3 0 1 1 20 6", description: "Communication, intellect & travel" },
  { id: "venus", name: "Venus", category: "planet", path: "M16 6 A6 6 0 1 1 16 6.01 M16 18 L16 28 M12 24 L20 24", description: "Love, beauty & harmony" },
  { id: "mars", name: "Mars", category: "planet", path: "M14 18 A6 6 0 1 1 14 18.01 M18 14 L26 6 M20 6 L26 6 L26 12", description: "Action, desire & aggression" },
  { id: "jupiter", name: "Jupiter", category: "planet", path: "M8 14 L24 14 M18 8 L18 26 M8 8 C12 8 14 10 14 14 C14 18 12 20 8 20", description: "Expansion, wisdom & abundance" },
  { id: "saturn", name: "Saturn", category: "planet", path: "M14 6 L14 26 M10 6 L18 6 M14 14 C20 14 22 16 22 20 C22 24 18 26 14 26", description: "Discipline, structure & karma" },
  { id: "uranus", name: "Uranus", category: "planet", path: "M16 14 A5 5 0 1 1 16 14.01 M16 9 L16 4 M12 6 L16 4 L20 6 M8 14 L6 14 M24 14 L26 14", description: "Innovation, rebellion & awakening" },
  { id: "neptune", name: "Neptune", category: "planet", path: "M16 14 L16 28 M10 28 L22 28 M8 8 L16 4 L24 8 M8 8 L8 16 M24 8 L24 16 M16 4 L16 14", description: "Dreams, intuition & spirituality" },
  { id: "pluto", name: "Pluto", category: "planet", path: "M16 16 A6 6 0 1 1 16 16.01 M16 22 L16 28 M12 26 L20 26 M12 10 A4 4 0 0 1 20 10", description: "Transformation, power & rebirth" },

  // Moon Phases
  { id: "new-moon", name: "New Moon", category: "moon", path: "M16 6 A10 10 0 1 1 16 5.99", description: "New beginnings & setting intentions" },
  { id: "waxing-moon", name: "Waxing Moon", category: "moon", path: "M16 6 A10 10 0 1 1 16 26 A6 10 0 0 0 16 6", description: "Growth, building & momentum" },
  { id: "full-moon", name: "Full Moon", category: "moon", path: "M16 6 A10 10 0 1 1 16 5.99 M16 8 A8 8 0 1 1 16 7.99", description: "Culmination, illumination & clarity" },
  { id: "waning-moon", name: "Waning Moon", category: "moon", path: "M16 6 A10 10 0 1 1 16 26 A6 10 0 0 1 16 6", description: "Release, reflection & surrender" },

  // Four Elements
  { id: "fire", name: "Fire", category: "element", path: "M16 6 L24 24 L8 24 Z", description: "Passion, energy & transformation" },
  { id: "water", name: "Water", category: "element", path: "M16 26 L24 8 L8 8 Z", description: "Emotion, intuition & fluidity" },
  { id: "air", name: "Air", category: "element", path: "M16 6 L24 24 L8 24 Z M11 18 L21 18", description: "Intellect, communication & freedom" },
  { id: "earth", name: "Earth", category: "element", path: "M16 26 L24 8 L8 8 Z M11 14 L21 14", description: "Stability, material & grounding" },

  // Alchemy & Celestial
  { id: "life", name: "Life", category: "alchemy", path: "M16 26 C16 26 8 18 8 14 C8 8 12 6 16 10 C20 6 24 8 24 14 C24 18 16 26 16 26", description: "The force of creation & vitality" },
  { id: "terra", name: "Terra", category: "alchemy", path: "M16 6 A10 10 0 1 1 16 5.99 M16 10 L16 22 M10 16 L22 16", description: "The physical world & matter" },
  { id: "death", name: "Death", category: "alchemy", path: "M16 6 A10 10 0 1 1 16 26 M16 26 C16 20 12 18 12 18", description: "Transition, endings & renewal" },
  { id: "star", name: "Star", category: "celestial", path: "M16 4 L18 12 L26 12 L20 18 L22 26 L16 22 L10 26 L12 18 L6 12 L14 12 Z", description: "Hope, guidance & cosmic connection" },
  { id: "comet", name: "Comet", category: "celestial", path: "M10 10 A4 4 0 1 1 10 10.01 M14 10 L28 4 M14 12 L26 8 M12 14 L24 12 M14 14 L26 16", description: "Change, omens & fleeting energy" },
];
