// Synastry engine: cross-chart aspects and category scores.
// Every number shown to the user traces back to a listed aspect;
// nothing is asserted that is not computed (house No-False-Hope rule:
// Friction is reported honestly, not hidden).

import { eclipticLongitudes, ascendantMc, lahiriAyanamsa } from "@/lib/birthsky/astro";

export interface ChartInput {
  date: Date;
  lat: number;
  lon: number;
}

export interface ChartBody {
  name: string;
  lon: number; // sidereal (Lahiri) ecliptic longitude — matches every other Astraeon chart
}

export type AspectType = "conjunction" | "sextile" | "square" | "trine" | "opposition";

export interface Aspect {
  a: string; // body of person A
  b: string; // body of person B
  type: AspectType;
  orb: number; // deviation from exact, degrees
  /** 1 at exact, 0 at edge of orb */
  closeness: number;
  harmonious: boolean;
  weight: number; // scoring weight after planet + closeness factors
  line: string; // one-line reading
}

export interface SynastryResult {
  chartA: ChartBody[];
  chartB: ChartBody[];
  aspects: Aspect[];
  scores: {
    warmth: number; // emotional harmony
    spark: number; // chemistry, attraction
    anchor: number; // stability, longevity
    friction: number; // the work of the relationship
    overall: number;
  };
}

const ASPECT_DEFS: { type: AspectType; angle: number; orb: number; harmonious: boolean }[] = [
  { type: "conjunction", angle: 0, orb: 8, harmonious: true },
  { type: "sextile", angle: 60, orb: 4, harmonious: true },
  { type: "square", angle: 90, orb: 6, harmonious: false },
  { type: "trine", angle: 120, orb: 7, harmonious: true },
  { type: "opposition", angle: 180, orb: 7, harmonious: false },
];

// Planet importance in synastry. Personal planets and the Ascendant carry the story.
const BODY_WEIGHT: Record<string, number> = {
  Sun: 1.0, Moon: 1.0, Ascendant: 0.9, Venus: 0.95, Mars: 0.85,
  Mercury: 0.6, Jupiter: 0.55, Saturn: 0.65,
  Uranus: 0.3, Neptune: 0.3, Pluto: 0.35,
};

export function computeChart(input: ChartInput): ChartBody[] {
  // Convert tropical -> sidereal here, once, so every downstream consumer
  // (wheel position, sign labels, aspect orbs) works in the same Vedic
  // frame as the rest of the product. Aspects are angular separations, so
  // this rotation does not change them — only where things sit on the wheel.
  const ayan = lahiriAyanamsa(input.date);
  const bodies: ChartBody[] = eclipticLongitudes(input.date).map((b) => ({
    name: b.name,
    lon: (((b.lon - ayan) % 360) + 360) % 360,
  }));
  const asc = ascendantMc(input.date, input.lat, input.lon).asc;
  bodies.push({ name: "Ascendant", lon: (((asc - ayan) % 360) + 360) % 360 });
  return bodies;
}

function sep(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

const ZODIAC = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

export function signOf(lon: number): string {
  return ZODIAC[Math.floor(((lon % 360) + 360) % 360 / 30)];
}

export function degInSign(lon: number): string {
  const l = ((lon % 360) + 360) % 360;
  const d = l % 30;
  const deg = Math.floor(d);
  const min = Math.round((d - deg) * 60);
  return `${deg}°${String(min).padStart(2, "0")}'`;
}

// ── Readings ────────────────────────────────────────────────────────────────

type PairKey = string; // alphabetical "Moon|Sun" etc.

function pairKey(a: string, b: string): PairKey {
  return [a, b].sort().join("|");
}

const SOFT_READINGS: Record<PairKey, string> = {
  "Moon|Sun": "One of you shines, the other reflects it. The classic marriage aspect.",
  "Moon|Moon": "Your moods speak the same dialect. Comfort comes without translation.",
  "Sun|Sun": "Two selves that recognise each other. Shared purpose comes naturally.",
  "Moon|Venus": "Tenderness flows without effort. Being together feels like home.",
  "Sun|Venus": "Genuine admiration runs both ways. You light each other up.",
  "Mars|Venus": "The signature attraction aspect. The pull here is physical and real.",
  "Mars|Moon": "Feelings and desire feed each other. A warm, protective heat.",
  "Mars|Sun": "You energise each other. Things get done, adventures get taken.",
  "Ascendant|Sun": "You like who the other is in the room. Instant recognition.",
  "Ascendant|Moon": "You feel safe in each other's presence from the first meeting.",
  "Ascendant|Venus": "You find each other lovely, plainly and simply.",
  "Ascendant|Mars": "Immediate chemistry. The first meeting had voltage.",
  "Saturn|Sun": "One gives the other spine. This bond is built to carry weight.",
  "Moon|Saturn": "A serious, loyal thread. Emotional promises get kept here.",
  "Saturn|Venus": "Love with a long horizon. Affection that signs its name.",
  "Jupiter|Moon": "Generosity meets feeling. You make each other bigger, not smaller.",
  "Jupiter|Sun": "Luck and optimism double when you stand together.",
  "Jupiter|Venus": "Sweetness and plenty. One of the happiest aspects two charts can share.",
  "Mercury|Mercury": "The conversation never runs dry.",
  "Mercury|Moon": "One thinks it, the other feels it, and both understand.",
  "Mercury|Sun": "Minds that meet. You are each other's favourite listener.",
  "Mars|Mars": "Matched drive. You move at the same speed.",
  "Venus|Venus": "Shared taste, shared pleasures, shared idea of romance.",
};

const HARD_READINGS: Record<PairKey, string> = {
  "Moon|Sun": "Will and feeling pull in different directions. Listening is the bridge.",
  "Moon|Moon": "Your emotional weather systems collide. Name the mood before it names you.",
  "Sun|Sun": "Two captains, one ship. Take turns at the wheel.",
  "Mars|Venus": "Friction that reads as heat. Thrilling, and worth handling with care.",
  "Mars|Moon": "Tempers and tenderness share a wall. Fights start fast here.",
  "Mars|Mars": "Matched force, opposing vectors. Learn to fight fair.",
  "Mars|Sun": "Ego and drive spar with each other. Competition needs a referee.",
  "Saturn|Sun": "One can feel judged, the other burdened. Respect is the remedy.",
  "Moon|Saturn": "Warmth meets a wall sometimes. Patience literally pays.",
  "Saturn|Venus": "Love feels rationed at times. Duty and affection must negotiate.",
  "Mercury|Mercury": "Same words, different meanings. Repeat back what you heard.",
  "Ascendant|Saturn": "First impressions ran cold. The bond warms slowly and holds.",
  "Moon|Pluto": "Feelings run deep and sometimes possessive. Power wants naming.",
  "Pluto|Sun": "A magnetic, transforming pull. Neither leaves this unchanged.",
  "Pluto|Venus": "Obsessive gravity. Intoxicating, and it asks for honesty.",
  "Neptune|Sun": "One idealises, the other performs. Keep at least one foot on the ground.",
  "Moon|Neptune": "Beautiful fog. Dreamy closeness that must not replace plain truth.",
  "Neptune|Venus": "Romance like a film. Check the script against reality now and then.",
  "Sun|Uranus": "Electric and unpredictable. Freedom is the price of the excitement.",
  "Moon|Uranus": "Emotional lightning. Exciting weather, hard to build a house in.",
  "Jupiter|Sun": "Confidence swells past its edges sometimes. Keep the promises checkable.",
  "Jupiter|Moon": "Feelings expand faster than plans do. Generosity needs a budget.",
  "Jupiter|Mars": "Drive without brakes. Thrilling, occasionally reckless.",
  "Jupiter|Venus": "Indulgence looks like love here. Watch what it costs.",
  "Ascendant|Mercury": "First words landed wrong. Say it again, plainly.",
  "Ascendant|Jupiter": "First impressions ran too big to trust right away.",
  "Mercury|Venus": "You hear affection differently than it was meant. Say the plain version.",
  "Mercury|Mars": "Debates turn sharp fast. Disagreement is not danger here.",
  "Mercury|Moon": "Logic and feeling talk past each other. Translate, don't argue.",
  "Mercury|Sun": "One feels unheard, the other unconvinced. Slow the exchange down.",
  "Saturn|Moon": "Warmth meets a wall sometimes. Patience literally pays.",
  "Saturn|Mars": "Ambition meets a governor. Frustrating, and it builds real stamina.",
  "Saturn|Saturn": "Two senses of duty, not always the same duty. Compare the fine print.",
  "Pluto|Mars": "Power struggles with real heat. Neither backs down easily.",
  "Pluto|Moon": "Feelings run deep and sometimes possessive. Power wants naming.",
  "Neptune|Moon": "Beautiful fog. Dreamy closeness that must not replace plain truth.",
  "Neptune|Mars": "Desire gets hard to name precisely. Ask instead of guessing.",
  "Uranus|Venus": "Attraction that resists being pinned down. Give it room.",
  "Uranus|Mars": "Sudden sparks, sudden exits. Exciting, rarely restful.",
};

function fallbackReading(type: AspectType, harmonious: boolean): string {
  if (type === "conjunction") return "These two forces merge and amplify each other.";
  return harmonious
    ? "These energies cooperate without being asked."
    : "These energies argue. Awareness turns the argument into fuel.";
}

function readingFor(a: string, b: string, type: AspectType, harmonious: boolean): string {
  const key = pairKey(a, b);
  const table = harmonious ? SOFT_READINGS : HARD_READINGS;
  return table[key] ?? fallbackReading(type, harmonious);
}

// ── Aspect detection and scores ────────────────────────────────────────────

export function findAspects(chartA: ChartBody[], chartB: ChartBody[]): Aspect[] {
  const out: Aspect[] = [];
  for (const pa of chartA) {
    for (const pb of chartB) {
      const s = sep(pa.lon, pb.lon);
      for (const def of ASPECT_DEFS) {
        const orb = Math.abs(s - def.angle);
        // luminaries get one extra degree of orb
        const maxOrb = def.orb + (pa.name === "Sun" || pa.name === "Moon" || pb.name === "Sun" || pb.name === "Moon" ? 1 : 0);
        if (orb > maxOrb) continue;
        const closeness = 1 - orb / maxOrb;
        // conjunctions with Saturn/Mars/Pluto/Uranus/Neptune are double-edged;
        // classify by the heavier body
        let harmonious = def.harmonious;
        if (def.type === "conjunction") {
          const heavies = ["Saturn", "Pluto", "Uranus", "Neptune", "Mars"];
          if (heavies.includes(pa.name) || heavies.includes(pb.name)) harmonious = false;
        }
        const weight =
          (BODY_WEIGHT[pa.name] ?? 0.3) * (BODY_WEIGHT[pb.name] ?? 0.3) * (0.35 + 0.65 * closeness);
        out.push({
          a: pa.name,
          b: pb.name,
          type: def.type,
          orb,
          closeness,
          harmonious,
          weight,
          line: readingFor(pa.name, pb.name, def.type, harmonious),
        });
        break; // a pair matches at most one aspect
      }
    }
  }
  return out.sort((x, y) => y.weight - x.weight);
}

const PERSONAL = ["Sun", "Moon", "Venus", "Mars", "Ascendant", "Mercury"];

function inSet(asp: Aspect, setA: string[], setB: string[]): boolean {
  return (
    (setA.includes(asp.a) && setB.includes(asp.b)) ||
    (setA.includes(asp.b) && setB.includes(asp.a))
  );
}

/** Squash a raw weighted sum into 0..100 with diminishing returns. */
function squash(raw: number, halfway: number): number {
  return Math.round(100 * (1 - Math.exp((-raw * Math.LN2) / halfway)));
}

export function synastry(a: ChartInput, b: ChartInput): SynastryResult {
  const chartA = computeChart(a);
  const chartB = computeChart(b);
  const aspects = findAspects(chartA, chartB);

  let warmth = 0, spark = 0, anchor = 0, friction = 0;
  for (const asp of aspects) {
    const w = asp.weight;
    if (asp.harmonious) {
      if (inSet(asp, ["Sun", "Moon", "Venus"], ["Sun", "Moon", "Venus", "Jupiter"])) warmth += w;
      if (inSet(asp, ["Venus", "Mars", "Ascendant"], ["Venus", "Mars", "Sun", "Moon", "Ascendant", "Pluto"])) spark += w;
      if (inSet(asp, ["Saturn", "Jupiter"], PERSONAL)) anchor += w;
      if (asp.type === "conjunction" && inSet(asp, ["Sun", "Moon"], ["Sun", "Moon", "Ascendant"])) anchor += 0.4 * w;
    } else {
      friction += w;
      // hard Venus-Mars and Sun-Moon contacts still generate attraction
      if (inSet(asp, ["Venus", "Mars"], ["Venus", "Mars"]) || inSet(asp, ["Pluto"], ["Venus", "Mars", "Ascendant"]))
        spark += 0.6 * w;
      // hard Saturn contacts still bind, at a cost
      if (inSet(asp, ["Saturn"], ["Sun", "Moon", "Venus", "Ascendant"])) anchor += 0.35 * w;
    }
  }

  const scores = {
    warmth: squash(warmth, 1.6),
    spark: squash(spark, 1.6),
    anchor: squash(anchor, 1.2),
    friction: squash(friction, 2.2),
    overall: 0,
  };
  // overall favours warmth and stability; heavy friction drags it, mild friction does not
  const drag = Math.max(0, scores.friction - 55) * 0.25;
  scores.overall = Math.max(
    5,
    Math.min(99, Math.round(0.38 * scores.warmth + 0.3 * scores.spark + 0.32 * scores.anchor - drag))
  );

  return { chartA, chartB, aspects, scores };
}
