/**
 * transits — turns the live planetary positions (today's transits) into the
 * derived readouts the "Today in the Sky" page needs:
 *   • aspects between transiting planets (the day's "events")
 *   • retrograde + dignity flags
 *   • a per-sign reading (which house each planet currently transits for a sign)
 *
 * All inputs are the same PlanetPosition objects produced by usePlanetaryPositions
 * (which already feeds datetime.now() into the Swiss Ephemeris API). Nothing here
 * does astronomy — it only interprets positions that already came back from the API.
 */
import { type PlanetPosition } from "@/hooks/usePlanetaryPositions";
import { SIGN_NAMES, grahaContact, dignityOf, MEANING, type Dignity } from "@/lib/vedic";

export const PLANET_SYMBOLS: Record<string, string> = {
  Sun: "☉", Moon: "☽", Mars: "♂", Mercury: "☿",
  Jupiter: "♃", Venus: "♀", Saturn: "♄", Rahu: "☊", Ketu: "☋",
};

export const ZODIAC_GLYPHS = [
  "", "♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓",
];

export const NATURE_COLORS: Record<string, string> = {
  strong: "#d4af37",
  harmonious: "#4ade80",
  challenging: "#f87171",
};

function contact(a: PlanetPosition, b: PlanetPosition) {
  const kind = grahaContact({ name: a.name, lon: a.absolute_degree }, { name: b.name, lon: b.absolute_degree });
  if (!kind) return null;
  return kind === "conjunction"
    ? { aspectName: "Same sign", symbol: "☌", nature: "strong" }
    : { aspectName: "Graha drishti", symbol: "◈", nature: "harmonious" };
}

export function computeAspects(target: PlanetPosition, allPlanets: PlanetPosition[]) {
  return allPlanets.flatMap(other => {
    const aspect = target.name === other.name ? null : contact(target, other);
    return aspect ? [{ planet: other.name, ...aspect }] : [];
  });
}

/** Whole-sign conjunctions and drishti, with each pair shown once. */
export function allAspects(planets: PlanetPosition[]) {
  return planets.flatMap((first, index) => planets.slice(index + 1).flatMap(second => {
    const aspect = contact(first, second);
    return aspect ? [{ a: first.name, b: second.name, ...aspect }] : [];
  }));
}

/** Planets currently retrograde. */
export function retrogrades(planets: PlanetPosition[]): PlanetPosition[] {
  return planets.filter((p) => p.is_retrograde);
}

export interface SignTransit {
  planet: string;
  symbol: string;
  house: number;
  sign: string;
  signId: number;
  degree: number;
  retrograde: boolean;
  dignity: Dignity;
  meaning: string;
}

/**
 * For a given sign treated as the 1st house (whole-sign), where every transiting
 * planet currently sits. house = ((planetSign - ascSign) mod 12) + 1.
 */
export function transitsForSign(signId: number, planets: PlanetPosition[]): SignTransit[] {
  return planets
    .map((p) => ({
      planet: p.name,
      symbol: PLANET_SYMBOLS[p.name] || "●",
      house: ((p.sign_id - signId + 12) % 12) + 1,
      sign: p.sign,
      signId: p.sign_id,
      degree: p.degree_in_sign,
      retrograde: p.is_retrograde,
      dignity: dignityOf(p.name, p.sign_id),
      meaning: MEANING[p.name] || "",
    }))
    .sort((a, b) => a.house - b.house);
}

const HOUSE_THEME: Record<number, string> = {
  1: "self & vitality", 2: "money & speech", 3: "courage & siblings",
  4: "home & peace", 5: "love, children & creativity", 6: "work, health & rivals",
  7: "partnership", 8: "change & shared resources", 9: "luck, travel & belief",
  10: "career & status", 11: "gains & friends", 12: "rest, loss & the unseen",
};

export const houseTheme = (house: number) => HOUSE_THEME[house] ?? "";

/**
 * A one-line headline for a sign — the single most defining transit today,
 * preferring the slow/strong movers (Saturn, Jupiter, Rahu/Ketu) and tight dignity.
 */
export function signHeadline(signId: number, planets: PlanetPosition[]): string {
  const t = transitsForSign(signId, planets);
  const priority = ["Saturn", "Jupiter", "Rahu", "Ketu", "Mars", "Sun", "Venus", "Mercury", "Moon"];
  const pick =
    t.find((x) => x.dignity.type === "exalted") ||
    t.sort((a, b) => priority.indexOf(a.planet) - priority.indexOf(b.planet))[0];
  if (!pick) return "Awaiting today's sky.";
  const dig = pick.dignity.type !== "neutral" ? ` (${pick.dignity.label})` : "";
  const r = pick.retrograde ? " retrograde" : "";
  return `${pick.planet}${r}${dig} transits your ${ordinal(pick.house)} house — ${houseTheme(pick.house)}.`;
}

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export const signName = (signId: number) => SIGN_NAMES[signId];
