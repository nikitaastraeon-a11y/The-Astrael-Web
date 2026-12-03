import { useState, useEffect, useRef } from "react";
import { astraeonApi } from "@/lib/astraeonApi";

export interface PlanetPosition {
  name: string;
  sign: string;           // Vedic sidereal sign from API
  celestial_sign: string; // Tropical/celestial zodiac sign (for star map)
  sign_id: number;
  degree_in_sign: number;
  absolute_degree: number;
  tropical_degree: number; // Tropical ecliptic longitude
  is_retrograde: boolean;
  nakshatra: string;
  ra: number;
  dec: number;
}

const PLANET_COLORS: Record<string, string> = {
  Sun: "#FFD700",
  Moon: "#C0C0C0",
  Mars: "#FF4500",
  Mercury: "#7CFC00",
  Jupiter: "#FFA500",
  Venus: "#FF69B4",
  Saturn: "#87CEEB",
  Rahu: "#8B008B",
  Ketu: "#A0522D",
};

export const getPlanetColor = (name: string) => PLANET_COLORS[name] || "#FFFFFF";

// Tropical zodiac signs by 30° segments
const TROPICAL_SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer",
  "Leo", "Virgo", "Libra", "Scorpio",
  "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

/** Derive the tropical (Western/celestial) zodiac sign from tropical ecliptic longitude */
function getTropicalSign(tropicalDegree: number): string {
  const normalized = ((tropicalDegree % 360) + 360) % 360;
  const index = Math.floor(normalized / 30);
  return TROPICAL_SIGNS[index];
}

/** Get degree within sign for tropical */
function getTropicalDegreeInSign(tropicalDegree: number): number {
  const normalized = ((tropicalDegree % 360) + 360) % 360;
  return normalized % 30;
}

// Current Lahiri ayanamsha (approximate for 2024-2026, ~24.17°)
// This is refined from the rough 24° used before
const AYANAMSHA_LAHIRI = 24.17;

// Convert ecliptic longitude to approximate RA/Dec
// Ecliptic obliquity ~23.44°
function eclipticToEquatorial(eclLon: number): { ra: number; dec: number } {
  const eps = 23.44 * (Math.PI / 180);
  const lonRad = eclLon * (Math.PI / 180);

  const sinDec = Math.sin(lonRad) * Math.sin(eps);
  const dec = Math.asin(sinDec) * (180 / Math.PI);

  const y = Math.sin(lonRad) * Math.cos(eps);
  const x = Math.cos(lonRad);
  let ra = Math.atan2(y, x) * (180 / Math.PI);
  if (ra < 0) ra += 360;
  ra = ra / 15; // convert to hours

  return { ra, dec };
}

const CACHE_KEY = "the-astrael.positions.v2." + (process.env.NEXT_PUBLIC_ASTRO_DATA_MODE || "live");
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes for near-real-time
const REFRESH_INTERVAL = 5 * 60 * 1000; // auto-refresh every 5 minutes

export function usePlanetaryPositions() {
  const [planets, setPlanets] = useState<PlanetPosition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchPlanets = async (useCache = true) => {
    // Check cache
    if (useCache) {
      try {
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
          const { data, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < CACHE_DURATION) {
            setPlanets(data);
            setLastUpdated(new Date(timestamp));
            setLoading(false);
            return;
          }
        }
      } catch {}
    }

    const now = new Date();
    try {
      const data = await astraeonApi.chart({
        year: now.getUTCFullYear(),
        month: now.getUTCMonth() + 1,
        day: now.getUTCDate(),
        hour: now.getUTCHours(),
        minute: now.getUTCMinutes(),
        lat: 51.5,
        lng: -0.12,
        tz_str: "UTC",
      });

      const mapped: PlanetPosition[] = (data.planets || []).map((p: any) => {
        // API returns sidereal `longitude`; tropical = sidereal + Lahiri ayanamsha
        const siderealLon = p.longitude ?? p.absolute_degree ?? 0;
        const tropicalLon = (siderealLon + AYANAMSHA_LAHIRI) % 360;
        const { ra, dec } = eclipticToEquatorial(tropicalLon);
        const celestialSign = getTropicalSign(tropicalLon);

        return {
          name: p.name,
          sign: p.sign,
          celestial_sign: celestialSign,
          sign_id: p.sign_id,
          degree_in_sign: p.degree_in_sign,
          absolute_degree: siderealLon,
          tropical_degree: tropicalLon,
          is_retrograde: p.is_retrograde,
          nakshatra: p.nakshatra,
          ra,
          dec,
        };
      });

      setPlanets(mapped);
      setLastUpdated(new Date());
      setError(null);
      localStorage.setItem(CACHE_KEY, JSON.stringify({ data: mapped, timestamp: Date.now() }));
    } catch (e: any) {
      console.error("Failed to fetch planetary positions:", e);
      setError("Could not load planetary positions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlanets(true);

    // Auto-refresh
    intervalRef.current = setInterval(() => {
      fetchPlanets(false);
    }, REFRESH_INTERVAL);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return { planets, loading, error, lastUpdated, refetch: () => fetchPlanets(false) };
}
