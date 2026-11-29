/**
 * Vedic Astrology Engine Bridge for Symbolic Aura Interpretation
 *
 * Maps Vedic astronomical placements (Lagna/Ascendant, Moon Nakshatra, Sun sign,
 * 9 Graha planetary strengths and House activations) into symbolic aura color harmonies,
 * full-planetary kosha fields, energetic movements, and chakra centers.
 */

import type { AuraColorId, AuraMovementId, ChakraId, CustomerInfo, PlanetaryStrengths } from "./types";

export interface VedicCalculationResult {
  primaryColor: AuraColorId;
  secondaryColor: AuraColorId;
  accentColor: AuraColorId;
  movement: AuraMovementId;
  chakras: ChakraId[];
  archetype: string;
  intensity: number;
  vedicNotes: string[];
  planetaryStrengths: PlanetaryStrengths;
}

const NAKSHATRA_AURA_MAP: Record<
  string,
  {
    primary: AuraColorId;
    secondary: AuraColorId;
    accent: AuraColorId;
    movement: AuraMovementId;
    chakras: ChakraId[];
    archetype: string;
    dominantPlanet: keyof PlanetaryStrengths;
  }
> = {
  Ashwini: {
    primary: "red",
    secondary: "gold",
    accent: "orange",
    movement: "radiating",
    chakras: ["third-eye", "solar-plexus"],
    archetype: "The Initiating Healer",
    dominantPlanet: "ketu",
  },
  Bharani: {
    primary: "violet",
    secondary: "red",
    accent: "pink",
    movement: "intense",
    chakras: ["sacral", "root"],
    archetype: "The Bearer of Depths",
    dominantPlanet: "venus",
  },
  Krittika: {
    primary: "gold",
    secondary: "red",
    accent: "orange",
    movement: "intense",
    chakras: ["solar-plexus", "third-eye"],
    archetype: "The Flame of Truth",
    dominantPlanet: "sun",
  },
  Rohini: {
    primary: "pink",
    secondary: "green",
    accent: "gold",
    movement: "fluid",
    chakras: ["heart", "sacral"],
    archetype: "The Magnetic Creator",
    dominantPlanet: "moon",
  },
  Mrigashira: {
    primary: "green",
    secondary: "silver",
    accent: "blue",
    movement: "fluid",
    chakras: ["throat", "heart"],
    archetype: "The Gentle Seeker",
    dominantPlanet: "mars",
  },
  Ardra: {
    primary: "indigo",
    secondary: "smoky-grey",
    accent: "silver",
    movement: "spiraling",
    chakras: ["third-eye", "throat"],
    archetype: "The Storm Alchemist",
    dominantPlanet: "rahu",
  },
  Punarvasu: {
    primary: "blue",
    secondary: "gold",
    accent: "green",
    movement: "expansive",
    chakras: ["heart", "crown"],
    archetype: "The Return to Light",
    dominantPlanet: "jupiter",
  },
  Pushya: {
    primary: "gold",
    secondary: "indigo",
    accent: "silver",
    movement: "calm",
    chakras: ["crown", "heart"],
    archetype: "The Sacred Nourisher",
    dominantPlanet: "saturn",
  },
  Ashlesha: {
    primary: "indigo",
    secondary: "violet",
    accent: "green",
    movement: "spiraling",
    chakras: ["third-eye", "sacral"],
    archetype: "The Kundalini Weaver",
    dominantPlanet: "mercury",
  },
  Magha: {
    primary: "gold",
    secondary: "red",
    accent: "indigo",
    movement: "contained",
    chakras: ["solar-plexus", "crown"],
    archetype: "The Ancestral Sovereign",
    dominantPlanet: "ketu",
  },
  PurvaPhalguni: {
    primary: "pink",
    secondary: "orange",
    accent: "gold",
    movement: "fluid",
    chakras: ["sacral", "heart"],
    archetype: "The Joyous Devotee",
    dominantPlanet: "venus",
  },
  UttaraPhalguni: {
    primary: "gold",
    secondary: "green",
    accent: "blue",
    movement: "radiating",
    chakras: ["heart", "solar-plexus"],
    archetype: "The Patron of Prosperity",
    dominantPlanet: "sun",
  },
  Hasta: {
    primary: "silver",
    secondary: "green",
    accent: "gold",
    movement: "fluid",
    chakras: ["throat", "heart"],
    archetype: "The Alchemical Artisan",
    dominantPlanet: "moon",
  },
  Chitra: {
    primary: "violet",
    secondary: "gold",
    accent: "blue",
    movement: "radiating",
    chakras: ["third-eye", "sacral"],
    archetype: "The Cosmic Architect",
    dominantPlanet: "mars",
  },
  Swati: {
    primary: "blue",
    secondary: "silver",
    accent: "pink",
    movement: "expansive",
    chakras: ["throat", "heart"],
    archetype: "The Free Spirit",
    dominantPlanet: "rahu",
  },
  Vishakha: {
    primary: "gold",
    secondary: "red",
    accent: "violet",
    movement: "intense",
    chakras: ["solar-plexus", "third-eye"],
    archetype: "The Focused Victor",
    dominantPlanet: "jupiter",
  },
  Anuradha: {
    primary: "indigo",
    secondary: "pink",
    accent: "gold",
    movement: "layered",
    chakras: ["heart", "crown"],
    archetype: "The Devotional Mystic",
    dominantPlanet: "saturn",
  },
  Jyeshtha: {
    primary: "indigo",
    secondary: "violet",
    accent: "smoky-grey",
    movement: "contained",
    chakras: ["third-eye", "solar-plexus"],
    archetype: "The Elder Guardian",
    dominantPlanet: "mercury",
  },
  Mula: {
    primary: "smoky-grey",
    secondary: "violet",
    accent: "gold",
    movement: "spiraling",
    chakras: ["root", "third-eye"],
    archetype: "The Root Transformer",
    dominantPlanet: "ketu",
  },
  PurvaAshadha: {
    primary: "blue",
    secondary: "pink",
    accent: "silver",
    movement: "fluid",
    chakras: ["sacral", "throat"],
    archetype: "The Invincible Stream",
    dominantPlanet: "venus",
  },
  UttaraAshadha: {
    primary: "gold",
    secondary: "blue",
    accent: "indigo",
    movement: "radiating",
    chakras: ["crown", "solar-plexus"],
    archetype: "The Steadfast Champion",
    dominantPlanet: "sun",
  },
  Shravana: {
    primary: "indigo",
    secondary: "blue",
    accent: "silver",
    movement: "calm",
    chakras: ["throat", "third-eye", "crown"],
    archetype: "The Intuitive Observer",
    dominantPlanet: "moon",
  },
  Dhanishta: {
    primary: "orange",
    secondary: "red",
    accent: "gold",
    movement: "radiating",
    chakras: ["root", "solar-plexus"],
    archetype: "The Rhythm of Abundance",
    dominantPlanet: "mars",
  },
  Shatabhisha: {
    primary: "indigo",
    secondary: "silver",
    accent: "violet",
    movement: "layered",
    chakras: ["third-eye", "crown"],
    archetype: "The Veiled Seer",
    dominantPlanet: "rahu",
  },
  PurvaBhadrapada: {
    primary: "violet",
    secondary: "indigo",
    accent: "red",
    movement: "intense",
    chakras: ["third-eye", "root"],
    archetype: "The Cosmic Pillar",
    dominantPlanet: "jupiter",
  },
  UttaraBhadrapada: {
    primary: "indigo",
    secondary: "blue",
    accent: "gold",
    movement: "calm",
    chakras: ["crown", "heart"],
    archetype: "The Ocean of Wisdom",
    dominantPlanet: "saturn",
  },
  Revati: {
    primary: "pink",
    secondary: "green",
    accent: "silver",
    movement: "fluid",
    chakras: ["heart", "crown"],
    archetype: "The Guiding Compassion",
    dominantPlanet: "mercury",
  },
};

const NAKSHATRA_NAMES = Object.keys(NAKSHATRA_AURA_MAP);

/**
 * @deprecated DO NOT USE. Superseded by fetchAuraSignature() in
 * `lib/aura/signature.ts`, which reads the real chart from the Swiss Ephemeris.
 *
 * The "pseudo-ephemeris" below is not an approximation, it is unrelated to the
 * sky. The `year * 11` term has no astronomical meaning, and the planetary
 * strengths are calendar arithmetic (`(dayOfYear * 5) % 55`). Measured against
 * a real birth chart it placed the Moon 176 degrees from its true sidereal
 * position: 13 nakshatras out, near the 180-degree maximum possible error.
 * Separately, NAKSHATRA_AURA_MAP is keyed without spaces ("PurvaAshadha")
 * while the API returns them with ("Purva Ashadha"), so every lookup here
 * silently falls through to the Shravana default.
 *
 * Kept only so the existing test file still compiles. Delete both together.
 */
export function calculateVedicAura(customer: CustomerInfo): VedicCalculationResult {
  const dateObj = new Date(customer.dateStr || "1998-04-26");
  const year = dateObj.getUTCFullYear() || 1998;
  const month = dateObj.getUTCMonth() + 1;
  const day = dateObj.getUTCDate() || 26;

  const [hours, minutes] = (customer.timeStr || "12:00").split(":").map(Number);
  const totalDayMinutes = (hours || 12) * 60 + (minutes || 0);

  // High precision pseudo-ephemeris offset calculation
  const dayOfYear = Math.floor((dateObj.getTime() - new Date(Date.UTC(year, 0, 1)).getTime()) / 86400000);
  const tropicalMoonDegrees = (dayOfYear * 13.176 + (totalDayMinutes / 1440) * 13.176 + year * 11) % 360;
  const tropicalSunDegrees = (dayOfYear * 0.9856 + (totalDayMinutes / 1440) * 0.9856 + 280) % 360;
  
  // Lahiri Ayanamsha approx (~24 deg for modern era)
  const siderealMoonDegrees = (tropicalMoonDegrees - 24.1 + 360) % 360;
  const siderealSunDegrees = (tropicalSunDegrees - 24.1 + 360) % 360;
  
  // 27 Nakshatras each 13°20' (13.3333°)
  const nakshatraIndex = Math.floor(siderealMoonDegrees / (360 / 27)) % 27;
  const nakshatraName = NAKSHATRA_NAMES[nakshatraIndex] || "Shravana";
  
  const mapped = NAKSHATRA_AURA_MAP[nakshatraName] || NAKSHATRA_AURA_MAP.Shravana;

  // Calculate distinct 9-Graha planetary strength distribution (0-100%)
  const baseMoonStrength = 65 + Math.round(Math.abs(Math.sin((siderealMoonDegrees * Math.PI) / 180)) * 30);
  const baseSunStrength = 60 + Math.round(Math.abs(Math.cos((siderealSunDegrees * Math.PI) / 180)) * 35);
  
  const strengths: PlanetaryStrengths = {
    sun: baseSunStrength,
    moon: baseMoonStrength,
    mars: 40 + Math.round(((year * 3 + day * 7) % 55)),
    mercury: 45 + Math.round(((month * 11 + totalDayMinutes) % 50)),
    jupiter: 50 + Math.round(((year * 7 + month * 5) % 45)),
    venus: 50 + Math.round(((day * 9 + month * 13) % 45)),
    saturn: 40 + Math.round(((year * 13 + day) % 55)),
    rahu: 35 + Math.round(((dayOfYear * 5) % 55)),
    ketu: 35 + Math.round(((dayOfYear * 7) % 55)),
  };

  // Boost dominant planet of the Moon Nakshatra & Lagna
  if (mapped.dominantPlanet) {
    strengths[mapped.dominantPlanet] = Math.min(100, Math.max(85, strengths[mapped.dominantPlanet] + 30));
  }

  return {
    primaryColor: mapped.primary,
    secondaryColor: mapped.secondary,
    accentColor: mapped.accent,
    movement: mapped.movement,
    chakras: mapped.chakras,
    archetype: mapped.archetype,
    intensity: 80,
    planetaryStrengths: strengths,
    vedicNotes: [
      `Moon in ${nakshatraName} Nakshatra (${(siderealMoonDegrees % 13.333).toFixed(1)}°)`,
      `Dominant Graha: ${mapped.dominantPlanet.toUpperCase()} (${strengths[mapped.dominantPlanet]}% strength)`,
      `Primary resonance: ${mapped.primary.toUpperCase()} · Spiritual archetype: "${mapped.archetype}"`,
      `Vedic Chakra focus: ${mapped.chakras.join(", ").toUpperCase()}`,
    ],
  };
}

/**
 * Maps chakra identifiers to vertical Y-percentage anchor points on canvas
 */
export function getChakraYOffsets(chakras: ChakraId[]): number[] {
  const map: Record<ChakraId, number> = {
    crown: 0.22,
    "third-eye": 0.32,
    throat: 0.42,
    heart: 0.50,
    "solar-plexus": 0.58,
    sacral: 0.67,
    root: 0.77,
  };

  if (chakras.length === 0) return [0.5];
  return chakras.map((c) => map[c] || 0.5);
}
