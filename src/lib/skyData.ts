/**
 * skyData — lightweight live astronomical readouts for the HUD.
 * These are good-enough approximations for an ambient instrument display
 * (not for actual chart calculation — that's the Swiss Ephemeris API's job).
 */

const RASI = [
  "Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya",
  "Tula", "Vrischika", "Dhanu", "Makara", "Kumbha", "Meena",
];
const RASI_GLYPH = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

// Reference longitude (Nagpur — the app's default birthplace) for sidereal time.
const REF_LON = 79.0882;

const norm360 = (d: number) => ((d % 360) + 360) % 360;

export interface SkyNow {
  jd: number;            // Julian Date
  jdStr: string;
  lst: string;           // Local Sidereal Time HH:MM:SS
  ayanamsa: string;      // Lahiri ayanamsa, degrees
  moonPhase: number;     // 0..1
  moonIllum: number;     // 0..100 %
  moonGlyph: string;
  sunSign: string;
  sunGlyph: string;
  sunDeg: string;        // degrees within sidereal sign
  utc: string;           // HH:MM:SS UTC
}

const moonGlyphFor = (phase: number) => {
  // 0=new, .25=first quarter, .5=full, .75=last quarter
  const glyphs = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"];
  return glyphs[Math.round(phase * 8) % 8];
};

export const computeSky = (now: Date = new Date()): SkyNow => {
  const unix = now.getTime() / 1000;
  const jd = 2440587.5 + unix / 86400;
  const n = jd - 2451545.0; // days since J2000

  // GMST → LST
  const gmst = norm360(280.46061837 + 360.98564736629 * n);
  const lstDeg = norm360(gmst + REF_LON);
  const lstHours = lstDeg / 15;
  const lh = Math.floor(lstHours);
  const lm = Math.floor((lstHours - lh) * 60);
  const ls = Math.floor((((lstHours - lh) * 60) - lm) * 60);
  const lst = `${String(lh).padStart(2, "0")}:${String(lm).padStart(2, "0")}:${String(ls).padStart(2, "0")}`;

  // Lahiri ayanamsa (linear approximation)
  const ayan = 23.852 + (n / 365.25) * 0.013969;

  // Sun ecliptic longitude (low-precision) → sidereal sign
  const L = norm360(280.460 + 0.9856474 * n);
  const g = norm360(357.528 + 0.9856003 * n) * (Math.PI / 180);
  const lambda = norm360(L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g));
  const sidSun = norm360(lambda - ayan);
  const sunIdx = Math.floor(sidSun / 30);
  const sunDeg = sidSun - sunIdx * 30;

  // Moon phase
  const synodic = 29.530588853;
  const phase = (((jd - 2451550.1) / synodic) % 1 + 1) % 1;
  const illum = (1 - Math.cos(2 * Math.PI * phase)) / 2 * 100;

  const utc = now.toISOString().slice(11, 19);

  return {
    jd,
    jdStr: jd.toFixed(4),
    lst,
    ayanamsa: ayan.toFixed(3) + "°",
    moonPhase: phase,
    moonIllum: illum,
    moonGlyph: moonGlyphFor(phase),
    sunSign: RASI[sunIdx],
    sunGlyph: RASI_GLYPH[sunIdx],
    sunDeg: sunDeg.toFixed(1) + "°",
    utc,
  };
};
