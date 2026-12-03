/**
 * The Aura Portrait renderer, ported from the Python reference
 * (Clients/reports/_angellyn_aura_build/aura_art.py render_portrait).
 *
 * WHAT MAKES THIS LOOK LIKE A PRODUCT RATHER THAN A FILTER
 * --------------------------------------------------------
 * Four things, learned the hard way while building the first client portrait:
 *
 *  1. CROP. A phone selfie is mostly room. Cropping tight around the subject
 *     removes the towel rail and the doorway more effectively than any amount
 *     of glow, and it is what makes the image read as a portrait.
 *  2. BLUR, THEN DARKEN. Darkening alone leaves a light switch perfectly
 *     legible. A heavy defocus is what actually destroys the room.
 *  3. THE FIELD MUST HUG THE SILHOUETTE. A soft blob centred on the subject
 *     reads as fog. A rim glow driven by distance from the real outline reads
 *     as an aura. That needs a distance transform, not a blur.
 *  4. HER SKIN IS NEVER TINTED. The field is suppressed across the subject and
 *     almost entirely across the face.
 *
 * Colours and weights come from the computed AuraSignature, never from a
 * picker, so the artwork and the written reading cannot disagree.
 *
 * The field is a SYMBOLIC visualisation. Nothing here measures anything, and
 * every surface that renders it says so.
 */

import type { AuraSignature } from "./signature";
import { AURA_PALETTE } from "./palette";
import type { AuraTextConfig } from "./text";

/** Crown to root, as a fraction of the subject's height. */
const CHAKRA_Y: [string, number][] = [
  ["Crown", 0.06], ["Third Eye", 0.14], ["Throat", 0.24], ["Heart", 0.4],
  ["Solar Plexus", 0.54], ["Sacral", 0.7], ["Root", 0.86],
];

export interface PortraitOptions {
  glow: number;        // 0..150, default 100
  background: number;  // 0..100, how far the room goes to black
  grain: number;       // 0..100
  showPlate: boolean;  // the printed mount with name and colour bands
  width?: number;
}

export const DEFAULT_PORTRAIT_OPTIONS: PortraitOptions = {
  glow: 100, background: 82, grain: 45, showPlate: true, width: 1400,
};

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function colorHex(id: string): string {
  return (AURA_PALETTE as any)[id]?.hex ?? "#B8BEC8";
}

/**
 * Two-pass chamfer distance transform: for every background pixel, the
 * approximate distance to the nearest subject pixel. This is what lets the glow
 * follow the real outline instead of sitting in a circle around it.
 */
function distanceTransform(mask: Float32Array, w: number, h: number): Float32Array {
  const INF = 1e9;
  const d = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) d[i] = mask[i] > 0.5 ? 0 : INF;

  const D1 = 1, D2 = Math.SQRT2;
  // forward
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let v = d[i];
      if (v === 0) continue;
      if (x > 0) v = Math.min(v, d[i - 1] + D1);
      if (y > 0) v = Math.min(v, d[i - w] + D1);
      if (x > 0 && y > 0) v = Math.min(v, d[i - w - 1] + D2);
      if (x < w - 1 && y > 0) v = Math.min(v, d[i - w + 1] + D2);
      d[i] = v;
    }
  }
  // backward
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      let v = d[i];
      if (v === 0) continue;
      if (x < w - 1) v = Math.min(v, d[i + 1] + D1);
      if (y < h - 1) v = Math.min(v, d[i + w] + D1);
      if (x < w - 1 && y < h - 1) v = Math.min(v, d[i + w + 1] + D2);
      if (x > 0 && y < h - 1) v = Math.min(v, d[i + w - 1] + D2);
      d[i] = v;
    }
  }
  return d;
}

/** Cheap separable box blur, run a few times to approximate a gaussian. */
function blurFloat(src: Float32Array, w: number, h: number, radius: number, passes = 3): Float32Array {
  let a = Float32Array.from(src);
  let b = new Float32Array(w * h);
  const r = Math.max(1, Math.round(radius));
  for (let p = 0; p < passes; p++) {
    // horizontal
    for (let y = 0; y < h; y++) {
      let sum = 0;
      const row = y * w;
      for (let x = -r; x <= r; x++) sum += a[row + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) {
        b[row + x] = sum / (2 * r + 1);
        const out = row + Math.min(w - 1, Math.max(0, x - r));
        const inn = row + Math.min(w - 1, Math.max(0, x + r + 1));
        sum += a[inn] - a[out];
      }
    }
    // vertical
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let y = -r; y <= r; y++) sum += b[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) {
        a[y * w + x] = sum / (2 * r + 1);
        const out = Math.min(h - 1, Math.max(0, y - r)) * w + x;
        const inn = Math.min(h - 1, Math.max(0, y + r + 1)) * w + x;
        sum += b[inn] - b[out];
      }
    }
  }
  return a;
}

/** Deterministic PRNG so a given birth seed always renders the same grain. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Clean a raw cutout alpha into a usable subject mask.
 *
 * Background removal does not return a clean binary matte on a domestic
 * photograph. On the first real client image it isolated her well but left
 * SEMI-TRANSPARENT ghosts of the doorframe, the tile grout and a shower ring
 * sitting around 0.3-0.6 alpha. Those ghosts sat above a naive 0.5 threshold,
 * which stretched the subject bounding box across almost the whole frame (so
 * the crop stayed wide and she rendered small and off-centre) and kept the room
 * partly sharp and partly lit instead of dropping it to black.
 *
 * So: threshold hard, then keep only the largest connected blob. Component
 * labelling runs on a downsampled grid because the full frame is 12M pixels.
 */
function cleanMask(raw: Float32Array, w: number, h: number): Float32Array {
  const LO = 0.62, HI = 0.88;
  const m = new Float32Array(w * h);
  for (let i = 0; i < m.length; i++) {
    const t = Math.max(0, Math.min(1, (raw[i] - LO) / (HI - LO)));
    m[i] = t * t * (3 - 2 * t); // smoothstep: a soft edge only where she really is
  }

  // Largest connected component, on a reduced grid.
  const GW = Math.min(w, 320);
  const GH = Math.max(1, Math.round((GW * h) / w));
  const small = new Uint8Array(GW * GH);
  for (let y = 0; y < GH; y++) {
    const sy = Math.min(h - 1, Math.floor((y / GH) * h));
    for (let x = 0; x < GW; x++) {
      const sx = Math.min(w - 1, Math.floor((x / GW) * w));
      small[y * GW + x] = m[sy * w + sx] > 0.5 ? 1 : 0;
    }
  }
  const label = new Int32Array(GW * GH).fill(-1);
  const stack: number[] = [];
  let best = -1, bestSize = 0, next = 0;
  for (let i = 0; i < small.length; i++) {
    if (!small[i] || label[i] !== -1) continue;
    const id = next++;
    let size = 0;
    stack.push(i);
    label[i] = id;
    while (stack.length) {
      const j = stack.pop()!;
      size++;
      const jx = j % GW, jy = (j / GW) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][]) {
        const nx = jx + dx, ny = jy + dy;
        if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
        const k = ny * GW + nx;
        if (small[k] && label[k] === -1) { label[k] = id; stack.push(k); }
      }
    }
    if (size > bestSize) { bestSize = size; best = id; }
  }
  if (best < 0) return m;

  // Gate the full-resolution mask by the winning blob, dilated a little so a
  // strand of hair on the boundary is not shaved off.
  const keep = new Uint8Array(GW * GH);
  for (let i = 0; i < label.length; i++) if (label[i] === best) keep[i] = 1;
  const grown = new Uint8Array(keep);
  for (let y = 0; y < GH; y++) {
    for (let x = 0; x < GW; x++) {
      if (!keep[y * GW + x]) continue;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < GW && ny < GH) grown[ny * GW + nx] = 1;
        }
      }
    }
  }
  for (let y = 0; y < h; y++) {
    const gy = Math.min(GH - 1, Math.floor((y / h) * GH));
    for (let x = 0; x < w; x++) {
      const gx = Math.min(GW - 1, Math.floor((x / w) * GW));
      if (!grown[gy * GW + gx]) m[y * w + x] = 0;
    }
  }
  return m;
}

/** Subject bounding box from the alpha mask. */
function subjectBox(mask: Float32Array, w: number, h: number) {
  let x0 = w, x1 = 0, y0 = h, y1 = 0, any = false;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (mask[y * w + x] > 0.5) {
        any = true;
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  if (!any) return { x0: Math.round(w * 0.2), x1: Math.round(w * 0.8), y0: Math.round(h * 0.1), y1: h - 1 };
  return { x0, x1, y0, y1 };
}

/**
 * Render the portrait.
 *
 * @param image   the client's photograph, already decoded
 * @param cutout  the same photo with the background removed (alpha channel is
 *                the subject mask). Pass null to fall back to a blur-and-darken
 *                treatment with no cutout.
 */
export function renderAuraPortrait(
  image: HTMLImageElement | ImageBitmap,
  cutout: HTMLImageElement | ImageBitmap | null,
  sig: AuraSignature,
  opts: PortraitOptions = DEFAULT_PORTRAIT_OPTIONS,
  text?: AuraTextConfig,
): HTMLCanvasElement {
  const OUT_W = opts.width ?? 1400;

  // ── 1. sample the source and the cutout at working resolution ────────────
  const srcW = (image as any).width as number;
  const srcH = (image as any).height as number;

  const probe = document.createElement("canvas");
  probe.width = srcW; probe.height = srcH;
  const pctx = probe.getContext("2d", { willReadFrequently: true })!;

  let mask: Float32Array = new Float32Array(srcW * srcH);
  if (cutout) {
    pctx.clearRect(0, 0, srcW, srcH);
    pctx.drawImage(cutout as any, 0, 0, srcW, srcH);
    const cd = pctx.getImageData(0, 0, srcW, srcH).data;
    const rawA = new Float32Array(srcW * srcH);
    for (let i = 0, p = 3; i < rawA.length; i++, p += 4) rawA[i] = cd[p] / 255;
    mask = cleanMask(rawA, srcW, srcH);
  } else {
    // No cutout: treat a generous centre column as the subject so the crop and
    // the field still have something to anchor to.
    for (let y = 0; y < srcH; y++)
      for (let x = 0; x < srcW; x++)
        mask[y * srcW + x] = x > srcW * 0.15 && x < srcW * 0.85 && y > srcH * 0.06 ? 1 : 0;
  }

  // ── 2. crop to a 4:5 portrait around the subject ─────────────────────────
  const box = subjectBox(mask, srcW, srcH);
  const bw = box.x1 - box.x0, bh = box.y1 - box.y0;
  const cxs = (box.x0 + box.x1) / 2;

  // Tight. A crop much wider than the subject leaves the room in frame and
  // drops her small and off-centre, which is what the first pass did. 1.12x her
  // own width keeps her filling the plate.
  let cw = Math.min(srcW, bw * 1.12);
  let ch = cw / 0.8;
  if (ch > srcH) { ch = srcH; cw = ch * 0.8; }
  // A little headroom above the crown, then down through the torso.
  let cy0 = box.y0 - ch * 0.08;
  let cx0 = cxs - cw / 2;
  cx0 = Math.max(0, Math.min(srcW - cw, cx0));
  cy0 = Math.max(0, Math.min(srcH - ch, cy0));


  const W = OUT_W;
  const H = Math.round((W * ch) / cw);

  const photo = document.createElement("canvas");
  photo.width = W; photo.height = H;
  const phx = photo.getContext("2d", { willReadFrequently: true })!;
  phx.drawImage(image as any, cx0, cy0, cw, ch, 0, 0, W, H);
  const base = phx.getImageData(0, 0, W, H);

  // subject mask, resampled into the crop
  const mcv = document.createElement("canvas");
  mcv.width = W; mcv.height = H;
  const mcx = mcv.getContext("2d", { willReadFrequently: true })!;
  if (cutout) {
    mcx.drawImage(cutout as any, cx0, cy0, cw, ch, 0, 0, W, H);
  } else {
    mcx.fillStyle = "#fff";
    mcx.fillRect(W * 0.15, H * 0.06, W * 0.7, H * 0.94);
  }
  const md = mcx.getImageData(0, 0, W, H).data;
  const subRaw = new Float32Array(W * H);
  for (let i = 0, p = 3; i < subRaw.length; i++, p += 4) subRaw[i] = md[p] / 255;
  const sub = cutout ? cleanMask(subRaw, W, H) : subRaw;
  const subSoft = blurFloat(sub, W, H, Math.max(1, W * 0.002), 1);

  // ── 3. the blurred, darkened ground ──────────────────────────────────────
  const bgcv = document.createElement("canvas");
  bgcv.width = W; bgcv.height = H;
  const bgx = bgcv.getContext("2d", { willReadFrequently: true })!;
  bgx.filter = `blur(${Math.max(6, W * 0.055)}px) saturate(30%)`;
  bgx.drawImage(photo, 0, 0);
  bgx.filter = "none";
  const bg = bgx.getImageData(0, 0, W, H);

  // ── 4. the field ─────────────────────────────────────────────────────────
  const dist = distanceTransform(subSoft, W, H);
  const sigma = Math.max(6, W * 0.05);

  // Per-row colour and strength, so the field is chakra-ordered down the frame.
  const sb = subjectBox(subSoft, W, H);
  const sh = Math.max(1, sb.y1 - sb.y0);
  const prim = hexToRgb(colorHex(sig.signature[0].id));
  const lutR = new Float32Array(H), lutG = new Float32Array(H), lutB = new Float32Array(H);
  const lutI = new Float32Array(H);
  const anchors = CHAKRA_Y.map(([name, yf]) => {
    const c = sig.chakras.find((k) => k.name === name)!;
    const rgb = hexToRgb(colorHex(c.colour));
    return {
      y: sb.y0 + yf * sh,
      rgb: [rgb[0] * 0.55 + prim[0] * 0.45, rgb[1] * 0.55 + prim[1] * 0.45, rgb[2] * 0.55 + prim[2] * 0.45] as [number, number, number],
      s: c.score / 100,
    };
  });
  for (let y = 0; y < H; y++) {
    let a = anchors[0], b = anchors[anchors.length - 1];
    for (let i = 0; i < anchors.length - 1; i++) {
      if (y >= anchors[i].y && y <= anchors[i + 1].y) { a = anchors[i]; b = anchors[i + 1]; break; }
      if (y < anchors[0].y) { a = b = anchors[0]; break; }
      if (y > anchors[anchors.length - 1].y) { a = b = anchors[anchors.length - 1]; break; }
    }
    const t = b.y === a.y ? 0 : Math.max(0, Math.min(1, (y - a.y) / (b.y - a.y)));
    lutR[y] = a.rgb[0] + (b.rgb[0] - a.rgb[0]) * t;
    lutG[y] = a.rgb[1] + (b.rgb[1] - a.rgb[1]) * t;
    lutB[y] = a.rgb[2] + (b.rgb[2] - a.rgb[2]) * t;
    lutI[y] = a.s + (b.s - a.s) * t;
  }

  // Broad envelope carrying all four signature colours by share, so every
  // colour named in the reading is actually visible in the picture.
  const envA = new Float32Array(W * H);
  const envR = new Float32Array(W * H), envG = new Float32Array(W * H), envB = new Float32Array(W * H);
  const cx = (sb.x0 + sb.x1) / 2, sw = Math.max(1, sb.x1 - sb.x0);
  sig.signature.forEach((s, i) => {
    const [r, g, b] = hexToRgb(colorHex(s.id));
    const share = s.share / 100;
    const ang = -Math.PI / 2 + (i / sig.signature.length) * Math.PI * 2;
    const ox = cx + Math.cos(ang) * sw * 0.66;
    const oy = sb.y0 + sh * 0.45 + Math.sin(ang) * sh * 0.4;
    const rx = sw * 1.25, ry = sh * 0.78;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const dx = (x - ox) / rx, dy = (y - oy) / ry;
        const gg = Math.exp(-(dx * dx + dy * dy) * 1.15) * (0.22 + 1.15 * share);
        const i2 = y * W + x;
        envA[i2] += gg; envR[i2] += r * gg; envG[i2] += g * gg; envB[i2] += b * gg;
      }
    }
  });

  // Deterministic low-frequency break-up so the field breathes.
  const rnd = mulberry32(sig.seed);
  const nw = Math.max(2, Math.round(W / 24)), nh = Math.max(2, Math.round(H / 24));
  const small = new Float32Array(nw * nh);
  for (let i = 0; i < small.length; i++) small[i] = rnd();
  const noise = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const sy = Math.min(nh - 1, Math.floor((y / H) * nh));
    for (let x = 0; x < W; x++) {
      const sx = Math.min(nw - 1, Math.floor((x / W) * nw));
      noise[y * W + x] = small[sy * nw + sx];
    }
  }
  const nsm = blurFloat(noise, W, H, Math.max(3, W * 0.012), 2);

  const glowK = opts.glow / 100;
  const rim = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      rim[i] = Math.exp(-dist[i] / sigma) * (0.34 + 0.66 * lutI[y]);
    }
  }
  const halo = new Float32Array(W * H);
  const hs = Math.max(3, W * 0.013);
  for (let i = 0; i < halo.length; i++) halo[i] = Math.exp(-dist[i] / hs);

  const glowA = new Float32Array(W * H);
  for (let i = 0; i < glowA.length; i++) {
    const e = envA[i];
    glowA[i] = Math.min(1.6, (rim[i] * 1.22 + e * 0.4) * glowK) * (0.72 + 0.52 * nsm[i]);
  }
  const glowSm = blurFloat(glowA, W, H, Math.max(2, W * 0.006), 1);

  // ── 5. composite ─────────────────────────────────────────────────────────
  const out = phx.createImageData(W, H);
  const bd = bg.data, sd = base.data, od = out.data;
  const bgK = opts.background / 100;
  const grainAmp = (opts.grain / 100) * 7;
  const rnd2 = mulberry32(sig.seed + 7);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x, p = i * 4;
      const m = Math.max(0, Math.min(1, subSoft[i]));

      // ground: the blurred room pushed toward black
      const gr = bd[p] * (1 - bgK) * 0.9;
      const gg2 = bd[p + 1] * (1 - bgK) * 0.9;
      const gb = bd[p + 2] * (1 - bgK) * 0.9;

      // subject stays the real photograph
      let r = sd[p] * m + gr * (1 - m);
      let g = sd[p + 1] * m + gg2 * (1 - m);
      let b = sd[p + 2] * m + gb * (1 - m);

      // the field, suppressed across her body so skin is never tinted
      const ea = envA[i] || 1e-5;
      const er = envR[i] / ea, eg = envG[i] / ea, eb = envB[i] / ea;
      const cr = lutR[y] * 0.48 + er * 0.52;
      const cg = lutG[y] * 0.48 + eg * 0.52;
      const cb = lutB[y] * 0.48 + eb * 0.52;

      const a = Math.max(0, Math.min(1, glowSm[i])) * (1 - m * 0.88);
      // screen blend for luminous colour
      r = r * (1 - a) + (255 - ((255 - r) * (255 - cr)) / 255) * a;
      g = g * (1 - a) + (255 - ((255 - g) * (255 - cg)) / 255) * a;
      b = b * (1 - a) + (255 - ((255 - b) * (255 - cb)) / 255) * a;

      // a tight halo lifts her edge off the dark ground
      const hh = halo[i] * (0.3 + 0.7 * lutI[y]) * 0.55 * glowK;
      r += cr * hh; g += cg * hh; b += cb * hh;

      // Lift her slightly so she reads as the lit subject, not as part of the ground.
      if (m > 0.02) {
        const lift = 1 + 0.06 * m;
        r = r * lift + 6 * m; g = g * lift + 6 * m; b = b * lift + 6 * m;
      }

      // Vignette. Without it the corners of the room stay legible through the
      // glow no matter how far the ground is pushed toward black.
      const vx = (x - W / 2) / (W * 0.62), vy = (y - H / 2) / (H * 0.60);
      const v = Math.max(0, Math.min(1, 1 - Math.pow(vx * vx + vy * vy, 1.25) * 0.62));
      const vig = 0.30 + 0.70 * v;
      r *= vig; g *= vig; b *= vig;

      const n = (rnd2() - 0.5) * grainAmp;
      od[p] = Math.max(0, Math.min(255, r + n));
      od[p + 1] = Math.max(0, Math.min(255, g + n));
      od[p + 2] = Math.max(0, Math.min(255, b + n));
      od[p + 3] = 255;
    }
  }

  const imgCv = document.createElement("canvas");
  imgCv.width = W; imgCv.height = H;
  imgCv.getContext("2d")!.putImageData(out, 0, 0);

  return opts.showPlate && text ? mountPlate(imgCv, sig, text) : imgCv;
}

/**
 * The printed mount. Every line is driven by the shared text config, so the
 * Card and the Portrait can be captioned identically or differently, and any
 * line can be dropped for a client who wants a cleaner sheet.
 */
function mountPlate(img: HTMLCanvasElement, sig: AuraSignature, text: AuraTextConfig): HTMLCanvasElement {
  const W = img.width, H = img.height;
  const pad = Math.round(W * 0.055);

  // Measure the caption block first so the mount is exactly as tall as the
  // text needs. A fixed skirt either crops the disclosure or leaves a gap.
  const lineH = {
    name: text.showName && text.name.trim() ? Math.round(W * 0.062) : 0,
    archetype: text.showArchetype && text.archetype.trim() ? Math.round(W * 0.046) : 0,
    birth: text.showBirthLine && text.birthLine.trim() ? Math.round(W * 0.034) : 0,
    bands: text.showBands ? Math.round(W * 0.028) + Math.round(W * 0.026) : 0,
    code: text.showCode && text.code.trim() ? Math.round(W * 0.032) : 0,
    disc: text.showDisclosure && text.disclosure.trim() ? Math.round(W * 0.026) : 0,
  };
  const blockH = Object.values(lineH).reduce((a, b) => a + b, 0);
  const skirt = blockH > 0 ? blockH + Math.round(W * 0.075) : pad;

  const CW = W + pad * 2, CH = H + pad + skirt;
  const cv = document.createElement("canvas");
  cv.width = CW; cv.height = CH;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#F7F3EC";
  c.fillRect(0, 0, CW, CH);
  c.drawImage(img, pad, pad);
  c.strokeStyle = "rgba(34,31,26,.16)";
  c.lineWidth = 2;
  c.strokeRect(pad - 1, pad - 1, W + 2, H + 2);

  let y = pad + H + Math.round(W * 0.058);
  c.textAlign = "center";

  if (lineH.name) {
    c.fillStyle = "#221F1A";
    c.font = `${Math.round(W * 0.05)}px Baskerville, Georgia, serif`;
    c.save();
    c.letterSpacing = `${Math.round(W * 0.006)}px`;
    c.fillText(text.name.toUpperCase(), CW / 2, y);
    c.restore();
    y += lineH.name;
  }
  if (lineH.archetype) {
    c.fillStyle = "#706C5C";
    c.font = `italic ${Math.round(W * 0.026)}px Baskerville, Georgia, serif`;
    c.fillText(text.archetype, CW / 2, y);
    y += lineH.archetype;
  }
  if (lineH.birth) {
    c.fillStyle = "#A8A094";
    c.font = `${Math.round(W * 0.0125)}px Futura, "Helvetica Neue", sans-serif`;
    c.save();
    c.letterSpacing = `${Math.round(W * 0.0035)}px`;
    c.fillText(text.birthLine, CW / 2, y);
    c.restore();
    y += lineH.birth;
  }
  if (lineH.bands) {
    const bwd = Math.round(W * 0.7);
    let bx = (CW - bwd) / 2;
    const bh = Math.round(W * 0.028);
    for (const s of sig.signature) {
      const seg = (bwd * s.share) / 100;
      c.fillStyle = colorHex(s.id);
      c.fillRect(bx, y, seg, bh);
      bx += seg;
    }
    c.strokeStyle = "rgba(34,31,26,.16)";
    c.strokeRect((CW - bwd) / 2, y, bwd, bh);
    y += lineH.bands;
  }
  if (lineH.code) {
    c.fillStyle = "#807868";
    c.font = `${Math.round(W * 0.0155)}px Futura, "Helvetica Neue", sans-serif`;
    c.save();
    c.letterSpacing = `${Math.round(W * 0.004)}px`;
    c.fillText(text.code, CW / 2, y);
    c.restore();
    y += lineH.code;
  }
  if (lineH.disc) {
    c.fillStyle = "#A8A094";
    c.font = `${Math.round(W * 0.0125)}px Futura, "Helvetica Neue", sans-serif`;
    c.save();
    c.letterSpacing = `${Math.round(W * 0.0032)}px`;
    c.fillText(text.disclosure, CW / 2, y);
    c.restore();
  }
  return cv;
}
