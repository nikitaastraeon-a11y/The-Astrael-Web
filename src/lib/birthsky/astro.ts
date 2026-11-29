// Astronomy engine for the Birth Sky poster.
// All positions are computed for a real date/time/place: stars from the
// Yale-derived catalog (RA/Dec of epoch J2000), Sun/Moon/planets from
// Paul Schlyter's low-precision elements (fine at poster scale).

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

export interface AltAz {
  alt: number; // degrees above horizon
  az: number;  // degrees from North, clockwise through East
}

export function julianDate(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/** Local sidereal time in degrees. */
export function lstDeg(date: Date, lonDeg: number): number {
  const JD = julianDate(date);
  const T = (JD - 2451545) / 36525;
  const gmst =
    ((280.46061837 +
      360.98564736629 * (JD - 2451545) +
      T * T * 0.000387933 -
      (T * T * T) / 38710000) %
      360 +
      360) %
    360;
  return (gmst + lonDeg + 360) % 360;
}

/** RA/Dec (degrees) to Alt/Az for an observer. */
export function raDecToAltAz(
  raDeg: number,
  decDeg: number,
  latDeg: number,
  lst: number
): AltAz {
  const HA = ((lst - raDeg + 360) % 360) * D2R;
  const dec = decDeg * D2R;
  const lat = latDeg * D2R;
  const sinAlt =
    Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(HA);
  const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const cosAlt = Math.cos(alt);
  let az = 0;
  if (Math.abs(cosAlt) > 1e-9) {
    const cosAz =
      (Math.sin(dec) - Math.sin(alt) * Math.sin(lat)) / (cosAlt * Math.cos(lat));
    az = Math.acos(Math.max(-1, Math.min(1, cosAz))) * R2D;
    if (Math.sin(HA) > 0) az = 360 - az;
  }
  return { alt: alt * R2D, az };
}

/**
 * Stereographic projection of the visible hemisphere, zenith at center,
 * horizon at radius R. North up, East to the LEFT (true "looking up" view).
 */
export function projectAltAz(alt: number, az: number, R: number) {
  const z = (90 - alt) * D2R; // zenith distance
  const r = R * Math.tan(z / 2);
  const a = az * D2R;
  return { x: -r * Math.sin(a), y: -r * Math.cos(a), r };
}

/** One-shot: RA/Dec -> poster x/y (null if below the horizon cut). */
export function projectRaDec(
  raDeg: number,
  decDeg: number,
  latDeg: number,
  lst: number,
  R: number,
  minAlt = 0
) {
  const aa = raDecToAltAz(raDeg, decDeg, latDeg, lst);
  if (aa.alt < minAlt) return null;
  const p = projectAltAz(aa.alt, aa.az, R);
  return { x: p.x, y: p.y, alt: aa.alt, az: aa.az };
}

// ── Sun / Moon / planets — Schlyter low-precision elements ────────────────

interface Elements {
  N: number; i: number; w: number; a: number; e: number; M: number;
}

function rev(x: number) {
  return ((x % 360) + 360) % 360;
}

function elements(body: string, d: number): Elements {
  switch (body) {
    case "Mercury":
      return {
        N: rev(48.3313 + 3.24587e-5 * d), i: 7.0047 + 5.0e-8 * d,
        w: rev(29.1241 + 1.01444e-5 * d), a: 0.387098,
        e: 0.205635 + 5.59e-10 * d, M: rev(168.6562 + 4.0923344368 * d),
      };
    case "Venus":
      return {
        N: rev(76.6799 + 2.4659e-5 * d), i: 3.3946 + 2.75e-8 * d,
        w: rev(54.891 + 1.38374e-5 * d), a: 0.72333,
        e: 0.006773 - 1.302e-9 * d, M: rev(48.0052 + 1.6021302244 * d),
      };
    case "Mars":
      return {
        N: rev(49.5574 + 2.11081e-5 * d), i: 1.8497 - 1.78e-8 * d,
        w: rev(286.5016 + 2.92961e-5 * d), a: 1.523688,
        e: 0.093405 + 2.516e-9 * d, M: rev(18.6021 + 0.5240207766 * d),
      };
    case "Jupiter":
      return {
        N: rev(100.4542 + 2.76854e-5 * d), i: 1.303 - 1.557e-7 * d,
        w: rev(273.8777 + 1.64505e-5 * d), a: 5.20256,
        e: 0.048498 + 4.469e-9 * d, M: rev(19.895 + 0.0830853001 * d),
      };
    case "Saturn":
      return {
        N: rev(113.6634 + 2.3898e-5 * d), i: 2.4886 - 1.081e-7 * d,
        w: rev(339.3939 + 2.97661e-5 * d), a: 9.55475,
        e: 0.055546 - 9.499e-9 * d, M: rev(316.967 + 0.0334442282 * d),
      };
    case "Uranus":
      return {
        N: rev(74.0005 + 1.3978e-5 * d), i: 0.7733 + 1.9e-8 * d,
        w: rev(96.6612 + 3.0565e-5 * d), a: 19.18171 - 1.55e-8 * d,
        e: 0.047318 + 7.45e-9 * d, M: rev(142.5905 + 0.011725806 * d),
      };
    case "Neptune":
      return {
        N: rev(131.7806 + 3.0173e-5 * d), i: 1.77 - 2.55e-7 * d,
        w: rev(272.8461 - 6.027e-6 * d), a: 30.05826 + 3.313e-8 * d,
        e: 0.008606 + 2.15e-9 * d, M: rev(260.2471 + 0.005995147 * d),
      };
    default:
      throw new Error("unknown body " + body);
  }
}

function eccentricAnomaly(M: number, e: number): number {
  let E = M + e * R2D * Math.sin(M * D2R) * (1 + e * Math.cos(M * D2R));
  for (let k = 0; k < 10; k++) {
    const dE =
      (E - e * R2D * Math.sin(E * D2R) - M) / (1 - e * Math.cos(E * D2R));
    E -= dE;
    if (Math.abs(dE) < 1e-6) break;
  }
  return E;
}

/** Heliocentric ecliptic rectangular coords of a planet. */
function helio(el: Elements) {
  const E = eccentricAnomaly(el.M, el.e);
  const xv = el.a * (Math.cos(E * D2R) - el.e);
  const yv = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E * D2R);
  const v = Math.atan2(yv, xv) * R2D;
  const r = Math.sqrt(xv * xv + yv * yv);
  const N = el.N * D2R, i = el.i * D2R, vw = (v + el.w) * D2R;
  return {
    x: r * (Math.cos(N) * Math.cos(vw) - Math.sin(N) * Math.sin(vw) * Math.cos(i)),
    y: r * (Math.sin(N) * Math.cos(vw) + Math.cos(N) * Math.sin(vw) * Math.cos(i)),
    z: r * Math.sin(vw) * Math.sin(i),
  };
}

/** Sun's geocentric ecliptic position. */
function sunEcliptic(d: number) {
  const w = rev(282.9404 + 4.70935e-5 * d);
  const e = 0.016709 - 1.151e-9 * d;
  const M = rev(356.047 + 0.9856002585 * d);
  const E = eccentricAnomaly(M, e);
  const xv = Math.cos(E * D2R) - e;
  const yv = Math.sqrt(1 - e * e) * Math.sin(E * D2R);
  const v = Math.atan2(yv, xv) * R2D;
  const r = Math.sqrt(xv * xv + yv * yv);
  const lon = rev(v + w);
  return { lon, r, x: r * Math.cos(lon * D2R), y: r * Math.sin(lon * D2R) };
}

/** Moon's geocentric ecliptic lon/lat (with major perturbation terms). */
function moonEcliptic(d: number) {
  const N = rev(125.1228 - 0.0529538083 * d);
  const i = 5.1454;
  const w = rev(318.0634 + 0.1643573223 * d);
  const a = 60.2666;
  const e = 0.0549;
  const M = rev(115.3654 + 13.0649929509 * d);
  const E = eccentricAnomaly(M, e);
  const xv = a * (Math.cos(E * D2R) - e);
  const yv = a * Math.sqrt(1 - e * e) * Math.sin(E * D2R);
  const v = Math.atan2(yv, xv) * R2D;
  const r = Math.sqrt(xv * xv + yv * yv);
  const Nr = N * D2R, ir = i * D2R, vw = (v + w) * D2R;
  const x = r * (Math.cos(Nr) * Math.cos(vw) - Math.sin(Nr) * Math.sin(vw) * Math.cos(ir));
  const y = r * (Math.sin(Nr) * Math.cos(vw) + Math.cos(Nr) * Math.sin(vw) * Math.cos(ir));
  const z = r * Math.sin(vw) * Math.sin(ir);
  let lon = rev(Math.atan2(y, x) * R2D);
  let lat = Math.atan2(z, Math.sqrt(x * x + y * y)) * R2D;

  // main perturbations
  const Ms = rev(356.047 + 0.9856002585 * d);
  const ws = rev(282.9404 + 4.70935e-5 * d);
  const Ls = rev(Ms + ws);
  const Lm = rev(M + w + N);
  const D = rev(Lm - Ls);
  const F = rev(Lm - N);
  lon +=
    -1.274 * Math.sin((M - 2 * D) * D2R) +
    0.658 * Math.sin(2 * D * D2R) -
    0.186 * Math.sin(Ms * D2R) -
    0.059 * Math.sin((2 * M - 2 * D) * D2R) -
    0.057 * Math.sin((M - 2 * D + Ms) * D2R) +
    0.053 * Math.sin((M + 2 * D) * D2R) +
    0.046 * Math.sin((2 * D - Ms) * D2R) +
    0.041 * Math.sin((M - Ms) * D2R) -
    0.035 * Math.sin(D * D2R) -
    0.031 * Math.sin((M + Ms) * D2R);
  lat +=
    -0.173 * Math.sin((F - 2 * D) * D2R) -
    0.055 * Math.sin((M - F - 2 * D) * D2R) -
    0.046 * Math.sin((M + F - 2 * D) * D2R) +
    0.033 * Math.sin((F + 2 * D) * D2R) +
    0.017 * Math.sin((2 * M + F) * D2R);
  return { lon: rev(lon), lat, r };
}

function eclipticToRaDec(lon: number, lat: number, d: number) {
  const ecl = (23.4393 - 3.563e-7 * d) * D2R;
  const l = lon * D2R, b = lat * D2R;
  const x = Math.cos(l) * Math.cos(b);
  const y = Math.sin(l) * Math.cos(b);
  const z = Math.sin(b);
  const xe = x;
  const ye = y * Math.cos(ecl) - z * Math.sin(ecl);
  const ze = y * Math.sin(ecl) + z * Math.cos(ecl);
  return {
    ra: rev(Math.atan2(ye, xe) * R2D),
    dec: Math.atan2(ze, Math.sqrt(xe * xe + ye * ye)) * R2D,
  };
}

export interface BodyPosition {
  name: string;
  ra: number;
  dec: number;
}

/** Sample points along the true ecliptic (RA/Dec) for a given date's obliquity. */
export function eclipticCurvePoints(date: Date, step = 3): [number, number][] {
  const d = julianDate(date) - 2451543.5;
  const pts: [number, number][] = [];
  for (let lon = 0; lon <= 360; lon += step) {
    const { ra, dec } = eclipticToRaDec(lon, 0, d);
    pts.push([ra, dec]);
  }
  return pts;
}

/** Geocentric RA/Dec of Sun, Moon and the five visible planets. */
export function solarSystemBodies(date: Date): BodyPosition[] {
  const d = julianDate(date) - 2451543.5;
  const sun = sunEcliptic(d);
  const out: BodyPosition[] = [];

  const sunEq = eclipticToRaDec(sun.lon, 0, d);
  out.push({ name: "Sun", ...sunEq });

  const m = moonEcliptic(d);
  const moonEq = eclipticToRaDec(m.lon, m.lat, d);
  out.push({ name: "Moon", ...moonEq });

  for (const name of ["Mercury", "Venus", "Mars", "Jupiter", "Saturn"]) {
    const h = helio(elements(name, d));
    // geocentric = heliocentric planet + geocentric sun
    const gx = h.x + sun.x;
    const gy = h.y + sun.y;
    const gz = h.z;
    const lon = rev(Math.atan2(gy, gx) * R2D);
    const lat = Math.atan2(gz, Math.sqrt(gx * gx + gy * gy)) * R2D;
    out.push({ name, ...eclipticToRaDec(lon, lat, d) });
  }
  return out;
}

/** Pluto, Schlyter's curve fit (heliocentric, valid ~1900-2100). */
function plutoHelio(d: number) {
  const S = (50.03 + 0.033459652 * d) * D2R;
  const P = (238.95 + 0.003968789 * d) * D2R;
  const lon =
    238.9508 + 0.00400703 * d -
    19.799 * Math.sin(P) + 19.848 * Math.cos(P) +
    0.897 * Math.sin(2 * P) - 4.956 * Math.cos(2 * P) +
    0.61 * Math.sin(3 * P) + 1.211 * Math.cos(3 * P) -
    0.341 * Math.sin(4 * P) - 0.19 * Math.cos(4 * P) +
    0.128 * Math.sin(5 * P) - 0.034 * Math.cos(5 * P) -
    0.038 * Math.sin(6 * P) + 0.031 * Math.cos(6 * P) +
    0.02 * Math.sin(S - P) - 0.01 * Math.cos(S - P);
  const lat =
    -3.9082 -
    5.453 * Math.sin(P) - 14.975 * Math.cos(P) +
    3.527 * Math.sin(2 * P) + 1.673 * Math.cos(2 * P) -
    1.051 * Math.sin(3 * P) + 0.328 * Math.cos(3 * P) +
    0.179 * Math.sin(4 * P) - 0.292 * Math.cos(4 * P) +
    0.019 * Math.sin(5 * P) + 0.1 * Math.cos(5 * P) -
    0.031 * Math.sin(6 * P) - 0.026 * Math.cos(6 * P) +
    0.011 * Math.cos(S - P);
  const r =
    40.72 +
    6.68 * Math.sin(P) + 6.9 * Math.cos(P) -
    1.18 * Math.sin(2 * P) - 0.03 * Math.cos(2 * P) +
    0.15 * Math.sin(3 * P) - 0.14 * Math.cos(3 * P);
  const lo = lon * D2R, la = lat * D2R;
  return {
    x: r * Math.cos(lo) * Math.cos(la),
    y: r * Math.sin(lo) * Math.cos(la),
    z: r * Math.sin(la),
  };
}

export interface EclipticBody {
  name: string;
  /** geocentric tropical ecliptic longitude, degrees 0..360 */
  lon: number;
}

export const ECLIPTIC_BODY_NAMES = [
  "Sun", "Moon", "Mercury", "Venus", "Mars",
  "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto",
] as const;

/** Jupiter/Saturn/Uranus mutual perturbations in heliocentric longitude (deg). */
function giantPerturbation(name: string, d: number): number {
  const Mj = rev(19.895 + 0.0830853001 * d) * D2R;
  const Ms = rev(316.967 + 0.0334442282 * d) * D2R;
  const Mu = rev(142.5905 + 0.011725806 * d) * D2R;
  const s = Math.sin, c = Math.cos, r = D2R;
  if (name === "Jupiter")
    return (
      -0.332 * s(2 * Mj - 5 * Ms - 67.6 * r) - 0.056 * s(2 * Mj - 2 * Ms + 21 * r) +
      0.042 * s(3 * Mj - 5 * Ms + 21 * r) - 0.036 * s(Mj - 2 * Ms) +
      0.022 * c(Mj - Ms) + 0.023 * s(2 * Mj - 3 * Ms + 52 * r) -
      0.016 * s(Mj - 5 * Ms - 69 * r)
    );
  if (name === "Saturn")
    return (
      0.812 * s(2 * Mj - 5 * Ms - 67.6 * r) - 0.229 * c(2 * Mj - 4 * Ms - 2 * r) +
      0.119 * s(Mj - 2 * Ms - 3 * r) + 0.046 * s(2 * Mj - 6 * Ms - 69 * r) +
      0.014 * s(Mj - 3 * Ms + 32 * r)
    );
  if (name === "Uranus")
    return (
      0.04 * s(Ms - 2 * Mu + 6 * r) + 0.035 * s(Ms - 3 * Mu + 33 * r) -
      0.015 * s(Mj - Mu + 20 * r)
    );
  return 0;
}

/** Geocentric tropical ecliptic longitudes of Sun through Pluto. */
export function eclipticLongitudes(date: Date): EclipticBody[] {
  const d = julianDate(date) - 2451543.5;
  const sun = sunEcliptic(d);
  const out: EclipticBody[] = [{ name: "Sun", lon: sun.lon }];
  out.push({ name: "Moon", lon: moonEcliptic(d).lon });
  for (const name of ["Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"]) {
    const h = helio(elements(name, d));
    // apply longitude perturbations by rotating the heliocentric vector
    const dLon = giantPerturbation(name, d) * D2R;
    const hx = h.x * Math.cos(dLon) - h.y * Math.sin(dLon);
    const hy = h.x * Math.sin(dLon) + h.y * Math.cos(dLon);
    out.push({ name, lon: rev(Math.atan2(hy + sun.y, hx + sun.x) * R2D) });
  }
  const p = plutoHelio(d);
  out.push({ name: "Pluto", lon: rev(Math.atan2(p.y + sun.y, p.x + sun.x) * R2D) });
  return out;
}

/** Tropical Ascendant and Midheaven longitudes for a birth moment. */
export function ascendantMc(date: Date, latDeg: number, lonDeg: number) {
  const d = julianDate(date) - 2451543.5;
  const ecl = (23.4393 - 3.563e-7 * d) * D2R;
  const ramc = lstDeg(date, lonDeg) * D2R;
  const phi = latDeg * D2R;
  const mc = rev(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(ecl)) * R2D);
  const asc = rev(
    Math.atan2(
      Math.cos(ramc),
      -(Math.sin(ramc) * Math.cos(ecl) + Math.tan(phi) * Math.sin(ecl))
    ) * R2D
  );
  return { asc, mc };
}

// Lahiri (Chitrapaksha) ayanamsa, fit to The Astrael Swiss Ephemeris
// backend directly: two independently-derived points 50 years apart
// (rate 50.28"/yr, matching the standard Lahiri precession constant)
// plus a J2000 check, all agreeing with the live API to <0.01°.
const AYAN_REF_JD = 2440587.7708; // 1970-01-01 06:30 UT
const AYAN_REF_DEG = 23.4433;
const AYAN_RATE_DEG_PER_YEAR = 0.013967;

/** Tropical -> sidereal offset (degrees) for this business's Vedic/Lahiri chart system. */
export function lahiriAyanamsa(date: Date): number {
  const jd = julianDate(date);
  return AYAN_REF_DEG + (AYAN_RATE_DEG_PER_YEAR * (jd - AYAN_REF_JD)) / 365.25;
}

/** Moon illumination fraction (0..1) and whether it is waxing. */
export function moonPhase(date: Date) {
  const d = julianDate(date) - 2451543.5;
  const sun = sunEcliptic(d);
  const m = moonEcliptic(d);
  const elong = rev(m.lon - sun.lon);
  const fraction = (1 - Math.cos(elong * D2R)) / 2;
  return { fraction, waxing: elong < 180, elongation: elong };
}

/** Format ±dd.dddd° lat/lon as a poster coordinate line. */
export function formatCoords(lat: number, lon: number): string {
  const f = (v: number, pos: string, neg: string) => {
    const d = Math.abs(v);
    const deg = Math.floor(d);
    const min = Math.round((d - deg) * 60);
    return `${deg}°${String(min).padStart(2, "0")}'${v >= 0 ? pos : neg}`;
  };
  return `${f(lat, "N", "S")}  ${f(lon, "E", "W")}`;
}

export interface SkyBody {
  name: string;
  kind: "luminary" | "planet" | "dwarf" | "node";
  ra: number;           // degrees
  dec: number;          // degrees
  lon: number;          // geocentric tropical ecliptic longitude, degrees
  lat: number;          // geocentric ecliptic latitude, degrees
  mag: number;          // apparent visual magnitude (nodes: NaN)
  distanceAu: number;   // from Earth (nodes: NaN; Moon in AU too)
  retrograde: boolean;  // apparent longitude decreasing at this moment
  illumination?: number; // Moon only: 0 new … 1 full
  elongation?: number;   // Moon only: Sun–Moon separation, degrees
}

/** Visual magnitude (Schlyter) from heliocentric r, geocentric R and phase angle FV. */
function planetMagnitude(name: string, r: number, R: number, FV: number): number {
  const base = 5 * Math.log10(r * R);
  switch (name) {
    case "Mercury": return -0.36 + base + 0.027 * FV + 2.2e-13 * FV ** 6;
    case "Venus": return -4.34 + base + 0.013 * FV + 4.2e-7 * FV ** 3;
    case "Mars": return -1.51 + base + 0.016 * FV;
    case "Jupiter": return -9.25 + base + 0.014 * FV;
    case "Saturn": return -9.0 + base + 0.044 * FV;
    case "Uranus": return -7.15 + base + 0.001 * FV;
    case "Neptune": return -6.9 + base + 0.001 * FV;
    default: return -1.0 + base; // Pluto
  }
}

function geocentricAt(name: string, d: number) {
  const sun = sunEcliptic(d);
  const h = name === "Pluto" ? plutoHelio(d) : helio(elements(name, d));
  let hx = h.x, hy = h.y;
  if (name === "Jupiter" || name === "Saturn" || name === "Uranus") {
    const dLon = giantPerturbation(name, d) * D2R;
    hx = h.x * Math.cos(dLon) - h.y * Math.sin(dLon);
    hy = h.x * Math.sin(dLon) + h.y * Math.cos(dLon);
  }
  const gx = hx + sun.x, gy = hy + sun.y, gz = h.z;
  const r = Math.hypot(hx, hy, h.z), R = Math.hypot(gx, gy, gz);
  return {
    lon: rev(Math.atan2(gy, gx) * R2D),
    lat: Math.atan2(gz, Math.hypot(gx, gy)) * R2D,
    r, R, s: sun.r,
  };
}

/**
 * Everything worth placing in a birth sky: Sun, Moon, all eight planets,
 * Pluto and the mean lunar nodes (Rahu/Ketu), with magnitudes, distances
 * and retrograde flags. Low-precision elements: fine to a fraction of a degree.
 */
export function skyBodies(date: Date): SkyBody[] {
  const d = julianDate(date) - 2451543.5;
  const dayAhead = d + 1;
  const signedStep = (a: number, b: number) => ((b - a + 540) % 360) - 180;
  const out: SkyBody[] = [];

  const sun = sunEcliptic(d);
  out.push({ name: "Sun", kind: "luminary", ...eclipticToRaDec(sun.lon, 0, d), lon: sun.lon, lat: 0, mag: -26.7, distanceAu: sun.r, retrograde: false });

  const moon = moonEcliptic(d);
  const elong = rev(moon.lon - sun.lon);
  const sep = Math.acos(Math.cos(elong * D2R) * Math.cos(moon.lat * D2R)) * R2D;
  const illumination = (1 - Math.cos(sep * D2R)) / 2;
  out.push({
    name: "Moon", kind: "luminary", ...eclipticToRaDec(moon.lon, moon.lat, d), lon: moon.lon, lat: moon.lat,
    mag: -12.7 + 2.5 * (1 - illumination) * 4, distanceAu: (moon.r * 6378.14) / 149597870.7, retrograde: false,
    illumination, elongation: sep,
  });

  for (const name of ["Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"]) {
    const g = geocentricAt(name, d);
    const next = geocentricAt(name, dayAhead);
    const FV = Math.acos(Math.max(-1, Math.min(1, (g.r * g.r + g.R * g.R - g.s * g.s) / (2 * g.r * g.R)))) * R2D;
    out.push({
      name, kind: name === "Pluto" ? "dwarf" : "planet", ...eclipticToRaDec(g.lon, g.lat, d), lon: g.lon, lat: g.lat,
      mag: planetMagnitude(name, g.r, g.R, FV), distanceAu: g.R, retrograde: signedStep(g.lon, next.lon) < 0,
    });
  }

  // Mean lunar nodes: always moving backwards along the ecliptic.
  const rahu = rev(125.044 - 0.0529538 * (julianDate(date) - 2451545));
  for (const [name, lon] of [["Rahu", rahu], ["Ketu", rev(rahu + 180)]] as const) {
    out.push({ name, kind: "node", ...eclipticToRaDec(lon, 0, d), lon, lat: 0, mag: NaN, distanceAu: NaN, retrograde: true });
  }
  return out;
}

/** RA/Dec (degrees) of a point on the ecliptic, e.g. the Ascendant or Midheaven. */
export function eclipticPointRaDec(lon: number, date: Date) {
  return eclipticToRaDec(lon, 0, julianDate(date) - 2451543.5);
}
