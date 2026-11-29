// Flat "star atlas plate" projection for the Synastry Studio's Coelum Stellatum
// poster: an equirectangular RA/Dec window (not the horizon-dome stereographic
// projection used by the Birth Sky poster), styled after antique celestial
// engravings. Location-independent: two people's real Sun positions are
// plotted directly onto the fixed star field they were each born under.

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

function normDeg(x: number): number {
  return ((x % 360) + 360) % 360;
}

/** Circular mean of a set of RA values, handling the 0/360 wraparound. */
export function circularMeanRa(ras: number[]): number {
  let sx = 0,
    sy = 0;
  for (const ra of ras) {
    const r = ra * D2R;
    sx += Math.cos(r);
    sy += Math.sin(r);
  }
  return normDeg(Math.atan2(sy, sx) * R2D);
}

/** Great-circle angular separation between two RA/Dec points, in degrees. */
export function angularSeparation(ra1: number, dec1: number, ra2: number, dec2: number): number {
  const p1 = dec1 * D2R,
    p2 = dec2 * D2R;
  const dRa = (ra2 - ra1) * D2R;
  const cosC = Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dRa);
  return Math.acos(Math.max(-1, Math.min(1, cosC))) * R2D;
}

export interface AtlasWindow {
  raCenter: number;
  decCenter: number;
  raSpan: number;
  decSpan: number;
}

/** Fit a rectangular RA/Dec window around a set of points, sized for a rich,
 *  legible plate: never so tight it's just two dots, never so wide the
 *  constellations thin out to nothing. `aspect` is the sky rectangle's w/h. */
export function computeAtlasWindow(pts: { ra: number; dec: number }[], aspect: number): AtlasWindow {
  const raCenter = circularMeanRa(pts.map((p) => p.ra));
  let maxOffset = 10;
  for (const p of pts) {
    let off = normDeg(p.ra - raCenter);
    if (off > 180) off -= 360;
    maxOffset = Math.max(maxOffset, Math.abs(off));
  }
  const raSpan = Math.min(190, Math.max(90, maxOffset * 2.3 + 48));
  const decSpan = raSpan / aspect;
  let decCenter = pts.reduce((s, p) => s + p.dec, 0) / pts.length;
  const half = decSpan / 2;
  decCenter = Math.max(-80 + half, Math.min(82 - half, decCenter));
  return { raCenter, decCenter, raSpan, decSpan };
}

export interface AtlasPoint {
  x: number;
  y: number;
  inside: boolean;
}

/** Equirectangular projection of an RA/Dec point into the plate rectangle. */
export function projectAtlas(ra: number, dec: number, win: AtlasWindow, W: number, H: number): AtlasPoint {
  let off = normDeg(ra - win.raCenter);
  if (off > 180) off -= 360;
  const x = W / 2 + (off / win.raSpan) * W;
  const y = H / 2 - ((dec - win.decCenter) / win.decSpan) * H;
  const inside = Math.abs(off) <= win.raSpan / 2 + 3 && Math.abs(dec - win.decCenter) <= win.decSpan / 2 + 3;
  return { x, y, inside };
}

/** Project an RA/Dec polyline into an SVG path, lifting the pen across
 *  window-edge jumps so figures don't smear across the plate. */
export function projectAtlasPolyline(
  pts: [number, number][],
  win: AtlasWindow,
  W: number,
  H: number
): string {
  let d = "";
  let pen = false;
  let prev: { x: number; y: number } | null = null;
  const maxJump = W * 0.5;
  for (const [ra, dec] of pts) {
    const p = projectAtlas(ra, dec, win, W, H);
    if (pen && prev && Math.hypot(p.x - prev.x, p.y - prev.y) > maxJump) pen = false;
    d += pen ? ` L${p.x.toFixed(1)},${p.y.toFixed(1)}` : ` M${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    pen = true;
    prev = { x: p.x, y: p.y };
  }
  return d;
}

/** The celestial equator: dec = 0 across all RA, by definition. */
export function equatorCurvePoints(step = 4): [number, number][] {
  const pts: [number, number][] = [];
  for (let ra = 0; ra <= 360; ra += step) pts.push([ra, 0]);
  return pts;
}

// ── Roman numerals, for the antique-atlas date cartouche ───────────────────

const ROMAN: [number, string][] = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
  [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
  [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

export function toRoman(num: number): string {
  let n = Math.max(1, Math.round(num));
  let out = "";
  for (const [v, s] of ROMAN) {
    while (n >= v) {
      out += s;
      n -= v;
    }
  }
  return out;
}

/** "29 · IV · MCMXC" style antique date line: arabic day, roman month, roman year. */
export function romanDateLine(date: Date): string {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return `${day} · ${toRoman(month)} · ${toRoman(year)}`;
}
