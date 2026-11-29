/**
 * The Astraeon Aura Signature engine, ported from the Python reference
 * (Clients/reports/_angellyn_aura_build/aura_logic.py). Keep the two in step:
 * they must produce identical output for identical birth data, because the
 * client's printed book and the studio artwork have to agree.
 *
 * WHY THIS EXISTS
 * ---------------
 * `vedic.ts` -> calculateVedicAura() invents the Moon's longitude from
 *     (dayOfYear * 13.176 + minutes/1440 * 13.176 + year * 11) % 360
 * and derives "planetary strengths" from expressions like (dayOfYear * 5) % 55.
 * Measured against a real chart it lands 176 degrees from the true sidereal
 * Moon: 13 nakshatras out, near the 180-degree maximum error. It also keys its
 * nakshatra map without spaces ("PurvaAshadha") while the API returns them with
 * ("Purva Ashadha"), so even given correct longitudes every lookup silently
 * fell through to the Shravana default.
 *
 * This module instead reads the real chart from the Astraeon API (Swiss
 * Ephemeris, Lahiri) and scores it on classical factors only. It is
 * deterministic: identical birth data always yields an identical aura.
 *
 * The astronomy is real and checkable. The mapping from placements to COLOURS
 * is a traditional symbolic correspondence, not a measurement of a physical
 * field, and every surface that renders this must say so.
 */

import { astraeonApi, type BirthPayload } from "@/lib/astraeonApi";
import type { AuraColorId, AuraMovementId, ChakraId, PlanetaryStrengths } from "./types";

// ─────────────────────────────────────────────────────────────────────────────
//  CLASSICAL TABLES
// ─────────────────────────────────────────────────────────────────────────────

const SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra",
  "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"] as const;

const SIGN_LORD: Record<string, string> = {
  Aries: "Mars", Taurus: "Venus", Gemini: "Mercury", Cancer: "Moon",
  Leo: "Sun", Virgo: "Mercury", Libra: "Venus", Scorpio: "Mars",
  Sagittarius: "Jupiter", Capricorn: "Saturn", Aquarius: "Saturn", Pisces: "Jupiter",
};

type Element = "fire" | "earth" | "air" | "water";
const SIGN_ELEMENT: Record<string, Element> = {
  Aries: "fire", Leo: "fire", Sagittarius: "fire",
  Taurus: "earth", Virgo: "earth", Capricorn: "earth",
  Gemini: "air", Libra: "air", Aquarius: "air",
  Cancer: "water", Scorpio: "water", Pisces: "water",
};

const EXALTATION: Record<string, string> = {
  Sun: "Aries", Moon: "Taurus", Mars: "Capricorn", Mercury: "Virgo",
  Jupiter: "Cancer", Venus: "Pisces", Saturn: "Libra", Rahu: "Taurus", Ketu: "Scorpio",
};
const DEBILITATION: Record<string, string> = Object.fromEntries(
  Object.entries(EXALTATION).map(([p, s]) => [p, SIGNS[(SIGNS.indexOf(s as any) + 6) % 12]]),
);

const OWN_SIGNS: Record<string, string[]> = {
  Sun: ["Leo"], Moon: ["Cancer"], Mars: ["Aries", "Scorpio"],
  Mercury: ["Gemini", "Virgo"], Jupiter: ["Sagittarius", "Pisces"],
  Venus: ["Taurus", "Libra"], Saturn: ["Capricorn", "Aquarius"], Rahu: [], Ketu: [],
};

/** sign, low degree, high degree */
const MOOLATRIKONA: Record<string, [string, number, number]> = {
  Sun: ["Leo", 0, 20], Moon: ["Taurus", 4, 30], Mars: ["Aries", 0, 12],
  Mercury: ["Virgo", 16, 20], Jupiter: ["Sagittarius", 0, 10],
  Venus: ["Libra", 0, 15], Saturn: ["Aquarius", 0, 20],
};

const NAT_FRIEND: Record<string, { friend: string[]; enemy: string[] }> = {
  Sun: { friend: ["Moon", "Mars", "Jupiter"], enemy: ["Venus", "Saturn"] },
  Moon: { friend: ["Sun", "Mercury"], enemy: [] },
  Mars: { friend: ["Sun", "Moon", "Jupiter"], enemy: ["Mercury"] },
  Mercury: { friend: ["Sun", "Venus"], enemy: ["Moon"] },
  Jupiter: { friend: ["Sun", "Moon", "Mars"], enemy: ["Mercury", "Venus"] },
  Venus: { friend: ["Mercury", "Saturn"], enemy: ["Sun", "Moon"] },
  Saturn: { friend: ["Mercury", "Venus"], enemy: ["Sun", "Moon", "Mars"] },
  Rahu: { friend: ["Venus", "Saturn", "Mercury"], enemy: ["Sun", "Moon", "Mars"] },
  Ketu: { friend: ["Mars", "Venus", "Saturn"], enemy: ["Sun", "Moon"] },
};

const DIG_BALA_HOUSE: Record<string, number> = {
  Jupiter: 1, Mercury: 1, Moon: 4, Venus: 4, Saturn: 7, Sun: 10, Mars: 10,
};
const COMBUST_ORB: Record<string, number> = {
  Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15,
};

export const GRAHAS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus",
  "Saturn", "Rahu", "Ketu"] as const;
const CLASSICAL_7 = GRAHAS.slice(0, 7);

const GRAHA_COLOR: Record<string, AuraColorId> = {
  Sun: "gold", Moon: "silver", Mars: "red", Mercury: "green",
  Jupiter: "yellow" as AuraColorId, Venus: "pink", Saturn: "indigo",
  Rahu: "violet", Ketu: "smoky-grey",
};
const ELEMENT_COLOR: Record<Element, AuraColorId> = {
  fire: "orange", earth: "green", air: "silver", water: "blue",
};

/** name, sanskrit, ruling graha, chakra colour */
export const CHAKRA_RULER: [string, string, string, AuraColorId][] = [
  ["Root", "Muladhara", "Mars", "red"],
  ["Sacral", "Svadhisthana", "Venus", "orange"],
  ["Solar Plexus", "Manipura", "Sun", "yellow" as AuraColorId],
  ["Heart", "Anahata", "Moon", "green"],
  ["Throat", "Vishuddha", "Mercury", "blue"],
  ["Third Eye", "Ajna", "Jupiter", "indigo"],
  ["Crown", "Sahasrara", "Saturn", "violet"],
];

/** Keys carry spaces, exactly as the API returns them. */
const NAKSHATRA_ARCHETYPE: Record<string, [string, AuraMovementId, ChakraId[]]> = {
  "Ashwini": ["The Initiating Healer", "radiating", ["third-eye", "solar-plexus"]],
  "Bharani": ["The Bearer of Depths", "intense", ["sacral", "root"]],
  "Krittika": ["The Flame of Truth", "intense", ["solar-plexus", "third-eye"]],
  "Rohini": ["The Magnetic Creator", "fluid", ["heart", "sacral"]],
  "Mrigashira": ["The Gentle Seeker", "fluid", ["throat", "heart"]],
  "Ardra": ["The Storm Alchemist", "spiraling", ["third-eye", "throat"]],
  "Punarvasu": ["The Return to Light", "expansive", ["heart", "crown"]],
  "Pushya": ["The Sacred Nourisher", "calm", ["crown", "heart"]],
  "Ashlesha": ["The Kundalini Weaver", "spiraling", ["third-eye", "sacral"]],
  "Magha": ["The Ancestral Throne", "contained", ["root", "crown"]],
  "Purva Phalguni": ["The Delight Bearer", "fluid", ["sacral", "heart"]],
  "Uttara Phalguni": ["The Steady Covenant", "calm", ["heart", "solar-plexus"]],
  "Hasta": ["The Alchemical Artisan", "fluid", ["throat", "heart"]],
  "Chitra": ["The Cosmic Architect", "radiating", ["third-eye", "sacral"]],
  "Swati": ["The Independent Wind", "expansive", ["throat", "heart"]],
  "Vishakha": ["The Forked Flame", "intense", ["solar-plexus", "third-eye"]],
  "Anuradha": ["The Devoted Ally", "contained", ["heart", "root"]],
  "Jyeshtha": ["The Elder Protector", "contained", ["third-eye", "root"]],
  "Mula": ["The Root Cutter", "intense", ["root", "crown"]],
  "Purva Ashadha": ["The Invincible Stream", "fluid", ["sacral", "throat"]],
  "Uttara Ashadha": ["The Steadfast Crown", "radiating", ["crown", "solar-plexus"]],
  "Shravana": ["The Listening Vessel", "calm", ["throat", "crown"]],
  "Dhanishta": ["The Drum of Abundance", "radiating", ["solar-plexus", "throat"]],
  "Shatabhisha": ["The Hundred Healers", "spiraling", ["third-eye", "crown"]],
  "Purva Bhadrapada": ["The Twin Fire", "intense", ["crown", "root"]],
  "Uttara Bhadrapada": ["The Ocean of Wisdom", "calm", ["crown", "heart"]],
  "Revati": ["The Guiding Compassion", "fluid", ["heart", "crown"]],
};

// ─────────────────────────────────────────────────────────────────────────────
//  CALIBRATION
// ─────────────────────────────────────────────────────────────────────────────
// The raw component sum has no natural 0-100 meaning, so the scale is fitted to
// the real distribution rather than to a theoretical maximum nobody reaches.
// Measured over 1,377 graha samples from 153 gate-verified natal charts in the
// practice archive: p1 8.0, median 36.0, p99 70.5, max 88.0.
const CAL_LO_RAW = 8.0, CAL_LO_OUT = 5.0, CAL_HI_RAW = 70.5, CAL_HI_OUT = 95.0;
const CAL_SLOPE = (CAL_HI_OUT - CAL_LO_OUT) / (CAL_HI_RAW - CAL_LO_RAW);
const calibrate = (raw: number) =>
  Math.round(Math.max(0, Math.min(100, CAL_LO_OUT + (raw - CAL_LO_RAW) * CAL_SLOPE)) * 10) / 10;

// ─────────────────────────────────────────────────────────────────────────────
//  TYPES
// ─────────────────────────────────────────────────────────────────────────────

export interface SignatureColor {
  role: "PRIMARY" | "SECONDARY" | "SUPPORTING" | "ACCENT";
  id: AuraColorId;
  share: number;
}
export interface ChakraScore {
  name: string; sanskrit: string; ruler: string; colour: AuraColorId; score: number;
}
export interface AuraSignature {
  ascendant: { sign: string; degree: number; nakshatra: string };
  moonNakshatra: string;
  moonPada: number;
  coTenants: string[];
  archetype: string;
  movement: AuraMovementId;
  emphasisedChakras: ChakraId[];
  ascendantLord: string;
  atmakaraka: string;
  darakaraka: string;
  luminosity: Record<string, number>;
  amplified: Record<string, number>;
  planetaryStrengths: PlanetaryStrengths;
  colourField: Record<string, number>;
  elementPool: Record<Element, number>;
  signature: SignatureColor[];
  chakras: ChakraScore[];
  auraCode: string;
  seed: number;
}

// ─────────────────────────────────────────────────────────────────────────────
//  SCORING
// ─────────────────────────────────────────────────────────────────────────────

const sep = (a: number, b: number) => {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
};

function dignity(planet: string, sign: string, deg: number): [string, number] {
  if (EXALTATION[planet] === sign) return ["Exalted", 30];
  if (DEBILITATION[planet] === sign) return ["Debilitated", 0];
  const mt = MOOLATRIKONA[planet];
  if (mt && mt[0] === sign && deg >= mt[1] && deg < mt[2]) return ["Moolatrikona", 26];
  if ((OWN_SIGNS[planet] || []).includes(sign)) return ["Own sign", 22];
  const lord = SIGN_LORD[sign];
  if (lord === planet) return ["Own sign", 22];
  const rel = NAT_FRIEND[planet];
  if (rel?.friend.includes(lord)) return ["Friendly sign", 15];
  if (rel?.enemy.includes(lord)) return ["Enemy sign", 4];
  return ["Neutral sign", 10];
}

function houseScore(h: number) {
  let s = 6;
  if ([1, 4, 7, 10].includes(h)) s = 16;
  if ([1, 5, 9].includes(h)) s = Math.max(s, 18);
  if ([3, 6, 10, 11].includes(h)) s = Math.max(s, 11);
  if ([6, 8, 12].includes(h)) s -= 9;
  return s;
}

/**
 * Neecha Bhanga: debilitation is cancelled when either the lord of the
 * debilitation sign, or the planet exalted in that sign, sits in a kendra from
 * the Ascendant or from the Moon.
 */
function neechaBhanga(planet: string, sign: string, byName: Record<string, any>, ascSignId: number) {
  if (DEBILITATION[planet] !== sign) return false;
  const moonSid = byName["Moon"]?.sign_id ?? ascSignId;
  const inKendra = (p: any) => {
    const a = ((p.sign_id - ascSignId + 12) % 12) + 1;
    const m = ((p.sign_id - moonSid + 12) % 12) + 1;
    return [1, 4, 7, 10].includes(a) || [1, 4, 7, 10].includes(m);
  };
  const disp = SIGN_LORD[sign];
  if (byName[disp] && inKendra(byName[disp])) return true;
  const exalter = CLASSICAL_7.find((p) => EXALTATION[p] === sign);
  return !!(exalter && byName[exalter] && inKendra(byName[exalter]));
}

// ─────────────────────────────────────────────────────────────────────────────
//  THE ENGINE
// ─────────────────────────────────────────────────────────────────────────────

const GRAHA_WEIGHT = 0.7;
const ELEMENT_WEIGHT = 0.3;

/** Compute the aura signature from an already-fetched chart and navamsa. */
export function computeAuraSignature(chart: any, navamsa: any, birthKey: string): AuraSignature {
  const asc = chart.ascendant;
  const planets = chart.planets.filter((p: any) => (GRAHAS as readonly string[]).includes(p.name));
  const byName: Record<string, any> = Object.fromEntries(planets.map((p: any) => [p.name, p]));
  const navByName: Record<string, any> = Object.fromEntries(
    (navamsa?.planets || []).map((p: any) => [p.name, p]),
  );
  const sunLon = byName["Sun"].longitude;

  // How many points stand in nakshatras each graha rules.
  const lordship: Record<string, number> = {};
  for (const g of GRAHAS) lordship[g] = 0;
  for (const p of planets) if (lordship[p.nakshatra_lord] !== undefined) lordship[p.nakshatra_lord]++;
  if (lordship[asc.nakshatra_lord] !== undefined) lordship[asc.nakshatra_lord]++;

  // ── Layer 01: eight classical factors ──
  const luminosity: Record<string, number> = {};
  for (const p of planets) {
    const { name, sign, degree_in_sign: deg, house } = p;
    let [label, dig] = dignity(name, sign, deg);
    if (label === "Debilitated" && neechaBhanga(name, sign, byName, asc.sign_id)) dig = 17;

    let db = 0;
    const want = DIG_BALA_HOUSE[name];
    if (want) {
      if (house === want) db = 12;
      else if (house === ((want + 5) % 12) + 1) db = -6;
    }

    const motion = p.is_retrograde && ["Mars", "Mercury", "Jupiter", "Venus", "Saturn"].includes(name) ? 8 : 0;

    let combust = 0;
    const orb = COMBUST_ORB[name];
    if (orb) {
      const d = sep(p.longitude, sunLon);
      if (d < orb) combust = -15 * (1 - d / orb);
    }

    let nav = 0;
    const n = navByName[name];
    if (n) {
      const [nlabel, npts] = dignity(name, n.sign, 15);
      nav = npts * 0.5;
      if (n.sign === sign) nav = Math.min(15, nav + 6);           // vargottama
      else if (["Exalted", "Own sign", "Moolatrikona"].includes(nlabel)) nav = Math.min(15, nav);
    }

    // The Ascendant is the physical envelope the aura is read around, so a
    // graha sitting on it colours the field far more than one merely in the 1st.
    const dAsc = sep(p.longitude, asc.longitude);
    const lagna = dAsc <= 10 ? 10 * (1 - dAsc / 10) : 0;

    const raw = dig + houseScore(house) + db + motion + combust
      + Math.min(15, lordship[name] * 5) + Math.min(15, nav) + lagna;
    luminosity[name] = calibrate(raw);
  }

  // ── Layer 02: declared role amplifiers ──
  const ascLord = SIGN_LORD[asc.sign];
  const moonNakLord = byName["Moon"].nakshatra_lord;
  const ranked = [...CLASSICAL_7].sort(
    (a, b) => byName[b].degree_in_sign - byName[a].degree_in_sign);
  const atmakaraka = ranked[0], darakaraka = ranked[ranked.length - 1];

  const amp: Record<string, number> = {};
  for (const g of GRAHAS) amp[g] = 1;
  for (const [g, f] of [[ascLord, 1.25], [moonNakLord, 1.2], [atmakaraka, 1.15], ["Sun", 1.1]] as [string, number][]) {
    if (amp[g] !== undefined) amp[g] *= f;
  }
  const amplified: Record<string, number> = {};
  for (const g of Object.keys(luminosity)) {
    amplified[g] = Math.round(Math.min(100, luminosity[g] * amp[g]) * 10) / 10;
  }

  // ── Layer 03: colour field ──
  const grahaPool: Partial<Record<AuraColorId, number>> = {};
  const elementPool: Record<Element, number> = { fire: 0, earth: 0, air: 0, water: 0 };
  for (const p of planets) {
    const v = amplified[p.name];
    const c = GRAHA_COLOR[p.name];
    grahaPool[c] = (grahaPool[c] || 0) + v;
    elementPool[SIGN_ELEMENT[p.sign]] += v;
  }
  elementPool[SIGN_ELEMENT[asc.sign]] += 55;

  const gt = Object.values(grahaPool).reduce((a, b) => a + (b || 0), 0) || 1;
  const et = Object.values(elementPool).reduce((a, b) => a + b, 0) || 1;
  const field: Partial<Record<AuraColorId, number>> = {};
  for (const [c, v] of Object.entries(grahaPool)) {
    field[c as AuraColorId] = (field[c as AuraColorId] || 0) + ((v || 0) / gt) * GRAHA_WEIGHT;
  }
  for (const [e, v] of Object.entries(elementPool)) {
    const c = ELEMENT_COLOR[e as Element];
    field[c] = (field[c] || 0) + (v / et) * ELEMENT_WEIGHT;
  }
  const ftot = Object.values(field).reduce((a, b) => a + (b || 0), 0) || 1;
  const colourField: Record<string, number> = {};
  for (const [c, v] of Object.entries(field)) {
    colourField[c] = Math.round(((v || 0) / ftot) * 10000) / 100;
  }

  // ── Layer 04: the top four, renormalised ──
  const ordered = Object.entries(colourField).sort((a, b) => b[1] - a[1]);
  const top4 = ordered.slice(0, 4);
  const s4 = top4.reduce((a, [, v]) => a + v, 0) || 1;
  const roles: SignatureColor["role"][] = ["PRIMARY", "SECONDARY", "SUPPORTING", "ACCENT"];
  const signature: SignatureColor[] = top4.map(([id, v], i) => ({
    role: roles[i], id: id as AuraColorId, share: Math.round((v / s4) * 1000) / 10,
  }));

  // ── Layer 05: centres ──
  const rahuDisturbs = SIGN_LORD[byName["Rahu"].sign];
  const chakras: ChakraScore[] = CHAKRA_RULER.map(([name, sanskrit, ruler, colour]) => {
    let v = amplified[ruler];
    if (name === "Crown") v = Math.min(100, v + amplified["Ketu"] * 0.25);
    if (ruler === rahuDisturbs) v = Math.max(0, v - 6);
    return { name, sanskrit, ruler, colour, score: Math.round(v * 10) / 10 };
  });

  // ── Layer 07: archetype and a deterministic seed ──
  const moon = byName["Moon"];
  const nak: string = moon.nakshatra;
  const [archetype, movement, emphasised] =
    NAKSHATRA_ARCHETYPE[nak] ?? ["The Listening Vessel", "calm", ["throat", "crown"]];
  const coTenants = planets
    .filter((p: any) => p.nakshatra === nak && p.name !== "Moon")
    .map((p: any) => p.name);

  // Round half away from zero, explicitly. Python's built-in round() is
  // banker's rounding (32.5 -> 32) while Math.round is half-up (32.5 -> 33),
  // so leaving each language to its default lets a client's studio artwork and
  // their printed book disagree on a knife-edge percentage. aura_logic.py
  // applies the same rule via Decimal(ROUND_HALF_UP).
  const halfUp = (x: number) => Math.sign(x) * Math.round(Math.abs(x));

  const ABBR: Record<string, string> = {
    gold: "GLD", silver: "SIL", red: "RED", green: "GRN", yellow: "SAF",
    pink: "PNK", indigo: "IND", violet: "VIO", "smoky-grey": "SMK",
    orange: "EMB", blue: "BLU",
  };
  const auraCode = signature.map((s) => `${ABBR[s.id]}-${halfUp(s.share)}`).join(" / ");

  // Deterministic: identical birth data must always render identical artwork.
  let hash = 2166136261;
  for (let i = 0; i < birthKey.length; i++) {
    hash ^= birthKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const seed = Math.abs(hash) % 1000000;

  const planetaryStrengths = Object.fromEntries(
    GRAHAS.map((g) => [g.toLowerCase(), Math.round(amplified[g])]),
  ) as unknown as PlanetaryStrengths;

  return {
    ascendant: { sign: asc.sign, degree: asc.degree_in_sign, nakshatra: asc.nakshatra },
    moonNakshatra: nak,
    moonPada: moon.pada,
    coTenants,
    archetype,
    movement,
    emphasisedChakras: emphasised,
    ascendantLord: ascLord,
    atmakaraka,
    darakaraka,
    luminosity,
    amplified,
    planetaryStrengths,
    colourField,
    elementPool,
    signature,
    chakras,
    auraCode,
    seed,
  };
}

/**
 * Fetch the real chart and compute the aura. This is the replacement for
 * calculateVedicAura(); it is async because it hits the ephemeris rather than
 * guessing from the calendar.
 */
export async function fetchAuraSignature(birth: BirthPayload): Promise<AuraSignature> {
  const [chart, navamsa] = await Promise.all([
    astraeonApi.chart(birth),
    astraeonApi.navamsa(birth),
  ]);
  const key = `${birth.name ?? ""}|${birth.year}-${birth.month}-${birth.day}` +
    `|${birth.hour}:${birth.minute}|${birth.lat.toFixed(4)},${birth.lng.toFixed(4)}`;
  return computeAuraSignature(chart, navamsa, key);
}
