/**
 * readings — The Astrael’s OWN daily reading engine.
 *
 * Generates each sign's reading entirely from the transit data our own Swiss
 * Ephemeris service already returns (planet, house, dignity, retrograde) plus
 * the local Panchang. No external API, no LLM gateway, no keys. Deterministic,
 * so a given sign reads the same all day and refreshes naturally at midnight.
 *
 * Voice: plain, human, honest. No empty hype, no dashes as connectors.
 */
import { type PlanetPosition } from "@/hooks/usePlanetaryPositions";
import { transitsForSign, type SignTransit, signName } from "@/lib/transits";

export interface SignReading {
  sign: string;
  general: string;
  love: string;
  career: string;
  advice: string;
  luckyNumber: number;
  luckyColor: string;
  mood: string;
  bestMatch: string;
}

// life area each house governs, phrased for prose
const HOUSE_AREA: Record<number, string> = {
  1: "how you show up and your energy",
  2: "money, self-worth and what you value",
  3: "conversations, courage and short trips",
  4: "home, family and your need for peace",
  5: "romance, creativity and play",
  6: "work, routine, health and the daily grind",
  7: "your closest one-to-one relationships",
  8: "intimacy, shared money and what is changing",
  9: "belief, study, travel and the bigger picture",
  10: "career, reputation and what people see",
  11: "friends, networks and what you gain",
  12: "rest, endings and your inner world",
};

const MOODS = ["Grounded", "Restless", "Tender", "Focused", "Open", "Guarded", "Bright", "Quiet", "Bold", "Reflective"];
const COLORS = ["Deep indigo", "Warm ochre", "Forest green", "Burnt orange", "Soft cream", "Slate blue", "Maroon", "Gold", "Charcoal", "Plum"];

const COMPAT: Record<string, string> = {
  Aries: "Leo", Leo: "Sagittarius", Sagittarius: "Aries",
  Taurus: "Virgo", Virgo: "Capricorn", Capricorn: "Taurus",
  Gemini: "Libra", Libra: "Aquarius", Aquarius: "Gemini",
  Cancer: "Scorpio", Scorpio: "Pisces", Pisces: "Cancer",
};

// small stable hash so "lucky" values stay fixed for a sign on a given day
function seed(signId: number, day: string): number {
  let h = signId * 2654435761;
  for (let i = 0; i < day.length; i++) h = (h ^ day.charCodeAt(i)) * 16777619;
  return Math.abs(h >>> 0);
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function dignityClause(t: SignTransit): string {
  switch (t.dignity.type) {
    case "exalted": return " and it is strong here, so lean into it";
    case "debilitated": return " though it feels stretched right now, so go gently";
    case "own": return " and it is at home here, dependable today";
    default: return "";
  }
}

function describe(t: SignTransit | undefined, fallback: string): string {
  if (!t) return fallback;
  const retro = t.retrograde ? ", currently retrograde, asking you to revisit rather than rush," : "";
  return `${t.planet}${retro} is moving through ${HOUSE_AREA[t.house]}${dignityClause(t)}.`;
}

export function buildReading(signId: number, planets: PlanetPosition[]): SignReading {
  const sign = signName(signId);
  const t = transitsForSign(signId, planets);
  const by: Record<string, SignTransit> = Object.fromEntries(t.map((x) => [x.planet, x]));
  const day = new Date().toISOString().split("T")[0];
  const s = seed(signId, day);

  const moon = by["Moon"], venus = by["Venus"], saturn = by["Saturn"];
  const jupiter = by["Jupiter"], sun = by["Sun"], mars = by["Mars"];

  // GENERAL — anchored on the Moon (the day's emotional weather) + the Sun
  const general = [
    `Today the Moon sits in ${moon ? HOUSE_AREA[moon.house] : "your inner world"} for ${sign}, so ${moon && moon.house <= 6 ? "your attention is pulled outward" : "you may want to turn inward"}.`,
    describe(sun, `The Sun keeps your core focus steady.`),
  ].join(" ");

  // LOVE — Venus first, Moon as backup
  const love = venus
    ? `In love, ${describe(venus, "")} ${venus.house === 7 || venus.house === 5 ? "Connection is favoured, but say what you actually mean." : "Warmth is there if you make a little room for it."}`
    : `Affection is quiet today. Let it be simple rather than forcing a big moment.`;

  // CAREER — Saturn (the work) and Jupiter (the opening)
  const careerPlanet = saturn ?? jupiter ?? mars;
  const career = careerPlanet
    ? `For work, ${describe(careerPlanet, "")} ${careerPlanet.planet === "Saturn" ? "Slow and consistent beats clever today." : "An opening is there if you put your name forward."}`
    : `Keep your head down on the practical tasks. Momentum is built quietly today.`;

  // ADVICE — flag the hardest or most retrograde placement honestly
  const retroT = t.find((x) => x.retrograde);
  const debil = t.find((x) => x.dignity.type === "debilitated");
  const advice = debil
    ? `Watch ${debil.planet} around ${HOUSE_AREA[debil.house]}. Do not force it today, it will read clearer in a few days.`
    : retroT
    ? `With ${retroT.planet} retrograde, this is a day to review and finish, not to launch.`
    : `A clean, ordinary day. Pick one thing in ${moon ? HOUSE_AREA[moon.house] : "front of you"} and actually finish it.`;

  return {
    sign,
    general: cap(general),
    love: cap(love),
    career: cap(career),
    advice: cap(advice),
    luckyNumber: (s % 9) + 1,
    luckyColor: COLORS[s % COLORS.length],
    mood: MOODS[(s >> 3) % MOODS.length],
    bestMatch: COMPAT[sign] ?? "Libra",
  };
}
