// Birth-moon data for the "Moon phase you were born under" poster.
// Composes the accurate illuminated fraction / waxing flag from the poster
// astronomy engine with the Vedic tithi/paksha and the Moon's zodiac sign,
// plus a fixed near-side map of lunar maria and craters so the disc can be
// rendered as a real engraved Moon rather than a flat crescent.

import { siderealLongitude } from "@/lib/birthsky/zodiac";
import { moonPhase, eclipticLongitudes } from "@/lib/birthsky/astro";
import { SIGN_NAMES } from "@/lib/vedic";

const PHASE_NAMES = [
  "New Moon",
  "Waxing Crescent",
  "First Quarter",
  "Waxing Gibbous",
  "Full Moon",
  "Waning Gibbous",
  "Last Quarter",
  "Waning Crescent",
] as const;

// 30 tithis of a lunar month (Shukla 1-15, Krishna 1-15)
const TITHIS = [
  "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami",
  "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami",
  "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima",
  "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami",
  "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami",
  "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Amavasya",
];

// A short, poster-friendly line of meaning for each of the eight phases.
const PHASE_MEANING: Record<string, string> = {
  "New Moon": "Born on a dark sky. A beginning, a clean page, quiet intentions set before anyone was watching.",
  "Waxing Crescent": "The first sliver of returning light. A maker of momentum, drawn to what is only just starting.",
  "First Quarter": "Half lit, leaning forward. Born at the moment of decision, built to push through resistance.",
  "Waxing Gibbous": "Nearly full and still growing. A refiner and perfecter, restless until the thing is right.",
  "Full Moon": "Born under a sky at its brightest. Fully seen, deeply felt, carrying more light than you let on.",
  "Waning Gibbous": "The first turn toward release. A teller of truths, generous with what you have learned.",
  "Last Quarter": "Half lit and letting go. Born at the great exhale, made for closing chapters cleanly.",
  "Waning Crescent": "The last thread of light before the dark. An old soul, intuitive, at peace with endings.",
};

export interface BirthMoon {
  /** illuminated fraction, 0..1 */
  fraction: number;
  waxing: boolean;
  /** 0..1 through the synodic cycle (0 = new, 0.5 = full) */
  cycle: number;
  phaseIndex: number; // 0..7
  phaseName: string;
  meaning: string;
  illumPct: number; // 0..100
  ageDays: number; // days since new moon
  sign: string; // sidereal zodiac sign the Moon occupied
  signGlyph: string;
  tithi: string;
  tithiNumber: number; // 1..15 within the paksha
  paksha: "Shukla" | "Krishna";
}

const SIGN_GLYPHS = [
  "♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓",
];

const SYNODIC = 29.53058770576;

export function birthMoon(date: Date): BirthMoon {
  const { fraction, waxing, elongation } = moonPhase(date);
  // elongation (Moon - Sun, 0..360) maps directly to the synodic cycle
  const cycle = elongation / 360;
  const phaseIndex = Math.round(cycle * 8) % 8;
  const phaseName = PHASE_NAMES[phaseIndex];
  const ageDays = cycle * SYNODIC;

  const tithiIndex = Math.min(29, Math.floor(cycle * 30));
  const tithi = TITHIS[tithiIndex];
  const paksha: "Shukla" | "Krishna" = tithiIndex < 15 ? "Shukla" : "Krishna";
  const tithiNumber = (tithiIndex % 15) + 1;

  const moonLon = eclipticLongitudes(date).find((b) => b.name === "Moon")?.lon ?? 0;
  const signIndex = Math.floor(siderealLongitude(moonLon, date) / 30);

  return {
    fraction,
    waxing,
    cycle,
    phaseIndex,
    phaseName,
    meaning: PHASE_MEANING[phaseName],
    illumPct: Math.round(fraction * 100),
    ageDays: Math.round(ageDays * 10) / 10,
    sign: SIGN_NAMES[signIndex + 1],
    signGlyph: SIGN_GLYPHS[signIndex],
    tithi,
    tithiNumber,
    paksha,
  };
}

// ── Near-side lunar map ───────────────────────────────────────────────────
// Positions are in unit disc coordinates: x right, y down, radius 1. Values
// are hand-placed to read as the familiar face of the Moon, not surveyed.

export interface Mare {
  x: number;
  y: number;
  rx: number;
  ry: number;
  rot: number; // degrees
  depth: number; // 0..1 darkening strength
}

export const MARIA: Mare[] = [
  { x: -0.34, y: -0.36, rx: 0.30, ry: 0.24, rot: -18, depth: 0.9 },  // Imbrium
  { x: 0.06, y: -0.40, rx: 0.19, ry: 0.19, rot: 0, depth: 0.85 },    // Serenitatis
  { x: 0.30, y: -0.16, rx: 0.20, ry: 0.17, rot: 22, depth: 0.9 },    // Tranquillitatis
  { x: 0.62, y: -0.26, rx: 0.11, ry: 0.10, rot: 0, depth: 0.8 },     // Crisium
  { x: 0.46, y: 0.10, rx: 0.13, ry: 0.16, rot: 8, depth: 0.82 },     // Fecunditatis
  { x: 0.28, y: 0.26, rx: 0.10, ry: 0.12, rot: 0, depth: 0.75 },     // Nectaris
  { x: -0.14, y: 0.40, rx: 0.16, ry: 0.12, rot: 6, depth: 0.78 },    // Nubium
  { x: -0.46, y: 0.34, rx: 0.11, ry: 0.11, rot: 0, depth: 0.7 },     // Humorum
  { x: -0.62, y: -0.04, rx: 0.16, ry: 0.34, rot: -6, depth: 0.72 },  // Procellarum
  { x: -0.30, y: 0.02, rx: 0.10, ry: 0.14, rot: -10, depth: 0.6 },   // Cognitum bridge
];

export interface Crater {
  x: number;
  y: number;
  r: number;
  rays: boolean;
}

export const CRATERS: Crater[] = [
  { x: -0.08, y: 0.60, r: 0.055, rays: true },   // Tycho
  { x: -0.24, y: -0.04, r: 0.05, rays: true },   // Copernicus
  { x: -0.50, y: -0.06, r: 0.035, rays: true },  // Kepler
  { x: -0.62, y: -0.22, r: 0.03, rays: false },  // Aristarchus
  { x: 0.16, y: 0.50, r: 0.03, rays: false },    // Maurolycus
  { x: -0.02, y: -0.66, r: 0.028, rays: false }, // Plato
  { x: 0.44, y: 0.42, r: 0.026, rays: false },   // Petavius
];

// ── Small color helpers so the disc can be shaded across every theme ──────

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const s = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [
    parseInt(s.slice(0, 2), 16),
    parseInt(s.slice(2, 4), 16),
    parseInt(s.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Blend two hex colors, t=0 -> a, t=1 -> b. */
export function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

/** Perceived luminance 0..1, used to tell dark-ground themes from light ones. */
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
