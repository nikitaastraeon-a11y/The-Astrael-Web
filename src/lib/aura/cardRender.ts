/**
 * The Aura Card: the no-photograph product.
 *
 * A procedural aura orb drawn entirely from the computed signature, so a client
 * who does not want to send a photograph still gets an artefact that is
 * genuinely theirs rather than a stock gradient with a name on it.
 *
 * Everything visible is data:
 *   the concentric bands are the four signature colours, and each band's WIDTH
 *     is that colour's share of the field
 *   the radiating strokes are the nine grahas, count and reach set by each
 *     one's computed luminosity, coloured with its own traditional colour
 *   the wavy contour rings follow a per-chart boundary shape seeded from the
 *     birth data, so two people never get the same silhouette
 *   the optional chakra ticks around the rim are the seven centre scores
 *
 * Deterministic: identical birth data always renders an identical card.
 *
 * The field is a SYMBOLIC visualisation. Nothing here measures anything.
 */

import type { AuraSignature } from "./signature";
import { AURA_PALETTE } from "./palette";
import type { AuraTextConfig } from "./text";

export type CardTheme = "dark" | "light";

export interface CardOptions {
  theme: CardTheme;
  glow: number;      // 0..150 overall field strength
  rays: number;      // 0..100 density of the radiating strokes
  contours: number;  // 0..100 opacity of the boundary rings
  grain: number;     // 0..100
  width?: number;
}

export const DEFAULT_CARD_OPTIONS: CardOptions = {
  theme: "dark", glow: 100, rays: 70, contours: 65, grain: 40, width: 1500,
};

const THEME = {
  dark: { bg: "#07070A", ink: "#F2EFE9", soft: "rgba(242,239,233,.62)", faint: "rgba(242,239,233,.34)" },
  light: { bg: "#F3F0EA", ink: "#1B1A18", soft: "rgba(27,26,24,.62)", faint: "rgba(27,26,24,.32)" },
};

const hexRgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
const colorHex = (id: string) => (AURA_PALETTE as any)[id]?.hex ?? "#B8BEC8";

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
 * The chart's own boundary shape: a sum of a few sinusoids with seeded phases.
 * Returns a radius multiplier for a given angle, so the field is never a circle
 * and the shape is reproducible from the birth data alone.
 */
function makeWobble(seed: number) {
  const rnd = mulberry32(seed);
  const harmonics = [3, 5, 7, 11].map((k) => ({
    k, amp: 0.018 + rnd() * 0.028, phase: rnd() * Math.PI * 2,
  }));
  return (theta: number) =>
    harmonics.reduce((acc, h) => acc + h.amp * Math.sin(h.k * theta + h.phase), 1);
}

export function renderAuraCard(
  sig: AuraSignature,
  text: AuraTextConfig,
  opts: CardOptions = DEFAULT_CARD_OPTIONS,
): HTMLCanvasElement {
  const W = opts.width ?? 1500;
  const H = Math.round(W * (4 / 3)); // 3:4, frames at 18x24
  const th = THEME[opts.theme];

  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d")!;
  ctx.fillStyle = th.bg;
  ctx.fillRect(0, 0, W, H);

  const cx = W / 2;
  const cy = H * 0.44;
  const R = W * 0.46;                 // outer reach of the haze
  const wob = makeWobble(sig.seed);
  const glowK = opts.glow / 100;

  // ── colour ramp: inner core, then the four signature bands by share ──────
  type Stop = { t: number; rgb: [number, number, number]; a: number };
  const stops: Stop[] = [];

  // Pigment at full strength reads as flat poster colour, not as light. Each
  // band is lifted toward white and its opacity falls with radius, so the
  // colours wash into one another and into the ground the way a real haze does.
  const lift = (rgb: [number, number, number], amt: number): [number, number, number] =>
    [rgb[0] + (255 - rgb[0]) * amt, rgb[1] + (255 - rgb[1]) * amt, rgb[2] + (255 - rgb[2]) * amt];

  const coreRgb = hexRgb(colorHex(sig.signature[1]?.id ?? sig.signature[0].id));
  stops.push({ t: 0, rgb: [255, 255, 255], a: 1 });
  stops.push({ t: 0.09, rgb: lift(coreRgb, 0.82), a: 0.97 });

  // Bands occupy 0.13 -> 0.78 of the radius, split by share.
  const inner = 0.13, outer = 0.78;
  let acc = 0;
  const totalShare = sig.signature.reduce((s, x) => s + x.share, 0) || 1;
  sig.signature.forEach((sc, i) => {
    const w = (sc.share / totalShare) * (outer - inner);
    const mid = inner + acc + w / 2;
    const depth = i / Math.max(1, sig.signature.length - 1); // 0 inner .. 1 outer
    stops.push({
      t: mid,
      rgb: lift(hexRgb(colorHex(sc.id)), 0.46 - depth * 0.16),
      a: 0.90 - depth * 0.34,
    });
    acc += w;
  });

  // A long, quiet fall into the ground rather than a hard edge.
  const last = hexRgb(colorHex(sig.signature[sig.signature.length - 1].id));
  stops.push({ t: 0.92, rgb: lift(last, 0.24), a: 0.30 });
  stops.push({ t: 1.14, rgb: lift(last, 0.14), a: 0.11 });
  stops.push({ t: 1.42, rgb: last, a: 0 });
  stops.sort((a, b) => a.t - b.t);

  const sample = (t: number): [number, number, number, number] => {
    if (t <= stops[0].t) return [...stops[0].rgb, stops[0].a] as any;
    for (let i = 0; i < stops.length - 1; i++) {
      const A = stops[i], B = stops[i + 1];
      if (t >= A.t && t <= B.t) {
        const u = B.t === A.t ? 0 : (t - A.t) / (B.t - A.t);
        const e = u * u * (3 - 2 * u);
        return [
          A.rgb[0] + (B.rgb[0] - A.rgb[0]) * e,
          A.rgb[1] + (B.rgb[1] - A.rgb[1]) * e,
          A.rgb[2] + (B.rgb[2] - A.rgb[2]) * e,
          A.a + (B.a - A.a) * e,
        ];
      }
    }
    return [0, 0, 0, 0];
  };

  // ── the field, per pixel ─────────────────────────────────────────────────
  const img = ctx.createImageData(W, H);
  const d = img.data;
  const bgRgb = hexRgb(th.bg);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const theta = Math.atan2(dy, dx);
      const t = dist / (R * wob(theta));
      const [r, g, b, a] = sample(t);
      const al = Math.max(0, Math.min(1, a)) * glowK;
      const p = (y * W + x) * 4;
      d[p] = bgRgb[0] + (r - bgRgb[0]) * al;
      d[p + 1] = bgRgb[1] + (g - bgRgb[1]) * al;
      d[p + 2] = bgRgb[2] + (b - bgRgb[2]) * al;
      d[p + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // ── radiating strokes: one family per graha, sized by luminosity ─────────
  const rnd = mulberry32(sig.seed + 31);
  const rayK = opts.rays / 100;
  const grahas = Object.entries(sig.amplified).sort((a, b) => b[1] - a[1]);
  const GRAHA_COLOR: Record<string, string> = {
    Sun: "gold", Moon: "silver", Mars: "red", Mercury: "green",
    Jupiter: "yellow", Venus: "pink", Saturn: "indigo",
    Rahu: "violet", Ketu: "smoky-grey",
    // Western-method planets (aura_western.py); the Vedic path never reads these.
    Uranus: "violet", Neptune: "blue", Pluto: "smoky-grey",
  };
  ctx.lineCap = "round";
  for (const [graha, lum] of grahas) {
    const count = Math.round((lum / 100) * 13 * rayK);
    const hex = colorHex(GRAHA_COLOR[graha]);
    for (let i = 0; i < count; i++) {
      const theta = rnd() * Math.PI * 2;
      const wobR = R * wob(theta);
      const r0 = wobR * (0.20 + rnd() * 0.13);
      const r1 = wobR * (0.42 + (lum / 100) * 0.46 + rnd() * 0.08);
      ctx.beginPath();
      const segs = 9;
      // A little perpendicular drift per segment reads as a drawn stroke
      // rather than a vector spoke.
      let drift = 0;
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const rr = r0 + (r1 - r0) * u;
        drift += (rnd() - 0.5) * wobR * 0.012;
        const px = cx + Math.cos(theta) * rr - Math.sin(theta) * drift;
        const py = cy + Math.sin(theta) * rr + Math.cos(theta) * drift;
        if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = hex;
      ctx.globalAlpha = (0.24 + (lum / 100) * 0.42) * rayK;
      ctx.lineWidth = W * (0.0009 + rnd() * 0.0016);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  // ── contour rings on the boundary ────────────────────────────────────────
  const conK = opts.contours / 100;
  if (conK > 0.01) {
    const rings = [0.80, 0.90, 1.0, 1.10];
    rings.forEach((mult, idx) => {
      ctx.beginPath();
      for (let a = 0; a <= 360; a++) {
        const theta = (a * Math.PI) / 180;
        const rr = R * wob(theta) * mult;
        const px = cx + Math.cos(theta) * rr, py = cy + Math.sin(theta) * rr;
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = colorHex(sig.signature[Math.min(2, idx)].id);
      ctx.globalAlpha = (idx % 2 ? 0.28 : 0.42) * conK;
      ctx.lineWidth = W * 0.0011;
      ctx.setLineDash(idx % 2 ? [W * 0.006, W * 0.009] : []);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  // ── optional chakra ticks around the rim, one per centre ─────────────────
  if (text.showChakras) {
    sig.chakras.forEach((c, i) => {
      const theta = -Math.PI / 2 + (i / sig.chakras.length) * Math.PI * 2;
      const rr = R * wob(theta) * 1.02;
      const len = W * 0.008 + (c.score / 100) * W * 0.022;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(theta) * rr, cy + Math.sin(theta) * rr);
      ctx.lineTo(cx + Math.cos(theta) * (rr + len), cy + Math.sin(theta) * (rr + len));
      ctx.strokeStyle = colorHex(c.colour);
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = W * 0.0035;
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }

  // ── grain ────────────────────────────────────────────────────────────────
  if (opts.grain > 0) {
    const g = ctx.getImageData(0, 0, W, H);
    const gd = g.data;
    const rg = mulberry32(sig.seed + 77);
    const amp = (opts.grain / 100) * 9;
    for (let i = 0; i < gd.length; i += 4) {
      const n = (rg() - 0.5) * amp;
      gd[i] = Math.max(0, Math.min(255, gd[i] + n));
      gd[i + 1] = Math.max(0, Math.min(255, gd[i + 1] + n));
      gd[i + 2] = Math.max(0, Math.min(255, gd[i + 2] + n));
    }
    ctx.putImageData(g, 0, 0);
  }

  drawCardText(ctx, W, H, sig, text, th);
  return cv;
}

function drawCardText(
  ctx: CanvasRenderingContext2D, W: number, H: number,
  sig: AuraSignature, text: AuraTextConfig, th: typeof THEME["dark"],
) {
  const M = Math.round(W * 0.10);
  ctx.textAlign = "center";

  if (text.showEyebrow && text.eyebrow.trim()) {
    ctx.fillStyle = th.faint;
    ctx.font = `${Math.round(W * 0.0135)}px Futura, "Helvetica Neue", sans-serif`;
    ctx.save();
    ctx.letterSpacing = `${Math.round(W * 0.005)}px`;
    ctx.fillText(text.eyebrow, W / 2, M);
    ctx.restore();
  }

  // The block sits under the orb, working upward from the foot of the sheet.
  let y = H - M;

  if (text.showDisclosure && text.disclosure.trim()) {
    ctx.fillStyle = th.faint;
    ctx.font = `${Math.round(W * 0.0118)}px Futura, "Helvetica Neue", sans-serif`;
    ctx.save();
    ctx.letterSpacing = `${Math.round(W * 0.0032)}px`;
    ctx.fillText(text.disclosure, W / 2, y);
    ctx.restore();
    y -= Math.round(W * 0.030);
  }

  if (text.showCode && text.code.trim()) {
    ctx.fillStyle = th.soft;
    ctx.font = `${Math.round(W * 0.0155)}px Futura, "Helvetica Neue", sans-serif`;
    ctx.save();
    ctx.letterSpacing = `${Math.round(W * 0.0045)}px`;
    ctx.fillText(text.code, W / 2, y);
    ctx.restore();
    y -= Math.round(W * 0.034);
  }

  if (text.showBands) {
    const bw = Math.round(W * 0.52), bh = Math.round(W * 0.017);
    let bx = (W - bw) / 2;
    const by = y - bh;
    for (const s of sig.signature) {
      const seg = (bw * s.share) / 100;
      ctx.fillStyle = colorHex(s.id);
      ctx.fillRect(bx, by, seg, bh);
      bx += seg;
    }
    y -= bh + Math.round(W * 0.030);
  }

  if (text.showBirthLine && text.birthLine.trim()) {
    ctx.fillStyle = th.faint;
    ctx.font = `${Math.round(W * 0.0125)}px Futura, "Helvetica Neue", sans-serif`;
    ctx.save();
    ctx.letterSpacing = `${Math.round(W * 0.0035)}px`;
    ctx.fillText(text.birthLine, W / 2, y);
    ctx.restore();
    y -= Math.round(W * 0.032);
  }

  if (text.showArchetype && text.archetype.trim()) {
    ctx.fillStyle = th.soft;
    ctx.font = `italic ${Math.round(W * 0.028)}px Baskerville, Georgia, serif`;
    ctx.fillText(text.archetype, W / 2, y);
    y -= Math.round(W * 0.048);
  }

  if (text.showName && text.name.trim()) {
    ctx.fillStyle = th.ink;
    ctx.font = `${Math.round(W * 0.046)}px Baskerville, Georgia, serif`;
    ctx.save();
    ctx.letterSpacing = `${Math.round(W * 0.005)}px`;
    ctx.fillText(text.name.toUpperCase(), W / 2, y);
    ctx.restore();
  }
}
