import { eclipticLongitudes, julianDate, lahiriAyanamsa } from "./astro";
import { PLANET_ORDER } from "@/lib/vedic";

/** Rotate an astronomical ecliptic longitude into the Lahiri sidereal frame. */
export function siderealLongitude(longitude: number, date: Date): number {
  return ((longitude - lahiriAyanamsa(date)) % 360 + 360) % 360;
}

/** Seven classical planets and the mean lunar nodes, in the same frame. */
export function siderealGrahas(date: Date) {
  const bodies = eclipticLongitudes(date).filter(body => PLANET_ORDER.includes(body.name));
  const meanNode = 125.044 - 0.0529538 * (julianDate(date) - 2451545);
  bodies.push({ name: "Rahu", lon: meanNode }, { name: "Ketu", lon: meanNode + 180 });
  return bodies.map(body => ({ name: body.name, lon: siderealLongitude(body.lon, date) }));
}

export interface Sign {
  name: string;
  glyph: string;
  element: "Fire" | "Earth" | "Air" | "Water";
  ruler: string;
}

export const SIGNS: Sign[] = [
  { name: "Aries", glyph: "♈", element: "Fire", ruler: "Mars" },
  { name: "Taurus", glyph: "♉", element: "Earth", ruler: "Venus" },
  { name: "Gemini", glyph: "♊", element: "Air", ruler: "Mercury" },
  { name: "Cancer", glyph: "♋", element: "Water", ruler: "Moon" },
  { name: "Leo", glyph: "♌", element: "Fire", ruler: "Sun" },
  { name: "Virgo", glyph: "♍", element: "Earth", ruler: "Mercury" },
  { name: "Libra", glyph: "♎", element: "Air", ruler: "Venus" },
  { name: "Scorpio", glyph: "♏", element: "Water", ruler: "Mars" },
  { name: "Sagittarius", glyph: "♐", element: "Fire", ruler: "Jupiter" },
  { name: "Capricorn", glyph: "♑", element: "Earth", ruler: "Saturn" },
  { name: "Aquarius", glyph: "♒", element: "Air", ruler: "Saturn" },
  { name: "Pisces", glyph: "♓", element: "Water", ruler: "Jupiter" },
];

// U+FE0E forces text (monochrome) presentation of the zodiac symbols, which
// several platforms otherwise render as colour emoji.
export const TEXT_VS = String.fromCharCode(0xfe0e);

/** A sign glyph forced to monochrome text presentation. */
export function glyphText(sign: Sign): string {
  return sign.glyph + TEXT_VS;
}

/** Sign for a 0..360 longitude in the supplied frame. */
export function signFromLon(lon: number): Sign {
  const i = Math.floor((((lon % 360) + 360) % 360) / 30);
  return SIGNS[i];
}

/** Degrees within the sign, 0..30. */
export function degreeInSign(lon: number): number {
  return (((lon % 360) + 360) % 360) % 30;
}

/** Human name for an illumination fraction + waxing flag. */
export function moonPhaseName(fraction: number, waxing: boolean): string {
  if (fraction <= 0.02) return "New Moon";
  if (fraction >= 0.98) return "Full Moon";
  // pick the closest labelled band, respecting waxing/waning half
  if (waxing) {
    if (fraction < 0.28) return "Waxing Crescent";
    if (fraction < 0.72) return fraction < 0.5 ? "First Quarter" : "Waxing Gibbous";
    return "Waxing Gibbous";
  }
  if (fraction > 0.72) return "Waning Gibbous";
  if (fraction > 0.28) return fraction > 0.5 ? "Last Quarter" : "Waning Crescent";
  return "Waning Crescent";
}
