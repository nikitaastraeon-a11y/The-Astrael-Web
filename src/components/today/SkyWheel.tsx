import { motion } from "framer-motion";
import { type PlanetPosition, getPlanetColor } from "@/hooks/usePlanetaryPositions";
import { allAspects, PLANET_SYMBOLS, NATURE_COLORS } from "@/lib/transits";
import { zodiacSigns } from "@/data/zodiacData";

/**
 * SkyWheel — a bespoke astrological wheel of *today's* sky.
 * Hand-drawn SVG (no 3D), styled to match the app's warm cosmic / editorial feel.
 * Plots each transiting planet at its real sidereal longitude, draws the live
 * aspect lines across the hub, and marks retrogrades.
 */

const SIZE = 400;
const C = SIZE / 2;
const R_OUTER = 192;
const R_SIGN_IN = 150;
const R_GLYPH = 171;
const R_PLANET = 122;
const R_HUB = 54;

// Theme-aware: resolves to ink on paper (light) or cream on charcoal (dark).
const FG = (o: number) => `hsl(var(--foreground) / ${o})`;
const BG = "hsl(var(--background))";
const GOLD = "hsl(var(--foreground))";

// longitude (0 = Aries) → x,y. Aries sits at the left, signs run counter-clockwise.
const pt = (lon: number, r: number): [number, number] => {
  const a = ((180 + lon) * Math.PI) / 180;
  return [C + r * Math.cos(a), C - r * Math.sin(a)];
};

const arcPath = (startLon: number, endLon: number, r: number): string => {
  const [x1, y1] = pt(startLon, r);
  const [x2, y2] = pt(endLon, r);
  return `M ${x1} ${y1} A ${r} ${r} 0 0 0 ${x2} ${y2}`;
};

/** A sign's constellation drawn small, centred at (cx,cy) on the wheel ring. */
function MiniConstellation({ cx, cy, signId, highlight }: { cx: number; cy: number; signId: number; highlight: boolean }) {
  const sign = zodiacSigns[signId - 1];
  if (!sign) return null;
  const W = 30, H = (W * 100) / 130;
  const sx = W / 130, sy = H / 100;
  const ox = cx - W / 2, oy = cy - H / 2;
  const col = highlight ? GOLD : FG(0.5);
  const op = highlight ? 1 : 0.7;
  return (
    <g opacity={op}>
      {sign.lines.map(([a, b], i) => (
        <line key={i}
          x1={ox + sign.stars[a].cx * sx} y1={oy + sign.stars[a].cy * sy}
          x2={ox + sign.stars[b].cx * sx} y2={oy + sign.stars[b].cy * sy}
          stroke={col} strokeWidth={0.6} strokeOpacity={0.7} />
      ))}
      {sign.stars.map((s, i) => (
        <circle key={i} cx={ox + s.cx * sx} cy={oy + s.cy * sy}
          r={Math.max(0.7, s.r * 0.32)} fill={col} />
      ))}
    </g>
  );
}

interface Placed { name: string; lon: number; r: number; retro: boolean; }

/** Nudge planets that crowd the same longitude onto inner rings so glyphs don't overlap. */
function place(planets: PlanetPosition[]): Placed[] {
  const sorted = [...planets].sort((a, b) => a.absolute_degree - b.absolute_degree);
  const out: Placed[] = [];
  let lastLon = -999;
  let level = 0;
  for (const p of sorted) {
    if (p.absolute_degree - lastLon < 11) level = Math.min(level + 1, 2);
    else level = 0;
    out.push({ name: p.name, lon: p.absolute_degree, r: R_PLANET - level * 22, retro: p.is_retrograde });
    lastLon = p.absolute_degree;
  }
  return out;
}

export function SkyWheel({ planets, sunSignId }: { planets: PlanetPosition[]; sunSignId?: number }) {
  const placed = place(planets);
  const posByName = Object.fromEntries(placed.map((p) => [p.name, p]));
  const aspects = allAspects(planets);

  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full h-full" style={{ overflow: "visible" }}>
      {/* faint rings */}
      <circle cx={C} cy={C} r={R_OUTER} fill="none" stroke={FG(0.14)} strokeWidth={1} />
      <circle cx={C} cy={C} r={R_SIGN_IN} fill="none" stroke={FG(0.1)} strokeWidth={1} />
      <circle cx={C} cy={C} r={R_HUB} fill="none" stroke={FG(0.12)} strokeWidth={1} />

      {/* 12 sign segments */}
      {Array.from({ length: 12 }).map((_, i) => {
        const isSun = sunSignId === i + 1;
        const [gx, gy] = pt(i * 30 + 15, R_GLYPH);
        const [tx, ty] = pt(i * 30, R_OUTER);
        const [tx2, ty2] = pt(i * 30, R_SIGN_IN);
        return (
          <g key={i}>
            <line x1={tx} y1={ty} x2={tx2} y2={ty2} stroke={FG(0.12)} strokeWidth={1} />
            {isSun && (
              <path d={arcPath(i * 30, i * 30 + 30, (R_OUTER + R_SIGN_IN) / 2)}
                fill="none" stroke={GOLD} strokeWidth={R_OUTER - R_SIGN_IN} strokeOpacity={0.12} />
            )}
            <MiniConstellation cx={gx} cy={gy} signId={i + 1} highlight={isSun} />
          </g>
        );
      })}

      {/* aspect lines across the hub */}
      {aspects.map((a, i) => {
        const pa = posByName[a.a], pb = posByName[a.b];
        if (!pa || !pb) return null;
        const [x1, y1] = pt(pa.lon, pa.r - 12);
        const [x2, y2] = pt(pb.lon, pb.r - 12);
        return (
          <motion.line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={NATURE_COLORS[a.nature]} strokeWidth={1}
            strokeOpacity={a.nature === "challenging" ? 0.35 : 0.45}
            strokeDasharray={a.nature === "challenging" ? "3 3" : undefined}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.3 + i * 0.05 }}
          />
        );
      })}

      {/* planets */}
      {placed.map((p, i) => {
        const [x, y] = pt(p.lon, p.r);
        const color = getPlanetColor(p.name);
        const [tx, ty] = pt(p.lon, R_SIGN_IN);
        return (
          <motion.g key={p.name}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: i * 0.06 }}>
            {/* tick from sign ring to planet */}
            <line x1={tx} y1={ty} x2={x} y2={y} stroke={FG(0.18)} strokeWidth={0.75} />
            <circle cx={x} cy={y} r={13} fill={BG} stroke={color} strokeWidth={1.5} />
            <text x={x} y={y + 0.5} textAnchor="middle" dominantBaseline="central" fontSize={14} fill={color}>
              {PLANET_SYMBOLS[p.name]}
            </text>
            {p.retro && (
              <text x={x + 11} y={y - 9} textAnchor="middle" fontSize={9} fill="#f08a8a">℞</text>
            )}
          </motion.g>
        );
      })}

      {/* hub label */}
      <text x={C} y={C - 7} textAnchor="middle" fontSize={11} fill={FG(0.4)}
        style={{ fontFamily: "var(--font-mono)" }}>TODAY</text>
      <text x={C} y={C + 12} textAnchor="middle" fontSize={13} fill={GOLD}
        style={{ fontFamily: "var(--font-mono)" }}>
        {new Date().toLocaleDateString("en-US", { day: "numeric", month: "short" })}
      </text>
    </svg>
  );
}
