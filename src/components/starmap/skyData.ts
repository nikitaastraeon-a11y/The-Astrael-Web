// Static geometry for the 3D star atlas, in the J2000 equatorial frame
// (x toward RA 0h, y toward RA 6h, z toward the north celestial pole).
import stars from "@/data/birthsky/stars.6.json";
import constellationLines from "@/data/birthsky/constellations.lines.json";
import constellations from "@/data/birthsky/constellations.json";

export const SPHERE_R = 100;
const D2R = Math.PI / 180;

export function eqVec(raDeg: number, decDeg: number, r = SPHERE_R): [number, number, number] {
  const a = raDeg * D2R, d = decDeg * D2R;
  return [r * Math.cos(d) * Math.cos(a), r * Math.cos(d) * Math.sin(a), r * Math.sin(d)];
}

export const STAR_NAMES: Record<number, string> = {
  32349: "Sirius", 30438: "Canopus", 69673: "Arcturus", 71683: "Rigil Kentaurus", 91262: "Vega",
  24608: "Capella", 24436: "Rigel", 37279: "Procyon", 7588: "Achernar", 27989: "Betelgeuse",
  68702: "Hadar", 97649: "Altair", 60718: "Acrux", 21421: "Aldebaran", 65474: "Spica",
  80763: "Antares", 37826: "Pollux", 113368: "Fomalhaut", 11767: "Polaris", 102098: "Deneb",
  49669: "Regulus", 33579: "Adhara", 36850: "Castor", 25336: "Bellatrix", 26311: "Alnilam",
  54061: "Dubhe", 62956: "Alioth", 67301: "Alkaid", 9884: "Hamal", 15863: "Mirfak",
  109268: "Alnair", 100751: "Peacock", 90185: "Kaus Australis", 85927: "Shaula", 86032: "Rasalhague",
  677: "Alpheratz", 3179: "Schedar", 113963: "Markab", 113881: "Scheat", 57632: "Denebola", 14576: "Algol",
};

export interface StarPoint { id: number; ra: number; dec: number; mag: number; bv: number }
export const STARS: StarPoint[] = stars.features.map(f => ({
  id: Number(f.id), ra: f.geometry.coordinates[0], dec: f.geometry.coordinates[1], mag: f.properties.mag,
  bv: Number.isFinite(Number(f.properties.bv)) ? Number(f.properties.bv) : 0.6,
}));

export interface ConstellationLabel { id: string; name: string; ra: number; dec: number; rank: number }
export const CONSTELLATIONS: ConstellationLabel[] = constellations.features.map(f => ({
  id: String(f.id), name: f.properties.name, ra: f.geometry.coordinates[0], dec: f.geometry.coordinates[1], rank: Number(f.properties.rank) || 3,
}));

/** Constellation stick figures as [ra, dec] polylines. */
export const FIGURES: [number, number][][] = constellationLines.features.flatMap(
  f => f.geometry.coordinates as [number, number][][],
);

/** Stick figure per constellation (IAU abbreviation → [ra, dec] polylines), for icons. */
export const FIGURE_BY_ID: Record<string, [number, number][][]> = Object.fromEntries(
  constellationLines.features.map(f => [String(f.id), f.geometry.coordinates as [number, number][][]]),
);

/** What each constellation depicts, in plain English. */
export const CON_MEANING: Record<string, string> = {"And": "Andromeda", "Ant": "Air Pump", "Aps": "Bird of Paradise", "Aql": "Eagle", "Aqr": "Water Bearer", "Ara": "Altar", "Ari": "Ram", "Aur": "Charioteer", "Boo": "Boötes", "CMa": "Greater Dog", "CMi": "Lesser Dog", "CVn": "Hunting Dogs", "Cae": "Engraving Tool", "Cam": "Giraffe", "Cap": "Capricornus", "Car": "Keel", "Cas": "Cassiopeia", "Cen": "Centaur", "Cep": "Cepheus", "Cet": "Whale", "Cha": "Chameleon", "Cir": "Drawing Compass", "Cnc": "Crab", "Col": "Dove", "Com": "Bernice's Hair", "CrA": "Southern Crown", "CrB": "Northern Crown", "Crt": "Cup", "Cru": "Southern Cross", "Crv": "Crow", "Cyg": "Swan", "Del": "Dolphin", "Dor": "Swordfish", "Dra": "Dragon", "Equ": "Little Horse", "Eri": "Eridanus", "For": "Furnace", "Gem": "Twins", "Gru": "Crane", "Her": "Hercules", "Hor": "Clock", "Hya": "Water Snake", "Hyi": "Lesser Water Snake", "Ind": "Indian", "LMi": "Lesser Lion", "Lac": "Lizard", "Leo": "Lion", "Lep": "Hare", "Lib": "Scales", "Lup": "Wolf", "Lyn": "Lynx", "Lyr": "Lyre", "Men": "Table Mountain", "Mic": "Microscope", "Mon": "Unicorn", "Mus": "Fly", "Nor": "Carpenter's Square", "Oct": "Octant", "Oph": "Serpent Bearer", "Ori": "Orion", "Pav": "Peacock", "Peg": "Pegasus", "Per": "Perseus", "Phe": "Phoenix", "Pic": "Painter's Easel", "PsA": "Southern Fish", "Psc": "Fishes", "Pup": "Stern", "Pyx": "Mariner Compass", "Ret": "Reticle", "Scl": "Sculptor", "Sco": "Scorpion", "Sct": "Shield", "Ser": "Serpent", "Sex": "Sextant", "Sge": "Arrow", "Sgr": "Archer", "Tau": "Bull", "Tel": "Telescope", "TrA": "Southern Triangle", "Tri": "Triangle", "Tuc": "Toucan", "UMa": "Great Bear", "UMi": "Lesser Bear", "Vel": "Sails", "Vir": "Maiden", "Vol": "Flying Fish", "Vul": "Fox"};

/** Plain-language colour of a star from its B−V index. */
export function starColourName(bv: number): string {
  if (bv < 0) return "Blue-white";
  if (bv < 0.3) return "White";
  if (bv < 0.6) return "Yellow-white";
  if (bv < 1.0) return "Yellow";
  if (bv < 1.4) return "Orange";
  return "Red";
}

/** RA/Dec graticule: declination circles every 10°, hour meridians every 1h. */
export function graticule(): { lines: [number, number][][]; equator: [number, number][] } {
  const lines: [number, number][][] = [];
  for (let dec = -80; dec <= 80; dec += 10) {
    if (dec === 0) continue;
    const ring: [number, number][] = [];
    for (let ra = 0; ra <= 360; ra += 2) ring.push([ra, dec]);
    lines.push(ring);
  }
  for (let h = 0; h < 24; h++) {
    const meridian: [number, number][] = [];
    // Only every third meridian reaches the pole, as on engraved charts.
    const lim = h % 3 === 0 ? 90 : 80;
    for (let dec = -lim; dec <= lim; dec += 2) meridian.push([h * 15, dec]);
    lines.push(meridian);
  }
  const equator: [number, number][] = [];
  for (let ra = 0; ra <= 360; ra += 2) equator.push([ra, 0]);
  return { lines, equator };
}

/** Star tint from B−V colour index, softened toward white so it reads as light, not paint. */
export function starColor(bv: number): [number, number, number] {
  const stops: [number, [number, number, number]][] = [
    [-0.3, [0.62, 0.72, 1]], [0, [0.8, 0.86, 1]], [0.4, [0.98, 0.97, 1]], [0.65, [1, 0.96, 0.9]],
    [1.0, [1, 0.87, 0.7]], [1.5, [1, 0.74, 0.5]], [2.0, [1, 0.62, 0.4]],
  ];
  const x = Math.max(-0.3, Math.min(2, bv));
  let i = 0;
  while (i < stops.length - 2 && x > stops[i + 1][0]) i++;
  const [x0, c0] = stops[i], [x1, c1] = stops[i + 1];
  const t = (x - x0) / (x1 - x0);
  return [0, 1, 2].map(k => (c0[k] + (c1[k] - c0[k]) * t) * 0.75 + 0.25) as [number, number, number];
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Horizon band, alt −4°…+10°, as a seamless 360° silhouette: far hills (grey) behind near trees (black). */
export const LAND_TOP = 10, LAND_BOTTOM = -4;
export function landscapeCanvas(): HTMLCanvasElement {
  const W = 6144, H = 240, pxDeg = H / (LAND_TOP - LAND_BOTTOM), xDeg = W / 360;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  const rand = mulberry32(2024);
  const yAt = (alt: number) => (LAND_TOP - alt) * pxDeg;
  const ridge = (amp: number, base: number, seeds: number[]) => (x: number) => {
    const a = (x / W) * Math.PI * 2;
    return base + seeds.reduce((s, k, i) => s + Math.sin(a * k + i * 1.7) * amp / (i + 1), 0);
  };
  const drawRidge = (f: (x: number) => number, shade: string) => {
    g.fillStyle = shade;
    g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 4) g.lineTo(x, yAt(f(x)));
    g.lineTo(W, H); g.closePath(); g.fill();
  };
  const far = ridge(0.9, 1.3, [3, 7, 13, 29]);
  const near = ridge(0.45, 0.35, [5, 11, 23, 41]);
  drawRidge(far, "rgb(90,90,90)");
  drawRidge(near, "rgb(0,0,0)");
  // Tree clumps along the near ridge, drawn twice across the seam so the band wraps cleanly.
  const tree = (x: number, h: number, conifer: boolean) => {
    const base = yAt(near(((x % W) + W) % W)) + 2;
    const top = base - h * pxDeg;
    for (const dx of [0, -W, W]) {
      const cx = x + dx;
      if (cx < -200 || cx > W + 200) continue;
      g.fillRect(cx - 1.2, top + (base - top) * 0.5, 2.4, (base - top) * 0.5);
      if (conifer) {
        // Layered pine: three jagged tiers narrowing to a point.
        const half = h * xDeg * 0.2;
        for (let t = 0; t < 3; t++) {
          const tierTop = top + (base - top) * t * 0.22, tierBase = top + (base - top) * (0.45 + t * 0.22);
          const wTier = half * (0.55 + t * 0.3);
          g.beginPath(); g.moveTo(cx, tierTop);
          g.lineTo(cx - wTier, tierBase); g.lineTo(cx - wTier * 0.35, tierBase - 2);
          g.lineTo(cx + wTier * 0.35, tierBase - 2); g.lineTo(cx + wTier, tierBase); g.closePath(); g.fill();
        }
      } else {
        const r = h * pxDeg * 0.32;
        for (let k = 0; k < 7; k++) {
          const ox = (rand() - 0.5) * r * 1.6, oy = rand() * r * 1.3;
          g.beginPath(); g.arc(cx + ox, top + r + oy, r * (0.55 + rand() * 0.5), 0, Math.PI * 2); g.fill();
        }
      }
    }
  };
  g.fillStyle = "rgb(0,0,0)";
  let x = 0;
  while (x < W) {
    const clump = rand() < 0.35;
    if (clump) {
      const n = 2 + Math.floor(rand() * 6);
      for (let i = 0; i < n; i++) tree(x + i * xDeg * (0.8 + rand() * 1.4), 1.2 + rand() * 3.2, rand() < 0.18);
      x += n * xDeg * 1.6;
    }
    x += xDeg * (2 + rand() * 9);
  }
  return c;
}
