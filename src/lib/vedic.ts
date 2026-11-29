/**
 * vedic — dignity, aspects (drishti) and plain-English meaning helpers.
 * Used by the interactive Kundli explorer.
 */

export const SIGN_NAMES = ["", "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];

export const PLANET_ORDER = [
  "Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu",
];

// Exaltation sign per planet (sign_id 1..12). Debilitation is the opposite sign.
const EXALT: Record<string, number> = {
  Sun: 1, Moon: 2, Mars: 10, Mercury: 6, Jupiter: 4,
  Venus: 12, Saturn: 7, Rahu: 2, Ketu: 8,
};
// Own signs (rulership).
const OWN: Record<string, number[]> = {
  Sun: [5], Moon: [4], Mars: [1, 8], Mercury: [3, 6], Jupiter: [9, 12],
  Venus: [2, 7], Saturn: [10, 11], Rahu: [], Ketu: [],
};

export type DignityType = "exalted" | "debilitated" | "own" | "neutral";
export interface Dignity {
  type: DignityType;
  label: string;
  mark: string; // compact glyph for badges
}

export const dignityOf = (planet: string, signId: number): Dignity => {
  if (EXALT[planet] === signId) return { type: "exalted", label: "Exalted", mark: "▲" };
  const deb = ((EXALT[planet] + 5) % 12) + 1; // opposite sign
  if (deb === signId) return { type: "debilitated", label: "Debilitated", mark: "▼" };
  if (OWN[planet]?.includes(signId)) return { type: "own", label: "Own Sign", mark: "⌂" };
  return { type: "neutral", label: "—", mark: "" };
};

// Vedic special aspects (drishti). Every planet sees the 7th from itself; Mars
// also 4 & 8, Jupiter 5 & 9, Saturn 3 & 10, the nodes 5 & 9 (Jupiter-like).
const SPECIAL: Record<string, number[]> = {
  Mars: [4, 8], Jupiter: [5, 9], Saturn: [3, 10], Rahu: [5, 9], Ketu: [5, 9],
};

/** Returns the house numbers a planet in `house` aspects (excluding its own). */
export const aspectedHouses = (planet: string, house: number): number[] => {
  const offsets = [7, ...(SPECIAL[planet] ?? [])];
  return offsets.map((o) => ((house - 1 + o - 1) % 12) + 1);
};

export const MEANING: Record<string, string> = {
  Sun: "Your core self, ego and vitality — where you're built to shine.",
  Moon: "Your emotional inner world and what makes you feel safe.",
  Mars: "Drive, courage and anger — how you chase what you want.",
  Mercury: "How you think, speak, learn and read the world.",
  Jupiter: "Faith, growth and luck — where life keeps expanding.",
  Venus: "Love, beauty and value — what you're drawn to and attract.",
  Saturn: "Discipline, fear and time — the lessons you can't skip.",
  Rahu: "Hunger and obsession — the unfamiliar you're pulled toward.",
  Ketu: "Detachment and past mastery — what you quietly let go of.",
};

/** A conjunction or a whole-sign graha drishti between two sidereal placements. */
export function grahaContact(first: { name: string; lon: number }, second: { name: string; lon: number }) {
  const signA = Math.floor(first.lon / 30) + 1;
  const signB = Math.floor(second.lon / 30) + 1;
  if (signA === signB) return "conjunction";
  const casts = (name: string, from: number, to: number) =>
    PLANET_ORDER.includes(name) && aspectedHouses(name, from).includes(to);
  return casts(first.name, signA, signB) || casts(second.name, signB, signA) ? "drishti" : null;
}
