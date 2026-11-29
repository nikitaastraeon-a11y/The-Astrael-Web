// City markers for the poster, plus an honest client-side verdict for each:
// we take the real ACG line features already returned for this chart, find the
// nearest angular line at the city's latitude, and rate the place by that
// line's planet. Nothing is asserted that the geometry doesn't support.

import type { ACGFeature } from "@/lib/astraeonApi";

export interface City {
  name: string;
  country: string;
  lat: number;
  lon: number;
}

// A compact spread of major world cities across every continent. Users can add
// their own on top of these via the studio's city search.
export const WORLD_CITIES: City[] = [
  { name: "New York", country: "USA", lat: 40.7128, lon: -74.006 },
  { name: "Los Angeles", country: "USA", lat: 34.0522, lon: -118.2437 },
  { name: "San Francisco", country: "USA", lat: 37.7749, lon: -122.4194 },
  { name: "Toronto", country: "Canada", lat: 43.6532, lon: -79.3832 },
  { name: "Mexico City", country: "Mexico", lat: 19.4326, lon: -99.1332 },
  { name: "Rio de Janeiro", country: "Brazil", lat: -22.9068, lon: -43.1729 },
  { name: "Buenos Aires", country: "Argentina", lat: -34.6037, lon: -58.3816 },
  { name: "Lima", country: "Peru", lat: -12.0464, lon: -77.0428 },
  { name: "London", country: "UK", lat: 51.5074, lon: -0.1278 },
  { name: "Paris", country: "France", lat: 48.8566, lon: 2.3522 },
  { name: "Berlin", country: "Germany", lat: 52.52, lon: 13.405 },
  { name: "Madrid", country: "Spain", lat: 40.4168, lon: -3.7038 },
  { name: "Rome", country: "Italy", lat: 41.9028, lon: 12.4964 },
  { name: "Amsterdam", country: "Netherlands", lat: 52.3676, lon: 4.9041 },
  { name: "Lisbon", country: "Portugal", lat: 38.7223, lon: -9.1393 },
  { name: "Istanbul", country: "Turkey", lat: 41.0082, lon: 28.9784 },
  { name: "Athens", country: "Greece", lat: 37.9838, lon: 23.7275 },
  { name: "Cairo", country: "Egypt", lat: 30.0444, lon: 31.2357 },
  { name: "Cape Town", country: "South Africa", lat: -33.9249, lon: 18.4241 },
  { name: "Nairobi", country: "Kenya", lat: -1.2921, lon: 36.8219 },
  { name: "Lagos", country: "Nigeria", lat: 6.5244, lon: 3.3792 },
  { name: "Dubai", country: "UAE", lat: 25.2048, lon: 55.2708 },
  { name: "Mumbai", country: "India", lat: 19.076, lon: 72.8777 },
  { name: "Delhi", country: "India", lat: 28.6139, lon: 77.209 },
  { name: "Bengaluru", country: "India", lat: 12.9716, lon: 77.5946 },
  { name: "Bangkok", country: "Thailand", lat: 13.7563, lon: 100.5018 },
  { name: "Singapore", country: "Singapore", lat: 1.3521, lon: 103.8198 },
  { name: "Bali", country: "Indonesia", lat: -8.4095, lon: 115.1889 },
  { name: "Hong Kong", country: "China", lat: 22.3193, lon: 114.1694 },
  { name: "Shanghai", country: "China", lat: 31.2304, lon: 121.4737 },
  { name: "Tokyo", country: "Japan", lat: 35.6762, lon: 139.6503 },
  { name: "Seoul", country: "South Korea", lat: 37.5665, lon: 126.978 },
  { name: "Sydney", country: "Australia", lat: -33.8688, lon: 151.2093 },
  { name: "Melbourne", country: "Australia", lat: -37.8136, lon: 144.9631 },
  { name: "Auckland", country: "New Zealand", lat: -36.8485, lon: 174.7633 },
];

export type Verdict = "favorable" | "challenging" | "neutral";

// Classical benefic / malefic split, used only to color the verdict — kept
// deliberately simple and transparent.
const BENEFIC = new Set(["Jupiter", "Venus", "Moon", "Mercury", "Sun"]);
const MALEFIC = new Set(["Saturn", "Mars", "Rahu", "Ketu"]);

export interface CityVerdict {
  verdict: Verdict;
  planet: string;
  angle: string;
  orb: number; // degrees of longitude to the nearest line
}

/** Longitude of a planet/angle line at a given latitude, or null if the curve
 *  doesn't reach that latitude. MC/IC are vertical (constant longitude). */
function lineLonAtLat(feat: ACGFeature, lat: number): number | null {
  const c = feat.geometry.coordinates;
  const angle = feat.properties.angle;
  if (angle === "MC" || angle === "IC") return c[0][0];
  for (let i = 1; i < c.length; i++) {
    const [lon0, lat0] = c[i - 1];
    const [lon1, lat1] = c[i];
    if ((lat >= lat0 && lat <= lat1) || (lat >= lat1 && lat <= lat0)) {
      const t = lat1 === lat0 ? 0 : (lat - lat0) / (lat1 - lat0);
      return lon0 + t * (lon1 - lon0);
    }
  }
  return null;
}

/** Smallest wrapped longitude difference, 0..180. */
function lonDelta(a: number, b: number): number {
  let d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

/**
 * Rate a city by the nearest angular line. `strongOrb` is how close (in degrees
 * of longitude) a line must pass for its planet to define the verdict.
 */
export function classifyCity(
  features: ACGFeature[],
  lat: number,
  lon: number,
  strongOrb = 4
): CityVerdict {
  let best: CityVerdict = { verdict: "neutral", planet: "", angle: "", orb: 999 };
  for (const f of features) {
    const ll = lineLonAtLat(f, lat);
    if (ll === null) continue;
    const orb = lonDelta(ll, lon);
    if (orb < best.orb) {
      best = { verdict: "neutral", planet: f.properties.planet, angle: f.properties.angle, orb };
    }
  }
  if (best.orb <= strongOrb) {
    if (BENEFIC.has(best.planet)) best.verdict = "favorable";
    else if (MALEFIC.has(best.planet)) best.verdict = "challenging";
  }
  best.orb = Math.round(best.orb * 100) / 100;
  return best;
}

export const VERDICT_LABEL: Record<Verdict, string> = {
  favorable: "Favorable",
  challenging: "Challenging",
  neutral: "Neutral",
};
