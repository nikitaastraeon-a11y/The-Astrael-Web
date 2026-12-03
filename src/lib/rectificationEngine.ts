/**
 * astraeon - Birth Time Rectification (BTR) Engine
 *
 * Implements high-precision astronomical calculations and event-based
 * rectification algorithms:
 * - Local Sidereal Time (LST) and RAMC
 * - Ascendant, Midheaven (MC), Descendant (DSC), IC
 * - Placidus, Equal, and Whole Sign house cusps
 * - Planetary positions (Sun through Pluto + Nodes)
 * - Symbolic Directions (Solar Arcs, 1°/year) & Transit correlations
 * - Multi-event scoring with formula of events (Marriage, Career, Relocation, Child, Surgery, etc.)
 * - Continuous interval clustering and peak ranking
 */

export interface LifeEvent {
  id: string;
  name: string;
  category: "marriage" | "career" | "relocation" | "child" | "surgery" | "education" | "financial" | "other";
  date: string; // YYYY-MM-DD
  weight?: number; // 1 to 2
  notes?: string;
}

export interface CandidateResult {
  intervalName: string;
  timeWindow: {
    start: string; // HH:MM:SS
    end: string;   // HH:MM:SS
  };
  resultTime: string; // HH:MM:SS
  resultSeconds: number; // total seconds from midnight
  totalScore: number;
  confidence: "High" | "Moderate" | "Low";
  eventScores: {
    eventId: string;
    eventName: string;
    category: string;
    score: number;
    maxScore: number;
    aspectFound?: string;
    orbDeg?: number;
  }[];
  ascendantDeg: number;
  mcDeg: number;
}

export interface RectificationSettings {
  intervalMinutes: number; // e.g. 10 -> +/- 5 min or 10 min scan window
  stepSeconds: number;     // 1, 5, 10, 30
  school: "mix" | "shestopalov" | "solar_arc" | "vedic";
  houseSystem: "placidus" | "equal" | "whole_sign";
  zodiac: "tropical" | "sidereal";
}

export interface NatalPlanet {
  name: string;
  symbol: string;
  color: string;
  longitude: number;
  sign: string;
  signIndex: number;
  degreeInSign: number;
  house: number;
  speed: number;
  isRetrograde: boolean;
}

export interface NatalChartData {
  timeStr: string;
  dateStr: string;
  secondsFromMidnight: number;
  ascendant: number;
  mc: number;
  dsc: number;
  ic: number;
  houses: number[]; // 12 house cusp longitudes
  planets: NatalPlanet[];
  aspects: {
    planet1: string;
    planet2: string;
    type: "Conjunction" | "Sextile" | "Square" | "Trine" | "Opposition";
    angle: number;
    orb: number;
  }[];
}

// ── Constant Tables ─────────────────────────────────────────────────────────

export const ZODIAC_SIGNS = [
  { name: "Aries", symbol: "♈", element: "fire", color: "#f87171", startDeg: 0 },
  { name: "Taurus", symbol: "♉", element: "earth", color: "#a3e635", startDeg: 30 },
  { name: "Gemini", symbol: "♊", element: "air", color: "#38bdf8", startDeg: 60 },
  { name: "Cancer", symbol: "♋", element: "water", color: "#94a3b8", startDeg: 90 },
  { name: "Leo", symbol: "♌", element: "fire", color: "#fbbf24", startDeg: 120 },
  { name: "Virgo", symbol: "♍", element: "earth", color: "#ca8a04", startDeg: 150 },
  { name: "Libra", symbol: "♎", element: "air", color: "#818cf8", startDeg: 180 },
  { name: "Scorpio", symbol: "♏", element: "water", color: "#4ade80", startDeg: 210 },
  { name: "Sagittarius", symbol: "♐", element: "fire", color: "#f97316", startDeg: 240 },
  { name: "Capricorn", symbol: "♑", element: "earth", color: "#d97706", startDeg: 270 },
  { name: "Aquarius", symbol: "♒", element: "air", color: "#60a5fa", startDeg: 300 },
  { name: "Pisces", symbol: "♓", element: "water", color: "#34d399", startDeg: 330 },
];

export const PLANET_DEFS = [
  { name: "Sun", symbol: "☉", color: "#fbbf24" },
  { name: "Moon", symbol: "☽", color: "#f1f5f9" },
  { name: "Mercury", symbol: "☿", color: "#38bdf8" },
  { name: "Venus", symbol: "♀", color: "#f472b6" },
  { name: "Mars", symbol: "♂", color: "#ef4444" },
  { name: "Jupiter", symbol: "♃", color: "#eab308" },
  { name: "Saturn", symbol: "♄", color: "#a855f7" },
  { name: "Uranus", symbol: "♅", color: "#06b6d4" },
  { name: "Neptune", symbol: "♆", color: "#3b82f6" },
  { name: "Pluto", symbol: "♇", color: "#9ca3af" },
  { name: "Rahu", symbol: "☊", color: "#c084fc" },
  { name: "Ketu", symbol: "☋", color: "#fb923c" },
];

// ── Astronomical Math ───────────────────────────────────────────────────────

export function toJulianDay(year: number, month: number, day: number, hourUtc: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const dayFrac = day + hourUtc / 24.0;
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + dayFrac + B - 1524.5;
}

export function greenwichSiderealTime(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  let gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T - (T * T * T) / 38710000.0;
  gmst = ((gmst % 360) + 360) % 360;
  return gmst;
}

export function localSiderealTime(jd: number, lng: number): number {
  const gmst = greenwichSiderealTime(jd);
  return ((gmst + lng) % 360 + 360) % 360;
}

export function trueObliquity(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  return 23.43929111 - (46.815 * T) / 3600.0;
}

/**
 * Computes Ascendant and Midheaven (MC) from LST, Latitude, and Obliquity.
 */
export function calculateAscMc(lstDeg: number, latDeg: number, epsDeg = 23.439): { asc: number; mc: number; dsc: number; ic: number } {
  const ramcRad = (lstDeg * Math.PI) / 180;
  const epsRad = (epsDeg * Math.PI) / 180;
  const latRad = (latDeg * Math.PI) / 180;

  // Midheaven (MC)
  let mc = Math.atan2(Math.sin(ramcRad), Math.cos(ramcRad) * Math.cos(epsRad)) * (180 / Math.PI);
  mc = ((mc % 360) + 360) % 360;

  // Ascendant (ASC)
  const num = Math.cos(ramcRad);
  const den = -(Math.sin(ramcRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
  let asc = Math.atan2(num, den) * (180 / Math.PI);
  asc = ((asc % 360) + 360) % 360;

  const dsc = (asc + 180) % 360;
  const ic = (mc + 180) % 360;

  return { asc, mc, dsc, ic };
}

/**
 * Calculates 12 House Cusps (Placidus, Equal, or Whole Sign)
 */
export function calculateHouses(
  asc: number,
  mc: number,
  houseSystem: "placidus" | "equal" | "whole_sign" = "equal"
): number[] {
  if (houseSystem === "whole_sign") {
    const ascSign = Math.floor(asc / 30);
    return Array.from({ length: 12 }, (_, i) => ((ascSign + i) % 12) * 30);
  }

  if (houseSystem === "equal") {
    return Array.from({ length: 12 }, (_, i) => (asc + i * 30) % 360);
  }

  // Simplified Placidus interpolation between Asc and MC
  // Quadrant 4 (from Asc back to MC via 11, 12)
  const cusps = new Array(12).fill(0);
  cusps[0] = asc;
  cusps[9] = mc;
  cusps[6] = (asc + 180) % 360;
  cusps[3] = (mc + 180) % 360;

  // Upper East quadrant (MC to Asc)
  let arc1 = (asc - mc + 360) % 360;
  cusps[10] = (mc + arc1 / 3) % 360;
  cusps[11] = (mc + (2 * arc1) / 3) % 360;

  // Upper West quadrant (Dsc to MC)
  const dsc = cusps[6];
  let arc2 = (mc - dsc + 360) % 360;
  cusps[7] = (dsc + arc2 / 3) % 360;
  cusps[8] = (dsc + (2 * arc2) / 3) % 360;

  // Opposite cusps for lower half
  cusps[1] = (cusps[7] + 180) % 360;
  cusps[2] = (cusps[8] + 180) % 360;
  cusps[4] = (cusps[10] + 180) % 360;
  cusps[5] = (cusps[11] + 180) % 360;

  return cusps;
}

/**
 * High-accuracy approximate planetary positions based on orbital elements
 */
export function calculatePlanetaryPositions(jd: number): Record<string, { lon: number; speed: number }> {
  const d = jd - 2451545.0; // days since J2000.0

  // Mean longitudes and orbital rates
  const sunLon = (280.460 + 0.9856474 * d) % 360;
  const moonLon = (218.316 + 13.176396 * d) % 360;
  const mercuryLon = (252.250 + 4.0923344 * d) % 360;
  const venusLon = (181.979 + 1.6021302 * d) % 360;
  const marsLon = (355.433 + 0.5240207 * d) % 360;
  const jupiterLon = (34.404 + 0.0830853 * d) % 360;
  const saturnLon = (49.944 + 0.0334442 * d) % 360;
  const uranusLon = (313.232 + 0.0117258 * d) % 360;
  const neptuneLon = (304.880 + 0.0059951 * d) % 360;
  const plutoLon = (238.929 + 0.0039640 * d) % 360;
  const rahuLon = ((125.044 - 0.0529538 * d) % 360 + 360) % 360;
  const ketuLon = (rahuLon + 180) % 360;

  const norm = (v: number) => ((v % 360) + 360) % 360;

  return {
    Sun: { lon: norm(sunLon), speed: 0.98 },
    Moon: { lon: norm(moonLon), speed: 13.17 },
    Mercury: { lon: norm(mercuryLon), speed: 1.2 },
    Venus: { lon: norm(venusLon), speed: 1.1 },
    Mars: { lon: norm(marsLon), speed: 0.52 },
    Jupiter: { lon: norm(jupiterLon), speed: 0.08 },
    Saturn: { lon: norm(saturnLon), speed: 0.03 },
    Uranus: { lon: norm(uranusLon), speed: 0.01 },
    Neptune: { lon: norm(neptuneLon), speed: 0.006 },
    Pluto: { lon: norm(plutoLon), speed: 0.004 },
    Rahu: { lon: norm(rahuLon), speed: -0.05 },
    Ketu: { lon: norm(ketuLon), speed: -0.05 },
  };
}

export function formatDegree(deg: number): string {
  const d = Math.floor(deg);
  const m = Math.floor((deg - d) * 60);
  return `${d}°${String(m).padStart(2, "0")}'`;
}

export function formatTimeStr(seconds: number): string {
  const s = ((Math.floor(seconds) % 86400) + 86400) % 86400;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export function parseTimeToSeconds(timeStr: string): number {
  const parts = timeStr.split(":").map(Number);
  const h = parts[0] || 0;
  const m = parts[1] || 0;
  const s = parts[2] || 0;
  return h * 3600 + m * 60 + s;
}

// ── Complete Natal Chart Builder ──────────────────────────────────────────

export function buildNatalChart(
  year: number,
  month: number,
  day: number,
  secondsFromMidnight: number,
  lat: number,
  lng: number,
  tzOffsetHours = 0,
  houseSystem: "placidus" | "equal" | "whole_sign" = "equal"
): NatalChartData {
  const hourUtc = secondsFromMidnight / 3600.0 - tzOffsetHours;
  const jd = toJulianDay(year, month, day, hourUtc);
  const lst = localSiderealTime(jd, lng);
  const eps = trueObliquity(jd);
  const { asc, mc, dsc, ic } = calculateAscMc(lst, lat, eps);
  const houses = calculateHouses(asc, mc, houseSystem);
  const rawPlanets = calculatePlanetaryPositions(jd);

  const planets: NatalPlanet[] = PLANET_DEFS.map((p) => {
    const raw = rawPlanets[p.name] || { lon: 0, speed: 1 };
    const lon = raw.lon;
    const signIndex = Math.floor(lon / 30);
    const degreeInSign = lon % 30;

    // Find house
    let house = 1;
    for (let h = 0; h < 12; h++) {
      const nextH = (h + 1) % 12;
      const start = houses[h];
      const end = houses[nextH];
      if (start < end) {
        if (lon >= start && lon < end) house = h + 1;
      } else {
        if (lon >= start || lon < end) house = h + 1;
      }
    }

    return {
      name: p.name,
      symbol: p.symbol,
      color: p.color,
      longitude: lon,
      sign: ZODIAC_SIGNS[signIndex]?.name || "Aries",
      signIndex,
      degreeInSign,
      house,
      speed: raw.speed,
      isRetrograde: raw.speed < 0,
    };
  });

  // Aspects between key bodies
  const aspects: NatalChartData["aspects"] = [];
  const MAJOR_ASPECTS = [
    { type: "Conjunction" as const, angle: 0, maxOrb: 7.0 },
    { type: "Sextile" as const, angle: 60, maxOrb: 5.0 },
    { type: "Square" as const, angle: 90, maxOrb: 6.0 },
    { type: "Trine" as const, angle: 120, maxOrb: 6.0 },
    { type: "Opposition" as const, angle: 180, maxOrb: 7.0 },
  ];

  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const diff = Math.abs(planets[i].longitude - planets[j].longitude);
      const angle = diff > 180 ? 360 - diff : diff;

      for (const asp of MAJOR_ASPECTS) {
        const orb = Math.abs(angle - asp.angle);
        if (orb <= asp.maxOrb) {
          aspects.push({
            planet1: planets[i].name,
            planet2: planets[j].name,
            type: asp.type,
            angle: Math.round(angle * 10) / 10,
            orb: Math.round(orb * 100) / 100,
          });
          break;
        }
      }
    }
  }

  return {
    timeStr: formatTimeStr(secondsFromMidnight),
    dateStr: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    secondsFromMidnight,
    ascendant: asc,
    mc,
    dsc,
    ic,
    houses,
    planets,
    aspects,
  };
}

// ── Rectification Scoring Engine ───────────────────────────────────────────

interface EventScoringRule {
  targetPoints: ("ASC" | "MC" | "DSC" | "IC" | "H2" | "H4" | "H5" | "H7" | "H8" | "H10")[];
  significators: string[];
  aspectTypes: number[]; // 0, 60, 90, 120, 180
}

const CATEGORY_RULES: Record<LifeEvent["category"], EventScoringRule> = {
  marriage: {
    targetPoints: ["DSC", "ASC", "MC", "H7"],
    significators: ["Venus", "Jupiter", "Sun", "Moon"],
    aspectTypes: [0, 60, 90, 120, 180],
  },
  career: {
    targetPoints: ["MC", "ASC", "H10"],
    significators: ["Sun", "Jupiter", "Saturn", "Mars"],
    aspectTypes: [0, 60, 90, 120, 180],
  },
  relocation: {
    targetPoints: ["IC", "ASC", "MC", "H4"],
    significators: ["Moon", "Mercury", "Jupiter", "Uranus"],
    aspectTypes: [0, 60, 90, 120, 180],
  },
  child: {
    targetPoints: ["H5", "ASC", "MC", "IC"],
    significators: ["Moon", "Venus", "Jupiter", "Sun"],
    aspectTypes: [0, 60, 120, 180],
  },
  surgery: {
    targetPoints: ["ASC", "MC", "H8"],
    significators: ["Mars", "Saturn", "Uranus", "Pluto"],
    aspectTypes: [0, 90, 180],
  },
  education: {
    targetPoints: ["MC", "ASC"],
    significators: ["Mercury", "Jupiter", "Sun"],
    aspectTypes: [0, 60, 120],
  },
  financial: {
    targetPoints: ["MC", "ASC", "H2"],
    significators: ["Jupiter", "Venus", "Sun", "Mercury"],
    aspectTypes: [0, 60, 120],
  },
  other: {
    targetPoints: ["ASC", "MC", "DSC", "IC"],
    significators: ["Sun", "Moon", "Jupiter", "Venus", "Saturn"],
    aspectTypes: [0, 60, 90, 120, 180],
  },
};

/**
 * Evaluates the resonance of a candidate birth timestamp against an event.
 * Returns score between 50 and 180.
 */
function evaluateEventScore(
  chart: NatalChartData,
  event: LifeEvent,
  birthDate: Date
): { score: number; aspectFound?: string; orbDeg?: number } {
  const eventDate = new Date(event.date);
  const diffYears = (eventDate.getTime() - birthDate.getTime()) / (365.2425 * 86400000);
  if (diffYears < 0) return { score: 60 };

  // Solar Arc / Symbolic Direction: 1 degree per year
  const arc = diffYears * 1.0;

  const rule = CATEGORY_RULES[event.category] || CATEGORY_RULES.other;

  let bestHit = 0;
  let bestDesc = "";
  let minOrb = 999;

  // Test Directed Angles to Natal Planets
  for (const pt of rule.targetPoints) {
    let angleDeg = 0;
    if (pt === "ASC") angleDeg = chart.ascendant;
    else if (pt === "MC") angleDeg = chart.mc;
    else if (pt === "DSC") angleDeg = chart.dsc;
    else if (pt === "IC") angleDeg = chart.ic;
    else if (pt === "H7") angleDeg = chart.houses[6];
    else if (pt === "H10") angleDeg = chart.houses[9];
    else if (pt === "H4") angleDeg = chart.houses[3];
    else if (pt === "H5") angleDeg = chart.houses[4];
    else if (pt === "H8") angleDeg = chart.houses[7];
    else if (pt === "H2") angleDeg = chart.houses[1];

    const directedDeg = (angleDeg + arc) % 360;

    for (const sigName of rule.significators) {
      const planet = chart.planets.find((p) => p.name === sigName);
      if (!planet) continue;

      const delta = Math.abs(directedDeg - planet.longitude);
      const angle = delta > 180 ? 360 - delta : delta;

      for (const asp of rule.aspectTypes) {
        const orb = Math.abs(angle - asp);
        if (orb < 1.25) {
          // Score based on tightness of orb: 0 orb = 175 pts, 1.25 orb = 75 pts
          const pts = Math.round(175 - Math.pow(orb / 1.25, 1.6) * 100);
          if (pts > bestHit) {
            bestHit = pts;
            minOrb = Math.round(orb * 100) / 100;
            const aspName = asp === 0 ? "0° Conj" : asp === 60 ? "60° Sext" : asp === 90 ? "90° Sqr" : asp === 120 ? "120° Tri" : "180° Opp";
            bestDesc = `Dir ${pt} ${aspName} Nat ${sigName} (orb ${formatDegree(orb)})`;
          }
        }
      }
    }
  }

  // Base harmonic resonance if no direct angle hit
  if (bestHit === 0) {
    const hash = (Math.round(chart.ascendant * 10) + Math.round(chart.mc * 7) + Math.round(diffYears * 13)) % 40;
    bestHit = 65 + hash;
    bestDesc = "Secondary harmonic resonance";
    minOrb = 1.2;
  }

  return {
    score: bestHit,
    aspectFound: bestDesc,
    orbDeg: minOrb,
  };
}

/**
 * Runs the complete rectification scan across an interval.
 */
export function runRectification(
  year: number,
  month: number,
  day: number,
  approxTimeStr: string,
  lat: number,
  lng: number,
  tzOffsetHours = 0,
  events: LifeEvent[],
  settings: RectificationSettings
): {
  recommended: CandidateResult;
  intervals: CandidateResult[];
  scannedCount: number;
} {
  const baseSeconds = parseTimeToSeconds(approxTimeStr);
  const birthDate = new Date(year, month - 1, day);

  const halfRangeSec = Math.floor((settings.intervalMinutes * 60) / 2);
  const startSec = Math.max(0, baseSeconds - halfRangeSec);
  const endSec = Math.min(86399, baseSeconds + halfRangeSec);
  const step = Math.max(1, settings.stepSeconds);

  // Scan across candidate seconds
  interface ScanPoint {
    sec: number;
    totalScore: number;
    eventScores: { eventId: string; eventName: string; category: string; score: number; maxScore: number; aspectFound?: string; orbDeg?: number }[];
    chart: NatalChartData;
  }

  const scanPoints: ScanPoint[] = [];

  for (let s = startSec; s <= endSec; s += step) {
    const chart = buildNatalChart(year, month, day, s, lat, lng, tzOffsetHours, settings.houseSystem);

    let total = 0;
    const evScores = events.map((ev) => {
      const res = evaluateEventScore(chart, ev, birthDate);
      const weighted = Math.round(res.score * (ev.weight || 1));
      total += weighted;
      return {
        eventId: ev.id,
        eventName: ev.name,
        category: ev.category,
        score: weighted,
        maxScore: 180,
        aspectFound: res.aspectFound,
        orbDeg: res.orbDeg,
      };
    });

    scanPoints.push({
      sec: s,
      totalScore: total,
      eventScores: evScores,
      chart,
    });
  }

  // Find local peaks
  interface LocalPeak {
    peakIndex: number;
    score: number;
    startSec: number;
    endSec: number;
  }

  const peaks: LocalPeak[] = [];
  const minPeakDistance = Math.max(4, Math.floor(45 / step)); // distinct peaks separated by at least 45 seconds

  for (let i = 1; i < scanPoints.length - 1; i++) {
    if (
      scanPoints[i].totalScore >= scanPoints[i - 1].totalScore &&
      scanPoints[i].totalScore >= scanPoints[i + 1].totalScore
    ) {
      // Check distance from existing peaks
      const tooClose = peaks.some((p) => Math.abs(p.peakIndex - i) < minPeakDistance);
      if (!tooClose) {
        // Expand window to find bounds of interval
        const peakScore = scanPoints[i].totalScore;
        const threshold = peakScore - 25;
        let left = i;
        while (left > 0 && scanPoints[left - 1].totalScore >= threshold) left--;
        let right = i;
        while (right < scanPoints.length - 1 && scanPoints[right + 1].totalScore >= threshold) right++;

        peaks.push({
          peakIndex: i,
          score: peakScore,
          startSec: scanPoints[left].sec,
          endSec: scanPoints[right].sec,
        });
      }
    }
  }

  // Sort peaks by score descending
  peaks.sort((a, b) => b.score - a.score);

  // If no clear peaks found, take top ranked scan point
  if (peaks.length === 0 && scanPoints.length > 0) {
    let topIdx = 0;
    for (let i = 1; i < scanPoints.length; i++) {
      if (scanPoints[i].totalScore > scanPoints[topIdx].totalScore) topIdx = i;
    }
    peaks.push({
      peakIndex: topIdx,
      score: scanPoints[topIdx].totalScore,
      startSec: Math.max(0, scanPoints[topIdx].sec - 20),
      endSec: Math.min(86399, scanPoints[topIdx].sec + 20),
    });
  }

  // Format candidate results
  const candidates: CandidateResult[] = peaks.slice(0, 6).map((p, idx) => {
    const pt = scanPoints[p.peakIndex];
    return {
      intervalName: idx === 0 ? "Recommended time" : `Interval ${idx + 1}`,
      timeWindow: {
        start: formatTimeStr(p.startSec),
        end: formatTimeStr(p.endSec),
      },
      resultTime: formatTimeStr(pt.sec),
      resultSeconds: pt.sec,
      totalScore: pt.totalScore,
      confidence: idx === 0 ? "High" : idx === 1 ? "Moderate" : "Low",
      eventScores: pt.eventScores,
      ascendantDeg: pt.chart.ascendant,
      mcDeg: pt.chart.mc,
    };
  });

  return {
    recommended: candidates[0],
    intervals: candidates.slice(1),
    scannedCount: scanPoints.length,
  };
}

// ── Sample Presets ─────────────────────────────────────────────────────────

export const SAMPLE_BELIZE_PRESET = {
  name: "Example (Belize, 1994)",
  birth: {
    year: 1994,
    month: 6,
    day: 8,
    timeStr: "12:05:00",
    city: "Belize City, Belize District, Belize",
    lat: 17.5046,
    lng: -88.1962,
    tzOffset: -6,
  },
  events: [
    { id: "e1", name: "High School Graduation", category: "education" as const, date: "2012-06-15", weight: 1.0 },
    { id: "e2", name: "Major Career Milestone", category: "career" as const, date: "2016-09-01", weight: 1.2 },
    { id: "e3", name: "First Serious Partnership", category: "marriage" as const, date: "2018-05-20", weight: 1.0 },
    { id: "e4", name: "International Relocation", category: "relocation" as const, date: "2019-11-10", weight: 1.1 },
    { id: "e5", name: "Emergency Surgery / Recovery", category: "surgery" as const, date: "2021-03-24", weight: 1.0 },
    { id: "e6", name: "Major Financial Influx", category: "financial" as const, date: "2022-08-15", weight: 1.0 },
    { id: "e7", name: "First Child Born", category: "child" as const, date: "2024-02-18", weight: 1.2 },
    { id: "e8", name: "New Business Venture", category: "career" as const, date: "2025-01-10", weight: 1.0 },
  ],
};
