/**
 * Deterministic PRNG & Simplex Noise / Organic Path utilities for Vedic Aura generation
 */

export class AuraPRNG {
  private s: number;

  constructor(seed: number) {
    this.s = (Math.abs(Math.floor(seed)) % 2147483647) || 1337;
  }

  /**
   * Returns a float in [0, 1)
   */
  next(): number {
    let t = (this.s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /**
   * Returns float in [min, max]
   */
  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  /**
   * Returns integer in [min, max]
   */
  rangeInt(min: number, max: number): number {
    return Math.floor(this.range(min, max + 1));
  }

  /**
   * Gaussian-distributed random number (mean 0, std 1)
   */
  gaussian(): number {
    let u = 0;
    let v = 0;
    while (u === 0) u = this.next();
    while (v === 0) v = this.next();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }
}

/**
 * 2D Simplex / Perlin-like noise generator initialized from seed
 */
export class SimplexNoise {
  private perm: Uint8Array;
  private permMod12: Uint8Array;

  constructor(prng: AuraPRNG) {
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) {
      p[i] = i;
    }
    // Shuffle using PRNG
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(prng.next() * (i + 1));
      const temp = p[i];
      p[i] = p[j];
      p[j] = temp;
    }

    this.perm = new Uint8Array(512);
    this.permMod12 = new Uint8Array(512);
    for (let i = 0; i < 512; i++) {
      this.perm[i] = p[i & 255];
      this.permMod12[i] = this.perm[i] % 12;
    }
  }

  private static readonly G2 = (3.0 - Math.sqrt(3.0)) / 6.0;
  private static readonly F2 = 0.5 * (Math.sqrt(3.0) - 1.0);

  private static readonly GRAD3 = [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
    [1, 0],
    [-1, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [0, 1],
    [0, -1],
  ];

  noise2D(xin: number, yin: number): number {
    let n0 = 0;
    let n1 = 0;
    let n2 = 0;

    const s = (xin + yin) * SimplexNoise.F2;
    const i = Math.floor(xin + s);
    const j = Math.floor(yin + s);
    const t = (i + j) * SimplexNoise.G2;
    const X0 = i - t;
    const Y0 = j - t;
    const x0 = xin - X0;
    const y0 = yin - Y0;

    let i1 = 0;
    let j1 = 0;
    if (x0 > y0) {
      i1 = 1;
      j1 = 0;
    } else {
      i1 = 0;
      j1 = 1;
    }

    const x1 = x0 - i1 + SimplexNoise.G2;
    const y1 = y0 - j1 + SimplexNoise.G2;
    const x2 = x0 - 1.0 + 2.0 * SimplexNoise.G2;
    const y2 = y0 - 1.0 + 2.0 * SimplexNoise.G2;

    const ii = i & 255;
    const jj = j & 255;
    const gi0 = this.permMod12[ii + this.perm[jj]];
    const gi1 = this.permMod12[ii + i1 + this.perm[jj + j1]];
    const gi2 = this.permMod12[ii + 1 + this.perm[jj + 1]];

    let t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 >= 0) {
      t0 *= t0;
      const g0 = SimplexNoise.GRAD3[gi0];
      n0 = t0 * t0 * (g0[0] * x0 + g0[1] * y0);
    }

    let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 >= 0) {
      t1 *= t1;
      const g1 = SimplexNoise.GRAD3[gi1];
      n1 = t1 * t1 * (g1[0] * x1 + g1[1] * y1);
    }

    let t2 = 0.5 - x2 * x2 - y2 * y2;
    if (t2 >= 0) {
      t2 *= t2;
      const g2 = SimplexNoise.GRAD3[gi2];
      n2 = t2 * t2 * (g2[0] * x2 + g2[1] * y2);
    }

    // Scale to [-1, 1]
    return 70.0 * (n0 + n1 + n2);
  }

  /**
   * Fractal Brownian Motion (layered octaves of noise)
   */
  fbm2D(x: number, y: number, octaves = 4, persistence = 0.5, lacunarity = 2.0): number {
    let total = 0;
    let frequency = 1;
    let amplitude = 1;
    let maxValue = 0;
    for (let i = 0; i < octaves; i++) {
      total += this.noise2D(x * frequency, y * frequency) * amplitude;
      maxValue += amplitude;
      amplitude *= persistence;
      frequency *= lacunarity;
    }
    return total / maxValue;
  }
}

export interface Point2D {
  x: number;
  y: number;
}

/**
 * Generate an organic deformed closed loop polygon using radial FBM noise
 */
export function generateOrganicBlobPoints(
  cx: number,
  cy: number,
  baseRx: number,
  baseRy: number,
  numPoints: number,
  noise: SimplexNoise,
  noiseScale: number,
  deformationAmount: number,
  angleOffset = 0,
  asymmetry = { x: 0, y: 0 }
): Point2D[] {
  const points: Point2D[] = [];
  const step = (Math.PI * 2) / numPoints;

  for (let i = 0; i < numPoints; i++) {
    const angle = i * step + angleOffset;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    // Sample noise on circle
    const nx = cosA * noiseScale + asymmetry.x;
    const ny = sinA * noiseScale + asymmetry.y;
    const nVal = noise.fbm2D(nx, ny, 3, 0.55, 2.1);

    // Variable radial distance
    const rFactor = 1 + nVal * deformationAmount;
    const px = cx + cosA * baseRx * rFactor;
    const py = cy + sinA * baseRy * rFactor;

    points.push({ x: px, y: py });
  }

  return points;
}

/**
 * Smooth a series of points into a natural organic path on a canvas 2D context
 */
export function drawSmoothClosedCurve(ctx: CanvasRenderingContext2D, points: Point2D[]): void {
  if (points.length < 3) return;

  ctx.beginPath();
  const len = points.length;

  // Midpoint between last and first
  const startMidX = (points[len - 1].x + points[0].x) / 2;
  const startMidY = (points[len - 1].y + points[0].y) / 2;
  ctx.moveTo(startMidX, startMidY);

  for (let i = 0; i < len; i++) {
    const pCurrent = points[i];
    const pNext = points[(i + 1) % len];
    const midX = (pCurrent.x + pNext.x) / 2;
    const midY = (pCurrent.y + pNext.y) / 2;
    ctx.quadraticCurveTo(pCurrent.x, pCurrent.y, midX, midY);
  }

  ctx.closePath();
}

/**
 * Generate a hand-drawn jittered pencil or pastel stroke path
 */
export function drawHandDrawnStroke(
  ctx: CanvasRenderingContext2D,
  p1: Point2D,
  p2: Point2D,
  prng: AuraPRNG,
  jitterAmount = 2
): void {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dist = Math.hypot(dx, dy);
  const segments = Math.max(3, Math.floor(dist / 14));

  ctx.beginPath();
  ctx.moveTo(p1.x + prng.gaussian() * (jitterAmount * 0.4), p1.y + prng.gaussian() * (jitterAmount * 0.4));

  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    const targetX = p1.x + dx * t;
    const targetY = p1.y + dy * t;
    const perpX = -dy / dist;
    const perpY = dx / dist;

    // Arch and jitter
    const arch = Math.sin(t * Math.PI) * prng.range(-2, 2);
    const j = prng.gaussian() * jitterAmount;

    const px = targetX + perpX * (arch + j);
    const py = targetY + perpY * (arch + j);

    ctx.lineTo(px, py);
  }
}
