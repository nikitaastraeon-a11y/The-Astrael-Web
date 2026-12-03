import { skyBodies } from "@/lib/birthsky/astro";
import type { HumanDesignChartData } from "@/components/humandesign/humanDesignData";

/**
 * Human Design calculated in the browser from the site's own ephemeris (lib/birthsky/astro.ts).
 * Personality = the birth moment; Design = the moment the Sun stood 88° earlier (about 88 days before).
 * Each of 13 bodies lands in one of 64 gates (5.625° each, gate 41 starting at 302° tropical) and one
 * of six lines. Gates that complete a channel define both of its centres; type, authority, profile
 * and definition follow from those. The ephemeris is good to a fraction of a degree, so gates are
 * reliable and a body sitting on a line boundary can, rarely, read one line off.
 */

/** The Rave mandala: gates in zodiac order, starting at 302° (2° Aquarius). */
const WHEEL = [41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3, 27, 24, 2, 23, 8, 20, 16, 35, 45, 12, 15, 52, 39, 53, 62, 56, 31, 33, 7, 4, 29, 59, 40, 64, 47, 6, 46, 18, 48, 57, 32, 50, 28, 44, 1, 43, 14, 34, 9, 5, 26, 11, 10, 58, 38, 54, 61, 60];
const WHEEL_START = 302;
const GATE_ARC = 360 / 64;

/** Centre of every gate, using the names the bodygraph uses. */
export const GATE_CENTER: Record<number, string> = {};
const CENTER_GATES: Record<string, number[]> = {
  Head: [64, 61, 63],
  Ajna: [47, 24, 4, 17, 43, 11],
  Throat: [62, 23, 56, 35, 12, 45, 33, 8, 31, 20, 16],
  "G-Center": [7, 1, 13, 10, 25, 15, 46, 2],
  Heart: [21, 40, 26, 51],
  Spleen: [48, 57, 44, 50, 32, 28, 18],
  "Solar Plexus": [36, 22, 37, 6, 49, 55, 30],
  Sacral: [5, 14, 29, 59, 9, 3, 42, 27, 34],
  Root: [53, 60, 52, 19, 39, 41, 58, 38, 54],
};
for (const [center, gates] of Object.entries(CENTER_GATES)) for (const g of gates) GATE_CENTER[g] = center;
export const CENTERS = Object.keys(CENTER_GATES);

/** The 36 channels. */
export const CHANNELS: [number, number, string][] = [
  [1, 8, "Inspiration"], [2, 14, "The Beat"], [3, 60, "Mutation"], [4, 63, "Logic"], [5, 15, "Rhythm"],
  [6, 59, "Mating"], [7, 31, "The Alpha"], [9, 52, "Concentration"], [10, 20, "Awakening"], [10, 34, "Exploration"],
  [10, 57, "Perfected Form"], [11, 56, "Curiosity"], [12, 22, "Openness"], [13, 33, "The Prodigal"], [16, 48, "The Wavelength"],
  [17, 62, "Acceptance"], [18, 58, "Judgment"], [19, 49, "Synthesis"], [20, 34, "Charisma"], [20, 57, "The Brainwave"],
  [21, 45, "Money"], [23, 43, "Structuring"], [24, 61, "Awareness"], [25, 51, "Initiation"], [26, 44, "Surrender"],
  [27, 50, "Preservation"], [28, 38, "Struggle"], [29, 46, "Discovery"], [30, 41, "Recognition"], [32, 54, "Transformation"],
  [34, 57, "Power"], [35, 36, "Transitoriness"], [37, 40, "Community"], [39, 55, "Emoting"], [42, 53, "Maturation"],
  [47, 64, "Abstraction"],
];

const LINE_NAMES = ["", "Investigator", "Hermit", "Martyr", "Opportunist", "Heretic", "Role Model"];
const BODIES = ["Sun", "Earth", "Moon", "North Node", "South Node", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"] as const;
const MOTORS = ["Sacral", "Solar Plexus", "Heart", "Root"];

const rev = (x: number) => ((x % 360) + 360) % 360;

/** Gate and line (1–6) for a tropical ecliptic longitude. */
export function gateAt(longitude: number): { gate: number; line: number } {
  const offset = rev(longitude - WHEEL_START);
  const index = Math.floor(offset / GATE_ARC);
  const line = Math.min(6, Math.floor((offset - index * GATE_ARC) / (GATE_ARC / 6)) + 1);
  return { gate: WHEEL[index], line };
}

function longitudes(date: Date): Record<(typeof BODIES)[number], number> {
  const at = Object.fromEntries(skyBodies(date).map((b) => [b.name, b.lon]));
  return {
    Sun: at.Sun, Earth: rev(at.Sun + 180), Moon: at.Moon, "North Node": at.Rahu, "South Node": at.Ketu,
    Mercury: at.Mercury, Venus: at.Venus, Mars: at.Mars, Jupiter: at.Jupiter, Saturn: at.Saturn,
    Uranus: at.Uranus, Neptune: at.Neptune, Pluto: at.Pluto,
  };
}

/** The moment before `birth` when the Sun stood exactly 88° behind its birth position. */
export function designMoment(birth: Date): Date {
  const sunAt = (t: number) => longitudes(new Date(t)).Sun;
  const target = rev(sunAt(birth.getTime()) - 88);
  let t = birth.getTime() - (88 / 0.9856) * 86400000;
  for (let i = 0; i < 8; i++) {
    const diff = ((sunAt(t) - target + 540) % 360) - 180; // degrees, signed
    t -= (diff / 0.9856) * 86400000;
    if (Math.abs(diff) < 1e-6) break;
  }
  return new Date(t);
}

function components(defined: Set<string>, channels: [number, number, string][]): string[][] {
  const seen = new Set<string>();
  const groups: string[][] = [];
  for (const start of defined) {
    if (seen.has(start)) continue;
    const group: string[] = [];
    const stack = [start];
    seen.add(start);
    while (stack.length) {
      const c = stack.pop()!;
      group.push(c);
      for (const [a, b] of channels) {
        const [ca, cb] = [GATE_CENTER[a], GATE_CENTER[b]];
        const next = ca === c ? cb : cb === c ? ca : null;
        if (next && !seen.has(next)) { seen.add(next); stack.push(next); }
      }
    }
    groups.push(group);
  }
  return groups;
}

const utcLabel = (d: Date) => d.toISOString().slice(0, 19).replace("T", " ") + " UTC";

export interface HumanDesignInput { id: string; name: string; birthDate: string; birthTime: string; birthPlace: string; lat?: number; lng?: number; timezone?: string }

/** A full chart for a birth moment given in UTC. */
export function calculateHumanDesign(birthUtc: Date, input: HumanDesignInput): HumanDesignChartData {
  const design = designMoment(birthUtc);
  const pLon = longitudes(birthUtc);
  const dLon = longitudes(design);

  const personality: Record<string, { gate: number; line: number; longitude: number }> = {};
  const designActs: Record<string, { gate: number; line: number; longitude: number }> = {};
  const activeGates: Record<number, "personality" | "design" | "both"> = {};
  const mark = (gate: number, side: "personality" | "design") => {
    const now = activeGates[gate];
    activeGates[gate] = !now || now === side ? side : "both";
  };
  for (const body of BODIES) {
    const p = gateAt(pLon[body]);
    const d = gateAt(dLon[body]);
    personality[body] = { ...p, longitude: pLon[body] };
    designActs[body] = { ...d, longitude: dLon[body] };
    mark(p.gate, "personality");
    mark(d.gate, "design");
  }

  const activeChannels = CHANNELS.filter(([a, b]) => activeGates[a] && activeGates[b]);
  const defined = new Set(activeChannels.flatMap(([a, b]) => [GATE_CENTER[a], GATE_CENTER[b]]));
  const groups = components(defined, activeChannels);
  const groupOf = (c: string) => groups.find((g) => g.includes(c));
  const throatGroup = groupOf("Throat");
  const motorToThroat = (motors: string[]) => !!throatGroup && motors.some((m) => throatGroup.includes(m));
  const has = (c: string) => defined.has(c);

  let type: string, strategy: string;
  if (!defined.size) { type = "REFLECTOR"; strategy = "Wait a Full Lunar Cycle (28.5 Days)"; }
  else if (has("Sacral")) {
    if (motorToThroat(MOTORS)) { type = "MANIFESTING GENERATOR"; strategy = "To Respond, then Inform before acting"; }
    else { type = "GENERATOR"; strategy = "To Respond"; }
  } else if (motorToThroat(["Solar Plexus", "Heart", "Root"])) { type = "MANIFESTOR"; strategy = "To Inform before acting"; }
  else { type = "PROJECTOR"; strategy = "Wait for the Invitation & Recognition"; }

  let authority: string;
  if (type === "REFLECTOR") authority = "Lunar Cycle (Reflector)";
  else if (has("Solar Plexus")) authority = "Emotional (Solar Plexus)";
  else if (has("Sacral")) authority = "Sacral";
  else if (has("Spleen")) authority = "Splenic";
  else if (has("Heart")) authority = type === "MANIFESTOR" ? "Ego Manifested" : "Ego Projected";
  else if (has("G-Center") && throatGroup?.includes("G-Center")) authority = "Self-Projected";
  else authority = "Mental (Environmental)";

  const pSun = personality.Sun, dSun = designActs.Sun;
  const profile = `${pSun.line}/${dSun.line}`;
  const angle = pSun.line === 4 && dSun.line === 1 ? "Juxtaposition" : pSun.line >= 5 ? "Left Angle" : "Right Angle";
  const definition = ["No Definition", "Single Definition", "Split Definition", "Triple Split Definition", "Quadruple Split Definition"][groups.length] ?? "Split Definition";
  const touched = new Set(Object.keys(activeGates).map((g) => GATE_CENTER[Number(g)]));

  return {
    id: input.id,
    name: input.name,
    birthDate: input.birthDate,
    birthTime: input.birthTime,
    birthPlace: input.birthPlace,
    coordinates: input.lat !== undefined && input.lng !== undefined ? { lat: input.lat, lng: input.lng } : undefined,
    timezone: input.timezone,
    utcTime: utcLabel(birthUtc),
    designUtcTime: utcLabel(design),
    type,
    strategy,
    authority,
    profile,
    profileName: `${LINE_NAMES[pSun.line]} / ${LINE_NAMES[dSun.line]}`,
    definition,
    incarnationCross: `${angle} Cross (${pSun.gate}/${personality.Earth.gate} | ${dSun.gate}/${designActs.Earth.gate})`,
    definedCenters: CENTERS.filter((c) => defined.has(c)),
    undefinedCenters: CENTERS.filter((c) => !defined.has(c)),
    completelyOpenCenters: CENTERS.filter((c) => !touched.has(c)),
    activeGates,
    activeChannels: activeChannels.map(([a, b, name]) => [a, b, name]),
    planetaryActivations: { personality, design: designActs },
  };
}

/**
 * Example charts, calculated from public birth data like any visitor's chart.
 * `utc` is the birth moment in UTC (Jung's is local mean time at Kesswil, converted).
 */
export const HUMAN_DESIGN_EXAMPLES = [
  { id: "ra_uru_hu", name: "Ra Uru Hu", birthDate: "1948-04-09", birthTime: "00:14", birthPlace: "Montreal, Canada", lat: 45.5017, lng: -73.5673, timezone: "America/Montreal", utc: "1948-04-09T05:14:00Z" },
  { id: "carl_jung", name: "Carl Gustav Jung", birthDate: "1875-07-26", birthTime: "19:29", birthPlace: "Kesswil, Switzerland", lat: 47.595, lng: 9.319, timezone: "Europe/Zurich", utc: "1875-07-26T18:51:44Z" },
  { id: "barack_obama", name: "Barack Obama", birthDate: "1961-08-04", birthTime: "19:24", birthPlace: "Honolulu, Hawaii, USA", lat: 21.3069, lng: -157.8583, timezone: "Pacific/Honolulu", utc: "1961-08-05T05:24:00Z" },
] as const;

export function exampleChart(id: string): HumanDesignChartData | undefined {
  const ex = HUMAN_DESIGN_EXAMPLES.find((e) => e.id === id);
  return ex && calculateHumanDesign(new Date(ex.utc), { ...ex });
}
